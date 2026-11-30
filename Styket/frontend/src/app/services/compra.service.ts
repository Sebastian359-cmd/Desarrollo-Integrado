import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Compra, DetalleCompra, Entrada, Pago, TipoEntradaCompra } from '../models/compra.model';

// Consume los endpoints de compra, detalle, pago y entradas que ya existen en el backend.
@Injectable({ providedIn: 'root' })
export class CompraService {
  private readonly api = 'https://styket-backend.onrender.com/api';

  constructor(private http: HttpClient) {}

  // ── Flujo de compra ──

  crearCompra(usuarioId: number): Observable<Compra> {
    return this.http.post<Compra>(`${this.api}/compras`, { usuario: { id: usuarioId }, total: 0 });
  }

  agregarDetalle(compraId: number, tipoEntradaId: number, cantidad: number): Observable<DetalleCompra> {
    return this.http.post<DetalleCompra>(`${this.api}/detalles-compra`, {
      compra: { id: compraId },
      tipoEntrada: { id: tipoEntradaId },
      cantidad,
    });
  }

  registrarPago(compraId: number, monto: number, metodoPago: string): Observable<Pago> {
    return this.http.post<Pago>(`${this.api}/pagos`, { compra: { id: compraId }, monto, metodoPago });
  }

  confirmarPago(pagoId: number): Observable<Pago> {
    return this.http.post<Pago>(`${this.api}/pagos/${pagoId}/confirmar`, {});
  }

  eliminarDetalle(detalleId: number): Observable<void> {
    return this.http.delete<void>(`${this.api}/detalles-compra/${detalleId}`);
  }

  eliminarCompra(compraId: number): Observable<void> {
    return this.http.delete<void>(`${this.api}/compras/${compraId}`);
  }

  // ── Consultas ──

  tiposPorZona(zonaId: number): Observable<TipoEntradaCompra[]> {
    return this.http.get<TipoEntradaCompra[]>(`${this.api}/tipos-entrada/zona/${zonaId}`);
  }

  comprasDeUsuario(usuarioId: number): Observable<Compra[]> {
    return this.http.get<Compra[]>(`${this.api}/compras/usuario/${usuarioId}`);
  }

  detallesDeCompra(compraId: number): Observable<DetalleCompra[]> {
    return this.http.get<DetalleCompra[]>(`${this.api}/detalles-compra/compra/${compraId}`);
  }

  entradasDeDetalle(detalleId: number): Observable<Entrada[]> {
    return this.http.get<Entrada[]>(`${this.api}/entradas/detalle/${detalleId}`);
  }

  pagosDeCompra(compraId: number): Observable<Pago[]> {
    return this.http.get<Pago[]>(`${this.api}/pagos/compra/${compraId}`);
  }

  // ── Para el dashboard del administrador ──

  listarCompras(): Observable<Compra[]> {
    return this.http.get<Compra[]>(`${this.api}/compras`);
  }

  listarDetalles(): Observable<DetalleCompra[]> {
    return this.http.get<DetalleCompra[]>(`${this.api}/detalles-compra`);
  }
}
