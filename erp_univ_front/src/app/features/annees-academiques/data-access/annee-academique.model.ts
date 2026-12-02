export interface AnneeAcademiqueItem {
  id: string;
  libelle: string;
  dateDebut: string; // YYYY-MM-DD
  dateFin: string; // YYYY-MM-DD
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

export interface UpdateAnneeAcademiqueRequest {
  libelle: string;
  dateDebut: string;
  dateFin: string;
}

export interface GetAllAnneesAcademiquesFilter {
  recherche?: string;
  estActive?: 'toutes' | 'active' | 'inactive';
}
