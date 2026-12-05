import Link from 'next/link';
import { api, getSession } from '@/lib/session';
import { fechaHora, num, pct } from '@/lib/format';
import EstadoBadge from '@/components/EstadoBadge';
import ListaSimbolo from '@/components/ListaSimbolo';
import AnilloParticipacion from '@/components/AnilloParticipacion';
import CuentaRegresiva from '@/components/CuentaRegresiva';
import type { Eleccion } from '@/types';

const participacion = (e: Eleccion) => (e.padronTotal ? Math.round(((e.votaron || 0) / e.padronTotal) * 10000) / 100 : 0);

const GARANTIAS = [
  { icono: '🔒', titulo: 'Voto secreto', texto: 'La urna no guarda quién votó. El padrón no guarda por quién.' },
  { icono: '☝️', titulo: 'Un voto por persona', texto: 'Transacción con bloqueo: el doble voto es imposible.' },
  { icono: '🧾', titulo: 'Constancia verificable', texto: 'Un código para comprobar que tu voto fue contado.' },
  { icono: '🛡️', titulo: 'Personeros y acta', texto: 'Urna sellada, escrutinio al cierre y acta firmada.' },
];

export default async function Home({ searchParams }: { searchParams: Promise<{ acceso?: string }> }) {
  const { acceso } = await searchParams;
  const [{ body }, user] = await Promise.all([api<Eleccion[]>('/elecciones'), getSession()]);
  const elecciones = body?.success ? body.data : [];
  const abierta = elecciones.find((e) => e.estado === 'ABIERTA');
  const puedeVotar = !user || user.role === 'ELECTOR';

  return (
    <div>
      {/* HERO oscuro: se extiende por debajo de la barra flotante */}
      <section className="fondo-aurora relative -mt-[76px] overflow-hidden pt-[76px] text-white">
        <div className="fondo-urna absolute inset-0" aria-hidden />
        <div className="relative mx-auto grid max-w-6xl items-center gap-10 px-4 py-16 lg:grid-cols-[1.15fr_1fr] lg:py-20">
          <div className="entrar">
            <span className="chip bg-white/10 text-white/80 ring-1 ring-white/15">
              <span className="punto-vivo h-2 w-2 rounded-full bg-red-500" aria-hidden />
              {abierta ? 'Votación en curso' : 'Centro de Estudiantes TECSUP'}
            </span>
            <h1 className="mt-5 text-4xl font-bold leading-[1.05] tracking-tight sm:text-6xl">
              Tu voz elige.<br /><span className="texto-degradado">Tu voto es secreto.</span>
            </h1>
            <p className="mt-5 max-w-xl text-lg text-white/65">
              Elecciones del Centro de Estudiantes TECSUP desde cualquier dispositivo. El sistema sabe <b className="text-white">que</b> votaste,
              nunca <b className="text-white">por quién</b>. Los votos se cuentan recién al cerrar la urna.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              {abierta && puedeVotar && <Link href={`/elecciones/${abierta.id}/votar`} className="btn-primario px-7 py-3.5 text-base">Votar ahora →</Link>}
              {abierta && <Link href={`/elecciones/${abierta.id}/resultados`} className="btn-vidrio px-6 py-3.5 text-base">Ver en vivo</Link>}
              <Link href="/verificar" className="btn-vidrio px-6 py-3.5 text-base">Verificar mi voto</Link>
            </div>
          </div>

          {abierta && (
            <div className="entrar vidrio flotar rounded-[28px] p-6 shadow-2xl" style={{ animationDelay: '120ms' }}>
              <div className="flex items-center justify-between">
                <EstadoBadge estado="ABIERTA" oscuro />
                <span className="text-xs text-white/50">Cierra {fechaHora(abierta.fechaFin)}</span>
              </div>
              <p className="mt-3 text-lg font-semibold leading-snug">{abierta.titulo}</p>
              <div className="mt-5 flex items-center gap-6">
                <AnilloParticipacion porcentaje={participacion(abierta)} size={132} grosor={11} oscuro>
                  <div>
                    <p className="text-3xl font-bold tabular-nums">{pct(participacion(abierta))}</p>
                    <p className="text-[11px] uppercase tracking-wider text-white/50">participación</p>
                  </div>
                </AnilloParticipacion>
                <div className="space-y-1 text-sm text-white/70">
                  <p><b className="text-2xl font-bold tabular-nums text-white">{num(abierta.votaron || 0)}</b> votaron</p>
                  <p>de {num(abierta.padronTotal || 0)} en el padrón</p>
                  <div className="flex -space-x-2 pt-2">
                    {abierta.listas.map((l) => <ListaSimbolo key={l.id} lista={l} size="sm" />)}
                  </div>
                </div>
              </div>
              <p className="mb-2 mt-6 text-xs font-semibold uppercase tracking-wider text-white/50">La votación cierra en</p>
              <CuentaRegresiva hasta={abierta.fechaFin} oscuro />
            </div>
          )}
        </div>
      </section>

      {/* Garantías */}
      <section className="mx-auto -mt-8 max-w-6xl px-4">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {GARANTIAS.map((g, i) => (
            <div key={g.titulo} className="entrar tarjeta tarjeta-hover p-5" style={{ animationDelay: `${200 + i * 80}ms` }}>
              <span className="grid h-10 w-10 place-items-center rounded-2xl bg-slate-100 text-xl" aria-hidden>{g.icono}</span>
              <p className="mt-3 font-semibold text-tinta">{g.titulo}</p>
              <p className="mt-1 text-sm text-slate-500">{g.texto}</p>
            </div>
          ))}
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-4 py-12">
        {acceso === 'denegado' && (
          <p className="mb-6 rounded-2xl bg-amber-50 px-4 py-3 text-sm text-amber-800 ring-1 ring-amber-200">No tienes permisos para entrar a esa sección.</p>
        )}
        <div className="mb-6 flex items-end justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wider text-marca">Procesos electorales</p>
            <h2 className="text-3xl font-bold tracking-tight text-tinta">Elecciones</h2>
          </div>
        </div>
        {!body?.success && (
          <p className="tarjeta p-6 text-slate-600">No se pudo conectar con el servidor de votación. Si está en Render, puede estar “despertando”: recarga en unos segundos.</p>
        )}
        <div className="grid gap-5 md:grid-cols-2">
          {elecciones.map((e) => {
            const part = participacion(e);
            return (
              <article key={e.id} className="tarjeta tarjeta-hover group flex flex-col overflow-hidden">
                <div className="flex h-1.5">{e.listas.map((l) => <span key={l.id} className="flex-1" style={{ background: l.color }} />)}</div>
                <div className="flex flex-1 flex-col p-6">
                  <div className="mb-3 flex items-center justify-between gap-2">
                    <EstadoBadge estado={e.estado} />
                    <span className="text-xs text-slate-500">{fechaHora(e.fechaInicio)} → {fechaHora(e.fechaFin)}</span>
                  </div>
                  <h3 className="text-xl font-semibold tracking-tight text-tinta">{e.titulo}</h3>
                  <div className="mt-4 flex items-center gap-5">
                    {e.estado !== 'BORRADOR' && (
                      <AnilloParticipacion porcentaje={part} size={76} grosor={8}>
                        <p className="text-sm font-bold tabular-nums text-tinta">{Math.round(part)}%</p>
                      </AnilloParticipacion>
                    )}
                    <div className="flex flex-wrap gap-2">
                      {e.listas.map((l) => (
                        <span key={l.id} className="inline-flex items-center gap-2 rounded-full bg-slate-50 py-1 pl-1 pr-3 text-xs font-semibold text-slate-700 ring-1 ring-slate-900/[0.06]">
                          <ListaSimbolo lista={l} size="sm" /> {l.siglas}
                        </span>
                      ))}
                    </div>
                  </div>
                  <p className="mt-3 text-sm text-slate-500"><b className="tabular-nums text-slate-700">{num(e.votaron || 0)}</b> de {num(e.padronTotal || 0)} estudiantes votaron</p>
                  <div className="mt-auto flex flex-wrap gap-2 pt-5">
                    <Link href={`/elecciones/${e.id}`} className="btn-claro">Ver listas</Link>
                    <Link href={`/elecciones/${e.id}/resultados`} className="btn-claro">{e.estado === 'PUBLICADA' ? '🏆 Resultados' : '📊 En vivo'}</Link>
                    {e.estado === 'ABIERTA' && puedeVotar && <Link href={`/elecciones/${e.id}/votar`} className="btn-primario">Votar →</Link>}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </div>
  );
}
