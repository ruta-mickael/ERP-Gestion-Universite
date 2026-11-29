import { FiliereItem, FiliereNiveauItem, NiveauItem } from './filiere.model';

export const INITIAL_MOCK_FILIERES: FiliereItem[] = [
  {
    id: 'fil-gl',
    code: 'GL',
    nom: 'Génie Logiciel & IA',
    description: 'Développement logiciel, architecture distribuée et intelligence artificielle.',
    dateCreation: '2025-09-01T08:00:00Z',
    dateModification: '2026-01-10T09:00:00Z'
  },
  {
    id: 'fil-sr',
    code: 'SR',
    nom: 'Systèmes & Réseaux',
    description: 'Administration systèmes, cloud computing et cybersécurité.',
    dateCreation: '2025-09-01T08:00:00Z',
    dateModification: '2025-09-01T08:00:00Z'
  },
  {
    id: 'fil-med',
    code: 'MED',
    nom: 'Médecine Générale',
    description: 'Sciences médicales fondamentales et stages cliniques hospitaliers.',
    dateCreation: '2025-09-01T08:00:00Z',
    dateModification: '2025-09-01T08:00:00Z'
  },
  {
    id: 'fil-com',
    code: 'COM',
    nom: 'Commerce International',
    description: 'Gestion commerciale, finance internationale et logistique.',
    dateCreation: '2025-09-01T08:00:00Z',
    dateModification: '2025-09-01T08:00:00Z'
  },
  {
    id: 'fil-dr',
    code: 'DR',
    nom: 'Droit Public',
    description: 'Droit administratif, droit constitutionnel et gouvernance publique.',
    dateCreation: '2025-09-01T08:00:00Z',
    dateModification: '2025-09-01T08:00:00Z'
  }
];

export const INITIAL_MOCK_NIVEAUX: NiveauItem[] = [
  {
    id: 'niv-l1',
    code: 'L1',
    nom: 'Licence 1',
    ordre: 1,
    cycle: 'Licence',
    dateCreation: '2025-09-01T08:00:00Z',
    dateModification: '2025-09-01T08:00:00Z'
  },
  {
    id: 'niv-l2',
    code: 'L2',
    nom: 'Licence 2',
    ordre: 2,
    cycle: 'Licence',
    dateCreation: '2025-09-01T08:00:00Z',
    dateModification: '2025-09-01T08:00:00Z'
  },
  {
    id: 'niv-l3',
    code: 'L3',
    nom: 'Licence 3',
    ordre: 3,
    cycle: 'Licence',
    dateCreation: '2025-09-01T08:00:00Z',
    dateModification: '2025-09-01T08:00:00Z'
  },
  {
    id: 'niv-m1',
    code: 'M1',
    nom: 'Master 1',
    ordre: 4,
    cycle: 'Master',
    dateCreation: '2025-09-01T08:00:00Z',
    dateModification: '2025-09-01T08:00:00Z'
  },
  {
    id: 'niv-m2',
    code: 'M2',
    nom: 'Master 2',
    ordre: 5,
    cycle: 'Master',
    dateCreation: '2025-09-01T08:00:00Z',
    dateModification: '2025-09-01T08:00:00Z'
  }
];

export const INITIAL_MOCK_FILIERE_NIVEAUX: FiliereNiveauItem[] = [
  { id: 'fn-1', filiereId: 'fil-gl', niveauId: 'niv-l1', libelleAffiche: 'GL - Licence 1', dateCreation: '2025-09-05T08:00:00Z' },
  { id: 'fn-2', filiereId: 'fil-gl', niveauId: 'niv-l2', libelleAffiche: 'GL - Licence 2', dateCreation: '2025-09-05T08:00:00Z' },
  { id: 'fn-3', filiereId: 'fil-gl', niveauId: 'niv-l3', libelleAffiche: 'GL - Licence 3', dateCreation: '2025-09-05T08:00:00Z' },
  { id: 'fn-4', filiereId: 'fil-gl', niveauId: 'niv-m1', libelleAffiche: 'GL - Master 1', dateCreation: '2025-09-05T08:00:00Z' },
  { id: 'fn-5', filiereId: 'fil-sr', niveauId: 'niv-l3', libelleAffiche: 'SR - Licence 3', dateCreation: '2025-09-05T08:00:00Z' },
  { id: 'fn-6', filiereId: 'fil-sr', niveauId: 'niv-m2', libelleAffiche: 'SR - Master 2', dateCreation: '2025-09-05T08:00:00Z' },
  { id: 'fn-7', filiereId: 'fil-med', niveauId: 'niv-l1', libelleAffiche: 'MED - PCEM 1', dateCreation: '2025-09-05T08:00:00Z' },
  { id: 'fn-8', filiereId: 'fil-med', niveauId: 'niv-l2', libelleAffiche: 'MED - PCEM 2', dateCreation: '2025-09-05T08:00:00Z' },
  { id: 'fn-9', filiereId: 'fil-com', niveauId: 'niv-l1', libelleAffiche: 'COM - Licence 1', dateCreation: '2025-09-05T08:00:00Z' },
  { id: 'fn-10', filiereId: 'fil-dr', niveauId: 'niv-l3', libelleAffiche: 'DR - Licence 3', dateCreation: '2025-09-05T08:00:00Z' }
];
