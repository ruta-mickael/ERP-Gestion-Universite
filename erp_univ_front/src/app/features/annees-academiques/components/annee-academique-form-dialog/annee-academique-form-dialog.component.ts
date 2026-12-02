import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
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

@Component({
  selector: 'app-annee-academique-form-dialog',
  standalone: true,
  imports: [ReactiveFormsModule, NgIcon, HlmButtonImports, HlmDialogImports, HlmInputImports],
  providers: [provideIcons({ lucideCalendar, lucideSave, lucideLoader2 })],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './annee-academique-form-dialog.component.html'
})
export class AnneeAcademiqueFormDialogComponent implements OnInit {
  private readonly _fb = inject(FormBuilder);
  private readonly _dialogRef = inject(BrnDialogRef);
  private readonly _context = injectBrnDialogContext<AnneeAcademiqueFormDialogContext>();
  private readonly _service = inject(AnneeAcademiqueService);

  readonly annee = this._context?.annee;
  readonly isEditMode = Boolean(this.annee);
  readonly isSubmitting = signal<boolean>(false);
  readonly errorMessage = signal<string | null>(null);

  readonly form = this._fb.nonNullable.group({
    libelle: ['', [Validators.required, Validators.maxLength(20)]],
    dateDebut: ['', [Validators.required]],
    dateFin: ['', [Validators.required]],
    estActive: [false]
  });

  ngOnInit(): void {
    if (this.annee) {
      this.form.patchValue({
        libelle: this.annee.libelle,
        dateDebut: this.annee.dateDebut,
        dateFin: this.annee.dateFin,
        estActive: this.annee.estActive
      });
    }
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
      this.errorMessage.set('La date de fin doit être postérieure à la date de début.');
      return;
    }

    this.isSubmitting.set(true);
    this.errorMessage.set(null);

    if (this.isEditMode && this.annee) {
      this._service
        .modifier(this.annee.id, {
          libelle: val.libelle,
          dateDebut: val.dateDebut,
          dateFin: val.dateFin
        })
        .subscribe({
          next: (updated) => {
            this.isSubmitting.set(false);
            this._dialogRef.close({ action: 'modifie', libelle: updated.libelle });
          },
          error: (err) => {
            this.isSubmitting.set(false);
            this.errorMessage.set(err?.error?.message || 'Erreur lors de la modification.');
          }
        });
      return;
    }

    this._service
      .creer({
        libelle: val.libelle,
        dateDebut: val.dateDebut,
        dateFin: val.dateFin,
        estActive: val.estActive
      })
      .subscribe({
        next: (created) => {
          this.isSubmitting.set(false);
          this._dialogRef.close({ action: 'cree', libelle: created.libelle });
        },
        error: (err) => {
          this.isSubmitting.set(false);
          this.errorMessage.set(err?.error?.message || 'Erreur lors de la création.');
        }
      });
  }
}
