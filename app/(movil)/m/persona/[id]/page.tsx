import Link from 'next/link';
import { ChevronLeft, MapPin, MessageCircle, Phone } from 'lucide-react';
import { createClient } from '@/lib/supabase/server';
import { enlaceWhatsApp, telefonoLegible } from '@/lib/formato';
import { cuando, lugar } from '@/lib/movil';
import { PasosPersona } from './PasosPersona';

export const metadata = { title: 'Avance · Cumbres CRM' };

const CONTACTO =
  'flex h-12 items-center justify-center gap-2 rounded-[10px] border border-muted-foreground/60 bg-card text-[15px] font-semibold';

export default async function FichaMovil({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();

  // Con todo el equipo: desde «Todo el equipo» se abre la ficha de alguien
  // que lleva otra asesora, y las dos pueden marcar.
  const { data, error } = await supabase
    .schema('crm')
    .rpc('seguimiento_visitas', { p_todas: true });

  const p = (data ?? []).find((fila) => fila.oportunidad_id === id);

  if (error || !p) {
    // No es un 404: lo normal es que la persona ya no esté en seguimiento
    // (se cerró como «no continúa», o se deshizo la visita).
    return (
      <main className="flex flex-col gap-4 px-5 pt-6">
        <h1 className="text-xl font-semibold">Esta persona ya no está en seguimiento</h1>
        <p className="text-sm text-muted-foreground">
          Puede que se haya cerrado o que se haya deshecho la marca de su visita.
        </p>
        <Link href="/m/seguimiento" className="text-sm font-semibold text-primary">
          Volver a seguimiento
        </Link>
      </main>
    );
  }

  const nombre = p.nombre ?? p.telefono_e164 ?? 'Sin nombre';
  const whatsapp = enlaceWhatsApp(p.telefono_e164);

  return (
    <>
      <header className="flex flex-col gap-1.5 px-5 pb-3 pt-3">
        <Link
          href="/m/seguimiento"
          className="-ml-2 flex h-11 items-center gap-1 self-start px-2 text-sm font-semibold text-primary"
        >
          <ChevronLeft className="size-[18px]" aria-hidden="true" />
          Seguimiento
        </Link>
        <h1 className="text-2xl font-semibold leading-[30px] tracking-tight">{nombre}</h1>
        {p.telefono_e164 && (
          <span className="tabular text-sm text-muted-foreground">
            {telefonoLegible(p.telefono_e164)}
          </span>
        )}
        {!p.es_mia && (
          <span className="self-start rounded-md bg-muted px-2 py-0.5 text-xs font-semibold text-muted-foreground">
            La lleva {p.asesor_nombre ?? 'otra asesora'}
          </span>
        )}
      </header>

      <main className="flex flex-col gap-4 px-4 pb-5 pt-1">
        {p.telefono_e164 && (
          <div className="grid grid-cols-2 gap-2.5">
            {whatsapp && (
              <a href={whatsapp} target="_blank" rel="noreferrer" className={CONTACTO}>
                <MessageCircle className="size-[18px]" aria-hidden="true" />
                WhatsApp
              </a>
            )}
            <a href={`tel:${p.telefono_e164}`} className={CONTACTO}>
              <Phone className="size-[18px]" aria-hidden="true" />
              Llamar
            </a>
          </div>
        )}

        <div className="flex items-start gap-2.5 rounded-xl border bg-card p-3.5">
          <MapPin className="mt-0.5 size-[18px] shrink-0 text-muted-foreground" aria-hidden="true" />
          <div className="flex flex-col gap-0.5">
            <span className="text-[15px] font-semibold">
              {lugar(p.inmueble_titulo, p.inmueble_barrio, p.inmueble_ciudad)}
            </span>
            <span className="text-[13px] text-muted-foreground">
              Visita {cuando(p.visita_fecha ?? p.visita_at)}
            </span>
          </div>
        </div>

        <PasosPersona
          oportunidadId={p.oportunidad_id}
          inmuebleId={p.inmueble_id}
          fase={p.fase as 'visito' | 'documentos' | 'firmo'}
          visita={cuando(p.visita_fecha ?? p.visita_at)}
          desde={cuando(p.fase_at)}
        />
      </main>
    </>
  );
}
