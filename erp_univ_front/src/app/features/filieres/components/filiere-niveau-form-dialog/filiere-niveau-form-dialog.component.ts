import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideGitBranch, lucideLoader2, lucideSave } from '@ng-icons/lucide';
import { BrnDialogRef, injectBrnDialogContext } from '@spartan-ng/brain/dialog';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmDialogImports } from '@spartan-ng/helm/dialog';
import { HlmInputImports } from '@spartan-ng/helm/input';
import { HlmSelectImports } from '@spartan-ng/helm/select';
import { FiliereService } from '../../data-access/filiere.service';

export interface FiliereNiveauFormDialogContext {
  filiereId?: string;
}

@Component({
  selector: 'app-filiere-niveau-form-dialog',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    NgIcon,
    HlmButtonImports,
    HlmDialogImports,
    HlmInputImports,
    HlmSelectImports
  ],
  providers: [provideIcons({ lucideGitBranch, lucideSave, lucideLoader2 })],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './filiere-niveau-form-dialog.component.html'
})
export class FiliereNiveauFormDialogComponent implements OnInit {
  private readonly _fb = inject(FormBuilder);
  private readonly _dialogRef = inject(BrnDialogRef);
  private readonly _context = injectBrnDialogContext<FiliereNiveauFormDialogContext>();
  readonly service = inject(FiliereService);

  readonly isSubmitting = signal<boolean>(false);
  readonly errorMessage = signal<string | null>(null);

  readonly form = this._fb.nonNullable.group({
    filiereId: ['', [Validators.required]],
    niveauId: ['', [Validators.required]],
    libelleAffiche: ['']
  });

  ngOnInit(): void {
    const defFiliere = this._context?.filiereId || this.service.filieres()[0]?.id || '';
    const defNiveau = this.service.niveaux()[0]?.id || '';
    this.form.patchValue({ filiereId: defFiliere, niveauId: defNiveau });
  }

  nomFiliere(id: string): string {
    const f = this.service.filieres().find((x) => x.id === id);
    return f ? `${f.code} — ${f.nom}` : 'Sélectionner une filière';
  }

  nomNiveau(id: string): string {
    const n = this.service.niveaux().find((x) => x.id === id);
    return n ? `${n.code} — ${n.nom}` : 'Sélectionner un niveau';
  }

  definirFiliere(val: unknown): void {
    this.form.controls.filiereId.setValue((val as string) || '');
  }

  definirNiveau(val: unknown): void {
    this.form.controls.niveauId.setValue((val as string) || '');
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
    const existeDeja = this.service
      .associations()
      .some((a) => a.filiereId === val.filiereId && a.niveauId === val.niveauId);

    if (existeDeja) {
      this.errorMessage.set('Cette association filière / niveau existe déjà.');
      return;
    }

    this.isSubmitting.set(true);
    this.errorMessage.set(null);

    this.service
      .associerFiliereNiveau({
        filiereId: val.filiereId,
        niveauId: val.niveauId,
        libelleAffiche: val.libelleAffiche || null
      })
      .subscribe({
        next: (created) => {
          this.isSubmitting.set(false);
          this._dialogRef.close({ action: 'associe', libelle: created.libelleAffiche });
        },
        error: (err) => {
          this.isSubmitting.set(false);
          this.errorMessage.set(err?.error?.message || "Erreur lors de l'association.");
        }
      });
  }
}
