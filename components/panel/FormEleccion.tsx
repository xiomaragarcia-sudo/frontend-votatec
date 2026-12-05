'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { apiClient } from '@/lib/client';

// datetime-local trabaja en hora local del navegador
const local = (d: Date) => new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);

export default function FormEleccion() {
  const router = useRouter();
  const hoy = new Date();
  const [f, setF] = useState({
    titulo: '', descripcion: '',
    fechaInicio: local(new Date(hoy.getTime() + 3600e3)),
    fechaFin: local(new Date(hoy.getTime() + 2 * 864e5)),
  });
  const [error, setError] = useState('');
  const [enviando, setEnviando] = useState(false);

  async function crear(ev: React.FormEvent) {
    ev.preventDefault();
    setEnviando(true);
    const r = await apiClient<{ id: number }>('/elecciones', {
      method: 'POST',
      body: JSON.stringify({ ...f, fechaInicio: new Date(f.fechaInicio).toISOString(), fechaFin: new Date(f.fechaFin).toISOString() }),
    });
    setEnviando(false);
    if (!r.success) return setError(r.message);
    router.push(`/panel/elecciones/${r.data.id}`);
  }

  return (
    <form onSubmit={crear} className="tarjeta max-w-2xl space-y-4 p-6">
      <div><label className="etiqueta">Título</label><input className="input" required value={f.titulo} onChange={(e) => setF({ ...f, titulo: e.target.value })} placeholder="Elecciones Centro de Estudiantes TECSUP 2028" /></div>
      <div><label className="etiqueta">Descripción</label><textarea className="input" rows={3} value={f.descripcion} onChange={(e) => setF({ ...f, descripcion: e.target.value })} /></div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div><label className="etiqueta">Inicio</label><input type="datetime-local" className="input" required value={f.fechaInicio} onChange={(e) => setF({ ...f, fechaInicio: e.target.value })} /></div>
        <div><label className="etiqueta">Fin</label><input type="datetime-local" className="input" required value={f.fechaFin} onChange={(e) => setF({ ...f, fechaFin: e.target.value })} /></div>
      </div>
      <p className="text-sm text-slate-500">Se crea en <b>BORRADOR</b>. Luego agregas las listas (mínimo 2) y la abres.</p>
      {error && <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700 ring-1 ring-red-200">{error}</p>}
      <button className="btn-primario" disabled={enviando}>{enviando ? 'Creando…' : 'Crear elección'}</button>
    </form>
  );
}
