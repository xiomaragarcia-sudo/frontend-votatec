'use client';

import { useState } from 'react';
import Link from 'next/link';
import { apiClient } from '@/lib/client';
import { fechaLarga } from '@/lib/format';
import ListaSimbolo from './ListaSimbolo';
import type { Lista } from '@/types';

type Opcion = { tipo: 'VALIDO'; lista: Lista } | { tipo: 'BLANCO' } | { tipo: 'NULO' };
interface Constancia { codigo: string; eleccion: string; fecha: string; mensaje: string }

const nombreOpcion = (o: Opcion) => (o.tipo === 'VALIDO' ? `${o.lista.nombre} (${o.lista.siglas})` : o.tipo === 'BLANCO' ? 'Voto en blanco' : 'Voto nulo');

export default function Cedula({ eleccionId, titulo, listas }: { eleccionId: number; titulo: string; listas: Lista[] }) {
  const [sel, setSel] = useState<Opcion | null>(null);
  const [confirmar, setConfirmar] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState('');
  const [constancia, setConstancia] = useState<Constancia | null>(null);
  const [copiado, setCopiado] = useState(false);

  const esSel = (o: Opcion) =>
    sel?.tipo === o.tipo && (o.tipo !== 'VALIDO' || (sel.tipo === 'VALIDO' && sel.lista.id === o.lista.id));

  async function emitir() {
    if (!sel) return;
    setEnviando(true);
    setError('');
    const body = sel.tipo === 'VALIDO' ? { listaId: sel.lista.id } : { tipo: sel.tipo };
    const res = await apiClient<{ constancia: Constancia }>(`/elecciones/${eleccionId}/votar`, { method: 'POST', body: JSON.stringify(body) });
    setEnviando(false);
    setConfirmar(false);
    if (res.success) setConstancia(res.data.constancia);
    else setError(res.message);
  }

  if (constancia) {
    return (
      <div className="entrar mx-auto max-w-xl tarjeta overflow-hidden text-center">
        <div className="bg-emerald-600 px-6 py-8 text-white">
          <p className="text-6xl" aria-hidden>✅</p>
          <h2 className="mt-3 text-2xl font-extrabold">¡Voto registrado!</h2>
          <p className="text-white/85">{constancia.eleccion}</p>
        </div>
        <div className="p-6">
          <p className="text-sm font-semibold uppercase tracking-wide text-slate-500">Tu constancia de votación</p>
          <p className="my-3 select-all rounded-xl bg-slate-100 px-4 py-4 font-mono text-2xl font-bold tracking-wider text-tinta">{constancia.codigo}</p>
          <button
            className="btn-claro"
            onClick={() => { navigator.clipboard?.writeText(constancia.codigo); setCopiado(true); }}
          >{copiado ? '✔ Copiado' : '📋 Copiar código'}</button>
          <p className="mt-4 text-sm text-slate-600">{constancia.mensaje}</p>
          <p className="mt-1 text-xs text-slate-500">Se muestra una sola vez: en el servidor solo se guarda su huella (hash). {fechaLarga(constancia.fecha)}</p>
          <div className="mt-6 flex flex-wrap justify-center gap-2">
            <Link href={`/verificar?codigo=${constancia.codigo}`} className="btn-claro">🧾 Verificar</Link>
            <Link href={`/elecciones/${eleccionId}/resultados`} className="btn-primario">📊 Ver participación</Link>
          </div>
        </div>
      </div>
    );
  }

  const opcionesExtra: Opcion[] = [{ tipo: 'BLANCO' }, { tipo: 'NULO' }];

  return (
    <div>
      <div className="tarjeta overflow-hidden">
        <div className="fondo-urna bg-tinta px-6 py-5 text-white">
          <p className="text-xs font-semibold uppercase tracking-widest text-white/60">Cédula de votación electrónica</p>
          <h1 className="text-xl font-extrabold">{titulo}</h1>
          <p className="text-sm text-white/70">Marca UNA opción. Tu voto es secreto.</p>
        </div>
        <div className="grid gap-3 p-4 sm:grid-cols-2 sm:p-6">
          {listas.map((l) => {
            const o: Opcion = { tipo: 'VALIDO', lista: l };
            const activo = esSel(o);
            return (
              <button
                key={l.id}
                onClick={() => setSel(o)}
                aria-pressed={activo}
                className={`relative flex items-start gap-4 rounded-2xl border-2 p-4 text-left transition ${activo ? 'bg-slate-50' : 'border-slate-200 hover:border-slate-400'}`}
                style={activo ? { borderColor: l.color } : undefined}
              >
                <ListaSimbolo lista={l} size="lg" />
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-semibold text-slate-500">LISTA {l.numero} · {l.siglas}</p>
                  <p className="font-bold text-tinta">{l.nombre}</p>
                  <p className="mt-1 text-xs text-slate-500">{l.candidatos?.map((c) => `${c.cargo}: ${c.nombre}`).slice(0, 2).join(' · ')}</p>
                </div>
                <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg border-2 text-xl font-black ${activo ? 'border-tinta text-tinta' : 'border-slate-300 text-transparent'}`} aria-hidden>✕</span>
              </button>
            );
          })}
          {opcionesExtra.map((o) => {
            const activo = esSel(o);
            return (
              <button
                key={o.tipo}
                onClick={() => setSel(o)}
                aria-pressed={activo}
                className={`flex items-center gap-4 rounded-2xl border-2 border-dashed p-4 text-left transition ${activo ? 'border-tinta bg-slate-50' : 'border-slate-300 hover:border-slate-400'}`}
              >
                <span className="grid h-16 w-16 place-items-center rounded-xl bg-slate-100 text-3xl" aria-hidden>{o.tipo === 'BLANCO' ? '⬜' : '🚫'}</span>
                <div className="flex-1">
                  <p className="font-bold text-tinta">{o.tipo === 'BLANCO' ? 'Voto en blanco' : 'Voto nulo'}</p>
                  <p className="text-xs text-slate-500">{o.tipo === 'BLANCO' ? 'No eliges a ninguna lista' : 'Anulas tu voto de forma voluntaria'}</p>
                </div>
                <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg border-2 text-xl font-black ${activo ? 'border-tinta text-tinta' : 'border-slate-300 text-transparent'}`} aria-hidden>✕</span>
              </button>
            );
          })}
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 p-4 sm:px-6">
          <p className="text-sm text-slate-600">{sel ? <>Elegiste: <b>{nombreOpcion(sel)}</b></> : 'Aún no marcas ninguna opción'}</p>
          <button disabled={!sel} onClick={() => setConfirmar(true)} className="btn-primario px-6">Continuar</button>
        </div>
      </div>
      {error && <p role="alert" className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700 ring-1 ring-red-200">{error}</p>}

      {confirmar && sel && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/50 p-4" role="dialog" aria-modal>
          <div className="entrar w-full max-w-md tarjeta p-6 text-center">
            <p className="text-5xl" aria-hidden>🗳️</p>
            <h2 className="mt-3 text-xl font-extrabold text-tinta">¿Confirmas tu voto?</h2>
            <p className="mt-2 text-slate-600">Votarás por <b>{nombreOpcion(sel)}</b>.</p>
            <p className="mt-1 text-sm text-slate-500">Una vez emitido no se puede cambiar.</p>
            <div className="mt-6 flex justify-center gap-2">
              <button className="btn-claro" onClick={() => setConfirmar(false)} disabled={enviando}>Volver</button>
              <button className="btn-primario px-6" onClick={emitir} disabled={enviando}>{enviando ? 'Enviando…' : 'Sí, emitir voto'}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
