import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { PUBLIC_ONLY, ROUTE_ROLES, TOKEN_COOKIE, verifyToken } from '@/lib/auth';

// Proxy de Next.js 16 (antes "middleware"): protege las rutas según el rol
export async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const user = await verifyToken(request.cookies.get(TOKEN_COOKIE)?.value);

  // Login y registro: si ya inició sesión, va a su página (o a "next")
  if (PUBLIC_ONLY.includes(pathname)) {
    if (!user) return NextResponse.next();
    const next = request.nextUrl.searchParams.get('next');
    const destino = next?.startsWith('/') && !next.startsWith('//') ? next : user.role === 'ELECTOR' ? '/' : '/panel';
    return NextResponse.redirect(new URL(destino, request.url));
  }

  const rule = ROUTE_ROLES.find((r) => r.pattern.test(pathname));
  if (!rule) return NextResponse.next();

  if (!user) {
    const url = new URL('/login', request.url);
    url.searchParams.set('next', pathname + search);
    const res = NextResponse.redirect(url);
    res.cookies.delete(TOKEN_COOKIE);
    return res;
  }

  if (!rule.roles.includes(user.role)) {
    const url = new URL('/', request.url);
    url.searchParams.set('acceso', 'denegado');
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/login', '/registro', '/panel/:path*', '/elecciones/:id/votar'],
};
