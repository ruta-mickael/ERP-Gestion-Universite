import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideBuilding2, lucideLoader2, lucideX } from '@ng-icons/lucide';
import { BrnDialogRef, injectBrnDialogContext } from '@spartan-ng/brain/dialog';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmDialogImports } from '@spartan-ng/helm/dialog';
import { HlmInputImports } from '@spartan-ng/helm/input';
import { HlmSelectImports } from '@spartan-ng/helm/select';
import { HlmTextareaImports } from '@spartan-ng/helm/textarea';
import {
  CreateEtablissementRequest,
  EtablissementItem,
  StatutEtablissement,
  TypeEtablissement,
  UpdateEtablissementRequest
} from '../../data-access/etablissement.model';
import { EtablissementService } from '../../data-access/etablissement.service';

export interface EtablissementFormDialogContext {
  mode: 'creation' | 'edition';
  etablissement?: EtablissementItem;
}

@Component({
  selector: 'app-etablissement-form-dialog',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    NgIcon,
    HlmButtonImports,
    HlmInputImports,
    HlmSelectImports,
    HlmTextareaImports,
    HlmDialogImports
  ],
  providers: [provideIcons({ lucideBuilding2, lucideLoader2, lucideX })],
  templateUrl: './etablissement-form-dialog.component.html'
})
export class EtablissementFormDialogComponent implements OnInit {
  private readonly _dialogRef = inject(BrnDialogRef);
  private readonly _context = injectBrnDialogContext<EtablissementFormDialogContext>();
  private readonly _service = inject(EtablissementService);

  readonly mode = this._context?.mode ?? 'creation';
  readonly isEdition = this.mode === 'edition';
  readonly etablissement = this._context?.etablissement;

  // Signaux d'état métier (conformes aux règles)
  readonly isSubmitting = signal<boolean>(false);
  readonly messageErreur = signal<string | null>(null);

  readonly form = new FormGroup({
    nom: new FormControl('', [Validators.required, Validators.maxLength(100)]),
    sigle: new FormControl('', [Validators.maxLength(30)]),
    type: new FormControl<TypeEtablissement>('Faculté', [Validators.required]),
    responsableNom: new FormControl('', [Validators.maxLength(100)]),
    responsableTitre: new FormControl('Doyen de Faculté', [Validators.maxLength(50)]),
    adresse: new FormControl('', [Validators.required, Validators.maxLength(200)]),
    codePostal: new FormControl('101', [Validators.required, Validators.maxLength(10)]),
    ville: new FormControl('Antananarivo', [Validators.required, Validators.maxLength(50)]),
    pays: new FormControl('Madagascar', [Validators.required, Validators.maxLength(50)]),
    telephone: new FormControl('', [Validators.required, Validators.maxLength(20)]),
    email: new FormControl('', [Validators.required, Validators.email, Validators.maxLength(50)]),
    siteWeb: new FormControl(''),
    capaciteAccueil: new FormControl<number>(1500, [Validators.min(10)]),
    description: new FormControl(''),
    statut: new FormControl<StatutEtablissement>('actif')
  });

  ngOnInit(): void {
    if (this.isEdition && this.etablissement) {
      this.form.patchValue({
        nom: this.etablissement.nom,
        sigle: this.etablissement.sigle ?? '',
        type: this.etablissement.type,
        responsableNom: this.etablissement.responsableNom ?? '',
        responsableTitre: this.etablissement.responsableTitre ?? '',
        adresse: this.etablissement.adresse,
        codePostal: this.etablissement.codePostal,
        ville: this.etablissement.ville,
        pays: this.etablissement.pays,
        telephone: this.etablissement.telephone,
        email: this.etablissement.email,
        siteWeb: this.etablissement.siteWeb ?? '',
        capaciteAccueil: this.etablissement.capaciteAccueil ?? 1500,
        description: this.etablissement.description ?? '',
        statut: this.etablissement.statut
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

    if (this.isEdition && this.etablissement) {
      const payload: UpdateEtablissementRequest = {
        nom: val.nom!,
        sigle: val.sigle || null,
        type: val.type as TypeEtablissement,
        responsableNom: val.responsableNom || undefined,
        responsableTitre: val.responsableTitre || undefined,
        adresse: val.adresse!,
        codePostal: val.codePostal!,
        ville: val.ville!,
        pays: val.pays!,
        telephone: val.telephone!,
        email: val.email!,
        siteWeb: val.siteWeb || null,
        capaciteAccueil: val.capaciteAccueil ? Number(val.capaciteAccueil) : undefined,
        description: val.description || null,
        statut: val.statut as StatutEtablissement
      };

      this._service.modifier(this.etablissement.id, payload).subscribe({
        next: (maj) => {
          this.isSubmitting.set(false);
          this._dialogRef.close({ action: 'modifie', item: maj });
        },
        error: (err) => {
          this.isSubmitting.set(false);
          this.messageErreur.set(err?.error?.message || 'Erreur lors de la modification de l\'établissement.');
        }
      });
    } else {
      const payload: CreateEtablissementRequest = {
        nom: val.nom!,
        sigle: val.sigle || null,
        type: val.type as TypeEtablissement,
        responsableNom: val.responsableNom || undefined,
        responsableTitre: val.responsableTitre || undefined,
        adresse: val.adresse!,
        codePostal: val.codePostal!,
        ville: val.ville!,
        pays: val.pays!,
        telephone: val.telephone!,
        email: val.email!,
        siteWeb: val.siteWeb || null,
        capaciteAccueil: val.capaciteAccueil ? Number(val.capaciteAccueil) : 1000,
        description: val.description || null,
        statut: (val.statut as StatutEtablissement) || 'actif'
      };

      this._service.creer(payload).subscribe({
        next: (cree) => {
          this.isSubmitting.set(false);
          this._dialogRef.close({ action: 'cree', item: cree });
        },
        error: (err) => {
          this.isSubmitting.set(false);
          this.messageErreur.set(err?.error?.message || 'Erreur lors de la création de l\'établissement.');
        }
      });
    }
  }
}
