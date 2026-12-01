-- =====================================================================
-- La regla de «Esperando respuesta», por conjuntos (20261201150001).
--
-- La regla pasó de crm.esperando_desde a la vista crm.v_esperando para
-- que los contadores y el filtro la lean de una pasada. Los casos de la
-- regla ya los cubren las pruebas 48 y 62 (que pasan por la función, la
-- bandeja, el filtro y la ficha). Aquí se prueba lo propio de la vista:
-- quién la lee, que no se escribe, que no cruza inmobiliarias y que la
-- función y la vista no pueden discrepar.
-- =====================================================================
BEGIN;
SET search_path TO extensions, public;

SELECT plan(9);

DELETE FROM crm.contactos
 WHERE inmobiliaria_id IN ('11111111-1111-1111-1111-111111111111',
                           '22222222-2222-2222-2222-222222222222');

-- Alfa: una que espera (nadie le contestó), una al día (el bot contestó)
-- y una sin ningún mensaje. Beta: una que espera.
INSERT INTO crm.contactos (id, inmobiliaria_id, nombre, telefono_e164)
VALUES
  ('e6300001-0000-0000-0000-000000000001', '11111111-1111-1111-1111-111111111111',
   'Alfa espera', '+573006300001'),
  ('e6300002-0000-0000-0000-000000000002', '11111111-1111-1111-1111-111111111111',
   'Alfa al día', '+573006300002'),
  ('e6300003-0000-0000-0000-000000000003', '11111111-1111-1111-1111-111111111111',
   'Alfa sin mensajes', '+573006300003'),
  ('e6300004-0000-0000-0000-000000000004', '22222222-2222-2222-2222-222222222222',
   'Beta espera', '+573006300004');

INSERT INTO crm.actividades
  (inmobiliaria_id, tipo, origen, contacto_id, cuerpo, ocurrido_at)
VALUES
  ('11111111-1111-1111-1111-111111111111', 'mensaje_entrante', 'humano',
   'e6300001-0000-0000-0000-000000000001', '¿Sigue disponible?', now() - interval '30 minutes'),
  ('11111111-1111-1111-1111-111111111111', 'mensaje_entrante', 'humano',
   'e6300002-0000-0000-0000-000000000002', '¿Sigue disponible?', now() - interval '30 minutes'),
  ('11111111-1111-1111-1111-111111111111', 'mensaje_saliente', 'agente_ia',
   'e6300002-0000-0000-0000-000000000002', 'Sí, sigue disponible', now() - interval '29 minutes'),
  ('22222222-2222-2222-2222-222222222222', 'mensaje_entrante', 'humano',
   'e6300004-0000-0000-0000-000000000004', '¿Sigue disponible?', now() - interval '30 minutes');

-- --- Quién puede qué -------------------------------------------------------
SELECT ok(
  (SELECT c.reloptions @> ARRAY['security_invoker=true']
     FROM pg_class c WHERE c.oid = 'crm.v_esperando'::regclass),
  'La vista corre con los permisos de quien la consulta (security_invoker)'
);

SELECT ok(
  has_table_privilege('authenticated', 'crm.v_esperando', 'SELECT')
  AND NOT has_table_privilege('anon', 'crm.v_esperando', 'SELECT'),
  'La lee quien tiene sesión; un anónimo no'
);

SELECT ok(
  NOT has_table_privilege('authenticated', 'crm.v_esperando', 'INSERT')
  AND NOT has_table_privilege('authenticated', 'crm.v_esperando', 'UPDATE')
  AND NOT has_table_privilege('authenticated', 'crm.v_esperando', 'DELETE'),
  'Y nadie escribe a través de ella'
);

-- --- La regla, leída de la vista --------------------------------------------
SET LOCAL "request.jwt.claims" = '{"sub":"cccccccc-cccc-cccc-cccc-cccccccccccc","role":"authenticated"}';
SET LOCAL ROLE authenticated;

SELECT is(
  (SELECT string_agg(c.nombre || '=' || (e.esperando_desde IS NOT NULL)::text, ', ' ORDER BY c.nombre)
     FROM crm.v_esperando e JOIN crm.contactos c ON c.id = e.contacto_id),
  'Alfa al día=false, Alfa espera=true, Alfa sin mensajes=false',
  'Una fila por contacto de MI inmobiliaria, con o sin mensajes; la de Beta no aparece'
);

SELECT is(
  (SELECT crm.esperando_desde('e6300004-0000-0000-0000-000000000004')),
  NULL,
  'Y la función tampoco responde por un contacto de otra inmobiliaria'
);

SELECT is(
  (SELECT count(*) FROM crm.v_esperando e
    WHERE e.esperando_desde IS DISTINCT FROM crm.esperando_desde(e.contacto_id)),
  0::bigint,
  'La función y la vista dicen lo mismo para todos: la regla está escrita una sola vez'
);

-- --- Los contadores y el filtro ---------------------------------------------
SELECT is(
  (SELECT row(total, total_esperando, comercial_esperando)::text FROM crm.conteo_bandeja()),
  '(3,1,1)',
  'Los contadores salen de la vista: 3 contactos, 1 esperando'
);

SELECT is(
  (SELECT string_agg(b.nombre, ', ' ORDER BY b.nombre)
     FROM crm.bandeja_contactos(p_limite => 200, p_solo_esperando => true) b),
  'Alfa espera',
  'El filtro «esperando» trae a quien espera'
);

SELECT is(
  (SELECT string_agg(b.nombre, ', ' ORDER BY b.nombre)
     FROM crm.bandeja_contactos(p_limite => 200, p_solo_esperando => false) b),
  'Alfa al día, Alfa sin mensajes',
  'Y el filtro contrario trae al resto, también a quien nunca escribió'
);

RESET ROLE;

SELECT * FROM finish();
ROLLBACK;
