import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { diaBogota, fechaCorta, hora12, hoyLargo, lugar } from '@/lib/movil';
import { SalirMovil } from '../SalirMovil';
import { TarjetaVisita, type Visita } from './TarjetaVisita';

export const metadata = { title: 'Visitas · Cumbres CRM' };

export default async function PaginaVisitas() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  const hoy = diaBogota(0);
  const ayer = diaBogota(-1);
  const antier = diaBogota(-2);
  const manana = diaBogota(1);

  // La RLS de la plataforma ya limita a una asesora a las citas de sus
  // franjas. El filtro por asesor es para la administradora, que las ve
  // todas: aquí cada quien marca SUS visitas.
  const { data, error } = await supabase
    .schema('crm')
    .from('v_visitas')
    .select(
      'id, fecha, hora_inicio, estado, confirmada_at, cliente_nombre, telefono_e164, inmueble_titulo, inmueble_barrio, inmueble_ciudad, oportunidad_id, oportunidad_etapa, oportunidad_estado'
    )
    .eq('asesor_id', user.id)
    // Solo de antier para acá: lo más viejo ya no se marca aquí, para que
    // la pantalla no se llene.
    .gte('fecha', antier)
    .lte('fecha', manana)
    .neq('estado', 'cancelada')
    .order('fecha')
    .order('hora_inicio');

  if (error) {
    return (
      <p className="p-5 text-sm text-destructive">No se pudieron cargar las visitas: {error.message}</p>
    );
  }

  const visitas: (Visita & { fecha: string })[] = (data ?? [])
    .filter((v) => v.fecha)
    .map((v) => {
      const avanzo =
        v.oportunidad_estado === 'ganada' ||
        (v.oportunidad_estado === 'abierta' && v.oportunidad_etapa === 'en_estudio');
      return {
        id: v.id as string,
        fecha: v.fecha as string,
        hora: hora12(v.hora_inicio),
        nombre: v.cliente_nombre ?? 'Sin nombre',
        lugar: lugar(v.inmueble_titulo, v.inmueble_barrio, v.inmueble_ciudad),
        telefono: v.telefono_e164,
        estado: (v.estado ?? 'agendada') as Visita['estado'],
        sinConfirmar: v.estado === 'agendada' && !v.confirmada_at,
        puedeMarcar: (v.fecha as string) <= hoy,
        // Si ya entregó papeles o firmó, la visita no se deshace desde aquí:
        // primero se deshace ese paso en su ficha.
        puedeDeshacer: !avanzo,
        oportunidadId: v.estado === 'completada' ? v.oportunidad_id : null,
      };
    });

  const grupos = [
    { titulo: 'Antier', de: (f: string) => f === antier },
    { titulo: 'Ayer', de: (f: string) => f === ayer },
    { titulo: 'Hoy', de: (f: string) => f === hoy },
    { titulo: 'Mañana', de: (f: string) => f === manana },
  ]
    .map((g) => ({ titulo: g.titulo, visitas: visitas.filter((v) => g.de(v.fecha)) }))
    .filter((g) => g.visitas.length > 0);

  const porMarcar = visitas.filter((v) => v.estado === 'agendada' && v.puedeMarcar).length;

  return (
    <>
      <header className="flex items-start justify-between gap-3 px-5 pb-3 pt-5">
        <div className="flex flex-col gap-0.5">
          <span className="text-[13px] text-muted-foreground">{hoyLargo()}</span>
          <h1 className="text-[26px] font-semibold leading-8 tracking-tight">Visitas</h1>
          <span className="text-sm font-semibold text-primary">
            {porMarcar === 0
              ? 'Todo marcado'
              : porMarcar === 1
                ? '1 visita por marcar'
                : `${porMarcar} visitas por marcar`}
          </span>
        </div>
        <SalirMovil />
      </header>

      <main className="flex flex-col gap-6 px-4 pb-5 pt-1">
        {grupos.length === 0 && (
          <p className="rounded-xl border border-dashed border-muted-foreground/60 p-4 text-sm text-muted-foreground">
            No tienes visitas entre antier y mañana. Cuando el agente o la administradora te agenden
            una, aparece aquí.
          </p>
        )}

        {grupos.map((g) => {
          const faltan = g.visitas.filter((v) => v.estado === 'agendada' && v.puedeMarcar).length;
          const atrasado = g.titulo !== 'Hoy' && g.titulo !== 'Mañana' && faltan > 0;
          return (
            <section key={g.titulo} className="flex flex-col gap-2.5">
              <div className="flex items-center justify-between gap-2 px-1">
                <h2 className="text-[15px] font-semibold">{g.titulo}</h2>
                {atrasado && (
                  <span className="rounded-md bg-warning/10 px-2 py-0.5 text-xs font-semibold text-warning">
                    {faltan === 1 ? 'Falta marcar 1' : `Faltan ${faltan}`}
                  </span>
                )}
              </div>
              {g.visitas.map((v) => (
                <TarjetaVisita
                  key={v.id}
                  visita={v}
                  dia={g.titulo === 'Antier' ? fechaCorta(v.fecha) : null}
                />
              ))}
            </section>
          );
        })}
      </main>
    </>
  );
}
