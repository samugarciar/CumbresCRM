'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { CalendarCheck, ClipboardList, HousePlus, LifeBuoy, Loader2, TrendingUp } from 'lucide-react';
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
  // Subir inmueble e Inventarios abren OTRA app (la plataforma): es una carga
  // completa y tarda. Al tocar, el ícono pasa a «Abriendo…» de inmediato para
  // que se sepa que sí respondió. Al volver con «atrás» el navegador puede
  // restaurar esta página tal cual (bfcache): pageshow lo deja como estaba.
  const [abriendo, setAbriendo] = useState<string | null>(null);
  useEffect(() => {
    const limpiar = () => setAbriendo(null);
    window.addEventListener('pageshow', limpiar);
    return () => window.removeEventListener('pageshow', limpiar);
  }, []);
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
          <a
            href={subirInmueble}
            onClick={() => setAbriendo('inmueble')}
            aria-busy={abriendo === 'inmueble' || undefined}
            className={`${base} ${abriendo === 'inmueble' ? 'text-primary' : 'text-muted-foreground'}`}
          >
            {abriendo === 'inmueble' ? (
              <Loader2 className="size-[22px] animate-spin" aria-hidden="true" />
            ) : (
              <HousePlus className="size-[22px]" aria-hidden="true" />
            )}
            {abriendo === 'inmueble' ? 'Abriendo…' : 'Subir inmueble'}
          </a>
        )}
        {inventarios && (
          <a
            href={inventarios}
            onClick={() => setAbriendo('inventarios')}
            aria-busy={abriendo === 'inventarios' || undefined}
            className={`${base} ${abriendo === 'inventarios' ? 'text-primary' : 'text-muted-foreground'}`}
          >
            {abriendo === 'inventarios' ? (
              <Loader2 className="size-[22px] animate-spin" aria-hidden="true" />
            ) : (
              <ClipboardList className="size-[22px]" aria-hidden="true" />
            )}
            {abriendo === 'inventarios' ? 'Abriendo…' : 'Inventarios'}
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
