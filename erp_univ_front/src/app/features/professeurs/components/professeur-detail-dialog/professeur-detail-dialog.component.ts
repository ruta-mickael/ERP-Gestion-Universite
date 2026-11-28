import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  lucideCalendar,
  lucideClock,
  lucideCreditCard,
  lucideMail,
  lucideMapPin,
  lucidePhone
} from '@ng-icons/lucide';
import { BrnDialogRef, injectBrnDialogContext } from '@spartan-ng/brain/dialog';
import { HlmBadgeImports } from '@spartan-ng/helm/badge';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmDialogImports } from '@spartan-ng/helm/dialog';
import { HlmSeparatorImports } from '@spartan-ng/helm/separator';
import { ProfesseurItem } from '../../data-access/professeur.model';

export interface ProfesseurDetailDialogContext {
  professeur: ProfesseurItem;
}

@Component({
  selector: 'app-professeur-detail-dialog',
  standalone: true,
  imports: [
    DatePipe,
    NgIcon,
    HlmButtonImports,
    HlmBadgeImports,
    HlmDialogImports,
    HlmSeparatorImports
  ],
  providers: [
    provideIcons({
      lucidePhone,
      lucideMail,
      lucideCreditCard,
      lucideCalendar,
      lucideMapPin,
      lucideClock
    })
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './professeur-detail-dialog.component.html'
})
export class ProfesseurDetailDialogComponent {
  private readonly _dialogRef = inject(BrnDialogRef);
  private readonly _context = injectBrnDialogContext<ProfesseurDetailDialogContext>();

  readonly prof = this._context?.professeur;

  readonly initiales = computed(() => {
    if (!this.prof) return 'PR';
    return `${this.prof.nom.charAt(0)}${this.prof.prenom?.charAt(0) ?? ''}`.toUpperCase();
  });

  readonly age = computed(() => {
    const dateStr = this.prof?.dateNaissance;
    if (!dateStr) return null;
    const naissance = new Date(dateStr);
    const diff = Date.now() - naissance.getTime();
    return Math.floor(diff / (1000 * 60 * 60 * 24 * 365.25));
  });

  fermer(): void {
    this._dialogRef.close();
  }
}
