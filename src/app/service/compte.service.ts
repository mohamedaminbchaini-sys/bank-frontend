import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Compte } from '../model/compte';
import { Transaction } from '../model/transaction';
import { API_BASE_URL } from './api';

@Injectable({ providedIn: 'root' })
export class CompteService {
  private readonly http = inject(HttpClient);
  private readonly url = `${API_BASE_URL}/comptes`;

  getAll(): Observable<Compte[]> {
    return this.http.get<Compte[]>(this.url);
  }

  getById(id: number): Observable<Compte> {
    return this.http.get<Compte>(`${this.url}/${id}`);
  }

  create(compte: Compte): Observable<Compte> {
    return this.http.post<Compte>(this.url, compte);
  }

  update(id: number, compte: Compte): Observable<Compte> {
    return this.http.put<Compte>(`${this.url}/${id}`, compte);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`);
  }

  depot(id: number, montant: number): Observable<Transaction> {
    const params = new HttpParams().set('montant', String(montant));
    return this.http.post<Transaction>(`${this.url}/${id}/depot`, null, { params });
  }

  retrait(id: number, montant: number): Observable<Transaction> {
    const params = new HttpParams().set('montant', String(montant));
    return this.http.post<Transaction>(`${this.url}/${id}/retrait`, null, { params });
  }

  virement(source: number, destination: number, montant: number): Observable<Transaction> {
    const params = new HttpParams()
      .set('source', String(source))
      .set('destination', String(destination))
      .set('montant', String(montant));
    return this.http.post<Transaction>(`${this.url}/virement`, null, { params });
  }

  getSoldeSuperieur(montant: number): Observable<Compte[]> {
    const params = new HttpParams().set('montant', String(montant));
    return this.http.get<Compte[]>(`${this.url}/solde-superieur`, { params });
  }

  getTransactions(id: number): Observable<Transaction[]> {
    return this.http.get<Transaction[]>(`${this.url}/${id}/transactions`);
  }
}
