import {
  ChangeDetectionStrategy,
  Component,
  OnDestroy,
  OnInit,
  computed,
  inject,
  signal,
} from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideCalendar, lucideLoader2, lucideSave } from '@ng-icons/lucide';
import { BrnDialogRef, injectBrnDialogContext } from '@spartan-ng/brain/dialog';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmDialogImports } from '@spartan-ng/helm/dialog';
import { HlmInputImports } from '@spartan-ng/helm/input';
import { AnneeAcademiqueItem } from '../../data-access/annee-academique.model';
import { AnneeAcademiqueService } from '../../data-access/annee-academique.service';

export interface AnneeAcademiqueFormDialogContext {
  annee?: AnneeAcademiqueItem;
}

const LIBELLE_REGEX = /^\d{4}-\d{4}$/;

@Component({
  selector: 'app-annee-academique-form-dialog',
  standalone: true,
  imports: [ReactiveFormsModule, NgIcon, HlmButtonImports, HlmDialogImports, HlmInputImports],
  providers: [provideIcons({ lucideCalendar, lucideSave, lucideLoader2 })],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './annee-academique-form-dialog.component.html',
})
export class AnneeAcademiqueFormDialogComponent implements OnInit, OnDestroy {
  private readonly _fb = inject(FormBuilder);
  private readonly _dialogRef = inject(BrnDialogRef);
  private readonly _context = injectBrnDialogContext<AnneeAcademiqueFormDialogContext>();
  private readonly _service = inject(AnneeAcademiqueService);

  readonly annee = this._context?.annee;
  readonly isEditMode = Boolean(this.annee);

  // État de l'opération en cours : doit être déclaré APRÈS isEditMode
  private readonly _state = this.isEditMode
    ? this._service.updateAnneeAcademiqueState
    : this._service.createAnneeAcademiqueState;

  readonly isSubmitting = this._state.loading;

  // Erreur locale (validation des dates), prioritaire sur l'erreur de l'API
  private readonly _erreurLocale = signal<string | null>(null);
  readonly errorMessage = computed(() => this._erreurLocale() ?? this._state.error());

  readonly form = this._fb.nonNullable.group({
    libelle: [
      '',
      [Validators.required, Validators.maxLength(20), Validators.pattern(LIBELLE_REGEX)],
    ],
    dateDebut: ['', [Validators.required]],
    dateFin: ['', [Validators.required]],
    estActive: [false],
  });

  ngOnInit(): void {
    if (this.annee) {
      this.form.patchValue({
        libelle: this.annee.libelle,
        dateDebut: this.annee.dateDebut.slice(0, 10), // garde yyyy-MM-dd
        dateFin: this.annee.dateFin.slice(0, 10),
        estActive: this.annee.estActive,
      });
    }
  }

  ngOnDestroy(): void {
    this._service.createAnneeAcademiqueState.reset();
    this._service.updateAnneeAcademiqueState.reset();
  }

  champInvalide(nom: string): boolean {
    const c = this.form.get(nom);
    return !!c && c.invalid && c.touched;
  }

  fermer(): void {
    this._dialogRef.close();
  }

  soumettre(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const val = this.form.getRawValue();
    if (val.dateFin <= val.dateDebut) {
      this._erreurLocale.set('La date de fin doit être postérieure à la date de début.');
      return;
    }
    this._erreurLocale.set(null);

    if (this.isEditMode && this.annee) {
      this._service
        .updateAnneeAcademique(this.annee.id, {
          libelle: val.libelle.trim(),
          dateDebut: val.dateDebut,
          dateFin: val.dateFin,
        })
        .subscribe({
          next: (updated) =>
            this._dialogRef.close({ action: 'modifie', libelle: updated.libelle }),
          error: () => {}, // le message est déjà dans le state du service
        });
      return;
    }

    this._service
      .createAnneeAcademique({
        libelle: val.libelle.trim(),
        dateDebut: val.dateDebut,
        dateFin: val.dateFin,
        estActive: val.estActive,
      })
      .subscribe({
        next: (created) => this._dialogRef.close({ action: 'cree', libelle: created.libelle }),
        error: () => {}, // le message est déjà dans le state du service
      });
  }
}