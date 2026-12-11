import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Theme } from '../../core/theme/theme';
import { ReadingToggle } from './reading-toggle';

describe('ReadingToggle', () => {
  let fixture: ComponentFixture<ReadingToggle>;
  let theme: Theme;
  let button: HTMLButtonElement;

  beforeEach(async () => {
    localStorage.clear();
    fixture = TestBed.createComponent(ReadingToggle);
    theme = TestBed.inject(Theme);
    await fixture.whenStable();
    button = fixture.nativeElement.querySelector('button');
  });

  it('is a button that screen readers can name, and it starts off', () => {
    expect(button.getAttribute('aria-label')).toBe('Reading mode');
    expect(button.getAttribute('aria-pressed')).toBe('false');
    expect(button.textContent).toContain('menu_book');
  });

  it('turns reading mode on, with a filled book', async () => {
    button.click();
    await fixture.whenStable();
    expect(theme.reading()).toBe(true);
    expect(button.getAttribute('aria-pressed')).toBe('true');
    expect(button.querySelector('mat-icon')?.classList).toContain('is-filled');
  });
});
