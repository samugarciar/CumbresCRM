'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { CalendarCheck, House, TrendingUp } from 'lucide-react';

/** Las pestañas de abajo. Captaciones abre la plataforma, por eso es un <a>. */
export function NavMovil({
  pendientes,
  captaciones,
}: {
  pendientes: number;
  captaciones: string | null;
}) {
  const ruta = usePathname();
  const enVisitas = ruta.startsWith('/m/visitas');
  const enSeguimiento = ruta.startsWith('/m/seguimiento') || ruta.startsWith('/m/persona');

  const base =
    'flex min-h-16 flex-1 flex-col items-center justify-center gap-1 text-xs font-semibold outline-none focus-visible:bg-accent';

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
        {captaciones && (
          <a href={captaciones} className={`${base} text-muted-foreground`}>
            <House className="size-[22px]" aria-hidden="true" />
            Captaciones
          </a>
        )}
      </div>
    </nav>
  );
}
