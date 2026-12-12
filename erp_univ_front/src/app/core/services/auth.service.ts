import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Observable, catchError, finalize, tap, throwError } from 'rxjs';
import { environment } from '../../../environments/environment';
import { CreateStateRequest } from '../../shared/helper/createStateRequest';
import { extraireErreurMsg } from '../../shared/helper/extraireErreurMsg';
import {
  ChangerMotDePasseRequest,
  LoginRequest,
  LoginResponse,
  SessionUtilisateur,
  UtilisateurConnecte,
} from '../models/auth.model';

const STORAGE_KEY = 'erp_univ_session';

const LIBELLES_ROLES: Record<string, string> = {
  SuperAdmin: 'Super Administrateur',
  AdminEtablissement: "Administrateur d'établissement",
  Professeur: 'Professeur',
  Etudiant: 'Étudiant',
  Comptable: 'Comptable',
  Secretaire: 'Secrétaire',
};

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = `${environment.apiUrl}/auth`;

  // ------------- États par opération (loading + erreur) -------------
  readonly loginState = CreateStateRequest();
  readonly changementMotDePasseState = CreateStateRequest();

  // ------------- Session -------------
  private readonly _session = signal<SessionUtilisateur | null>(this.recupererSession());

  readonly session = this._session.asReadonly();
  readonly utilisateur = computed<UtilisateurConnecte | null>(
    () => this._session()?.utilisateur ?? null,
  );
  readonly token = computed(() => this._session()?.accessToken ?? null);
  readonly estConnecte = computed(() => this._session() !== null);
  readonly estSuperAdmin = computed(() => this.utilisateur()?.estSuperAdmin ?? false);
  readonly etablissementId = computed(() => this.utilisateur()?.etablissementId ?? null);
  readonly roles = computed(() => this.utilisateur()?.roles ?? []);

  readonly nomAffichage = computed(() => {
    const utilisateur = this.utilisateur();
    return (
      utilisateur?.nomComplet?.trim() ||
      utilisateur?.email ||
      utilisateur?.matricule ||
      'Utilisateur'
    );
  });

  readonly initiales = computed(() => {
    const nom = this.utilisateur()?.nomComplet?.trim();
    if (nom) {
      const mots = nom.split(/\s+/).filter(Boolean);
      if (mots.length >= 2) {
        return `${mots[0][0]}${mots[mots.length - 1][0]}`.toUpperCase();
      }
      return nom.slice(0, 2).toUpperCase();
    }

    const email = this.utilisateur()?.email;
    return email ? email.slice(0, 2).toUpperCase() : '??';
  });

  readonly libelleRole = computed(() => {
    const role = this.utilisateur()?.roles[0];
    return role ? (LIBELLES_ROLES[role] ?? role) : '';
  });

  // ------------- Authentification -------------
  connexion(request: LoginRequest): Observable<LoginResponse> {
    this.loginState.start();

    return this.http.post<LoginResponse>(`${this.apiUrl}/login`, request).pipe(
      tap((response) => this.enregistrerSession(response)),
      catchError((err) => {
        this.loginState.fail(
          extraireErreurMsg(err, 'Identifiant ou mot de passe incorrect.'),
        );
        return throwError(() => err);
      }),
      finalize(() => this.loginState.stop()),
    );
  }

  changerMotDePasse(request: ChangerMotDePasseRequest): Observable<void> {
    this.changementMotDePasseState.start();

    return this.http.post<void>(`${this.apiUrl}/changer-mot-de-passe`, request).pipe(
      catchError((err) => {
        this.changementMotDePasseState.fail(
          extraireErreurMsg(err, 'Impossible de changer le mot de passe.'),
        );
        return throwError(() => err);
      }),
      finalize(() => this.changementMotDePasseState.stop()),
    );
  }

  deconnexion(): void {
    this._session.set(null);
    this.loginState.reset();

    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Stockage indisponible : la session en mémoire est déjà effacée.
    }
  }

  // ------------- Persistance locale -------------
  private enregistrerSession(response: LoginResponse): void {
    const session: SessionUtilisateur = {
      accessToken: response.accessToken,
      expiresAt: response.expiresAt,
      utilisateur: response.utilisateur,
    };

    this._session.set(session);

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
    } catch {
      // Stockage indisponible : la session reste valide jusqu'au rechargement.
    }
  }

  private recupererSession(): SessionUtilisateur | null {
    try {
      const brut = localStorage.getItem(STORAGE_KEY);
      if (!brut) return null;

      const session = JSON.parse(brut) as SessionUtilisateur;
      if (!session?.accessToken || !session?.utilisateur) return null;

      const expiration = Date.parse(session.expiresAt);
      if (Number.isNaN(expiration) || expiration <= Date.now()) {
        localStorage.removeItem(STORAGE_KEY);
        return null;
      }

      return session;
    } catch {
      return null;
    }
  }
}
