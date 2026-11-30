import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Theme } from '../../core/theme/theme';
import { ColorPicker } from './color-picker';

describe('ColorPicker', () => {
  let fixture: ComponentFixture<ColorPicker>;
  let element: HTMLElement;

  const getOptions = () => [...element.querySelectorAll<HTMLElement>('.color-option')];
  const getRadio = (name: string) =>
    getOptions()
      .find((option) => option.textContent?.includes(name))!
      .querySelector<HTMLInputElement>('input[type="radio"]')!;

  beforeEach(async () => {
    localStorage.clear();
    fixture = TestBed.createComponent(ColorPicker);
    await fixture.whenStable();
    element = fixture.nativeElement;
  });

  it('has a button that screen readers can name, which opens the colours', () => {
    const button = element.querySelector('.color-button')!;
    const panel = element.querySelector('.color-panel')!;
    expect(button.getAttribute('aria-label')).toBe('Change the colours');
    expect(panel.hasAttribute('popover')).toBe(true);
    expect(button.getAttribute('popovertarget')).toBe(panel.id);

    // Screen readers say the title before the choices.
    const title = element.querySelector(`#${panel.getAttribute('aria-labelledby')}`);
    expect(panel.getAttribute('role')).toBe('radiogroup');
    expect(title?.textContent).toBe('Colours');
  });

  it('offers four colours, with the current one picked', () => {
    const names = getOptions().map((option) => option.querySelector('.color-name')?.textContent);
    expect(names).toEqual(['Ocean', 'Violet', 'Rose', 'Sunset']);
    expect(getRadio('Ocean').checked).toBe(true);
    expect(getRadio('Violet').checked).toBe(false);
  });

  it('shows each colour on its own dot', () => {
    const dots = getOptions().map(
      (option) => option.querySelector<HTMLElement>('.color-dot')?.dataset['color'],
    );
    expect(dots).toEqual(['ocean', 'violet', 'rose', 'sunset']);
  });

  it('changes to the colour you pick', async () => {
    getRadio('Violet').click();
    await fixture.whenStable();
    expect(TestBed.inject(Theme).color()).toBe('violet');
    expect(getRadio('Violet').checked).toBe(true);
    expect(getRadio('Ocean').checked).toBe(false);
  });
});
