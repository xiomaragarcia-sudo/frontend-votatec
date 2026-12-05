import type { Lista } from '@/types';

// Símbolo de la lista: el color identifica, el emoji y las siglas también (nunca solo color)
export default function ListaSimbolo({ lista, size = 'md' }: { lista: Pick<Lista, 'simbolo' | 'color' | 'siglas'>; size?: 'sm' | 'md' | 'lg' }) {
  const s = { sm: 'h-8 w-8 text-base', md: 'h-12 w-12 text-2xl', lg: 'h-16 w-16 text-3xl' }[size];
  return (
    <span
      className={`grid shrink-0 place-items-center rounded-xl ${s}`}
      style={{ background: `${lista.color}22`, boxShadow: `inset 0 0 0 2px ${lista.color}` }}
      title={lista.siglas}
      aria-hidden
    >
      {lista.simbolo}
    </span>
  );
}
