import { TestBed } from '@angular/core/testing';
import { vi } from 'vitest';
import { PageTransition } from '../page-transition/page-transition';
import { Theme } from './theme';

describe('Theme', () => {
  const root = document.documentElement;

  function startTheme() {
    const theme = TestBed.inject(Theme);
    TestBed.tick();
    return theme;
  }

  beforeEach(() => {
    localStorage.clear();
    delete root.dataset['mode'];
  });

  it('starts light when the system does not ask for dark', () => {
    expect(startTheme().mode()).toBe('light');
    expect(root.dataset['mode']).toBe('light');
  });

  it('starts dark when the system prefers dark', () => {
    const original = window.matchMedia;
    window.matchMedia = ((query: string) => ({ matches: query.includes('dark') })) as never;
    try {
      expect(startTheme().mode()).toBe('dark');
    } finally {
      window.matchMedia = original;
    }
  });

  it('flips between light and dark', () => {
    const theme = startTheme();
    theme.toggleMode();
    TestBed.tick();
    expect(root.dataset['mode']).toBe('dark');
    theme.toggleMode();
    TestBed.tick();
    expect(root.dataset['mode']).toBe('light');
  });

  it('fades the whole page from one to the other', () => {
    const playTransition = vi.spyOn(TestBed.inject(PageTransition), 'playTransition');
    startTheme().toggleMode();
    expect(playTransition).toHaveBeenCalledWith('theme', expect.any(Function));
  });

  it('remembers your choice for next time', () => {
    startTheme().toggleMode();
    TestBed.resetTestingModule();
    expect(startTheme().mode()).toBe('dark');
  });

  it('ignores a saved value it does not know', () => {
    localStorage.setItem('weather-app-theme', '{"mode":"dark","color":"violet"}');
    expect(startTheme().mode()).toBe('light');
  });
});
