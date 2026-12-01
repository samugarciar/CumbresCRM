-- =====================================================================
-- PRUEBA 63: Ajustes al reciclador (migración 20261201120001)
--
-- Lo que tiene que garantizar:
--   · crm.nombre_para_saludo saca un nombre usable o NULL (emojis,
--     correos, usuarios, iniciales y títulos).
--   · crm.parece_respuesta_automatica reconoce los contestadores de
--     WhatsApp Business y no confunde a una persona.
--   · LA regla: sin nombre usable no entra; un contestador no reinicia el
--     conteo; tope de 3 plantillas por persona en 30 días.
--   · El despachador reparte el tope a lo largo de la franja y lo cuenta
--     por día de calendario.
--   · La plantilla del reciclador entra al CRM con origen 'sistema': no
--     cuenta como respuesta del equipo.
--
-- Las fechas del reciclador son fijas: el miércoles 18 nov 2026 a las
-- 10:00 de Bogotá (15:00 UTC) es T. La parte de la proyección usa now().
-- =====================================================================
BEGIN;
SET search_path TO extensions, public;
SELECT plan(32);

-- ---------------------------------------------------------------------
-- 1 · El nombre para el saludo
-- ---------------------------------------------------------------------
SELECT results_eq(
  $q$SELECT crm.nombre_para_saludo(n) FROM (VALUES
      ('Ana María'), ('😊Nubia☺️'), ('DANIEL$$'), ('juana🌻'), ('Dra. María'),
      ('🌺 Lucía'), ('ANA'), ('maría-josé'), ('álvaro'), ('Fe’')) AS v(n)$q$,
  ARRAY['Ana', 'Nubia', 'Daniel', 'Juana', 'María', 'Lucía', 'Ana', 'María-José', 'Álvaro', 'Fe'],
  'Saca la primera palabra que es un nombre, sin emojis ni signos y con mayúscula inicial');

SELECT is(
  (SELECT count(*)::int FROM (VALUES
      ('🔥😈'), ('.'), (':3'), ('Dra.'), ('claudiasolay20@gmail.com'), ('luzposada045'),
      ('Godie_bodyart'), ('G.G.'), ('K''A'), ('K,K,K,M,A❤️😍Mis'), ('MP🩶'), ('⚖️🤝NPH'),
      ('S.p.m/.$.&'), (''), (NULL)) AS v(n)
    WHERE crm.nombre_para_saludo(n) IS NULL),
  15,
  'Emojis, signos, títulos solos, correos, usuarios, iniciales o vacío: no hay nombre');

-- ---------------------------------------------------------------------
-- 2 · ¿Contestador automático?
-- ---------------------------------------------------------------------
SELECT is(
  (SELECT count(*)::int FROM (VALUES
      ('Hola🙋🏻 , Gracias por comunicarte con godie_bodyart bodypiercer profesional.'),
      ('Gracias por comunicarte con Tienda La Cajita Feliz. ¿Cómo podemos ayudarte?'),
      ('Estamos fuera de horario, te responderemos mañana.'),
      ('Bienvenido a Ferretería El Tornillo'),
      ('Este es un mensaje automático.')) AS v(t)
    WHERE crm.parece_respuesta_automatica(t)),
  5,
  'Reconoce los mensajes de bienvenida y ausencia de WhatsApp Business');

SELECT is(
  (SELECT count(*)::int FROM (VALUES
      ('Gracias'), ('Buenos días'), ('ok gracias'), ('Muchas gracias. Ya conseguimos casa.'),
      ('No, muchas gracias, estoy buscando sobre el sector de Buenos Aires'),
      ('Hola, me interesa el código 2026216'), (NULL)) AS v(t)
    WHERE crm.parece_respuesta_automatica(t)),
  0,
  'Y no confunde a una persona que contesta');

-- ---------------------------------------------------------------------
-- Fixtures del reciclador (como postgres)
-- ---------------------------------------------------------------------
CREATE TEMP TABLE t AS SELECT '2026-11-18 15:00:00+00'::timestamptz AS v;

INSERT INTO crm.lineas (id, inmobiliaria_id, embudo, wa_phone_number_id, nombre) VALUES
  ('11630000-0000-0000-0000-000000000001', '11111111-1111-1111-1111-111111111111',
   'comercial', '312000000000063', 'Comercial 312');

INSERT INTO crm.plantillas
  (id, inmobiliaria_id, nombre, cuerpo, categoria, estado_meta, nombre_meta, wa_phone_number_id)
VALUES
  ('fa630001-0000-0000-0000-000000000001', '11111111-1111-1111-1111-111111111111',
   'Retomar', 'Hola {{nombre}}, ¿sigues buscando inmueble?',
   'marketing', 'aprobada', 'retomar_conversacion', '312000000000063');

INSERT INTO crm.contactos (id, inmobiliaria_id, nombre, telefono_e164) VALUES
  ('c0630000-0000-0000-0000-000000000001', '11111111-1111-1111-1111-111111111111', '🔥😈',  '+573006300001'),
  ('c0630000-0000-0000-0000-000000000002', '11111111-1111-1111-1111-111111111111', 'Adry🥰', '+573006300002'),
  ('c0630000-0000-0000-0000-000000000003', '11111111-1111-1111-1111-111111111111', 'Pedro', '+573006300003'),
  ('c0630000-0000-0000-0000-000000000004', '11111111-1111-1111-1111-111111111111', 'Rosa',  '+573006300004'),
  ('c0630000-0000-0000-0000-000000000005', '11111111-1111-1111-1111-111111111111', 'Sofía', '+573006300005'),
  ('c0630000-0000-0000-0000-000000000006', '11111111-1111-1111-1111-111111111111', 'Tomás', '+573006300006');

-- Todas: escribieron y el bot les contestó hace más de un día (horas antes
-- de T: entrante, saliente). Adry es la más vieja, para que salga primero.
INSERT INTO crm.actividades (inmobiliaria_id, tipo, origen, contacto_id, cuerpo, ocurrido_at, wa_phone_number_id)
SELECT '11111111-1111-1111-1111-111111111111', x.tipo, x.origen, x.contacto::uuid, x.cuerpo,
       (SELECT v FROM t) - make_interval(secs => x.segundos), '312000000000063'
  FROM (VALUES
    ('c0630000-0000-0000-0000-000000000001', 'mensaje_entrante', 'humano',    'Hola',  30 * 3600),
    ('c0630000-0000-0000-0000-000000000001', 'mensaje_saliente', 'agente_ia', 'Hola!', 29 * 3600),
    ('c0630000-0000-0000-0000-000000000002', 'mensaje_entrante', 'humano',    'Hola',  31 * 3600),
    ('c0630000-0000-0000-0000-000000000002', 'mensaje_saliente', 'agente_ia', 'Hola!', 30 * 3600),
    ('c0630000-0000-0000-0000-000000000003', 'mensaje_entrante', 'humano',    'Hola',  30 * 3600),
    ('c0630000-0000-0000-0000-000000000003', 'mensaje_saliente', 'agente_ia', 'Hola!', 29 * 3600),
    ('c0630000-0000-0000-0000-000000000004', 'mensaje_entrante', 'humano',    'Hola',  30 * 3600),
    ('c0630000-0000-0000-0000-000000000004', 'mensaje_saliente', 'agente_ia', 'Hola!', 29 * 3600),
    ('c0630000-0000-0000-0000-000000000005', 'mensaje_entrante', 'humano',    'Hola',  30 * 3600),
    ('c0630000-0000-0000-0000-000000000005', 'mensaje_saliente', 'agente_ia', 'Hola!', 29 * 3600),
    ('c0630000-0000-0000-0000-000000000006', 'mensaje_entrante', 'humano',    'Hola',  30 * 3600),
    ('c0630000-0000-0000-0000-000000000006', 'mensaje_saliente', 'agente_ia', 'Hola!', 29 * 3600),
    -- Hace 5 horas Pedro y Rosa recibieron su primera plantilla (abajo).
    -- A Pedro le contesta su contestador automático y a Rosa, ella misma.
    -- El bot les responde a los dos.
    ('c0630000-0000-0000-0000-000000000003', 'mensaje_entrante', 'humano',
     'Hola🙋🏻 , Gracias por comunicarte con Pedro Tattoo. Indícanos tu consulta.', 5 * 3600 - 10),
    ('c0630000-0000-0000-0000-000000000003', 'mensaje_saliente', 'agente_ia', '¿En qué te ayudo?', 5 * 3600 - 20),
    ('c0630000-0000-0000-0000-000000000004', 'mensaje_entrante', 'humano',    'Gracias', 5 * 3600 - 10),
    ('c0630000-0000-0000-0000-000000000004', 'mensaje_saliente', 'agente_ia', '¡Con gusto!', 5 * 3600 - 20)
  ) AS x(contacto, tipo, origen, cuerpo, segundos);

-- Intentos de antes. Pedro y Rosa: su primera plantilla de verdad, hace 5
-- horas. Sofía ya recibió 3 en el mes (contestó entre una y otra) y Tomás 2.
INSERT INTO crm.reciclador_intentos
  (inmobiliaria_id, linea_id, contacto_id, numero, silencio_desde, simulado, cuerpo, created_at)
SELECT '11111111-1111-1111-1111-111111111111', '11630000-0000-0000-0000-000000000001',
       x.contacto::uuid, 1, (SELECT v FROM t) - interval '29 hours', x.simulado, 'Hola, ¿sigues buscando inmueble?',
       (SELECT v FROM t) - make_interval(hours => x.horas)
  FROM (VALUES
    ('c0630000-0000-0000-0000-000000000003', false, 5),
    ('c0630000-0000-0000-0000-000000000004', false, 5),
    ('c0630000-0000-0000-0000-000000000005', true, 20 * 24),
    ('c0630000-0000-0000-0000-000000000005', true, 12 * 24),
    ('c0630000-0000-0000-0000-000000000005', true, 6 * 24),
    ('c0630000-0000-0000-0000-000000000006', true, 12 * 24),
    ('c0630000-0000-0000-0000-000000000006', true, 6 * 24)
  ) AS x(contacto, simulado, horas);

-- Lo enciende el admin, en simulación: 12 horas, 2 intentos, 7 días, 10 al día.
SELECT set_config('request.jwt.claims', json_build_object(
  'sub', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'role', 'authenticated')::text, true);
SET LOCAL ROLE authenticated;
SELECT crm.configurar_reciclador('11630000-0000-0000-0000-000000000001', true, true,
  12, 2, 7, 10, 'fa630001-0000-0000-0000-000000000001');

-- ---------------------------------------------------------------------
-- 3 · LA regla
-- ---------------------------------------------------------------------
SELECT results_eq(
  $$SELECT nombre FROM crm.candidatos_reciclaje('11630000-0000-0000-0000-000000000001',
      '2026-11-18 15:00:00+00') ORDER BY nombre$$,
  ARRAY['Adry🥰', 'Tomás'],
  'En T: Adry y Tomás. Fuera «🔥😈» (sin nombre usable), Sofía (tope del mes) y Pedro y Rosa (plantilla hace 5 h)');

SELECT is(
  (SELECT intento FROM crm.candidatos_reciclaje('11630000-0000-0000-0000-000000000001',
      '2026-11-18 23:00:00+00') WHERE nombre = 'Pedro'),
  2, 'El contestador de Pedro no reinicia el conteo: le toca el segundo intento');

SELECT is(
  (SELECT intento FROM crm.candidatos_reciclaje('11630000-0000-0000-0000-000000000001',
      '2026-11-18 23:00:00+00') WHERE nombre = 'Rosa'),
  1, 'Rosa sí contestó: es otro silencio y empieza por el primer intento');

SELECT is(
  (SELECT ultimo_suyo_at FROM crm.candidatos_reciclaje('11630000-0000-0000-0000-000000000001',
      '2026-11-18 23:00:00+00') WHERE nombre = 'Pedro'),
  '2026-11-18 15:00:00+00'::timestamptz - interval '30 hours',
  'Para Pedro, su último mensaje sigue siendo el suyo de verdad, no el del contestador');

SELECT ok(
  EXISTS (SELECT 1 FROM crm.candidatos_reciclaje('11630000-0000-0000-0000-000000000001',
      '2026-11-18 15:00:00+00') WHERE nombre = 'Tomás'),
  'Con 2 plantillas en el mes, Tomás todavía puede recibir la tercera');

-- Enviando de verdad cuentan solo las que salieron: las de Sofía eran simuladas.
SELECT crm.configurar_reciclador('11630000-0000-0000-0000-000000000001', true, false,
  12, 2, 7, 10, 'fa630001-0000-0000-0000-000000000001');
SELECT ok(
  EXISTS (SELECT 1 FROM crm.candidatos_reciclaje('11630000-0000-0000-0000-000000000001',
      '2026-11-18 15:00:00+00') WHERE nombre = 'Sofía'),
  'Enviando de verdad, las simuladas no cuentan para el tope del mes');
SELECT crm.configurar_reciclador('11630000-0000-0000-0000-000000000001', true, true,
  12, 2, 7, 10, 'fa630001-0000-0000-0000-000000000001');

RESET ROLE;

-- ---------------------------------------------------------------------
-- 4 · El despachador reparte el tope del día (jueves 19 nov, 10 al día,
--     franja de 8:00 a 18:00)
-- ---------------------------------------------------------------------
SELECT is(crm.despachar_reciclaje('2026-11-19 13:00:30+00'), 1,
  'A las 8:00 sale uno, no un lote de 10');
SELECT is(
  (SELECT cuerpo FROM crm.reciclador_intentos
    WHERE contacto_id = 'c0630000-0000-0000-0000-000000000002'),
  'Hola Adry, ¿sigues buscando inmueble?',
  'Sale primero Adry (el silencio más viejo) y la saluda sin el emoji');
SELECT is(crm.despachar_reciclaje('2026-11-19 13:05:00+00'), 0,
  'A las 8:05 todavía no le toca otro');
SELECT is(crm.despachar_reciclaje('2026-11-19 15:00:00+00'), 1,
  'A las 10:00 (un quinto de la franja) completa 2 de 10');
SELECT is(crm.despachar_reciclaje('2026-11-19 15:05:00+00'), 1,
  'Pasadas las 10:00 ya cabe el tercero');
SELECT is(crm.despachar_reciclaje('2026-11-19 15:10:00+00'), 0,
  'Y a las 10:10 vuelve a esperar: el cuarto es pasadas las 11:00');

-- Con tope 2, a las 10:30 ya no sale nada y lo dice.
SELECT set_config('request.jwt.claims', json_build_object(
  'sub', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'role', 'authenticated')::text, true);
SET LOCAL ROLE authenticated;
SELECT crm.configurar_reciclador('11630000-0000-0000-0000-000000000001', true, true,
  12, 2, 7, 2, 'fa630001-0000-0000-0000-000000000001');
RESET ROLE;
SELECT is(crm.despachar_reciclaje('2026-11-19 15:30:00+00'), 0,
  'Con el tope del día cumplido no sale nada');
SELECT is(
  (SELECT ultimo_aviso FROM crm.reciclador_config
    WHERE linea_id = '11630000-0000-0000-0000-000000000001'),
  'Esperando: hoy ya salieron 2 mensajes, el tope del día.',
  'Y la pantalla dice por qué');

SELECT is(crm.despachar_reciclaje('2026-11-20 13:00:30+00'), 1,
  'Al día siguiente a las 8:00 vuelve a salir: el tope es del día, no de las últimas 24 horas');

SELECT is(crm.despachar_reciclaje('2026-11-22 15:00:00+00'), 0, 'Un domingo no sale nada');

SELECT ok(
  NOT EXISTS (SELECT 1 FROM crm.reciclador_intentos
               WHERE contacto_id = 'c0630000-0000-0000-0000-000000000001'),
  'A «🔥😈» nunca se le escribió');

-- ---------------------------------------------------------------------
-- 5 · La pantalla: un contestador no es «respondió»
-- ---------------------------------------------------------------------
SELECT is(
  (SELECT respondio_at FROM crm.historial_reciclaje('11630000-0000-0000-0000-000000000001', 200)
    WHERE contacto_id = 'c0630000-0000-0000-0000-000000000003' AND NOT simulado),
  NULL::timestamptz,
  'En el historial, Pedro no respondió: fue su contestador');
SELECT is(
  (SELECT respondio_at FROM crm.historial_reciclaje('11630000-0000-0000-0000-000000000001', 200)
    WHERE contacto_id = 'c0630000-0000-0000-0000-000000000004' AND NOT simulado),
  '2026-11-18 15:00:00+00'::timestamptz - make_interval(secs => 5 * 3600 - 10),
  'Rosa sí respondió');

-- ---------------------------------------------------------------------
-- 6 · La plantilla entra al CRM como 'sistema' (proyección, con now())
-- ---------------------------------------------------------------------
-- La columna es de la plataforma; aquí se crea si falta, como en la 36.
ALTER TABLE public.agente_comercial_mensajes ADD COLUMN IF NOT EXISTS wa_phone_number_id text;

-- Ana escribe por la 312 y nace su contacto.
INSERT INTO public.agente_comercial_conversaciones (id, inmobiliaria_id, telefono, cliente_nombre)
VALUES ('e6300001-0000-0000-0000-000000000001', '11111111-1111-1111-1111-111111111111',
        '+573006300010', 'Ana Proy');
INSERT INTO public.agente_comercial_mensajes
  (conversacion_id, rol, contenido, wa_phone_number_id, wa_message_id, created_at)
VALUES ('e6300001-0000-0000-0000-000000000001', 'usuario', 'Hola, busco apartamento',
        '312000000000063', 'wamid.ENT63', now() - interval '3 hours');

CREATE TEMP TABLE ana AS
SELECT id FROM crm.contactos WHERE telefono_e164 = '+573006300010';

SELECT is((SELECT count(*)::int FROM ana), 1, 'Nació el contacto de Ana');

-- El reciclador le mandó su plantilla: el envío ya trae el wa_message_id
-- (la plataforma lo anota antes de guardar el mensaje).
INSERT INTO crm.envios (id, inmobiliaria_id, contacto_id, plantilla_id, cuerpo, canal, estado,
                        wa_phone_number_id, wa_message_id)
SELECT 'e0630001-0000-0000-0000-000000000001', '11111111-1111-1111-1111-111111111111', id,
       'fa630001-0000-0000-0000-000000000001', 'Hola Ana, ¿sigues buscando inmueble?', 'meta',
       'enviado', '312000000000063', 'wamid.REC63A'
  FROM ana;
INSERT INTO crm.reciclador_intentos
  (inmobiliaria_id, linea_id, contacto_id, numero, silencio_desde, simulado, envio_id, cuerpo, created_at)
SELECT '11111111-1111-1111-1111-111111111111', '11630000-0000-0000-0000-000000000001', id, 1,
       now() - interval '3 hours', false, 'e0630001-0000-0000-0000-000000000001',
       'Hola Ana, ¿sigues buscando inmueble?', now() - interval '1 minute'
  FROM ana;

INSERT INTO public.agente_comercial_mensajes
  (conversacion_id, rol, contenido, wa_phone_number_id, wa_message_id)
VALUES ('e6300001-0000-0000-0000-000000000001', 'asesor', 'Hola Ana, ¿sigues buscando inmueble?',
        '312000000000063', 'wamid.REC63A');

SELECT is(
  (SELECT origen FROM crm.actividades WHERE metadata ->> 'wa_message_id' = 'wamid.REC63A'),
  'sistema', 'La plantilla del reciclador entra con origen sistema');
SELECT is(
  (SELECT metadata ->> 'reciclador' FROM crm.actividades WHERE metadata ->> 'wa_message_id' = 'wamid.REC63A'),
  'true', 'Y marcada como del reciclador');
SELECT isnt(
  crm.esperando_desde((SELECT id FROM ana)), NULL::timestamptz,
  'Ana sigue esperando respuesta: la plantilla no es del equipo');

-- Si la plataforma no alcanzó a anotar el wa_message_id, la reconoce por
-- el texto dentro de la ventana del intento.
INSERT INTO crm.envios (id, inmobiliaria_id, contacto_id, plantilla_id, cuerpo, canal, estado,
                        wa_phone_number_id)
SELECT 'e0630002-0000-0000-0000-000000000002', '11111111-1111-1111-1111-111111111111', id,
       'fa630001-0000-0000-0000-000000000001', 'Hola Ana, ¿seguimos?', 'meta',
       'pendiente', '312000000000063'
  FROM ana;
INSERT INTO crm.reciclador_intentos
  (inmobiliaria_id, linea_id, contacto_id, numero, silencio_desde, simulado, envio_id, cuerpo, created_at)
SELECT '11111111-1111-1111-1111-111111111111', '11630000-0000-0000-0000-000000000001', id, 2,
       now() - interval '3 hours', false, 'e0630002-0000-0000-0000-000000000002',
       'Hola Ana, ¿seguimos?', now() - interval '2 minutes'
  FROM ana;
INSERT INTO public.agente_comercial_mensajes
  (conversacion_id, rol, contenido, wa_phone_number_id, wa_message_id)
VALUES ('e6300001-0000-0000-0000-000000000001', 'asesor', 'Hola Ana, ¿seguimos?',
        '312000000000063', 'wamid.REC63B');
SELECT is(
  (SELECT origen FROM crm.actividades WHERE metadata ->> 'wa_message_id' = 'wamid.REC63B'),
  'sistema', 'Sin wa_message_id en el envío, la reconoce por el texto');

-- Una persona del equipo le escribe: eso sí es humano.
INSERT INTO public.agente_comercial_mensajes
  (conversacion_id, rol, contenido, wa_phone_number_id, wa_message_id)
VALUES ('e6300001-0000-0000-0000-000000000001', 'asesor', 'Hola Ana, soy Kevin de Cumbres',
        '312000000000063', 'wamid.HUM63');
SELECT is(
  (SELECT origen FROM crm.actividades WHERE metadata ->> 'wa_message_id' = 'wamid.HUM63'),
  'humano', 'Lo que escribe una persona del equipo sigue siendo humano');
SELECT ok(
  NOT (SELECT metadata ? 'reciclador' FROM crm.actividades WHERE metadata ->> 'wa_message_id' = 'wamid.HUM63'),
  'Y sin la marca del reciclador');
SELECT is(
  crm.esperando_desde((SELECT id FROM ana)), NULL::timestamptz,
  'Con la respuesta de la persona, Ana ya no espera');

SELECT is(
  (SELECT count(*)::int FROM crm.actividades
    WHERE contacto_id = (SELECT id FROM ana) AND tipo IN ('mensaje_entrante', 'mensaje_saliente')),
  4, 'Los cuatro mensajes de Ana están en su historial');

SELECT * FROM finish();
ROLLBACK;
