import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  lucideArrowRight,
  lucideArrowUpDown,
  lucideCalendar,
  lucideCreditCard,
  lucideEye,
  lucideFilter,
  lucideMail,
  lucideMapPin,
  lucideMoreHorizontal,
  lucidePencil,
  lucidePhone,
  lucidePlus,
  lucideRotateCcw,
  lucideSearch,
  lucideSparkles,
  lucideTrash2,
  lucideUserCheck,
  lucideUsers
} from '@ng-icons/lucide';
import { BrnPopoverImports } from '@spartan-ng/brain/popover';
import { HlmBadgeImports } from '@spartan-ng/helm/badge';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmCardImports } from '@spartan-ng/helm/card';
import { HlmDialogService } from '@spartan-ng/helm/dialog';
import { HlmInputImports } from '@spartan-ng/helm/input';
import { HlmPaginationImports } from '@spartan-ng/helm/pagination';
import { HlmSkeletonImports } from '@spartan-ng/helm/skeleton';
import { toast } from '@spartan-ng/helm/sonner';
import { ProfesseurDeleteDialogComponent } from '../../components/professeur-delete-dialog/professeur-delete-dialog.component';
import { ProfesseurDetailDialogComponent } from '../../components/professeur-detail-dialog/professeur-detail-dialog.component';
import { ProfesseurFormDialogComponent } from '../../components/professeur-form-dialog/professeur-form-dialog.component';
import { ProfesseurItem, TypeContratProfesseur } from '../../data-access/professeur.model';
import { ProfesseurService } from '../../data-access/professeur.service';

@Component({
  selector: 'app-professeur-list',
  standalone: true,
  imports: [
    DatePipe,
    NgIcon,
    HlmButtonImports,
    HlmInputImports,
    HlmBadgeImports,
    HlmCardImports,
    HlmSkeletonImports,
    HlmPaginationImports,
    BrnPopoverImports
  ],
  providers: [
    provideIcons({
      lucideUsers,
      lucideUserCheck,
      lucideMail,
      lucideSparkles,
      lucideMapPin,
      lucideSearch,
      lucideFilter,
      lucideRotateCcw,
      lucidePlus,
      lucidePhone,
      lucideCreditCard,
      lucideCalendar,
      lucideMoreHorizontal,
      lucideEye,
      lucidePencil,
      lucideTrash2,
      lucideArrowRight,
      lucideArrowUpDown
    })
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './professeur-list.component.html'
})
export class ProfesseurListComponent implements OnInit {
  readonly service = inject(ProfesseurService);
  private readonly _dialogService = inject(HlmDialogService);

  // --- Signaux d'état métier ---
  readonly termeRecherche = signal<string>('');
  readonly filtreContrat = signal<'tous' | TypeContratProfesseur>('tous');
  readonly triDate = signal<'recent' | 'ancien'>('recent');

  readonly aDesFiltresActifs = computed(() =>
    this.termeRecherche().trim().length > 0 ||
    this.filtreContrat() !== 'tous' ||
    this.triDate() !== 'recent'
  );

  ngOnInit(): void {
    this.appliquerFiltres();
  }

  onRechercheInput(event: Event): void {
    const valeur = (event.target as HTMLInputElement).value;
    this.termeRecherche.set(valeur);
    this.appliquerFiltres();
  }

  changerFiltreContrat(contrat: 'tous' | TypeContratProfesseur): void {
    this.filtreContrat.set(contrat);
    this.appliquerFiltres();
  }

  basculerTriDate(tri?: 'recent' | 'ancien'): void {
    this.triDate.set(tri ?? (this.triDate() === 'recent' ? 'ancien' : 'recent'));
    this.appliquerFiltres();
  }

  reinitialiserFiltres(): void {
    this.termeRecherche.set('');
    this.filtreContrat.set('tous');
    this.triDate.set('recent');
    this.appliquerFiltres();
  }

  appliquerFiltres(): void {
    this.service.charger({
      recherche: this.termeRecherche(),
      filtreContrat: this.filtreContrat(),
      triDate: this.triDate(),
      page: 1
    });
  }

  pagePrecedente(): void {
    if (this.service.aPagePrecedente()) {
      this.service.charger({
        recherche: this.termeRecherche(),
        filtreContrat: this.filtreContrat(),
        triDate: this.triDate(),
        page: this.service.page() - 1
      });
    }
  }

  pageSuivante(): void {
    if (this.service.aPageSuivante()) {
      this.service.charger({
        recherche: this.termeRecherche(),
        filtreContrat: this.filtreContrat(),
        triDate: this.triDate(),
        page: this.service.page() + 1
      });
    }
  }

  // --- Modales Spartan UI (HlmDialogService) ---
  ouvrirCreation(): void {
    const ref = this._dialogService.open(ProfesseurFormDialogComponent, {
      context: { mode: 'creation' },
      contentClass: 'sm:max-w-xl'
    });

    ref.closed$.subscribe((res: any) => {
      if (res?.action === 'cree') {
        toast.success(`Le professeur « ${res.item?.nom} ${res.item?.prenom ?? ''} » a été créé avec succès.`);
      }
    });
  }

  ouvrirModification(prof: ProfesseurItem): void {
    const ref = this._dialogService.open(ProfesseurFormDialogComponent, {
      context: { mode: 'edition', professeur: prof },
      contentClass: 'sm:max-w-xl'
    });

    ref.closed$.subscribe((res: any) => {
      if (res?.action === 'modifie') {
        toast.success(`Le dossier de « ${res.item?.nom} ${res.item?.prenom ?? ''} » a été mis à jour.`);
      }
    });
  }

  ouvrirDetail(prof: ProfesseurItem): void {
    this._dialogService.open(ProfesseurDetailDialogComponent, {
      context: { professeur: prof },
      contentClass: 'sm:max-w-xl'
    });
  }

  ouvrirSuppression(prof: ProfesseurItem): void {
    const ref = this._dialogService.open(ProfesseurDeleteDialogComponent, {
      context: { professeur: prof },
      contentClass: 'sm:max-w-md'
    });

    ref.closed$.subscribe((res: any) => {
      if (res?.action === 'supprime') {
        toast.success(`Le dossier de « ${res.nomComplet} » a été supprimé.`);
      }
    });
  }

  getInitiales(prof: ProfesseurItem): string {
    const n = prof.nom?.trim().charAt(0) ?? '';
    const p = prof.prenom?.trim().charAt(0) ?? '';
    return `${n}${p}`.toUpperCase() || 'PR';
  }
}
