import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { TipoEntrada } from '../models/tipoEntrada';

@Injectable({ providedIn: 'root' })
export class TipoEntradaService {
  private readonly apiUrl = 'https://styket-backend.onrender.com/api/tipos-entrada';

  constructor(private http: HttpClient) {}

  listarPorZona(zonaId: number): Observable<TipoEntrada[]> {
    return this.http.get<TipoEntrada[]>(`${this.apiUrl}/zona/${zonaId}`);
  }

  crear(tipo: TipoEntrada): Observable<TipoEntrada> {
    return this.http.post<TipoEntrada>(this.apiUrl, tipo);
  }

  actualizar(id: number, tipo: TipoEntrada): Observable<TipoEntrada> {
    return this.http.put<TipoEntrada>(`${this.apiUrl}/${id}`, tipo);
  }

  eliminar(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}