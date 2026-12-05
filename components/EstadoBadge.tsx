import { ESTADO_INFO } from '@/lib/format';
import type { Estado } from '@/types';

export default function EstadoBadge({ estado, oscuro = false }: { estado: Estado; oscuro?: boolean }) {
  const e = ESTADO_INFO[estado];
  return (
    <span className={`chip ring-1 ${oscuro ? 'bg-white/10 text-white ring-white/15' : e.clase}`}>
      {estado === 'ABIERTA'
        ? <span className="punto-vivo h-2 w-2 rounded-full bg-emerald-400" aria-hidden />
        : <span aria-hidden>{e.icon}</span>}
      {e.label}
    </span>
  );
}
