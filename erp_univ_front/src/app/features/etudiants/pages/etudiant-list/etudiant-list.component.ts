import { DatePipe } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  OnInit,
  computed,
  inject,
  signal
} from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  lucideAward,
  lucideCalendar,
  lucideChevronDown,
  lucideChevronUp,
  lucideEye,
  lucideGraduationCap,
  lucideLayoutGrid,
  lucideList,
  lucideMail,
  lucideMoreHorizontal,
  lucidePencil,
  lucidePhone,
  lucidePlus,
  lucideRotateCcw,
  lucideSearch,
  lucideSlidersHorizontal,
  lucideTrash2,
  lucideUserCheck,
  lucideUsers,
  lucideUsersRound
} from '@ng-icons/lucide';
import { BrnPopoverImports } from '@spartan-ng/brain/popover';
import { HlmBadgeImports } from '@spartan-ng/helm/badge';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmCardImports } from '@spartan-ng/helm/card';
import { HlmDialogService } from '@spartan-ng/helm/dialog';
import { HlmInputImports } from '@spartan-ng/helm/input';
import { HlmPaginationImports } from '@spartan-ng/helm/pagination';
import { HlmSelectImports } from '@spartan-ng/helm/select';
import { HlmSkeletonImports } from '@spartan-ng/helm/skeleton';
import { toast } from '@spartan-ng/helm/sonner';
import { HlmTableImports } from '@spartan-ng/helm/table';
import { EtudiantDeleteDialogComponent } from '../../components/etudiant-delete-dialog/etudiant-delete-dialog.component';
import { EtudiantItem, StatutEtudiant, StatutScolarite } from '../../data-access/etudiant.model';
import { EtudiantService } from '../../data-access/etudiant.service';

@Component({
  selector: 'app-etudiant-list',
  standalone: true,
  imports: [
    DatePipe,
    RouterLink,
    NgIcon,
    HlmButtonImports,
    HlmInputImports,
    HlmBadgeImports,
    HlmCardImports,
    HlmTableImports,
    HlmSelectImports,
    HlmSkeletonImports,
    HlmPaginationImports,
    BrnPopoverImports
  ],
  providers: [
    provideIcons({
      lucideGraduationCap,
      lucideUserCheck,
      lucideAward,
      lucideUsersRound,
      lucideUsers,
      lucideSearch,
      lucideSlidersHorizontal,
      lucideChevronDown,
      lucideChevronUp,
      lucideRotateCcw,
      lucidePlus,
      lucideList,
      lucideLayoutGrid,
      lucideMail,
      lucidePhone,
      lucideCalendar,
      lucideMoreHorizontal,
      lucideEye,
      lucidePencil,
      lucideTrash2
    })
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './etudiant-list.component.html'
})
export class EtudiantListComponent implements OnInit {
  readonly service = inject(EtudiantService);
  private readonly _dialogService = inject(HlmDialogService);
  private readonly _router = inject(Router);
  private readonly _destroyRef = inject(DestroyRef);

  readonly termeRecherche = signal<string>('');
  readonly filtreStatut = signal<'tous' | StatutEtudiant>('tous');
  readonly filtreFiliere = signal<string>('toutes');
  readonly filtreNiveau = signal<string>('tous');
  readonly filtreScolarite = signal<'tous' | StatutScolarite>('tous');
  readonly filtresOuverts = signal<boolean>(false);

  readonly estGrandEcran = signal<boolean>(true);
  readonly modeVue = signal<'table' | 'cards'>('table');

  readonly vueEffective = computed<'table' | 'cards'>(() =>
    this.estGrandEcran() ? this.modeVue() : 'cards'
  );

  readonly nombreFiltresActifs = computed(() => {
    let count = 0;
    if (this.filtreStatut() !== 'tous') count++;
    if (this.filtreFiliere() !== 'toutes') count++;
    if (this.filtreNiveau() !== 'tous') count++;
    if (this.filtreScolarite() !== 'tous') count++;
    return count;
  });

  readonly aDesFiltresActifs = computed(
    () => this.termeRecherche().trim().length > 0 || this.nombreFiltresActifs() > 0
  );

  readonly statutsFiltres: ReadonlyArray<{ valeur: 'tous' | StatutEtudiant; label: string }> = [
    { valeur: 'tous', label: 'Tous les statuts' },
    { valeur: 'Actif', label: 'Actifs' },
    { valeur: 'Diplome', label: 'Diplômés' },
    { valeur: 'Inactif', label: 'Inactifs' }
  ];

  readonly scolariteFiltres: ReadonlyArray<{ valeur: 'tous' | StatutScolarite; label: string }> = [
    { valeur: 'tous', label: 'Tous les dossiers' },
    { valeur: 'A_JOUR', label: 'À jour' },
    { valeur: 'IMPAYE', label: 'Frais impayés' }
  ];

  ngOnInit(): void {
    this.initialiserEcouteurEcran();
    this.appliquerFiltres();
  }

  private initialiserEcouteurEcran(): void {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(min-width: 1024px)');
    this.estGrandEcran.set(mq.matches);
    this.modeVue.set(mq.matches ? 'table' : 'cards');

    const listener = (e: MediaQueryListEvent) => {
      this.estGrandEcran.set(e.matches);
      if (!e.matches) {
        this.modeVue.set('cards');
      }
    };
    mq.addEventListener('change', listener);
    this._destroyRef.onDestroy(() => mq.removeEventListener('change', listener));
  }

  basculerPanneauFiltres(): void {
    this.filtresOuverts.update((ouvert) => !ouvert);
  }

  onRechercheInput(event: Event): void {
    const valeur = (event.target as HTMLInputElement).value;
    this.termeRecherche.set(valeur);
    this.appliquerFiltres(1);
  }

  definirStatut(valeur: unknown): void {
    this.filtreStatut.set((valeur as 'tous' | StatutEtudiant) || 'tous');
    this.appliquerFiltres(1);
  }

  definirFiliere(valeur: unknown): void {
    this.filtreFiliere.set((valeur as string) || 'toutes');
    this.appliquerFiltres(1);
  }

  definirNiveau(valeur: unknown): void {
    this.filtreNiveau.set((valeur as string) || 'tous');
    this.appliquerFiltres(1);
  }

  definirScolarite(valeur: unknown): void {
    this.filtreScolarite.set((valeur as 'tous' | StatutScolarite) || 'tous');
    this.appliquerFiltres(1);
  }

  basculerVue(mode: 'table' | 'cards'): void {
    this.modeVue.set(mode);
  }

  reinitialiserFiltres(): void {
    this.termeRecherche.set('');
    this.filtreStatut.set('tous');
    this.filtreFiliere.set('toutes');
    this.filtreNiveau.set('tous');
    this.filtreScolarite.set('tous');
    this.appliquerFiltres(1);
  }

  allerPage(page: number): void {
    if (page < 1 || page > this.service.totalPages()) return;
    this.appliquerFiltres(page);
  }

  private appliquerFiltres(page = 1): void {
    this.service.charger({
      recherche: this.termeRecherche(),
      statut: this.filtreStatut(),
      filiere: this.filtreFiliere(),
      niveau: this.filtreNiveau(),
      statutScolarite: this.filtreScolarite(),
      page,
      taillePage: 5
    });
  }

  ouvrirDetail(etudiant: EtudiantItem): void {
    this._router.navigate(['/etudiants', etudiant.id]);
  }

  ouvrirModification(etudiant: EtudiantItem): void {
    this._router.navigate(['/etudiants', etudiant.id, 'modifier']);
  }

  ouvrirSuppression(etudiant: EtudiantItem): void {
    const ref = this._dialogService.open(EtudiantDeleteDialogComponent, {
      context: { etudiant },
      contentClass: 'sm:max-w-md'
    });

    ref.closed$.subscribe((res: unknown) => {
      const result = res as { action?: string; nomComplet?: string } | undefined;
      if (result?.action === 'supprime') {
        toast.success(`Étudiant ${result.nomComplet} supprimé avec succès.`);
      }
    });
  }

  initiales(etudiant: EtudiantItem): string {
    const n = etudiant.nom?.trim().charAt(0) ?? '';
    const p = etudiant.prenom?.trim().charAt(0) ?? '';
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

  libelleFiltreStatut(statut: 'tous' | StatutEtudiant): string {
    return this.statutsFiltres.find((s) => s.valeur === statut)?.label ?? 'Tous les statuts';
  }

  libelleFiltreScolarite(scolarite: 'tous' | StatutScolarite): string {
    return this.scolariteFiltres.find((s) => s.valeur === scolarite)?.label ?? 'Tous les dossiers';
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
}
