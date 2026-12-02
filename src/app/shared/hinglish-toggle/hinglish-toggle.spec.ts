import { TestBed } from '@angular/core/testing';
import { Hinglish } from '../../core/hinglish/hinglish';
import { HinglishToggle } from './hinglish-toggle';

describe('HinglishToggle', () => {
  let button: HTMLButtonElement;

  beforeEach(async () => {
    localStorage.clear();
    const fixture = TestBed.createComponent(HinglishToggle);
    await fixture.whenStable();
    button = (fixture.nativeElement as HTMLElement).querySelector('button')!;
  });

  function clickButton() {
    button.click();
    TestBed.tick();
  }

  it('is a button called Hinglish that says what it does', () => {
    expect(button.textContent).toContain('Hinglish');
    expect(button.title).toBe('Explain the technical parts in Hinglish');
    expect(button.getAttribute('aria-pressed')).toBe('false');
  });

  it('turns the Hinglish notes on, then off again', () => {
    clickButton();
    expect(TestBed.inject(Hinglish).shown()).toBe(true);
    expect(button.getAttribute('aria-pressed')).toBe('true');

    clickButton();
    expect(TestBed.inject(Hinglish).shown()).toBe(false);
    expect(button.getAttribute('aria-pressed')).toBe('false');
  });
});
