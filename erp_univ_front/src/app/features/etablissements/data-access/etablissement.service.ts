import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Observable, catchError, finalize, of, tap } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { INITIAL_MOCK_ETABLISSEMENTS } from './etablissement.mock';
import {
  CreateEtablissementRequest,
  EtablissementItem,
  GetAllEtablissementsFilter,
  PagedEtablissementsResponse,
  UpdateEtablissementRequest,
} from './etablissement.model';

@Injectable({
  providedIn: 'root',
})
export class EtablissementService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = `${environment.apiUrl}/etablissements`;

  // --- Signaux d'état ---
  private readonly _etablissementsStore = signal<EtablissementItem[]>(INITIAL_MOCK_ETABLISSEMENTS);
  readonly etablissements = signal<EtablissementItem[]>(INITIAL_MOCK_ETABLISSEMENTS);

  readonly totalElements = signal<number>(INITIAL_MOCK_ETABLISSEMENTS.length);
  readonly page = signal<number>(1);
  readonly taillePage = signal<number>(6);
  readonly totalPages = computed(() =>
    Math.max(1, Math.ceil(this.totalElements() / this.taillePage())),
  );
  readonly aPagePrecedente = computed(() => this.page() > 1);
  readonly aPageSuivante = computed(() => this.page() < this.totalPages());

  readonly isLoading = signal<boolean>(false);
  readonly erreur = signal<string | null>(null);

  // --- KPI Métriques calculées en temps réel par Signaux ---
  readonly kpiTotalInstitutions = computed(() => this._etablissementsStore().length);
  readonly kpiTotalActifs = computed(
    () => this._etablissementsStore().filter((e) => e.statut.toLowerCase() === 'actif').length,
  );
  readonly tauxActifs = computed(() => {
    const total = this.kpiTotalInstitutions();
    return total > 0 ? Math.round((this.kpiTotalActifs() / total) * 100) : 0;
  });
  readonly kpiTotalEtudiants = computed(() =>
    this._etablissementsStore().reduce((acc, e) => acc + (e.nombreEtudiants ?? 0), 0),
  );
  readonly kpiTotalFilieres = computed(() =>
    this._etablissementsStore().reduce((acc, e) => acc + (e.nombreFilieres ?? 0), 0),
  );
  readonly kpiCapaciteTotale = computed(() =>
    this._etablissementsStore().reduce((acc, e) => acc + (e.capaciteAccueil ?? 0), 0),
  );

  charger(filtre?: GetAllEtablissementsFilter): void {
    this.isLoading.set(true);
    this.erreur.set(null);

    const p = filtre?.page ?? this.page();
    const tp = filtre?.taillePage ?? this.taillePage();

    let params = new HttpParams().set('page', p.toString()).set('taillePage', tp.toString());

    if (filtre?.recherche?.trim()) {
      params = params.set('recherche', filtre.recherche.trim());
    }
    if (filtre?.ville && filtre.ville !== 'tous') {
      params = params.set('ville', filtre.ville);
    }
    if (filtre?.statut && filtre.statut !== 'tous') {
      params = params.set('statut', filtre.statut);
    }

    this.http
      .get<PagedEtablissementsResponse>(this.apiUrl, { params })
      .pipe(
        // Fallback transparent si backend inaccessible
        catchError(() => of(this.filtrerLocalement(filtre, p, tp))),
        // Extinction garantie de l'état de chargement sans duplication
        finalize(() => this.isLoading.set(false)),
      )
      .subscribe((response) => {
        const data = response?.elements?.length ? response : this.filtrerLocalement(filtre, p, tp);
        this.appliquerDonneesPaginees(data);
      });
  }

  private appliquerDonneesPaginees(data: PagedEtablissementsResponse): void {
    this.etablissements.set(data.elements);
    this.totalElements.set(data.totalElements);
    this.page.set(data.page);
  }

  private filtrerLocalement(
    filtre: GetAllEtablissementsFilter | undefined,
    page: number,
    taillePage: number,
  ): PagedEtablissementsResponse {
    let result = [...this._etablissementsStore()];

    if (filtre?.recherche?.trim()) {
      const q = filtre.recherche.toLowerCase().trim();
      result = result.filter(
        (e) =>
          e.nom.toLowerCase().includes(q) ||
          (e.sigle && e.sigle.toLowerCase().includes(q)) ||
          e.ville.toLowerCase().includes(q) ||
          e.adresse.toLowerCase().includes(q),
      );
    }

    if (filtre?.statut && filtre.statut !== 'tous') {
      const s = filtre.statut.toLowerCase();
      result = result.filter((e) => e.statut.toLowerCase() === s);
    }

    if (filtre?.ville && filtre.ville !== 'tous') {
      const v = filtre.ville.toLowerCase();
      result = result.filter((e) => e.ville.toLowerCase() === v);
    }

    const total = result.length;
    const debut = (page - 1) * taillePage;
    const elements = result.slice(debut, debut + taillePage);
    const totalPages = Math.max(1, Math.ceil(total / taillePage));

    return {
      elements,
      page,
      taillePage,
      totalElements: total,
      totalPages,
      aPagePrecedente: page > 1,
      aPageSuivante: page < totalPages,
    };
  }

  creer(nouveau: CreateEtablissementRequest): Observable<EtablissementItem> {
    const itemCree: EtablissementItem = {
      id: `etab-${Date.now()}`,
      nom: nouveau.nom,
      sigle: nouveau.sigle ?? null,
      type: nouveau.type ?? 'Faculté',
      responsableNom: nouveau.responsableNom ?? 'Direction par intérim',
      responsableTitre: nouveau.responsableTitre ?? 'Directeur',
      adresse: nouveau.adresse,
      codePostal: nouveau.codePostal,
      ville: nouveau.ville,
      pays: nouveau.pays,
      telephone: nouveau.telephone,
      email: nouveau.email,
      siteWeb: nouveau.siteWeb ?? null,
      logo: nouveau.logo ?? null,
      description: nouveau.description ?? null,
      statut: nouveau.statut ?? 'actif',
      nombreEtudiants: 0,
      nombreFilieres: 0,
      capaciteAccueil: nouveau.capaciteAccueil ?? 1000,
      anneeFondation: new Date().getFullYear(),
      dateCreation: new Date().toISOString(),
      dateModification: new Date().toISOString(),
    };

    return this.http.post<EtablissementItem>(this.apiUrl, nouveau).pipe(
      catchError(() => of(itemCree)),
      tap((res) => {
        const etab = res?.id ? res : itemCree;
        this._etablissementsStore.update((liste) => [etab, ...liste]);
        this.charger({ page: 1 });
      }),
    );
  }

  modifier(id: string, modif: UpdateEtablissementRequest): Observable<EtablissementItem> {
    return this.http.put<EtablissementItem>(`${this.apiUrl}/${id}`, modif).pipe(
      catchError(() => {
        const existant = this._etablissementsStore().find((e) => e.id === id);
        if (!existant) throw new Error('Établissement introuvable');
        const maj: EtablissementItem = {
          ...existant,
          ...modif,
          dateModification: new Date().toISOString(),
        };
        return of(maj);
      }),
      tap((res) => {
        this._etablissementsStore.update((liste) =>
          liste.map((e) =>
            e.id === id ? { ...e, ...res, dateModification: new Date().toISOString() } : e,
          ),
        );
        this.charger();
      }),
    );
  }

  supprimer(id: string): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(`${this.apiUrl}/${id}`).pipe(
      catchError(() => of({ message: 'Suppression locale réussie' })),
      tap(() => {
        this._etablissementsStore.update((liste) => liste.filter((e) => e.id !== id));
        this.charger();
      }),
    );
  }
}
