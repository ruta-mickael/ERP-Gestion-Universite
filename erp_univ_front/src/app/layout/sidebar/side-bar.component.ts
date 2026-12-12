import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  lucideAward,
  lucideBookOpen,
  lucideBuilding2,
  lucideCalendar,
  lucideCircleUser,
  lucideCreditCard,
  lucideGraduationCap,
  lucideLayoutDashboard,
  lucideLogOut,
  lucideReceipt,
  lucideUserCheck,
  lucideUserPlus,
  lucideUsers
} from '@ng-icons/lucide';
import { HlmDialogService } from '@spartan-ng/helm/dialog';
import { HlmSidebarImports } from '@spartan-ng/helm/sidebar';
import { AuthService } from '../../core/services/auth.service';
import { LogoutConfirmationDialogComponent } from './components/logout-confirmation-dialog/logout-confirmation-dialog.component';

export interface NavItem {
  readonly label: string;
  readonly route: string;
  readonly icon: string;
  readonly exact?: boolean;
  readonly badge?: string;
}

export interface NavSection {
  readonly title: string;
  readonly items: readonly NavItem[];
}

@Component({
  selector: 'app-side-bar',
  standalone: true,
  host: {
    class: 'contents',
  },
  imports: [HlmSidebarImports, NgIcon, RouterLink, RouterLinkActive],
  providers: [
    provideIcons({
      lucideGraduationCap,
      lucideLayoutDashboard,
      lucideBuilding2,
      lucideCalendar,
      lucideUsers,
      lucideUserCheck,
      lucideBookOpen,
      lucideAward,
      lucideUserPlus,
      lucideCreditCard,
      lucideReceipt,
      lucideCircleUser,
      lucideLogOut
    })
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './side-bar.component.html'
})
export class SideBarComponent {
  private readonly _authService = inject(AuthService);
  private readonly _router = inject(Router);
  private readonly _dialogService = inject(HlmDialogService);

  readonly nomAffichage = this._authService.nomAffichage;
  readonly initiales = this._authService.initiales;
  readonly libelleRole = this._authService.libelleRole;

  readonly navSections = signal<readonly NavSection[]>([
    {
      title: 'Vue Générale',
      items: [
        { label: 'Tableau de bord', route: '/dashboard', icon: 'lucideLayoutDashboard', exact: true },
        { label: 'Établissements', route: '/etablissements', icon: 'lucideBuilding2' },
        { label: 'Années Académiques', route: '/annees-academiques', icon: 'lucideCalendar' }
      ]
    },
    {
      title: 'Académique & Scolarité',
      items: [
        { label: 'Étudiants', route: '/etudiants', icon: 'lucideUsers' },
        { label: 'Professeurs', route: '/professeurs', icon: 'lucideUserCheck' },
        { label: 'Filières & Maquettes', route: '/filieres', icon: 'lucideBookOpen' },
        { label: 'Notes & Examens', route: '/notes', icon: 'lucideAward' }
      ]
    },
    {
      title: 'Admissions & Inscriptions',
      items: [
        { label: 'Inscriptions Annuelles', route: '/inscriptions', icon: 'lucideUserPlus' }
      ]
    },
    {
      title: 'Gestion Financière',
      items: [
        { label: 'Écolages & Frais', route: '/finances/ecolages', icon: 'lucideCreditCard' },
        { label: 'Historique Paiements', route: '/finances/paiements', icon: 'lucideReceipt' }
      ]
    }
  ]);

  seDeconnecter(): void {
    const ref = this._dialogService.open(LogoutConfirmationDialogComponent, {
      context: { nomAffichage: this._authService.nomAffichage() },
      contentClass: 'sm:max-w-sm',
    });

    ref.closed$.subscribe((res: any) => {
      if (res?.action === 'confirme') {
        this._authService.deconnexion();
        void this._router.navigate(['/login']);
      }
    });
  }
}
