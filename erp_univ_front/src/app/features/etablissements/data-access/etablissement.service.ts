import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Observable, catchError, finalize, tap, throwError } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { CreateStateRequest } from '../../../shared/helper/createStateRequest';
import {
  CreateEtablissementRequest,
  CreateEtablissementResponse,
  EtablissementItem,
  GetAllEtablissementsFilter,
  PagedEtablissementsResponse,
  StatEtablissementResponse,
  UpdateEtablissementRequest,
} from './etablissement.model';
import { extraireErreurMsg } from '../../../shared/helper/extraireErreurMsg';

@Injectable({
  providedIn: 'root',
})
export class EtablissementService {
  // ------------- HTTP & URL -------------
  private readonly http = inject(HttpClient);
  private readonly apiUrl = `${environment.apiUrl}/etablissements`;

  // ------------- États par opération (loading + erreur) -------------
  readonly listeState = CreateStateRequest();
  readonly statsState = CreateStateRequest();
  readonly creationState = CreateStateRequest();
  readonly modifState = CreateStateRequest();
  readonly suppressionState = CreateStateRequest();

  // ------------- États des données -------------
  private readonly _etablissements = signal<EtablissementItem[]>([]);
  private readonly _stats = signal<StatEtablissementResponse>({
    totalEtablissement: 0,
    totalActifs: 0,
    totalEtudiant: 0,
    totalInactifOuSupendus: 0,
  });
  private readonly _page = signal<number>(1);
  private readonly _taillePage = signal<number>(10);
  private readonly _totalElements = signal<number>(0);
  private readonly _totalPages = signal<number>(0);
  private readonly _aPagePrecedente = signal<boolean>(false);
  private readonly _aPageSuivante = signal<boolean>(false);

  // ------------- États publics -------------
  readonly etablissements = this._etablissements.asReadonly();
  readonly stats = this._stats.asReadonly();
  readonly page = this._page.asReadonly();
  readonly taillePage = this._taillePage.asReadonly();
  readonly totalElements = this._totalElements.asReadonly();
  readonly totalPages = this._totalPages.asReadonly();
  readonly pagePrecedente = this._aPagePrecedente.asReadonly();
  readonly pageSuivante = this._aPageSuivante.asReadonly();

  readonly kpiTotalEtablissement = computed(() => this._stats().totalEtablissement);
  readonly kpiTotalActifs = computed(() => this._stats().totalActifs);
  readonly kpiTotalEtudiants = computed(() => this._stats().totalEtudiant);
  readonly kpiTotalNonActifs = computed(() => this._stats().totalInactifOuSupendus);

  readonly tauxActifs = computed(() => {
    const total = this._stats().totalEtablissement;
    if (total === 0) return 0;
    return Math.round((this._stats().totalActifs / total) * 100);
  });

  // ------------- Lecture -------------
  getStat(): void {
    this.statsState.start();

    this.http
      .get<StatEtablissementResponse>(`${this.apiUrl}/stat`)
      .pipe(finalize(() => this.statsState.stop()))
      .subscribe({
        next: (res) => {
          this._stats.set(res),
          console.log("kpi : ",res)
        },
        error: (err) =>
          this.statsState.fail(
            extraireErreurMsg(err, 'Impossible de charger les statistiques des établissements.'),
          ),
      });
  }

  getAllEtab(filtre?: GetAllEtablissementsFilter): void {
    this.listeState.start();

    const p = filtre?.page ?? this._page();
    const tp = filtre?.taillePage ?? this._taillePage();

    let params = new HttpParams().set('page', p.toString()).set('taillePage', tp.toString());

    if (filtre?.recherche?.trim()) {
      params = params.set('recherche', filtre.recherche.trim());
    }
    if (filtre?.ville && filtre.ville !== 'tous') {
      params = params.set('ville', filtre.ville.trim());
    }
    if (filtre?.statut && filtre.statut !== 'tous') {
      params = params.set('statut', filtre.statut);
    }
    if (filtre?.triDecroissant) {
      params = params.set('triDecroissant', String(filtre.triDecroissant));
    }

    this.http
      .get<PagedEtablissementsResponse>(this.apiUrl, { params })
      .pipe(finalize(() => this.listeState.stop()))
      .subscribe({
        next: (res) =>{
           this.appliquerDonneesPaginees(res),
           console.log("etablissements : ",res)
        },
        error: (err) =>
          this.listeState.fail(
            extraireErreurMsg(err, 'Impossible de charger la liste des établissements.'),
          ),
      });
  }

  // ------------- Écriture -------------
  creer(nouveau: CreateEtablissementRequest): Observable<CreateEtablissementResponse> {
    this.creationState.start();
    return this.http.post<CreateEtablissementResponse>(this.apiUrl, nouveau).pipe(
      tap(res=>{
       this.rafrachir()
      }),
      catchError((err) => {
        this.creationState.fail(extraireErreurMsg(err, "Impossible de créer l'établissement."));
        return throwError(() => err);
      }),
      finalize(() => this.creationState.stop()),
    );
  }

  modifier(id: string, modif: UpdateEtablissementRequest): Observable<EtablissementItem> {
    this.modifState.start();

    return this.http.put<EtablissementItem>(`${this.apiUrl}/${id}`, modif).pipe(
      tap(res =>{
        this.rafrachir()
      } ),
      catchError((err) => {
        this.modifState.fail(extraireErreurMsg(err, "Impossible de modifier l'établissement."));
        return throwError(() => err);
      }),
      finalize(() => this.modifState.stop()),
    );
  }

  supprimer(id: string): Observable<{ message: string }> {
    this.suppressionState.start();

    return this.http.delete<{ message: string }>(`${this.apiUrl}/${id}`).pipe(
      tap(res =>{
        this.rafrachir()
      } ),
      catchError((err) => {
        this.suppressionState.fail(
          extraireErreurMsg(err, "Impossible de supprimer l'établissement."),
        );
        return throwError(() => err);
      }),
      finalize(() => this.suppressionState.stop()),
    );
  }

  private appliquerDonneesPaginees(data: PagedEtablissementsResponse): void {
    this._etablissements.set(data.elements ?? []);
    this._totalElements.set(data.totalElements ?? 0);
    this._totalPages.set(data.totalPages ?? 0);
    this._page.set(data.page ?? 1);
    this._aPagePrecedente.set(Boolean(data.aPagePrecedente));
    this._aPageSuivante.set(Boolean(data.aPageSuivante));
  }

  private rafrachir ():void{
        this.getAllEtab(),
        this.getStat()
  }
}


// 5cYPP7FquHfJN? mot de passe eni