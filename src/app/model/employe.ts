import { Agence } from './agence';

export interface Employe {
  id?: number;
  nom: string;
  email: string;
  poste: string;
  agence?: Agence | null;
}
