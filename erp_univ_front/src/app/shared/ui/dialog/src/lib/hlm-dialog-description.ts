import { Directive } from '@angular/core';
import { classes } from '@spartan-ng/helm/utils';

@Directive({
  selector: '[hlmDialogDescription],p[hlmDialogDescription]',
  standalone: true,
  exportAs: 'hlmDialogDescription',
  host: { 'data-slot': 'dialog-description' },
})
export class HlmDialogDescription {
  constructor() {
    classes(() => 'text-xs text-slate-500');
  }
}
