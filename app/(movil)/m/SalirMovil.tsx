'use client';

import { useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { LogOut } from 'lucide-react';
import { cerrarSesion } from '@/app/actions/auth';

export function SalirMovil() {
  const router = useRouter();
  const [pendiente, startTransition] = useTransition();

  return (
    <button
      type="button"
      aria-label="Cerrar sesión"
      disabled={pendiente}
      onClick={() =>
        startTransition(async () => {
          await cerrarSesion();
          router.push('/login');
          router.refresh();
        })
      }
      className="flex size-11 shrink-0 items-center justify-center rounded-[10px] border bg-card text-muted-foreground disabled:opacity-50"
    >
      <LogOut className="size-[18px]" aria-hidden="true" />
    </button>
  );
}
