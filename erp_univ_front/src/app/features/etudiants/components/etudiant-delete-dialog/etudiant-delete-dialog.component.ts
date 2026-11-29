import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideAlertTriangle, lucideLoader2, lucideTrash2 } from '@ng-icons/lucide';
import { BrnDialogRef, injectBrnDialogContext } from '@spartan-ng/brain/dialog';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmDialogImports } from '@spartan-ng/helm/dialog';
import { EtudiantItem } from '../../data-access/etudiant.model';
import { EtudiantService } from '../../data-access/etudiant.service';

export interface EtudiantDeleteDialogContext {
  etudiant: EtudiantItem;
}

@Component({
  selector: 'app-etudiant-delete-dialog',
  standalone: true,
  imports: [NgIcon, HlmButtonImports, HlmDialogImports],
  providers: [provideIcons({ lucideTrash2, lucideLoader2, lucideAlertTriangle })],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './etudiant-delete-dialog.component.html'
})
export class EtudiantDeleteDialogComponent {
  private readonly _dialogRef = inject(BrnDialogRef);
  private readonly _context = injectBrnDialogContext<EtudiantDeleteDialogContext>();
  private readonly _service = inject(EtudiantService);

  readonly etudiant = this._context?.etudiant;
  readonly isDeleting = signal<boolean>(false);
  readonly errorMessage = signal<string | null>(null);

  annuler(): void {
    this._dialogRef.close();
  }

  confirmerSuppression(): void {
    if (!this.etudiant) return;

    this.isDeleting.set(true);
    this.errorMessage.set(null);

    this._service.supprimer(this.etudiant.id).subscribe({
      next: () => {
        this.isDeleting.set(false);
        this._dialogRef.close({
          action: 'supprime',
          id: this.etudiant.id,
          nomComplet: `${this.etudiant.nom} ${this.etudiant.prenom ?? ''}`.trim()
        });
      },
      error: (err) => {
        this.isDeleting.set(false);
        this.errorMessage.set(err?.error?.message || 'Erreur lors de la suppression.');
      }
    });
  }
}
