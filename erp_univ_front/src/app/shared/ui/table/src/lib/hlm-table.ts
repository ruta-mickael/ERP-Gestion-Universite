import { Directive, computed, input } from '@angular/core';
import { hlm } from '@spartan-ng/helm/utils';
import type { ClassValue } from 'clsx';

@Directive({
  selector: 'div[hlmTableContainer]',
  standalone: true,
  exportAs: 'hlmTableContainer',
  host: {
    '[class]': '_computedClass()',
  },
})
export class HlmTableContainer {
  public readonly userClass = input<ClassValue>('', { alias: 'class' });
  protected readonly _computedClass = computed(() =>
    hlm('relative w-full overflow-auto rounded-xl border border-border bg-white shadow-xs', this.userClass())
  );
}

@Directive({
  selector: 'table[hlmTable]',
  standalone: true,
  exportAs: 'hlmTable',
  host: {
    '[class]': '_computedClass()',
  },
})
export class HlmTable {
  public readonly userClass = input<ClassValue>('', { alias: 'class' });
  protected readonly _computedClass = computed(() =>
    hlm('w-full caption-bottom text-sm text-left border-collapse', this.userClass())
  );
}

@Directive({
  selector: 'thead[hlmTableHeader],thead[hlmTHead]',
  standalone: true,
  exportAs: 'hlmTableHeader',
  host: {
    '[class]': '_computedClass()',
  },
})
export class HlmTableHeader {
  public readonly userClass = input<ClassValue>('', { alias: 'class' });
  protected readonly _computedClass = computed(() =>
    hlm('[&_tr]:border-b border-border bg-slate-50/50', this.userClass())
  );
}

@Directive({
  selector: 'tbody[hlmTableBody],tbody[hlmTBody]',
  standalone: true,
  exportAs: 'hlmTableBody',
  host: {
    '[class]': '_computedClass()',
  },
})
export class HlmTableBody {
  public readonly userClass = input<ClassValue>('', { alias: 'class' });
  protected readonly _computedClass = computed(() =>
    hlm('[&_tr:last-child]:border-0 divide-y divide-border/60', this.userClass())
  );
}

@Directive({
  selector: 'tr[hlmTableRow],tr[hlmTr]',
  standalone: true,
  exportAs: 'hlmTableRow',
  host: {
    '[class]': '_computedClass()',
  },
})
export class HlmTableRow {
  public readonly userClass = input<ClassValue>('', { alias: 'class' });
  protected readonly _computedClass = computed(() =>
    hlm('group border-b border-border/60 transition-colors hover:bg-slate-50/60 data-[state=selected]:bg-muted', this.userClass())
  );
}

@Directive({
  selector: 'th[hlmTableHead],th[hlmTh]',
  standalone: true,
  exportAs: 'hlmTableHead',
  host: {
    '[class]': '_computedClass()',
  },
})
export class HlmTableHead {
  public readonly userClass = input<ClassValue>('', { alias: 'class' });
  protected readonly _computedClass = computed(() =>
    hlm('h-10 px-3.5 text-left align-middle font-bold text-slate-700 text-xs uppercase tracking-wider', this.userClass())
  );
}

@Directive({
  selector: 'td[hlmTableCell],td[hlmTd]',
  standalone: true,
  exportAs: 'hlmTableCell',
  host: {
    '[class]': '_computedClass()',
  },
})
export class HlmTableCell {
  public readonly userClass = input<ClassValue>('', { alias: 'class' });
  protected readonly _computedClass = computed(() =>
    hlm('px-3.5 py-3 align-middle text-xs', this.userClass())
  );
}
