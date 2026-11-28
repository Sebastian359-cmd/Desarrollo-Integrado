export interface TipoEntrada {
  id?: number;
  nombre: string;
  precio: number;
  cantidadTotal: number;
  estado: string;      
  etapa: string;       
  fechaInicio: string; 
  fechaFin: string;    
  zona: { id: number };
}