export type Role = 'ADMIN' | 'ELECTOR' | 'PERSONERO';
export type Estado = 'BORRADOR' | 'ABIERTA' | 'CERRADA' | 'PUBLICADA';

export interface SessionUser {
  id: number;
  nombre: string;
  email: string;
  role: Role;
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export interface Candidato {
  id?: number;
  nombre: string;
  cargo: string;
  carrera?: string | null;
}

export interface Lista {
  id: number;
  numero: number;
  nombre: string;
  siglas: string;
  simbolo: string;
  color: string;
  propuesta?: string | null;
  candidatos?: Candidato[];
}

export interface Eleccion {
  id: number;
  titulo: string;
  descripcion?: string | null;
  fechaInicio: string;
  fechaFin: string;
  estado: Estado;
  listas: Lista[];
  padronTotal?: number;
  votaron?: number;
}

export interface Participacion {
  padronTotal: number;
  votaron: number;
  pendientes: number;
  porcentaje: number;
  lineaTiempo: { hora: string; votos: number; acumulado: number }[];
}

export interface ListaResultado extends Lista {
  votos: number;
  porcentajeValidos: number;
  porcentajeEmitidos: number;
}

export interface Resultados {
  eleccion: Pick<Eleccion, 'id' | 'titulo' | 'estado' | 'fechaInicio' | 'fechaFin'>;
  participacion: Participacion;
  conteoVisible: boolean;
  esOficial?: boolean;
  totales?: { emitidos: number; validos: number; blancos: number; nulos: number; porcentajeBlancos: number; porcentajeNulos: number };
  listas?: ListaResultado[];
  ganador?: { id: number; nombre: string; siglas: string; votos: number; porcentajeValidos: number } | null;
  empate?: boolean;
  porCarrera?: { carrera: string; total: number; blancos: number; nulos: number; listas: Record<string, number> }[];
  acta?: { fechaEscrutinio: string; integridadOk: boolean; firmas: number; observaciones: number } | null;
  actualizado: string;
}
