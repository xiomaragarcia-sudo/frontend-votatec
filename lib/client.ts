'use client';
import type { ApiResponse } from '@/types';

// Desde el navegador se llama a /api/backend/* (Next.js reenvía a Express con el token httpOnly)
export async function apiClient<T>(path: string, init: RequestInit = {}): Promise<ApiResponse<T>> {
  try {
    const res = await fetch(`/api/backend${path}`, {
      ...init,
      cache: 'no-store',
      headers: { 'Content-Type': 'application/json', ...init.headers },
    });
    return (await res.json()) as ApiResponse<T>;
  } catch {
    return { success: false, message: 'No se pudo conectar con el servidor', data: null as T };
  }
}
