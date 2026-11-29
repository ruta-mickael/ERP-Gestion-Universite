export type StatutEtudiant = 'Actif' | 'Inactif' | 'Diplome' | 'Abandonne';
export type StatutScolarite = 'A_JOUR' | 'IMPAYE';
export type RoleParent = 'Pere' | 'Mere' | 'Tuteur';

export interface ParentEtudiantItem {
  id?: string;
  nom: string;
  prenom?: string | null;
  numeroTelephone: string;
  profession: string;
  role: RoleParent;
  email?: string | null;
}

export interface EtudiantItem {
  id: string;
  matricule: string;
  nom: string;
  prenom: string | null;
  dateNaissance: string; // YYYY-MM-DD
  lieuNaissance: string;
  numeroCin: string | null;
  numeroTelephone: string;
  email: string;
  statut: StatutEtudiant;
  statutScolarite?: StatutScolarite;
  filiere?: string;
  niveau?: string;
  parents: ParentEtudiantItem[];
  dateCreation: string;
  dateModification: string;
}

export interface CreateEtudiantRequest {
  nom: string;
  prenom?: string | null;
  dateNaissance: string;
  lieuNaissance: string;
  numeroTelephone: string;
  email: string;
  numeroCin?: string | null;
  parents?: ParentEtudiantItem[];
}

export interface UpdateEtudiantRequest {
  nom: string;
  prenom?: string | null;
  dateNaissance: string;
  lieuNaissance: string;
  numeroCin?: string | null;
  numeroTelephone: string;
  email: string;
}

export interface GetAllEtudiantsFilter {
  recherche?: string;
  statut?: 'tous' | StatutEtudiant;
  filiere?: string;
  niveau?: string;
  statutScolarite?: 'tous' | StatutScolarite;
  page?: number;
  taillePage?: number;
}

export interface PagedEtudiantsResponse {
  elements: EtudiantItem[];
  page: number;
  taillePage: number;
  totalElements: number;
  totalPages: number;
  aPagePrecedente: boolean;
  aPageSuivante: boolean;
}
