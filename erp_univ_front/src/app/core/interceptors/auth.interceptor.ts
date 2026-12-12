import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { AuthService } from '../services/auth.service';

const CHEMIN_LOGIN = '/auth/login';

/**
 * Ajoute le jeton JWT aux appels API et gère l'expiration de la session
 * (401 → déconnexion + retour sur la page de connexion).
 */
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
      if (erreur instanceof HttpErrorResponse && erreur.status === 401 && !estRequeteLogin) {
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
