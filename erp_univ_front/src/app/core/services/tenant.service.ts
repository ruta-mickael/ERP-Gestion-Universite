import { Injectable, computed, inject, signal } from '@angular/core';
import { TenantInfo } from '../models/tenant.model';
import { AuthService } from './auth.service';

const STORAGE_KEY = 'erp_univ_tenant_selection';


@Injectable({
  providedIn: 'root',
})
export class TenantService {
  private readonly _authService = inject(AuthService);

  readonly etablissementsDisponibles = signal<TenantInfo[]>([]);
  private readonly _etablissementSelectionneId = signal<string | null>(
    this.recupererSelection(),
  );

  readonly estSelectionnable = computed(() => this._authService.estSuperAdmin());

  readonly etablissementActifId = computed<string | null>(() => {
    const idDepuisCompte = this._authService.etablissementId();
    if (idDepuisCompte) return idDepuisCompte;

    return this._authService.estSuperAdmin() ? this._etablissementSelectionneId() : null;
  });

  readonly etablissementActif = computed<TenantInfo | null>(() => {
    const id = this.etablissementActifId();
    if (!id) return null;

    const connu = this.etablissementsDisponibles().find(
      (etablissement) => etablissement.id.toLowerCase() === id.toLowerCase(),
    );

    return connu ?? { id, nom: 'Établissement sélectionné', code: '—' };
  });

  readonly etablissementNom = computed(
    () => this.etablissementActif()?.nom ?? 'Aucun établissement sélectionné',
  );

  /**
   * Alimenté plus tard par la liste réelle des établissements.
   */
  definirEtablissementsDisponibles(etablissements: TenantInfo[]): void {
    this.etablissementsDisponibles.set(etablissements);
  }

  /**
   * Réservé au SuperAdmin : un utilisateur d'établissement ne peut pas changer de tenant.
   */
  changerEtablissement(etablissementId: string | null): void {
    if (!this._authService.estSuperAdmin()) return;

    this._etablissementSelectionneId.set(etablissementId);

    try {
      if (etablissementId) {
        localStorage.setItem(STORAGE_KEY, etablissementId);
      } else {
        localStorage.removeItem(STORAGE_KEY);
      }
    } catch {
      // Stockage indisponible : la sélection reste valable pour la session.
    }
  }

  private recupererSelection(): string | null {
    try {
      return localStorage.getItem(STORAGE_KEY);
    } catch {
      return null;
    }
  }
}
