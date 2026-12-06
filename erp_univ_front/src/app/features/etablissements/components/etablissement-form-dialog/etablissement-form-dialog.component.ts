import { Component, DestroyRef, OnInit, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideBuilding2, lucideChevronDown, lucideLoader2, lucideX } from '@ng-icons/lucide';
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
  UpdateEtablissementRequest,
} from '../../data-access/etablissement.model';
import { EtablissementService } from '../../data-access/etablissement.service';

export interface EtablissementFormDialogContext {
  mode: 'creation' | 'edition';
  etablissement?: EtablissementItem;
}

const CODE_REGEX = /^[A-Z0-9]{2,20}$/;
const TELEPHONE_REGEX = /^(\+261|0)(\s?\d){9}$/;
const URL_REGEX = /^https?:\/\/\S+$/i;

// Chaîne vide -> null (pour ne pas stocker "" en base)
const ouNull = (valeur: string): string | null => valeur.trim() || null;

// "I.S.P.M." -> "ISPM", "École Normale" -> "ECOLENORMALE"
const versCode = (texte: string): string =>
  texte
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^A-Za-z0-9]/g, '')
    .toUpperCase();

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
    HlmDialogImports,
  ],
  providers: [provideIcons({ lucideBuilding2, lucideChevronDown, lucideLoader2, lucideX })],
  templateUrl: './etablissement-form-dialog.component.html',
})
export class EtablissementFormDialogComponent implements OnInit {
  private readonly _fb = inject(FormBuilder);
  private readonly _dialogRef = inject(BrnDialogRef);
  private readonly _context = injectBrnDialogContext<EtablissementFormDialogContext>();
  private readonly _service = inject(EtablissementService);
  private readonly _destroyRef = inject(DestroyRef);

  readonly mode = this._context?.mode ?? 'creation';
  readonly isEdition = this.mode === 'edition';
  readonly etablissement = this._context?.etablissement;

  readonly afficherPlus = signal<boolean>(false);
  readonly isSubmitting = signal<boolean>(false);
  readonly messageErreur = signal<string | null>(null);

  readonly form = this._fb.nonNullable.group({
    nom: ['', [Validators.required, Validators.maxLength(200)]],
    sigle: ['', [Validators.required, Validators.maxLength(20)]],
    code: ['', [Validators.required, Validators.pattern(CODE_REGEX)]],
    type: ['prive' as TypeEtablissement, [Validators.required]],
    responsableNom: ['', [Validators.maxLength(100)]],
    responsableTitre: ['Doyen de Faculté', [Validators.maxLength(50)]],
    adresse: ['', [Validators.required, Validators.maxLength(200)]],
    codePostal: ['101', [Validators.maxLength(10)]],
    ville: ['Antananarivo', [Validators.required, Validators.maxLength(50)]],
    pays: ['Madagascar', [Validators.required, Validators.maxLength(100)]],
    telephone: ['', [Validators.required, Validators.pattern(TELEPHONE_REGEX)]],
    email: ['', [Validators.required, Validators.email, Validators.maxLength(100)]],
    siteWeb: ['', [Validators.maxLength(100), Validators.pattern(URL_REGEX)]],
    capaciteAccueil: [1500 as number | null, [Validators.min(10)]],
    description: ['', [Validators.maxLength(500)]],
    statut: ['actif' as StatutEtablissement],
  });

  ngOnInit(): void {
    if (this.isEdition && this.etablissement) {
      const e = this.etablissement;
      this.form.patchValue({
        nom: e.nom,
        sigle: e.sigle,
        code: e.code,
        type: (e.type.toLowerCase() ?? 'prive') as TypeEtablissement,
        adresse: e.adresse,
        codePostal: e.codePostal ?? '',
        ville: e.ville,
        pays: e.pays,
        telephone: e.telephone,
        email: e.email,
        siteWeb: e.siteWeb ?? '',
        description: e.description ?? '',
        statut: (e.statut.toLowerCase() ?? 'actif') as StatutEtablissement,
      });

      // Le code sert d'identifiant dans les matricules et les reçus : non modifiable
      this.form.controls.code.disable();
    } else {
      // Création : le code suit le sigle tant que l'utilisateur ne l'a pas modifié lui-même
      this.form.controls.sigle.valueChanges
        .pipe(takeUntilDestroyed(this._destroyRef))
        .subscribe((sigle) => {
          if (!this.form.controls.code.dirty) {
            this.form.controls.code.setValue(versCode(sigle));
          }
        });
    }
  }

  champInvalide(nom: string): boolean {
    const c = this.form.get(nom);
    return !!c && c.invalid && c.touched;
  }

  // Code : majuscules, lettres et chiffres uniquement
  onCodeInput(event: Event): void {
    const propre = versCode((event.target as HTMLInputElement).value);
    this.form.controls.code.setValue(propre);
    this.form.controls.code.markAsDirty();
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

    // getRawValue() inclut aussi les contrôles désactivés (le code en édition)
    const v = this.form.getRawValue();

    if (this.isEdition && this.etablissement) {
      const payload: UpdateEtablissementRequest = {
        nom: v.nom.trim(),
        sigle: v.sigle.trim(),
        type: v.type,
        adresse: v.adresse.trim(),
        codePostal: ouNull(v.codePostal),
        ville: v.ville.trim(),
        pays: v.pays.trim(),
        telephone: v.telephone.trim(),
        email: v.email.trim(),
        siteWeb: ouNull(v.siteWeb),
        description: ouNull(v.description),
        statut: v.statut,
      };

      this._service.modifier(this.etablissement.id, payload).subscribe({
        next: (maj) => {
          this.isSubmitting.set(false);
          this._dialogRef.close({ action: 'modifie', item: maj });
        },
        error: (err) => {
          this.isSubmitting.set(false);
          this.messageErreur.set(
            err?.error?.message || "Erreur lors de la modification de l'établissement.",
          );
        },
      });
    } else {
      const payload: CreateEtablissementRequest = {
        nom: v.nom.trim(),
        sigle: v.sigle.trim(),
        code: v.code.trim().toUpperCase(),
        type: v.type,
        adresse: v.adresse.trim(),
        codePostal: ouNull(v.codePostal),
        ville: v.ville.trim(),
        pays: v.pays.trim(),
        telephone: v.telephone.trim(),
        email: v.email.trim(),
        siteWeb: ouNull(v.siteWeb),
        description: ouNull(v.description),
        statut: v.statut || 'actif',
      };

      this._service.creer(payload).subscribe({
        next: (cree) => {
          this.isSubmitting.set(false);
          this._dialogRef.close({ action: 'cree', item: cree });
        },
        error: (err) => {
          this.isSubmitting.set(false);
          this.messageErreur.set(
            err?.error?.message || "Erreur lors de la création de l'établissement.",
          );
        },
      });
    }
  }
}