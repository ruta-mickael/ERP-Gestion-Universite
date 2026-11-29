export type TypeContratProfesseur = 'titulaire' | 'vacataire';

export interface ProfesseurItem {
  id: string;
  matricule: string;
  nom: string;
  prenom: string | null;
  typeContrat: TypeContratProfesseur;
  numeroTelephone: string;
  email: string | null;
  numeroCin: string;
  dateNaissance: string; // Format YYYY-MM-DD (DateOnly .NET)
  lieuNaissance: string;
  dateCreation: string;
  dateModification: string;
}

export interface CreateProfesseurRequest {
  nom: string;
  prenom?: string | null;
  typeContrat: TypeContratProfesseur;
  dateNaissance: string;
  lieuNaissance: string;
  numeroTelephone: string;
  email?: string | null;
  numeroCin: string;
}

export interface UpdateProfesseurRequest {
  nom: string;
  prenom?: string | null;
  typeContrat: TypeContratProfesseur;
  dateNaissance: string;
  lieuNaissance: string;
  numeroTelephone: string;
  email?: string | null;
  numeroCin: string;
}

export interface GetAllProfesseursFilter {
  recherche?: string;
  filtreContrat?: 'tous' | TypeContratProfesseur;
  triDate?: 'recent' | 'ancien';
  page?: number;
  taillePage?: number;
}

export interface PagedProfesseursResponse {
  elements: ProfesseurItem[];
  page: number;
  taillePage: number;
  totalElements: number;
  totalPages: number;
  aPagePrecedente: boolean;
  aPageSuivante: boolean;
}
