import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Observable, catchError, of, tap } from 'rxjs';
import { environment } from '../../../../environments/environment';
import {
  INITIAL_MOCK_FILIERES,
  INITIAL_MOCK_FILIERE_NIVEAUX,
  INITIAL_MOCK_NIVEAUX
} from './filiere.mock';
import {
  CreateFiliereNiveauRequest,
  CreateFiliereRequest,
  CreateNiveauRequest,
  FiliereItem,
  FiliereNiveauItem,
  NiveauItem,
  UpdateFiliereRequest,
  UpdateNiveauRequest
} from './filiere.model';

@Injectable({
  providedIn: 'root'
})
export class FiliereService {
  private readonly http = inject(HttpClient);
  private readonly filieresUrl = `${environment.apiUrl}/filieres`;
  private readonly niveauxUrl = `${environment.apiUrl}/niveaux`;
  private readonly associationsUrl = `${environment.apiUrl}/filiere-niveaux`;

  readonly filieres = signal<FiliereItem[]>(INITIAL_MOCK_FILIERES);
  readonly niveaux = signal<NiveauItem[]>(
    [...INITIAL_MOCK_NIVEAUX].sort((a, b) => a.ordre - b.ordre)
  );
  readonly associations = signal<FiliereNiveauItem[]>(INITIAL_MOCK_FILIERE_NIVEAUX);
  readonly isLoading = signal<boolean>(false);

  // --- KPIs ---
  readonly kpiTotalFilieres = computed(() => this.filieres().length);
  readonly kpiTotalNiveaux = computed(() => this.niveaux().length);
  readonly kpiTotalAssociations = computed(() => this.associations().length);
  readonly kpiMoyenneNiveauxParFiliere = computed(() => {
    const f = this.filieres().length;
    if (f === 0) return 0;
    return Number((this.associations().length / f).toFixed(1));
  });

  niveauxPourFiliere(filiereId: string): NiveauItem[] {
    const ids = new Set(
      this.associations()
        .filter((a) => a.filiereId === filiereId)
        .map((a) => a.niveauId)
    );
    return this.niveaux()
      .filter((n) => ids.has(n.id))
      .sort((a, b) => a.ordre - b.ordre);
  }

  // --- CRUD Filières ---
  creerFiliere(req: CreateFiliereRequest): Observable<FiliereItem> {
    const now = new Date().toISOString();
    const item: FiliereItem = {
      id: `fil-${Date.now()}`,
      code: req.code.trim().toUpperCase(),
      nom: req.nom.trim(),
      description: req.description?.trim() || null,
      dateCreation: now,
      dateModification: now
    };
    return this.http.post<FiliereItem>(this.filieresUrl, req).pipe(
      catchError(() => of(item)),
      tap((res) => {
        const cree = res?.id ? res : item;
        this.filieres.update((l) => [cree, ...l]);
      })
    );
  }

  modifierFiliere(id: string, req: UpdateFiliereRequest): Observable<FiliereItem> {
    return this.http.put<FiliereItem>(`${this.filieresUrl}/${id}`, req).pipe(
      catchError(() => {
        const existant = this.filieres().find((f) => f.id === id);
        if (!existant) throw new Error('Filière introuvable');
        return of({
          ...existant,
          code: req.code.trim().toUpperCase(),
          nom: req.nom.trim(),
          description: req.description?.trim() || null,
          dateModification: new Date().toISOString()
        });
      }),
      tap((res) => {
        this.filieres.update((l) => l.map((f) => (f.id === id ? { ...f, ...res } : f)));
      })
    );
  }

  // --- CRUD Niveaux ---
  creerNiveau(req: CreateNiveauRequest): Observable<NiveauItem> {
    const now = new Date().toISOString();
    const item: NiveauItem = {
      id: `niv-${Date.now()}`,
      code: req.code.trim().toUpperCase(),
      nom: req.nom.trim(),
      ordre: Number(req.ordre),
      cycle: req.cycle,
      dateCreation: now,
      dateModification: now
    };
    return this.http.post<NiveauItem>(this.niveauxUrl, req).pipe(
      catchError(() => of(item)),
      tap((res) => {
        const cree = res?.id ? res : item;
        this.niveaux.update((l) => [...l, cree].sort((a, b) => a.ordre - b.ordre));
      })
    );
  }

  modifierNiveau(id: string, req: UpdateNiveauRequest): Observable<NiveauItem> {
    return this.http.put<NiveauItem>(`${this.niveauxUrl}/${id}`, req).pipe(
      catchError(() => {
        const existant = this.niveaux().find((n) => n.id === id);
        if (!existant) throw new Error('Niveau introuvable');
        return of({
          ...existant,
          code: req.code.trim().toUpperCase(),
          nom: req.nom.trim(),
          ordre: Number(req.ordre),
          cycle: req.cycle,
          dateModification: new Date().toISOString()
        });
      }),
      tap((res) => {
        this.niveaux.update((l) =>
          l.map((n) => (n.id === id ? { ...n, ...res } : n)).sort((a, b) => a.ordre - b.ordre)
        );
      })
    );
  }

  supprimerNiveau(id: string): Observable<{ message?: string }> {
    return this.http.delete<{ message?: string }>(`${this.niveauxUrl}/${id}`).pipe(
      catchError(() => of({ message: 'Supprimé localement' })),
      tap(() => {
        this.niveaux.update((l) => l.filter((n) => n.id !== id));
        this.associations.update((l) => l.filter((a) => a.niveauId !== id));
      })
    );
  }

  // --- CRUD Associations FiliereNiveau ---
  associerFiliereNiveau(req: CreateFiliereNiveauRequest): Observable<FiliereNiveauItem> {
    const filiere = this.filieres().find((f) => f.id === req.filiereId);
    const niveau = this.niveaux().find((n) => n.id === req.niveauId);
    const item: FiliereNiveauItem = {
      id: `fn-${Date.now()}`,
      filiereId: req.filiereId,
      niveauId: req.niveauId,
      libelleAffiche:
        req.libelleAffiche?.trim() ||
        (filiere && niveau ? `${filiere.code} - ${niveau.nom}` : null),
      dateCreation: new Date().toISOString()
    };

    return this.http.post<FiliereNiveauItem>(this.associationsUrl, req).pipe(
      catchError(() => of(item)),
      tap((res) => {
        const cree = res?.id ? res : item;
        this.associations.update((l) => [cree, ...l]);
      })
    );
  }

  dissocierFiliereNiveau(id: string): Observable<{ message?: string }> {
    return this.http.delete<{ message?: string }>(`${this.associationsUrl}/${id}`).pipe(
      catchError(() => of({ message: 'Dissocié localement' })),
      tap(() => {
        this.associations.update((l) => l.filter((a) => a.id !== id));
      })
    );
  }
}
