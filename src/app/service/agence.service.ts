import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Agence } from '../model/agence';
import { API_BASE_URL } from './api';

@Injectable({ providedIn: 'root' })
export class AgenceService {
  private readonly http = inject(HttpClient);
  private readonly url = `${API_BASE_URL}/agences`;

  getAll(): Observable<Agence[]> {
    return this.http.get<Agence[]>(this.url);
  }

  getById(id: number): Observable<Agence> {
    return this.http.get<Agence>(`${this.url}/${id}`);
  }

  create(agence: Agence): Observable<Agence> {
    return this.http.post<Agence>(this.url, agence);
  }

  update(id: number, agence: Agence): Observable<Agence> {
    return this.http.put<Agence>(`${this.url}/${id}`, agence);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`);
  }
}
