'use client';

import { useState } from 'react';
import Tooltip, { type TipData } from './Tooltip';
import { GRIS_BLANCO, GRIS_NULO, num, pct } from '@/lib/format';

// Barra apilada: composición de los votos emitidos (válidos / blancos / nulos)
export default function BarraEmitidos({ emitidos, validos, blancos, nulos }: { emitidos: number; validos: number; blancos: number; nulos: number }) {
  const [tip, setTip] = useState<TipData | null>(null);
  const partes = [
    { label: 'Válidos', n: validos, color: '#257de0' },
    { label: 'En blanco', n: blancos, color: GRIS_BLANCO },
    { label: 'Nulos', n: nulos, color: GRIS_NULO },
  ];
  const p = (n: number) => (emitidos ? Math.round((n / emitidos) * 10000) / 100 : 0);

  return (
    <div>
      <div className="flex h-4 gap-[2px] overflow-hidden rounded-[4px]" onMouseLeave={() => setTip(null)}>
        {partes.filter((x) => x.n > 0).map((x) => (
          <div
            key={x.label}
            className="h-full transition-[width] duration-700"
            style={{ width: `${p(x.n)}%`, background: x.color }}
            onMouseMove={(e) => setTip({ x: e.clientX, y: e.clientY, titulo: x.label, lineas: [`${num(x.n)} votos · ${pct(p(x.n))}`] })}
          />
        ))}
      </div>
      <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm">
        {partes.map((x) => (
          <li key={x.label} className="flex items-center gap-2 text-slate-700">
            <span className="h-3 w-3 rounded-sm" style={{ background: x.color }} aria-hidden />
            {x.label}: <b className="tabular-nums text-[#191919]">{num(x.n)}</b>
            <span className="tabular-nums text-slate-500">({pct(p(x.n))})</span>
          </li>
        ))}
      </ul>
      <Tooltip tip={tip} />
    </div>
  );
}
