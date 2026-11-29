import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideLoader2, lucideSave } from '@ng-icons/lucide';
import { BrnDialogRef, injectBrnDialogContext } from '@spartan-ng/brain/dialog';
import { HlmBadgeImports } from '@spartan-ng/helm/badge';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmDialogImports } from '@spartan-ng/helm/dialog';
import { HlmInputImports } from '@spartan-ng/helm/input';
import { HlmSelectImports } from '@spartan-ng/helm/select';
import { HlmSeparatorImports } from '@spartan-ng/helm/separator';
import {
  CreateProfesseurRequest,
  ProfesseurItem,
  TypeContratProfesseur,
  UpdateProfesseurRequest
} from '../../data-access/professeur.model';
import { ProfesseurService } from '../../data-access/professeur.service';

export interface ProfesseurFormDialogContext {
  mode: 'creation' | 'edition';
  professeur?: ProfesseurItem;
}

@Component({
  selector: 'app-professeur-form-dialog',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    NgIcon,
    HlmButtonImports,
    HlmInputImports,
    HlmSelectImports,
    HlmDialogImports,
    HlmSeparatorImports,
    HlmBadgeImports
  ],
  providers: [provideIcons({ lucideLoader2, lucideSave })],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './professeur-form-dialog.component.html'
})
export class ProfesseurFormDialogComponent implements OnInit {
  private readonly _dialogRef = inject(BrnDialogRef);
  private readonly _context = injectBrnDialogContext<ProfesseurFormDialogContext>();
  private readonly _service = inject(ProfesseurService);

  readonly mode = this._context?.mode ?? 'creation';
  readonly isEdition = this.mode === 'edition';
  readonly professeur = this._context?.professeur;

  readonly isSubmitting = signal<boolean>(false);
  readonly messageErreur = signal<string | null>(null);

  readonly form = new FormGroup({
    nom: new FormControl('', [Validators.required, Validators.maxLength(100)]),
    prenom: new FormControl('', [Validators.maxLength(100)]),
    typeContrat: new FormControl<TypeContratProfesseur>('titulaire', [Validators.required]),
    dateNaissance: new FormControl('', [Validators.required]),
    lieuNaissance: new FormControl('', [Validators.required, Validators.maxLength(100)]),
    numeroTelephone: new FormControl('', [Validators.required, Validators.maxLength(20)]),
    email: new FormControl('', [Validators.email]),
    numeroCin: new FormControl('', [Validators.required, Validators.maxLength(17)])
  });

  ngOnInit(): void {
    if (this.isEdition && this.professeur) {
      this.form.patchValue({
        nom: this.professeur.nom,
        prenom: this.professeur.prenom ?? '',
        typeContrat: this.professeur.typeContrat ?? 'titulaire',
        dateNaissance: this.professeur.dateNaissance,
        lieuNaissance: this.professeur.lieuNaissance,
        numeroTelephone: this.professeur.numeroTelephone,
        email: this.professeur.email ?? '',
        numeroCin: this.professeur.numeroCin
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
    this.messageErreur.set(null);
    const val = this.form.value;

    const payload: CreateProfesseurRequest | UpdateProfesseurRequest = {
      nom: val.nom!.trim(),
      prenom: val.prenom?.trim() || null,
      typeContrat: (val.typeContrat as TypeContratProfesseur) || 'titulaire',
      dateNaissance: val.dateNaissance!,
      lieuNaissance: val.lieuNaissance!.trim(),
      numeroTelephone: val.numeroTelephone!.trim(),
      email: val.email?.trim() || null,
      numeroCin: val.numeroCin!.trim()
    };

    if (this.isEdition && this.professeur) {
      this._service.modifier(this.professeur.id, payload).subscribe({
        next: (maj) => {
          this.isSubmitting.set(false);
          this._dialogRef.close({ action: 'modifie', item: maj });
        },
        error: (err) => {
          this.isSubmitting.set(false);
          this.messageErreur.set(err?.error?.message || 'Erreur lors de la modification du professeur.');
        }
      });
    } else {
      this._service.creer(payload).subscribe({
        next: (cree) => {
          this.isSubmitting.set(false);
          this._dialogRef.close({ action: 'cree', item: cree });
        },
        error: (err) => {
          this.isSubmitting.set(false);
          this.messageErreur.set(err?.error?.message || 'Erreur lors de l\'enregistrement du professeur.');
        }
      });
    }
  }
}
