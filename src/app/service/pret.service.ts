import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Pret } from '../model/pret';
import { API_BASE_URL } from './api';

@Injectable({ providedIn: 'root' })
export class PretService {
  private readonly http = inject(HttpClient);
  private readonly url = `${API_BASE_URL}/prets`;

  getAll(): Observable<Pret[]> {
    return this.http.get<Pret[]>(this.url);
  }

  getById(id: number): Observable<Pret> {
    return this.http.get<Pret>(`${this.url}/${id}`);
  }

  create(pret: Pret): Observable<Pret> {
    return this.http.post<Pret>(this.url, pret);
  }

  update(id: number, pret: Pret): Observable<Pret> {
    return this.http.put<Pret>(`${this.url}/${id}`, pret);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`);
  }

  getEnAttente(): Observable<Pret[]> {
    return this.http.get<Pret[]>(`${this.url}/en-attente`);
  }
}
