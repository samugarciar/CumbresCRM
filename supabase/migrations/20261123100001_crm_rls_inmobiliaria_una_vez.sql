-- =====================================================================
-- RLS de lectura: la inmobiliaria se averigua UNA vez, no por fila (23 nov 2026)
--
-- LO QUE PASABA
-- /analitica se caía con «canceling statement due to statement timeout»
-- (authenticated tiene statement_timeout = 8 s). crm.analitica es
-- SECURITY INVOKER, así que la RLS aplica, y las políticas de lectura
-- decían `inmobiliaria_id = get_my_inmobiliaria()`. Esa función es
-- VOLATILE + SECURITY DEFINER: Postgres no la puede plegar ni subir, y la
-- ejecuta en CADA fila (40 mil actividades, más cada subconsulta
-- correlacionada sobre oportunidades). Medido en producción como un
-- admin, 30 días, comercial: 0,35 s sin RLS y 2–4,6 s con RLS; con carga
-- pasaba de 8 s.
--
-- LO QUE CAMBIA
-- Las cuatro políticas SELECT de las tablas grandes del CRM envuelven la
-- llamada en `(select …)`: Postgres la evalúa una sola vez por consulta
-- (InitPlan). Mismo significado, mismos roles. Medido en una transacción
-- revertida: 30d 4,2 s → 0,47 s; 7d 1,9 s → 0,31 s.
--
-- PENDIENTE
-- Hay ~75 políticas más (crm, public, storage) con el mismo patrón,
-- incluidas las de get_my_role(). Esta migración toca solo lo que
-- tumbaba la analítica.
-- =====================================================================

ALTER POLICY actividades_select ON crm.actividades
  USING (inmobiliaria_id = (SELECT public.get_my_inmobiliaria()));

ALTER POLICY oportunidades_select ON crm.oportunidades
  USING (inmobiliaria_id = (SELECT public.get_my_inmobiliaria()));

ALTER POLICY transiciones_select ON crm.transiciones
  USING (inmobiliaria_id = (SELECT public.get_my_inmobiliaria()));

ALTER POLICY contactos_select ON crm.contactos
  USING (inmobiliaria_id = (SELECT public.get_my_inmobiliaria()));
