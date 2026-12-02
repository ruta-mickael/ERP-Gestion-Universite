import { Routes } from '@angular/router';

export const ETUDIANTS_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./pages/etudiant-list/etudiant-list.component').then(
        (m) => m.EtudiantListComponent
      )
  },
  {
    path: 'nouveau',
    data: { breadcrumb: 'Nouvel étudiant' },
    loadComponent: () =>
      import('./pages/etudiant-form/etudiant-form.component').then(
        (m) => m.EtudiantFormComponent
      )
  },
  {
    path: ':id/modifier',
    data: { breadcrumb: 'Modifier' },
    loadComponent: () =>
      import('./pages/etudiant-form/etudiant-form.component').then(
        (m) => m.EtudiantFormComponent
      )
  },
  {
    path: ':id',
    data: { breadcrumb: 'Dossier étudiant' },
    loadComponent: () =>
      import('./pages/etudiant-detail/etudiant-detail.component').then(
        (m) => m.EtudiantDetailComponent
      )
  }
];
