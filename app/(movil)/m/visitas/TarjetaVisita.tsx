'use client';

import Link from 'next/link';
import { useState, useTransition } from 'react';
import { Check, Loader2, MessageCircle, Phone, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { enlaceWhatsApp } from '@/lib/formato';
import { marcarVisita } from '../acciones';

export interface Visita {
  id: string;
  hora: string;
  nombre: string;
  lugar: string;
  telefono: string | null;
  estado: 'agendada' | 'completada' | 'no_asistio';
  sinConfirmar: boolean;
  /** La visita es de hoy o de antes: a una de mañana no se le marca nada. */
  puedeMarcar: boolean;
  puedeDeshacer: boolean;
  /** Solo si asistió y está en el CRM: lleva a su avance. */
  oportunidadId: string | null;
}

const CONTACTO =
  'flex size-11 items-center justify-center rounded-[10px] border border-muted-foreground/60 bg-card text-foreground';

export function TarjetaVisita({ visita, dia }: { visita: Visita; dia: string | null }) {
  const [pendiente, startTransition] = useTransition();
  const [marca, setMarca] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const marcar = (cual: 'fue' | 'no_fue' | 'deshacer') => {
    if (pendiente) return;
    setError(null);
    setMarca(cual);
    startTransition(async () => {
      const res = await marcarVisita(visita.id, cual);
      if (!res.ok) setError(res.error ?? 'No se pudo marcar la visita.');
    });
  };

  const whatsapp = enlaceWhatsApp(visita.telefono);

  return (
    <article className="flex flex-col gap-3 rounded-xl border bg-card p-3.5 shadow-2xs">
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 flex-col gap-0.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="tabular text-sm font-semibold text-primary">
              {dia ? `${dia} · ${visita.hora}` : visita.hora}
            </span>
            {visita.sinConfirmar && (
              <span className="rounded-md bg-muted px-1.5 py-0.5 text-xs font-semibold text-muted-foreground">
                Sin confirmar
              </span>
            )}
          </div>
          <span className="text-base font-semibold leading-[22px]">{visita.nombre}</span>
          <span className="text-[13px] text-muted-foreground">{visita.lugar}</span>
        </div>
        {visita.telefono && (
          <div className="flex shrink-0 gap-2">
            {whatsapp && (
              <a
                href={whatsapp}
                target="_blank"
                rel="noreferrer"
                aria-label={`Escribirle a ${visita.nombre} por WhatsApp`}
                className={CONTACTO}
              >
                <MessageCircle className="size-[18px]" aria-hidden="true" />
              </a>
            )}
            <a
              href={`tel:${visita.telefono}`}
              aria-label={`Llamar a ${visita.nombre}`}
              className={CONTACTO}
            >
              <Phone className="size-[18px]" aria-hidden="true" />
            </a>
          </div>
        )}
      </div>

      {visita.estado === 'agendada' && visita.puedeMarcar && (
        <div className="grid grid-cols-2 gap-2.5">
          <Button
            variant="outline"
            onClick={() => marcar('no_fue')}
            disabled={pendiente}
            className="h-12 rounded-[10px] border-muted-foreground/60 text-[15px] font-semibold"
          >
            {pendiente && marca === 'no_fue' && <Loader2 className="size-4 animate-spin" />}
            No fue
          </Button>
          <Button
            onClick={() => marcar('fue')}
            disabled={pendiente}
            className="h-12 rounded-[10px] text-[15px] font-semibold"
          >
            {pendiente && marca === 'fue' ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <Check className="size-[18px]" strokeWidth={2.5} />
            )}
            Sí fue
          </Button>
        </div>
      )}

      {visita.estado === 'completada' && (
        <div className="flex items-center justify-between gap-2">
          <span className="flex items-center gap-1.5 rounded-lg bg-teal-50 px-2.5 py-1.5 text-[13px] font-semibold text-teal-800">
            <Check className="size-3.5" strokeWidth={3} aria-hidden="true" />
            Asistió
          </span>
          <div className="flex items-center gap-1">
            {visita.puedeDeshacer && (
              <button
                type="button"
                onClick={() => marcar('deshacer')}
                disabled={pendiente}
                className="h-11 px-2.5 text-[13px] font-semibold text-muted-foreground disabled:opacity-50"
              >
                {pendiente ? 'Deshaciendo…' : 'Deshacer'}
              </button>
            )}
            {visita.oportunidadId && (
              <Link
                href={`/m/persona/${visita.oportunidadId}`}
                className="flex h-11 items-center px-2.5 text-[13px] font-semibold text-primary"
              >
                Ver avance
              </Link>
            )}
          </div>
        </div>
      )}

      {visita.estado === 'no_asistio' && (
        <div className="flex items-center justify-between gap-2">
          <span className="flex items-center gap-1.5 rounded-lg bg-muted px-2.5 py-1.5 text-[13px] font-semibold text-muted-foreground">
            <X className="size-3.5" strokeWidth={3} aria-hidden="true" />
            No asistió
          </span>
          <button
            type="button"
            onClick={() => marcar('deshacer')}
            disabled={pendiente}
            className="h-11 px-2.5 text-[13px] font-semibold text-muted-foreground disabled:opacity-50"
          >
            {pendiente ? 'Deshaciendo…' : 'Deshacer'}
          </button>
        </div>
      )}

      {error && (
        <p role="alert" className="text-[13px] text-destructive">
          {error}
        </p>
      )}
    </article>
  );
}
