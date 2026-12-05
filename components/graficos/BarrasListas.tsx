'use client';

import { useState } from 'react';
import Tooltip, { type TipData } from './Tooltip';
import { num, pct } from '@/lib/format';
import type { ListaResultado } from '@/types';

// Barras horizontales: una por lista. Etiqueta directa (siglas + votos + %) => no depende solo del color.
export default function BarrasListas({ listas, ganadorId }: { listas: ListaResultado[]; ganadorId?: number }) {
  const [tip, setTip] = useState<TipData | null>(null);
  const max = Math.max(1, ...listas.map((l) => l.votos));

  return (
    <div className="space-y-2" onMouseLeave={() => setTip(null)}>
      {listas.map((l, i) => {
        const ancho = (l.votos / max) * 100;
        return (
          <div
            key={l.id}
            className="entrar grid grid-cols-[minmax(0,11rem)_1fr] items-center gap-3 rounded-xl px-2 py-1.5 hover:bg-slate-50"
            style={{ animationDelay: `${i * 120}ms` }}
            onMouseMove={(e) => setTip({
              x: e.clientX, y: e.clientY, titulo: `${l.simbolo} ${l.nombre} (${l.siglas})`,
              lineas: [`${num(l.votos)} votos`, `${pct(l.porcentajeValidos)} de los válidos`, `${pct(l.porcentajeEmitidos)} de los emitidos`],
            })}
          >
            <div className="flex min-w-0 items-center gap-2">
              <span aria-hidden className="text-xl">{l.simbolo}</span>
              <div className="min-w-0">
                <p className="truncate text-sm font-bold text-[#191919]">
                  {l.siglas} {ganadorId === l.id && <span title="Ganador">🏆</span>}
                </p>
                <p className="truncate text-xs text-slate-500">{l.nombre}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="relative h-7 flex-1">
                <div
                  className="absolute inset-y-0 left-0 rounded-r-[4px] transition-[width] duration-700 ease-out"
                  style={{ width: `${Math.max(ancho, l.votos ? 1 : 0)}%`, background: l.color }}
                />
              </div>
              <p className="w-28 shrink-0 text-right text-sm tabular-nums">
                <b className="text-[#191919]">{pct(l.porcentajeValidos)}</b>
                <span className="ml-1.5 text-slate-500">{num(l.votos)}</span>
              </p>
            </div>
          </div>
        );
      })}
      <Tooltip tip={tip} />
    </div>
  );
}
