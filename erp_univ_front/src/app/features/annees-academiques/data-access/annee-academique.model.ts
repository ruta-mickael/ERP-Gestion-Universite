export interface AnneeAcademiqueItem {
  id: string;
  libelle: string;
  dateDebut: string;
  dateFin: string;
  estActive: boolean;
  dateCreation: string;
  dateModification: string;
}


export interface CreateAnneeAcademiqueRequest {
  libelle: string;
  dateDebut: string;
  dateFin: string;
  estActive?: boolean;
}

export interface CreateAnneeAcademiqueResponse {
  id: string;
  libelle: string;
  dateDebut: string;
  dateFin: string;
  estActive: boolean;
  dateCreation: string;
}

export interface UpdateAnneeAcademiqueRequest {
  libelle: string;
  dateDebut: string;
  dateFin: string;
}

export interface GetAllAnneesAcademiquesFilter {
  recherche?: string;
  estActive?: 'toutes' | 'active' | 'inactive';
}

export interface StatAnneeAcademiqueResponse {
  annee_active: string;
  total_inactive: number;
  total_annee: number;
  duree_active: number;
}
