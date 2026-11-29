import { Directive } from '@angular/core';
import { classes } from '@spartan-ng/helm/utils';

@Directive({
  selector: '[hlmDialogFooter],hlm-dialog-footer',
  standalone: true,
  exportAs: 'hlmDialogFooter',
  host: { 'data-slot': 'dialog-footer' },
})
export class HlmDialogFooter {
  constructor() {
    classes(() => 'flex flex-col-reverse sm:flex-row sm:justify-end sm:space-x-2 border-t border-border pt-4');
  }
}
