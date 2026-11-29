import { AnneeAcademiqueItem } from './annee-academique.model';

export const INITIAL_MOCK_ANNEES_ACADEMIQUES: AnneeAcademiqueItem[] = [
  {
    id: 'aa-2025-2026',
    libelle: '2025-2026',
    dateDebut: '2025-10-01',
    dateFin: '2026-07-31',
    estActive: true,
    dateCreation: '2025-08-15T08:00:00Z',
    dateModification: '2025-10-01T08:00:00Z'
  },
  {
    id: 'aa-2024-2025',
    libelle: '2024-2025',
    dateDebut: '2024-10-07',
    dateFin: '2025-07-25',
    estActive: false,
    dateCreation: '2024-08-20T09:00:00Z',
    dateModification: '2025-08-01T10:00:00Z'
  },
  {
    id: 'aa-2023-2024',
    libelle: '2023-2024',
    dateDebut: '2023-10-09',
    dateFin: '2024-07-20',
    estActive: false,
    dateCreation: '2023-09-01T08:30:00Z',
    dateModification: '2024-07-30T15:00:00Z'
  },
  {
    id: 'aa-2026-2027',
    libelle: '2026-2027',
    dateDebut: '2026-10-05',
    dateFin: '2027-07-30',
    estActive: false,
    dateCreation: '2026-03-01T10:00:00Z',
    dateModification: '2026-03-01T10:00:00Z'
  }
];
