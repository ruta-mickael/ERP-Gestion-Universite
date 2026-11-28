import { Routes } from '@angular/router';

export const ETABLISSEMENTS_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./pages/etablissement-list/etablissement-list.component').then(
        (m) => m.EtablissementListComponent
      )
  }
];
