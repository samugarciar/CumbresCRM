'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { Check, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { MOTIVOS_PERDIDA } from '@/lib/movil';
import { marcarPaso, noContinua } from '../../acciones';

type Fase = 'visito' | 'documentos' | 'firmo';

function Circulo({ hecho, numero }: { hecho: boolean; numero: number }) {
  return hecho ? (
    <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-teal-700 text-white">
      <Check className="size-4" strokeWidth={3} aria-hidden="true" />
      <span className="sr-only">Hecho</span>
    </span>
  ) : (
    <span className="flex size-7 shrink-0 items-center justify-center rounded-full border-2 border-muted-foreground/70 text-[13px] font-semibold text-muted-foreground">
      {numero}
    </span>
  );
}

const DESHACER =
  '-ml-2 h-11 self-start px-2 text-[13px] font-semibold text-muted-foreground disabled:opacity-50';

/**
 * Los tres pasos de una persona después de agendar: fue a la visita,
 * entregó la documentación, firmó. Cada uno se marca y se deshace aquí;
 * la visita se deshace en Visitas, que es donde se marcó.
 */
export function PasosPersona({
  oportunidadId,
  inmuebleId,
  fase,
  visita,
  desde,
}: {
  oportunidadId: string;
  inmuebleId: string | null;
  fase: Fase;
  visita: string;
  desde: string;
}) {
  const router = useRouter();
  const [pendiente, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [perdiendo, setPerdiendo] = useState(false);

  const paso = (cual: 'documentos' | 'deshacer_documentos' | 'firma' | 'deshacer_firma') => {
    if (pendiente) return;
    setError(null);
    startTransition(async () => {
      const res = await marcarPaso(oportunidadId, cual, inmuebleId);
      if (!res.ok) setError(res.error ?? 'No se pudo guardar el avance.');
    });
  };

  const perder = (motivo: string) => {
    if (pendiente) return;
    setError(null);
    startTransition(async () => {
      const res = await noContinua(oportunidadId, motivo);
      if (!res.ok) {
        setError(res.error ?? 'No se pudo cerrar.');
        return;
      }
      router.push('/m/seguimiento');
    });
  };

  const conDocumentos = fase !== 'visito';
  const firmo = fase === 'firmo';

  return (
    <>
      <section className="flex flex-col rounded-xl border bg-card">
        <h2 className="px-3.5 pb-1.5 pt-3.5 text-[15px] font-semibold">Avance</h2>

        <div className="flex items-start gap-3 px-3.5 py-3">
          <Circulo hecho numero={1} />
          <div className="flex flex-col gap-0.5 pt-[3px]">
            <span className="text-[15px] font-semibold">Fue a la visita</span>
            <span className="text-[13px] text-muted-foreground">Visitó {visita}.</span>
          </div>
        </div>

        <div className="flex items-start gap-3 border-t px-3.5 py-3">
          <Circulo hecho={conDocumentos} numero={2} />
          <div className="flex flex-1 flex-col gap-0.5 pt-[3px]">
            <span className="text-[15px] font-semibold">Entregó la documentación</span>
            <span className="text-[13px] text-muted-foreground">
              {fase === 'documentos'
                ? `Recibida ${desde}.`
                : conDocumentos
                  ? 'Recibida.'
                  : 'Aún no la entrega.'}
            </span>
            {!conDocumentos && (
              <Button
                onClick={() => paso('documentos')}
                disabled={pendiente}
                className="mt-2.5 h-12 rounded-[10px] text-[15px] font-semibold"
              >
                {pendiente && <Loader2 className="size-4 animate-spin" />}
                Recibí documentos
              </Button>
            )}
            {fase === 'documentos' && (
              <button
                type="button"
                onClick={() => paso('deshacer_documentos')}
                disabled={pendiente}
                className={DESHACER}
              >
                Deshacer
              </button>
            )}
          </div>
        </div>

        <div className="flex items-start gap-3 border-t px-3.5 py-3">
          <Circulo hecho={firmo} numero={3} />
          <div className="flex flex-1 flex-col gap-0.5 pt-[3px]">
            <span className="text-[15px] font-semibold">Firmó el contrato</span>
            <span className="text-[13px] text-muted-foreground">
              {firmo
                ? `Firmado ${desde}. Queda como ganada en el tablero.`
                : conDocumentos
                  ? 'Pendiente de firma.'
                  : 'Primero la documentación.'}
            </span>
            {fase === 'documentos' && (
              <Button
                onClick={() => paso('firma')}
                disabled={pendiente}
                className="mt-2.5 h-12 rounded-[10px] text-[15px] font-semibold"
              >
                {pendiente && <Loader2 className="size-4 animate-spin" />}
                Firmó contrato
              </Button>
            )}
            {firmo && (
              <button
                type="button"
                onClick={() => paso('deshacer_firma')}
                disabled={pendiente}
                className={DESHACER}
              >
                Deshacer
              </button>
            )}
          </div>
        </div>
      </section>

      {error && (
        <p role="alert" className="text-[13px] text-destructive">
          {error}
        </p>
      )}

      {!firmo && !perdiendo && (
        <Button
          variant="outline"
          onClick={() => setPerdiendo(true)}
          disabled={pendiente}
          className="h-12 rounded-[10px] border-destructive text-[15px] font-semibold text-destructive hover:text-destructive"
        >
          No continúa
        </Button>
      )}

      {perdiendo && (
        <section className="flex flex-col gap-2.5 rounded-xl border bg-card p-3.5">
          <h2 className="text-[15px] font-semibold">¿Por qué no continúa?</h2>
          <div className="grid grid-cols-2 gap-2">
            {MOTIVOS_PERDIDA.map((m) => (
              <Button
                key={m.codigo}
                variant="outline"
                onClick={() => perder(m.codigo)}
                disabled={pendiente}
                className="h-auto min-h-11 whitespace-normal rounded-[10px] border-muted-foreground/60 px-2.5 py-2 text-sm"
              >
                {m.texto}
              </Button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => setPerdiendo(false)}
            disabled={pendiente}
            className="h-11 text-sm font-semibold text-muted-foreground"
          >
            Cancelar
          </button>
        </section>
      )}
    </>
  );
}
