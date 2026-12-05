import Link from 'next/link';
import { api, getSession } from '@/lib/session';
import { fechaHora, num } from '@/lib/format';
import EstadoBadge from '@/components/EstadoBadge';
import ListaSimbolo from '@/components/ListaSimbolo';
import type { Eleccion } from '@/types';

interface Dashboard {
  elecciones: Record<string, number>;
  usuarios: Record<string, number>;
  totalVotos: number;
  actividadReciente: { accion: string; detalle: string; usuario: string; createdAt: string }[];
}
interface Me { lista: { id: number; siglas: string; nombre: string; eleccionId: number } | null }

export default async function PanelPage() {
  const user = (await getSession())!;
  const [{ body: d }, { body: el }, { body: me }] = await Promise.all([
    api<Dashboard>('/dashboard'),
    api<Eleccion[]>('/elecciones'),
    api<Me>('/auth/me'),
  ]);
  const admin = user.role === 'ADMIN';
  const miLista = me?.data.lista;
  const elecciones = (el?.data || []).filter((e) => admin || e.id === miLista?.eleccionId);

  const tiles = [
    { label: 'Votaciones abiertas', valor: d?.data.elecciones.ABIERTA || 0, icono: '🟢' },
    { label: 'Electores registrados', valor: d?.data.usuarios.ELECTOR || 0, icono: '🎓' },
    { label: 'Personeros', valor: d?.data.usuarios.PERSONERO || 0, icono: '👤' },
    { label: 'Votos en todas las urnas', valor: d?.data.totalVotos || 0, icono: '🗳️' },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-tinta">Hola, {user.nombre}</h1>
        {!admin && miLista && (
          <p className="mt-1 text-slate-600">Eres personero de la lista <b>{miLista.nombre} ({miLista.siglas})</b>. Tu labor: vigilar que el proceso sea limpio y firmar el acta de escrutinio.</p>
        )}
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {tiles.map((t) => (
          <div key={t.label} className="tarjeta p-5">
            <p className="text-sm text-slate-500"><span aria-hidden>{t.icono}</span> {t.label}</p>
            <p className="mt-1 text-3xl font-bold tabular-nums tracking-tight text-tinta">{num(t.valor)}</p>
          </div>
        ))}
      </div>

      <section>
        <h2 className="mb-3 text-lg font-bold text-tinta">{admin ? 'Elecciones' : 'Elección que supervisas'}</h2>
        <div className="tarjeta divide-y divide-slate-100">
          {elecciones.map((e) => (
            <Link key={e.id} href={`/panel/elecciones/${e.id}`} className="flex flex-wrap items-center gap-4 p-4 hover:bg-slate-50">
              <div className="min-w-0 flex-1">
                <p className="font-semibold text-tinta">{e.titulo}</p>
                <p className="text-xs text-slate-500">{fechaHora(e.fechaInicio)} → {fechaHora(e.fechaFin)} · Padrón {num(e.padronTotal || 0)} · Votaron {num(e.votaron || 0)}</p>
              </div>
              <div className="flex -space-x-1">{e.listas.map((l) => <ListaSimbolo key={l.id} lista={l} size="sm" />)}</div>
              <EstadoBadge estado={e.estado} />
              <span className="text-slate-400">→</span>
            </Link>
          ))}
          {elecciones.length === 0 && <p className="p-6 text-slate-500">No hay elecciones para mostrar.</p>}
        </div>
      </section>

      {admin && d && d.data.actividadReciente.length > 0 && (
        <section>
          <h2 className="mb-3 text-lg font-bold text-tinta">Actividad reciente</h2>
          <ul className="tarjeta divide-y divide-slate-100 text-sm">
            {d.data.actividadReciente.map((a, i) => (
              <li key={i} className="flex flex-wrap justify-between gap-2 px-4 py-2.5">
                <span><b className="text-slate-800">{a.accion}</b> <span className="text-slate-600">{a.detalle}</span></span>
                <span className="text-xs text-slate-500">{a.usuario} · {fechaHora(a.createdAt)}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
