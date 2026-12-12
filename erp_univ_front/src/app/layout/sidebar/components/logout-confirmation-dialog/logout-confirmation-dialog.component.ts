import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideLogOut } from '@ng-icons/lucide';
import { BrnDialogRef, injectBrnDialogContext } from '@spartan-ng/brain/dialog';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmDialogImports } from '@spartan-ng/helm/dialog';

export interface LogoutConfirmationDialogContext {
  nomAffichage?: string;
}

@Component({
  selector: 'app-logout-confirmation-dialog',
  standalone: true,
  imports: [NgIcon, HlmButtonImports, HlmDialogImports],
  providers: [provideIcons({ lucideLogOut })],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './logout-confirmation-dialog.component.html',
})
export class LogoutConfirmationDialogComponent {
  private readonly _dialogRef = inject(BrnDialogRef);
  private readonly _context = injectBrnDialogContext<LogoutConfirmationDialogContext>();

  readonly nomAffichage = this._context?.nomAffichage;

  annuler(): void {
    this._dialogRef.close();
  }

  confirmer(): void {
    this._dialogRef.close({ action: 'confirme' });
  }
}
