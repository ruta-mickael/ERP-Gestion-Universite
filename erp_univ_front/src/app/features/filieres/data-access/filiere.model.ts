export type CycleNiveau = 'Licence' | 'Master' | 'Doctorat';

export interface FiliereItem {
  id: string;
  code: string;
  nom: string;
  description?: string | null;
  dateCreation: string;
  dateModification: string;
}

export interface CreateFiliereRequest {
  code: string;
  nom: string;
  description?: string | null;
}

export interface UpdateFiliereRequest {
  code: string;
  nom: string;
  description?: string | null;
}

export interface NiveauItem {
  id: string;
  code: string;
  nom: string;
  ordre: number;
  cycle: CycleNiveau;
  dateCreation: string;
  dateModification: string;
}

export interface CreateNiveauRequest {
  code: string;
  nom: string;
  ordre: number;
  cycle: CycleNiveau;
}

export interface UpdateNiveauRequest {
  code: string;
  nom: string;
  ordre: number;
  cycle: CycleNiveau;
}

export interface FiliereNiveauItem {
  id: string;
  filiereId: string;
  niveauId: string;
  libelleAffiche?: string | null;
  dateCreation: string;
}

export interface CreateFiliereNiveauRequest {
  filiereId: string;
  niveauId: string;
  libelleAffiche?: string | null;
}
