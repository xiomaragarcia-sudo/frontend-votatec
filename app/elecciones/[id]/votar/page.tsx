import Link from 'next/link';
import { notFound } from 'next/navigation';
import { api } from '@/lib/session';
import { fechaLarga } from '@/lib/format';
import Cedula from '@/components/Cedula';
import type { Eleccion } from '@/types';

interface MiEstado { estado: string; enPadron: boolean; haVotado: boolean; fechaVoto: string | null; puedeVotar: boolean }

function Aviso({ icono, titulo, texto, id }: { icono: string; titulo: string; texto: string; id: string }) {
  return (
    <div className="mx-auto max-w-lg tarjeta p-8 text-center">
      <p className="text-5xl" aria-hidden>{icono}</p>
      <h1 className="mt-3 text-2xl font-bold tracking-tight text-tinta">{titulo}</h1>
      <p className="mt-2 text-slate-600">{texto}</p>
      <div className="mt-6 flex justify-center gap-2">
        <Link href="/verificar" className="btn-claro">🧾 Verificar mi voto</Link>
        <Link href={`/elecciones/${id}/resultados`} className="btn-primario">📊 Participación en vivo</Link>
      </div>
    </div>
  );
}

export default async function VotarPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [{ body: eb }, { body: mb }] = await Promise.all([
    api<Eleccion>(`/elecciones/${id}`),
    api<MiEstado>(`/elecciones/${id}/mi-estado`),
  ]);
  if (!eb?.success) notFound();
  const e = eb.data;
  const mi = mb?.data;

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      {!mi || !mi.enPadron ? (
        <Aviso id={id} icono="📋" titulo="No estás en el padrón" texto="Tu cuenta no está habilitada para esta elección. Consulta con el comité electoral." />
      ) : mi.haVotado ? (
        <Aviso id={id} icono="✅" titulo="Ya votaste" texto={`Registramos tu participación el ${fechaLarga(mi.fechaVoto!)}. Cada estudiante vota una sola vez.`} />
      ) : !mi.puedeVotar ? (
        <Aviso id={id} icono="⏰" titulo="La votación no está disponible" texto="La elección no está abierta en este momento." />
      ) : (
        <Cedula eleccionId={e.id} titulo={e.titulo} listas={e.listas} />
      )}
    </div>
  );
}
