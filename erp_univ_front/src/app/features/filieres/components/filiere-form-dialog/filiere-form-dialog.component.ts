import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideBookOpen, lucideLoader2, lucideSave } from '@ng-icons/lucide';
import { BrnDialogRef, injectBrnDialogContext } from '@spartan-ng/brain/dialog';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmDialogImports } from '@spartan-ng/helm/dialog';
import { HlmInputImports } from '@spartan-ng/helm/input';
import { FiliereItem } from '../../data-access/filiere.model';
import { FiliereService } from '../../data-access/filiere.service';

export interface FiliereFormDialogContext {
  filiere?: FiliereItem;
}

@Component({
  selector: 'app-filiere-form-dialog',
  standalone: true,
  imports: [ReactiveFormsModule, NgIcon, HlmButtonImports, HlmDialogImports, HlmInputImports],
  providers: [provideIcons({ lucideBookOpen, lucideSave, lucideLoader2 })],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './filiere-form-dialog.component.html'
})
export class FiliereFormDialogComponent implements OnInit {
  private readonly _fb = inject(FormBuilder);
  private readonly _dialogRef = inject(BrnDialogRef);
  private readonly _context = injectBrnDialogContext<FiliereFormDialogContext>();
  private readonly _service = inject(FiliereService);

  readonly filiere = this._context?.filiere;
  readonly isEditMode = Boolean(this.filiere);
  readonly isSubmitting = signal<boolean>(false);
  readonly errorMessage = signal<string | null>(null);

  readonly form = this._fb.nonNullable.group({
    code: ['', [Validators.required, Validators.maxLength(20)]],
    nom: ['', [Validators.required, Validators.maxLength(150)]],
    description: ['']
  });

  ngOnInit(): void {
    if (this.filiere) {
      this.form.patchValue({
        code: this.filiere.code,
        nom: this.filiere.nom,
        description: this.filiere.description ?? ''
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

    this.isSubmitting.set(true);
    this.errorMessage.set(null);
    const val = this.form.getRawValue();

    if (this.isEditMode && this.filiere) {
      this._service
        .modifierFiliere(this.filiere.id, {
          code: val.code,
          nom: val.nom,
          description: val.description || null
        })
        .subscribe({
          next: (updated) => {
            this.isSubmitting.set(false);
            this._dialogRef.close({ action: 'modifie', nom: updated.nom });
          },
          error: (err) => {
            this.isSubmitting.set(false);
            this.errorMessage.set(err?.error?.message || 'Erreur lors de la modification.');
          }
        });
      return;
    }

    this._service
      .creerFiliere({
        code: val.code,
        nom: val.nom,
        description: val.description || null
      })
      .subscribe({
        next: (created) => {
          this.isSubmitting.set(false);
          this._dialogRef.close({ action: 'cree', nom: created.nom });
        },
        error: (err) => {
          this.isSubmitting.set(false);
          this.errorMessage.set(err?.error?.message || 'Erreur lors de la création.');
        }
      });
  }
}
