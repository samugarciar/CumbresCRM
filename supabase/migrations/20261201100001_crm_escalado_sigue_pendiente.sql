-- =====================================================================
-- Quien pidió un asesor sigue pendiente aunque el bot vuelva (1 dic 2026)
--
-- LO QUE PASABA
-- Silvana (30 nov, 4:30 p. m.) pidió hablar con una persona. El bot le
-- prometió «un asesor te contactará por este mismo chat» y se calló.
-- Mientras estuvo callado, la bandeja la mostró como «Esperando
-- respuesta». A las 6 horas nadie del equipo había llegado y
-- crm.reactivar_bots le devolvió la voz al bot. Con el bot activo, la
-- regla tomaba SU último mensaje —la promesa— como respuesta: Silvana
-- pasó a «Al día» sin que nadie le hubiera escrito. «Mi día» la soltó a
-- las 8 horas (crm.ventana_escalamiento). Dejó de salir como pendiente
-- en todas las pantallas.
--
-- No era un caso: en 14 días el bot le volvió solo a 605 personas, y el
-- 1 dic había 284 con el pedido sin atender que salían «Al día».
--
-- LO QUE PIDIÓ SAMUEL
-- Que aunque el bot vuelva y le siga escribiendo, la persona quede
-- pendiente hasta que la vea un asesor.
--
-- LA REGLA (sigue viviendo solo en crm.esperando_desde)
-- Se agrega un tercer motivo para que la respuesta del bot no baste:
--   · tiene una oportunidad comercial abierta,
--   · que escaló (oportunidades.escalado_at),
--   · y nadie del equipo ha hecho nada desde ese pedido: ni le escribió,
--     ni dejó nota, ni lo llamó, ni «marcó atendido» (ult_equipo), ni creó
--     una tarea, ni movió la oportunidad (crm.bot_atendido_desde, la misma
--     vara de «Mi día» y del tablero).
-- Mientras eso sea cierto, lo que diga el bot no cuenta, esté callado o
-- no. Se sale de ahí como siempre: con un acto de una persona, o cerrando
-- la oportunidad.
--
-- NO DESPIERTA TODO EL HISTÓRICO
-- Solo cuentan los pedidos del 24 de noviembre de 2026 en adelante (una
-- semana antes de aplicar esto), igual que el reciclador solo mira 7 días
-- atrás. Medido en producción el 1 dic: 17 esperando hoy; con la regla y
-- este corte pasan a 152 (sin corte entrarían 284, el más viejo del 3
-- nov). Nadie que hoy espera deja de esperar. La fecha es fija, no una
-- ventana que se mueve: lo que entra desde ahora no se vence solo. Para
-- traer más o menos historia, se cambia la fecha aquí.
--
-- LO QUE NO CAMBIA
-- «Mi día» y el tablero siguen con su ventana de 8 horas: «Mi día» corta
-- en 60 filas por prioridad y los escalados van primero, así que
-- quitarles la ventana taparía visitas y tareas. El lugar de estos
-- pendientes es la bandeja (filtro y contador «esperando respuesta») y
-- el aviso de la ficha.
--
-- Misma firma; idempotente.
-- =====================================================================

CREATE OR REPLACE FUNCTION crm.esperando_desde(p_contacto_id uuid)
RETURNS timestamptz
LANGUAGE sql STABLE SECURITY INVOKER SET search_path = ''
AS $funcion$
  -- Una sola pasada por las actividades del contacto (índice
  -- actividades_timeline), con FILTER para cada «último».
  SELECT CASE
           WHEN m.ult_cliente > COALESCE(m.ult_equipo, '-infinity'::timestamptz)
            AND (NOT c.bot_activo
                 OR m.ult_cliente > COALESCE(m.ult_bot, '-infinity'::timestamptz)
                 -- Pidió un asesor y nadie ha llegado: lo que le haya dicho
                 -- el bot después no cuenta. Va de último para que solo se
                 -- consulte cuando las dos condiciones baratas no bastaron.
                 OR EXISTS (
                      SELECT 1
                        FROM crm.oportunidades o
                       WHERE o.contacto_id = c.id
                         AND o.estado = 'abierta'
                         AND o.embudo = 'comercial'
                         AND o.escalado_at >= timestamptz '2026-11-24 00:00:00-05'
                         AND o.escalado_at > COALESCE(m.ult_equipo, '-infinity'::timestamptz)
                         AND NOT crm.bot_atendido_desde(c.id, o.escalado_at)))
           THEN m.ult_cliente
         END
    FROM crm.contactos c
    CROSS JOIN LATERAL (
      SELECT
        max(a.ocurrido_at) FILTER (WHERE a.tipo = 'mensaje_entrante')
          AS ult_cliente,
        max(a.ocurrido_at) FILTER (WHERE a.origen = 'humano'
                                     AND a.tipo IN ('mensaje_saliente', 'nota', 'llamada'))
          AS ult_equipo,
        max(a.ocurrido_at) FILTER (WHERE a.origen = 'agente_ia'
                                     AND a.tipo = 'mensaje_saliente')
          AS ult_bot
        FROM crm.actividades a
       WHERE a.contacto_id = c.id
    ) m
   WHERE c.id = p_contacto_id;
$funcion$;

COMMENT ON FUNCTION crm.esperando_desde(uuid) IS
  'Desde cuándo espera esta persona que le respondamos (su último mensaje), o NULL si no espera. '
  'LA regla del 🔥: espera si escribió después de la última respuesta del equipo (mensaje saliente, '
  'nota o llamada de origen humano; los avisos de sistema como cambiar_bot no cuentan) y, además, '
  'pasa una de tres: el bot está callado, escribió después del último mensaje del bot, o pidió un '
  'asesor (escalado_at de su oportunidad comercial abierta, del 24 nov 2026 en adelante) y nadie del '
  'equipo ha hecho nada desde entonces (crm.bot_atendido_desde). En ese último caso la respuesta del '
  'bot no cuenta aunque haya vuelto a hablar. '
  'La usan bandeja_contactos, conteo_bandeja y resumen_contacto: para cambiar la regla, cámbiala aquí.';

REVOKE ALL ON FUNCTION crm.esperando_desde(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION crm.esperando_desde(uuid) TO authenticated;
