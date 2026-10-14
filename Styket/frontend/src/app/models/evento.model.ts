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
  precio?: number; // opcional: solo se muestra si el backend lo envía
}