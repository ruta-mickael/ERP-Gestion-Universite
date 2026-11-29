import { Directive, computed, input } from '@angular/core';
import { hlm } from '@spartan-ng/helm/utils';
import { cva, type VariantProps } from 'class-variance-authority';
import type { ClassValue } from 'clsx';

export const badgeVariants = cva(
  'inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2',
  {
    variants: {
      variant: {
        default: 'border-transparent bg-primary text-primary-foreground shadow hover:bg-primary-hover',
        secondary: 'border-transparent bg-secondary text-secondary-foreground hover:bg-secondary/80',
        destructive: 'border-transparent bg-badge-danger-bg text-badge-danger-text',
        outline: 'text-foreground border-border',
        success: 'border-transparent bg-badge-success-bg text-badge-success-text',
        warning: 'border-transparent bg-badge-warning-bg text-badge-warning-text',
        info: 'border-transparent bg-badge-info-bg text-badge-info-text',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  }
);

export type BadgeVariants = VariantProps<typeof badgeVariants>;

@Directive({
  selector: '[hlmBadge],hlm-badge',
  standalone: true,
  exportAs: 'hlmBadge',
  host: {
    '[class]': '_computedClass()',
  },
})
export class HlmBadge {
  public readonly userClass = input<ClassValue>('', { alias: 'class' });
  public readonly variant = input<BadgeVariants['variant']>('default');

  protected readonly _computedClass = computed(() =>
    hlm(badgeVariants({ variant: this.variant() }), this.userClass())
  );
}
