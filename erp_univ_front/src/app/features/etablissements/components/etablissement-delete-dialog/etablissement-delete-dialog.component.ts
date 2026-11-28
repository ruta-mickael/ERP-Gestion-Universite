import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideLoader2, lucideTrash2 } from '@ng-icons/lucide';
import { BrnDialogRef, injectBrnDialogContext } from '@spartan-ng/brain/dialog';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmDialogImports } from '@spartan-ng/helm/dialog';
import { EtablissementItem } from '../../data-access/etablissement.model';
import { EtablissementService } from '../../data-access/etablissement.service';

export interface EtablissementDeleteDialogContext {
  etablissement: EtablissementItem;
}

@Component({
  selector: 'app-etablissement-delete-dialog',
  standalone: true,
  imports: [NgIcon, HlmButtonImports, HlmDialogImports],
  providers: [provideIcons({ lucideTrash2, lucideLoader2 })],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './etablissement-delete-dialog.component.html'
})
export class EtablissementDeleteDialogComponent {
  private readonly _dialogRef = inject(BrnDialogRef);
  private readonly _context = injectBrnDialogContext<EtablissementDeleteDialogContext>();
  private readonly _service = inject(EtablissementService);

  readonly etablissement = this._context?.etablissement;
  readonly isDeleting = signal<boolean>(false);
  readonly errorMessage = signal<string | null>(null);

  annuler(): void {
    this._dialogRef.close();
  }

  confirmerSuppression(): void {
    if (!this.etablissement) return;

    this.isDeleting.set(true);
    this.errorMessage.set(null);

    this._service.supprimer(this.etablissement.id).subscribe({
      next: () => {
        this.isDeleting.set(false);
        this._dialogRef.close({ action: 'supprime', id: this.etablissement?.id, nom: this.etablissement?.nom });
      },
      error: (err) => {
        this.isDeleting.set(false);
        this.errorMessage.set(err?.error?.message || 'Erreur lors de la suppression.');
      }
    });
  }
}
