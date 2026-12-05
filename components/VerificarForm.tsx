'use client';

import { useState } from 'react';
import { apiClient } from '@/lib/client';

export default function VerificarForm({ inicial }: { inicial?: string }) {
  const [codigo, setCodigo] = useState(inicial || '');
  const [res, setRes] = useState<{ ok: boolean; texto: string; detalle?: string } | null>(null);
  const [cargando, setCargando] = useState(false);

  async function verificar(e: React.FormEvent) {
    e.preventDefault();
    setCargando(true);
    const r = await apiClient<{ eleccion: string }>(`/votos/verificar/${encodeURIComponent(codigo.trim().toUpperCase())}`);
    setCargando(false);
    setRes(r.success ? { ok: true, texto: r.message, detalle: r.data.eleccion } : { ok: false, texto: r.message });
  }

  return (
    <form onSubmit={verificar} className="space-y-4">
      <input value={codigo} onChange={(e) => setCodigo(e.target.value)} className="input text-center font-mono text-lg uppercase tracking-wider" placeholder="VT-XXXX-XXXX-XXXX" />
      <button disabled={cargando || codigo.trim().length < 5} className="btn-primario w-full">{cargando ? 'Verificando…' : 'Verificar'}</button>
      {res && (
        <div className={`entrar rounded-xl px-4 py-3 text-sm ring-1 ${res.ok ? 'bg-emerald-50 text-emerald-800 ring-emerald-200' : 'bg-red-50 text-red-700 ring-red-200'}`}>
          <p className="font-semibold">{res.ok ? '✅ ' : '❌ '}{res.texto}</p>
          {res.detalle && <p className="mt-1">{res.detalle} · por seguridad no se muestra por quién votaste.</p>}
        </div>
      )}
    </form>
  );
}
