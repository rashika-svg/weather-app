import { TestBed } from '@angular/core/testing';
import { provideRouter, Router, withComponentInputBinding } from '@angular/router';
import { App } from './app';
import { routes } from './app.routes';

describe('App', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideRouter(routes, withComponentInputBinding())],
    }).compileComponents();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });

  it('has a top bar with the platform name, and the two theme buttons on the right', async () => {
    const fixture = TestBed.createComponent(App);
    await TestBed.inject(Router).navigateByUrl('/lesson/1');
    TestBed.tick();
    const bar = (fixture.nativeElement as HTMLElement).querySelector('.top-bar')!;
    expect(bar.querySelector('.brand-name')?.textContent).toContain('Angular 22 Lab');
    const buttons = [...bar.lastElementChild!.children].map((button) => button.tagName);
    expect(buttons).toEqual(['APP-COLOR-PICKER', 'APP-THEME-TOGGLE']);
  });

  it('adds the background button on the intro page only, where the background is', async () => {
    const fixture = TestBed.createComponent(App);
    await TestBed.inject(Router).navigateByUrl('/?city=Mysuru&lat=12.31&lon=76.64');
    TestBed.tick();
    const actions = (fixture.nativeElement as HTMLElement).querySelector('.top-actions')!;
    const buttons = [...actions.children].map((button) => button.tagName);
    expect(buttons).toEqual(['APP-WALLPAPER-PICKER', 'APP-COLOR-PICKER', 'APP-THEME-TOGGLE']);
  });

  // Before the first page arrives, the router's isActive() says every link is '/'.
  it('has no background button while the first page is still loading', async () => {
    const fixture = TestBed.createComponent(App);
    const loading = TestBed.inject(Router).navigateByUrl('/does-not-exist');
    TestBed.tick();
    const actions = (fixture.nativeElement as HTMLElement).querySelector('.top-actions')!;
    expect(actions.querySelector('app-wallpaper-picker')).toBeNull();
    await loading;
    TestBed.tick();
    expect(actions.querySelector('app-wallpaper-picker')).toBeNull();
  });

  it('makes the platform name a link to the start', () => {
    const fixture = TestBed.createComponent(App);
    TestBed.tick();
    const brand = (fixture.nativeElement as HTMLElement).querySelector('.top-bar .brand')!;
    expect(brand.tagName).toBe('A');
    expect(brand.getAttribute('href')).toBe('/');
  });

  it('ends with a footer that says who built it and what this is, with links that open in a new tab', () => {
    const fixture = TestBed.createComponent(App);
    TestBed.tick();
    // By class, because the lesson has a <footer> of its own.
    const footer = (fixture.nativeElement as HTMLElement).querySelector('.footer')!;
    expect(footer.previousElementSibling?.tagName).toBe('MAIN');
    expect(footer.textContent).toContain('© 2026 Rashika Varshney. All rights reserved.');
    expect(footer.textContent).toContain('independent learning project');

    const links = [...footer.querySelectorAll('a')];
    expect(links.map((link) => [link.textContent?.trim(), link.getAttribute('href')])).toEqual([
      ['Rashika Varshney', 'https://github.com/rashika-svg'],
      ['Source code', 'https://github.com/rashika-svg/weather-app'],
      ['Report a problem', 'https://github.com/rashika-svg/weather-app/issues'],
      ['Angular docs', 'https://angular.dev'],
    ]);
    expect(links.every((link) => link.target === '_blank' && link.rel === 'noopener')).toBe(true);
  });

  // tick(), not whenStable(): the forecast request is never answered here, and whenStable() would wait for it.
  it('shows the weather card', async () => {
    const fixture = TestBed.createComponent(App);
    await TestBed.inject(Router).navigateByUrl('/lesson/1');
    TestBed.tick();
    // jsdom cannot locate anyone, so the card falls back to London on the next turn.
    await new Promise((resolve) => setTimeout(resolve));
    TestBed.tick();
    const page = fixture.nativeElement as HTMLElement;
    expect(page.querySelector('app-weather-card .city-name')?.textContent).toContain('London');
  });
});
