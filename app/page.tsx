import Link from 'next/link';
import { api, getSession } from '@/lib/session';
import { fechaHora, num, pct } from '@/lib/format';
import EstadoBadge from '@/components/EstadoBadge';
import ListaSimbolo from '@/components/ListaSimbolo';
import type { Eleccion } from '@/types';

export default async function Home({ searchParams }: { searchParams: Promise<{ acceso?: string }> }) {
  const { acceso } = await searchParams;
  const [{ body }, user] = await Promise.all([api<Eleccion[]>('/elecciones'), getSession()]);
  const elecciones = body?.data || [];
  const abierta = elecciones.find((e) => e.estado === 'ABIERTA');

  return (
    <div>
      <section className="fondo-urna bg-tinta text-white">
        <div className="mx-auto max-w-6xl px-4 py-14">
          <p className="text-sm font-semibold uppercase tracking-widest text-white/60">Centro de Estudiantes TECSUP</p>
          <h1 className="mt-3 max-w-3xl text-4xl font-extrabold leading-tight sm:text-5xl">
            Elecciones estudiantiles <span className="text-[#5aa2f0]">seguras, secretas y en vivo</span>
          </h1>
          <p className="mt-4 max-w-2xl text-lg text-white/75">
            Vota desde cualquier dispositivo. El sistema registra <b>que</b> votaste, nunca <b>por quién</b>,
            y los resultados se cuentan recién al cerrar la urna.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            {abierta && (
              <Link href={user?.role === 'ELECTOR' || !user ? `/elecciones/${abierta.id}/votar` : `/elecciones/${abierta.id}`} className="btn-primario px-6 py-3 text-base">
                🗳️ Votar ahora
              </Link>
            )}
            {abierta && <Link href={`/elecciones/${abierta.id}/resultados`} className="btn bg-white/10 px-6 py-3 text-base text-white hover:bg-white/20">📊 Participación en vivo</Link>}
            <Link href="/verificar" className="btn bg-white/10 px-6 py-3 text-base text-white hover:bg-white/20">🧾 Verificar mi voto</Link>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-4 py-10">
        {acceso === 'denegado' && (
          <p className="mb-6 rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-800 ring-1 ring-amber-200">No tienes permisos para entrar a esa sección.</p>
        )}
        <h2 className="mb-5 text-2xl font-extrabold text-tinta">Elecciones</h2>
        {!body && <p className="tarjeta p-6 text-slate-600">No se pudo conectar con el servidor de votación. Si está en Render, puede estar “despertando”: recarga en unos segundos.</p>}
        <div className="grid gap-5 md:grid-cols-2">
          {elecciones.map((e) => {
            const part = e.padronTotal ? Math.round(((e.votaron || 0) / e.padronTotal) * 10000) / 100 : 0;
            return (
              <article key={e.id} className="tarjeta flex flex-col p-6">
                <div className="mb-3 flex items-center justify-between gap-2">
                  <EstadoBadge estado={e.estado} />
                  <span className="text-xs text-slate-500">{fechaHora(e.fechaInicio)} → {fechaHora(e.fechaFin)}</span>
                </div>
                <h3 className="text-lg font-bold text-tinta">{e.titulo}</h3>
                <div className="mt-3 flex flex-wrap gap-2">
                  {e.listas.map((l) => (
                    <span key={l.id} className="inline-flex items-center gap-2 rounded-full bg-slate-50 py-1 pl-1 pr-3 text-xs font-semibold text-slate-700 ring-1 ring-slate-200">
                      <ListaSimbolo lista={l} size="sm" /> {l.siglas}
                    </span>
                  ))}
                </div>
                {e.estado !== 'BORRADOR' && (
                  <div className="mt-4">
                    <div className="mb-1 flex justify-between text-xs text-slate-600">
                      <span>Participación</span>
                      <span className="tabular-nums"><b>{pct(part)}</b> · {num(e.votaron || 0)}/{num(e.padronTotal || 0)}</span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-marca" style={{ width: `${part}%` }} /></div>
                  </div>
                )}
                <div className="mt-5 flex flex-wrap gap-2 pt-1">
                  <Link href={`/elecciones/${e.id}`} className="btn-claro">Ver listas</Link>
                  <Link href={`/elecciones/${e.id}/resultados`} className="btn-claro">{e.estado === 'PUBLICADA' ? '🏆 Resultados' : '📊 En vivo'}</Link>
                  {e.estado === 'ABIERTA' && (!user || user.role === 'ELECTOR') && (
                    <Link href={`/elecciones/${e.id}/votar`} className="btn-primario">Votar</Link>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </div>
  );
}
