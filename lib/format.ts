import type { Estado } from '@/types';

const tz = 'America/Lima';

export const fechaHora = (iso: string | Date) =>
  new Date(iso).toLocaleString('es-PE', { timeZone: tz, day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });

export const fechaLarga = (iso: string | Date) =>
  new Date(iso).toLocaleString('es-PE', { timeZone: tz, dateStyle: 'long', timeStyle: 'short' });

export const hora = (iso: string | Date) =>
  new Date(iso).toLocaleTimeString('es-PE', { timeZone: tz, hour: '2-digit', minute: '2-digit' });

export const num = (n: number) => n.toLocaleString('es-PE');
export const pct = (n: number) => `${n.toLocaleString('es-PE', { maximumFractionDigits: 2 })}%`;

export const ESTADO_INFO: Record<Estado, { label: string; icon: string; clase: string; ayuda: string }> = {
  BORRADOR: { label: 'Borrador', icon: '📝', clase: 'bg-slate-100 text-slate-700 ring-slate-300', ayuda: 'En preparación' },
  ABIERTA: { label: 'Votación abierta', icon: '🟢', clase: 'bg-emerald-50 text-emerald-800 ring-emerald-300', ayuda: 'Urna sellada: se está votando' },
  CERRADA: { label: 'En escrutinio', icon: '🗳️', clase: 'bg-amber-50 text-amber-800 ring-amber-300', ayuda: 'Personeros revisando el acta' },
  PUBLICADA: { label: 'Resultados oficiales', icon: '🏆', clase: 'bg-blue-50 text-blue-800 ring-blue-300', ayuda: 'Resultados publicados' },
};

// Paleta categórica validada (daltonismo y contraste). Las listas usan estos colores en orden.
export const PALETA = ['#257de0', '#f47230', '#00b894', '#f2a600', '#ee7fac', '#008a17', '#6a4ce2', '#ec4647'];
export const GRIS_BLANCO = '#a3a3a3';
export const GRIS_NULO = '#525252';
