export type StatutEtablissement = 'actif' | 'inactif' | 'suspendu' | 'Actif' | 'Inactif' | 'Suspendu';

export type TypeEtablissement = 
  | 'Université Centrale' 
  | 'Faculté' 
  | 'Institut Supérieur' 
  | 'École Doctorale' 
  | 'Campus Régional';

export interface EtablissementItem {
  id: string;
  nom: string;
  adresse: string;
  codePostal: string;
  ville: string;
  pays: string;
  telephone: string;
  email: string;
  siteWeb?: string | null;
  logo?: string | null;
  sigle?: string | null;
  description?: string | null;
  statut: StatutEtablissement;
  type?: TypeEtablissement;
  responsableNom?: string;
  responsableTitre?: string;
  nombreEtudiants?: number;
  nombreFilieres?: number;
  capaciteAccueil?: number;
  anneeFondation?: number;
  dateCreation: string;
  dateModification: string;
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

export interface CreateEtablissementRequest {
  nom: string;
  adresse: string;
  codePostal: string;
  ville: string;
  pays: string;
  telephone: string;
  email: string;
  siteWeb?: string | null;
  logo?: string | null;
  sigle?: string | null;
  description?: string | null;
  statut?: StatutEtablissement;
  type?: TypeEtablissement;
  responsableNom?: string;
  responsableTitre?: string;
  capaciteAccueil?: number;
}

export interface UpdateEtablissementRequest {
  nom: string;
  adresse: string;
  codePostal: string;
  ville: string;
  pays: string;
  telephone: string;
  email: string;
  siteWeb?: string | null;
  logo?: string | null;
  sigle?: string | null;
  description?: string | null;
  statut?: StatutEtablissement;
  type?: TypeEtablissement;
  responsableNom?: string;
  responsableTitre?: string;
  capaciteAccueil?: number;
}
