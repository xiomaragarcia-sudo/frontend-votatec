import AuthShell from '@/components/AuthShell';
import { LoginForm } from '@/components/AuthForms';

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams;
  return (
    <AuthShell titulo="Ingresar" subtitulo="Usa tu DNI o tu email">
      <LoginForm next={next} />
    </AuthShell>
  );
}
