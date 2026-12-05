import { api } from '@/lib/session';
import { fechaLarga } from '@/lib/format';

interface Registro { id: number; usuario: string; accion: string; detalle: string; ip: string; createdAt: string }

const ICONOS: Record<string, string> = {
  VOTO_EMITIDO: '🗳️', LOGIN: '🔑', REGISTRO: '🎓', CAMBIO_ESTADO: '🔁', URNA_EN_CERO: '🔐', ESCRUTINIO: '📄',
  ACTA_FIRMADA: '✍️', CAMBIO_ROL: '👤', LISTA_CREADA: '➕', ELECCION_CREADA: '🆕',
};

export default async function AuditoriaPage() {
  const { body } = await api<Registro[]>('/auditoria?limit=200');
  const registros = body?.data || [];
  return (
    <div>
      <h1 className="mb-1 text-3xl font-bold tracking-tight text-tinta">Bitácora de auditoría</h1>
      <p className="mb-4 text-sm text-slate-600">Registro de solo lectura. Los votos aparecen como “VOTO_EMITIDO” sin indicar la opción elegida.</p>
      <div className="tarjeta overflow-x-auto">
        <table className="w-full min-w-[640px] text-sm">
          <thead>
            <tr className="border-b border-slate-200 text-left text-slate-500">
              <th className="px-4 py-2 font-medium">Fecha</th><th className="px-4 py-2 font-medium">Acción</th>
              <th className="px-4 py-2 font-medium">Detalle</th><th className="px-4 py-2 font-medium">Usuario</th>
            </tr>
          </thead>
          <tbody>
            {registros.map((r) => (
              <tr key={r.id} className="border-b border-slate-100 last:border-0">
                <td className="whitespace-nowrap px-4 py-2 text-slate-500">{fechaLarga(r.createdAt)}</td>
                <td className="px-4 py-2 font-semibold text-slate-800"><span aria-hidden>{ICONOS[r.accion] || '•'}</span> {r.accion}</td>
                <td className="px-4 py-2 text-slate-600">{r.detalle}</td>
                <td className="px-4 py-2 text-slate-600">{r.usuario}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {!registros.length && <p className="p-6 text-sm text-slate-500">Sin registros.</p>}
      </div>
    </div>
  );
}
