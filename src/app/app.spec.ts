import { TestBed } from '@angular/core/testing';
import { App } from './app';

describe('App', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
    }).compileComponents();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });

  it('has a top bar with the platform name, and the theme switch on the right', () => {
    const fixture = TestBed.createComponent(App);
    TestBed.tick();
    const bar = (fixture.nativeElement as HTMLElement).querySelector('.top-bar')!;
    expect(bar.querySelector('.brand-name')?.textContent).toContain('Angular 22 Lab');
    expect(bar.lastElementChild?.tagName).toBe('APP-THEME-TOGGLE');
  });

  // tick(), not whenStable(): the forecast request is never answered here, and whenStable() would wait for it.
  it('shows the weather card', async () => {
    const fixture = TestBed.createComponent(App);
    TestBed.tick();
    // jsdom cannot locate anyone, so the card falls back to London on the next turn.
    await new Promise((resolve) => setTimeout(resolve));
    TestBed.tick();
    const page = fixture.nativeElement as HTMLElement;
    expect(page.querySelector('app-weather-card .city-name')?.textContent).toContain('London');
  });
});
