import Link from 'next/link';
import { notFound } from 'next/navigation';
import { api, getSession } from '@/lib/session';
import { fechaLarga } from '@/lib/format';
import EstadoBadge from '@/components/EstadoBadge';
import ListaSimbolo from '@/components/ListaSimbolo';
import type { Eleccion } from '@/types';

interface MiEstado { enPadron: boolean; haVotado: boolean; fechaVoto: string | null; puedeVotar: boolean }

export default async function EleccionPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await getSession();
  const { body } = await api<Eleccion>(`/elecciones/${id}`);
  if (!body?.success) notFound();
  const e = body.data;
  const mi = user?.role === 'ELECTOR' && e.estado === 'ABIERTA' ? (await api<MiEstado>(`/elecciones/${id}/mi-estado`)).body?.data : null;

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <Link href="/" className="text-sm text-slate-500 hover:text-tinta">← Elecciones</Link>
      <div className="mt-3 flex flex-wrap items-start justify-between gap-4">
        <div className="max-w-3xl">
          <EstadoBadge estado={e.estado} />
          <h1 className="mt-3 text-4xl font-bold tracking-tight text-tinta">{e.titulo}</h1>
          {e.descripcion && <p className="mt-2 text-slate-600">{e.descripcion}</p>}
          <p className="mt-2 text-sm text-slate-500">🗓️ {fechaLarga(e.fechaInicio)} — {fechaLarga(e.fechaFin)}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href={`/elecciones/${e.id}/resultados`} className="btn-claro">{e.estado === 'PUBLICADA' ? '🏆 Resultados' : '📊 En vivo'}</Link>
          {e.estado === 'ABIERTA' && !user && <Link href={`/elecciones/${e.id}/votar`} className="btn-primario">Ingresar para votar</Link>}
          {mi?.puedeVotar && <Link href={`/elecciones/${e.id}/votar`} className="btn-primario">🗳️ Votar ahora</Link>}
        </div>
      </div>

      {mi?.haVotado && (
        <p className="mt-5 rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-800 ring-1 ring-emerald-200">✅ Ya votaste en esta elección. ¡Gracias por participar!</p>
      )}
      {mi && !mi.enPadron && (
        <p className="mt-5 rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-800 ring-1 ring-amber-200">No estás en el padrón de esta elección.</p>
      )}

      <h2 className="mb-5 mt-10 text-2xl font-bold tracking-tight text-tinta">Listas que postulan</h2>
      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {e.listas.map((l) => (
          <article key={l.id} className="tarjeta tarjeta-hover relative overflow-hidden">
            <span className="pointer-events-none absolute -right-16 -top-16 h-40 w-40 rounded-full opacity-20 blur-3xl" style={{ background: l.color }} aria-hidden />
            <div className="relative p-6">
              <div className="flex items-center gap-3">
                <ListaSimbolo lista={l} />
                <div>
                  <p className="text-xs font-semibold text-slate-500">LISTA {l.numero}</p>
                  <h3 className="font-bold text-tinta">{l.nombre} <span className="text-slate-400">({l.siglas})</span></h3>
                </div>
              </div>
              {l.propuesta && <p className="mt-3 text-sm text-slate-600">💡 {l.propuesta}</p>}
              <ul className="mt-4 space-y-2 border-t border-slate-100 pt-3">
                {l.candidatos?.map((c) => (
                  <li key={c.nombre} className="flex items-center gap-3 text-sm">
                    <span className="grid h-9 w-9 place-items-center rounded-full text-xs font-bold text-white" style={{ background: l.color }}>
                      {c.nombre.split(' ').slice(0, 2).map((p) => p[0]).join('')}
                    </span>
                    <span><b className="text-slate-800">{c.nombre}</b><br /><span className="text-xs text-slate-500">{c.cargo}{c.carrera ? ` · ${c.carrera}` : ''}</span></span>
                  </li>
                ))}
              </ul>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
