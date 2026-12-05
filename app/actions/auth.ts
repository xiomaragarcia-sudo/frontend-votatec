'use server';

import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { API_URL, TOKEN_COOKIE } from '@/lib/auth';

export interface AuthState {
  error?: string;
  values?: Record<string, string>;
}

async function saveToken(token: string) {
  (await cookies()).set(TOKEN_COOKIE, token, {
    httpOnly: true, // JavaScript del navegador no puede leerla (protege contra XSS)
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 60 * 8, // 8 horas, igual que el JWT
  });
}

const safeNext = (next: FormDataEntryValue | null, fallback: string) => {
  const v = typeof next === 'string' ? next : '';
  return v.startsWith('/') && !v.startsWith('//') ? v : fallback;
};

async function callAuth(endpoint: 'login' | 'register', body: Record<string, string>) {
  try {
    const res = await fetch(`${API_URL}/auth/${endpoint}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      cache: 'no-store',
    });
    const data = await res.json();
    return res.ok
      ? { token: data.data.token as string, role: data.data.user.role as string }
      : { error: data.message as string };
  } catch {
    return { error: 'No se pudo conectar con el servidor. Intenta nuevamente.' };
  }
}

export async function login(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const usuario = String(formData.get('usuario') || '').trim();
  const password = String(formData.get('password') || '');
  if (!usuario || !password) return { error: 'Ingresa tu DNI o email y tu contraseña', values: { usuario } };

  const r = await callAuth('login', { usuario, password });
  if (r.error) return { error: r.error, values: { usuario } };

  await saveToken(r.token!);
  redirect(safeNext(formData.get('next'), r.role === 'ELECTOR' ? '/' : '/panel'));
}

export async function register(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const values = {
    nombre: String(formData.get('nombre') || '').trim(),
    dni: String(formData.get('dni') || '').trim(),
    email: String(formData.get('email') || '').trim(),
    carrera: String(formData.get('carrera') || ''),
  };
  const password = String(formData.get('password') || '');

  if (!values.nombre || !values.dni || !values.email || !values.carrera || !password) {
    return { error: 'Completa todos los campos', values };
  }
  if (!/^\d{8}$/.test(values.dni)) return { error: 'El DNI debe tener 8 dígitos', values };
  if (password.length < 6) return { error: 'La contraseña debe tener al menos 6 caracteres', values };

  const r = await callAuth('register', { ...values, password });
  if (r.error) return { error: r.error, values };

  await saveToken(r.token!);
  redirect(safeNext(formData.get('next'), '/'));
}

export async function logout() {
  (await cookies()).delete(TOKEN_COOKIE);
  redirect('/');
}
