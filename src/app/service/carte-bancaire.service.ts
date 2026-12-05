import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { CarteBancaire } from '../model/carte-bancaire';
import { API_BASE_URL } from './api';

@Injectable({ providedIn: 'root' })
export class CarteBancaireService {
  private readonly http = inject(HttpClient);
  private readonly url = `${API_BASE_URL}/cartes`;

  getAll(): Observable<CarteBancaire[]> {
    return this.http.get<CarteBancaire[]>(this.url);
  }

  getById(id: number): Observable<CarteBancaire> {
    return this.http.get<CarteBancaire>(`${this.url}/${id}`);
  }

  create(carte: CarteBancaire): Observable<CarteBancaire> {
    return this.http.post<CarteBancaire>(this.url, carte);
  }

  update(id: number, carte: CarteBancaire): Observable<CarteBancaire> {
    return this.http.put<CarteBancaire>(`${this.url}/${id}`, carte);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`);
  }
}
