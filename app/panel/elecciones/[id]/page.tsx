import { notFound } from 'next/navigation';
import { api, getSession } from '@/lib/session';
import GestionEleccion from '@/components/panel/GestionEleccion';
import type { Eleccion } from '@/types';

export default async function GestionPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = (await getSession())!;
  const { body } = await api<Eleccion>(`/elecciones/${id}`);
  if (!body?.success) notFound();
  return <GestionEleccion inicial={body.data} rol={user.role} userId={user.id} />;
}
