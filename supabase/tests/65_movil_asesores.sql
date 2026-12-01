-- =====================================================================
-- La vista móvil de los asesores (20261201140001).
--
-- La asesora marca quién fue a la visita, quién entregó la documentación
-- y quién firmó. «No fue» y deshacer desmienten el peldaño «Visita
-- realizada» cuando ya no queda una visita que lo sostenga.
-- =====================================================================
BEGIN;
SET search_path TO extensions, public;

SELECT plan(19);

DELETE FROM crm.lineas;
DELETE FROM crm.contactos;
DELETE FROM crm.preferencias;
DELETE FROM public.citas;

-- Lo que la plataforma trae en su migración 2026-12-01_cita_no_asistio.sql.
-- La línea base local es una foto de producción anterior a esa fecha.
ALTER TABLE public.citas DROP CONSTRAINT IF EXISTS citas_estado_check;
ALTER TABLE public.citas ADD CONSTRAINT citas_estado_check
  CHECK (estado IN ('agendada', 'cancelada', 'completada', 'no_asistio'));
ALTER TABLE public.citas
  ADD COLUMN IF NOT EXISTS no_asistio_at  timestamptz,
  ADD COLUMN IF NOT EXISTS no_asistio_por uuid;

SELECT is(
  (SELECT etiqueta FROM crm.etapas WHERE codigo = 'en_estudio'),
  'Documentación',
  '«En estudio» se llama «Documentación»'
);

-- La franja de ayer es del asesor de Alfa.
INSERT INTO public.franjas_horarias
  (id, inmobiliaria_id, inmueble_id, asesor_id, fecha, hora_inicio, hora_fin, creado_por)
VALUES ('f6300001-0000-0000-0000-000000000001', '11111111-1111-1111-1111-111111111111',
        'a1111111-1111-1111-1111-111111111111', 'cccccccc-cccc-cccc-cccc-cccccccccccc',
        crm.hoy() - 1, '09:00', '12:00', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa');

-- Ana: visita de ayer SIN confirmar (no hay presunción que la sostenga).
-- Beto: visita de ayer CONFIRMADA (el sistema la presume realizada).
INSERT INTO public.citas
  (id, inmobiliaria_id, franja_id, inmueble_id, fecha, hora_inicio, hora_fin,
   cliente_nombre, cliente_telefono, confirmada_at)
VALUES
  ('cc630001-0000-0000-0000-000000000001', '11111111-1111-1111-1111-111111111111',
   'f6300001-0000-0000-0000-000000000001', 'a1111111-1111-1111-1111-111111111111',
   crm.hoy() - 1, '09:00', '09:30', 'Ana Visita', '+573006300001', NULL),
  ('cc630002-0000-0000-0000-000000000002', '11111111-1111-1111-1111-111111111111',
   'f6300001-0000-0000-0000-000000000001', 'a1111111-1111-1111-1111-111111111111',
   crm.hoy() - 1, '10:00', '10:30', 'Beto Ausente', '+573006300002', now() - interval '2 days');

-- ---------------------------------------------------------------------
-- 1. «Sí fue»
-- ---------------------------------------------------------------------
UPDATE public.citas
   SET estado = 'completada', completada_at = now(),
       completada_por = 'cccccccc-cccc-cccc-cccc-cccccccccccc'
 WHERE id = 'cc630001-0000-0000-0000-000000000001';

SELECT is(
  (SELECT a.metadata->>'marcada_por' FROM crm.actividades a
    WHERE a.cita_id = 'cc630001-0000-0000-0000-000000000001' AND a.tipo = 'visita_realizada'),
  'cccccccc-cccc-cccc-cccc-cccccccccccc',
  'La visita realizada guarda quién la marcó'
);

SELECT is(
  (SELECT o.etapa FROM crm.oportunidades o JOIN crm.contactos c ON c.id = o.contacto_id
    WHERE c.telefono_e164 = '+573006300001' AND o.estado = 'abierta'),
  'visita_realizada',
  'Y la oportunidad sube a «Visita realizada»'
);

-- ---------------------------------------------------------------------
-- 2. «No fue» desmiente la visita presunta
-- ---------------------------------------------------------------------
SELECT crm.recalcular_oportunidad(
  (SELECT id FROM crm.contactos WHERE telefono_e164 = '+573006300002'));

SELECT is(
  (SELECT o.etapa FROM crm.oportunidades o JOIN crm.contactos c ON c.id = o.contacto_id
    WHERE c.telefono_e164 = '+573006300002' AND o.estado = 'abierta'),
  'visita_realizada',
  'Confirmada y pasada: el sistema la presume realizada'
);

UPDATE public.citas
   SET estado = 'no_asistio', no_asistio_at = now(),
       no_asistio_por = 'cccccccc-cccc-cccc-cccc-cccccccccccc'
 WHERE id = 'cc630002-0000-0000-0000-000000000002';

SELECT is(
  (SELECT count(*)::int FROM crm.actividades a
    WHERE a.cita_id = 'cc630002-0000-0000-0000-000000000002'
      AND a.tipo = 'visita_no_asistio'
      AND a.metadata->>'marcada_por' = 'cccccccc-cccc-cccc-cccc-cccccccccccc'),
  1,
  '«No fue» deja su propia actividad, con quién la marcó'
);

SELECT is(
  (SELECT o.etapa FROM crm.oportunidades o JOIN crm.contactos c ON c.id = o.contacto_id
    WHERE c.telefono_e164 = '+573006300002' AND o.estado = 'abierta'),
  'visita_agendada',
  'Y la saca de «Visita realizada»'
);

SELECT is(
  (SELECT t.motivo FROM crm.transiciones t
     JOIN crm.oportunidades o ON o.id = t.oportunidad_id
     JOIN crm.contactos c ON c.id = o.contacto_id
    WHERE c.telefono_e164 = '+573006300002' AND t.etapa_hasta = 'visita_agendada'
    ORDER BY t.id DESC LIMIT 1),
  'La visita no se realizó',
  'El retroceso queda en el historial con su motivo'
);

-- ---------------------------------------------------------------------
-- 3. La asesora ve lo suyo
-- ---------------------------------------------------------------------
SET LOCAL "request.jwt.claims" = '{"sub":"cccccccc-cccc-cccc-cccc-cccccccccccc","role":"authenticated"}';
SET LOCAL ROLE authenticated;

SELECT is(
  (SELECT count(*)::int FROM crm.v_visitas
    WHERE asesor_id = 'cccccccc-cccc-cccc-cccc-cccccccccccc' AND oportunidad_id IS NOT NULL),
  2,
  'La asesora ve sus dos visitas, cada una con su oportunidad'
);

SELECT results_eq(
  $$ SELECT nombre, fase, es_mia FROM crm.seguimiento_visitas() $$,
  $$ VALUES ('Ana Visita'::text, 'visito'::text, true) $$,
  'En seguimiento está quien sí fue, y no quien no fue'
);

-- Documentación: la marca la asesora con la función de siempre.
SELECT crm.mover_etapa(
  (SELECT oportunidad_id FROM crm.seguimiento_visitas()), 'en_estudio', NULL);

SELECT is(
  (SELECT fase FROM crm.seguimiento_visitas()),
  'documentos',
  'Entregó la documentación'
);

-- Firma: se cierra como ganada, con el inmueble de la visita.
SELECT crm.cerrar_oportunidad(
  (SELECT oportunidad_id FROM crm.seguimiento_visitas()), 'ganada', NULL,
  (SELECT inmueble_id FROM crm.seguimiento_visitas()), NULL);

SELECT results_eq(
  $$ SELECT fase, inmueble_id FROM crm.seguimiento_visitas() $$,
  $$ VALUES ('firmo'::text, 'a1111111-1111-1111-1111-111111111111'::uuid) $$,
  'Firmó: sigue visible como ganada, con su inmueble'
);

RESET ROLE;

-- ---------------------------------------------------------------------
-- 4. La administradora: «Todo el equipo»
-- ---------------------------------------------------------------------
SET LOCAL "request.jwt.claims" = '{"sub":"aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa","role":"authenticated"}';
SET LOCAL ROLE authenticated;

SELECT is(
  (SELECT count(*)::int FROM crm.seguimiento_visitas()),
  0,
  'Sin pedir todo el equipo, la administradora no ve lo de la asesora'
);

-- El título del inmueble lo decide la RLS de la plataforma: la
-- administradora los ve todos; una asesora, los de su agenda.
SELECT results_eq(
  $$ SELECT asesor_nombre, es_mia, inmueble_titulo FROM crm.seguimiento_visitas(true) $$,
  $$ VALUES ('Asesor Alfa'::text, false, 'Apartamento Alfa 101'::text) $$,
  'Con todo el equipo sí, y dice de quién es y qué inmueble'
);

RESET ROLE;

-- Otra inmobiliaria no ve nada.
SET LOCAL "request.jwt.claims" = '{"sub":"bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb","role":"authenticated"}';
SET LOCAL ROLE authenticated;

SELECT is(
  (SELECT count(*)::int FROM crm.seguimiento_visitas(true)),
  0,
  'El seguimiento no cruza de inmobiliaria'
);

SELECT is(
  (SELECT count(*)::int FROM crm.v_visitas
    WHERE inmobiliaria_id = '11111111-1111-1111-1111-111111111111'),
  0,
  'Ni las visitas'
);

RESET ROLE;

-- ---------------------------------------------------------------------
-- 5. Deshacer una marca
-- ---------------------------------------------------------------------
-- Carla: visita de ayer sin confirmar, marcada por error.
INSERT INTO public.citas
  (id, inmobiliaria_id, franja_id, inmueble_id, fecha, hora_inicio, hora_fin,
   cliente_nombre, cliente_telefono)
VALUES
  ('cc630003-0000-0000-0000-000000000003', '11111111-1111-1111-1111-111111111111',
   'f6300001-0000-0000-0000-000000000001', 'a1111111-1111-1111-1111-111111111111',
   crm.hoy() - 1, '11:00', '11:30', 'Carla Error', '+573006300003');

UPDATE public.citas
   SET estado = 'completada', completada_at = now(),
       completada_por = 'cccccccc-cccc-cccc-cccc-cccccccccccc'
 WHERE id = 'cc630003-0000-0000-0000-000000000003';

UPDATE public.citas
   SET estado = 'agendada', completada_at = NULL, completada_por = NULL
 WHERE id = 'cc630003-0000-0000-0000-000000000003';

SELECT is(
  (SELECT count(*)::int FROM crm.actividades a
    WHERE a.cita_id = 'cc630003-0000-0000-0000-000000000003'
      AND a.tipo IN ('visita_realizada', 'visita_no_asistio')),
  0,
  'Deshacer borra la actividad de la marca'
);

SELECT is(
  (SELECT o.etapa FROM crm.oportunidades o JOIN crm.contactos c ON c.id = o.contacto_id
    WHERE c.telefono_e164 = '+573006300003' AND o.estado = 'abierta'),
  'visita_agendada',
  'Y la oportunidad vuelve a «Visita agendada»'
);

-- Se puede volver a marcar: la actividad no choca con la que se borró.
UPDATE public.citas
   SET estado = 'completada', completada_at = now(),
       completada_por = 'cccccccc-cccc-cccc-cccc-cccccccccccc'
 WHERE id = 'cc630003-0000-0000-0000-000000000003';

SELECT is(
  (SELECT count(*)::int FROM crm.actividades a
    WHERE a.cita_id = 'cc630003-0000-0000-0000-000000000003' AND a.tipo = 'visita_realizada'),
  1,
  'Marcar otra vez después de deshacer vuelve a dejar la actividad'
);

SELECT is(
  (SELECT count(*)::int FROM crm.eventos WHERE estado = 'fallido' AND tabla_origen = 'citas'),
  0,
  'Nada de esto dejó un evento fallido'
);

SELECT * FROM finish();
ROLLBACK;
