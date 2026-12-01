'use client';

import Link from 'next/link';
import { useState, useTransition } from 'react';
import { Check, ChevronRight, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { marcarPaso } from '../acciones';

export interface Persona {
  oportunidadId: string;
  nombre: string;
  lugar: string;
  cuando: string;
  fase: 'visito' | 'documentos' | 'firmo';
  inmuebleId: string | null;
  /** Nombre de quien la lleva cuando no es de quien mira. */
  asesora: string | null;
}

const PASOS = ['Visita', 'Documentos', 'Firma'] as const;
const HECHOS = { visito: 1, documentos: 2, firmo: 3 } as const;

export function FilaSeguimiento({ persona }: { persona: Persona }) {
  const [pendiente, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const hechos = HECHOS[persona.fase];

  const avanzar = () => {
    if (pendiente) return;
    setError(null);
    startTransition(async () => {
      const res = await marcarPaso(
        persona.oportunidadId,
        persona.fase === 'visito' ? 'documentos' : 'firma',
        persona.inmuebleId
      );
      if (!res.ok) setError(res.error ?? 'No se pudo guardar el avance.');
    });
  };

  return (
    <article className="flex flex-col gap-3 rounded-xl border bg-card p-3.5 shadow-2xs">
      <Link
        href={`/m/persona/${persona.oportunidadId}`}
        className="flex min-h-11 items-center justify-between gap-3"
      >
        <span className="flex min-w-0 flex-col gap-0.5">
          <span className="text-base font-semibold leading-[22px]">{persona.nombre}</span>
          <span className="text-[13px] text-muted-foreground">{persona.lugar}</span>
          <span className="text-[13px] text-muted-foreground">{persona.cuando}</span>
        </span>
        <ChevronRight className="size-[18px] shrink-0 text-muted-foreground" aria-hidden="true" />
      </Link>

      <ol className="grid grid-cols-3 gap-1.5" aria-label="Avance">
        {PASOS.map((paso, i) => {
          const hecho = i < hechos;
          return (
            <li key={paso} className="flex flex-col gap-1.5">
              <span
                className={`h-1 rounded-full ${hecho ? 'bg-primary' : 'bg-slate-300'}`}
                aria-hidden="true"
              />
              <span
                className={`text-xs ${hecho ? 'font-semibold text-foreground' : 'text-muted-foreground'}`}
              >
                {paso}
                <span className="sr-only">{hecho ? ': hecho' : ': pendiente'}</span>
              </span>
            </li>
          );
        })}
      </ol>

      {persona.asesora && (
        <span className="self-start rounded-md bg-muted px-2 py-0.5 text-xs font-semibold text-muted-foreground">
          La lleva {persona.asesora}
        </span>
      )}

      {persona.fase !== 'firmo' && (
        <Button
          onClick={avanzar}
          disabled={pendiente}
          className="h-12 rounded-[10px] bg-accent text-[15px] font-semibold text-primary-hover hover:bg-accent"
        >
          {pendiente ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            <Check className="size-[18px]" strokeWidth={2.5} />
          )}
          {persona.fase === 'visito' ? 'Recibí documentos' : 'Firmó contrato'}
        </Button>
      )}

      {error && (
        <p role="alert" className="text-[13px] text-destructive">
          {error}
        </p>
      )}
    </article>
  );
}
