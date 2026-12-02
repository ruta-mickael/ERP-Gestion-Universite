import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  lucideArrowLeft,
  lucideBriefcase,
  lucideCalendar,
  lucideCreditCard,
  lucideGraduationCap,
  lucideMail,
  lucideMapPin,
  lucidePencil,
  lucidePhone,
  lucideTrash2,
  lucideUser,
  lucideUsersRound
} from '@ng-icons/lucide';
import { HlmBadgeImports } from '@spartan-ng/helm/badge';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmCardImports } from '@spartan-ng/helm/card';
import { HlmDialogService } from '@spartan-ng/helm/dialog';
import { HlmSeparatorImports } from '@spartan-ng/helm/separator';
import { HlmSkeletonImports } from '@spartan-ng/helm/skeleton';
import { toast } from '@spartan-ng/helm/sonner';
import { EtudiantDeleteDialogComponent } from '../../components/etudiant-delete-dialog/etudiant-delete-dialog.component';
import { EtudiantItem, RoleParent, StatutEtudiant } from '../../data-access/etudiant.model';
import { EtudiantService } from '../../data-access/etudiant.service';

@Component({
  selector: 'app-etudiant-detail',
  standalone: true,
  imports: [
    DatePipe,
    RouterLink,
    NgIcon,
    HlmButtonImports,
    HlmBadgeImports,
    HlmCardImports,
    HlmSeparatorImports,
    HlmSkeletonImports
  ],
  providers: [
    provideIcons({
      lucideArrowLeft,
      lucidePencil,
      lucideTrash2,
      lucideUser,
      lucideMail,
      lucidePhone,
      lucideMapPin,
      lucideCalendar,
      lucideCreditCard,
      lucideGraduationCap,
      lucideUsersRound,
      lucideBriefcase
    })
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './etudiant-detail.component.html'
})
export class EtudiantDetailComponent implements OnInit {
  private readonly _route = inject(ActivatedRoute);
  private readonly _router = inject(Router);
  private readonly _service = inject(EtudiantService);
  private readonly _dialogService = inject(HlmDialogService);

  readonly etudiant = signal<EtudiantItem | null>(null);
  readonly isLoading = signal<boolean>(true);
  readonly errorMessage = signal<string | null>(null);

  readonly age = computed<number | null>(() => {
    const e = this.etudiant();
    if (!e?.dateNaissance) return null;
    const birth = new Date(e.dateNaissance);
    if (Number.isNaN(birth.getTime())) return null;
    const today = new Date();
    let years = today.getFullYear() - birth.getFullYear();
    const m = today.getMonth() - birth.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) {
      years--;
    }
    return years;
  });

  ngOnInit(): void {
    const id = this._route.snapshot.paramMap.get('id');
    if (!id) {
      this.errorMessage.set('Identifiant étudiant manquant.');
      this.isLoading.set(false);
      return;
    }

    this._service.obtenirParId(id).subscribe({
      next: (item) => {
        this.etudiant.set(item);
        this.isLoading.set(false);
      },
      error: (err) => {
        this.errorMessage.set(err?.message || 'Dossier étudiant introuvable.');
        this.isLoading.set(false);
      }
    });
  }

  ouvrirSuppression(): void {
    const e = this.etudiant();
    if (!e) return;

    const ref = this._dialogService.open(EtudiantDeleteDialogComponent, {
      context: { etudiant: e },
      contentClass: 'sm:max-w-md'
    });

    ref.closed$.subscribe((res: unknown) => {
      const result = res as { action?: string; nomComplet?: string } | undefined;
      if (result?.action === 'supprime') {
        toast.success(`Étudiant ${result.nomComplet} supprimé avec succès.`);
        this._router.navigate(['/etudiants']);
      }
    });
  }

  initiales(e: EtudiantItem): string {
    const n = e.nom?.trim().charAt(0) ?? '';
    const p = e.prenom?.trim().charAt(0) ?? '';
    return `${n}${p}`.toUpperCase() || 'ET';
  }

  libelleStatut(statut: StatutEtudiant): string {
    switch (statut) {
      case 'Actif':
        return 'Actif';
      case 'Diplome':
        return 'Diplômé';
      case 'Inactif':
        return 'Inactif';
      case 'Abandonne':
        return 'Abandonné';
    }
  }

  classeBadgeStatut(statut: StatutEtudiant): string {
    switch (statut) {
      case 'Actif':
        return 'border-emerald-200 bg-emerald-50 text-emerald-700';
      case 'Diplome':
        return 'border-blue-200 bg-blue-50 text-blue-700';
      case 'Inactif':
        return 'border-amber-200 bg-amber-50 text-amber-700';
      case 'Abandonne':
        return 'border-rose-200 bg-rose-50 text-rose-700';
    }
  }

  libelleRoleParent(role: RoleParent): string {
    switch (role) {
      case 'Pere':
        return 'Père';
      case 'Mere':
        return 'Mère';
      case 'Tuteur':
        return 'Tuteur légal';
    }
  }
}
