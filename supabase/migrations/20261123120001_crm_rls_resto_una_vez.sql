-- =====================================================================
-- RLS del CRM: inmobiliaria y rol se averiguan UNA vez por consulta (23 nov 2026)
--
-- CONTINÚA 20261123100001_crm_rls_inmobiliaria_una_vez.sql, que arregló
-- solo las cuatro políticas SELECT que tumbaban /analitica.
--
-- LO QUE PASABA
-- public.get_my_inmobiliaria() y public.get_my_role() son VOLATILE +
-- SECURITY DEFINER: Postgres no las puede plegar y las ejecuta en CADA
-- fila que la política revisa (una consulta a public.usuarios por fila).
--
-- LO QUE CAMBIA
-- Las 40 políticas restantes del esquema crm que llamaban a esas
-- funciones sin envolver pasan a `(SELECT public.get_my_…())`: Postgres
-- las evalúa una sola vez por consulta (InitPlan). Mismo comando, mismos
-- roles, mismo USING y WITH CHECK; solo cambia la envoltura. Las 8 que ya
-- estaban envueltas (las cuatro de la migración anterior y las del
-- reciclador) no se tocan. Va junto con la migración gemela de la
-- plataforma de inventario (public y storage), porque la base es la misma.
--
-- CÓMO SE PROBÓ (transacción revertida en producción, como authenticated
-- con request.jwt.claims de admin, dos asesores, revisor y un asesor
-- inactivo)
-- · Significado: el texto de las 73 políticas, quitando la envoltura
--   `( SELECT … AS …)`, queda idéntico al de antes; ni cmd, ni roles ni
--   permissive cambian.
-- · Visibilidad: en las 41 tablas con estas políticas, cada usuario ve
--   exactamente las mismas filas (conteo + md5 del contenido).
-- · Tiempo (mejor de 3, select * completo): crm.identidades 68 → 0,7 ms;
--   crm.catalogo 7 → 0,2 ms; crm.envios 6 → 0,3 ms. crm.analitica 30d
--   460 → 446 ms (lo grueso ya lo había ganado la migración anterior).
-- =====================================================================

-- INSERT · {authenticated}
ALTER POLICY actividades_insert ON crm.actividades
  WITH CHECK ((inmobiliaria_id = (SELECT public.get_my_inmobiliaria())));

-- SELECT · {authenticated}
ALTER POLICY catalogo_select ON crm.catalogo
  USING ((inmobiliaria_id = (SELECT public.get_my_inmobiliaria())));

-- DELETE · {authenticated}
ALTER POLICY contactos_delete ON crm.contactos
  USING (((inmobiliaria_id = (SELECT public.get_my_inmobiliaria())) AND ((SELECT public.get_my_role()) = 'admin'::text)));

-- INSERT · {authenticated}
ALTER POLICY contactos_insert ON crm.contactos
  WITH CHECK ((inmobiliaria_id = (SELECT public.get_my_inmobiliaria())));

-- UPDATE · {authenticated}
ALTER POLICY contactos_update ON crm.contactos
  USING ((inmobiliaria_id = (SELECT public.get_my_inmobiliaria())))
  WITH CHECK ((inmobiliaria_id = (SELECT public.get_my_inmobiliaria())));

-- DELETE · {authenticated}
ALTER POLICY contactos_importados_delete ON crm.contactos_importados
  USING (((inmobiliaria_id = (SELECT public.get_my_inmobiliaria())) AND ((SELECT public.get_my_role()) = 'admin'::text)));

-- SELECT · {authenticated}
ALTER POLICY contactos_importados_select ON crm.contactos_importados
  USING (((inmobiliaria_id = (SELECT public.get_my_inmobiliaria())) AND ((SELECT public.get_my_role()) = 'admin'::text)));

-- INSERT · {authenticated}
ALTER POLICY envios_insert ON crm.envios
  WITH CHECK ((inmobiliaria_id = (SELECT public.get_my_inmobiliaria())));

-- SELECT · {authenticated}
ALTER POLICY envios_select ON crm.envios
  USING ((inmobiliaria_id = (SELECT public.get_my_inmobiliaria())));

-- INSERT · {authenticated}
ALTER POLICY envios_masivos_insert ON crm.envios_masivos
  WITH CHECK (((inmobiliaria_id = (SELECT public.get_my_inmobiliaria())) AND ((SELECT public.get_my_role()) = ANY (ARRAY['admin'::text, 'asesor'::text]))));

-- SELECT · {authenticated}
ALTER POLICY envios_masivos_select ON crm.envios_masivos
  USING ((inmobiliaria_id = (SELECT public.get_my_inmobiliaria())));

-- UPDATE · {authenticated}
ALTER POLICY envios_masivos_update ON crm.envios_masivos
  USING (((inmobiliaria_id = (SELECT public.get_my_inmobiliaria())) AND ((SELECT public.get_my_role()) = ANY (ARRAY['admin'::text, 'asesor'::text]))))
  WITH CHECK (((inmobiliaria_id = (SELECT public.get_my_inmobiliaria())) AND ((SELECT public.get_my_role()) = ANY (ARRAY['admin'::text, 'asesor'::text]))));

-- INSERT · {authenticated}
ALTER POLICY destinatarios_insert ON crm.envios_masivos_destinatarios
  WITH CHECK (((inmobiliaria_id = (SELECT public.get_my_inmobiliaria())) AND ((SELECT public.get_my_role()) = ANY (ARRAY['admin'::text, 'asesor'::text]))));

-- SELECT · {authenticated}
ALTER POLICY destinatarios_select ON crm.envios_masivos_destinatarios
  USING ((inmobiliaria_id = (SELECT public.get_my_inmobiliaria())));

-- UPDATE · {authenticated}
ALTER POLICY destinatarios_update ON crm.envios_masivos_destinatarios
  USING (((inmobiliaria_id = (SELECT public.get_my_inmobiliaria())) AND ((SELECT public.get_my_role()) = ANY (ARRAY['admin'::text, 'asesor'::text]))))
  WITH CHECK (((inmobiliaria_id = (SELECT public.get_my_inmobiliaria())) AND ((SELECT public.get_my_role()) = ANY (ARRAY['admin'::text, 'asesor'::text]))));

-- SELECT · {authenticated}
ALTER POLICY eventos_select ON crm.eventos
  USING (((inmobiliaria_id = (SELECT public.get_my_inmobiliaria())) AND ((SELECT public.get_my_role()) = 'admin'::text)));

-- SELECT · {authenticated}
ALTER POLICY frenos_bot_select ON crm.frenos_bot
  USING ((inmobiliaria_id = (SELECT public.get_my_inmobiliaria())));

-- UPDATE · {authenticated}
ALTER POLICY frenos_bot_update ON crm.frenos_bot
  USING (((inmobiliaria_id = (SELECT public.get_my_inmobiliaria())) AND ((SELECT public.get_my_role()) = ANY (ARRAY['admin'::text, 'asesor'::text]))))
  WITH CHECK (((inmobiliaria_id = (SELECT public.get_my_inmobiliaria())) AND ((SELECT public.get_my_role()) = ANY (ARRAY['admin'::text, 'asesor'::text]))));

-- DELETE · {authenticated}
ALTER POLICY identidades_delete ON crm.identidades
  USING (((inmobiliaria_id = (SELECT public.get_my_inmobiliaria())) AND ((SELECT public.get_my_role()) = 'admin'::text)));

-- INSERT · {authenticated}
ALTER POLICY identidades_insert ON crm.identidades
  WITH CHECK ((inmobiliaria_id = (SELECT public.get_my_inmobiliaria())));

-- SELECT · {authenticated}
ALTER POLICY identidades_select ON crm.identidades
  USING ((inmobiliaria_id = (SELECT public.get_my_inmobiliaria())));

-- SELECT · {authenticated}
ALTER POLICY intentos_select ON crm.intentos_incorporacion
  USING ((inmobiliaria_id = (SELECT public.get_my_inmobiliaria())));

-- ALL · {authenticated}
ALTER POLICY lecturas_propias ON crm.lecturas
  USING ((usuario_id = (SELECT auth.uid())))
  WITH CHECK (((usuario_id = (SELECT auth.uid())) AND (inmobiliaria_id = (SELECT public.get_my_inmobiliaria()))));

-- ALL · {authenticated}
ALTER POLICY lineas_escribir ON crm.lineas
  USING (((inmobiliaria_id = (SELECT public.get_my_inmobiliaria())) AND ((SELECT public.get_my_role()) = 'admin'::text)))
  WITH CHECK (((inmobiliaria_id = (SELECT public.get_my_inmobiliaria())) AND ((SELECT public.get_my_role()) = 'admin'::text)));

-- SELECT · {authenticated}
ALTER POLICY lineas_select ON crm.lineas
  USING ((inmobiliaria_id = (SELECT public.get_my_inmobiliaria())));

-- DELETE · {authenticated}
ALTER POLICY oportunidades_delete ON crm.oportunidades
  USING (((inmobiliaria_id = (SELECT public.get_my_inmobiliaria())) AND ((SELECT public.get_my_role()) = 'admin'::text)));

-- INSERT · {authenticated}
ALTER POLICY oportunidades_insert ON crm.oportunidades
  WITH CHECK ((inmobiliaria_id = (SELECT public.get_my_inmobiliaria())));

-- UPDATE · {authenticated}
ALTER POLICY oportunidades_update ON crm.oportunidades
  USING ((inmobiliaria_id = (SELECT public.get_my_inmobiliaria())))
  WITH CHECK ((inmobiliaria_id = (SELECT public.get_my_inmobiliaria())));

-- ALL · {authenticated}
ALTER POLICY plantillas_escribir ON crm.plantillas
  USING (((inmobiliaria_id = (SELECT public.get_my_inmobiliaria())) AND ((SELECT public.get_my_role()) = 'admin'::text)))
  WITH CHECK (((inmobiliaria_id = (SELECT public.get_my_inmobiliaria())) AND ((SELECT public.get_my_role()) = 'admin'::text)));

-- SELECT · {authenticated}
ALTER POLICY plantillas_select ON crm.plantillas
  USING ((inmobiliaria_id = (SELECT public.get_my_inmobiliaria())));

-- SELECT · {authenticated}
ALTER POLICY preferencias_select ON crm.preferencias
  USING ((inmobiliaria_id = (SELECT public.get_my_inmobiliaria())));

-- DELETE · {authenticated}
ALTER POLICY requerimientos_delete ON crm.requerimientos
  USING ((inmobiliaria_id = (SELECT public.get_my_inmobiliaria())));

-- INSERT · {authenticated}
ALTER POLICY requerimientos_insert ON crm.requerimientos
  WITH CHECK ((inmobiliaria_id = (SELECT public.get_my_inmobiliaria())));

-- SELECT · {authenticated}
ALTER POLICY requerimientos_select ON crm.requerimientos
  USING ((inmobiliaria_id = (SELECT public.get_my_inmobiliaria())));

-- UPDATE · {authenticated}
ALTER POLICY requerimientos_update ON crm.requerimientos
  USING ((inmobiliaria_id = (SELECT public.get_my_inmobiliaria())))
  WITH CHECK ((inmobiliaria_id = (SELECT public.get_my_inmobiliaria())));

-- DELETE · {authenticated}
ALTER POLICY tareas_delete ON crm.tareas
  USING ((inmobiliaria_id = (SELECT public.get_my_inmobiliaria())));

-- INSERT · {authenticated}
ALTER POLICY tareas_insert ON crm.tareas
  WITH CHECK ((inmobiliaria_id = (SELECT public.get_my_inmobiliaria())));

-- SELECT · {authenticated}
ALTER POLICY tareas_select ON crm.tareas
  USING ((inmobiliaria_id = (SELECT public.get_my_inmobiliaria())));

-- UPDATE · {authenticated}
ALTER POLICY tareas_update ON crm.tareas
  USING ((inmobiliaria_id = (SELECT public.get_my_inmobiliaria())))
  WITH CHECK ((inmobiliaria_id = (SELECT public.get_my_inmobiliaria())));

-- INSERT · {authenticated}
ALTER POLICY transiciones_insert ON crm.transiciones
  WITH CHECK ((inmobiliaria_id = (SELECT public.get_my_inmobiliaria())));
