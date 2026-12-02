import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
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
  lucideSettings,
  lucideUserCheck,
  lucideUserPlus,
  lucideUsers
} from '@ng-icons/lucide';
import { HlmSidebarImports } from '@spartan-ng/helm/sidebar';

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
      lucideSettings,
      lucideLogOut
    })
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './side-bar.component.html'
})
export class SideBarComponent {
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
}
