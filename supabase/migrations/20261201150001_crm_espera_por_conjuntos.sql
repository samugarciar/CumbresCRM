-- =====================================================================
-- La regla de «Esperando respuesta», por conjuntos (1 dic 2026)
--
-- LO QUE PASABA
-- crm.conteo_bandeja y el filtro «esperando» de crm.bandeja_contactos
-- llamaban a crm.esperando_desde UNA VEZ POR CONTACTO. Una función SQL
-- con SET search_path no se integra en la consulta que la llama: cada
-- llamada arranca su propia consulta. Con 7.288 contactos eran 7.288
-- consultas pequeñas. Al sumarle el pedido de asesor sin atender
-- (20261201100001) el contador pasó de ~0,9 s a ~1,6 s como postgres y
-- a ~2,0 s con la sesión del admin; el filtro, ~2,3 s. Los contadores se
-- cargan en cada visita a la bandeja.
--
-- LO QUE CAMBIA
-- La regla pasa a vivir en la vista crm.v_esperando: una fila por
-- contacto, calculada en UNA pasada por crm.actividades (GROUP BY) y una
-- por las oportunidades escaladas. Es la MISMA regla, letra por letra;
-- solo cambia dónde está escrita.
--   · crm.esperando_desde(uuid) lee la vista para un contacto. Postgres
--     baja el filtro hasta los índices: sigue costando ~1 ms.
--   · crm.conteo_bandeja cruza contra la vista entera.
--   · crm.bandeja_contactos usa la vista para el filtro «esperando»; las
--     filas de la página (50) siguen preguntando por contacto.
-- Mismas firmas, mismos resultados.
--
-- MEDIDO EN PRODUCCIÓN (1 dic, solo lectura, sesión del admin, RLS)
-- La vista contra la función vigente: 0 diferencias en 7.288 contactos.
-- Las cifras de tiempo están en la bitácora del vault.
--
-- UN DETALLE QUE COSTÓ 0,9 s
-- En una lista de columnas, «NULL AND f(x)» SÍ evalúa f: AND solo corta
-- con un FALSE. Sin la guarda «e.escalado_at IS NOT NULL», la vista
-- llamaba a crm.bot_atendido_desde para los 7.288 contactos y no para
-- los ~360 con pedido de asesor. La guarda no es adorno: no quitarla.
--
-- Para cambiar la regla se cambia crm.v_esperando y nada más.
-- Idempotente.
-- =====================================================================

-- ---------------------------------------------------------------------
-- 1. La regla
-- ---------------------------------------------------------------------
CREATE OR REPLACE VIEW crm.v_esperando WITH (security_invoker = true) AS
SELECT c.id AS contacto_id,
       CASE
         WHEN m.ult_cliente > COALESCE(m.ult_equipo, '-infinity'::timestamptz)
          AND (NOT c.bot_activo
               OR m.ult_cliente > COALESCE(m.ult_bot, '-infinity'::timestamptz)
               -- Pidió un asesor y nadie ha llegado: lo que le haya dicho
               -- el bot después no cuenta. El IS NOT NULL va primero para
               -- que bot_atendido_desde solo se llame si hay pedido.
               OR (e.escalado_at IS NOT NULL
                   AND e.escalado_at > COALESCE(m.ult_equipo, '-infinity'::timestamptz)
                   AND NOT crm.bot_atendido_desde(c.id, e.escalado_at)))
         THEN m.ult_cliente
       END AS esperando_desde
  FROM crm.contactos c
  LEFT JOIN (
    SELECT a.contacto_id,
           max(a.ocurrido_at) FILTER (WHERE a.tipo = 'mensaje_entrante') AS ult_cliente,
           max(a.ocurrido_at) FILTER (WHERE a.origen = 'humano'
                                        AND a.tipo IN ('mensaje_saliente', 'nota', 'llamada')) AS ult_equipo,
           max(a.ocurrido_at) FILTER (WHERE a.origen = 'agente_ia'
                                        AND a.tipo = 'mensaje_saliente') AS ult_bot
      FROM crm.actividades a
     GROUP BY a.contacto_id
  ) m ON m.contacto_id = c.id
  -- El pedido de asesor de su oportunidad comercial abierta. Solo del 24
  -- nov 2026 en adelante: el histórico no entra de golpe (20261201100001).
  LEFT JOIN (
    SELECT o.contacto_id, max(o.escalado_at) AS escalado_at
      FROM crm.oportunidades o
     WHERE o.estado = 'abierta'
       AND o.embudo = 'comercial'
       AND o.escalado_at >= timestamptz '2026-11-24 00:00:00-05'
     GROUP BY o.contacto_id
  ) e ON e.contacto_id = c.id;

COMMENT ON VIEW crm.v_esperando IS
  'LA regla del 🔥, una fila por contacto: esperando_desde es su último mensaje si espera que le '
  'respondamos, o NULL. Espera si escribió después de la última respuesta del equipo (mensaje saliente, '
  'nota o llamada de origen humano; los avisos de sistema no cuentan) y, además, pasa una de tres: el bot '
  'está callado, escribió después del último mensaje del bot, o pidió un asesor (escalado_at de su '
  'oportunidad comercial abierta, del 24 nov 2026 en adelante) y nadie del equipo ha hecho nada desde '
  'entonces (crm.bot_atendido_desde). La leen crm.esperando_desde, crm.conteo_bandeja y '
  'crm.bandeja_contactos: para cambiar la regla, cámbiala aquí.';

REVOKE ALL ON crm.v_esperando FROM PUBLIC, anon, authenticated;
GRANT SELECT ON crm.v_esperando TO authenticated;

-- ---------------------------------------------------------------------
-- 2. Un contacto: la ficha y las filas de la página
-- ---------------------------------------------------------------------
CREATE OR REPLACE FUNCTION crm.esperando_desde(p_contacto_id uuid)
RETURNS timestamptz
LANGUAGE sql STABLE SECURITY INVOKER SET search_path = ''
AS $funcion$
  SELECT e.esperando_desde
    FROM crm.v_esperando e
   WHERE e.contacto_id = p_contacto_id;
$funcion$;

COMMENT ON FUNCTION crm.esperando_desde(uuid) IS
  'Desde cuándo espera esta persona que le respondamos (su último mensaje), o NULL si no espera. '
  'Lee crm.v_esperando, donde vive LA regla del 🔥. Para un contacto; quien necesite a todos '
  '(contadores, filtros) cruza contra la vista en vez de llamar esto por fila.';

REVOKE ALL ON FUNCTION crm.esperando_desde(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION crm.esperando_desde(uuid) TO authenticated;

-- ---------------------------------------------------------------------
-- 3. Los contadores de las pestañas
-- ---------------------------------------------------------------------
CREATE OR REPLACE FUNCTION crm.conteo_bandeja()
RETURNS TABLE (
  total                     bigint,
  total_esperando           bigint,
  comercial_total           bigint,
  comercial_esperando       bigint,
  admin_captacion_total     bigint,
  admin_captacion_esperando bigint,
  admin_total               bigint,
  admin_esperando           bigint,
  captacion_total           bigint,
  captacion_esperando       bigint
)
LANGUAGE sql STABLE SECURITY INVOKER SET search_path = ''
AS $funcion$
  WITH clasificados AS (
    SELECT
      c.id,
      CASE
        WHEN EXISTS (
          SELECT 1 FROM crm.oportunidades o
           WHERE o.contacto_id = c.id AND o.embudo = 'captacion' AND o.estado = 'abierta'
        ) THEN 'captacion'
        WHEN EXISTS (
          SELECT 1 FROM crm.oportunidades o
           WHERE o.contacto_id = c.id AND o.embudo = 'administrativa' AND o.estado = 'abierta'
        ) THEN 'administrativa'
        WHEN c.tipo = 'propietario' THEN 'captacion'
        WHEN EXISTS (
          SELECT 1 FROM crm.actividades a
            JOIN crm.lineas l ON l.wa_phone_number_id = a.wa_phone_number_id
           WHERE a.contacto_id = c.id AND l.embudo = 'administrativa'
        ) THEN 'administrativa'
        ELSE 'comercial'
      END AS canal,
      -- La misma regla que las filas del filtro y que la ficha, leída de
      -- la vista entera y no contacto por contacto.
      e.esperando_desde IS NOT NULL AS esperando
    FROM crm.contactos c
    LEFT JOIN crm.v_esperando e ON e.contacto_id = c.id
    WHERE c.deleted_at IS NULL
  )
  SELECT
    count(*) AS total,
    count(*) FILTER (WHERE esperando) AS total_esperando,
    count(*) FILTER (WHERE canal = 'comercial') AS comercial_total,
    count(*) FILTER (WHERE canal = 'comercial' AND esperando) AS comercial_esperando,
    count(*) FILTER (WHERE canal IN ('administrativa', 'captacion')) AS admin_captacion_total,
    count(*) FILTER (WHERE canal IN ('administrativa', 'captacion') AND esperando) AS admin_captacion_esperando,
    count(*) FILTER (WHERE canal = 'administrativa') AS admin_total,
    count(*) FILTER (WHERE canal = 'administrativa' AND esperando) AS admin_esperando,
    count(*) FILTER (WHERE canal = 'captacion') AS captacion_total,
    count(*) FILTER (WHERE canal = 'captacion' AND esperando) AS captacion_esperando
  FROM clasificados;
$funcion$;

COMMENT ON FUNCTION crm.conteo_bandeja() IS
  'Contadores de la bandeja por canal; «esperando» sale de crm.v_esperando, la misma regla del filtro y de la ficha.';

GRANT EXECUTE ON FUNCTION crm.conteo_bandeja() TO authenticated;

-- ---------------------------------------------------------------------
-- 4. La bandeja: solo cambia el filtro «esperando»
-- ---------------------------------------------------------------------
CREATE OR REPLACE FUNCTION crm.bandeja_contactos(
  p_texto          text        DEFAULT NULL,
  p_tipo           text        DEFAULT NULL,
  p_sin_telefono   boolean     DEFAULT NULL,
  p_cursor_at      timestamptz DEFAULT NULL,
  p_cursor_id      uuid        DEFAULT NULL,
  p_limite         int         DEFAULT 50,
  p_solo_esperando boolean     DEFAULT NULL,
  p_canal          text        DEFAULT NULL
)
RETURNS TABLE (
  id                  uuid,
  nombre              text,
  telefono_e164       text,
  telefono_crudo      text,
  tipo                text,
  origen              text,
  asesor_id           uuid,
  ultima_actividad_at timestamptz,
  orden_at            timestamptz,
  n_actividades       bigint,
  sin_leer            bigint,
  esperando_respuesta boolean,
  ultimo_mensaje      text,
  ultimo_mensaje_at   timestamptz,
  ultimo_mensaje_tipo text,
  canal               text,
  linea_nombre        text,
  embudos_activos     text[]
)
LANGUAGE sql STABLE SECURITY INVOKER SET search_path = ''
AS $funcion$
  WITH contactos_candidatos AS (
    SELECT
      c.id,
      c.nombre,
      c.telefono_e164,
      c.telefono_crudo,
      c.tipo,
      c.origen,
      c.asesor_id,
      c.ultima_actividad_at,
      COALESCE(c.ultima_actividad_at, c.created_at) AS orden_at,
      CASE
        WHEN EXISTS (
          SELECT 1 FROM crm.oportunidades o
           WHERE o.contacto_id = c.id AND o.embudo = 'captacion' AND o.estado = 'abierta'
        ) THEN 'captacion'
        WHEN EXISTS (
          SELECT 1 FROM crm.oportunidades o
           WHERE o.contacto_id = c.id AND o.embudo = 'administrativa' AND o.estado = 'abierta'
        ) THEN 'administrativa'
        WHEN c.tipo = 'propietario' THEN 'captacion'
        WHEN EXISTS (
          SELECT 1 FROM crm.actividades a
            JOIN crm.lineas l ON l.wa_phone_number_id = a.wa_phone_number_id
           WHERE a.contacto_id = c.id AND l.embudo = 'administrativa'
        ) THEN 'administrativa'
        ELSE 'comercial'
      END AS canal
    FROM crm.contactos c
    WHERE c.deleted_at IS NULL
      AND (p_tipo IS NULL OR c.tipo = p_tipo)
      AND (
        p_sin_telefono IS NULL
        OR (p_sin_telefono     AND c.telefono_e164 IS NULL)
        OR (NOT p_sin_telefono AND c.telefono_e164 IS NOT NULL)
      )
      AND (
        p_texto IS NULL OR btrim(p_texto) = ''
        OR public.unaccent(COALESCE(c.nombre, '')) ILIKE '%' || public.unaccent(p_texto) || '%'
        OR extensions.strict_word_similarity(
             public.unaccent(p_texto), public.unaccent(COALESCE(c.nombre, ''))) > 0.3
        OR (
          regexp_replace(p_texto, '[^0-9]', '', 'g') <> ''
          AND (
            c.telefono_e164 LIKE '%' || regexp_replace(p_texto, '[^0-9]', '', 'g') || '%'
            OR c.telefono_crudo LIKE '%' || regexp_replace(p_texto, '[^0-9]', '', 'g') || '%'
          )
        )
      )
      AND (
        p_cursor_at IS NULL
        OR (COALESCE(c.ultima_actividad_at, c.created_at), c.id)
           < (p_cursor_at, p_cursor_id)
      )
  ),
  contactos_canal AS (
    SELECT cc.*
    FROM contactos_candidatos cc
    WHERE (
      p_canal IS NULL OR p_canal = 'todos'
      OR (p_canal = 'comercial' AND cc.canal = 'comercial')
      OR (p_canal = 'administrativa_captacion' AND cc.canal IN ('administrativa', 'captacion'))
      OR (p_canal = 'administrativa' AND cc.canal = 'administrativa')
      OR (p_canal = 'captacion' AND cc.canal = 'captacion')
    )
  ),
  contactos_paginados AS (
    SELECT cc.*
    FROM contactos_canal cc
    -- Con el filtro, la regla se lee de la vista entera, una sola vez
    -- (la subconsulta no depende de la fila). Sin filtro no se toca: el
    -- OR corta antes y solo se pregunta por las filas de la página.
    WHERE (
      p_solo_esperando IS NULL
      OR p_solo_esperando = (cc.id IN (
           SELECT e.contacto_id
             FROM crm.v_esperando e
            WHERE e.esperando_desde IS NOT NULL))
    )
    ORDER BY cc.orden_at DESC, cc.id DESC
    LIMIT least(COALESCE(p_limite, 50), 200)
  )
  SELECT
    cp.id,
    cp.nombre,
    cp.telefono_e164,
    cp.telefono_crudo,
    cp.tipo,
    cp.origen,
    cp.asesor_id,
    cp.ultima_actividad_at,
    cp.orden_at,
    cnt.n_actividades,
    cnt.sin_leer,
    crm.esperando_desde(cp.id) IS NOT NULL AS esperando_respuesta,
    um.cuerpo AS ultimo_mensaje,
    um.ocurrido_at AS ultimo_mensaje_at,
    um.tipo AS ultimo_mensaje_tipo,
    cp.canal,
    -- Solo el nombre que tenga la línea en crm.lineas; sin línea, NULL.
    (
      SELECT ln.nombre
        FROM crm.actividades a
        JOIN crm.lineas ln ON ln.wa_phone_number_id = a.wa_phone_number_id
       WHERE a.contacto_id = cp.id
       ORDER BY a.ocurrido_at DESC, a.id DESC
       LIMIT 1
    ) AS linea_nombre,
    ARRAY(
      SELECT DISTINCT o.embudo
        FROM crm.oportunidades o
       WHERE o.contacto_id = cp.id AND o.estado = 'abierta'
       ORDER BY o.embudo
    ) AS embudos_activos
  FROM contactos_paginados cp
  LEFT JOIN crm.lecturas l
    ON l.contacto_id = cp.id AND l.usuario_id = (SELECT auth.uid())
  -- Los dos contadores en una sola pasada.
  CROSS JOIN LATERAL (
    SELECT count(*) AS n_actividades,
           count(*) FILTER (
             WHERE a.ocurrido_at > COALESCE(l.visto_hasta, '-infinity'::timestamptz)
           ) AS sin_leer
      FROM crm.actividades a
     WHERE a.contacto_id = cp.id
  ) cnt
  LEFT JOIN LATERAL (
    SELECT a.cuerpo, a.ocurrido_at, a.tipo
      FROM crm.actividades a
     WHERE a.contacto_id = cp.id
       AND a.tipo IN ('mensaje_entrante', 'mensaje_saliente', 'nota', 'llamada')
     ORDER BY a.ocurrido_at DESC, a.id DESC
     LIMIT 1
  ) um ON true
  ORDER BY cp.orden_at DESC, cp.id DESC;
$funcion$;

COMMENT ON FUNCTION crm.bandeja_contactos(text, text, boolean, timestamptz, uuid, int, boolean, text) IS
  'Bandeja de entrada: contactos por canal con el 🔥 de crm.esperando_desde, último mensaje y no leídos. '
  'linea_nombre sale solo de crm.lineas (NULL si no tiene).';

GRANT EXECUTE ON FUNCTION crm.bandeja_contactos(text, text, boolean, timestamptz, uuid, int, boolean, text)
  TO authenticated;
