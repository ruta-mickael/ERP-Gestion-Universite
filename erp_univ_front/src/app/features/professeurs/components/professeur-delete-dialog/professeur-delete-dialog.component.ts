import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideLoader2, lucideTrash2 } from '@ng-icons/lucide';
import { BrnDialogRef, injectBrnDialogContext } from '@spartan-ng/brain/dialog';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmDialogImports } from '@spartan-ng/helm/dialog';
import { ProfesseurItem } from '../../data-access/professeur.model';
import { ProfesseurService } from '../../data-access/professeur.service';

export interface ProfesseurDeleteDialogContext {
  professeur: ProfesseurItem;
}

@Component({
  selector: 'app-professeur-delete-dialog',
  standalone: true,
  imports: [NgIcon, HlmButtonImports, HlmDialogImports],
  providers: [provideIcons({ lucideTrash2, lucideLoader2 })],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './professeur-delete-dialog.component.html'
})
export class ProfesseurDeleteDialogComponent {
  private readonly _dialogRef = inject(BrnDialogRef);
  private readonly _context = injectBrnDialogContext<ProfesseurDeleteDialogContext>();
  private readonly _service = inject(ProfesseurService);

  readonly professeur = this._context?.professeur;
  readonly isDeleting = signal<boolean>(false);
  readonly errorMessage = signal<string | null>(null);

  annuler(): void {
    this._dialogRef.close();
  }

  confirmerSuppression(): void {
    if (!this.professeur) return;

    this.isDeleting.set(true);
    this.errorMessage.set(null);

    this._service.supprimer(this.professeur.id).subscribe({
      next: () => {
        this.isDeleting.set(false);
        this._dialogRef.close({
          action: 'supprime',
          id: this.professeur?.id,
          nomComplet: `${this.professeur?.nom} ${this.professeur?.prenom ?? ''}`.trim()
        });
      },
      error: (err) => {
        this.isDeleting.set(false);
        this.errorMessage.set(err?.error?.message || 'Erreur lors de la suppression.');
      }
    });
  }
}
