import { Routes } from '@angular/router';
import { MainLayoutComponent } from './layout/main-layout/main-layout.component';

export const routes: Routes = [
  {
    path: '',
    component: MainLayoutComponent,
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
      }
    ]
  }
];
