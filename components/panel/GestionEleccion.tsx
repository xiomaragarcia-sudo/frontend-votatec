'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { apiClient } from '@/lib/client';
import { fechaHora, fechaLarga, num } from '@/lib/format';
import ListaSimbolo from '../ListaSimbolo';
import FormLista from './FormLista';
import Padron from './Padron';
import type { Eleccion, Estado, Role } from '@/types';

interface Integridad {
  padronTotal: number; votaronPadron: number; votosUrna: number; integridadOk: boolean;
  urnaIniciadaEnCero: { verificado: boolean; fecha?: string }; mensaje: string;
}
interface Firma { id: number; userId: number; conforme: boolean; observacion: string | null; createdAt: string; personero: { nombre: string }; lista: { siglas: string; nombre: string; color: string } }
interface Acta {
  votosUrna: number; votaronPadron: number; validos: number; blancos: number; nulos: number; integridadOk: boolean;
  resultados: { listaId: number; siglas: string; votos: number }[]; fechaEscrutinio: string; firmas: Firma[];
}

const PASOS: { estado: Estado; titulo: string; texto: string }[] = [
  { estado: 'BORRADOR', titulo: 'Preparación', texto: 'Listas y candidatos' },
  { estado: 'ABIERTA', titulo: 'Votación', texto: 'Urna sellada' },
  { estado: 'CERRADA', titulo: 'Escrutinio', texto: 'Conteo y firma del acta' },
  { estado: 'PUBLICADA', titulo: 'Publicación', texto: 'Resultados oficiales' },
];

const ACCION: Partial<Record<Estado, { siguiente: Estado; boton: string; confirma: string; clase: string }>> = {
  BORRADOR: { siguiente: 'ABIERTA', boton: '🟢 Abrir votación', clase: 'btn-primario', confirma: 'Se verificará que la urna esté en cero y se generará el padrón con todos los electores. Las listas ya no podrán modificarse.' },
  ABIERTA: { siguiente: 'CERRADA', boton: '🗳️ Cerrar y hacer escrutinio', clase: 'btn-oscuro', confirma: 'Nadie más podrá votar. Se abrirá la urna, se contarán los votos y se generará el acta de escrutinio.' },
  CERRADA: { siguiente: 'PUBLICADA', boton: '🏆 Publicar resultados', clase: 'btn-primario', confirma: 'Los resultados y el acta serán públicos para todos los estudiantes.' },
};

export default function GestionEleccion({ inicial, rol, userId }: { inicial: Eleccion; rol: Role; userId: number }) {
  const router = useRouter();
  const [e, setE] = useState(inicial);
  const [integ, setInteg] = useState<Integridad | null>(null);
  const [acta, setActa] = useState<Acta | null>(null);
  const [tab, setTab] = useState<'resumen' | 'listas' | 'padron'>('resumen');
  const [confirmar, setConfirmar] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; texto: string } | null>(null);
  const [ocupado, setOcupado] = useState(false);
  const admin = rol === 'ADMIN';

  const recargar = useCallback(async () => {
    const [el, it] = await Promise.all([
      apiClient<Eleccion>(`/elecciones/${inicial.id}`),
      apiClient<Integridad>(`/elecciones/${inicial.id}/integridad`),
    ]);
    if (el.success) setE(el.data);
    if (it.success) setInteg(it.data);
    const estado = el.success ? el.data.estado : inicial.estado;
    if (estado === 'CERRADA' || estado === 'PUBLICADA') {
      const ac = await apiClient<Acta>(`/elecciones/${inicial.id}/acta`);
      if (ac.success) setActa(ac.data);
    }
  }, [inicial.id, inicial.estado]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    recargar();
    const id = setInterval(recargar, 5000); // integridad y participación en vivo
    return () => clearInterval(id);
  }, [recargar]);

  const accion = ACCION[e.estado];

  async function avanzar() {
    if (!accion) return;
    setOcupado(true);
    const r = await apiClient(`/elecciones/${e.id}/estado`, { method: 'PATCH', body: JSON.stringify({ estado: accion.siguiente }) });
    setOcupado(false);
    setConfirmar(false);
    setMsg({ ok: r.success, texto: r.message });
    await recargar();
    router.refresh();
  }

  async function eliminar() {
    if (!window.confirm('¿Eliminar esta elección en borrador?')) return;
    const r = await apiClient(`/elecciones/${e.id}`, { method: 'DELETE' });
    if (r.success) router.push('/panel');
    else setMsg({ ok: false, texto: r.message });
  }

  const idx = PASOS.findIndex((p) => p.estado === e.estado);
  const miFirma = acta?.firmas.find((f) => f.userId === userId);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <Link href="/panel" className="text-sm text-slate-500 hover:text-tinta">← Panel</Link>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-tinta">{e.titulo}</h1>
          <p className="text-sm text-slate-500">{fechaLarga(e.fechaInicio)} — {fechaLarga(e.fechaFin)}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {e.estado !== 'BORRADOR' && <Link href={`/elecciones/${e.id}/resultados?pantalla=1`} target="_blank" className="btn-claro">📽️ Pantalla en vivo</Link>}
          {admin && e.estado === 'BORRADOR' && <button onClick={eliminar} className="btn-claro text-red-600">Eliminar</button>}
          {admin && accion && <button onClick={() => setConfirmar(true)} className={accion.clase}>{accion.boton}</button>}
        </div>
      </div>

      {/* Línea de tiempo del proceso */}
      <ol className="grid grid-cols-2 gap-2 md:grid-cols-4">
        {PASOS.map((p, i) => (
          <li key={p.estado} className={`rounded-xl p-3 ring-1 ${i === idx ? 'bg-tinta text-white ring-tinta' : i < idx ? 'bg-white text-slate-500 ring-slate-200' : 'bg-white/60 text-slate-400 ring-slate-200'}`}>
            <p className="text-xs font-semibold">{i < idx ? '✔' : `${i + 1}.`} {p.titulo}</p>
            <p className={`text-xs ${i === idx ? 'text-white/70' : ''}`}>{p.texto}</p>
          </li>
        ))}
      </ol>

      {msg && (
        <p className={`rounded-xl px-4 py-3 text-sm ring-1 ${msg.ok ? 'bg-emerald-50 text-emerald-800 ring-emerald-200' : 'bg-red-50 text-red-700 ring-red-200'}`}>{msg.ok ? '✅' : '⚠️'} {msg.texto}</p>
      )}

      <div className="flex gap-1 border-b border-slate-200">
        {(['resumen', 'listas', 'padron'] as const).map((t) => (
          <button key={t} onClick={() => setTab(t)} className={`-mb-px border-b-2 px-4 py-2 text-sm font-semibold ${tab === t ? 'border-marca text-marca' : 'border-transparent text-slate-500 hover:text-slate-800'}`}>
            {{ resumen: 'Supervisión', listas: `Listas (${e.listas.length})`, padron: 'Padrón' }[t]}
          </button>
        ))}
      </div>

      {tab === 'resumen' && (
        <div className="grid gap-6 lg:grid-cols-2">
          {/* Integridad */}
          <section className="tarjeta p-6">
            <h2 className="text-lg font-bold text-tinta">🛡️ Integridad de la urna</h2>
            <p className="mb-4 text-sm text-slate-500">Se actualiza cada 5 segundos. Solo muestra totales, nunca por quién se votó.</p>
            {integ ? (
              <>
                <div className="grid grid-cols-3 gap-3 text-center">
                  <div className="rounded-2xl bg-slate-50 p-4"><p className="text-xs text-slate-500">Padrón</p><p className="text-2xl font-extrabold tabular-nums">{num(integ.padronTotal)}</p></div>
                  <div className="rounded-2xl bg-slate-50 p-4"><p className="text-xs text-slate-500">Marcados “votó”</p><p className="text-2xl font-extrabold tabular-nums">{num(integ.votaronPadron)}</p></div>
                  <div className="rounded-2xl bg-slate-50 p-4"><p className="text-xs text-slate-500">Votos en urna</p><p className="text-2xl font-extrabold tabular-nums">{num(integ.votosUrna)}</p></div>
                </div>
                <p className={`mt-4 rounded-xl px-4 py-3 text-sm ring-1 ${integ.integridadOk ? 'bg-emerald-50 text-emerald-800 ring-emerald-200' : 'bg-red-50 text-red-700 ring-red-200'}`}>
                  {integ.integridadOk ? '✅' : '🚨'} {integ.mensaje}
                </p>
                <p className="mt-2 text-sm text-slate-600">
                  {integ.urnaIniciadaEnCero.verificado
                    ? <>🔐 Urna verificada en cero al abrir: <b>{fechaHora(integ.urnaIniciadaEnCero.fecha!)}</b></>
                    : '⏳ La urna se verificará en cero al abrir la votación'}
                </p>
              </>
            ) : <p className="text-sm text-slate-500">Cargando…</p>}
          </section>

          {/* Acta */}
          <section className="tarjeta p-6">
            <h2 className="text-lg font-bold text-tinta">📄 Acta de escrutinio</h2>
            {!acta ? (
              <div className="mt-4 rounded-xl bg-slate-50 p-6 text-center">
                <p className="text-4xl" aria-hidden>🔒</p>
                <p className="mt-2 font-semibold text-slate-700">{e.estado === 'BORRADOR' ? 'La votación aún no empieza' : 'Urna sellada'}</p>
                <p className="text-sm text-slate-500">El acta se genera automáticamente al cerrar la votación. Hasta entonces nadie ve el conteo.</p>
              </div>
            ) : (
              <div className="mt-3 space-y-4">
                <p className="text-sm text-slate-500">Escrutinio: {fechaLarga(acta.fechaEscrutinio)}</p>
                <table className="w-full text-sm">
                  <tbody className="tabular-nums">
                    {acta.resultados.map((r) => {
                      const l = e.listas.find((x) => x.id === r.listaId);
                      return (
                        <tr key={r.listaId} className="border-b border-slate-100">
                          <td className="py-1.5">{l && <span className="mr-2" aria-hidden>{l.simbolo}</span>}{r.siglas}{l && <span className="text-slate-500"> · {l.nombre}</span>}</td>
                          <td className="py-1.5 text-right font-semibold">{num(r.votos)}</td>
                        </tr>
                      );
                    })}
                    <tr className="border-b border-slate-100"><td className="py-1.5">⬜ En blanco</td><td className="py-1.5 text-right font-semibold">{num(acta.blancos)}</td></tr>
                    <tr className="border-b border-slate-100"><td className="py-1.5">🚫 Nulos</td><td className="py-1.5 text-right font-semibold">{num(acta.nulos)}</td></tr>
                    <tr><td className="py-1.5 font-bold">Total en urna</td><td className="py-1.5 text-right font-extrabold">{num(acta.votosUrna)}</td></tr>
                  </tbody>
                </table>
                <p className="text-sm">{acta.integridadOk ? '✅ Coincide con los electores que votaron' : '🚨 No coincide con el padrón'} ({num(acta.votaronPadron)})</p>

                <div>
                  <p className="mb-2 text-sm font-semibold text-slate-700">✍️ Firmas de personeros</p>
                  {acta.firmas.length === 0 && <p className="text-sm text-slate-500">Aún no hay firmas{admin && e.estado === 'CERRADA' ? ': se necesita al menos una para publicar' : ''}.</p>}
                  <ul className="space-y-2">
                    {acta.firmas.map((f) => (
                      <li key={f.id} className="rounded-xl bg-slate-50 px-3 py-2 text-sm">
                        <b>{f.personero.nombre}</b> <span className="text-slate-500">({f.lista.siglas})</span> ·{' '}
                        {f.conforme ? <span className="text-emerald-700">conforme</span> : <span className="text-amber-700">con observación: “{f.observacion}”</span>}
                        <span className="block text-xs text-slate-500">{fechaHora(f.createdAt)}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {rol === 'PERSONERO' && e.estado === 'CERRADA' && !miFirma && <FirmarActa eleccionId={e.id} onFirmado={(t) => { setMsg(t); recargar(); }} />}
              </div>
            )}
          </section>
        </div>
      )}

      {tab === 'listas' && (
        <div className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            {e.listas.map((l) => (
              <article key={l.id} className="tarjeta flex gap-4 p-4">
                <ListaSimbolo lista={l} />
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-semibold text-slate-500">LISTA {l.numero}</p>
                  <p className="font-bold text-tinta">{l.nombre} ({l.siglas})</p>
                  <p className="text-xs text-slate-500">{l.candidatos?.map((c) => `${c.cargo}: ${c.nombre}`).join(' · ')}</p>
                </div>
                {admin && e.estado === 'BORRADOR' && (
                  <button
                    className="self-start text-sm font-semibold text-red-600 hover:underline"
                    onClick={async () => {
                      if (!window.confirm(`¿Eliminar la lista ${l.siglas}?`)) return;
                      const r = await apiClient(`/listas/${l.id}`, { method: 'DELETE' });
                      setMsg({ ok: r.success, texto: r.message });
                      recargar();
                    }}
                  >Eliminar</button>
                )}
              </article>
            ))}
          </div>
          {admin && e.estado === 'BORRADOR' && (
            <FormLista eleccionId={e.id} usados={e.listas.map((l) => l.color)} onCreada={(t) => { setMsg(t); recargar(); }} />
          )}
          {e.estado !== 'BORRADOR' && <p className="text-sm text-slate-500">🔒 Las listas no se pueden modificar una vez abierta la votación.</p>}
        </div>
      )}

      {tab === 'padron' && <Padron eleccionId={e.id} estado={e.estado} admin={admin} />}

      {confirmar && accion && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/50 p-4" role="dialog" aria-modal>
          <div className="entrar w-full max-w-md tarjeta p-6">
            <h2 className="text-2xl font-bold tracking-tight text-tinta">{accion.boton}</h2>
            <p className="mt-2 text-slate-600">{accion.confirma}</p>
            <p className="mt-2 text-sm text-slate-500">Esta acción no se puede deshacer.</p>
            <div className="mt-6 flex justify-end gap-2">
              <button className="btn-claro" onClick={() => setConfirmar(false)} disabled={ocupado}>Cancelar</button>
              <button className={accion.clase} onClick={avanzar} disabled={ocupado}>{ocupado ? 'Procesando…' : 'Confirmar'}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function FirmarActa({ eleccionId, onFirmado }: { eleccionId: number; onFirmado: (m: { ok: boolean; texto: string }) => void }) {
  const [conforme, setConforme] = useState(true);
  const [observacion, setObservacion] = useState('');
  const [enviando, setEnviando] = useState(false);

  async function firmar() {
    setEnviando(true);
    const r = await apiClient(`/elecciones/${eleccionId}/acta/firmar`, { method: 'POST', body: JSON.stringify({ conforme, observacion }) });
    setEnviando(false);
    onFirmado({ ok: r.success, texto: r.message });
  }

  return (
    <div className="rounded-xl border-2 border-dashed border-marca/40 p-4">
      <p className="font-semibold text-tinta">Firma el acta como personero</p>
      <div className="mt-3 flex gap-4 text-sm">
        <label className="flex items-center gap-2"><input type="radio" checked={conforme} onChange={() => setConforme(true)} /> Conforme</label>
        <label className="flex items-center gap-2"><input type="radio" checked={!conforme} onChange={() => setConforme(false)} /> Con observación</label>
      </div>
      {!conforme && <textarea className="input mt-3" rows={2} placeholder="Describe tu observación" value={observacion} onChange={(ev) => setObservacion(ev.target.value)} />}
      <button className="btn-primario mt-3 w-full" disabled={enviando || (!conforme && !observacion.trim())} onClick={firmar}>
        {enviando ? 'Firmando…' : '✍️ Firmar acta'}
      </button>
    </div>
  );
}
