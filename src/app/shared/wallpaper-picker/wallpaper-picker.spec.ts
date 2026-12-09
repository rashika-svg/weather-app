import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Wallpaper } from '../../core/wallpaper/wallpaper';
import { WallpaperPicker } from './wallpaper-picker';

describe('WallpaperPicker', () => {
  let fixture: ComponentFixture<WallpaperPicker>;
  let element: HTMLElement;

  const getOptions = () => [...element.querySelectorAll<HTMLElement>('.wallpaper-option')];
  const getRadio = (name: string) =>
    getOptions()
      .find((option) => option.textContent?.includes(name))!
      .querySelector<HTMLInputElement>('input[type="radio"]')!;

  beforeEach(async () => {
    localStorage.clear();
    fixture = TestBed.createComponent(WallpaperPicker);
    await fixture.whenStable();
    element = fixture.nativeElement;
  });

  it('has a button that screen readers can name, which opens the backgrounds', () => {
    const button = element.querySelector('.wallpaper-button')!;
    const panel = element.querySelector('.wallpaper-panel')!;
    expect(button.getAttribute('aria-label')).toBe('Change the background');
    expect(panel.hasAttribute('popover')).toBe(true);
    expect(button.getAttribute('popovertarget')).toBe(panel.id);

    const title = element.querySelector(`#${panel.getAttribute('aria-labelledby')}`);
    expect(panel.getAttribute('role')).toBe('radiogroup');
    expect(title?.textContent).toBe('Background');
  });

  it('offers four backgrounds, with the current one picked', () => {
    const names = getOptions().map(
      (option) => option.querySelector('.wallpaper-name')?.textContent,
    );
    expect(names).toEqual(['Glow', 'Grid', 'Motifs', 'Paper']);
    expect(getRadio('Glow').checked).toBe(true);
    expect(getRadio('Grid').checked).toBe(false);
  });

  it('changes to the background you pick', async () => {
    getRadio('Grid').click();
    await fixture.whenStable();
    expect(TestBed.inject(Wallpaper).look()).toBe('grid');
    expect(getRadio('Grid').checked).toBe(true);
    expect(getRadio('Glow').checked).toBe(false);
  });
});
