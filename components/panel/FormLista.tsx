'use client';

import { useState } from 'react';
import { apiClient } from '@/lib/client';
import { PALETA } from '@/lib/format';

const SIMBOLOS = ['⭐', '🚀', '🤝', '⚡', '🌱', '🦉', '💡', '🔥', '🎯', '🧩', '💻', '📣'];

export default function FormLista({ eleccionId, usados, onCreada }: { eleccionId: number; usados: string[]; onCreada: (m: { ok: boolean; texto: string }) => void }) {
  // Color: el siguiente de la paleta validada que no esté en uso (orden fijo)
  const siguiente = PALETA.find((c) => !usados.includes(c)) || PALETA[0];
  const [f, setF] = useState({ nombre: '', siglas: '', simbolo: '⭐', color: siguiente, propuesta: '' });
  const [cands, setCands] = useState([{ nombre: '', cargo: 'Presidente(a)' }, { nombre: '', cargo: 'Vicepresidente(a)' }]);
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState('');

  async function guardar(ev: React.FormEvent) {
    ev.preventDefault();
    setEnviando(true);
    setError('');
    const r = await apiClient(`/elecciones/${eleccionId}/listas`, {
      method: 'POST',
      body: JSON.stringify({ ...f, candidatos: cands.filter((c) => c.nombre.trim()) }),
    });
    setEnviando(false);
    if (!r.success) return setError(r.message);
    onCreada({ ok: true, texto: r.message });
    setF({ nombre: '', siglas: '', simbolo: '⭐', color: PALETA.find((c) => !usados.includes(c) && c !== f.color) || PALETA[0], propuesta: '' });
    setCands([{ nombre: '', cargo: 'Presidente(a)' }, { nombre: '', cargo: 'Vicepresidente(a)' }]);
  }

  return (
    <form onSubmit={guardar} className="tarjeta space-y-4 p-6">
      <h3 className="text-lg font-bold text-tinta">➕ Nueva lista</h3>
      <div className="grid gap-4 sm:grid-cols-[1fr_120px]">
        <div><label className="etiqueta">Nombre</label><input className="input" value={f.nombre} onChange={(e) => setF({ ...f, nombre: e.target.value })} required /></div>
        <div><label className="etiqueta">Siglas</label><input className="input uppercase" maxLength={10} value={f.siglas} onChange={(e) => setF({ ...f, siglas: e.target.value })} required /></div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="etiqueta">Símbolo</label>
          <div className="flex flex-wrap gap-1">
            {SIMBOLOS.map((s) => (
              <button type="button" key={s} onClick={() => setF({ ...f, simbolo: s })} className={`h-10 w-10 rounded-lg text-xl ring-1 ${f.simbolo === s ? 'bg-slate-100 ring-2 ring-tinta' : 'ring-slate-200'}`}>{s}</button>
            ))}
          </div>
        </div>
        <div>
          <label className="etiqueta">Color (paleta accesible)</label>
          <div className="flex flex-wrap gap-1.5">
            {PALETA.map((c) => (
              <button type="button" key={c} onClick={() => setF({ ...f, color: c })} aria-label={c}
                className={`h-9 w-9 rounded-lg ${f.color === c ? 'ring-2 ring-tinta ring-offset-2' : ''} ${usados.includes(c) ? 'opacity-30' : ''}`} style={{ background: c }} />
            ))}
          </div>
        </div>
      </div>
      <div><label className="etiqueta">Propuesta principal</label><textarea className="input" rows={2} value={f.propuesta} onChange={(e) => setF({ ...f, propuesta: e.target.value })} /></div>
      <div>
        <label className="etiqueta">Candidatos</label>
        <div className="space-y-2">
          {cands.map((c, i) => (
            <div key={i} className="grid grid-cols-[1fr_180px_auto] gap-2">
              <input className="input" placeholder="Nombre completo" value={c.nombre} onChange={(e) => setCands(cands.map((x, j) => (j === i ? { ...x, nombre: e.target.value } : x)))} />
              <input className="input" placeholder="Cargo" value={c.cargo} onChange={(e) => setCands(cands.map((x, j) => (j === i ? { ...x, cargo: e.target.value } : x)))} />
              <button type="button" className="btn-claro px-3" onClick={() => setCands(cands.filter((_, j) => j !== i))} aria-label="Quitar">✕</button>
            </div>
          ))}
        </div>
        <button type="button" className="mt-2 text-sm font-semibold text-marca hover:underline" onClick={() => setCands([...cands, { nombre: '', cargo: '' }])}>+ Agregar candidato</button>
      </div>
      {error && <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700 ring-1 ring-red-200">{error}</p>}
      <button className="btn-primario" disabled={enviando}>{enviando ? 'Guardando…' : 'Guardar lista'}</button>
    </form>
  );
}
