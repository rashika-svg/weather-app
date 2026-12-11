import { TestBed } from '@angular/core/testing';
import { Wallpaper, WALLPAPER_LOOKS } from './wallpaper';

describe('Wallpaper', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('offers a glow, a grid and motifs, and starts on the glow', () => {
    expect(WALLPAPER_LOOKS.map((look) => look.name)).toEqual(['Glow', 'Grid', 'Motifs']);
    expect(TestBed.inject(Wallpaper).look()).toBe('glow');
  });

  it('starts on the look you saved last time', () => {
    localStorage.setItem('weather-app-wallpaper', 'motifs');
    expect(TestBed.inject(Wallpaper).look()).toBe('motifs');
  });

  // The horizon is gone, and paper became reading mode.
  it.each(['horizon', 'paper'])('goes back to the glow for %s', (look) => {
    localStorage.setItem('weather-app-wallpaper', look);
    expect(TestBed.inject(Wallpaper).look()).toBe('glow');
  });

  it('ignores a saved look it does not know', () => {
    localStorage.setItem('weather-app-wallpaper', 'neon');
    expect(TestBed.inject(Wallpaper).look()).toBe('glow');
  });

  it('changes to the look you pick, and remembers it', () => {
    const wallpaper = TestBed.inject(Wallpaper);
    wallpaper.updateLook('grid');
    expect(wallpaper.look()).toBe('grid');
    expect(localStorage.getItem('weather-app-wallpaper')).toBe('grid');
  });
});
