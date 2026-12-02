import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Observable, catchError, finalize, of, tap } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { INITIAL_MOCK_ANNEES_ACADEMIQUES } from './annee-academique.mock';
import {
  AnneeAcademiqueItem,
  CreateAnneeAcademiqueRequest,
  GetAllAnneesAcademiquesFilter,
  UpdateAnneeAcademiqueRequest
} from './annee-academique.model';

@Injectable({
  providedIn: 'root'
})
export class AnneeAcademiqueService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = `${environment.apiUrl}/annees-academiques`;

  private readonly _store = signal<AnneeAcademiqueItem[]>(INITIAL_MOCK_ANNEES_ACADEMIQUES);
  readonly annees = signal<AnneeAcademiqueItem[]>(INITIAL_MOCK_ANNEES_ACADEMIQUES);
  readonly isLoading = signal<boolean>(false);

  // --- KPIs calculés ---
  readonly kpiTotal = computed(() => this._store().length);
  readonly anneeActive = computed(() => this._store().find((a) => a.estActive) ?? null);
  readonly kpiArchivees = computed(() => this._store().filter((a) => !a.estActive).length);
  readonly kpiDureeMoyenneMois = computed(() => {
    const liste = this._store();
    if (liste.length === 0) return 0;
    const totalMois = liste.reduce((acc, item) => {
      const d1 = new Date(item.dateDebut);
      const d2 = new Date(item.dateFin);
      if (Number.isNaN(d1.getTime()) || Number.isNaN(d2.getTime())) return acc;
      const mois = (d2.getFullYear() - d1.getFullYear()) * 12 + (d2.getMonth() - d1.getMonth());
      return acc + Math.max(1, mois);
    }, 0);
    return Math.round(totalMois / liste.length);
  });

  charger(filtre?: GetAllAnneesAcademiquesFilter): void {
    this.isLoading.set(true);

    let params = new HttpParams();
    if (filtre?.recherche?.trim()) {
      params = params.set('recherche', filtre.recherche.trim());
    }
    if (filtre?.estActive === 'active') {
      params = params.set('estActive', 'true');
    } else if (filtre?.estActive === 'inactive') {
      params = params.set('estActive', 'false');
    }

    this.http
      .get<AnneeAcademiqueItem[]>(this.apiUrl, { params })
      .pipe(
        catchError(() => of(this.filtrerLocalement(filtre))),
        finalize(() => this.isLoading.set(false))
      )
      .subscribe((res) => {
        const trie = [...(res ?? [])].sort((a, b) => {
          if (a.estActive !== b.estActive) return a.estActive ? -1 : 1;
          return b.dateDebut.localeCompare(a.dateDebut);
        });
        this.annees.set(trie);
      });
  }

  private filtrerLocalement(filtre?: GetAllAnneesAcademiquesFilter): AnneeAcademiqueItem[] {
    let liste = [...this._store()];

    if (filtre?.recherche?.trim()) {
      const q = filtre.recherche.toLowerCase().trim();
      liste = liste.filter((a) => a.libelle.toLowerCase().includes(q));
    }

    if (filtre?.estActive === 'active') {
      liste = liste.filter((a) => a.estActive);
    } else if (filtre?.estActive === 'inactive') {
      liste = liste.filter((a) => !a.estActive);
    }

    return liste;
  }

  creer(nouveau: CreateAnneeAcademiqueRequest): Observable<AnneeAcademiqueItem> {
    const maintenant = new Date().toISOString();
    const itemCree: AnneeAcademiqueItem = {
      id: `aa-${Date.now()}`,
      libelle: nouveau.libelle.trim(),
      dateDebut: nouveau.dateDebut,
      dateFin: nouveau.dateFin,
      estActive: Boolean(nouveau.estActive),
      dateCreation: maintenant,
      dateModification: maintenant
    };

    return this.http.post<AnneeAcademiqueItem>(this.apiUrl, nouveau).pipe(
      catchError(() => of(itemCree)),
      tap((res) => {
        const cree = res?.id ? res : itemCree;
        this._store.update((liste) => {
          const base = cree.estActive
            ? liste.map((a) => ({ ...a, estActive: false }))
            : liste;
          return [cree, ...base];
        });
        this.charger();
      })
    );
  }

  modifier(id: string, modif: UpdateAnneeAcademiqueRequest): Observable<AnneeAcademiqueItem> {
    return this.http.put<AnneeAcademiqueItem>(`${this.apiUrl}/${id}`, modif).pipe(
      catchError(() => {
        const existant = this._store().find((a) => a.id === id);
        if (!existant) throw new Error('Année académique introuvable');
        return of({
          ...existant,
          libelle: modif.libelle.trim(),
          dateDebut: modif.dateDebut,
          dateFin: modif.dateFin,
          dateModification: new Date().toISOString()
        });
      }),
      tap((res) => {
        this._store.update((liste) =>
          liste.map((a) => (a.id === id ? { ...a, ...res } : a))
        );
        this.charger();
      })
    );
  }

  definirActive(id: string): Observable<{ message?: string }> {
    return this.http.patch<{ message?: string }>(`${this.apiUrl}/${id}/active`, {}).pipe(
      catchError(() => of({ message: 'Année activée localement' })),
      tap(() => {
        const maintenant = new Date().toISOString();
        this._store.update((liste) =>
          liste.map((a) => ({
            ...a,
            estActive: a.id === id,
            dateModification: a.id === id ? maintenant : a.dateModification
          }))
        );
        this.charger();
      })
    );
  }
}
