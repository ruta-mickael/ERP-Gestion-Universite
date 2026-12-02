import { Routes } from '@angular/router';

export const FILIERES_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./pages/filiere-list/filiere-list.component').then(
        (m) => m.FiliereListComponent
      )
  }
];
