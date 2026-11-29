import { DecimalPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  lucideAward,
  lucideBookOpen,
  lucideBuilding2,
  lucideExternalLink,
  lucideGlobe,
  lucideGraduationCap,
  lucideMail,
  lucideMapPin,
  lucidePhone,
  lucideShieldCheck,
  lucideUsers,
  lucideX
} from '@ng-icons/lucide';
import { BrnDialogRef, injectBrnDialogContext } from '@spartan-ng/brain/dialog';
import { HlmBadgeImports } from '@spartan-ng/helm/badge';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmDialogImports } from '@spartan-ng/helm/dialog';
import { EtablissementItem } from '../../data-access/etablissement.model';

export interface EtablissementDetailDialogContext {
  etablissement: EtablissementItem;
}

@Component({
  selector: 'app-etablissement-detail-dialog',
  standalone: true,
  imports: [
    DecimalPipe,
    NgIcon,
    HlmButtonImports,
    HlmBadgeImports,
    HlmDialogImports
  ],
  providers: [
    provideIcons({
      lucideBuilding2,
      lucideMapPin,
      lucideMail,
      lucidePhone,
      lucideGlobe,
      lucideUsers,
      lucideGraduationCap,
      lucideBookOpen,
      lucideAward,
      lucideShieldCheck,
      lucideExternalLink,
      lucideX
    })
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './etablissement-detail-dialog.component.html'
})
export class EtablissementDetailDialogComponent {
  private readonly _dialogRef = inject(BrnDialogRef);
  private readonly _context = injectBrnDialogContext<EtablissementDetailDialogContext>();

  readonly etab = this._context?.etablissement;

  fermer(): void {
    this._dialogRef.close();
  }
}
