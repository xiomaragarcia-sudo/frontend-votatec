import { ESTADO_INFO } from '@/lib/format';
import type { Estado } from '@/types';

export default function EstadoBadge({ estado }: { estado: Estado }) {
  const e = ESTADO_INFO[estado];
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ${e.clase}`}>
      <span aria-hidden>{e.icon}</span>{e.label}
    </span>
  );
}
