import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, NavigationEnd, Router, RouterLink, RouterOutlet } from '@angular/router';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  lucideBell,
  lucideCalendar,
  lucideChevronRight,
  lucideMoon
} from '@ng-icons/lucide';
import { HlmSidebarImports } from '@spartan-ng/helm/sidebar';
import { HlmToasterImports } from '@spartan-ng/helm/sonner';
import { filter, map, startWith } from 'rxjs';
import { SideBarComponent } from '../sidebar/side-bar.component';

export interface BreadcrumbItem {
  label: string;
  url: string;
}

@Component({
  selector: 'app-main-layout',
  standalone: true,
  imports: [HlmSidebarImports, HlmToasterImports, SideBarComponent, RouterOutlet, RouterLink, NgIcon],
  providers: [
    provideIcons({
      lucideCalendar,
      lucideBell,
      lucideMoon,
      lucideChevronRight
    })
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './main-layout.component.html'
})
export class MainLayoutComponent {
  private readonly _router = inject(Router);
  private readonly _activatedRoute = inject(ActivatedRoute);

  readonly breadcrumbs = toSignal(
    this._router.events.pipe(
      filter((event) => event instanceof NavigationEnd),
      startWith(null),
      map(() => this.extraireBreadcrumbs(this._router.routerState.root ?? this._activatedRoute.root))
    ),
    { initialValue: [] as BreadcrumbItem[] }
  );

  private extraireBreadcrumbs(route: ActivatedRoute | null | undefined): BreadcrumbItem[] {
    const items: BreadcrumbItem[] = [];
    let current: ActivatedRoute | null | undefined = route;
    let url = '';

    while (current) {
      const snapshot = current.snapshot;
      if (snapshot) {
        const segment = (snapshot.url ?? []).map((s) => s.path).join('/');
        if (segment) {
          url += `/${segment}`;
        }

        const label = snapshot.data?.['breadcrumb'] as string | undefined;
        if (label && items[items.length - 1]?.label !== label) {
          items.push({ label, url: url || '/' });
        }
      }

      current = current.firstChild;
    }

    return items;
  }
}
