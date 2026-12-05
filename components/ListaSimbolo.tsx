import type { Lista } from '@/types';

// Símbolo de la lista: color + emoji + siglas (la identidad nunca depende solo del color)
export default function ListaSimbolo({ lista, size = 'md' }: { lista: Pick<Lista, 'simbolo' | 'color' | 'siglas'>; size?: 'sm' | 'md' | 'lg' }) {
  const s = { sm: 'h-8 w-8 text-base rounded-full', md: 'h-12 w-12 text-2xl rounded-2xl', lg: 'h-16 w-16 text-3xl rounded-2xl' }[size];
  return (
    <span
      className={`grid shrink-0 place-items-center ${s}`}
      style={{ background: `linear-gradient(145deg, ${lista.color}33, ${lista.color}14)`, boxShadow: `inset 0 0 0 2px ${lista.color}, 0 0 0 2px white` }}
      title={lista.siglas}
      aria-hidden
    >
      {lista.simbolo}
    </span>
  );
}
