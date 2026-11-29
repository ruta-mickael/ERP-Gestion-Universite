import { Routes } from '@angular/router';

export const PROFESSEURS_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./pages/professeur-list/professeur-list.component').then(
        (m) => m.ProfesseurListComponent
      )
  }
];
