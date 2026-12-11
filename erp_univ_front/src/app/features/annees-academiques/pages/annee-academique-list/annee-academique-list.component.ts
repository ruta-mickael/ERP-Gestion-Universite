import { DatePipe } from '@angular/common';
import { Component, OnDestroy, OnInit, computed, inject, signal } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  lucideArchive,
  lucideCalendar,
  lucideCalendarCheck,
  lucideCheckCircle2,
  lucideClock,
  lucideFilter,
  lucidePencil,
  lucidePlus,
  lucideRotateCcw,
  lucideSearch,
  lucideSparkles,
} from '@ng-icons/lucide';
import { BrnPopoverImports } from '@spartan-ng/brain/popover';
import { HlmBadgeImports } from '@spartan-ng/helm/badge';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmDialogService } from '@spartan-ng/helm/dialog';
import { HlmInputImports } from '@spartan-ng/helm/input';
import { HlmSkeletonImports } from '@spartan-ng/helm/skeleton';
import { toast } from '@spartan-ng/helm/sonner';
import { AnneeAcademiqueFormDialogComponent } from '../../components/annee-academique-form-dialog/annee-academique-form-dialog.component';
import { AnneeAcademiqueItem } from '../../data-access/annee-academique.model';
import { AnneeAcademiqueService, periodeAnnee } from '../../data-access/annee-academique.service';

export type FiltreStatutAnnee = 'toutes' | 'active' | 'inactive';

@Component({
  selector: 'app-annee-academique-list',
  standalone: true,
  imports: [
    DatePipe,
    NgIcon,
    HlmButtonImports,
    HlmInputImports,
    HlmBadgeImports,
    HlmSkeletonImports,
    BrnPopoverImports,
  ],
  providers: [
    provideIcons({
      lucideArchive,
      lucideCalendar,
      lucideCalendarCheck,
      lucideCheckCircle2,
      lucideClock,
      lucideFilter,
      lucidePencil,
      lucidePlus,
      lucideRotateCcw,
      lucideSearch,
      lucideSparkles,
    }),
  ],
  templateUrl: './annee-academique-list.component.html',
})
export class AnneeAcademiqueListComponent implements OnInit, OnDestroy {
  readonly service = inject(AnneeAcademiqueService);
  private readonly _dialogService = inject(HlmDialogService);

  // --- État local de l'interface ---
  readonly termeRecherche = signal('');
  readonly filtreStatut = signal<FiltreStatutAnnee>('toutes');

  // --- Valeurs dérivées ---
  readonly aDesFiltresActifs = computed(
    () => this.termeRecherche().trim().length > 0 || this.filtreStatut() !== 'toutes',
  );

  // Liste filtrée et triée (l'année la plus récente en premier)
  readonly anneesFiltrees = computed(() => {
    const recherche = this.termeRecherche().trim().toLowerCase();
    const statut = this.filtreStatut();

    return this.service
      .anneeAcademiques()
      .filter((a) => {
        if (statut === 'active' && !a.estActive) return false;
        if (statut === 'inactive' && a.estActive) return false;
        return !recherche || a.libelle.toLowerCase().includes(recherche);
      })
      .sort((a, b) => b.dateDebut.localeCompare(a.dateDebut));
  });

  readonly periode = periodeAnnee;

  // --- Cycle de vie ---
  ngOnInit(): void {
    this.service.getAllAnneeAcademique();
  }

  ngOnDestroy(): void {
    // L'état du service survit à la page : on évite qu'une ancienne erreur réapparaisse
    this.service.anneeAcademiqueState.reset();
    this.service.activateAnneeAcademiqueState.reset();
  }

  // --- Filtres ---
  onRechercheInput(event: Event): void {
    this.termeRecherche.set((event.target as HTMLInputElement).value);
  }

  definirStatut(statut: FiltreStatutAnnee): void {
    this.filtreStatut.set(statut);
  }

  reinitialiserFiltres(): void {
    this.termeRecherche.set('');
    this.filtreStatut.set('toutes');
  }

  // --- Actions ---
  ouvrirCreation(): void {
    const ref = this._dialogService.open(AnneeAcademiqueFormDialogComponent, {
      context: {},
      contentClass: 'sm:max-w-md',
    });

    ref.closed$.subscribe((res: any) => {
      if (res?.action === 'cree') {
        toast.success(`L'année « ${res.libelle} » a été créée avec succès.`);
      }
    });
  }

  ouvrirModification(annee: AnneeAcademiqueItem): void {
    const ref = this._dialogService.open(AnneeAcademiqueFormDialogComponent, {
      context: { annee },
      contentClass: 'sm:max-w-md',
    });

    ref.closed$.subscribe((res: any) => {
      if (res?.action === 'modifie') {
        toast.success(`L'année « ${res.libelle} » a été mise à jour.`);
      }
    });
  }

  activerAnnee(annee: AnneeAcademiqueItem): void {
    this.service.activateAnneeAcademique(annee.id).subscribe({
      next: () => toast.success(`L'année « ${annee.libelle} » est maintenant l'année active.`),
      error: () =>
        toast.error(
          this.service.activateAnneeAcademiqueState.error() ?? "Impossible d'activer l'année.",
        ),
    });
  }
}