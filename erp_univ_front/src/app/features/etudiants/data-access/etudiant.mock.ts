import { EtudiantItem } from './etudiant.model';

export const INITIAL_MOCK_ETUDIANTS: EtudiantItem[] = [
  {
    id: 'etu-001',
    matricule: 'ETU-2026-001',
    nom: 'RAKOTOARISOA',
    prenom: 'Tahina Lucas',
    dateNaissance: '2004-05-14',
    lieuNaissance: 'Antananarivo',
    numeroCin: '101 251 088 412',
    numeroTelephone: '+261 34 12 889 01',
    email: 'tahina.rakotoarisoa@etu.univ-tana.mg',
    statut: 'Actif',
    statutScolarite: 'A_JOUR',
    filiere: 'Génie Logiciel & IA',
    niveau: 'L3',
    parents: [
      {
        nom: 'RAKOTOARISOA',
        prenom: 'Jean',
        numeroTelephone: '+261 34 10 223 44',
        profession: 'Ingénieur Civil',
        role: 'Pere',
        email: 'jean.rakotoarisoa@gmail.com'
      }
    ],
    dateCreation: '2026-01-12T08:00:00Z',
    dateModification: '2026-02-10T10:15:00Z'
  },
  {
    id: 'etu-002',
    matricule: 'ETU-2026-002',
    nom: 'ANDRIAMAMPIONONA',
    prenom: 'Mialy Fitia',
    dateNaissance: '2005-09-22',
    lieuNaissance: 'Antsirabe',
    numeroCin: '110 042 019 331',
    numeroTelephone: '+261 32 45 771 19',
    email: 'mialy.andria@etu.univ-tana.mg',
    statut: 'Actif',
    statutScolarite: 'IMPAYE',
    filiere: 'Médecine Générale',
    niveau: 'L2',
    parents: [
      {
        nom: 'ANDRIAMAMPIONONA',
        prenom: 'Vololona',
        numeroTelephone: '+261 33 11 554 02',
        profession: 'Pharmacienne',
        role: 'Mere',
        email: null
      }
    ],
    dateCreation: '2026-01-15T09:30:00Z',
    dateModification: '2026-01-15T09:30:00Z'
  },
  {
    id: 'etu-003',
    matricule: 'ETU-2024-045',
    nom: 'RASOAMANANA',
    prenom: 'Koloina',
    dateNaissance: '2002-11-03',
    lieuNaissance: 'Fianarantsoa',
    numeroCin: '301 098 055 210',
    numeroTelephone: '+261 34 66 210 98',
    email: 'koloina.rasoa@etu.eni.mg',
    statut: 'Diplome',
    statutScolarite: 'A_JOUR',
    filiere: 'Systèmes & Réseaux',
    niveau: 'M2',
    parents: [],
    dateCreation: '2024-02-01T10:00:00Z',
    dateModification: '2026-03-01T14:20:00Z'
  },
  {
    id: 'etu-004',
    matricule: 'ETU-2026-019',
    nom: 'RANDRIANJAFY',
    prenom: 'Nantenaina',
    dateNaissance: '2006-02-18',
    lieuNaissance: 'Toamasina',
    numeroCin: null,
    numeroTelephone: '+261 34 90 112 77',
    email: 'nantenaina.r@etu.iscm.mg',
    statut: 'Actif',
    statutScolarite: 'IMPAYE',
    filiere: 'Commerce International',
    niveau: 'L1',
    parents: [
      {
        nom: 'RANDRIANJAFY',
        prenom: 'Haja',
        numeroTelephone: '+261 32 05 334 89',
        profession: 'Commerçant',
        role: 'Tuteur',
        email: null
      }
    ],
    dateCreation: '2026-02-05T11:20:00Z',
    dateModification: '2026-02-05T11:20:00Z'
  },
  {
    id: 'etu-005',
    matricule: 'ETU-2025-112',
    nom: 'RAZAFINDRABE',
    prenom: 'Toky Henintsoa',
    dateNaissance: '2003-07-29',
    lieuNaissance: 'Mahajanga',
    numeroCin: '401 033 041 908',
    numeroTelephone: '+261 33 78 442 15',
    email: 'toky.razaf@etu.univ-majunga.mg',
    statut: 'Inactif',
    statutScolarite: 'IMPAYE',
    filiere: 'Droit Public',
    niveau: 'L3',
    parents: [],
    dateCreation: '2025-03-10T08:45:00Z',
    dateModification: '2026-01-20T16:00:00Z'
  },
  {
    id: 'etu-006',
    matricule: 'ETU-2026-034',
    nom: 'RABEMANANTSOA',
    prenom: 'Sitraka',
    dateNaissance: '2005-01-11',
    lieuNaissance: 'Antsiranana',
    numeroCin: '201 017 062 884',
    numeroTelephone: '+261 32 88 910 23',
    email: 'sitraka.rabe@etu.ist.mg',
    statut: 'Actif',
    statutScolarite: 'A_JOUR',
    filiere: 'Énergies Renouvelables',
    niveau: 'L2',
    parents: [
      {
        nom: 'RABEMANANTSOA',
        prenom: 'Paul',
        numeroTelephone: '+261 32 14 780 11',
        profession: 'Technicien Supérieur',
        role: 'Pere',
        email: 'paul.rabe@yahoo.fr'
      }
    ],
    dateCreation: '2026-02-18T13:10:00Z',
    dateModification: '2026-02-18T13:10:00Z'
  }
];
