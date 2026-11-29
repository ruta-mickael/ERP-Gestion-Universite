import { Directive } from '@angular/core';

@Directive({
  selector: 'li[hlmPaginationItem]',
  standalone: true,
  exportAs: 'hlmPaginationItem',
  host: { 'data-slot': 'pagination-item' },
})
export class HlmPaginationItem {}
