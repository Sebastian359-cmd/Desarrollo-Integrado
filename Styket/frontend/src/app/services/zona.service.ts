import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Zona } from '../models/zona.model';

@Injectable({ providedIn: 'root' })
export class ZonaService {
  private readonly apiUrl = 'https://styket-backend.onrender.com/api/zonas';

  constructor(private http: HttpClient) {}

  listarPorEvento(eventoId: number): Observable<Zona[]> {
    return this.http.get<Zona[]>(`${this.apiUrl}/evento/${eventoId}`);
  }

  crear(zona: Zona): Observable<Zona> {
    return this.http.post<Zona>(this.apiUrl, zona);
  }

  actualizar(id: number, zona: Zona): Observable<Zona> {
    return this.http.put<Zona>(`${this.apiUrl}/${id}`, zona);
  }

  eliminar(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}