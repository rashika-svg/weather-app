import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Theme } from '../../core/theme/theme';
import { ThemeToggle } from './theme-toggle';

describe('ThemeToggle', () => {
  let fixture: ComponentFixture<ThemeToggle>;
  let theme: Theme;
  let button: HTMLButtonElement;

  beforeEach(async () => {
    localStorage.clear();
    fixture = TestBed.createComponent(ThemeToggle);
    theme = TestBed.inject(Theme);
    await fixture.whenStable();
    button = fixture.nativeElement.querySelector('button');
  });

  it('offers dark mode while the page is light', () => {
    expect(button.getAttribute('aria-label')).toBe('Switch to dark mode');
    expect(button.textContent).toContain('dark_mode');
  });

  it('switches to dark mode, then offers light mode', async () => {
    button.click();
    await fixture.whenStable();
    expect(theme.mode()).toBe('dark');
    expect(button.getAttribute('aria-label')).toBe('Switch to light mode');
    expect(button.textContent).toContain('light_mode');
  });
});
