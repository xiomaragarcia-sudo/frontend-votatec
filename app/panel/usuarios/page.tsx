import { getSession } from '@/lib/session';
import Usuarios from '@/components/panel/Usuarios';

export default async function UsuariosPage() {
  const user = (await getSession())!;
  return (
    <div>
      <h1 className="mb-1 text-3xl font-bold tracking-tight text-tinta">Usuarios y roles</h1>
      <p className="mb-4 text-sm text-slate-600">Asigna personeros a una lista. Los estudiantes nuevos se registran como ELECTOR.</p>
      <Usuarios yoId={user.id} />
    </div>
  );
}
