'use client';

import { useCallback, useEffect, useState } from 'react';
import { apiClient } from '@/lib/client';
import type { Eleccion, Role } from '@/types';

interface Usuario { id: number; nombre: string; dni: string; email: string; carrera: string | null; role: Role; lista: { id: number; siglas: string } | null }

export default function Usuarios({ yoId }: { yoId: number }) {
  const [users, setUsers] = useState<Usuario[]>([]);
  const [listas, setListas] = useState<{ id: number; label: string }[]>([]);
  const [q, setQ] = useState('');
  const [rol, setRol] = useState('');
  const [msg, setMsg] = useState<{ ok: boolean; texto: string } | null>(null);

  const cargar = useCallback(async () => {
    const r = await apiClient<Usuario[]>(`/usuarios?${new URLSearchParams({ ...(q && { q }), ...(rol && { rol }) })}`);
    if (r.success) setUsers(r.data);
  }, [q, rol]);

  useEffect(() => {
    const t = setTimeout(cargar, 250);
    return () => clearTimeout(t);
  }, [cargar]);

  useEffect(() => {
    apiClient<Eleccion[]>('/elecciones').then((r) => {
      if (r.success) setListas(r.data.filter((e) => e.estado !== 'PUBLICADA').flatMap((e) => e.listas.map((l) => ({ id: l.id, label: `${l.siglas} — ${e.titulo}` }))));
    });
  }, []);

  async function cambiar(u: Usuario, role: Role, listaId?: number) {
    const r = await apiClient(`/usuarios/${u.id}/rol`, { method: 'PATCH', body: JSON.stringify({ role, listaId }) });
    setMsg({ ok: r.success, texto: r.success ? `${u.nombre}: ${r.message}` : r.message });
    cargar();
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        <input className="input max-w-xs" placeholder="Buscar nombre, email o DNI" value={q} onChange={(e) => setQ(e.target.value)} />
        <select className="input max-w-48" value={rol} onChange={(e) => setRol(e.target.value)}>
          <option value="">Todos los roles</option><option>ADMIN</option><option>ELECTOR</option><option>PERSONERO</option>
        </select>
      </div>
      {msg && <p className={`rounded-xl px-4 py-3 text-sm ring-1 ${msg.ok ? 'bg-emerald-50 text-emerald-800 ring-emerald-200' : 'bg-red-50 text-red-700 ring-red-200'}`}>{msg.texto}</p>}
      <div className="tarjeta overflow-x-auto">
        <table className="w-full min-w-[720px] text-sm">
          <thead>
            <tr className="border-b border-slate-200 text-left text-slate-500">
              <th className="px-4 py-2 font-medium">Usuario</th><th className="px-4 py-2 font-medium">DNI</th>
              <th className="px-4 py-2 font-medium">Rol</th><th className="px-4 py-2 font-medium">Lista (personero)</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id} className="border-b border-slate-100 last:border-0">
                <td className="px-4 py-2"><p className="font-medium text-slate-800">{u.nombre}</p><p className="text-xs text-slate-500">{u.email}{u.carrera ? ` · ${u.carrera}` : ''}</p></td>
                <td className="px-4 py-2 font-mono text-slate-600">{u.dni}</td>
                <td className="px-4 py-2">
                  <select className="input py-1.5" value={u.role} disabled={u.id === yoId}
                    onChange={(e) => {
                      const r = e.target.value as Role;
                      if (r === 'PERSONERO') {
                        if (!listas.length) return setMsg({ ok: false, texto: 'No hay listas vigentes para asignar' });
                        cambiar(u, r, listas[0].id);
                      } else cambiar(u, r);
                    }}>
                    <option>ELECTOR</option><option>PERSONERO</option><option>ADMIN</option>
                  </select>
                </td>
                <td className="px-4 py-2">
                  {u.role === 'PERSONERO' ? (
                    <select className="input py-1.5" value={u.lista?.id || ''} onChange={(e) => cambiar(u, 'PERSONERO', Number(e.target.value))}>
                      {!listas.some((l) => l.id === u.lista?.id) && u.lista && <option value={u.lista.id}>{u.lista.siglas}</option>}
                      {listas.map((l) => <option key={l.id} value={l.id}>{l.label}</option>)}
                    </select>
                  ) : <span className="text-slate-400">—</span>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
