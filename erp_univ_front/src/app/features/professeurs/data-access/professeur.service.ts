import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Observable, catchError, finalize, of, tap } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { INITIAL_MOCK_PROFESSEURS } from './professeur.mock';
import {
  CreateProfesseurRequest,
  GetAllProfesseursFilter,
  PagedProfesseursResponse,
  ProfesseurItem,
  UpdateProfesseurRequest
} from './professeur.model';

@Injectable({
  providedIn: 'root'
})
export class ProfesseurService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = `${environment.apiUrl}/professeurs`;

  // --- Signaux d'état métier ---
  private readonly _store = signal<ProfesseurItem[]>(INITIAL_MOCK_PROFESSEURS);
  readonly professeurs = signal<ProfesseurItem[]>(INITIAL_MOCK_PROFESSEURS);

  readonly totalElements = signal<number>(INITIAL_MOCK_PROFESSEURS.length);
  readonly page = signal<number>(1);
  readonly taillePage = signal<number>(6);
  readonly totalPages = computed(() => Math.max(1, Math.ceil(this.totalElements() / this.taillePage())));
  readonly aPagePrecedente = computed(() => this.page() > 1);
  readonly aPageSuivante = computed(() => this.page() < this.totalPages());

  readonly isLoading = signal<boolean>(false);
  readonly erreur = signal<string | null>(null);

  // --- Indicateurs KPI calculés via computed() ---
  readonly kpiTotalProfesseurs = computed(() => this._store().length);

  readonly kpiTitulaires = computed(() =>
    this._store().filter((p) => p.typeContrat === 'titulaire').length
  );

  readonly kpiVacataires = computed(() =>
    this._store().filter((p) => p.typeContrat === 'vacataire').length
  );

  readonly kpiTauxTitulaires = computed(() => {
    const total = this.kpiTotalProfesseurs();
    return total > 0 ? Math.round((this.kpiTitulaires() / total) * 100) : 0;
  });

  readonly kpiAvecEmail = computed(() =>
    this._store().filter((p) => !!p.email?.trim()).length
  );

  readonly kpiTauxEmail = computed(() => {
    const total = this.kpiTotalProfesseurs();
    return total > 0 ? Math.round((this.kpiAvecEmail() / total) * 100) : 0;
  });

  readonly kpiLieuxOrigine = computed(() =>
    new Set(this._store().map((p) => p.lieuNaissance.trim().toLowerCase())).size
  );

  charger(filtre?: GetAllProfesseursFilter): void {
    this.isLoading.set(true);
    this.erreur.set(null);

    const p = filtre?.page ?? this.page();
    const tp = filtre?.taillePage ?? this.taillePage();
    const tri = filtre?.triDate ?? 'recent';

    let params = new HttpParams()
      .set('page', p.toString())
      .set('taillePage', tp.toString())
      .set('champTri', 'DateCreation')
      .set('triDecroissant', (tri === 'recent').toString());

    if (filtre?.recherche?.trim()) {
      params = params.set('recherche', filtre.recherche.trim());
    }

    this.http
      .get<PagedProfesseursResponse>(this.apiUrl, { params })
      .pipe(
        catchError(() => of(this.filtrerEtTrierLocalement(filtre, p, tp))),
        finalize(() => this.isLoading.set(false))
      )
      .subscribe({
        next: (res) => this.appliquerDonneesPaginees(res, filtre, p, tp),
        error: () => {
          this.erreur.set('Impossible de charger la liste des professeurs.');
          this.appliquerDonneesPaginees(this.filtrerEtTrierLocalement(filtre, p, tp), filtre, p, tp);
        }
      });
  }

  obtenirParId(id: string): Observable<ProfesseurItem> {
    return this.http.get<ProfesseurItem>(`${this.apiUrl}/${id}`).pipe(
      catchError(() => {
        const local = this._store().find((p) => p.id === id);
        if (!local) {
          throw new Error('Professeur introuvable');
        }
        return of(local);
      })
    );
  }

  private appliquerDonneesPaginees(
    res: PagedProfesseursResponse,
    filtre: GetAllProfesseursFilter | undefined,
    pageDefaut: number,
    tailleDefaut: number
  ): void {
    let elements = [...(res?.elements ?? [])];

    if (filtre?.filtreContrat && filtre.filtreContrat !== 'tous') {
      elements = elements.filter((p) => p.typeContrat === filtre.filtreContrat);
    }

    this.professeurs.set(elements);
    this.totalElements.set(res?.totalElements ?? elements.length);
    this.page.set(res?.page ?? pageDefaut);
    this.taillePage.set(res?.taillePage ?? tailleDefaut);
  }

  private filtrerEtTrierLocalement(
    filtre: GetAllProfesseursFilter | undefined,
    page: number,
    taillePage: number
  ): PagedProfesseursResponse {
    let liste = [...this._store()];

    if (filtre?.recherche?.trim()) {
      const q = filtre.recherche.toLowerCase().trim();
      liste = liste.filter(
        (p) =>
          p.nom.toLowerCase().includes(q) ||
          (p.prenom?.toLowerCase().includes(q) ?? false) ||
          p.matricule.toLowerCase().includes(q) ||
          p.numeroCin.toLowerCase().includes(q) ||
          p.lieuNaissance.toLowerCase().includes(q) ||
          (p.email?.toLowerCase().includes(q) ?? false)
      );
    }

    if (filtre?.filtreContrat && filtre.filtreContrat !== 'tous') {
      liste = liste.filter((p) => p.typeContrat === filtre.filtreContrat);
    }

    const tri = filtre?.triDate ?? 'recent';
    liste.sort((a, b) => {
      const tA = new Date(a.dateCreation).getTime();
      const tB = new Date(b.dateCreation).getTime();
      return tri === 'recent' ? tB - tA : tA - tB;
    });

    const total = liste.length;
    const debut = (page - 1) * taillePage;
    const elements = liste.slice(debut, debut + taillePage);
    const totalPages = Math.max(1, Math.ceil(total / taillePage));

    return {
      elements,
      page,
      taillePage,
      totalElements: total,
      totalPages,
      aPagePrecedente: page > 1,
      aPageSuivante: page < totalPages
    };
  }

  creer(nouveau: CreateProfesseurRequest): Observable<ProfesseurItem> {
    const maintenant = new Date().toISOString();
    const itemCree: ProfesseurItem = {
      id: `prof-${Date.now()}`,
      matricule: `PRF-${new Date().getFullYear()}-${String(this._store().length + 1).padStart(3, '0')}`,
      nom: nouveau.nom.toUpperCase(),
      prenom: nouveau.prenom ?? null,
      typeContrat: nouveau.typeContrat,
      numeroTelephone: nouveau.numeroTelephone,
      email: nouveau.email ?? null,
      numeroCin: nouveau.numeroCin,
      dateNaissance: nouveau.dateNaissance,
      lieuNaissance: nouveau.lieuNaissance,
      dateCreation: maintenant,
      dateModification: maintenant
    };

    return this.http.post<ProfesseurItem>(this.apiUrl, nouveau).pipe(
      catchError(() => of(itemCree)),
      tap((res) => {
        const prof = res?.id ? res : itemCree;
        this._store.update((liste) => [prof, ...liste]);
        this.charger({ page: 1 });
      })
    );
  }

  modifier(id: string, modif: UpdateProfesseurRequest): Observable<ProfesseurItem> {
    return this.http.put<ProfesseurItem>(`${this.apiUrl}/${id}`, modif).pipe(
      catchError(() => {
        const existant = this._store().find((p) => p.id === id);
        if (!existant) throw new Error('Professeur introuvable');
        const maj: ProfesseurItem = {
          ...existant,
          nom: modif.nom.toUpperCase(),
          prenom: modif.prenom ?? null,
          typeContrat: modif.typeContrat,
          dateNaissance: modif.dateNaissance,
          lieuNaissance: modif.lieuNaissance,
          numeroTelephone: modif.numeroTelephone,
          email: modif.email ?? null,
          numeroCin: modif.numeroCin,
          dateModification: new Date().toISOString()
        };
        return of(maj);
      }),
      tap((res) => {
        this._store.update((liste) =>
          liste.map((p) =>
            p.id === id ? { ...p, ...res, dateModification: new Date().toISOString() } : p
          )
        );
        this.charger();
      })
    );
  }

  supprimer(id: string): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(`${this.apiUrl}/${id}`).pipe(
      catchError(() => of({ message: 'Suppression locale réussie' })),
      tap(() => {
        this._store.update((liste) => liste.filter((p) => p.id !== id));
        this.charger();
      })
    );
  }
}
