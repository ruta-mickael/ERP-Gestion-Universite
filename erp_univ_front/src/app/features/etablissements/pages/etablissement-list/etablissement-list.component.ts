import { DecimalPipe } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  OnInit,
  computed,
  inject,
  signal,
} from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  lucideAward,
  lucideBookOpen,
  lucideBuilding2,
  lucideChevronLeft,
  lucideChevronRight,
  lucideDownload,
  lucideExternalLink,
  lucideEye,
  lucideFilter,
  lucideGlobe,
  lucideGraduationCap,
  lucideLayoutGrid,
  lucideList,
  lucideMail,
  lucideMapPin,
  lucideMoreHorizontal,
  lucidePencil,
  lucidePhone,
  lucidePlus,
  lucideRefreshCw,
  lucideRotateCcw,
  lucideSearch,
  lucideShieldCheck,
  lucideTrash2,
  lucideTrendingUp,
  lucideUsers,
} from '@ng-icons/lucide';
import { BrnPopoverImports } from '@spartan-ng/brain/popover';
import { HlmBadgeImports } from '@spartan-ng/helm/badge';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmDialogService } from '@spartan-ng/helm/dialog';
import { HlmInputImports } from '@spartan-ng/helm/input';
import { HlmPaginationImports } from '@spartan-ng/helm/pagination';
import { HlmSkeletonImports } from '@spartan-ng/helm/skeleton';
import { toast } from '@spartan-ng/helm/sonner';
import { HlmTableImports } from '@spartan-ng/helm/table';
import { EtablissementDeleteDialogComponent } from '../../components/etablissement-delete-dialog/etablissement-delete-dialog.component';
import { EtablissementDetailDialogComponent } from '../../components/etablissement-detail-dialog/etablissement-detail-dialog.component';
import { EtablissementFormDialogComponent } from '../../components/etablissement-form-dialog/etablissement-form-dialog.component';
import {
  EtablissementItem,
  GetAllEtablissementsFilter,
} from '../../data-access/etablissement.model';
import { EtablissementService } from '../../data-access/etablissement.service';

export type StatutFiltre = 'tous' | 'actif' | 'suspendu' | 'inactif';
export type ModeVue = 'table' | 'grille';

@Component({
  selector: 'app-etablissement-list',
  standalone: true,
  imports: [
    DecimalPipe,
    NgIcon,
    HlmButtonImports,
    HlmInputImports,
    HlmTableImports,
    HlmBadgeImports,
    HlmSkeletonImports,
    HlmPaginationImports,
    BrnPopoverImports,
  ],
  providers: [
    provideIcons({
      lucideBuilding2,
      lucidePlus,
      lucideSearch,
      lucideMapPin,
      lucidePencil,
      lucideTrash2,
      lucideRefreshCw,
      lucideChevronLeft,
      lucideChevronRight,
      lucideUsers,
      lucideGraduationCap,
      lucideBookOpen,
      lucideAward,
      lucideLayoutGrid,
      lucideList,
      lucideDownload,
      lucideExternalLink,
      lucideShieldCheck,
      lucideTrendingUp,
      lucideEye,
      lucideFilter,
      lucideMoreHorizontal,
      lucideMail,
      lucidePhone,
      lucideGlobe,
      lucideRotateCcw,
    }),
  ],
  templateUrl: './etablissement-list.component.html',
})
export class EtablissementListComponent implements OnInit {
  // --- Dépendances ---
  readonly service = inject(EtablissementService);
  private readonly _dialogService = inject(HlmDialogService);
  private readonly _destroyRef = inject(DestroyRef);

  // --- État local de l'interface ---
  readonly termeRecherche = signal<string>('');
  readonly filtreStatut = signal<StatutFiltre>('tous');
  readonly estGrandEcran = signal<boolean>(
    typeof window !== 'undefined' ? window.innerWidth >= 1024 : true,
  );
  readonly modeVue = signal<ModeVue>(
    typeof window !== 'undefined' && window.innerWidth < 1024 ? 'grille' : 'table',
  );

  // --- État dérivé ---
  readonly aDesFiltresActifs = computed(
    () => this.termeRecherche().trim().length > 0 || this.filtreStatut() !== 'tous',
  );

  private readonly _filtresCourants = computed<GetAllEtablissementsFilter>(() => ({
    recherche: this.termeRecherche(),
    statut: this.filtreStatut(),
  }));

  // --- Cycle de vie ---
  ngOnInit(): void {
    this.initialiserDetectionEcran();
    this.service.getStat();
    this.appliquerFiltres();
  }

  // --- Recherche, filtres & vue ---
  onRechercheInput(event: Event): void {
    const valeur = (event.target as HTMLInputElement).value;
    this.termeRecherche.set(valeur);
    this.appliquerFiltres();
  }

  changerFiltreStatut(statut: StatutFiltre): void {
    this.filtreStatut.set(statut);
    this.appliquerFiltres();
  }

  changerModeVue(mode: ModeVue): void {
    this.modeVue.set(mode);
  }

  reinitialiserFiltres(): void {
    this.termeRecherche.set('');
    this.filtreStatut.set('tous');
    this.appliquerFiltres();
  }

  rafraichir(): void {
    this.service.getStat();
    this.reinitialiserFiltres();
  }

  appliquerFiltres(): void {
    this.service.getAllEtab({
      ...this._filtresCourants(),
      page: 1,
    });
  }

  // --- Pagination ---
  pagePrecedente(): void {
    if (this.service.pagePrecedente()) {
      this.service.getAllEtab({
        ...this._filtresCourants(),
        page: this.service.page() - 1,
      });
    }
  }

  pageSuivante(): void {
    if (this.service.pageSuivante()) {
      this.service.getAllEtab({
        ...this._filtresCourants(),
        page: this.service.page() + 1,
      });
    }
  }

  // --- Modales ---
  ouvrirCreation(): void {
    const ref = this._dialogService.open(EtablissementFormDialogComponent, {
      context: { mode: 'creation' },
      contentClass: 'sm:max-w-2xl',
    });

    ref.closed$.subscribe((res: any) => {
      if (res?.action === 'cree') {
        toast.success(`L'établissement « ${res.item?.nom || ''} » a été créé avec succès.`);
      }
    });
  }

  ouvrirModification(etab: EtablissementItem): void {
    const ref = this._dialogService.open(EtablissementFormDialogComponent, {
      context: { mode: 'edition', etablissement: etab },
      contentClass: 'sm:max-w-2xl',
    });

    ref.closed$.subscribe((res: any) => {
      if (res?.action === 'modifie') {
        toast.success(`L'établissement « ${res.item?.nom || ''} » a été mis à jour avec succès.`);
      }
    });
  }

  ouvrirDetail(etab: EtablissementItem): void {
    this._dialogService.open(EtablissementDetailDialogComponent, {
      context: { etablissement: etab },
      contentClass: 'sm:max-w-xl',
    });
  }

  ouvrirSuppression(etab: EtablissementItem): void {
    const ref = this._dialogService.open(EtablissementDeleteDialogComponent, {
      context: { etablissement: etab },
      contentClass: 'sm:max-w-md',
    });

    ref.closed$.subscribe((res: any) => {
      if (res?.action === 'supprime') {
        toast.success(`L'établissement « ${res.nom || etab.nom} » a été supprimé.`);
      }
    });
  }

  // --- Helpers privés ---
  private initialiserDetectionEcran(): void {
    if (typeof window === 'undefined') return;

    const mediaQuery = window.matchMedia('(min-width: 1024px)');
    const updateEcran = (e: MediaQueryListEvent | MediaQueryList) => {
      const isGrand = e.matches;
      this.estGrandEcran.set(isGrand);
      if (!isGrand && this.modeVue() === 'table') {
        this.modeVue.set('grille');
      } else if (isGrand && this.modeVue() === 'grille') {
        this.modeVue.set('table');
      }
    };

    updateEcran(mediaQuery);
    mediaQuery.addEventListener('change', updateEcran);
    this._destroyRef.onDestroy(() => mediaQuery.removeEventListener('change', updateEcran));
  }
}