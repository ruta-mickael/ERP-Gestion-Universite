import { Injectable, computed, signal } from '@angular/core';
import { TenantInfo } from '../models/tenant.model';

const STORAGE_KEY = 'erp_univ_tenant_id';

export const ETABLISSEMENTS_PAR_DEFAUT: TenantInfo[] = [
  {
    id: '3fa85f64-5717-4562-b3fc-2c963f66afa6',
    nom: 'Université Polytechnique d\'Antananarivo',
    code: 'UPA'
  },
  {
    id: '7bb2b168-984b-4ec5-8576-9c48b5936781',
    nom: 'Faculté des Sciences & Technologies',
    code: 'FST'
  },
  {
    id: 'c8e47e33-78f9-4b16-8314-d8bc78b7b252',
    nom: 'Institut Supérieur de Management',
    code: 'ISM'
  }
];

@Injectable({
  providedIn: 'root'
})
export class TenantService {
  readonly etablissementsDisponibles = signal<TenantInfo[]>(ETABLISSEMENTS_PAR_DEFAUT);
  private readonly _etablissementActifId = signal<string>(this.recupererTenantInitial());

  readonly etablissementActif = computed(() => {
    const id = this._etablissementActifId();
    const found = this.etablissementsDisponibles().find(e => e.id.toLowerCase() === id.toLowerCase());
    return found ?? {
      id,
      nom: 'Établissement Personnalisé',
      code: 'CUSTOM'
    };
  });

  readonly etablissementActifId = computed(() => this.etablissementActif().id);
  readonly etablissementNom = computed(() => this.etablissementActif().nom);

  changerEtablissement(tenantId: string): void {
    if (!tenantId) return;
    this._etablissementActifId.set(tenantId);
    try {
      localStorage.setItem(STORAGE_KEY, tenantId);
    } catch {
      // Ignoré
    }
  }

  private recupererTenantInitial(): string {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) return stored;
    } catch {
      // Ignoré
    }
    return ETABLISSEMENTS_PAR_DEFAUT[0].id;
  }
}
