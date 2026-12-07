import { ZONA_COLOMBIA } from '@/lib/formato';

// Formatos de la vista móvil de asesores (/m). Todo en hora de Colombia:
// el servidor corre en UTC y desde las 7 p. m. ya sería mañana.

const LLAVE = new Intl.DateTimeFormat('en-CA', { timeZone: ZONA_COLOMBIA });

/** «2026-12-01»: el día de Bogotá, corrido `dias` hacia adelante o atrás. */
export function diaBogota(dias = 0, ahora: Date = new Date()): string {
  const [a, m, d] = LLAVE.format(ahora).split('-').map(Number);
  return new Date(Date.UTC(a, m - 1, d + dias)).toISOString().slice(0, 10);
}

/** «16:30:00» → «4:30 p. m.». La hora de una cita no tiene zona: es la del reloj local. */
export function hora12(hora: string | null): string {
  if (!hora) return '';
  const [h, min] = hora.split(':').map(Number);
  const sufijo = h < 12 ? 'a. m.' : 'p. m.';
  const doce = h % 12 === 0 ? 12 : h % 12;
  return `${doce}:${String(min).padStart(2, '0')} ${sufijo}`;
}

const MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];

/** «2026-11-28» → «28 nov». Sin pasar por Date: una fecha sola no tiene zona. */
export function fechaCorta(fecha: string | null): string {
  if (!fecha) return '';
  const [, m, d] = fecha.slice(0, 10).split('-').map(Number);
  return `${d} ${MESES[m - 1]}`;
}

/** «hoy», «ayer» o «el 28 nov», para frases como «Visitó el 28 nov». */
export function cuando(fecha: string | null, ahora: Date = new Date()): string {
  if (!fecha) return '';
  const dia = fecha.length > 10 ? LLAVE.format(new Date(fecha)) : fecha;
  if (dia === diaBogota(0, ahora)) return 'hoy';
  if (dia === diaBogota(-1, ahora)) return 'ayer';
  return `el ${fechaCorta(dia)}`;
}

/** «Martes, 1 de diciembre». */
export function hoyLargo(ahora: Date = new Date()): string {
  const texto = ahora.toLocaleDateString('es-CO', {
    timeZone: ZONA_COLOMBIA,
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });
  return texto.charAt(0).toUpperCase() + texto.slice(1);
}

/** «Apartamento Alfa 101 · Niquía, Bello». Lo que falte se omite. */
export function lugar(
  titulo: string | null,
  barrio: string | null,
  ciudad: string | null
): string {
  const zona = [barrio, ciudad].filter(Boolean).join(', ');
  return [titulo, zona].filter(Boolean).join(' · ') || 'Inmueble';
}

export const MOTIVOS_PERDIDA = [
  { codigo: 'precio', texto: 'Precio' },
  { codigo: 'zona', texto: 'Zona' },
  { codigo: 'requisitos', texto: 'Requisitos' },
  { codigo: 'arrendo_con_otro', texto: 'Arrendó con otro' },
  { codigo: 'no_responde', texto: 'No responde' },
  { codigo: 'otro', texto: 'Otro' },
] as const;

/**
 * El botón «Ayuda» de la vista móvil abre un chat de WhatsApp con el número
 * que Samuel pidió para soporte (7 dic 2026). Si cambia quién da soporte, se
 * cambia aquí.
 */
const WHATSAPP_AYUDA = '573052352527';

export function enlaceAyuda(): string {
  const texto = 'Hola, necesito ayuda con la app de Cumbres.';
  return `https://wa.me/${WHATSAPP_AYUDA}?text=${encodeURIComponent(texto)}`;
}
