import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { MainLayoutComponent } from './layout/main-layout/main-layout.component';

export const routes: Routes = [
  {
    path: 'login',
    loadChildren: () =>
      import('./features/auth/auth.routes').then((m) => m.AUTH_ROUTES)
  },
  {
    path: '',
    component: MainLayoutComponent,
    canActivate: [authGuard],
    children: [
      {
        path: '',
        redirectTo: 'etablissements',
        pathMatch: 'full'
      },
      {
        path: 'etablissements',
        data: { breadcrumb: 'Établissements' },
        loadChildren: () =>
          import('./features/etablissements/etablissements.routes').then(
            (m) => m.ETABLISSEMENTS_ROUTES
          )
      },
      {
        path: 'professeurs',
        data: { breadcrumb: 'Professeurs' },
        loadChildren: () =>
          import('./features/professeurs/professeurs.routes').then(
            (m) => m.PROFESSEURS_ROUTES
          )
      },
      {
        path: 'etudiants',
        data: { breadcrumb: 'Étudiants' },
        loadChildren: () =>
          import('./features/etudiants/etudiants.routes').then(
            (m) => m.ETUDIANTS_ROUTES
          )
      },
      {
        path: 'annees-academiques',
        data: { breadcrumb: 'Années Académiques' },
        loadChildren: () =>
          import('./features/annees-academiques/annees-academiques.routes').then(
            (m) => m.ANNEES_ACADEMIQUES_ROUTES
          )
      },
      {
        path: 'filieres',
        data: { breadcrumb: 'Filières & Niveaux' },
        loadChildren: () =>
          import('./features/filieres/filieres.routes').then(
            (m) => m.FILIERES_ROUTES
          )
      }
    ]
  },
  {
    path: '**',
    redirectTo: ''
  }
];
