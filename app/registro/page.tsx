import AuthShell from '@/components/AuthShell';
import { RegistroForm } from '@/components/AuthForms';
import { api } from '@/lib/session';

export default async function RegistroPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams;
  const { body } = await api<string[]>('/auth/carreras');
  return (
    <AuthShell titulo="Regístrate para votar" subtitulo="Al registrarte entras al padrón de las elecciones abiertas">
      <RegistroForm next={next} carreras={body?.data || []} />
    </AuthShell>
  );
}
