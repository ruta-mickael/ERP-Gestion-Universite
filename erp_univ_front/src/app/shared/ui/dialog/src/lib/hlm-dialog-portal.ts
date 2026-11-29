import { Directive } from '@angular/core';
import { BrnDialogContent } from '@spartan-ng/brain/dialog';

@Directive({
  selector: '[hlmDialogPortal]',
  standalone: true,
  exportAs: 'hlmDialogPortal',
  hostDirectives: [{ directive: BrnDialogContent, inputs: ['context', 'class'] }],
})
export class HlmDialogPortal {}
