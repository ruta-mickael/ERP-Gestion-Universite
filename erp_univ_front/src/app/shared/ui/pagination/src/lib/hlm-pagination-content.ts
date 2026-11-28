import { Directive } from '@angular/core';
import { classes } from '@spartan-ng/helm/utils';

@Directive({
  selector: 'ul[hlmPaginationContent]',
  standalone: true,
  exportAs: 'hlmPaginationContent',
  host: { 'data-slot': 'pagination-content' },
})
export class HlmPaginationContent {
  constructor() {
    classes(() => 'spartan-pagination-content flex items-center gap-1');
  }
}
