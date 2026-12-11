import { TestBed } from '@angular/core/testing';
import { Title } from '@angular/platform-browser';
import { provideRouter, Router, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { routes } from './app.routes';
import { TOPICS } from './features/weather/weather-card/learn/weather-card.topics';

describe('routes', () => {
  let page: HTMLElement | null;

  async function openLink(link: string) {
    const harness = await RouterTestingHarness.create(link);
    page = harness.routeNativeElement as HTMLElement | null;
  }

  const getLink = () => TestBed.inject(Router).url;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideRouter(routes, withComponentInputBinding())],
    });
  });

  it('starts at the intro, and keeps a city in the link for the way in', async () => {
    await openLink('/?city=Mysuru&lat=12.31&lon=76.64');
    expect(getLink()).toBe('/?city=Mysuru&lat=12.31&lon=76.64');
    expect(page?.tagName).toBe('APP-INTRO');
    expect(TestBed.inject(Title).getTitle()).toBe('Angular 22 Lab by Rashika Varshney');
  });

  it('opens the notebook on its cover at lesson 0', async () => {
    await openLink('/lesson/0?city=Mysuru&lat=12.31&lon=76.64');
    expect(page?.tagName).toBe('APP-WEATHER-CARD');
    expect(page?.querySelector('app-notebook-cover')).not.toBeNull();
  });

  it.each(TOPICS.map((topic) => topic.step))('has a link for lesson %i', async (step) => {
    await openLink(`/lesson/${step}`);
    expect(page?.tagName).toBe('APP-WEATHER-CARD');
  });

  it('opens interview prep on a page of its own', async () => {
    await openLink('/interview?lesson=7');
    expect(page?.tagName).toBe('APP-INTERVIEW');
    expect(TestBed.inject(Title).getTitle()).toBe('Interview prep · Angular 22 Lab');
  });

  it.each([
    '/lesson',
    '/lesson/99',
    '/lesson/00',
    '/lesson/01',
    '/lesson/one',
    '/lesson/1/more',
    '/oops',
  ])('shows the not-found page for %s', async (link) => {
    await openLink(link);
    expect(page?.tagName).toBe('APP-NOT-FOUND');
    expect(getLink()).toBe(link);
    expect(TestBed.inject(Title).getTitle()).toBe('Page not found · Angular 22 Lab');
  });
});
