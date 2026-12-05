import VerificarForm from '@/components/VerificarForm';

export default async function VerificarPage({ searchParams }: { searchParams: Promise<{ codigo?: string }> }) {
  const { codigo } = await searchParams;
  return (
    <div className="mx-auto max-w-lg px-4 py-12">
      <div className="tarjeta p-8">
        <p className="text-center text-5xl" aria-hidden>🧾</p>
        <h1 className="mt-3 text-center text-3xl font-bold tracking-tight text-tinta">Verifica tu voto</h1>
        <p className="mb-6 mt-2 text-center text-sm text-slate-600">
          Ingresa el código de tu constancia para confirmar que tu voto está en la urna. No revela por quién votaste.
        </p>
        <VerificarForm inicial={codigo} />
      </div>
    </div>
  );
}
