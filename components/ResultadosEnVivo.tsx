'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { apiClient } from '@/lib/client';
import { fechaHora, hora, num, pct } from '@/lib/format';
import EstadoBadge from './EstadoBadge';
import BarrasListas from './graficos/BarrasListas';
import BarraEmitidos from './graficos/BarraEmitidos';
import LineaParticipacion from './graficos/LineaParticipacion';
import ListaSimbolo from './ListaSimbolo';
import type { Resultados } from '@/types';

const INTERVALO = 4000; // consulta al backend cada 4 s (polling)

export default function ResultadosEnVivo({
  eleccionId, inicial, mensajeInicial, pantalla = false, qrSvg, votarUrl,
}: {
  eleccionId: number; inicial: Resultados; mensajeInicial: string; pantalla?: boolean; qrSvg?: string; votarUrl?: string;
}) {
  const [r, setR] = useState(inicial);
  const [mensaje, setMensaje] = useState(mensajeInicial);
  const [revelando, setRevelando] = useState<null | 'ESCRUTINIO' | 'OFICIAL'>(null);
  const [error, setError] = useState(false);
  const previo = useRef(inicial);

  useEffect(() => {
    let vivo = true;
    const tick = async () => {
      const res = await apiClient<Resultados>(`/elecciones/${eleccionId}/resultados`);
      if (!vivo) return;
      if (!res.success) { setError(true); return; }
      setError(false);
      // Momento de impacto: la urna pasa de sellada a contada
      if (!previo.current.conteoVisible && res.data.conteoVisible) {
        setRevelando(res.data.esOficial ? 'OFICIAL' : 'ESCRUTINIO');
        setTimeout(() => vivo && setRevelando(null), 2800);
      }
      previo.current = res.data;
      setR(res.data);
      setMensaje(res.message);
    };
    const id = setInterval(tick, INTERVALO);
    return () => { vivo = false; clearInterval(id); };
  }, [eleccionId]);

  const p = r.participacion;
  const abierta = r.eleccion.estado === 'ABIERTA';
  const ganador = r.ganador && r.listas?.find((l) => l.id === r.ganador!.id);

  return (
    <div className={pantalla ? 'min-h-[calc(100vh-64px)] bg-tinta fondo-urna pb-10' : ''}>
      <div className="mx-auto max-w-6xl px-4 py-8">
        {/* Encabezado */}
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="mb-2 flex flex-wrap items-center gap-2">
              <EstadoBadge estado={r.eleccion.estado} />
              {r.eleccion.estado !== 'PUBLICADA' && (
                <span className={`inline-flex items-center gap-1.5 text-xs font-semibold ${pantalla ? 'text-white/80' : 'text-slate-600'}`}>
                  <span className="en-vivo h-2 w-2 rounded-full bg-red-500" aria-hidden /> EN VIVO · {hora(r.actualizado)}
                </span>
              )}
              {error && <span className="text-xs font-semibold text-amber-500">Reconectando…</span>}
            </div>
            <h1 className={`text-2xl font-extrabold sm:text-3xl ${pantalla ? 'text-white' : 'text-tinta'}`}>{r.eleccion.titulo}</h1>
          </div>
          {!pantalla && (
            <Link href={`/elecciones/${eleccionId}/resultados?pantalla=1`} className="btn-claro">📽️ Modo pantalla</Link>
          )}
        </div>

        <div className={`grid gap-6 ${pantalla && abierta && qrSvg ? 'lg:grid-cols-[1fr_320px]' : ''}`}>
          <div className="space-y-6">
            {/* Participación: siempre visible */}
            <section className="tarjeta p-6">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <p className="text-sm font-semibold uppercase tracking-wide text-slate-500">Participación</p>
                  <p className="mt-1 text-6xl font-extrabold tabular-nums text-tinta">{pct(p.porcentaje)}</p>
                  <p className="mt-1 text-slate-600">
                    <b className="tabular-nums text-[#191919]">{num(p.votaron)}</b> de <b className="tabular-nums text-[#191919]">{num(p.padronTotal)}</b> estudiantes del padrón ya votaron
                  </p>
                </div>
                <p className="text-sm text-slate-500">Faltan <b className="tabular-nums text-slate-700">{num(p.pendientes)}</b></p>
              </div>
              <div className="mt-4 h-3 overflow-hidden rounded-full bg-slate-100" role="progressbar" aria-valuenow={p.porcentaje} aria-valuemin={0} aria-valuemax={100}>
                <div className="h-full rounded-full bg-marca transition-[width] duration-700" style={{ width: `${p.porcentaje}%` }} />
              </div>
              <div className="mt-6">
                <p className="mb-1 text-sm font-semibold text-slate-700">Votos acumulados por hora</p>
                <LineaParticipacion participacion={p} />
              </div>
            </section>

            {/* Urna sellada / escrutinio */}
            {!r.conteoVisible && (
              <section className="tarjeta overflow-hidden">
                <div className="fondo-urna bg-tinta px-6 py-10 text-center text-white">
                  <p className="text-6xl" aria-hidden>{abierta ? '🔒' : '🗳️'}</p>
                  <h2 className="mt-4 text-2xl font-extrabold">{abierta ? 'Urna sellada' : 'Escrutinio en revisión'}</h2>
                  <p className="mx-auto mt-2 max-w-xl text-white/75">{mensaje.replace(/^[^:]+:\s*/, '')}</p>
                  {abierta && (
                    <p className="mx-auto mt-4 max-w-xl text-sm text-white/55">
                      Nadie puede ver el conteo mientras se vota, ni siquiera el comité electoral. Los votos se cuentan al cerrar la elección.
                    </p>
                  )}
                </div>
              </section>
            )}

            {/* Resultados */}
            {r.conteoVisible && r.listas && r.totales && (
              <>
                {ganador && (
                  <section className="entrar tarjeta flex flex-wrap items-center gap-5 p-6" style={{ boxShadow: `inset 6px 0 0 ${ganador.color}` }}>
                    <ListaSimbolo lista={ganador} size="lg" />
                    <div className="flex-1">
                      <p className="text-sm font-semibold uppercase tracking-wide text-slate-500">
                        {r.esOficial ? '🏆 Lista ganadora · resultado oficial' : 'Resultado del escrutinio · pendiente de publicación'}
                      </p>
                      <p className="text-2xl font-extrabold text-tinta">{ganador.nombre} <span className="text-slate-400">({ganador.siglas})</span></p>
                      <p className="text-slate-600">
                        {num(ganador.votos)} votos · {pct(ganador.porcentajeValidos)} de los votos válidos
                        {ganador.candidatos?.[0] && <> · Presidencia: <b>{ganador.candidatos[0].nombre}</b></>}
                      </p>
                    </div>
                  </section>
                )}
                {r.empate && <p className="tarjeta p-4 font-semibold text-amber-800">⚖️ Hay un empate en el primer lugar.</p>}

                <section className="tarjeta p-6">
                  <h2 className="mb-4 text-lg font-bold text-tinta">Votos por lista <span className="text-sm font-normal text-slate-500">(% sobre votos válidos)</span></h2>
                  <BarrasListas listas={r.listas} ganadorId={r.ganador?.id} />
                </section>

                <div className="grid gap-6 md:grid-cols-2">
                  <section className="tarjeta p-6">
                    <h2 className="mb-1 text-lg font-bold text-tinta">Votos emitidos</h2>
                    <p className="mb-4 text-3xl font-extrabold tabular-nums text-[#191919]">{num(r.totales.emitidos)}</p>
                    <BarraEmitidos {...r.totales} />
                  </section>
                  {r.acta && (
                    <section className="tarjeta p-6">
                      <h2 className="mb-3 text-lg font-bold text-tinta">Acta de escrutinio</h2>
                      <ul className="space-y-2 text-sm text-slate-700">
                        <li>🕒 Escrutinio: <b>{fechaHora(r.acta.fechaEscrutinio)}</b></li>
                        <li>{r.acta.integridadOk ? '✅' : '⚠️'} Integridad: <b>{r.acta.integridadOk ? 'votos en urna = electores que votaron' : 'no coincide'}</b></li>
                        <li>✍️ Firmas de personeros: <b>{r.acta.firmas}</b>{r.acta.observaciones > 0 && <> · <span className="text-amber-700">{r.acta.observaciones} con observación</span></>}</li>
                      </ul>
                    </section>
                  )}
                </div>

                {r.porCarrera && r.porCarrera.length > 0 && (
                  <section className="tarjeta overflow-x-auto p-6">
                    <h2 className="mb-4 text-lg font-bold text-tinta">Resultados por carrera</h2>
                    <table className="w-full min-w-[560px] text-sm">
                      <thead>
                        <tr className="border-b border-slate-200 text-left text-slate-500">
                          <th className="py-2 font-medium">Carrera</th>
                          {r.listas.map((l) => <th key={l.id} className="py-2 text-right font-medium">{l.simbolo} {l.siglas}</th>)}
                          <th className="py-2 text-right font-medium">Blanco</th>
                          <th className="py-2 text-right font-medium">Nulo</th>
                          <th className="py-2 text-right font-medium">Total</th>
                        </tr>
                      </thead>
                      <tbody className="tabular-nums">
                        {r.porCarrera.map((c) => (
                          <tr key={c.carrera} className="border-b border-slate-100 last:border-0">
                            <td className="py-2 text-slate-700">{c.carrera}</td>
                            {r.listas!.map((l) => <td key={l.id} className="py-2 text-right">{c.listas[l.id] || 0}</td>)}
                            <td className="py-2 text-right">{c.blancos}</td>
                            <td className="py-2 text-right">{c.nulos}</td>
                            <td className="py-2 text-right font-semibold">{c.total}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </section>
                )}
              </>
            )}
          </div>

          {/* QR para votar desde el celular (modo pantalla) */}
          {pantalla && abierta && qrSvg && (
            <aside className="tarjeta h-fit p-6 text-center lg:sticky lg:top-24">
              <p className="text-lg font-extrabold text-tinta">📱 ¡Vota desde tu celular!</p>
              <p className="mb-4 text-sm text-slate-600">Escanea, regístrate con tu DNI y vota</p>
              <div className="mx-auto w-full max-w-[260px]" dangerouslySetInnerHTML={{ __html: qrSvg }} />
              <p className="mt-3 break-all text-xs text-slate-500">{votarUrl}</p>
            </aside>
          )}
        </div>
      </div>

      {/* Animación del escrutinio */}
      {revelando && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-tinta/95 text-center text-white">
          <div className="entrar">
            <p className="text-8xl" aria-hidden>{revelando === 'OFICIAL' ? '🏆' : '🗳️'}</p>
            <p className="mt-6 text-5xl font-extrabold">{revelando === 'OFICIAL' ? '¡Resultados oficiales!' : '¡Escrutinio!'}</p>
            <p className="mt-3 text-xl text-white/70">{revelando === 'OFICIAL' ? 'El comité electoral publicó los resultados' : 'Abriendo la urna y contando los votos…'}</p>
          </div>
        </div>
      )}
    </div>
  );
}
