import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { AuthService } from '../services/auth.service';

const CHEMIN_LOGIN = '/auth/login';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  const token = authService.token();
  const estRequeteLogin = req.url.includes(CHEMIN_LOGIN);

  const requete = token && !estRequeteLogin
    ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } })
    : req;

  return next(requete).pipe(
    catchError((erreur: unknown) => {
      const est401Metier = erreur instanceof HttpErrorResponse && !!erreur.error?.detail;

      if (
        erreur instanceof HttpErrorResponse &&
        erreur.status === 401 &&
        !estRequeteLogin &&
        !est401Metier
      ) {
        authService.deconnexion();

        if (!router.url.startsWith('/login')) {
          void router.navigate(['/login'], {
            queryParams: { returnUrl: router.url },
          });
        }
      }

      return throwError(() => erreur);
    }),
  );
};
