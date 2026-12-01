-- =====================================================================
-- Quien pidió un asesor sigue pendiente aunque el bot vuelva
-- (20261201100001).
--
-- El caso real: Silvana pidió una persona, el bot le prometió un asesor y
-- se calló; a las 6 horas volvió solo y la bandeja la dio por «Al día»
-- porque el último mensaje era del bot. Nadie le había escrito.
--
-- Como en la prueba 48, cada caso se pregunta a la bandeja, al filtro y a
-- la ficha a la vez: las tres tienen que decir lo mismo.
-- =====================================================================
BEGIN;
SET search_path TO extensions, public;

SELECT plan(13);

DELETE FROM crm.contactos WHERE inmobiliaria_id = '11111111-1111-1111-1111-111111111111';

-- Ocho personas de Alfa, todas con el bot ACTIVO (ya volvió).
INSERT INTO crm.contactos
  (id, inmobiliaria_id, nombre, telefono_e164, bot_activo, bot_motivo, bot_cambiado_at)
VALUES
  ('e6200001-0000-0000-0000-000000000001', '11111111-1111-1111-1111-111111111111',
   'Pidió asesor, el bot volvió y nadie llegó', '+573006200001', true, NULL, now() - interval '1 hour'),
  ('e6200002-0000-0000-0000-000000000002', '11111111-1111-1111-1111-111111111111',
   'Igual, y siguió hablando con el bot', '+573006200002', true, NULL, now() - interval '1 hour'),
  ('e6200003-0000-0000-0000-000000000003', '11111111-1111-1111-1111-111111111111',
   'Pidió asesor y un asesor le escribió', '+573006200003', true, NULL, now() - interval '1 hour'),
  ('e6200004-0000-0000-0000-000000000004', '11111111-1111-1111-1111-111111111111',
   'Pidió asesor y lo marcan atendido', '+573006200004', true, NULL, now() - interval '1 hour'),
  ('e6200005-0000-0000-0000-000000000005', '11111111-1111-1111-1111-111111111111',
   'Pidió asesor y le crearon una tarea', '+573006200005', true, NULL, now() - interval '1 hour'),
  ('e6200006-0000-0000-0000-000000000006', '11111111-1111-1111-1111-111111111111',
   'Pidió asesor antes del corte', '+573006200006', true, NULL, now() - interval '1 hour'),
  ('e6200007-0000-0000-0000-000000000007', '11111111-1111-1111-1111-111111111111',
   'Pidió asesor y se cerró la oportunidad', '+573006200007', true, NULL, now() - interval '1 hour'),
  ('e6200008-0000-0000-0000-000000000008', '11111111-1111-1111-1111-111111111111',
   'Nunca pidió asesor', '+573006200008', true, NULL, NULL);

-- Todas escribieron hace 7 horas y el bot les contestó un minuto después
-- (la promesa de un asesor). La 6, lo mismo pero el 27 de noviembre:
-- después del primer corte (24 nov) y antes del vigente (30 nov,
-- 20261201160001).
INSERT INTO crm.actividades
  (inmobiliaria_id, tipo, origen, contacto_id, cuerpo, ocurrido_at)
SELECT '11111111-1111-1111-1111-111111111111', 'mensaje_entrante', 'humano', c.id,
       'Quiero hablar con un asesor',
       CASE WHEN c.telefono_e164 = '+573006200006'
            THEN timestamptz '2026-11-27 10:00:00-05'
            ELSE now() - interval '7 hours' END
  FROM crm.contactos c
 WHERE c.telefono_e164 LIKE '+57300620000%';

INSERT INTO crm.actividades
  (inmobiliaria_id, tipo, origen, contacto_id, cuerpo, ocurrido_at)
SELECT '11111111-1111-1111-1111-111111111111', 'mensaje_saliente', 'agente_ia', c.id,
       'Un asesor te contactará por este mismo chat',
       CASE WHEN c.telefono_e164 = '+573006200006'
            THEN timestamptz '2026-11-27 10:01:00-05'
            ELSE now() - interval '7 hours' + interval '1 minute' END
  FROM crm.contactos c
 WHERE c.telefono_e164 LIKE '+57300620000%';

-- Cada una con su oportunidad comercial abierta (si no nació sola).
INSERT INTO crm.oportunidades (inmobiliaria_id, contacto_id, embudo, etapa)
SELECT c.inmobiliaria_id, c.id, 'comercial', 'nuevo'
  FROM crm.contactos c
 WHERE c.telefono_e164 LIKE '+57300620000%'
   AND NOT EXISTS (SELECT 1 FROM crm.oportunidades o
                    WHERE o.contacto_id = c.id AND o.embudo = 'comercial' AND o.estado = 'abierta');

-- El pedido de asesor quedó anotado justo después de la promesa del bot.
-- La 8 nunca escaló.
UPDATE crm.oportunidades o
   SET created_at  = timestamptz '2026-11-01 00:00:00-05',
       escalado_at = CASE c.telefono_e164
                       WHEN '+573006200008' THEN NULL
                       WHEN '+573006200006' THEN timestamptz '2026-11-27 10:01:05-05'
                       ELSE now() - interval '7 hours' + interval '65 seconds' END
  FROM crm.contactos c
 WHERE c.id = o.contacto_id AND c.telefono_e164 LIKE '+57300620000%';

-- La 2 volvió a escribir cuando el bot ya había vuelto, y el bot le contestó.
INSERT INTO crm.actividades
  (inmobiliaria_id, tipo, origen, contacto_id, cuerpo, ocurrido_at)
VALUES
  ('11111111-1111-1111-1111-111111111111', 'mensaje_entrante', 'humano',
   'e6200002-0000-0000-0000-000000000002', '¿Y los requisitos?', now() - interval '30 minutes'),
  ('11111111-1111-1111-1111-111111111111', 'mensaje_saliente', 'agente_ia',
   'e6200002-0000-0000-0000-000000000002', 'Tomador y codeudor', now() - interval '29 minutes');

-- A la 3 le escribió una persona del equipo después del pedido.
INSERT INTO crm.actividades
  (inmobiliaria_id, tipo, origen, contacto_id, cuerpo, ocurrido_at, creado_por)
VALUES
  ('11111111-1111-1111-1111-111111111111', 'mensaje_saliente', 'humano',
   'e6200003-0000-0000-0000-000000000003', 'Hola, te escribe Julián', now() - interval '2 hours',
   'cccccccc-cccc-cccc-cccc-cccccccccccc');

-- A la 5 le crearon una tarea después del pedido.
INSERT INTO crm.tareas (inmobiliaria_id, contacto_id, titulo, vence_at, created_at)
VALUES ('11111111-1111-1111-1111-111111111111', 'e6200005-0000-0000-0000-000000000005',
        'Llamarla mañana', now() + interval '1 day', now() - interval '2 hours');

CREATE FUNCTION pg_temp.las_tres(p_id uuid) RETURNS text
LANGUAGE sql STABLE AS $$
  SELECT format('bandeja=%s filtro=%s ficha=%s',
    (SELECT esperando_respuesta FROM crm.bandeja_contactos(p_limite => 200) b WHERE b.id = p_id),
    EXISTS (SELECT 1 FROM crm.bandeja_contactos(p_limite => 200, p_solo_esperando => true) b WHERE b.id = p_id)
      AND NOT EXISTS (SELECT 1 FROM crm.bandeja_contactos(p_limite => 200, p_solo_esperando => false) b WHERE b.id = p_id),
    (SELECT esperando_segundos IS NOT NULL FROM crm.resumen_contacto(p_id)))
$$;
GRANT EXECUTE ON FUNCTION pg_temp.las_tres(uuid) TO authenticated;

SET LOCAL "request.jwt.claims" = '{"sub":"cccccccc-cccc-cccc-cccc-cccccccccccc","role":"authenticated"}';
SET LOCAL ROLE authenticated;

-- --- El caso de Silvana ----------------------------------------------------
SELECT is(pg_temp.las_tres('e6200001-0000-0000-0000-000000000001'),
  'bandeja=t filtro=t ficha=t',
  'Pidió un asesor, el bot volvió y nadie llegó: sigue esperando aunque el último mensaje sea del bot');

SELECT ok(
  (SELECT esperando_segundos FROM crm.resumen_contacto('e6200001-0000-0000-0000-000000000001'))
    BETWEEN 25100 AND 25300,
  'Y la espera se cuenta desde su último mensaje (~7 h)'
);

SELECT is(pg_temp.las_tres('e6200002-0000-0000-0000-000000000002'),
  'bandeja=t filtro=t ficha=t',
  'Siguió hablando con el bot después: el pedido de asesor sigue sin atender y sigue esperando');

SELECT ok(
  (SELECT esperando_segundos FROM crm.resumen_contacto('e6200002-0000-0000-0000-000000000002'))
    BETWEEN 1700 AND 1900,
  'Su espera se cuenta desde lo último que escribió (~30 min)'
);

-- --- Lo que la saca de pendientes ------------------------------------------
SELECT is(pg_temp.las_tres('e6200003-0000-0000-0000-000000000003'),
  'bandeja=f filtro=f ficha=f',
  'Un asesor le escribió después del pedido: ya no espera');

SELECT lives_ok(
  $$SELECT crm.marcar_atendido('e6200004-0000-0000-0000-000000000004')$$,
  'Se marca como atendida'
);

SELECT is(pg_temp.las_tres('e6200004-0000-0000-0000-000000000004'),
  'bandeja=f filtro=f ficha=f',
  '«Marcar atendido» también saca de pendientes a quien pidió un asesor');

SELECT is(pg_temp.las_tres('e6200005-0000-0000-0000-000000000005'),
  'bandeja=f filtro=f ficha=f',
  'Le crearon una tarea después del pedido: alguien ya lo tomó (la vara de «Mi día»)');

-- --- Lo que no entra --------------------------------------------------------
SELECT is(pg_temp.las_tres('e6200006-0000-0000-0000-000000000006'),
  'bandeja=f filtro=f ficha=f',
  'Un pedido anterior al 30 nov 2026 no queda pendiente: lo más viejo ya no se persigue');

SELECT is(pg_temp.las_tres('e6200008-0000-0000-0000-000000000008'),
  'bandeja=f filtro=f ficha=f',
  'Nunca pidió asesor y el bot le contestó: sigue «Al día», como antes');

SELECT is(
  (SELECT comercial_esperando FROM crm.conteo_bandeja()),
  (SELECT count(*) FROM crm.bandeja_contactos(p_limite => 200, p_canal => 'comercial', p_solo_esperando => true)),
  'El 🔥 de la pestaña Comercial coincide con las filas del filtro'
);

RESET ROLE;

-- Cerrar la oportunidad también la saca: ya se decidió qué pasó con ella.
SELECT is(
  (SELECT crm.esperando_desde('e6200007-0000-0000-0000-000000000007') IS NOT NULL),
  true,
  'Con la oportunidad abierta y el pedido sin atender, espera'
);

UPDATE crm.oportunidades
   SET estado = 'perdida', motivo_perdida = 'no_responde', cerrada_at = now()
 WHERE contacto_id = 'e6200007-0000-0000-0000-000000000007';

SELECT is(
  (SELECT crm.esperando_desde('e6200007-0000-0000-0000-000000000007') IS NOT NULL),
  false,
  'Con la oportunidad cerrada ya no cuenta como pedido pendiente'
);

SELECT * FROM finish();
ROLLBACK;
