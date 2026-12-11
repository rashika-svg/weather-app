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
    delete root.dataset['color'];
    delete root.dataset['reading'];
  });

  describe('reading mode', () => {
    it('starts off', () => {
      expect(startTheme().reading()).toBe(false);
      expect(root.dataset['reading']).toBe('off');
    });

    it('turns on with a fade, and remembers it for next time', () => {
      const playTransition = vi.spyOn(TestBed.inject(PageTransition), 'playTransition');
      startTheme().toggleReading();
      TestBed.tick();
      expect(playTransition).toHaveBeenCalledWith('theme', expect.any(Function));
      expect(root.dataset['reading']).toBe('on');
      TestBed.resetTestingModule();
      expect(startTheme().reading()).toBe(true);
    });
  });

  describe('colours', () => {
    it('starts with Ocean', () => {
      expect(startTheme().color()).toBe('ocean');
      expect(root.dataset['color']).toBe('ocean');
    });

    it('fades to the colour you pick', () => {
      const playTransition = vi.spyOn(TestBed.inject(PageTransition), 'playTransition');
      startTheme().updateColor('rose');
      TestBed.tick();
      expect(playTransition).toHaveBeenCalledWith('theme', expect.any(Function));
      expect(root.dataset['color']).toBe('rose');
    });

    it('remembers your colour for next time', () => {
      startTheme().updateColor('violet');
      TestBed.resetTestingModule();
      expect(startTheme().color()).toBe('violet');
    });

    it('keeps your colour when you switch between light and dark', () => {
      const theme = startTheme();
      theme.updateColor('sunset');
      theme.toggleMode();
      TestBed.tick();
      expect(root.dataset['mode']).toBe('dark');
      expect(root.dataset['color']).toBe('sunset');
    });

    it('goes back to Ocean when it does not know the saved colour', () => {
      localStorage.setItem('weather-app-color', 'plaid');
      expect(startTheme().color()).toBe('ocean');
    });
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
