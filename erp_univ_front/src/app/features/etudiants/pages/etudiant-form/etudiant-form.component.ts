import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import {
  FormArray,
  FormBuilder,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  lucideArrowLeft,
  lucideLoader2,
  lucideMail,
  lucidePlus,
  lucideSave,
  lucideTrash2,
  lucideUser,
  lucideUsersRound
} from '@ng-icons/lucide';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmCardImports } from '@spartan-ng/helm/card';
import { HlmInputImports } from '@spartan-ng/helm/input';
import { HlmSelectImports } from '@spartan-ng/helm/select';
import { HlmSeparatorImports } from '@spartan-ng/helm/separator';
import { HlmSkeletonImports } from '@spartan-ng/helm/skeleton';
import { toast } from '@spartan-ng/helm/sonner';
import { RoleParent } from '../../data-access/etudiant.model';
import { EtudiantService } from '../../data-access/etudiant.service';

type ParentFormGroup = FormGroup<{
  role: FormControl<RoleParent>;
  nom: FormControl<string>;
  prenom: FormControl<string>;
  numeroTelephone: FormControl<string>;
  profession: FormControl<string>;
  email: FormControl<string>;
}>;

@Component({
  selector: 'app-etudiant-form',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    RouterLink,
    NgIcon,
    HlmButtonImports,
    HlmCardImports,
    HlmInputImports,
    HlmSelectImports,
    HlmSeparatorImports,
    HlmSkeletonImports
  ],
  providers: [
    provideIcons({
      lucideArrowLeft,
      lucideSave,
      lucideLoader2,
      lucidePlus,
      lucideTrash2,
      lucideUser,
      lucideMail,
      lucideUsersRound
    })
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './etudiant-form.component.html'
})
export class EtudiantFormComponent implements OnInit {
  private readonly _fb = inject(FormBuilder);
  private readonly _route = inject(ActivatedRoute);
  private readonly _router = inject(Router);
  private readonly _service = inject(EtudiantService);

  readonly isEditMode = signal<boolean>(false);
  readonly isLoadingData = signal<boolean>(false);
  readonly isSubmitting = signal<boolean>(false);
  readonly errorMessage = signal<string | null>(null);
  readonly etudiantId = signal<string | null>(null);

  readonly rolesDisponibles: ReadonlyArray<{ valeur: RoleParent; label: string }> = [
    { valeur: 'Pere', label: 'Père' },
    { valeur: 'Mere', label: 'Mère' },
    { valeur: 'Tuteur', label: 'Tuteur légal' }
  ];

  readonly form = this._fb.nonNullable.group({
    nom: ['', [Validators.required, Validators.maxLength(100)]],
    prenom: [''],
    dateNaissance: ['', [Validators.required]],
    lieuNaissance: ['', [Validators.required, Validators.maxLength(120)]],
    numeroCin: [''],
    numeroTelephone: ['', [Validators.required, Validators.maxLength(30)]],
    email: ['', [Validators.required, Validators.email, Validators.maxLength(150)]],
    parents: this._fb.array<ParentFormGroup>([])
  });

  get parentsArray(): FormArray<ParentFormGroup> {
    return this.form.controls.parents;
  }

  ngOnInit(): void {
    const id = this._route.snapshot.paramMap.get('id');
    if (id) {
      this.isEditMode.set(true);
      this.etudiantId.set(id);
      this.chargerEtudiant(id);
    } else {
      this.ajouterParent('Pere');
    }
  }

  private chargerEtudiant(id: string): void {
    this.isLoadingData.set(true);
    this._service.obtenirParId(id).subscribe({
      next: (etudiant) => {
        this.form.patchValue({
          nom: etudiant.nom,
          prenom: etudiant.prenom ?? '',
          dateNaissance: etudiant.dateNaissance,
          lieuNaissance: etudiant.lieuNaissance,
          numeroCin: etudiant.numeroCin ?? '',
          numeroTelephone: etudiant.numeroTelephone,
          email: etudiant.email
        });
        this.isLoadingData.set(false);
      },
      error: (err) => {
        this.isLoadingData.set(false);
        this.errorMessage.set(err?.message || "Impossible de charger le dossier de l'étudiant.");
      }
    });
  }

  creerParentGroup(roleDefaut: RoleParent = 'Tuteur'): ParentFormGroup {
    return this._fb.nonNullable.group({
      role: [roleDefaut, [Validators.required]],
      nom: ['', [Validators.required, Validators.maxLength(100)]],
      prenom: [''],
      numeroTelephone: ['', [Validators.required, Validators.maxLength(30)]],
      profession: ['', [Validators.required, Validators.maxLength(100)]],
      email: ['', [Validators.email]]
    });
  }

  ajouterParent(roleDefaut: RoleParent = 'Tuteur'): void {
    this.parentsArray.push(this.creerParentGroup(roleDefaut));
  }

  supprimerParent(index: number): void {
    this.parentsArray.removeAt(index);
  }

  definirRoleParent(index: number, valeur: unknown): void {
    const role = (valeur as RoleParent) || 'Tuteur';
    this.parentsArray.at(index).controls.role.setValue(role);
  }

  libelleRole(role: RoleParent): string {
    switch (role) {
      case 'Pere':
        return 'Père';
      case 'Mere':
        return 'Mère';
      case 'Tuteur':
        return 'Tuteur légal';
    }
  }

  soumettre(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      toast.error('Veuillez vérifier les champs obligatoires du formulaire.');
      return;
    }

    this.isSubmitting.set(true);
    this.errorMessage.set(null);
    const val = this.form.getRawValue();

    if (this.isEditMode() && this.etudiantId()) {
      const id = this.etudiantId()!;
      this._service
        .modifier(id, {
          nom: val.nom.trim(),
          prenom: val.prenom.trim() || null,
          dateNaissance: val.dateNaissance,
          lieuNaissance: val.lieuNaissance.trim(),
          numeroCin: val.numeroCin.trim() || null,
          numeroTelephone: val.numeroTelephone.trim(),
          email: val.email.trim()
        })
        .subscribe({
          next: (updated) => {
            this.isSubmitting.set(false);
            toast.success(`Dossier de ${updated.nom} ${updated.prenom ?? ''} mis à jour.`);
            this._router.navigate(['/etudiants', id]);
          },
          error: (err) => {
            this.isSubmitting.set(false);
            this.errorMessage.set(err?.error?.message || 'Erreur lors de la mise à jour.');
          }
        });
      return;
    }

    this._service
      .creer({
        nom: val.nom.trim(),
        prenom: val.prenom.trim() || null,
        dateNaissance: val.dateNaissance,
        lieuNaissance: val.lieuNaissance.trim(),
        numeroCin: val.numeroCin.trim() || null,
        numeroTelephone: val.numeroTelephone.trim(),
        email: val.email.trim(),
        parents: val.parents.map((p) => ({
          role: p.role,
          nom: p.nom.trim(),
          prenom: p.prenom.trim() || null,
          numeroTelephone: p.numeroTelephone.trim(),
          profession: p.profession.trim(),
          email: p.email.trim() || null
        }))
      })
      .subscribe({
        next: (created) => {
          this.isSubmitting.set(false);
          toast.success(`Étudiant ${created.nom} ${created.prenom ?? ''} inscrit avec succès.`);
          this._router.navigate(['/etudiants', created.id]);
        },
        error: (err) => {
          this.isSubmitting.set(false);
          this.errorMessage.set(err?.error?.message || "Erreur lors de l'inscription.");
        }
      });
  }
}
