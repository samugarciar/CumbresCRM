-- =====================================================================
-- La vista móvil de los asesores (1 dic 2026)
--
-- LO QUE PASABA
-- El embudo se movía solo hasta «Visita realizada» y ahí se quedaba a
-- ciegas: 527 citas y cero marcadas por una persona, así que la visita se
-- PRESUME (decisión 9). Después solo existía «En estudio», manual y sin
-- nadie que la pulsara. Las asesoras trabajan desde el celular y el CRM no
-- tenía nada pensado para eso.
--
-- LO QUE CAMBIA
-- Desde /m (pantallas mínimas para celular) cada asesora marca tres hechos,
-- en orden: quién SÍ fue a la visita, quién entregó la documentación y
-- quién firmó. El embudo comercial queda:
--
--   visita_agendada → visita_realizada → en_estudio → ganada
--                     (la marca la       («Documentación»)  (firmó)
--                      asesora)
--
-- Y lo que faltaba del otro lado: «No fue». La cita pasa a 'no_asistio'
-- en la plataforma (su migración 2026-12-01_cita_no_asistio.sql, que va
-- ANTES que ésta en producción) y aquí queda como actividad propia.
--
-- NI UNA ESCRITURA EN public. La marca de la cita la hacen los RPC de la
-- plataforma (marcar_cita_realizada, marcar_cita_no_asistio,
-- desmarcar_cita); documentación y firma van por crm.mover_etapa y
-- crm.cerrar_oportunidad, que ya existían.
--
-- LA VISITA PRESUNTA NO SE TOCA. Mientras las asesoras no marquen todo, es
-- lo único que llena el peldaño. Cuando el hábito exista, quitarla es una
-- migración aparte y una decisión de Samuel.
--
-- Idempotente.
-- =====================================================================

-- ---------------------------------------------------------------------
-- 1. «En estudio» se llama «Documentación»
--
-- Es el mismo momento del negocio: la persona entrega los papeles y entra
-- a estudio. El código no cambia (lo usan transiciones, pruebas y el
-- tablero); cambia la palabra, que es la que usa el equipo.
-- ---------------------------------------------------------------------
UPDATE crm.etapas
   SET etiqueta = 'Documentación'
 WHERE codigo = 'en_estudio' AND embudo = 'comercial';

-- ---------------------------------------------------------------------
-- 2. Un tipo de actividad nuevo: la persona no llegó
-- ---------------------------------------------------------------------
ALTER TABLE crm.actividades DROP CONSTRAINT IF EXISTS actividades_tipo_check;
ALTER TABLE crm.actividades ADD CONSTRAINT actividades_tipo_check CHECK (tipo IN (
    'mensaje_entrante', 'mensaje_saliente', 'nota', 'llamada',
    'visita_agendada', 'visita_realizada', 'visita_cancelada',
    'visita_no_asistio',
    'solicitud_apertura', 'sistema'
  )) NOT VALID;
ALTER TABLE crm.actividades VALIDATE CONSTRAINT actividades_tipo_check;

-- ---------------------------------------------------------------------
-- 3. Retroceder cuando la visita resulta no haber ocurrido
--
-- El avance automático solo va hacia adelante, y así debe seguir para los
-- mensajes. Pero hay dos hechos que DESMIENTEN el peldaño «Visita
-- realizada»: la asesora marca «No fue» sobre una visita que el sistema ya
-- había presumido, o deshace una marca puesta por error. Sin esto, quien
-- no fue se queda para siempre entre los que visitaron.
--
-- Solo retrocede desde 'visita_realizada': «Documentación» la puso una
-- persona y no se le quita por una cita. Y solo si de verdad ya no queda
-- evidencia de visita (otra cita realizada, o una presunta).
-- ---------------------------------------------------------------------
CREATE OR REPLACE FUNCTION crm.retroceder_visita(p_contacto_id uuid)
RETURNS boolean
LANGUAGE plpgsql SECURITY DEFINER SET search_path = ''
AS $retro$
DECLARE
  v_op    crm.oportunidades%ROWTYPE;
  v_orden smallint;
  v_nueva text;
BEGIN
  SELECT * INTO v_op FROM crm.oportunidades o
   WHERE o.contacto_id = p_contacto_id AND o.estado = 'abierta'
     AND o.embudo = 'comercial';

  IF v_op.id IS NULL OR v_op.etapa <> 'visita_realizada' THEN
    RETURN false;
  END IF;

  v_orden := crm.orden_por_evidencia(p_contacto_id);
  IF v_orden >= 5 THEN
    RETURN false;   -- sigue habiendo una visita que lo sostiene
  END IF;

  SELECT e.codigo INTO v_nueva FROM crm.etapas e
   WHERE e.embudo = 'comercial' AND e.orden = v_orden;
  IF v_nueva IS NULL THEN
    RETURN false;
  END IF;

  UPDATE crm.oportunidades
     SET etapa = v_nueva, etapa_at = now(), updated_at = now()
   WHERE id = v_op.id;

  INSERT INTO crm.transiciones
    (inmobiliaria_id, oportunidad_id, etapa_desde, etapa_hasta,
     estado_hasta, origen, motivo)
  VALUES (v_op.inmobiliaria_id, v_op.id, v_op.etapa, v_nueva,
          'abierta', 'sistema', 'La visita no se realizó');

  RETURN true;
END $retro$;

COMMENT ON FUNCTION crm.retroceder_visita(uuid) IS
  'De sistema. Saca de «Visita realizada» a quien la asesora marcó como «No fue» o cuya marca se deshizo, si no queda otra visita que lo sostenga.';

-- ---------------------------------------------------------------------
-- 4. La proyección de la cita aprende dos cosas
--
--   · 'no_asistio' es una actividad propia (antes habría caído en
--     'visita_agendada' y se habría perdido por duplicada).
--   · Deshacer: la cita vuelve de 'completada' o 'no_asistio' a
--     'agendada'. Se borra la actividad de la marca —era un error, no un
--     hecho— y se revisa si la oportunidad tiene que retroceder.
--
-- Y la actividad guarda QUIÉN marcó (`marcada_por`): es lo que separa una
-- visita vista por una persona de las 488 que se completaron en bloque el
-- 14 sep, y lo que le dice a la pantalla de seguimiento de quién es cada
-- persona. Se lee con to_jsonb(NEW) para no depender de que la columna
-- no_asistio_por exista ya en la base donde corre.
--
-- El resto es la función del 16 oct (solo líneas oficiales), sin cambios.
-- ---------------------------------------------------------------------
CREATE OR REPLACE FUNCTION crm.proyectar_cita()
RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = ''
AS $$
DECLARE
  v_contacto uuid;
  v_ids      jsonb := '[]'::jsonb;
  v_tel      text;
  v_tipo     text;
  v_marco    text;
BEGIN
  BEGIN
    v_tel := crm.normalizar_telefono(NEW.cliente_telefono);
    IF v_tel IS NOT NULL THEN
      v_ids := v_ids || jsonb_build_array(
        jsonb_build_object('tipo', 'telefono_e164', 'valor', v_tel));
    END IF;
    IF NEW.cliente_email IS NOT NULL AND NEW.cliente_email <> '' THEN
      v_ids := v_ids || jsonb_build_array(
        jsonb_build_object('tipo', 'email', 'valor', lower(trim(NEW.cliente_email))));
    END IF;

    -- Solo líneas oficiales: la cita entra si la persona ya está en el CRM.
    IF crm.solo_lineas_oficiales(NEW.inmobiliaria_id)
       AND NOT crm.ya_esta_en_el_crm(NEW.inmobiliaria_id, v_ids) THEN
      RETURN NULL;
    END IF;

    v_contacto := crm.resolver_contacto(
      NEW.inmobiliaria_id, v_ids, NEW.cliente_nombre, 'cita',
      'cliente', NEW.cliente_telefono);
    IF v_contacto IS NULL THEN
      PERFORM crm.registrar_fallo(
        NEW.inmobiliaria_id, 'cita', 'citas', NEW.id::text,
        jsonb_build_object(
          'motivo', 'no se pudo resolver el contacto',
          'cliente_telefono', NEW.cliente_telefono,
          'cliente_nombre', NEW.cliente_nombre,
          'fecha', NEW.fecha),
        'Sin identidad utilizable: el teléfono no normaliza y no hay correo');
      RETURN NULL;
    END IF;

    -- Deshacer una marca: la cita vuelve a estar agendada.
    IF TG_OP = 'UPDATE' AND NEW.estado = 'agendada'
       AND OLD.estado IN ('completada', 'no_asistio') THEN
      DELETE FROM crm.actividades a
       WHERE a.cita_id = NEW.id
         AND a.tipo IN ('visita_realizada', 'visita_no_asistio');
      PERFORM crm.retroceder_visita(v_contacto);
      RETURN NULL;
    END IF;

    v_tipo := CASE NEW.estado
                WHEN 'completada' THEN 'visita_realizada'
                WHEN 'cancelada'  THEN 'visita_cancelada'
                WHEN 'no_asistio' THEN 'visita_no_asistio'
                ELSE 'visita_agendada'
              END;
    v_marco := CASE NEW.estado
                 WHEN 'completada' THEN to_jsonb(NEW)->>'completada_por'
                 WHEN 'no_asistio' THEN to_jsonb(NEW)->>'no_asistio_por'
               END;

    INSERT INTO crm.actividades (
      inmobiliaria_id, tipo, origen, contacto_id, inmueble_id, cita_id,
      ocurrido_at, metadata)
    VALUES (
      NEW.inmobiliaria_id, v_tipo, 'sistema', v_contacto,
      NEW.inmueble_id, NEW.id,
      CASE WHEN TG_OP = 'INSERT' THEN NEW.created_at
           ELSE now() END,
      jsonb_strip_nulls(jsonb_build_object(
        'origen_tabla', 'citas',
        'origen_id', NEW.id::text ||
          CASE WHEN v_tipo = 'visita_agendada' THEN '' ELSE ':' || NEW.estado END,
        'fecha', NEW.fecha, 'hora', NEW.hora_inicio,
        'marcada_por', v_marco)))
    ON CONFLICT DO NOTHING;
    UPDATE crm.contactos
       SET ultima_actividad_at = GREATEST(COALESCE(ultima_actividad_at, now()), now())
     WHERE id = v_contacto;

    -- «No fue» desmiente una visita que el sistema ya había presumido.
    IF v_tipo = 'visita_no_asistio' THEN
      PERFORM crm.retroceder_visita(v_contacto);
    END IF;
  EXCEPTION WHEN OTHERS THEN
    PERFORM crm.registrar_fallo(
      NEW.inmobiliaria_id, 'cita', 'citas', NEW.id::text,
      jsonb_build_object('estado', NEW.estado), SQLERRM);
  END;
  RETURN NULL;
END $$;

-- ---------------------------------------------------------------------
-- 5. Las visitas, como las ve quien las atiende
--
-- security_invoker: la RLS de public.citas ya hace el trabajo. Una asesora
-- solo ve las citas de sus franjas; la administradora, todas. Trae el
-- contacto y la oportunidad para saltar de la visita a su seguimiento.
-- ---------------------------------------------------------------------
CREATE OR REPLACE VIEW crm.v_visitas WITH (security_invoker = true) AS
  SELECT
    ci.id,
    ci.inmobiliaria_id,
    ci.fecha,
    ci.hora_inicio,
    ci.hora_fin,
    ci.estado,
    ci.confirmada_at,
    ci.cliente_nombre,
    ci.cliente_telefono,
    crm.normalizar_telefono(ci.cliente_telefono) AS telefono_e164,
    ci.alcance,
    ci.unidad,
    ci.inmueble_id,
    i.titulo  AS inmueble_titulo,
    i.barrio  AS inmueble_barrio,
    i.ciudad  AS inmueble_ciudad,
    f.asesor_id,
    v.contacto_id,
    o.id      AS oportunidad_id,
    o.etapa   AS oportunidad_etapa,
    o.estado  AS oportunidad_estado
  FROM public.citas ci
  JOIN public.franjas_horarias f ON f.id = ci.franja_id
  LEFT JOIN public.inmuebles i ON i.id = ci.inmueble_id
  LEFT JOIN LATERAL (
    SELECT a.contacto_id FROM crm.actividades a
     WHERE a.cita_id = ci.id AND a.contacto_id IS NOT NULL
     ORDER BY a.id LIMIT 1
  ) v ON true
  LEFT JOIN LATERAL (
    SELECT o2.id, o2.etapa, o2.estado FROM crm.oportunidades o2
     WHERE o2.contacto_id = v.contacto_id AND o2.embudo = 'comercial'
     ORDER BY (o2.estado = 'abierta') DESC, o2.created_at DESC LIMIT 1
  ) o ON true;

COMMENT ON VIEW crm.v_visitas IS
  'Citas con su asesor, su inmueble y la oportunidad de la persona. La RLS de public.citas decide cuáles ve cada quien.';

REVOKE INSERT, UPDATE, DELETE ON crm.v_visitas FROM authenticated;
GRANT SELECT ON crm.v_visitas TO authenticated;

-- El salto de la cita a su actividad se hace por cita_id en cada fila de
-- la vista y en cada deshacer.
CREATE INDEX IF NOT EXISTS actividades_cita
  ON crm.actividades (cita_id) WHERE cita_id IS NOT NULL;

-- ---------------------------------------------------------------------
-- 6. El seguimiento: quién visitó, quién entregó papeles, quién firmó
--
-- Parte de las visitas que UNA PERSONA marcó como realizadas (la
-- actividad lleva `marcada_por`), no de las presuntas: aquí solo entra lo
-- que alguien vio ocurrir. De cada persona, su visita más reciente y la
-- oportunidad comercial que le corresponde:
--
--   visito      abierta en «Visita realizada»   → falta la documentación
--   documentos  abierta en «Documentación»      → falta la firma
--   firmo       ganada después de esa visita, en los últimos 30 días
--
-- SECURITY INVOKER y solo tablas del CRM: no lee public.citas, así que
-- «Todo el equipo» funciona para una asesora aunque la RLS de la
-- plataforma no le deje ver las citas de su compañera.
-- ---------------------------------------------------------------------
CREATE OR REPLACE FUNCTION crm.seguimiento_visitas(p_todas boolean DEFAULT false)
RETURNS TABLE (
  oportunidad_id  uuid,
  contacto_id     uuid,
  nombre          text,
  telefono_e164   text,
  fase            text,
  fase_at         timestamptz,
  visita_at       timestamptz,
  visita_fecha    date,
  cita_id         uuid,
  inmueble_id     uuid,
  inmueble_titulo text,
  inmueble_barrio text,
  inmueble_ciudad text,
  asesor_id       uuid,
  asesor_nombre   text,
  es_mia          boolean
)
LANGUAGE sql STABLE SECURITY INVOKER SET search_path = ''
AS $seguimiento$
  WITH visitas AS (
    SELECT DISTINCT ON (a.contacto_id)
           a.contacto_id, a.cita_id, a.inmueble_id, a.ocurrido_at,
           (a.metadata->>'fecha')::date       AS fecha,
           (a.metadata->>'marcada_por')::uuid AS asesor_id
      FROM crm.actividades a
     WHERE a.tipo = 'visita_realizada'
       AND a.metadata ? 'marcada_por'
       AND a.contacto_id IS NOT NULL
       AND a.ocurrido_at > now() - interval '90 days'
     ORDER BY a.contacto_id, a.ocurrido_at DESC
  )
  SELECT o.id, c.id, c.nombre, c.telefono_e164,
         CASE WHEN o.estado = 'ganada'     THEN 'firmo'
              WHEN o.etapa  = 'en_estudio' THEN 'documentos'
              ELSE 'visito' END,
         CASE WHEN o.estado = 'ganada' THEN o.cerrada_at ELSE o.etapa_at END,
         v.ocurrido_at, v.fecha, v.cita_id,
         COALESCE(o.inmueble_id, v.inmueble_id),
         i.titulo, i.barrio, i.ciudad,
         v.asesor_id, u.nombre_completo,
         v.asesor_id = (SELECT auth.uid())
    FROM visitas v
    JOIN crm.contactos c ON c.id = v.contacto_id AND c.deleted_at IS NULL
    JOIN LATERAL (
      SELECT o2.* FROM crm.oportunidades o2
       WHERE o2.contacto_id = v.contacto_id
         AND o2.embudo = 'comercial'
         AND (
           (o2.estado = 'abierta' AND o2.etapa IN ('visita_realizada', 'en_estudio'))
           OR (o2.estado = 'ganada'
               AND o2.cerrada_at >= v.ocurrido_at
               AND o2.cerrada_at > now() - interval '30 days')
         )
       ORDER BY (o2.estado = 'abierta') DESC, o2.cerrada_at DESC NULLS LAST
       LIMIT 1
    ) o ON true
    LEFT JOIN crm.v_inmuebles i ON i.id = COALESCE(o.inmueble_id, v.inmueble_id)
    LEFT JOIN crm.v_asesores  u ON u.id = v.asesor_id
   WHERE p_todas OR v.asesor_id = (SELECT auth.uid())
   ORDER BY CASE WHEN o.estado = 'ganada' THEN 3
                 WHEN o.etapa = 'en_estudio' THEN 2 ELSE 1 END,
            v.ocurrido_at DESC;
$seguimiento$;

COMMENT ON FUNCTION crm.seguimiento_visitas(boolean) IS
  'La pantalla móvil de seguimiento: personas con visita marcada por una asesora y en qué van (visitó, documentos, firmó). p_todas = todo el equipo.';

GRANT EXECUTE ON FUNCTION crm.seguimiento_visitas(boolean) TO authenticated;
