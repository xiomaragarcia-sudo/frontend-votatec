import { notFound } from 'next/navigation';
import { headers } from 'next/headers';
import QRCode from 'qrcode';
import { api } from '@/lib/session';
import ResultadosEnVivo from '@/components/ResultadosEnVivo';
import type { Resultados } from '@/types';

export default async function ResultadosPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ pantalla?: string }> }) {
  const { id } = await params;
  const { pantalla } = await searchParams;
  const { body } = await api<Resultados>(`/elecciones/${id}/resultados`);
  if (!body?.success) notFound();

  // QR con la URL pública de esta app -> registro -> cédula de votación
  let qrSvg: string | undefined;
  let votarUrl: string | undefined;
  if (pantalla) {
    const h = await headers();
    const origen = `${h.get('x-forwarded-proto') || 'http'}://${h.get('x-forwarded-host') || h.get('host')}`;
    votarUrl = `${origen}/registro?next=${encodeURIComponent(`/elecciones/${id}/votar`)}`;
    qrSvg = await QRCode.toString(votarUrl, { type: 'svg', margin: 1, color: { dark: '#0b1f3a', light: '#ffffff' } });
  }

  return (
    <ResultadosEnVivo
      eleccionId={Number(id)}
      inicial={body.data}
      mensajeInicial={body.message}
      pantalla={!!pantalla}
      qrSvg={qrSvg}
      votarUrl={votarUrl}
    />
  );
}
