export interface Zona {
  id?: number;
  nombre: string;
  capacidad: number;
  descripcion?: string;
  evento: { id: number };
}