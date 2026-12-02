import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal } from '@angular/core';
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
  lucideSparkles
} from '@ng-icons/lucide';
import { BrnPopoverImports } from '@spartan-ng/brain/popover';
import { HlmBadgeImports } from '@spartan-ng/helm/badge';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmCardImports } from '@spartan-ng/helm/card';
import { HlmDialogService } from '@spartan-ng/helm/dialog';
import { HlmInputImports } from '@spartan-ng/helm/input';
import { HlmSkeletonImports } from '@spartan-ng/helm/skeleton';
import { toast } from '@spartan-ng/helm/sonner';
import { AnneeAcademiqueFormDialogComponent } from '../../components/annee-academique-form-dialog/annee-academique-form-dialog.component';
import { AnneeAcademiqueItem } from '../../data-access/annee-academique.model';
import { AnneeAcademiqueService } from '../../data-access/annee-academique.service';

@Component({
  selector: 'app-annee-academique-list',
  standalone: true,
  imports: [
    DatePipe,
    NgIcon,
    HlmButtonImports,
    HlmInputImports,
    HlmBadgeImports,
    HlmCardImports,
    HlmSkeletonImports,
    BrnPopoverImports
  ],
  providers: [
    provideIcons({
      lucideCalendar,
      lucideCalendarCheck,
      lucideArchive,
      lucideClock,
      lucideSearch,
      lucideFilter,
      lucideRotateCcw,
      lucidePlus,
      lucidePencil,
      lucideCheckCircle2,
      lucideSparkles
    })
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './annee-academique-list.component.html'
})
export class AnneeAcademiqueListComponent implements OnInit {
  readonly service = inject(AnneeAcademiqueService);
  private readonly _dialogService = inject(HlmDialogService);

  readonly termeRecherche = signal<string>('');
  readonly filtreStatut = signal<'toutes' | 'active' | 'inactive'>('toutes');

  readonly aDesFiltresActifs = computed(
    () => this.termeRecherche().trim().length > 0 || this.filtreStatut() !== 'toutes'
  );

  ngOnInit(): void {
    this.appliquerFiltres();
  }

  onRechercheInput(event: Event): void {
    const valeur = (event.target as HTMLInputElement).value;
    this.termeRecherche.set(valeur);
    this.appliquerFiltres();
  }

  definirStatut(statut: 'toutes' | 'active' | 'inactive'): void {
    this.filtreStatut.set(statut);
    this.appliquerFiltres();
  }

  reinitialiserFiltres(): void {
    this.termeRecherche.set('');
    this.filtreStatut.set('toutes');
    this.appliquerFiltres();
  }

  private appliquerFiltres(): void {
    this.service.charger({
      recherche: this.termeRecherche(),
      estActive: this.filtreStatut()
    });
  }

  ouvrirCreation(): void {
    const ref = this._dialogService.open(AnneeAcademiqueFormDialogComponent, {
      context: {},
      contentClass: 'sm:max-w-lg'
    });

    ref.closed$.subscribe((res: unknown) => {
      const result = res as { action?: string; libelle?: string } | undefined;
      if (result?.action === 'cree') {
        toast.success(`Année académique ${result.libelle} créée avec succès.`);
      }
    });
  }

  ouvrirModification(annee: AnneeAcademiqueItem): void {
    const ref = this._dialogService.open(AnneeAcademiqueFormDialogComponent, {
      context: { annee },
      contentClass: 'sm:max-w-lg'
    });

    ref.closed$.subscribe((res: unknown) => {
      const result = res as { action?: string; libelle?: string } | undefined;
      if (result?.action === 'modifie') {
        toast.success(`Année académique ${result.libelle} mise à jour.`);
      }
    });
  }

  activerAnnee(annee: AnneeAcademiqueItem): void {
    if (annee.estActive) return;
    this.service.definirActive(annee.id).subscribe({
      next: () => {
        toast.success(`L'année ${annee.libelle} est désormais l'année active.`);
      },
      error: () => {
        toast.error("Impossible d'activer cette année académique.");
      }
    });
  }

  dureeEnMois(annee: AnneeAcademiqueItem): number {
    const d1 = new Date(annee.dateDebut);
    const d2 = new Date(annee.dateFin);
    if (Number.isNaN(d1.getTime()) || Number.isNaN(d2.getTime())) return 0;
    return Math.max(
      1,
      (d2.getFullYear() - d1.getFullYear()) * 12 + (d2.getMonth() - d1.getMonth())
    );
  }
}
