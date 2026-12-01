import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import { cuando, lugar } from '@/lib/movil';
import { FilaSeguimiento, type Persona } from './FilaSeguimiento';

export const metadata = { title: 'Seguimiento · Cumbres CRM' };

const SECCIONES = [
  { fase: 'visito', titulo: 'Falta documentación', ayuda: 'Ya visitaron' },
  { fase: 'documentos', titulo: 'Falta firma', ayuda: 'Ya entregaron documentos' },
  { fase: 'firmo', titulo: 'Firmaron', ayuda: 'Últimos 30 días' },
] as const;

export default async function PaginaSeguimiento({
  searchParams,
}: {
  searchParams: Promise<{ equipo?: string }>;
}) {
  const todas = (await searchParams).equipo === '1';
  const supabase = await createClient();

  const { data, error } = await supabase
    .schema('crm')
    .rpc('seguimiento_visitas', { p_todas: todas });

  if (error) {
    return (
      <p className="p-5 text-sm text-destructive">
        No se pudo cargar el seguimiento: {error.message}
      </p>
    );
  }

  const personas: Persona[] = (data ?? []).map((p) => ({
    oportunidadId: p.oportunidad_id,
    nombre: p.nombre ?? p.telefono_e164 ?? 'Sin nombre',
    lugar: lugar(p.inmueble_titulo, p.inmueble_barrio, p.inmueble_ciudad),
    cuando:
      p.fase === 'firmo'
        ? `Firmó ${cuando(p.fase_at)}`
        : p.fase === 'documentos'
          ? `Entregó documentos ${cuando(p.fase_at)}`
          : `Visitó ${cuando(p.visita_fecha ?? p.visita_at)}`,
    fase: p.fase as Persona['fase'],
    inmuebleId: p.inmueble_id,
    asesora: p.es_mia ? null : (p.asesor_nombre ?? 'Otra asesora'),
  }));

  // Embudo acumulado: quien firmó también visitó y también entregó papeles.
  const visitaron = personas.length;
  const conDocumentos = personas.filter((p) => p.fase !== 'visito').length;
  const firmaron = personas.filter((p) => p.fase === 'firmo').length;

  const pestana = (activa: boolean) =>
    `flex h-10 items-center justify-center rounded-[9px] text-sm font-semibold ${
      activa ? 'bg-card text-foreground shadow-2xs' : 'text-muted-foreground'
    }`;

  return (
    <>
      <header className="flex flex-col gap-3.5 px-5 pb-3 pt-5">
        <div className="flex flex-col gap-0.5">
          <h1 className="text-[26px] font-semibold leading-8 tracking-tight">Seguimiento</h1>
          <span className="text-sm text-muted-foreground">
            Después de la visita: documentos y firma.
          </span>
        </div>

        <dl className="grid grid-cols-3 rounded-xl border bg-card">
          {[
            { n: visitaron, texto: 'Visitaron' },
            { n: conDocumentos, texto: 'Con documentos' },
            { n: firmaron, texto: 'Firmaron' },
          ].map((c, i) => (
            <div
              key={c.texto}
              className={`flex flex-col-reverse gap-0.5 px-3.5 py-3 ${i > 0 ? 'border-l' : ''}`}
            >
              <dt className="text-xs text-muted-foreground">{c.texto}</dt>
              <dd className="tabular text-2xl font-semibold leading-7">{c.n}</dd>
            </div>
          ))}
        </dl>

        <div className="grid grid-cols-2 gap-1 rounded-xl bg-border p-1">
          <Link
            href="/m/seguimiento"
            aria-current={!todas ? 'page' : undefined}
            className={pestana(!todas)}
          >
            Las mías
          </Link>
          <Link
            href="/m/seguimiento?equipo=1"
            aria-current={todas ? 'page' : undefined}
            className={pestana(todas)}
          >
            Todo el equipo
          </Link>
        </div>
      </header>

      <main className="flex flex-col gap-6 px-4 pb-5 pt-1">
        {SECCIONES.map((s) => {
          const suyas = personas.filter((p) => p.fase === s.fase);
          return (
            <section key={s.fase} className="flex flex-col gap-2.5">
              <div className="flex items-baseline justify-between gap-2 px-1">
                <h2 className="text-[15px] font-semibold">{s.titulo}</h2>
                <span className="text-[13px] text-muted-foreground">{s.ayuda}</span>
              </div>
              {suyas.length === 0 ? (
                <p className="rounded-xl border border-dashed border-muted-foreground/60 p-3.5 text-[13px] text-muted-foreground">
                  Nadie por ahora.
                </p>
              ) : (
                suyas.map((p) => <FilaSeguimiento key={p.oportunidadId} persona={p} />)
              )}
            </section>
          );
        })}
      </main>
    </>
  );
}
