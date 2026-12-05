# 🗳️ VotaTec — Frontend

Next.js 16 (App Router) + Tailwind CSS 4 para las **Elecciones del Centro de Estudiantes TECSUP**.
Consume la API de `backend-votatec` (Express).

## Ejecutar en local
```bash
npm install
cp .env.example .env.local   # API_URL y el MISMO JWT_SECRET del backend
npm run dev                  # http://localhost:3000  (el backend en :3001)
```

## Cómo se comunican Next.js y Express
```
Navegador ──> Next.js (Vercel) ──> Express (Render) ──> MySQL (Railway)
```
1. **Login**: una *Server Action* llama a `POST /api/auth/login` de Express y guarda el JWT en una **cookie httpOnly** (el JavaScript del navegador no puede leerla).
2. **Páginas (Server Components)**: el servidor de Next.js llama a Express con `Authorization: Bearer <token>` (`lib/session.ts`).
3. **Acciones interactivas** (votar, cerrar, firmar, resultados en vivo): el navegador llama a `/api/backend/*`, un *Route Handler* de Next.js que reenvía a Express agregando el token (`app/api/backend/[...path]/route.ts`).
4. **`proxy.ts`** (antes *middleware*) verifica el JWT y protege rutas por rol antes de renderizar. El backend **vuelve a validar** todo.
5. **En vivo**: la pantalla de resultados consulta cada 4 s (*polling*).

## Pantallas
| Ruta | Quién | Qué |
|---|---|---|
| `/` | Todos | Elecciones y participación |
| `/elecciones/:id` | Todos | Listas, candidatos y propuestas |
| `/elecciones/:id/votar` | ELECTOR | Cédula → confirmación → constancia |
| `/elecciones/:id/resultados` | Todos | Participación en vivo, urna sellada, resultados |
| `/elecciones/:id/resultados?pantalla=1` | Proyector | Modo pantalla con **QR** para votar desde el celular |
| `/verificar` | Todos | Verificar la constancia |
| `/panel` | ADMIN, PERSONERO | Resumen |
| `/panel/elecciones/:id` | ADMIN, PERSONERO | Abrir / cerrar (escrutinio) / publicar, integridad, acta y firma, listas, padrón |
| `/panel/nueva`, `/panel/usuarios` | ADMIN | Crear elección, roles y personeros |
| `/panel/auditoria` | ADMIN, PERSONERO | Bitácora |

## Despliegue (Vercel)
Variables: `API_URL` = `https://<backend>.onrender.com/api` · `JWT_SECRET` = el mismo del backend.
