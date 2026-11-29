import { DecimalPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, DestroyRef, OnInit, computed, inject, signal } from '@angular/core';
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
  lucideUsers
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
import { EtablissementItem } from '../../data-access/etablissement.model';
import { EtablissementService } from '../../data-access/etablissement.service';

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
    BrnPopoverImports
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
      lucideRotateCcw
    })
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './etablissement-list.component.html'
})
export class EtablissementListComponent implements OnInit {
  readonly service = inject(EtablissementService);
  private readonly _dialogService = inject(HlmDialogService);
  private readonly _destroyRef = inject(DestroyRef);

  // --- Signaux d'état d'interface métier (100% conformes aux règles strictes) ---
  readonly termeRecherche = signal<string>('');
  readonly filtreStatut = signal<'tous' | 'actif' | 'suspendu' | 'inactif'>('tous');

  // Détection Réactive de l'Écran (Signal & matchMedia)
  // Seuil fixé à 1024px : grand écran (>= 1024px) vs mobile/tablette (< 1024px)
  readonly estGrandEcran = signal<boolean>(
    typeof window !== 'undefined' ? window.innerWidth >= 1024 : true
  );
  readonly modeVue = signal<'table' | 'grille'>(
    typeof window !== 'undefined' && window.innerWidth < 1024 ? 'grille' : 'table'
  );

  // --- Valeurs calculées par computed() (Règle 1) ---
  readonly aDesFiltresActifs = computed(() =>
    this.termeRecherche().trim().length > 0 ||
    this.filtreStatut() !== 'tous'
  );

  readonly tauxActifs = computed(() => this.service.tauxActifs());

  ngOnInit(): void {
    this.initialiserDetectionEcran();
    this.appliquerFiltres();
  }

  /**
   * Surveillance réactive bidirectionnelle du breakpoint écran (1024px)
   */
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

  // --- Actions de Filtrage & Recherche ---
  onRechercheInput(event: Event): void {
    const valeur = (event.target as HTMLInputElement).value;
    this.termeRecherche.set(valeur);
    this.appliquerFiltres();
  }

  changerFiltreStatut(statut: 'tous' | 'actif' | 'suspendu' | 'inactif'): void {
    this.filtreStatut.set(statut);
    this.appliquerFiltres();
  }

  changerModeVue(mode: 'table' | 'grille'): void {
    this.modeVue.set(mode);
  }

  reinitialiserFiltres(): void {
    this.termeRecherche.set('');
    this.filtreStatut.set('tous');
    this.appliquerFiltres();
  }

  rafraichir(): void {
    this.reinitialiserFiltres();
  }

  appliquerFiltres(): void {
    this.service.charger({
      recherche: this.termeRecherche(),
      statut: this.filtreStatut(),
      page: 1
    });
  }

  // --- Pagination ---
  pagePrecedente(): void {
    if (this.service.aPagePrecedente()) {
      this.service.charger({
        recherche: this.termeRecherche(),
        statut: this.filtreStatut(),
        page: this.service.page() - 1
      });
    }
  }

  pageSuivante(): void {
    if (this.service.aPageSuivante()) {
      this.service.charger({
        recherche: this.termeRecherche(),
        statut: this.filtreStatut(),
        page: this.service.page() + 1
      });
    }
  }

  // --- Modales Spartan UI (HlmDialogService + Composants dédiés) ---

  ouvrirCreation(): void {
    const ref = this._dialogService.open(EtablissementFormDialogComponent, {
      context: { mode: 'creation' },
      contentClass: 'sm:max-w-2xl'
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
      contentClass: 'sm:max-w-2xl'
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
      contentClass: 'sm:max-w-xl'
    });
  }

  ouvrirSuppression(etab: EtablissementItem): void {
    const ref = this._dialogService.open(EtablissementDeleteDialogComponent, {
      context: { etablissement: etab },
      contentClass: 'sm:max-w-md'
    });

    ref.closed$.subscribe((res: any) => {
      if (res?.action === 'supprime') {
        toast.success(`L'établissement « ${res.nom || etab.nom} » a été supprimé.`);
      }
    });
  }

  exporterDonnees(): void {
    const data = this.service.etablissements();
    const csvContent = 'data:text/csv;charset=utf-8,' +
      ['Nom,Sigle,Type,Ville,Telephone,Email,Statut']
        .concat(data.map(e => `"${e.nom}","${e.sigle ?? ''}","${e.type ?? ''}","${e.ville}","${e.telephone}","${e.email}","${e.statut}"`))
        .join('\n');

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `etablissements_univ_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }
}
