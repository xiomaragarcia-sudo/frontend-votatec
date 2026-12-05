import Link from 'next/link';
import { getSession } from '@/lib/session';

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const user = await getSession();
  const admin = user?.role === 'ADMIN';
  const links = [
    { href: '/panel', label: '📋 Resumen' },
    ...(admin ? [{ href: '/panel/nueva', label: '➕ Nueva elección' }, { href: '/panel/usuarios', label: '👥 Usuarios' }] : []),
    { href: '/panel/auditoria', label: '🧾 Auditoría' },
  ];
  return (
    <div className="mx-auto max-w-6xl px-4 py-6">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm font-semibold uppercase tracking-widest text-slate-500">
          {admin ? 'Panel del comité electoral' : 'Panel del personero'}
        </p>
        <nav className="flex flex-wrap gap-1 rounded-full bg-white p-1 shadow-sm ring-1 ring-slate-900/[0.06]">
          {links.map((l) => <Link key={l.href} href={l.href} className="rounded-full px-4 py-1.5 text-sm font-medium text-slate-700 transition hover:bg-slate-100">{l.label}</Link>)}
        </nav>
      </div>
      {children}
    </div>
  );
}
