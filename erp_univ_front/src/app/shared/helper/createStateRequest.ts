import { signal } from '@angular/core';

/**
 * État d'UNE opération (liste, stats, création, modification...).
 * Chaque opération a ses propres signaux loading / error.
 */
export function CreateStateRequest() {
  const _isLoading = signal<boolean>(false);
  const _isError = signal<string | null>(null);

  return {
    loading: _isLoading.asReadonly(),
    error: _isError.asReadonly(),
    start: () => {
      _isLoading.set(true);
      _isError.set(null);
    },
    stop: () => {
      _isLoading.set(false);
    },
    fail: (message: string) => {
      _isError.set(message);
    },
    reset: () => {
      _isLoading.set(false);
      _isError.set(null);
    },
  };
}

export type RequestState = ReturnType<typeof CreateStateRequest>;