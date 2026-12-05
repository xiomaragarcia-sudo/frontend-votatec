'use client';

import { useState } from 'react';
import { hora, num } from '@/lib/format';
import type { Participacion } from '@/types';

// Votos acumulados por hora (sale del padrón: dice CUÁNTOS votaron, nunca por quién)
export default function LineaParticipacion({ participacion, oscuro = false }: { participacion: Participacion; oscuro?: boolean }) {
  const datos = participacion.lineaTiempo;
  const [activo, setActivo] = useState<number | null>(null);

  if (datos.length === 0) {
    return <p className={`py-8 text-center text-sm ${oscuro ? 'text-white/60' : 'text-slate-500'}`}>Aún no hay votos registrados.</p>;
  }

  const W = 960, H = 240, pl = 44, pr = 16, pt = 16, pb = 32;
  const maxY = Math.max(participacion.padronTotal ? Math.min(participacion.padronTotal, Math.ceil(datos.at(-1)!.acumulado * 1.15)) : 1, 1);
  const x = (i: number) => pl + (datos.length === 1 ? (W - pl - pr) / 2 : (i / (datos.length - 1)) * (W - pl - pr));
  const y = (v: number) => pt + (1 - v / maxY) * (H - pt - pb);
  const linea = datos.map((d, i) => `${i ? 'L' : 'M'}${x(i)},${y(d.acumulado)}`).join(' ');
  const area = `${linea} L${x(datos.length - 1)},${y(0)} L${x(0)},${y(0)} Z`;
  const ticks = [0, Math.round(maxY / 2), maxY];
  const texto = oscuro ? '#9c9c9c' : '#666666';
  const grid = oscuro ? '#ffffff1a' : '#e5e7eb';
  const color = oscuro ? '#338ced' : '#257de0';
  const sel = activo !== null ? datos[activo] : null;

  return (
    <div className="relative">
      <svg viewBox={`0 0 ${W} ${H}`} className="max-h-64 w-full" role="img" aria-label="Votos acumulados por hora"
        onMouseLeave={() => setActivo(null)}
        onMouseMove={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          const px = ((e.clientX - r.left) / r.width) * W;
          let best = 0;
          datos.forEach((_, i) => { if (Math.abs(x(i) - px) < Math.abs(x(best) - px)) best = i; });
          setActivo(best);
        }}>
        {ticks.map((t) => (
          <g key={t}>
            <line x1={pl} x2={W - pr} y1={y(t)} y2={y(t)} stroke={grid} strokeWidth={1} />
            <text x={pl - 10} y={y(t) + 5} textAnchor="end" fontSize={16} fill={texto}>{t}</text>
          </g>
        ))}
        <path d={area} fill={color} opacity={0.12} />
        <path d={linea} fill="none" stroke={color} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
        {datos.map((d, i) => (
          <text key={d.hora} x={x(i)} y={H - 8} textAnchor={datos.length > 1 && i === 0 ? 'start' : datos.length > 1 && i === datos.length - 1 ? 'end' : 'middle'} fontSize={16} fill={texto}>{hora(d.hora)}</text>
        ))}
        {sel && activo !== null && (
          <g>
            <line x1={x(activo)} x2={x(activo)} y1={pt} y2={y(0)} stroke={texto} strokeDasharray="3 3" />
            <circle cx={x(activo)} cy={y(sel.acumulado)} r={5} fill={color} stroke={oscuro ? '#191919' : '#fff'} strokeWidth={2} />
          </g>
        )}
        {!sel && (
          <circle cx={x(datos.length - 1)} cy={y(datos.at(-1)!.acumulado)} r={5} fill={color} stroke={oscuro ? '#191919' : '#fff'} strokeWidth={2} />
        )}
      </svg>
      {sel && activo !== null && (
        <div className="pointer-events-none absolute top-0 -translate-x-1/2 rounded-lg bg-[#191919] px-3 py-2 text-xs text-white shadow-lg"
          style={{ left: `${(x(activo) / W) * 100}%` }}>
          <p className="font-semibold">Desde las {hora(sel.hora)}</p>
          <p className="text-white/80">+{num(sel.votos)} votos · {num(sel.acumulado)} acumulados</p>
        </div>
      )}
    </div>
  );
}
