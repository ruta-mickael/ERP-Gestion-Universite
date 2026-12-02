import { Routes } from '@angular/router';

export const ANNEES_ACADEMIQUES_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./pages/annee-academique-list/annee-academique-list.component').then(
        (m) => m.AnneeAcademiqueListComponent
      )
  }
];
