import { Evento } from './evento.model';
import { Usuario } from './usuario.model';

// Estructuras tal como las devuelve el backend (relaciones EAGER anidadas).

export interface ZonaCompra {
  id: number;
  nombre: string;
  capacidad?: number;
  descripcion?: string;
  evento: Evento;
}

export interface TipoEntradaCompra {
  id: number;
  nombre: string;
  precio: number;
  cantidadTotal?: number;
  estado?: string;
  etapa?: string;
  fechaInicio?: string;
  fechaFin?: string;
  zona: ZonaCompra;
}

export interface Compra {
  id: number;
  fechaCompra: string;
  total: number;
  estado: string; // PENDIENTE | PAGADA
  referencia: string;
  usuario?: Usuario;
}

export interface DetalleCompra {
  id: number;
  cantidad: number;
  precioUnitario: number;
  subtotal: number;
  compra: Compra;
  tipoEntrada: TipoEntradaCompra;
}

export interface Entrada {
  id: number;
  codigoQr: string;
  estado: string; // EMITIDA | UTILIZADA | ANULADA
  fechaEmision: string;
  fechaUso?: string | null;
  detalleCompra?: DetalleCompra;
}

export interface Pago {
  id: number;
  monto: number;
  metodoPago: string;
  estado: string; // PENDIENTE | APROBADO | RECHAZADO
  referenciaPago: string;
  fechaPago?: string | null;
  compra?: Compra;
}
