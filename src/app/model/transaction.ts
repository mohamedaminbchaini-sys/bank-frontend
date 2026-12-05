import { Compte } from './compte';

export interface Transaction {
  id?: number;
  montant: number;
  type: string;
  date: string;
  compteSource?: Compte | null;
  compteDestination?: Compte | null;
}
