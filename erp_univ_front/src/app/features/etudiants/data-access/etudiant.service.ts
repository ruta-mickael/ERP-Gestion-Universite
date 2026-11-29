import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Observable, catchError, finalize, of, tap } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { INITIAL_MOCK_ETUDIANTS } from './etudiant.mock';
import {
  CreateEtudiantRequest,
  EtudiantItem,
  GetAllEtudiantsFilter,
  PagedEtudiantsResponse,
  UpdateEtudiantRequest
} from './etudiant.model';

@Injectable({
  providedIn: 'root'
})
export class EtudiantService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = `${environment.apiUrl}/etudiants`;

  // --- Signaux d'état métier ---
  private readonly _store = signal<EtudiantItem[]>(INITIAL_MOCK_ETUDIANTS);
  readonly etudiants = signal<EtudiantItem[]>(INITIAL_MOCK_ETUDIANTS);

  readonly totalElements = signal<number>(INITIAL_MOCK_ETUDIANTS.length);
  readonly page = signal<number>(1);
  readonly taillePage = signal<number>(6);
  readonly totalPages = computed(() => Math.max(1, Math.ceil(this.totalElements() / this.taillePage())));
  readonly aPagePrecedente = computed(() => this.page() > 1);
  readonly aPageSuivante = computed(() => this.page() < this.totalPages());

  readonly isLoading = signal<boolean>(false);
  readonly erreur = signal<string | null>(null);

  // --- Indicateurs KPI calculés via computed() ---
  readonly kpiTotalEtudiants = computed(() => this._store().length);

  readonly kpiActifs = computed(() =>
    this._store().filter((e) => e.statut === 'Actif').length
  );

  readonly kpiTauxActifs = computed(() => {
    const total = this.kpiTotalEtudiants();
    return total > 0 ? Math.round((this.kpiActifs() / total) * 100) : 0;
  });

  readonly kpiDiplomes = computed(() =>
    this._store().filter((e) => e.statut === 'Diplome').length
  );

  readonly kpiAvecParents = computed(() =>
    this._store().filter((e) => e.parents.length > 0).length
  );

  readonly filieresDisponibles = computed(() =>
    Array.from(
      new Set(this._store().map((e) => e.filiere).filter((f): f is string => Boolean(f)))
    ).sort()
  );

  readonly niveauxDisponibles = computed(() =>
    Array.from(
      new Set(this._store().map((e) => e.niveau).filter((n): n is string => Boolean(n)))
    ).sort()
  );

  charger(filtre?: GetAllEtudiantsFilter): void {
    this.isLoading.set(true);
    this.erreur.set(null);

    const p = filtre?.page ?? this.page();
    const tp = filtre?.taillePage ?? this.taillePage();

    let params = new HttpParams()
      .set('page', p.toString())
      .set('taillePage', tp.toString());

    if (filtre?.recherche?.trim()) {
      params = params.set('recherche', filtre.recherche.trim());
    }

    this.http
      .get<PagedEtudiantsResponse>(this.apiUrl, { params })
      .pipe(
        catchError(() => of(this.filtrerLocalement(filtre, p, tp))),
        finalize(() => this.isLoading.set(false))
      )
      .subscribe({
        next: (res) => this.appliquerDonneesPaginees(res, filtre, p, tp),
        error: () => {
          this.erreur.set('Impossible de charger la liste des étudiants.');
          this.appliquerDonneesPaginees(this.filtrerLocalement(filtre, p, tp), filtre, p, tp);
        }
      });
  }

  obtenirParId(id: string): Observable<EtudiantItem> {
    return this.http.get<EtudiantItem>(`${this.apiUrl}/${id}`).pipe(
      catchError(() => {
        const local = this._store().find((e) => e.id === id);
        if (!local) throw new Error('Étudiant introuvable');
        return of(local);
      })
    );
  }

  private appliquerDonneesPaginees(
    res: PagedEtudiantsResponse,
    filtre: GetAllEtudiantsFilter | undefined,
    pageDefaut: number,
    tailleDefaut: number
  ): void {
    let elements = res?.elements ?? [];
    if (filtre?.statut && filtre.statut !== 'tous') {
      elements = elements.filter((e) => e.statut === filtre.statut);
    }
    if (filtre?.filiere && filtre.filiere !== 'toutes') {
      elements = elements.filter((e) => e.filiere === filtre.filiere);
    }
    if (filtre?.niveau && filtre.niveau !== 'tous') {
      elements = elements.filter((e) => e.niveau === filtre.niveau);
    }
    if (filtre?.statutScolarite && filtre.statutScolarite !== 'tous') {
      elements = elements.filter((e) => e.statutScolarite === filtre.statutScolarite);
    }

    this.etudiants.set(elements);
    this.totalElements.set(res?.totalElements ?? elements.length);
    this.page.set(res?.page ?? pageDefaut);
    this.taillePage.set(res?.taillePage ?? tailleDefaut);
  }

  private filtrerLocalement(
    filtre: GetAllEtudiantsFilter | undefined,
    page: number,
    taillePage: number
  ): PagedEtudiantsResponse {
    let liste = [...this._store()];

    if (filtre?.recherche?.trim()) {
      const q = filtre.recherche.toLowerCase().trim();
      liste = liste.filter(
        (e) =>
          e.nom.toLowerCase().includes(q) ||
          (e.prenom?.toLowerCase().includes(q) ?? false) ||
          e.matricule.toLowerCase().includes(q) ||
          e.email.toLowerCase().includes(q) ||
          (e.numeroCin?.toLowerCase().includes(q) ?? false) ||
          e.lieuNaissance.toLowerCase().includes(q)
      );
    }

    if (filtre?.statut && filtre.statut !== 'tous') {
      liste = liste.filter((e) => e.statut === filtre.statut);
    }

    if (filtre?.filiere && filtre.filiere !== 'toutes') {
      liste = liste.filter((e) => e.filiere === filtre.filiere);
    }

    if (filtre?.niveau && filtre.niveau !== 'tous') {
      liste = liste.filter((e) => e.niveau === filtre.niveau);
    }

    if (filtre?.statutScolarite && filtre.statutScolarite !== 'tous') {
      liste = liste.filter((e) => e.statutScolarite === filtre.statutScolarite);
    }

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

  creer(nouveau: CreateEtudiantRequest): Observable<EtudiantItem> {
    const maintenant = new Date().toISOString();
    const itemCree: EtudiantItem = {
      id: `etu-${Date.now()}`,
      matricule: `ETU-${new Date().getFullYear()}-${String(this._store().length + 1).padStart(3, '0')}`,
      nom: nouveau.nom.toUpperCase(),
      prenom: nouveau.prenom ?? null,
      dateNaissance: nouveau.dateNaissance,
      lieuNaissance: nouveau.lieuNaissance,
      numeroCin: nouveau.numeroCin ?? null,
      numeroTelephone: nouveau.numeroTelephone,
      email: nouveau.email,
      statut: 'Actif',
      parents: nouveau.parents ?? [],
      dateCreation: maintenant,
      dateModification: maintenant
    };

    return this.http.post<EtudiantItem>(this.apiUrl, nouveau).pipe(
      catchError(() => of(itemCree)),
      tap((res) => {
        const etu = res?.id ? res : itemCree;
        this._store.update((liste) => [etu, ...liste]);
        this.charger({ page: 1 });
      })
    );
  }

  modifier(id: string, modif: UpdateEtudiantRequest): Observable<EtudiantItem> {
    return this.http.put<EtudiantItem>(`${this.apiUrl}/${id}`, modif).pipe(
      catchError(() => {
        const existant = this._store().find((e) => e.id === id);
        if (!existant) throw new Error('Étudiant introuvable');
        const maj: EtudiantItem = {
          ...existant,
          nom: modif.nom.toUpperCase(),
          prenom: modif.prenom ?? null,
          dateNaissance: modif.dateNaissance,
          lieuNaissance: modif.lieuNaissance,
          numeroCin: modif.numeroCin ?? null,
          numeroTelephone: modif.numeroTelephone,
          email: modif.email,
          dateModification: new Date().toISOString()
        };
        return of(maj);
      }),
      tap((res) => {
        this._store.update((liste) =>
          liste.map((e) =>
            e.id === id ? { ...e, ...res, dateModification: new Date().toISOString() } : e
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
        this._store.update((liste) => liste.filter((e) => e.id !== id));
        this.charger();
      })
    );
  }
}
