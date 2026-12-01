-- =====================================================================
-- Los pedidos de asesor pendientes cuentan desde el 30 nov (1 dic 2026)
--
-- LO QUE PASABA
-- Desde esta mañana (20261201100001) quien pidió un asesor sigue en
-- «Esperando respuesta» aunque el bot vuelva. El corte era el 24 nov, y
-- la bandeja pasó de 17 a ~155 esperando: 137 de ellos solo por un pedido
-- de asesor sin atender, y 113 de esos con el pedido de hace 2 a 7 días.
--
-- LO QUE PIDIÓ SAMUEL
-- Que no quede saturado para los asesores: que queden los pedidos de
-- ayer y de hoy en adelante; los más viejos ya no hace falta
-- perseguirlos.
--
-- LO QUE CAMBIA
-- El corte de crm.v_esperando pasa del 24 al 30 de noviembre de 2026
-- (medianoche de Bogotá). Sigue siendo una FECHA FIJA, no una ventana
-- que se mueve: lo de ayer, lo de hoy y todo lo que entre de aquí en
-- adelante queda pendiente hasta que alguien del equipo lo atienda; no
-- se vence solo. Nada más cambia: la vista es la de 20261201150001 con
-- otra fecha.
--
-- Medido en producción el 1 dic, 9:28 a. m. (solo lectura): 155
-- esperando → 42. Quedan los 18 de la regla de siempre (bot callado, o
-- escribió después del bot) y 24 pedidos de asesor de ayer y hoy; salen
-- 113 pedidos más viejos. No se borra ni se marca nada: esas personas
-- vuelven a «Al día» porque el bot les contestó de último, como antes de
-- esta mañana.
--
-- Para mover el corte otra vez, se cambia la fecha aquí.
-- Idempotente.
-- =====================================================================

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
  -- El pedido de asesor de su oportunidad comercial abierta. Solo del 30
  -- nov 2026 en adelante: lo más viejo ya no se persigue (20261201160001).
  LEFT JOIN (
    SELECT o.contacto_id, max(o.escalado_at) AS escalado_at
      FROM crm.oportunidades o
     WHERE o.estado = 'abierta'
       AND o.embudo = 'comercial'
       AND o.escalado_at >= timestamptz '2026-11-30 00:00:00-05'
     GROUP BY o.contacto_id
  ) e ON e.contacto_id = c.id;

COMMENT ON VIEW crm.v_esperando IS
  'LA regla del 🔥, una fila por contacto: esperando_desde es su último mensaje si espera que le '
  'respondamos, o NULL. Espera si escribió después de la última respuesta del equipo (mensaje saliente, '
  'nota o llamada de origen humano; los avisos de sistema no cuentan) y, además, pasa una de tres: el bot '
  'está callado, escribió después del último mensaje del bot, o pidió un asesor (escalado_at de su '
  'oportunidad comercial abierta, del 30 nov 2026 en adelante) y nadie del equipo ha hecho nada desde '
  'entonces (crm.bot_atendido_desde). La leen crm.esperando_desde, crm.conteo_bandeja y '
  'crm.bandeja_contactos: para cambiar la regla, cámbiala aquí.';
