import { TestBed } from '@angular/core/testing';
import { Wallpaper, WALLPAPER_LOOKS } from './wallpaper';

describe('Wallpaper', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('offers a glow, a grid, motifs and paper, and starts on the glow', () => {
    expect(WALLPAPER_LOOKS.map((look) => look.name)).toEqual(['Glow', 'Grid', 'Motifs', 'Paper']);
    expect(TestBed.inject(Wallpaper).look()).toBe('glow');
  });

  it('starts on the look you saved last time', () => {
    localStorage.setItem('weather-app-wallpaper', 'paper');
    expect(TestBed.inject(Wallpaper).look()).toBe('paper');
  });

  it('goes back to the glow for the horizon, which is gone', () => {
    localStorage.setItem('weather-app-wallpaper', 'horizon');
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
