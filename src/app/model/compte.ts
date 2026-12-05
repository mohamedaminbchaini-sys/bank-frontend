import { Agence } from './agence';
import { Client } from './client';

export type CompteType = 'COURANT' | 'EPARGNE';
export type CompteStatut = 'ACTIF' | 'BLOQUE';

export interface Compte {
  id?: number;
  numero: string;
  solde: number;
  type: CompteType;
  statut: CompteStatut;
  client?: Client | null;
  agence?: Agence | null;
}
