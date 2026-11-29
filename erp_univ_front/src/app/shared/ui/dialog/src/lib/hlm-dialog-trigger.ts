import { Directive } from '@angular/core';
import { BrnDialogTrigger } from '@spartan-ng/brain/dialog';

@Directive({
  selector: 'button[hlmDialogTrigger],a[hlmDialogTrigger]',
  standalone: true,
  exportAs: 'hlmDialogTrigger',
  hostDirectives: [
    {
      directive: BrnDialogTrigger,
      inputs: ['id', 'type', 'brnDialogTriggerFor: hlmDialogTriggerFor'],
    },
  ],
  host: { 'data-slot': 'dialog-trigger' },
})
export class HlmDialogTrigger {}
