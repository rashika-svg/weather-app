import { DOCUMENT, effect, inject, Service, signal } from '@angular/core';
import { PageTransition } from '../page-transition/page-transition';

export type ThemeMode = 'light' | 'dark';

const STORAGE_KEY = 'weather-app-theme';

// New in v22: @Service() is the short way to write @Injectable({ providedIn: 'root' }).
@Service()
export class Theme {
  private readonly pageTransition = inject(PageTransition);

  // Your saved choice wins. Without one, the page starts the way your system is set.
  readonly mode = signal<ThemeMode>(getSavedMode() ?? getSystemMode());

  constructor() {
    const root = inject(DOCUMENT).documentElement;
    // The CSS only looks at data-mode, so this effect is the whole bridge to the page.
    effect(() => (root.dataset['mode'] = this.mode()));
  }

  toggleMode() {
    const next = this.mode() === 'dark' ? 'light' : 'dark';
    saveMode(next);
    this.pageTransition.playTransition('theme', () => this.mode.set(next));
  }
}

function getSystemMode(): ThemeMode {
  return globalThis.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

// Storage throws in some private windows, and old versions saved other values. Both mean "nothing saved".
function getSavedMode(): ThemeMode | undefined {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved === 'light' || saved === 'dark' ? saved : undefined;
  } catch {
    return undefined;
  }
}

function saveMode(mode: ThemeMode) {
  try {
    localStorage.setItem(STORAGE_KEY, mode);
  } catch {
    // Not saved this time. The theme still works until you reload.
  }
}
