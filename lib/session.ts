import 'server-only';
import { cookies } from 'next/headers';
import { API_URL, TOKEN_COOKIE, verifyToken } from '@/lib/auth';
import type { ApiResponse } from '@/types';

export async function getToken() {
  return (await cookies()).get(TOKEN_COOKIE)?.value;
}

export async function getSession() {
  return verifyToken(await getToken());
}

// Llamada al backend desde el servidor de Next.js, enviando el token del usuario
export async function api<T>(path: string, init: RequestInit = {}): Promise<{ status: number; body: ApiResponse<T> | null }> {
  const token = await getToken();
  try {
    const res = await fetch(`${API_URL}${path}`, {
      ...init,
      cache: 'no-store',
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...init.headers,
      },
    });
    return { status: res.status, body: (await res.json()) as ApiResponse<T> };
  } catch (error) {
    console.error('Error al llamar al backend:', error);
    return { status: 503, body: null };
  }
}
