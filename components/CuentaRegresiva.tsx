'use client';

import { useEffect, useState } from 'react';

// Tiempo restante para el cierre de la votación
export default function CuentaRegresiva({ hasta, oscuro = false }: { hasta: string; oscuro?: boolean }) {
  const [ahora, setAhora] = useState<number | null>(null);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setAhora(Date.now());
    const id = setInterval(() => setAhora(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);
  if (ahora === null) return null;
  const ms = Math.max(0, new Date(hasta).getTime() - ahora);
  const partes = [
    { v: Math.floor(ms / 864e5), l: 'días' },
    { v: Math.floor((ms % 864e5) / 36e5), l: 'horas' },
    { v: Math.floor((ms % 36e5) / 6e4), l: 'min' },
    { v: Math.floor((ms % 6e4) / 1e3), l: 'seg' },
  ];
  return (
    <div className="flex gap-2" aria-label="Tiempo restante para el cierre">
      {partes.map((p) => (
        <div key={p.l} className={`min-w-14 rounded-2xl px-2 py-2 text-center ${oscuro ? 'bg-white/[0.07] ring-1 ring-white/10' : 'bg-slate-100'}`}>
          <p className={`font-mono text-xl font-semibold tabular-nums ${oscuro ? 'text-white' : 'text-tinta'}`}>{String(p.v).padStart(2, '0')}</p>
          <p className={`text-[10px] uppercase tracking-wider ${oscuro ? 'text-white/50' : 'text-slate-500'}`}>{p.l}</p>
        </div>
      ))}
    </div>
  );
}
