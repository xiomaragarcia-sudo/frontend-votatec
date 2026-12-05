import { jwtVerify } from 'jose';
import type { Role, SessionUser } from '@/types';

export const TOKEN_COOKIE = 'token';

// URL del backend Express (solo la usa el servidor de Next.js; el navegador nunca la ve)
export const API_URL = process.env.API_URL || 'http://localhost:3001/api';

const secret = () => new TextEncoder().encode(process.env.JWT_SECRET || '');

// Verifica la firma del JWT emitido por Express y devuelve el usuario
export async function verifyToken(token?: string): Promise<SessionUser | null> {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secret());
    return {
      id: Number(payload.id),
      nombre: String(payload.nombre),
      email: String(payload.email),
      role: payload.role as Role,
    };
  } catch {
    return null;
  }
}

// Matriz de acceso por rol (protección en el frontend; el backend vuelve a validar)
export const ROUTE_ROLES: { pattern: RegExp; roles: Role[] }[] = [
  { pattern: /^\/panel\/(nueva|usuarios)(\/.*)?$/, roles: ['ADMIN'] },
  { pattern: /^\/panel(\/.*)?$/, roles: ['ADMIN', 'PERSONERO'] },
  { pattern: /^\/elecciones\/\d+\/votar$/, roles: ['ELECTOR'] },
];

export const PUBLIC_ONLY = ['/login', '/registro'];
