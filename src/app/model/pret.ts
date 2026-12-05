import { Client } from './client';
import { Employe } from './employe';

export interface Pret {
  id?: number;
  montant: number;
  duree: number;
  taux: number;
  statut: string;
  client?: Client | null;
  employe?: Employe | null;
}
