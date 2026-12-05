'use client';

import { useCallback, useEffect, useState } from 'react';
import { apiClient } from '@/lib/client';
import { fechaHora, num } from '@/lib/format';
import type { Estado } from '@/types';

interface Elector { userId: number; nombre: string; dni: string; carrera: string | null; haVotado: boolean; fechaVoto: string | null }
interface PadronData { total: number; votaron: number; pendientes: number; electores: Elector[] }

export default function Padron({ eleccionId, estado, admin }: { eleccionId: number; estado: Estado; admin: boolean }) {
  const [d, setD] = useState<PadronData | null>(null);
  const [q, setQ] = useState('');
  const [dni, setDni] = useState('');
  const [msg, setMsg] = useState('');
  const editable = admin && (estado === 'BORRADOR' || estado === 'ABIERTA');

  const cargar = useCallback(async () => {
    const r = await apiClient<PadronData>(`/elecciones/${eleccionId}/padron`);
    if (r.success) setD(r.data);
  }, [eleccionId]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    cargar();
  }, [cargar]);

  async function accion(path: string, method: string, body?: object) {
    const r = await apiClient(path, { method, body: body ? JSON.stringify(body) : undefined });
    setMsg(r.message);
    cargar();
  }

  const filtrados = (d?.electores || []).filter((e) => `${e.nombre} ${e.dni} ${e.carrera}`.toLowerCase().includes(q.toLowerCase()));

  return (
    <div className="space-y-4">
      <p className="rounded-xl bg-blue-50 px-4 py-3 text-sm text-blue-900 ring-1 ring-blue-200">
        🔒 El padrón dice <b>quién votó</b>, nunca <b>por quién</b>. {admin ? '' : 'Como personero ves el DNI parcialmente oculto.'}
      </p>
      {d && (
        <div className="grid grid-cols-3 gap-3 text-center">
          <div className="tarjeta p-3"><p className="text-xs text-slate-500">En padrón</p><p className="text-2xl font-extrabold tabular-nums">{num(d.total)}</p></div>
          <div className="tarjeta p-3"><p className="text-xs text-slate-500">Votaron</p><p className="text-2xl font-extrabold tabular-nums">{num(d.votaron)}</p></div>
          <div className="tarjeta p-3"><p className="text-xs text-slate-500">Pendientes</p><p className="text-2xl font-extrabold tabular-nums">{num(d.pendientes)}</p></div>
        </div>
      )}
      <div className="flex flex-wrap gap-2">
        <input className="input max-w-xs" placeholder="Buscar por nombre, DNI o carrera" value={q} onChange={(e) => setQ(e.target.value)} />
        {editable && (
          <>
            <input className="input max-w-40" placeholder="DNI a agregar" value={dni} maxLength={8} onChange={(e) => setDni(e.target.value)} />
            <button className="btn-claro" onClick={() => { accion(`/elecciones/${eleccionId}/padron`, 'POST', { dni }); setDni(''); }} disabled={dni.length !== 8}>Agregar</button>
            <button className="btn-claro" onClick={() => accion(`/elecciones/${eleccionId}/padron/generar`, 'POST')}>Incluir a todos los electores</button>
          </>
        )}
      </div>
      {msg && <p className="text-sm text-slate-600">{msg}</p>}
      <div className="tarjeta overflow-x-auto">
        <table className="w-full min-w-[560px] text-sm">
          <thead>
            <tr className="border-b border-slate-200 text-left text-slate-500">
              <th className="px-4 py-2 font-medium">Estudiante</th><th className="px-4 py-2 font-medium">DNI</th>
              <th className="px-4 py-2 font-medium">Carrera</th><th className="px-4 py-2 font-medium">Estado</th>
              {editable && <th />}
            </tr>
          </thead>
          <tbody>
            {filtrados.map((e) => (
              <tr key={e.userId} className="border-b border-slate-100 last:border-0">
                <td className="px-4 py-2 font-medium text-slate-800">{e.nombre}</td>
                <td className="px-4 py-2 font-mono text-slate-600">{e.dni}</td>
                <td className="px-4 py-2 text-slate-600">{e.carrera}</td>
                <td className="px-4 py-2">{e.haVotado ? <span className="text-emerald-700">✅ Votó · {fechaHora(e.fechaVoto!)}</span> : <span className="text-slate-500">⏳ Pendiente</span>}</td>
                {editable && (
                  <td className="px-4 py-2 text-right">
                    {!e.haVotado && <button className="text-xs font-semibold text-red-600 hover:underline" onClick={() => accion(`/elecciones/${eleccionId}/padron/${e.userId}`, 'DELETE')}>Quitar</button>}
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
        {!d && <p className="p-6 text-sm text-slate-500">Cargando…</p>}
      </div>
    </div>
  );
}
