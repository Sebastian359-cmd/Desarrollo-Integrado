export interface Evento {
  id?: number;
  nombreEvento: string;
  fechaInicio: string;
  fechaFin: string;
  lugar: string;
  tipoEvento: string;
  aforo: number;
  imagen?: string;
  descripcion?: string;
  precio?: number;
  estado: 'PROGRAMADO' | 'FINALIZADO' | 'CANCELADO';
}