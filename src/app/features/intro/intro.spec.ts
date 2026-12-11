import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { Hinglish } from '../../core/hinglish/hinglish';
import { Theme } from '../../core/theme/theme';
import { Wallpaper } from '../../core/wallpaper/wallpaper';
import { Intro } from './intro';

describe('Intro', () => {
  let page: HTMLElement;

  beforeEach(async () => {
    localStorage.clear();
    TestBed.configureTestingModule({ providers: [provideRouter([{ path: '**', children: [] }])] });
    const fixture = TestBed.createComponent(Intro);
    await TestBed.inject(Router).navigateByUrl('/?city=Mysuru&lat=12.31&lon=76.64');
    await fixture.whenStable();
    page = fixture.nativeElement;
  });

  const getText = (selector: string) => page.querySelector(selector)?.textContent?.trim() ?? '';
  const getTexts = (selector: string) =>
    [...page.querySelectorAll(selector)].map((element) => element.textContent?.trim());

  function clickButton(text: string) {
    [...page.querySelectorAll('button')]
      .find((button) => button.textContent?.includes(text))!
      .click();
    TestBed.tick();
  }

  it('draws the background you picked behind the page', () => {
    TestBed.inject(Wallpaper).updateLook('motifs');
    TestBed.tick();
    expect(page.querySelector('app-intro-wallpaper .art-motifs')).not.toBeNull();
  });

  it('keeps the background in reading mode, drawn on the paper', () => {
    TestBed.inject(Theme).toggleReading();
    TestBed.tick();
    expect(page.querySelector('app-intro-wallpaper')).not.toBeNull();
  });

  it('says what the app is, with the tagline', () => {
    expect(getText('h1.intro-title')).toBe('Angular 22 Lab');
    expect(getText('.intro-tagline')).toBe("A weather app that can't keep a secret.");
  });

  it('opens the app at the notebook, and keeps a city that is already in the link', () => {
    const open = page.querySelector('.intro-open')!;
    expect(open.textContent).toContain('Open the app');
    expect(open.getAttribute('href')).toBe('/lesson/0?city=Mysuru&lat=12.31&lon=76.64');
  });

  describe('who built it', () => {
    it('names the author, and links to their GitHub profile in a new tab', () => {
      expect(getText('.intro-credit')).toContain('Built by Rashika Varshney');
      const link = page.querySelector<HTMLAnchorElement>('.intro-credit a')!;
      expect(link.textContent).toBe('Rashika Varshney');
      expect(link.getAttribute('href')).toBe('https://github.com/rashika-svg');
      expect(link.target).toBe('_blank');
      expect(link.rel).toBe('noopener');
    });

    it('signs it as a read-only signal, because nobody else gets to set() it', () => {
      const code = getText('.intro-signature code');
      expect(code).toContain("builtBy = signal('Rashika Varshney')");
      expect(code).toContain('.asReadonly();');
    });
  });

  describe('how it works', () => {
    it('has four steps, each with a joke and the technical reason in English', () => {
      expect(getTexts('.intro-step-title')).toEqual([
        'Pick a city.',
        'Switch to °F.',
        'Pick another day, then another city.',
        'Open a lesson.',
      ]);
      expect(getTexts('.intro-step-joke').length).toBe(4);
      expect(getTexts('.intro-step-reason')[1]).toBe(
        'temperature reads unit, so it updates. forecast does not, so it sleeps through it.',
      );
    });

    it('explains the technical part in Hinglish when the switch is on, and keeps the jokes in English', () => {
      const jokes = getTexts('.intro-step-joke');
      expect(page.querySelector('.intro-how app-hinglish-toggle')).not.toBeNull();

      TestBed.inject(Hinglish).toggleHinglish();
      TestBed.tick();
      const reasons = [...page.querySelectorAll('.intro-step-reason')];
      expect(reasons[1].textContent?.trim()).toBe(
        'temperature unit read karta hai, isliye update hota hai. forecast nahi karta, so it sleeps through it.',
      );
      expect(reasons.every((reason) => reason.getAttribute('lang') === 'hi-Latn')).toBe(true);
      expect(getTexts('.intro-step-joke')).toEqual(jokes);
    });
  });

  describe('the gossip demo', () => {
    const getNote = (box: string) => getText(`.demo-box.is-${box} .demo-note`);

    it('starts in °C, with every box waiting for a click', () => {
      expect(getText('.demo-box.is-temperature .demo-value')).toBe('14°C');
      expect(page.querySelector('.demo-unit[aria-pressed="true"]')?.textContent).toContain('°C');
      expect(getNote('unit')).not.toBe('');
    });

    it('tells everyone that reads unit when you click °F, while forecast sleeps through it', () => {
      clickButton('°F');
      expect(getText('.demo-box.is-unit .demo-value')).toBe("'F'");
      expect(getText('.demo-box.is-temperature .demo-value')).toBe('57°F');
      expect(getNote('temperature')).toContain('57°F');
      expect(getNote('forecast')).toContain('Zzz');
      expect(page.querySelector('.demo-box.is-forecast')?.classList).toContain('is-asleep');
    });

    // The signals lesson's trap, live: the same value is not news.
    it('tells nobody when you click the unit it already has', () => {
      clickButton('°C');
      expect(getNote('unit')).toContain('Same value');
      expect(getNote('temperature')).toContain('Nothing new');
      expect(getText('.demo-box.is-temperature .demo-value')).toBe('14°C');
    });
  });
});
