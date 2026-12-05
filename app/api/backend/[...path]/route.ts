import { NextRequest, NextResponse } from 'next/server';
import { API_URL, TOKEN_COOKIE } from '@/lib/auth';

// Puente navegador -> Next.js -> Express.
// El token vive en una cookie httpOnly (JavaScript del navegador no puede leerla);
// aquí, en el servidor, se agrega como "Authorization: Bearer <token>".
async function forward(request: NextRequest, { params }: { params: Promise<{ path: string[] }> }) {
  const { path } = await params;
  const token = request.cookies.get(TOKEN_COOKIE)?.value;
  const url = `${API_URL}/${path.join('/')}${request.nextUrl.search}`;

  try {
    const res = await fetch(url, {
      method: request.method,
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: ['GET', 'HEAD'].includes(request.method) ? undefined : await request.text(),
      cache: 'no-store',
    });
    return new NextResponse(await res.text(), {
      status: res.status,
      headers: { 'Content-Type': res.headers.get('Content-Type') || 'application/json' },
    });
  } catch {
    return NextResponse.json({ success: false, message: 'El servidor de votación no responde', data: null }, { status: 503 });
  }
}

export { forward as GET, forward as POST, forward as PUT, forward as PATCH, forward as DELETE };
