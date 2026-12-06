export type TypeEtablissement = 'public' | 'prive';
export type StatutEtablissement = 'actif' | 'inactif' | 'suspendu';

// Correspond à GetAllEtablissementResponse (backend)
export interface EtablissementItem {
  id: string;
  nom: string;
  sigle: string;
  type: TypeEtablissement;
  code:string,
  email: string;
  telephone: string;
  adresse: string;
  ville: string;
  pays: string;
  codePostal?: string | null;
  siteWeb?: string | null;
  logo?: string | null;
  description?: string | null;
  nombreProf: number;
  nombreEtu: number;
  nombreFilieres:number,
  statut: StatutEtablissement;
  dateCreation: string;
  dateModification: string;
}

export interface CreateEtablissementRequest {
  nom: string;
  sigle: string;
  code :string;
  type: TypeEtablissement;
  email: string;
  telephone: string;
  adresse: string;
  ville: string;
  pays: string;
  codePostal?: string | null;
  siteWeb?: string | null;
  logo?: string | null;
  description?: string | null;
  statut?: StatutEtablissement;
}

export interface UpdateEtablissementRequest {
  nom: string;
  type: TypeEtablissement;
  email: string;
  sigle: string;
  telephone: string;
  adresse: string;
  ville: string;
  pays: string;
  codePostal?: string | null;
  siteWeb?: string | null;
  logo?: string | null;
  description?: string | null;
  statut: StatutEtablissement;
}

export interface PagedEtablissementsResponse {
  elements: EtablissementItem[];
  page: number;
  taillePage: number;
  totalElements: number;
  totalPages: number;
  aPagePrecedente: boolean;
  aPageSuivante: boolean;
}

export interface GetAllEtablissementsFilter {
  recherche?: string;
  statut?: string;
  ville?: string;
  champTri?: string;
  triDecroissant?: boolean;
  page?: number;
  taillePage?: number;
}

export interface StatEtablissementResponse {
  totalEtablissement: number;
  totalActifs: number;
  totalEtudiant: number;
  totalInactifOuSupendus: number;
}