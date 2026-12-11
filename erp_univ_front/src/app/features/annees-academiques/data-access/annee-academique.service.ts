import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Observable, catchError, finalize, tap, throwError } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { CreateStateRequest } from '../../../shared/helper/createStateRequest';
import { extraireErreurMsg } from '../../../shared/helper/extraireErreurMsg';
import {
  AnneeAcademiqueItem,
  CreateAnneeAcademiqueRequest,
  CreateAnneeAcademiqueResponse,
  UpdateAnneeAcademiqueRequest,
} from './annee-academique.model';

export type PeriodeAnnee = 'a_venir' | 'en_cours' | 'terminee';

// Situation d'une année par rapport à aujourd'hui (indépendante de "estActive")
export function periodeAnnee(a: Pick<AnneeAcademiqueItem, 'dateDebut' | 'dateFin'>): PeriodeAnnee {
  const maintenant = Date.now();
  if (new Date(a.dateDebut).getTime() > maintenant) return 'a_venir';
  if (new Date(a.dateFin).getTime() < maintenant) return 'terminee';
  return 'en_cours';
}

@Injectable({ providedIn: 'root' })
export class AnneeAcademiqueService {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiUrl}/annees-academiques`;

  // --------- États des opérations ---------
  readonly anneeAcademiqueState = CreateStateRequest();
  readonly createAnneeAcademiqueState = CreateStateRequest();
  readonly updateAnneeAcademiqueState = CreateStateRequest();
  readonly activateAnneeAcademiqueState = CreateStateRequest();

  // --------- Données ---------
  private readonly _anneAcademiques = signal<AnneeAcademiqueItem[]>([]);
  readonly anneeAcademiques = this._anneAcademiques.asReadonly();

  // --------- KPI dérivés de la liste ---------
  readonly kpiTotal = computed(() => this._anneAcademiques().length);

  readonly anneeActive = computed(
    () => this._anneAcademiques().find((a) => a.estActive) ?? null,
  );

  readonly kpiArchivees = computed(
    () => this._anneAcademiques().filter((a) => !a.estActive).length,
  );

  readonly kpiPlanifiees = computed(
    () =>
      this._anneAcademiques().filter((a) => !a.estActive && periodeAnnee(a) === 'a_venir').length,
  );

  readonly kpiTerminees = computed(
    () => this._anneAcademiques().filter((a) => periodeAnnee(a) === 'terminee').length,
  );

  // Avancement de l'année active : pourcentage écoulé et jours restants
  readonly progressionActive = computed(() => {
    const a = this.anneeActive();
    if (!a) return null;

    const debut = new Date(a.dateDebut).getTime();
    const fin = new Date(a.dateFin).getTime();
    const total = fin - debut;
    if (total <= 0) return null;

    const maintenant = Date.now();
    const pourcentage = Math.min(100, Math.max(0, ((maintenant - debut) / total) * 100));
    const joursRestants = Math.max(0, Math.ceil((fin - maintenant) / 86_400_000));

    return { pourcentage: Math.round(pourcentage), joursRestants, terminee: maintenant > fin };
  });

  // --------- Lecture ---------
  getAllAnneeAcademique(): void {
    this.anneeAcademiqueState.start();
    this.http
      .get<AnneeAcademiqueItem[]>(this.url)
      .pipe(finalize(() => this.anneeAcademiqueState.stop()))
      .subscribe({
        next: (res) => this._anneAcademiques.set(res),
        error: (err) =>
          this.anneeAcademiqueState.fail(
            extraireErreurMsg(err, 'Impossible de charger la liste des années académiques.'),
          ),
      });
  }

  // --------- Écriture ---------
  createAnneeAcademique(
    payload: CreateAnneeAcademiqueRequest,
  ): Observable<CreateAnneeAcademiqueResponse> {
    this.createAnneeAcademiqueState.start();

    return this.http.post<CreateAnneeAcademiqueResponse>(this.url, payload).pipe(
      tap(() => this.getAllAnneeAcademique()),
      catchError((err) => {
        this.createAnneeAcademiqueState.fail(
          extraireErreurMsg(err, "Impossible de créer l'année académique."),
        );
        return throwError(() => err);
      }),
      finalize(() => this.createAnneeAcademiqueState.stop()),
    );
  }

  updateAnneeAcademique(
    id: string,
    payload: UpdateAnneeAcademiqueRequest,
  ): Observable<AnneeAcademiqueItem> {
    this.updateAnneeAcademiqueState.start();

    return this.http.put<AnneeAcademiqueItem>(`${this.url}/${id}`, payload).pipe(
      tap(() => this.getAllAnneeAcademique()),
      catchError((err) => {
        this.updateAnneeAcademiqueState.fail(
          extraireErreurMsg(err, "Impossible de modifier l'année académique."),
        );
        return throwError(() => err);
      }),
      finalize(() => this.updateAnneeAcademiqueState.stop()),
    );
  }

  // Définit cette année comme active (le backend désactive les autres)
  activateAnneeAcademique(id: string): Observable<void> {
    this.activateAnneeAcademiqueState.start();

    return this.http.put<void>(`${this.url}/${id}/activer`, {}).pipe(
      tap(() => this.getAllAnneeAcademique()),
      catchError((err) => {
        this.activateAnneeAcademiqueState.fail(
          extraireErreurMsg(err, "Impossible d'activer l'année académique."),
        );
        return throwError(() => err);
      }),
      finalize(() => this.activateAnneeAcademiqueState.stop()),
    );
  }
}