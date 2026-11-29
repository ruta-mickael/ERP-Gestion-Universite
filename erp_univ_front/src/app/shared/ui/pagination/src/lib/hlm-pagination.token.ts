import { inject, InjectionToken, type ValueProvider } from '@angular/core';

export interface HlmPaginationConfig {
  totalItemsLabel: string;
  pagesLabel: string;
  previousLabel: string;
  previousAriaLabel: string;
  nextLabel: string;
  nextAriaLabel: string;
}

const defaultConfig: HlmPaginationConfig = {
  totalItemsLabel: 'éléments au total',
  pagesLabel: 'pages',
  nextLabel: 'Suivant',
  nextAriaLabel: 'Aller à la page suivante',
  previousLabel: 'Précédent',
  previousAriaLabel: 'Aller à la page précédente',
};

const HlmPaginationConfigToken = new InjectionToken<HlmPaginationConfig>('HlmPaginationConfig');

export function provideHlmPaginationConfig(config: Partial<HlmPaginationConfig>): ValueProvider {
  return { provide: HlmPaginationConfigToken, useValue: { ...defaultConfig, ...config } };
}

export function injectHlmPaginationConfig(): HlmPaginationConfig {
  return inject(HlmPaginationConfigToken, { optional: true }) ?? defaultConfig;
}
