import { DOCUMENT, effect, inject, Service, signal } from '@angular/core';
import { getSavedChoice, saveChoice } from '@shared/utils/storage';
import { PageTransition } from '../page-transition/page-transition';

export type ThemeMode = 'light' | 'dark';
export type ThemeColor = 'ocean' | 'violet' | 'rose' | 'sunset';

// The choices in the colour picker. The real colours are in $theme-colors, in _variables.scss.
export const THEME_COLORS: { id: ThemeColor; name: string }[] = [
  { id: 'ocean', name: 'Ocean' },
  { id: 'violet', name: 'Violet' },
  { id: 'rose', name: 'Rose' },
  { id: 'sunset', name: 'Sunset' },
];

const MODE_KEY = 'weather-app-theme';
const COLOR_KEY = 'weather-app-color';
const READING_KEY = 'weather-app-reading';

// New in v22: @Service() is the short way to write @Injectable({ providedIn: 'root' }).
@Service()
export class Theme {
  private readonly pageTransition = inject(PageTransition);

  // Your saved choice wins. Without one, the page starts the way your system is set.
  readonly mode = signal<ThemeMode>(getSavedMode() ?? getSystemMode());
  readonly color = signal<ThemeColor>(getSavedColor() ?? 'ocean');
  // Reading mode turns the whole app into warm paper. It stays off unless you turned it on.
  readonly reading = signal(getSavedChoice(READING_KEY) === 'on');

  constructor() {
    const root = inject(DOCUMENT).documentElement;
    // The CSS only looks at data-mode, data-color and data-reading, so this effect is the whole bridge to the page.
    effect(() => {
      root.dataset['mode'] = this.mode();
      root.dataset['color'] = this.color();
      root.dataset['reading'] = this.reading() ? 'on' : 'off';
    });
  }

  toggleMode() {
    const next = this.mode() === 'dark' ? 'light' : 'dark';
    saveChoice(MODE_KEY, next);
    this.pageTransition.playTransition('theme', () => this.mode.set(next));
  }

  toggleReading() {
    const next = !this.reading();
    saveChoice(READING_KEY, next ? 'on' : 'off');
    this.pageTransition.playTransition('theme', () => this.reading.set(next));
  }

  updateColor(color: ThemeColor) {
    saveChoice(COLOR_KEY, color);
    this.pageTransition.playTransition('theme', () => this.color.set(color));
  }
}

function getSystemMode(): ThemeMode {
  return globalThis.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

// Old versions saved other values. Anything we don't know counts as "nothing saved".
function getSavedMode(): ThemeMode | undefined {
  const saved = getSavedChoice(MODE_KEY);
  return saved === 'light' || saved === 'dark' ? saved : undefined;
}

function getSavedColor(): ThemeColor | undefined {
  const saved = getSavedChoice(COLOR_KEY);
  return THEME_COLORS.find((color) => color.id === saved)?.id;
}
