-- =====================================================================
-- Ajustes al reciclador tras su primera semana enviando (1 dic 2026)
--
-- LO QUE SE VIO EN PRODUCCIÓN (revisión del 1 dic, solo lectura)
-- Desde el 25 nov salieron 300 plantillas a 218 personas; el despachador
-- corre sin error y Meta entrega casi todo. Pero:
--   1. La plantilla quedaba en crm.actividades con origen 'humano' (la
--      plataforma la guarda con rol 'asesor'). Para la bandeja, «Mi día»
--      y la analítica era una respuesta del equipo: le apagaba el 🔥 a
--      quien seguía esperando, daba por atendidos a escalados que nadie
--      había visto (7 casos) e inflaba «atendidas por humano».
--   2. 58 de 300 saludos llevaban como nombre lo que la persona puso en
--      su perfil de WhatsApp: «Hola! 🔥😈», «Hola! .», un correo.
--   3. Los contestadores automáticos de negocios («Gracias por
--      comunicarte con…») contestan cada plantilla: el conteo volvía a
--      cero y se les reciclaba sin fin. Además contaban como «respondió».
--   4. Quien contesta «ok gracias» cada vez también recibía plantillas
--      sin fin: tres en cinco días.
--   5. Los 50 del tope salían entre las 8:00 y las 8:35 (lotes de 10
--      cada 5 minutos), aunque el diseño era repartirlos en el día.
--
-- LO QUE APROBÓ SAMUEL (1 dic)
--   1. El mensaje del reciclador se guarda con origen 'sistema' y la
--      marca metadata.reciclador. No es una persona del equipo: no cuenta
--      como respuesta en ninguna regla. Se corrigen también los ya
--      guardados.
--   2. crm.nombre_para_saludo: la primera palabra que sea un nombre, sin
--      emojis ni signos. Si no hay uno usable, la persona no entra (como
--      ya pasaba con quien no tiene nombre).
--   3. crm.parece_respuesta_automatica: por el TEXTO, no por el tiempo
--      (hubo contestadores a 4 y a 37 segundos y personas reales a 16).
--      Una respuesta automática no reinicia el conteo ni es «respondió».
--   4. Tope por persona: 3 plantillas del reciclador en 30 días, conteste
--      o no.
--   5. El tope del día se reparte a lo largo de la franja de hoy y se
--      cuenta por día de calendario en la zona del horario (antes eran
--      las últimas 24 horas).
--
-- LO QUE NO CAMBIA
-- La plantilla, el orden (primero el silencio más viejo), las columnas
-- que devuelven las funciones y la pantalla.
-- =====================================================================

-- ---------------------------------------------------------------------
-- 1 · El nombre para el saludo
-- ---------------------------------------------------------------------
CREATE OR REPLACE FUNCTION crm.nombre_para_saludo(p_nombre text)
RETURNS text
LANGUAGE plpgsql IMMUTABLE PARALLEL SAFE SET search_path = ''
AS $nps$
DECLARE
  v_tok text;
  v_pal text;
BEGIN
  IF p_nombre IS NULL THEN
    RETURN NULL;
  END IF;

  FOREACH v_tok IN ARRAY regexp_split_to_array(btrim(p_nombre), '\s+') LOOP
    -- Solo emojis o signos («🌺», «..»): se mira la palabra siguiente.
    CONTINUE WHEN v_tok !~ '[[:alpha:]]';

    -- Un correo o un usuario («luzposada045», «Godie_bodyart») no es un nombre.
    IF v_tok ~ '[0-9@_]' THEN
      RETURN NULL;
    END IF;

    -- Sin los emojis y signos de los bordes: «😊Nubia☺️», «DANIEL$$», «Yepes.».
    v_pal := regexp_replace(v_tok, '^[^[:alpha:]]+|[^[:alpha:]]+$', '', 'g');

    -- Lo que queda tiene que ser una palabra (se admite «María-José»):
    -- «G.G.», «K'A» o «K,K,K,M,A❤️Mis» no lo son.
    IF v_pal !~ '^[[:alpha:]]+(-[[:alpha:]]+)?$' THEN
      RETURN NULL;
    END IF;

    -- Un título no es el nombre: «Dra. María» saluda a María.
    CONTINUE WHEN lower(v_pal) IN ('dr', 'dra', 'sr', 'sra', 'srta', 'psc', 'ing', 'lic',
                                   'arq', 'abg', 'doc', 'prof', 'don', 'doña');

    -- Una letra sola, o unas iniciales sin vocales («MP», «NPH»).
    IF length(v_pal) < 2 OR v_pal !~* '[aeiouyáéíóúü]' THEN
      RETURN NULL;
    END IF;

    RETURN initcap(v_pal);
  END LOOP;

  RETURN NULL;
END $nps$;

COMMENT ON FUNCTION crm.nombre_para_saludo(text) IS
  'El nombre con que el reciclador saluda: la primera palabra con letras, sin emojis ni signos en los bordes y con mayúscula inicial; se salta los títulos (Dra., Sr.). NULL si no hay un nombre usable (correo, usuario con números, iniciales, solo emojis). Quien no lo tiene no recibe una plantilla que pida {{nombre}}.';

-- ---------------------------------------------------------------------
-- 2 · ¿Es un contestador automático?
--
-- Frases de los mensajes de bienvenida y ausencia de WhatsApp Business.
-- Solo las que un cliente no le escribiría a una inmobiliaria: se
-- prefiere dejar pasar un contestador raro a confundir a una persona.
-- ---------------------------------------------------------------------
CREATE OR REPLACE FUNCTION crm.parece_respuesta_automatica(p_texto text)
RETURNS boolean
LANGUAGE sql IMMUTABLE PARALLEL SAFE SET search_path = ''
AS $pra$
  SELECT COALESCE(p_texto ~* (
           'gracias por (comunicarte|comunicarse|contactarnos|escribirnos)'
        || '|(mensaje|respuesta) autom[aá]tic'
        || '|fuera (de|del) (nuestro )?horario'
        || '|(te|le|les) (responderemos|contestaremos|atenderemos)'
        || '|bienvenid[oa]s? a '),
         false);
$pra$;

COMMENT ON FUNCTION crm.parece_respuesta_automatica(text) IS
  'true si el texto parece un mensaje automático de WhatsApp Business («Gracias por comunicarte con…», «fuera de horario», «te responderemos…»). Para el reciclador no es una respuesta: no reinicia el conteo ni cuenta como «respondió».';

-- ---------------------------------------------------------------------
-- 3 · El tope por persona
-- ---------------------------------------------------------------------
CREATE OR REPLACE FUNCTION crm.tope_reciclaje_por_persona()
RETURNS int LANGUAGE sql IMMUTABLE SET search_path = '' AS $$ SELECT 3 $$;

CREATE OR REPLACE FUNCTION crm.ventana_tope_reciclaje()
RETURNS interval LANGUAGE sql IMMUTABLE SET search_path = '' AS $$ SELECT interval '30 days' $$;

COMMENT ON FUNCTION crm.tope_reciclaje_por_persona() IS
  'Cuántas plantillas del reciclador recibe como mucho una persona dentro de crm.ventana_tope_reciclaje(), conteste o no (Samuel, 1 dic 2026).';
COMMENT ON FUNCTION crm.ventana_tope_reciclaje() IS
  'La ventana del tope por persona del reciclador.';

REVOKE ALL ON FUNCTION crm.nombre_para_saludo(text) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION crm.parece_respuesta_automatica(text) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION crm.tope_reciclaje_por_persona() FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION crm.ventana_tope_reciclaje() FROM PUBLIC, anon;
-- crm.candidatos_reciclaje es SECURITY INVOKER y la pantalla la llama
-- como asesor.
GRANT EXECUTE ON FUNCTION crm.nombre_para_saludo(text) TO authenticated;
GRANT EXECUTE ON FUNCTION crm.parece_respuesta_automatica(text) TO authenticated;
GRANT EXECUTE ON FUNCTION crm.tope_reciclaje_por_persona() TO authenticated;
GRANT EXECUTE ON FUNCTION crm.ventana_tope_reciclaje() TO authenticated;

-- ---------------------------------------------------------------------
-- 4 · LA regla, con los tres ajustes
--
-- Misma firma y mismas columnas que la del 17 nov; cambian:
--   · las respuestas automáticas no cuentan como mensaje suyo,
--   · el nombre lo decide crm.nombre_para_saludo,
--   · el tope por persona.
-- ---------------------------------------------------------------------
CREATE OR REPLACE FUNCTION crm.candidatos_reciclaje(
  p_linea_id uuid,
  p_ahora    timestamptz DEFAULT now(),
  p_limite   int DEFAULT 500)
RETURNS TABLE (
  contacto_id      uuid,
  nombre           text,
  telefono_e164    text,
  ultimo_mensaje_at timestamptz,
  ultimo_suyo_at   timestamptz,
  nos_esperaba     boolean,
  intento          int
)
LANGUAGE sql STABLE SECURITY INVOKER SET search_path = ''
AS $cand$
  WITH cfg AS (
    SELECT r.horas_silencio, r.max_intentos, r.dias_atras, r.incluir_esperando, r.simulacion,
           l.inmobiliaria_id, l.wa_phone_number_id AS pnid,
           -- Si la plantilla dice {{nombre}}, quien no tiene un nombre usable
           -- no entra: Meta rechaza una variable vacía y un «Hola ,» o un
           -- «Hola 🔥😈» es peor que nada.
           COALESCE(p.cuerpo ~ '\{\{\s*nombre\s*\}\}', false) AS pide_nombre
      FROM crm.reciclador_config r
      JOIN crm.lineas l ON l.id = r.linea_id
      LEFT JOIN crm.plantillas p ON p.id = r.plantilla_id
     WHERE r.linea_id = p_linea_id
  ),
  -- Lo que pasó por la línea dentro de la ventana, por persona.
  recientes AS (
    SELECT a.contacto_id,
           max(a.ocurrido_at) FILTER (WHERE a.tipo = 'mensaje_saliente') AS ult_nuestro,
           max(a.ocurrido_at) FILTER (WHERE a.tipo = 'mensaje_entrante'
                                        AND NOT crm.parece_respuesta_automatica(a.cuerpo))
             AS ult_suyo_linea
      FROM cfg
      JOIN crm.actividades a
        ON a.inmobiliaria_id = cfg.inmobiliaria_id
       AND a.ocurrido_at >= p_ahora - make_interval(days => cfg.dias_atras)
       AND a.ocurrido_at <= p_ahora
     WHERE a.wa_phone_number_id = cfg.pnid
       AND a.contacto_id IS NOT NULL
       AND a.tipo IN ('mensaje_entrante', 'mensaje_saliente')
     GROUP BY a.contacto_id
  ),
  muertos AS (
    SELECT r.contacto_id, s.ult_suyo,
           GREATEST(r.ult_nuestro, s.ult_suyo) AS ultimo,
           (r.ult_nuestro IS NULL OR s.ult_suyo >= r.ult_nuestro) AS nos_esperaba
      FROM recientes r
      CROSS JOIN cfg
      CROSS JOIN LATERAL (
        -- Su último mensaje por CUALQUIER línea: si nos escribió por otra,
        -- esta conversación no está muerta. Un contestador automático no
        -- es la persona: no cuenta (1 dic).
        SELECT max(a.ocurrido_at) AS ult_suyo
          FROM crm.actividades a
         WHERE a.contacto_id = r.contacto_id
           AND a.tipo = 'mensaje_entrante'
           AND a.ocurrido_at <= p_ahora
           AND NOT crm.parece_respuesta_automatica(a.cuerpo)
      ) s
     WHERE s.ult_suyo IS NOT NULL
       AND (
         -- Nosotros hablamos de último…
         r.ult_nuestro > s.ult_suyo
         -- …o nos dejó esperando, por ESTA línea, y la perilla lo permite.
         OR (cfg.incluir_esperando
             AND r.ult_suyo_linea = s.ult_suyo
             AND (r.ult_nuestro IS NULL OR s.ult_suyo >= r.ult_nuestro))
       )
       -- …y lleva el silencio que pide la configuración.
       AND GREATEST(r.ult_nuestro, s.ult_suyo)
           <= p_ahora - make_interval(hours => cfg.horas_silencio)
  )
  SELECT c.id, c.nombre, c.telefono_e164, m.ultimo, m.ult_suyo, m.nos_esperaba,
         (i.hechos + 1)::int
    FROM muertos m
    CROSS JOIN cfg
    JOIN crm.contactos c ON c.id = m.contacto_id
    CROSS JOIN LATERAL (
      -- Los intentos de ESTE silencio: los de después de su último mensaje.
      SELECT count(*)::int AS hechos, max(x.created_at) AS ultimo
        FROM crm.reciclador_intentos x
       WHERE x.contacto_id = c.id
         AND x.linea_id = p_linea_id
         AND x.created_at > m.ult_suyo
    ) i
   WHERE c.deleted_at IS NULL
     AND c.merged_into_id IS NULL
     AND c.consentimiento
     AND NOT c.opt_out
     AND c.telefono_e164 IS NOT NULL
     AND c.tipo IN ('cliente', 'ambos')
     -- Con el bot callado hay una persona atendiendo (escalamiento, a mano
     -- o relevo): no se le mete un mensaje automático en medio.
     AND c.bot_activo
     AND (NOT cfg.pide_nombre OR crm.nombre_para_saludo(c.nombre) IS NOT NULL)
     -- El tope de intentos, y entre uno y otro el mismo silencio. Se mide
     -- también desde el intento porque en simulación no sale mensaje.
     AND i.hechos < cfg.max_intentos
     AND (i.ultimo IS NULL
          OR i.ultimo <= p_ahora - make_interval(hours => cfg.horas_silencio))
     -- El tope por persona (1 dic): conteste o no, como mucho tantas
     -- plantillas en la ventana. En simulación cuentan las simuladas y,
     -- enviando de verdad, solo las que salieron.
     AND (SELECT count(*)
            FROM crm.reciclador_intentos x
           WHERE x.contacto_id = c.id
             AND x.simulado = cfg.simulacion
             AND x.created_at > p_ahora - crm.ventana_tope_reciclaje()
             AND x.created_at <= p_ahora) < crm.tope_reciclaje_por_persona()
     -- Nunca inquilinos con su caso administrativo abierto.
     AND NOT EXISTS (
       SELECT 1 FROM crm.oportunidades o
        WHERE o.contacto_id = c.id
          AND o.embudo = 'administrativa'
          AND o.estado = 'abierta')
     -- Si alguien del equipo cerró su oportunidad comercial después de que
     -- hablara (ganada o perdida), ya se decidió: no se recicla.
     AND NOT EXISTS (
       SELECT 1 FROM crm.oportunidades o
        WHERE o.contacto_id = c.id
          AND o.embudo = 'comercial'
          AND o.estado <> 'abierta'
          AND o.cerrada_at > m.ult_suyo)
     -- Con una visita agendada de hoy en adelante no está muerto.
     AND NOT EXISTS (
       SELECT 1
         FROM crm.actividades a
         JOIN public.citas ci ON ci.id = a.cita_id
        WHERE a.contacto_id = c.id
          AND a.cita_id IS NOT NULL
          AND ci.estado = 'agendada'
          AND ci.fecha >= crm.hoy())
     -- Algo ya en camino para esta persona: no se le manda otro encima.
     AND NOT EXISTS (
       SELECT 1 FROM crm.envios e
        WHERE e.contacto_id = c.id
          AND e.estado = 'pendiente'
          AND e.created_at > p_ahora - interval '1 day')
   ORDER BY m.ultimo ASC
   LIMIT p_limite;
$cand$;

COMMENT ON FUNCTION crm.candidatos_reciclaje(uuid, timestamptz, int) IS
  'LA regla del reciclador: conversaciones de esta línea calladas más de horas_silencio y dentro de dias_atras —hablamos de último, o (con incluir_esperando) nos dejó esperando por esta línea—, con consentimiento, sin opt-out, con el bot activo, sin visita agendada ni caso administrativo, con un nombre usable si la plantilla lo pide, con intentos por debajo del tope y sin pasar el tope por persona (crm.tope_reciclaje_por_persona). Las respuestas automáticas no cuentan como mensaje suyo. La usan la pantalla y el despachador.';

-- ---------------------------------------------------------------------
-- 5 · El despachador: reparte el tope del día y saluda bien
-- ---------------------------------------------------------------------
CREATE OR REPLACE FUNCTION crm.despachar_reciclaje(p_ahora timestamptz DEFAULT now())
RETURNS integer
LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = ''
AS $drc$
DECLARE
  v_url   text;
  v_token text;
  c       record;
  d       record;
  v_aviso text;
  v_local    timestamp;
  v_franja   jsonb;
  v_fraccion numeric;
  v_hoy      int;
  v_cuota    int;
  v_valores jsonb;
  v_cuerpo  text;
  v_envio   uuid;
  v_total   int := 0;
BEGIN
  PERFORM set_config('crm.reciclador', 'si', true);

  SELECT max(s.decrypted_secret) FILTER (WHERE s.name = 'crm_plataforma_url'),
         max(s.decrypted_secret) FILTER (WHERE s.name = 'crm_envio_token')
    INTO v_url, v_token
    FROM vault.decrypted_secrets s
   WHERE s.name IN ('crm_plataforma_url', 'crm_envio_token');

  FOR c IN
    SELECT r.*,
           l.embudo            AS linea_embudo,
           l.activa            AS linea_activa,
           l.wa_phone_number_id AS linea_pnid,
           l.token_invalido_at AS linea_token_invalido_at,
           p.activa            AS plantilla_activa,
           p.estado_meta       AS plantilla_estado,
           p.nombre_meta       AS plantilla_nombre_meta,
           p.idioma            AS plantilla_idioma,
           p.cuerpo            AS plantilla_cuerpo,
           p.wa_phone_number_id AS plantilla_linea
      FROM crm.reciclador_config r
      JOIN crm.lineas l ON l.id = r.linea_id
      LEFT JOIN crm.plantillas p ON p.id = r.plantilla_id
     WHERE r.activo
     ORDER BY r.linea_id
       FOR UPDATE OF r SKIP LOCKED
  LOOP
    v_aviso := CASE
      WHEN NOT c.linea_activa
        THEN 'En pausa: la línea no está activa.'
      WHEN c.linea_token_invalido_at IS NOT NULL AND NOT c.simulacion
        THEN 'En pausa: Meta rechaza la credencial de la línea; hay que reconectarla.'
      WHEN c.plantilla_id IS NULL
        THEN 'En pausa: falta elegir la plantilla.'
      WHEN c.plantilla_linea IS DISTINCT FROM c.linea_pnid
        THEN 'En pausa: la plantilla ya no es de esta línea.'
      WHEN NOT c.simulacion
           AND (NOT c.plantilla_activa OR c.plantilla_estado IS DISTINCT FROM 'aprobada')
        THEN 'En pausa: la plantilla no está aprobada por Meta.'
      WHEN NOT c.simulacion AND (v_url IS NULL OR v_token IS NULL)
        THEN 'En pausa: falta configurar el canal en la base (crm_plataforma_url y crm_envio_token en Vault).'
    END;
    IF v_aviso IS NOT NULL THEN
      UPDATE crm.reciclador_config
         SET ultimo_aviso = v_aviso, ultima_pasada_at = p_ahora
       WHERE linea_id = c.linea_id;
      CONTINUE;
    END IF;

    -- Fuera de horario (o festivo) no se manda: lo que espere sale en la
    -- siguiente franja, si sigue callado.
    IF NOT crm.en_horario_envio(c.horario, p_ahora) THEN
      UPDATE crm.reciclador_config
         SET ultimo_aviso = NULL, ultima_pasada_at = p_ahora
       WHERE linea_id = c.linea_id;
      CONTINUE;
    END IF;

    -- El tope es del día de calendario en la zona del horario (1 dic;
    -- antes eran las últimas 24 horas y la hora de arranque se corría).
    v_local := p_ahora AT TIME ZONE (c.horario ->> 'zona');
    SELECT count(*)::int INTO v_hoy
      FROM crm.reciclador_intentos x
     WHERE x.linea_id = c.linea_id
       AND x.created_at >= (v_local::date)::timestamp AT TIME ZONE (c.horario ->> 'zona')
       AND x.created_at <= p_ahora;
    IF v_hoy >= c.tope_diario THEN
      UPDATE crm.reciclador_config
         SET ultimo_aviso = 'Esperando: hoy ya salieron ' || c.tope_diario
                            || ' mensajes, el tope del día.',
             ultima_pasada_at = p_ahora
       WHERE linea_id = c.linea_id;
      CONTINUE;
    END IF;

    -- Y se reparte a lo largo de la franja de hoy: a cada pasada se puede
    -- llegar a la parte del tope que corresponde a lo que va de franja. De
    -- 8:00 a 18:00 con 50, sale uno cada 12 minutos y no los 50 en media
    -- hora: se parece más a una persona y Meta alcanza a devolver un error
    -- de calidad antes de que salgan todos.
    v_franja := c.horario -> 'franjas' -> (extract(isodow FROM v_local)::int::text);
    v_fraccion := COALESCE(
      LEAST(1, GREATEST(0,
        extract(epoch FROM (v_local::time - (v_franja ->> 0)::time))
        / NULLIF(extract(epoch FROM ((v_franja ->> 1)::time - (v_franja ->> 0)::time)), 0))),
      1);
    v_cuota := LEAST(c.tope_diario, ceil(c.tope_diario * v_fraccion)::int) - v_hoy;
    IF v_cuota <= 0 THEN
      UPDATE crm.reciclador_config
         SET ultimo_aviso = NULL, ultima_pasada_at = p_ahora
       WHERE linea_id = c.linea_id;
      CONTINUE;
    END IF;

    FOR d IN
      SELECT * FROM crm.candidatos_reciclaje(
        c.linea_id, p_ahora, LEAST(v_cuota, crm.lote_reciclador()))
    LOOP
      v_valores := CASE
        WHEN c.plantilla_cuerpo ~ '\{\{\s*nombre\s*\}\}'
          THEN jsonb_build_object('nombre', crm.nombre_para_saludo(d.nombre))
        ELSE '{}'::jsonb
      END;
      v_cuerpo := crm.rellenar_cuerpo(c.plantilla_cuerpo, v_valores);

      IF c.simulacion THEN
        INSERT INTO crm.reciclador_intentos
          (inmobiliaria_id, linea_id, contacto_id, numero, silencio_desde, simulado, cuerpo, created_at)
        VALUES
          (c.inmobiliaria_id, c.linea_id, d.contacto_id, d.intento, d.ultimo_mensaje_at, true,
           v_cuerpo, p_ahora);
      ELSE
        INSERT INTO crm.envios
          (inmobiliaria_id, contacto_id, plantilla_id, cuerpo, canal, estado,
           wa_phone_number_id, variables, tomado_at)
        VALUES
          (c.inmobiliaria_id, d.contacto_id, c.plantilla_id, v_cuerpo, 'meta', 'pendiente',
           c.linea_pnid, v_valores, p_ahora)
        RETURNING id INTO v_envio;

        INSERT INTO crm.reciclador_intentos
          (inmobiliaria_id, linea_id, contacto_id, numero, silencio_desde, simulado,
           envio_id, cuerpo, created_at)
        VALUES
          (c.inmobiliaria_id, c.linea_id, d.contacto_id, d.intento, d.ultimo_mensaje_at, false,
           v_envio, v_cuerpo, p_ahora);

        -- El cuerpo de lib/canal.ts (contrato C1) más `origen`, que le dice
        -- a la plataforma que no anote relevo.
        UPDATE crm.envios
           SET solicitud_http = crm.pedir_envio_a_plataforma(v_url, v_token, jsonb_build_object(
                 'inmobiliaria_id', c.inmobiliaria_id,
                 'telefono', d.telefono_e164,
                 'texto', v_cuerpo,
                 'envio_id', v_envio,
                 'origen', 'reciclador',
                 'desde', jsonb_build_object('wa_phone_number_id', c.linea_pnid,
                                             'embudo', c.linea_embudo),
                 'plantilla', jsonb_build_object('nombre_meta', c.plantilla_nombre_meta,
                                                 'idioma', c.plantilla_idioma,
                                                 'variables', v_valores)))
         WHERE id = v_envio;
      END IF;

      v_total := v_total + 1;
    END LOOP;

    UPDATE crm.reciclador_config
       SET ultimo_aviso = NULL, ultima_pasada_at = p_ahora
     WHERE linea_id = c.linea_id;
  END LOOP;

  RETURN v_total;
END $drc$;

COMMENT ON FUNCTION crm.despachar_reciclaje(timestamptz) IS
  'Cada 5 minutos (pg_cron): para cada línea con el reciclador encendido y en su horario, toma de crm.candidatos_reciclaje lo que le toca según el tope del día repartido a lo largo de la franja (como mucho crm.lote_reciclador() por pasada) y lo manda, o lo anota en simulación. Saluda con crm.nombre_para_saludo.';

REVOKE ALL ON FUNCTION crm.despachar_reciclaje(timestamptz) FROM PUBLIC, anon, authenticated;

-- ---------------------------------------------------------------------
-- 6 · Lo que ve la pantalla: un contestador no es «respondió»
-- ---------------------------------------------------------------------
CREATE OR REPLACE FUNCTION crm.resumen_reciclaje(p_linea_id uuid, p_dias int DEFAULT 7)
RETURNS TABLE (
  enviados    int,
  simulados   int,
  fallidos    int,
  respondieron int,
  en_espera   int
)
LANGUAGE sql STABLE SECURITY INVOKER SET search_path = ''
AS $res$
  WITH x AS (
    SELECT i.*, e.estado AS envio_estado,
           EXISTS (
             SELECT 1 FROM crm.actividades a
              WHERE a.contacto_id = i.contacto_id
                AND a.tipo = 'mensaje_entrante'
                AND a.ocurrido_at > i.created_at
                AND a.ocurrido_at <= i.created_at + interval '72 hours'
                AND NOT crm.parece_respuesta_automatica(a.cuerpo)) AS respondio
      FROM crm.reciclador_intentos i
      LEFT JOIN crm.envios e ON e.id = i.envio_id
     WHERE i.linea_id = p_linea_id
       AND i.created_at > now() - make_interval(days => p_dias)
  )
  SELECT
    count(*) FILTER (WHERE NOT simulado AND envio_estado IS DISTINCT FROM 'fallido')::int,
    count(*) FILTER (WHERE simulado)::int,
    count(*) FILTER (WHERE envio_estado = 'fallido')::int,
    count(*) FILTER (WHERE NOT simulado AND respondio)::int,
    (SELECT count(*)::int FROM crm.candidatos_reciclaje(p_linea_id, now(), 1000))
  FROM x;
$res$;

COMMENT ON FUNCTION crm.resumen_reciclaje(uuid, int) IS
  'Cómo va el reciclador de una línea: enviados, simulados, fallidos y cuántos respondieron en 72 horas (sin contar contestadores automáticos), más cuántos esperan turno ahora.';

CREATE OR REPLACE FUNCTION crm.historial_reciclaje(p_linea_id uuid, p_limite int DEFAULT 50)
RETURNS TABLE (
  intento_id  uuid,
  contacto_id uuid,
  nombre      text,
  telefono_e164 text,
  numero      int,
  simulado    boolean,
  creado_at   timestamptz,
  estado      text,
  error       text,
  respondio_at timestamptz
)
LANGUAGE sql STABLE SECURITY INVOKER SET search_path = ''
AS $his$
  SELECT i.id, i.contacto_id, c.nombre, c.telefono_e164, i.numero::int, i.simulado,
         i.created_at,
         CASE WHEN i.simulado THEN 'simulado' ELSE COALESCE(e.estado, 'pendiente') END,
         e.error,
         (SELECT min(a.ocurrido_at) FROM crm.actividades a
           WHERE a.contacto_id = i.contacto_id
             AND a.tipo = 'mensaje_entrante'
             AND a.ocurrido_at > i.created_at
             AND NOT crm.parece_respuesta_automatica(a.cuerpo))
    FROM crm.reciclador_intentos i
    JOIN crm.contactos c ON c.id = i.contacto_id
    LEFT JOIN crm.envios e ON e.id = i.envio_id
   WHERE i.linea_id = p_linea_id
   ORDER BY i.created_at DESC
   LIMIT LEAST(GREATEST(p_limite, 1), 200);
$his$;

COMMENT ON FUNCTION crm.historial_reciclaje(uuid, int) IS
  'Los últimos intentos del reciclador de una línea, con su estado y cuándo respondió la persona (si respondió; un contestador automático no cuenta).';

-- ---------------------------------------------------------------------
-- 7 · proyectar_mensaje: el reciclador no es una persona del equipo
--
-- La plataforma guarda la plantilla en agente_comercial_mensajes con rol
-- 'asesor' (para que el bot la vea en su historial como algo que dijo la
-- inmobiliaria). Aquí se reconoce por su envío —mismo wa_message_id, o el
-- mismo texto en los 15 minutos siguientes a un intento de verdad de esa
-- persona— y entra con origen 'sistema' y metadata.reciclador. Así no la
-- toman por respuesta del equipo crm.esperando_desde, crm.bot_atendido_desde
-- ni la analítica. El chat la muestra como «Automático».
--
-- El resto es la versión de 20261028100001 (BSUID), que es la que corre
-- en producción (comprobado el 1 dic).
-- ---------------------------------------------------------------------
CREATE OR REPLACE FUNCTION crm.proyectar_mensaje()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
DECLARE
  v_org      uuid;
  v_contacto uuid;
  v_ids      jsonb := '[]'::jsonb;
  v_tel      text;
  v_bsuid    text;
  v_conv     record;
  v_pnid     text;
  v_wamid    text;
  v_tipo     text;
  v_dup_id   bigint;
  v_cuerpo   text;
  v_escalado boolean := false;
  v_reciclador boolean := false;
BEGIN
  BEGIN
    v_pnid := NULLIF(btrim(to_jsonb(NEW) ->> 'wa_phone_number_id'), '');
    v_wamid := NULLIF(btrim(to_jsonb(NEW) ->> 'wa_message_id'), '');

    SELECT c.inmobiliaria_id, c.telefono, c.cliente_nombre,
           c.kommo_lead_id, c.kommo_contact_id
      INTO v_conv
      FROM public.agente_comercial_conversaciones c
     WHERE c.id = NEW.conversacion_id;

    IF NOT FOUND THEN
      RETURN NULL;
    END IF;

    v_org := v_conv.inmobiliaria_id;
    v_tel := crm.normalizar_telefono(v_conv.telefono);

    -- Solo líneas oficiales: lo que no llega por una línea de crm.lineas
    -- (el bot comercial por Kommo y n8n, que no trae wa_phone_number_id) no
    -- entra. Solo le sirve al freno de esa persona, si tiene uno: quién
    -- escribió por última vez y si alguien del equipo la atendió.
    IF crm.solo_lineas_oficiales(v_org)
       AND NOT (v_pnid IS NOT NULL AND EXISTS (
             SELECT 1 FROM crm.lineas l
              WHERE l.inmobiliaria_id = v_org
                AND l.wa_phone_number_id = v_pnid)) THEN
      IF v_tel IS NOT NULL AND NEW.rol IN ('usuario', 'asesor') THEN
        UPDATE crm.frenos_bot f
           SET ultimo_entrante_at = CASE WHEN NEW.rol = 'usuario'
                 THEN GREATEST(COALESCE(f.ultimo_entrante_at, NEW.created_at), NEW.created_at)
                 ELSE f.ultimo_entrante_at END,
               atendido_at = CASE WHEN NEW.rol = 'asesor'
                 THEN GREATEST(COALESCE(f.atendido_at, NEW.created_at), NEW.created_at)
                 ELSE f.atendido_at END
         WHERE f.inmobiliaria_id = v_org
           AND f.telefono_e164 = v_tel;
      END IF;
      RETURN NULL;
    END IF;

    IF v_tel IS NOT NULL THEN
      v_ids := v_ids || jsonb_build_array(
        jsonb_build_object('tipo', 'telefono_e164', 'valor', v_tel));
    END IF;
    -- Quien tiene «@» en WhatsApp y no nos ha dado el número llega con su
    -- BSUID en lugar del teléfono (20261028100001): esa es su identidad.
    IF v_tel IS NULL AND btrim(v_conv.telefono) ~ '^[A-Z]{2}\.(ENT\.)?[A-Za-z0-9]{1,128}$' THEN
      v_bsuid := btrim(v_conv.telefono);
      v_ids := v_ids || jsonb_build_array(
        jsonb_build_object('tipo', 'whatsapp_bsuid', 'valor', v_bsuid));
    END IF;
    -- Con solo líneas oficiales, aquí solo llega lo que entró por una línea
    -- de crm.lineas (la guarda de arriba corta lo demás). Esa persona es la
    -- de ESE teléfono: el lead y el contacto de Kommo que arrastre la
    -- conversación son de la era anterior y no se le pegan (26 oct). Las
    -- identidades que ya tenga no se tocan.
    IF NOT crm.solo_lineas_oficiales(v_org) THEN
      IF v_conv.kommo_lead_id IS NOT NULL THEN
        v_ids := v_ids || jsonb_build_array(
          jsonb_build_object('tipo', 'kommo_lead', 'valor', v_conv.kommo_lead_id));
      END IF;
      IF v_conv.kommo_contact_id IS NOT NULL THEN
        v_ids := v_ids || jsonb_build_array(
          jsonb_build_object('tipo', 'kommo_contact', 'valor', v_conv.kommo_contact_id));
      END IF;
    END IF;

    v_contacto := crm.resolver_contacto(
      v_org, v_ids, v_conv.cliente_nombre, 'whatsapp', 'cliente',
      CASE WHEN v_bsuid IS NULL THEN v_conv.telefono END);

    IF v_contacto IS NULL THEN
      RETURN NULL;
    END IF;

    v_tipo := CASE WHEN NEW.rol = 'usuario' THEN 'mensaje_entrante' ELSE 'mensaje_saliente' END;

    -- El agente guarda su borrador CRUDO, con la etiqueta [ESCALAR] al
    -- principio cuando pide un asesor (la lee n8n y la memoria del bot). Al
    -- cliente nunca le llega; en el chat del CRM tampoco se enseña: se quita
    -- y queda dicho en metadata.escalado.
    v_cuerpo := NEW.contenido;
    IF NEW.rol = 'agente' AND NEW.contenido ~* '^\s*\[ESCALAR\]' THEN
      v_cuerpo   := regexp_replace(NEW.contenido, '^\s*\[ESCALAR\]\s*', '', 'i');
      v_escalado := true;
    END IF;

    -- La plantilla del reciclador llega con rol 'asesor' pero no la
    -- escribió nadie del equipo (1 dic). La plataforma anota el
    -- wa_message_id en el envío ANTES de guardar el mensaje; el texto en
    -- la ventana del intento cubre el caso en que esa anotación falló.
    IF NEW.rol = 'asesor' THEN
      v_reciclador := EXISTS (
        SELECT 1
          FROM crm.reciclador_intentos i
          JOIN crm.envios e ON e.id = i.envio_id
         WHERE i.contacto_id = v_contacto
           AND NOT i.simulado
           AND i.created_at >= NEW.created_at - interval '15 minutes'
           AND i.created_at <= NEW.created_at + interval '1 minute'
           AND ((v_wamid IS NOT NULL AND e.wa_message_id = v_wamid)
                OR e.cuerpo = NEW.contenido));
    END IF;

    -- Red contra duplicados del historial:
    -- Si trae wamid y coincide con otra actividad del mismo contacto sin wamid,
    -- en la misma dirección (agente y asesor cuentan ambos como mensaje_saliente),
    -- con el mismo texto y a ±2 minutos, no la proyectamos y dejamos rastro.
    IF v_wamid IS NOT NULL THEN
      SELECT a.id INTO v_dup_id
        FROM crm.actividades a
       WHERE a.contacto_id = v_contacto
         AND a.tipo = v_tipo
         AND (a.metadata ->> 'wa_message_id') IS NULL
         AND a.cuerpo = v_cuerpo
         AND a.ocurrido_at >= (NEW.created_at - interval '2 minutes')
         AND a.ocurrido_at <= (NEW.created_at + interval '2 minutes')
       LIMIT 1;

      IF v_dup_id IS NOT NULL THEN
        PERFORM crm.registrar_fallo(
          v_org, 'duplicado_historial', 'agente_comercial_mensajes', NEW.id::text,
          jsonb_build_object(
            'contacto_id', v_contacto,
            'wa_message_id', v_wamid,
            'actividad_existente_id', v_dup_id
          ),
          'Mensaje con wamid coincide con actividad previa sin wamid (deduplicado)');
        RETURN NULL;
      END IF;
    END IF;

    INSERT INTO crm.actividades (
      inmobiliaria_id, tipo, origen, contacto_id, cuerpo, ocurrido_at, metadata,
      wa_phone_number_id)
    VALUES (
      v_org,
      v_tipo,
      CASE
        WHEN v_reciclador          THEN 'sistema'
        WHEN NEW.rol = 'usuario'   THEN 'humano'
        WHEN NEW.rol = 'asesor'    THEN 'humano'
        ELSE                            'agente_ia'
      END,
      v_contacto, v_cuerpo, NEW.created_at,
      jsonb_build_object(
        'origen_tabla', 'agente_comercial_mensajes',
        'origen_id', NEW.id::text,
        'wa_message_id', v_wamid
      )
        -- La foto, el audio o el documento (ver la migración 2026-10-25 de la
        -- plataforma). Se lee con to_jsonb para no depender de la columna.
        || CASE WHEN jsonb_typeof(to_jsonb(NEW) -> 'medio') = 'object'
                THEN jsonb_build_object('medio', to_jsonb(NEW) -> 'medio')
                ELSE '{}'::jsonb END
        || CASE WHEN v_escalado THEN '{"escalado": true}'::jsonb ELSE '{}'::jsonb END
        || CASE WHEN v_reciclador THEN '{"reciclador": true}'::jsonb ELSE '{}'::jsonb END,
      v_pnid)
    ON CONFLICT DO NOTHING;

    UPDATE crm.contactos
       SET ultima_actividad_at = GREATEST(
             COALESCE(ultima_actividad_at, NEW.created_at), NEW.created_at)
     WHERE id = v_contacto;

  EXCEPTION WHEN OTHERS THEN
    PERFORM crm.registrar_fallo(
      v_org, 'mensaje_whatsapp', 'agente_comercial_mensajes', NEW.id::text,
      jsonb_build_object('conversacion_id', NEW.conversacion_id), SQLERRM);
  END;

  RETURN NULL;
END $function$;

-- ---------------------------------------------------------------------
-- 8 · Los que ya se guardaron como 'humano'
--
-- Las actividades solo tienen disparadores AFTER INSERT: corregirlas no
-- mueve oportunidades ni reclama contactos. En producción, el 1 dic,
-- eran 300.
-- ---------------------------------------------------------------------
DO $corregir$
DECLARE
  v_n int;
BEGIN
  UPDATE crm.actividades a
     SET origen   = 'sistema',
         metadata = a.metadata || '{"reciclador": true}'::jsonb
    FROM crm.reciclador_intentos i
    JOIN crm.envios e ON e.id = i.envio_id
   WHERE NOT i.simulado
     AND e.wa_message_id IS NOT NULL
     AND a.contacto_id = i.contacto_id
     AND a.tipo = 'mensaje_saliente'
     AND a.origen = 'humano'
     AND a.metadata ->> 'wa_message_id' = e.wa_message_id;
  GET DIAGNOSTICS v_n = ROW_COUNT;
  RAISE NOTICE 'Mensajes del reciclador que pasan de humano a sistema: %', v_n;
END $corregir$;
