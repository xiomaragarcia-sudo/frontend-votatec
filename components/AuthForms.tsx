'use client';

import Link from 'next/link';
import { useActionState } from 'react';
import { login, register, type AuthState } from '@/app/actions/auth';

function Error({ msg }: { msg?: string }) {
  if (!msg) return null;
  return <p role="alert" className="rounded-xl bg-red-50 px-3.5 py-2.5 text-sm text-red-700 ring-1 ring-red-200">{msg}</p>;
}

export function LoginForm({ next }: { next?: string }) {
  const [state, action, pending] = useActionState<AuthState, FormData>(login, {});
  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="next" value={next || ''} />
      <div>
        <label className="etiqueta" htmlFor="usuario">DNI o email</label>
        <input id="usuario" name="usuario" className="input" defaultValue={state.values?.usuario} autoComplete="username" placeholder="70000003 o tu@correo.com" />
      </div>
      <div>
        <label className="etiqueta" htmlFor="password">Contraseña</label>
        <input id="password" name="password" type="password" className="input" autoComplete="current-password" />
      </div>
      <Error msg={state.error} />
      <button disabled={pending} className="btn-primario w-full">{pending ? 'Ingresando…' : 'Ingresar'}</button>
      <p className="text-center text-sm text-slate-600">
        ¿Eres estudiante y no tienes cuenta?{' '}
        <Link href={`/registro${next ? `?next=${encodeURIComponent(next)}` : ''}`} className="font-semibold text-marca hover:underline">Regístrate</Link>
      </p>
    </form>
  );
}

export function RegistroForm({ next, carreras }: { next?: string; carreras: string[] }) {
  const [state, action, pending] = useActionState<AuthState, FormData>(register, {});
  const v = state.values || {};
  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="next" value={next || ''} />
      <div>
        <label className="etiqueta" htmlFor="nombre">Nombre completo</label>
        <input id="nombre" name="nombre" className="input" defaultValue={v.nombre} autoComplete="name" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="etiqueta" htmlFor="dni">DNI</label>
          <input id="dni" name="dni" className="input" defaultValue={v.dni} inputMode="numeric" maxLength={8} placeholder="8 dígitos" />
        </div>
        <div>
          <label className="etiqueta" htmlFor="password">Contraseña</label>
          <input id="password" name="password" type="password" className="input" autoComplete="new-password" placeholder="Mínimo 6" />
        </div>
      </div>
      <div>
        <label className="etiqueta" htmlFor="email">Email</label>
        <input id="email" name="email" type="email" className="input" defaultValue={v.email} autoComplete="email" />
      </div>
      <div>
        <label className="etiqueta" htmlFor="carrera">Carrera</label>
        <select id="carrera" name="carrera" className="input" defaultValue={v.carrera || ''}>
          <option value="" disabled>Selecciona tu carrera</option>
          {carreras.map((c) => <option key={c}>{c}</option>)}
        </select>
      </div>
      <Error msg={state.error} />
      <button disabled={pending} className="btn-primario w-full">{pending ? 'Creando cuenta…' : 'Crear cuenta y continuar'}</button>
      <p className="text-center text-sm text-slate-600">
        ¿Ya tienes cuenta?{' '}
        <Link href={`/login${next ? `?next=${encodeURIComponent(next)}` : ''}`} className="font-semibold text-marca hover:underline">Ingresa</Link>
      </p>
    </form>
  );
}
