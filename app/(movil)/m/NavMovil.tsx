'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { CalendarCheck, ClipboardList, HousePlus, LifeBuoy, TrendingUp } from 'lucide-react';
import { enlaceAyuda } from '@/lib/movil';

/**
 * Las pestañas de abajo. «Subir inmueble» e «Inventarios» abren la
 * plataforma y «Ayuda» abre WhatsApp, por eso son <a> y no <Link>.
 */
export function NavMovil({
  pendientes,
  subirInmueble,
  inventarios,
}: {
  pendientes: number;
  subirInmueble: string | null;
  inventarios: string | null;
}) {
  const ruta = usePathname();
  const enVisitas = ruta.startsWith('/m/visitas');
  const enSeguimiento = ruta.startsWith('/m/seguimiento') || ruta.startsWith('/m/persona');

  const base =
    'flex min-h-16 min-w-0 flex-1 flex-col items-center justify-center gap-1 px-0.5 text-center text-[11px] leading-tight font-semibold outline-none focus-visible:bg-accent';

  return (
    <nav
      aria-label="Secciones"
      className="fixed inset-x-0 bottom-0 z-30 border-t bg-card pb-[env(safe-area-inset-bottom)]"
    >
      <div className="mx-auto flex w-full max-w-md">
        <Link
          href="/m/visitas"
          aria-current={enVisitas ? 'page' : undefined}
          className={`${base} ${enVisitas ? 'text-primary' : 'text-muted-foreground'}`}
        >
          <CalendarCheck className="size-[22px]" aria-hidden="true" />
          Visitas
        </Link>
        <Link
          href="/m/seguimiento"
          aria-current={enSeguimiento ? 'page' : undefined}
          className={`${base} ${enSeguimiento ? 'text-primary' : 'text-muted-foreground'}`}
        >
          <span className="flex items-center gap-1.5">
            <TrendingUp className="size-[22px]" aria-hidden="true" />
            {pendientes > 0 && (
              <span className="tabular min-w-5 rounded-full bg-primary px-1.5 py-px text-center text-xs font-semibold text-primary-foreground">
                {pendientes}
                <span className="sr-only"> por avanzar</span>
              </span>
            )}
          </span>
          Seguimiento
        </Link>
        {subirInmueble && (
          <a href={subirInmueble} className={`${base} text-muted-foreground`}>
            <HousePlus className="size-[22px]" aria-hidden="true" />
            Subir inmueble
          </a>
        )}
        {inventarios && (
          <a href={inventarios} className={`${base} text-muted-foreground`}>
            <ClipboardList className="size-[22px]" aria-hidden="true" />
            Inventarios
          </a>
        )}
        <a
          href={enlaceAyuda()}
          target="_blank"
          rel="noreferrer"
          className={`${base} text-muted-foreground`}
        >
          <LifeBuoy className="size-[22px]" aria-hidden="true" />
          Ayuda
          <span className="sr-only"> por WhatsApp</span>
        </a>
      </div>
    </nav>
  );
}
