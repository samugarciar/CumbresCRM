'use server';

import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { createClient } from '@/lib/supabase/server';

export interface ResultadoMovil {
  ok: boolean;
  error?: string;
}

const esquemaVisita = z.object({
  citaId: z.guid(),
  marca: z.enum(['fue', 'no_fue', 'deshacer']),
});

const RPC_DE_MARCA = {
  fue: 'marcar_cita_realizada',
  no_fue: 'marcar_cita_no_asistio',
  deshacer: 'desmarcar_cita',
} as const;

/**
 * La asesora marca si la persona fue a la visita, o deshace la marca.
 *
 * El CRM no escribe en `public`: la cita es de la plataforma y se cambia
 * por SUS funciones, que comprueban que quien llama sea la asesora de la
 * franja. Devuelven `{success, error}` en vez de lanzar, así que el
 * mensaje que se enseña es el de ellas. El CRM se entera por la
 * proyección (crm.proyectar_cita) y mueve la oportunidad.
 */
export async function marcarVisita(citaId: string, marca: string): Promise<ResultadoMovil> {
  const validado = esquemaVisita.safeParse({ citaId, marca });
  if (!validado.success) return { ok: false, error: 'No se pudo marcar la visita.' };

  const supabase = await createClient();
  const { data, error } = await supabase.rpc(RPC_DE_MARCA[validado.data.marca], {
    p_cita_id: validado.data.citaId,
  });

  if (error) return { ok: false, error: 'No se pudo marcar la visita.' };

  const respuesta = data as { success?: boolean; error?: string } | null;
  if (!respuesta?.success) {
    return { ok: false, error: respuesta?.error ?? 'No se pudo marcar la visita.' };
  }

  revalidatePath('/m', 'layout');
  return { ok: true };
}

const esquemaPaso = z.object({
  oportunidadId: z.guid(),
  paso: z.enum(['documentos', 'deshacer_documentos', 'firma', 'deshacer_firma']),
  inmuebleId: z.guid().nullable(),
});

/**
 * Lo que pasa después de la visita: entregó la documentación, firmó.
 *
 * Son las funciones de siempre del tablero, para que cada paso deje su
 * línea en crm.transiciones con quién lo marcó:
 *   documentos → mover_etapa a «Documentación» (código en_estudio)
 *   firma      → cerrar_oportunidad como ganada, con el inmueble de la visita
 * y sus contrarios, porque en el celular un toque de más pasa todos los días.
 */
export async function marcarPaso(
  oportunidadId: string,
  paso: string,
  inmuebleId: string | null = null
): Promise<ResultadoMovil> {
  const validado = esquemaPaso.safeParse({ oportunidadId, paso, inmuebleId });
  if (!validado.success) return { ok: false, error: 'No se pudo guardar el avance.' };

  const crm = (await createClient()).schema('crm');
  const id = validado.data.oportunidadId;

  const { error } =
    validado.data.paso === 'documentos'
      ? await crm.rpc('mover_etapa', { p_oportunidad_id: id, p_etapa: 'en_estudio' })
      : validado.data.paso === 'deshacer_documentos'
        ? await crm.rpc('mover_etapa', { p_oportunidad_id: id, p_etapa: 'visita_realizada' })
        : validado.data.paso === 'firma'
          ? await crm.rpc('cerrar_oportunidad', {
              p_oportunidad_id: id,
              p_estado: 'ganada',
              p_inmueble_id: validado.data.inmuebleId ?? undefined,
            })
          : await crm.rpc('reabrir_oportunidad', { p_oportunidad_id: id });

  if (error) return { ok: false, error: 'No se pudo guardar el avance.' };

  revalidatePath('/m', 'layout');
  revalidatePath('/tablero');
  return { ok: true };
}

const esquemaPerder = z.object({
  oportunidadId: z.guid(),
  motivo: z.enum(['precio', 'zona', 'requisitos', 'arrendo_con_otro', 'no_responde', 'otro']),
});

/** «No continúa»: se cierra como perdida, y perder exige decir por qué. */
export async function noContinua(oportunidadId: string, motivo: string): Promise<ResultadoMovil> {
  const validado = esquemaPerder.safeParse({ oportunidadId, motivo });
  if (!validado.success) return { ok: false, error: 'Elige por qué no continúa.' };

  const crm = (await createClient()).schema('crm');
  const { error } = await crm.rpc('cerrar_oportunidad', {
    p_oportunidad_id: validado.data.oportunidadId,
    p_estado: 'perdida',
    p_motivo_perdida: validado.data.motivo,
  });

  if (error) return { ok: false, error: 'No se pudo cerrar.' };

  revalidatePath('/m', 'layout');
  revalidatePath('/tablero');
  return { ok: true };
}
