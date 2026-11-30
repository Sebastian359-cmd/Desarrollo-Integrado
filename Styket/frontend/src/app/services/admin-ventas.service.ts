
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface CompraAdmin {
  id: number;
  comprador: string;
  correo: string;
  fechaCompra: string;
  cantidadEntradas: number;
  total: number;
  estado: string;
  referencia: string;
}

export interface PagoAdmin {
  id: number;
  compraId: number;
  comprador: string;
  metodoPago: string;
  monto: number;
  referenciaPago: string;
  fechaPago: string | null;
  estado: string;
}

export interface EntradaAdmin {
  id: number;
  codigoQr: string;
  evento: string;
  comprador: string;
  tipoEntrada: string;
  zona: string;
  fechaEmision: string;
  fechaUso: string | null;
  estado: string;
}

@Injectable({
  providedIn: 'root'
})
export class AdminVentasService {

  private apiUrl = 'https://styket-backend.onrender.com/api/admin/ventas';

  constructor(private http: HttpClient) {}

  listarCompras(): Observable<CompraAdmin[]> {
    return this.http.get<CompraAdmin[]>(`${this.apiUrl}/compras`);
  }

  listarPagos(): Observable<PagoAdmin[]> {
    return this.http.get<PagoAdmin[]>(`${this.apiUrl}/pagos`);
  }

  listarEntradas(): Observable<EntradaAdmin[]> {
    return this.http.get<EntradaAdmin[]>(`${this.apiUrl}/entradas`);
  }
}
