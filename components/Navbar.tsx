import Link from 'next/link';
import Logo from './Logo';
import { getSession } from '@/lib/session';
import { logout } from '@/app/actions/auth';

const ROL_LABEL = { ADMIN: 'Comité electoral', PERSONERO: 'Personero', ELECTOR: 'Elector' } as const;

// Barra flotante con efecto vidrio
export default async function Navbar() {
  const user = await getSession();
  const link = 'rounded-full px-3.5 py-2 text-white/70 transition hover:bg-white/10 hover:text-white';
  return (
    <header className="sticky top-0 z-40 px-3 pt-3">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 rounded-2xl bg-tinta/85 px-3 py-2 pl-4 shadow-[0_10px_30px_-12px_rgb(7_13_31/0.6)] ring-1 ring-white/10 backdrop-blur-xl">
        <Logo claro />
        <nav className="flex items-center gap-0.5 text-sm">
          <Link href="/" className={link}>Elecciones</Link>
          <Link href="/verificar" className={`${link} hidden sm:block`}>Verificar voto</Link>
          {user && user.role !== 'ELECTOR' && <Link href="/panel" className={link}>Panel</Link>}
          {user ? (
            <div className="ml-2 flex items-center gap-2 border-l border-white/10 pl-3">
              <span className="grid h-8 w-8 place-items-center rounded-full bg-gradient-to-br from-[#3a8cf0] to-[#00b894] text-xs font-bold text-white" aria-hidden>
                {user.nombre.split(' ').slice(0, 2).map((p) => p[0]).join('')}
              </span>
              <div className="hidden text-left leading-tight md:block">
                <p className="max-w-36 truncate text-sm font-semibold text-white">{user.nombre}</p>
                <p className="text-[11px] text-white/50">{ROL_LABEL[user.role]}</p>
              </div>
              <form action={logout}>
                <button className="ml-1 rounded-full px-3 py-1.5 text-white/70 ring-1 ring-white/15 transition hover:bg-white/10 hover:text-white">Salir</button>
              </form>
            </div>
          ) : (
            <Link href="/login" className="btn-primario ml-2 py-2">Ingresar</Link>
          )}
        </nav>
      </div>
    </header>
  );
}
