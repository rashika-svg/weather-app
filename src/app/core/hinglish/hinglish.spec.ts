import { TestBed } from '@angular/core/testing';
import { Hinglish } from './hinglish';

describe('Hinglish', () => {
  beforeEach(() => localStorage.clear());

  it('starts off, so everyone sees the English first', () => {
    expect(TestBed.inject(Hinglish).shown()).toBe(false);
  });

  it('turns on and off', () => {
    const hinglish = TestBed.inject(Hinglish);
    hinglish.toggleHinglish();
    expect(hinglish.shown()).toBe(true);
    hinglish.toggleHinglish();
    expect(hinglish.shown()).toBe(false);
  });

  it('remembers your choice for next time', () => {
    TestBed.inject(Hinglish).toggleHinglish();
    TestBed.resetTestingModule();
    expect(TestBed.inject(Hinglish).shown()).toBe(true);
  });

  it('ignores a saved value it does not know', () => {
    localStorage.setItem('weather-app-hinglish', 'maybe');
    expect(TestBed.inject(Hinglish).shown()).toBe(false);
  });
});
