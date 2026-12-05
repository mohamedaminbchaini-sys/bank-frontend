import { Compte } from './compte';

export interface CarteBancaire {
  id?: number;
  numero: string;
  expiration: string;
  statut: string;
  compte?: Compte | null;
}
