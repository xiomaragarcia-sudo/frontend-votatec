'use client';

export interface TipData { x: number; y: number; titulo: string; lineas: string[] }

// Tooltip flotante compartido por los gráficos
export default function Tooltip({ tip }: { tip: TipData | null }) {
  if (!tip) return null;
  return (
    <div
      role="tooltip"
      className="pointer-events-none fixed z-50 -translate-x-1/2 -translate-y-full rounded-lg bg-[#191919] px-3 py-2 text-xs text-white shadow-lg"
      style={{ left: tip.x, top: tip.y - 10 }}
    >
      <p className="font-semibold">{tip.titulo}</p>
      {tip.lineas.map((l) => <p key={l} className="text-white/80">{l}</p>)}
    </div>
  );
}
