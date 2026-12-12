import { Component, DestroyRef, OnInit, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  lucideBuilding2,
  lucideCheck,
  lucideChevronDown,
  lucideCopy,
  lucideKeyRound,
  lucideLoader2,
  lucideShieldCheck,
  lucideX,
} from '@ng-icons/lucide';
import { BrnDialogRef, injectBrnDialogContext } from '@spartan-ng/brain/dialog';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmDialogImports } from '@spartan-ng/helm/dialog';
import { HlmInputImports } from '@spartan-ng/helm/input';
import { HlmSelectImports } from '@spartan-ng/helm/select';
import { HlmTextareaImports } from '@spartan-ng/helm/textarea';
import { extraireErreurMsg } from '../../../../shared/helper/extraireErreurMsg';
import {
  CreateEtablissementRequest,
  CreateEtablissementResponse,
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

// Mêmes règles que CreateEtablissementValidator côté backend
const CODE_REGEX = /^[A-Z0-9]{2,20}$/;
const TELEPHONE_REGEX = /^\+?[0-9 ]{8,20}$/;
const EMAIL_REGEX = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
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
  providers: [
    provideIcons({
      lucideBuilding2,
      lucideCheck,
      lucideChevronDown,
      lucideCopy,
      lucideKeyRound,
      lucideLoader2,
      lucideShieldCheck,
      lucideX,
    }),
  ],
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
  readonly resultatCreation = signal<CreateEtablissementResponse | null>(null);
  readonly motDePasseCopie = signal<boolean>(false);

  readonly form = this._fb.nonNullable.group({
    nom: ['', [Validators.required, Validators.maxLength(200)]],
    sigle: ['', [Validators.required, Validators.maxLength(30)]],
    code: ['', [Validators.required, Validators.pattern(CODE_REGEX)]],
    type: ['prive' as TypeEtablissement, [Validators.required]],
    adresse: ['', [Validators.required, Validators.maxLength(200)]],
    codePostal: ['101', [Validators.maxLength(10)]],
    ville: ['Antananarivo', [Validators.required, Validators.maxLength(50)]],
    pays: ['Madagascar', [Validators.required, Validators.maxLength(100)]],
    telephone: ['', [Validators.required, Validators.maxLength(20), Validators.pattern(TELEPHONE_REGEX)]],
    email: ['', [Validators.required, Validators.pattern(EMAIL_REGEX), Validators.maxLength(100)]],
    siteWeb: ['', [Validators.maxLength(100), Validators.pattern(URL_REGEX)]],
    description: ['', [Validators.maxLength(500)]],
    statut: ['actif' as StatutEtablissement],
    // Premier administrateur : obligatoire en création, inutilisé en édition.
    // Le mot de passe n'est pas demandé : il est généré par le backend.
    adminEmail: [
      '',
      this.isEdition
        ? []
        : [Validators.required, Validators.pattern(EMAIL_REGEX), Validators.maxLength(100)],
    ],
    adminNomComplet: [
      '',
      this.isEdition ? [] : [Validators.required, Validators.maxLength(150)],
    ],
    adminTelephone: ['', [Validators.maxLength(20), Validators.pattern(TELEPHONE_REGEX)]],
  });

  ngOnInit(): void {
    if (this.isEdition && this.etablissement) {
      const e = this.etablissement;
      this.form.patchValue({
        nom: e.nom,
        sigle: e.sigle,
        code: e.code ?? '',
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

      // Le compte administrateur initial ne concerne que la création
      this.form.controls.adminEmail.disable();
      this.form.controls.adminNomComplet.disable();
      this.form.controls.adminTelephone.disable();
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
    // Après une création réussie, on transmet le résultat (avec le nom)
    // pour que la page parente affiche sa notification de succès.
    const resultat = this.resultatCreation();
    this._dialogRef.close(resultat ? { action: 'cree', item: resultat } : undefined);
  }

  async copierMotDePasse(): Promise<void> {
    const motDePasse = this.resultatCreation()?.adminMotDePasseTemporaire;
    if (!motDePasse) return;

    try {
      await navigator.clipboard.writeText(motDePasse);
      this.motDePasseCopie.set(true);
    } catch {
      this.motDePasseCopie.set(false);
    }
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
            extraireErreurMsg(err, "Erreur lors de la modification de l'établissement."),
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
        // Obligatoires côté backend en création (CreateEtablissementValidator)
        adminEmail: v.adminEmail.trim(),
        adminNomComplet: v.adminNomComplet.trim(),
        adminTelephone: ouNull(v.adminTelephone),
      };

      this._service.creer(payload).subscribe({
        next: (cree) => {
          this.isSubmitting.set(false);
          // Le mot de passe temporaire généré par le backend est affiché
          // une seule fois, dans cet écran de confirmation.
          this.resultatCreation.set(cree);
        },
        error: (err) => {
          this.isSubmitting.set(false);
          this.messageErreur.set(
            extraireErreurMsg(err, "Erreur lors de la création de l'établissement."),
          );
        },
      });
    }
  }
}