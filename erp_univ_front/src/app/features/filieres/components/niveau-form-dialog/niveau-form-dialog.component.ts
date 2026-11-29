import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideLayers, lucideLoader2, lucideSave } from '@ng-icons/lucide';
import { BrnDialogRef, injectBrnDialogContext } from '@spartan-ng/brain/dialog';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmDialogImports } from '@spartan-ng/helm/dialog';
import { HlmInputImports } from '@spartan-ng/helm/input';
import { HlmSelectImports } from '@spartan-ng/helm/select';
import { CycleNiveau, NiveauItem } from '../../data-access/filiere.model';
import { FiliereService } from '../../data-access/filiere.service';

export interface NiveauFormDialogContext {
  niveau?: NiveauItem;
}

@Component({
  selector: 'app-niveau-form-dialog',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    NgIcon,
    HlmButtonImports,
    HlmDialogImports,
    HlmInputImports,
    HlmSelectImports
  ],
  providers: [provideIcons({ lucideLayers, lucideSave, lucideLoader2 })],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './niveau-form-dialog.component.html'
})
export class NiveauFormDialogComponent implements OnInit {
  private readonly _fb = inject(FormBuilder);
  private readonly _dialogRef = inject(BrnDialogRef);
  private readonly _context = injectBrnDialogContext<NiveauFormDialogContext>();
  private readonly _service = inject(FiliereService);

  readonly niveau = this._context?.niveau;
  readonly isEditMode = Boolean(this.niveau);
  readonly isSubmitting = signal<boolean>(false);
  readonly errorMessage = signal<string | null>(null);

  readonly cycles: readonly CycleNiveau[] = ['Licence', 'Master', 'Doctorat'];

  readonly form = this._fb.nonNullable.group({
    code: ['', [Validators.required, Validators.maxLength(20)]],
    nom: ['', [Validators.required, Validators.maxLength(100)]],
    ordre: [1, [Validators.required, Validators.min(1), Validators.max(20)]],
    cycle: ['Licence' as CycleNiveau, [Validators.required]]
  });

  ngOnInit(): void {
    if (this.niveau) {
      this.form.patchValue({
        code: this.niveau.code,
        nom: this.niveau.nom,
        ordre: this.niveau.ordre,
        cycle: this.niveau.cycle
      });
    } else {
      const nextOrder = this._service.niveaux().length + 1;
      this.form.patchValue({ ordre: nextOrder });
    }
  }

  definirCycle(val: unknown): void {
    this.form.controls.cycle.setValue((val as CycleNiveau) || 'Licence');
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

    if (this.isEditMode && this.niveau) {
      this._service.modifierNiveau(this.niveau.id, val).subscribe({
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

    this._service.creerNiveau(val).subscribe({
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
