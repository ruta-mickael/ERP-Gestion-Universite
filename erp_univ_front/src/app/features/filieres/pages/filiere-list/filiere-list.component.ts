import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  lucideBookOpen,
  lucideGitBranch,
  lucideLayers,
  lucideLink2Off,
  lucidePencil,
  lucidePlus,
  lucideRotateCcw,
  lucideSearch,
  lucideSparkles,
  lucideTrash2
} from '@ng-icons/lucide';
import { HlmBadgeImports } from '@spartan-ng/helm/badge';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmCardImports } from '@spartan-ng/helm/card';
import { HlmDialogService } from '@spartan-ng/helm/dialog';
import { HlmInputImports } from '@spartan-ng/helm/input';
import { toast } from '@spartan-ng/helm/sonner';
import { HlmTableImports } from '@spartan-ng/helm/table';
import { FiliereFormDialogComponent } from '../../components/filiere-form-dialog/filiere-form-dialog.component';
import { FiliereNiveauFormDialogComponent } from '../../components/filiere-niveau-form-dialog/filiere-niveau-form-dialog.component';
import { NiveauFormDialogComponent } from '../../components/niveau-form-dialog/niveau-form-dialog.component';
import {
  CycleNiveau,
  FiliereItem,
  FiliereNiveauItem,
  NiveauItem
} from '../../data-access/filiere.model';
import { FiliereService } from '../../data-access/filiere.service';

export type OngletStructure = 'filieres' | 'niveaux' | 'parcours';

@Component({
  selector: 'app-filiere-list',
  standalone: true,
  imports: [
    NgIcon,
    HlmButtonImports,
    HlmInputImports,
    HlmBadgeImports,
    HlmCardImports,
    HlmTableImports
  ],
  providers: [
    provideIcons({
      lucideBookOpen,
      lucideLayers,
      lucideGitBranch,
      lucideSparkles,
      lucideSearch,
      lucideRotateCcw,
      lucidePlus,
      lucidePencil,
      lucideTrash2,
      lucideLink2Off
    })
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './filiere-list.component.html'
})
export class FiliereListComponent {
  readonly service = inject(FiliereService);
  private readonly _dialogService = inject(HlmDialogService);

  readonly ongletActif = signal<OngletStructure>('filieres');
  readonly termeRecherche = signal<string>('');

  readonly filieresFiltrees = computed(() => {
    const q = this.termeRecherche().toLowerCase().trim();
    if (!q) return this.service.filieres();
    return this.service
      .filieres()
      .filter(
        (f) =>
          f.code.toLowerCase().includes(q) ||
          f.nom.toLowerCase().includes(q) ||
          (f.description?.toLowerCase().includes(q) ?? false)
      );
  });

  readonly niveauxFiltres = computed(() => {
    const q = this.termeRecherche().toLowerCase().trim();
    if (!q) return this.service.niveaux();
    return this.service
      .niveaux()
      .filter(
        (n) =>
          n.code.toLowerCase().includes(q) ||
          n.nom.toLowerCase().includes(q) ||
          n.cycle.toLowerCase().includes(q)
      );
  });

  readonly parcoursFiltres = computed(() => {
    const q = this.termeRecherche().toLowerCase().trim();
    const filieresMap = new Map(this.service.filieres().map((f) => [f.id, f]));
    const niveauxMap = new Map(this.service.niveaux().map((n) => [n.id, n]));

    return this.service
      .associations()
      .map((a) => ({
        item: a,
        filiere: filieresMap.get(a.filiereId),
        niveau: niveauxMap.get(a.niveauId)
      }))
      .filter((row) => {
        if (!q) return true;
        return (
          (row.item.libelleAffiche?.toLowerCase().includes(q) ?? false) ||
          (row.filiere?.nom.toLowerCase().includes(q) ?? false) ||
          (row.filiere?.code.toLowerCase().includes(q) ?? false) ||
          (row.niveau?.nom.toLowerCase().includes(q) ?? false) ||
          (row.niveau?.code.toLowerCase().includes(q) ?? false)
        );
      });
  });

  onRechercheInput(event: Event): void {
    this.termeRecherche.set((event.target as HTMLInputElement).value);
  }

  changerOnglet(onglet: OngletStructure): void {
    this.ongletActif.set(onglet);
  }

  reinitialiserRecherche(): void {
    this.termeRecherche.set('');
  }

  actionPrincipale(): void {
    switch (this.ongletActif()) {
      case 'filieres':
        this.ouvrirCreationFiliere();
        break;
      case 'niveaux':
        this.ouvrirCreationNiveau();
        break;
      case 'parcours':
        this.ouvrirAssociation();
        break;
    }
  }

  labelActionPrincipale(): string {
    switch (this.ongletActif()) {
      case 'filieres':
        return 'Nouvelle filière';
      case 'niveaux':
        return 'Nouveau niveau';
      case 'parcours':
        return 'Associer un niveau';
    }
  }

  ouvrirCreationFiliere(): void {
    const ref = this._dialogService.open(FiliereFormDialogComponent, {
      context: {},
      contentClass: 'sm:max-w-lg'
    });
    ref.closed$.subscribe((res: unknown) => {
      const r = res as { action?: string; nom?: string } | undefined;
      if (r?.action === 'cree') {
        toast.success(`Filière "${r.nom}" créée avec succès.`);
      }
    });
  }

  ouvrirModificationFiliere(filiere: FiliereItem): void {
    const ref = this._dialogService.open(FiliereFormDialogComponent, {
      context: { filiere },
      contentClass: 'sm:max-w-lg'
    });
    ref.closed$.subscribe((res: unknown) => {
      const r = res as { action?: string; nom?: string } | undefined;
      if (r?.action === 'modifie') {
        toast.success(`Filière "${r.nom}" mise à jour.`);
      }
    });
  }

  ouvrirCreationNiveau(): void {
    const ref = this._dialogService.open(NiveauFormDialogComponent, {
      context: {},
      contentClass: 'sm:max-w-md'
    });
    ref.closed$.subscribe((res: unknown) => {
      const r = res as { action?: string; nom?: string } | undefined;
      if (r?.action === 'cree') {
        toast.success(`Niveau "${r.nom}" créé avec succès.`);
      }
    });
  }

  ouvrirModificationNiveau(niveau: NiveauItem): void {
    const ref = this._dialogService.open(NiveauFormDialogComponent, {
      context: { niveau },
      contentClass: 'sm:max-w-md'
    });
    ref.closed$.subscribe((res: unknown) => {
      const r = res as { action?: string; nom?: string } | undefined;
      if (r?.action === 'modifie') {
        toast.success(`Niveau "${r.nom}" mis à jour.`);
      }
    });
  }

  supprimerNiveau(niveau: NiveauItem): void {
    this.service.supprimerNiveau(niveau.id).subscribe(() => {
      toast.success(`Niveau "${niveau.nom}" supprimé.`);
    });
  }

  ouvrirAssociation(filiereId?: string): void {
    const ref = this._dialogService.open(FiliereNiveauFormDialogComponent, {
      context: { filiereId },
      contentClass: 'sm:max-w-md'
    });
    ref.closed$.subscribe((res: unknown) => {
      const r = res as { action?: string; libelle?: string } | undefined;
      if (r?.action === 'associe') {
        toast.success(`Parcours "${r.libelle || 'Filière-Niveau'}" associé.`);
      }
    });
  }

  dissocier(item: FiliereNiveauItem): void {
    this.service.dissocierFiliereNiveau(item.id).subscribe(() => {
      toast.success('Association retirée.');
    });
  }

  classeBadgeCycle(cycle: CycleNiveau): string {
    switch (cycle) {
      case 'Licence':
        return 'border-blue-200 bg-blue-50 text-blue-700';
      case 'Master':
        return 'border-indigo-200 bg-indigo-50 text-indigo-700';
      case 'Doctorat':
        return 'border-emerald-200 bg-emerald-50 text-emerald-700';
    }
  }
}
