import { Directive } from '@angular/core';
import { classes } from '@spartan-ng/helm/utils';

@Directive({
  selector: '[hlmDialogTitle],h2[hlmDialogTitle],h3[hlmDialogTitle]',
  standalone: true,
  exportAs: 'hlmDialogTitle',
  host: { 'data-slot': 'dialog-title' },
})
export class HlmDialogTitle {
  constructor() {
    classes(() => 'text-lg font-bold leading-none tracking-tight text-slate-900');
  }
}
