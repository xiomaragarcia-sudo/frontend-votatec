import Link from 'next/link';
import Logo from './Logo';
import { getSession } from '@/lib/session';
import { logout } from '@/app/actions/auth';

const ROL_LABEL = { ADMIN: 'Comité electoral', PERSONERO: 'Personero', ELECTOR: 'Elector' } as const;

export default async function Navbar() {
  const user = await getSession();
  return (
    <header className="sticky top-0 z-30 bg-tinta text-white shadow">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
        <Logo claro />
        <nav className="flex items-center gap-1 text-sm">
          <Link href="/" className="rounded-lg px-3 py-2 text-white/80 hover:bg-white/10 hover:text-white">Elecciones</Link>
          <Link href="/verificar" className="hidden rounded-lg px-3 py-2 text-white/80 hover:bg-white/10 hover:text-white sm:block">Verificar voto</Link>
          {user && user.role !== 'ELECTOR' && (
            <Link href="/panel" className="rounded-lg px-3 py-2 text-white/80 hover:bg-white/10 hover:text-white">Panel</Link>
          )}
          {user ? (
            <div className="ml-2 flex items-center gap-3 border-l border-white/15 pl-3">
              <div className="hidden text-right leading-tight md:block">
                <p className="max-w-40 truncate font-semibold">{user.nombre}</p>
                <p className="text-xs text-white/60">{ROL_LABEL[user.role]}</p>
              </div>
              <form action={logout}>
                <button className="rounded-lg bg-white/10 px-3 py-2 font-medium hover:bg-white/20">Salir</button>
              </form>
            </div>
          ) : (
            <Link href="/login" className="ml-2 rounded-lg bg-marca px-4 py-2 font-semibold hover:bg-marca-oscuro">Ingresar</Link>
          )}
        </nav>
      </div>
    </header>
  );
}
