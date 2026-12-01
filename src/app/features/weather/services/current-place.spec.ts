import { TestBed } from '@angular/core/testing';
import { vi } from 'vitest';
import { DEFAULT_CITY } from '../constants/default-city';
import { CurrentPlace } from './current-place';

type Answer = (found: PositionCallback, failed: PositionErrorCallback) => void;

describe('CurrentPlace', () => {
  const getCity = () => TestBed.inject(CurrentPlace).getCurrentCity();

  // jsdom has no geolocation, so each test brings its own fake browser.
  function fakeGeolocation(answer: Answer | undefined) {
    Object.defineProperty(navigator, 'geolocation', {
      configurable: true,
      value: answer && { getCurrentPosition: answer },
    });
  }

  afterEach(() => {
    fakeGeolocation(undefined);
    vi.useRealTimers();
  });

  it('finds you, rounded to about a kilometre', async () => {
    fakeGeolocation((found) =>
      found({ coords: { latitude: 12.97159, longitude: 77.59456 } } as GeolocationPosition),
    );
    expect(await getCity()).toEqual({ name: 'Your location', latitude: 12.97, longitude: 77.59 });
  });

  it('asks the browser only once, however often it is needed', async () => {
    let asked = 0;
    fakeGeolocation((found) => {
      asked++;
      found({ coords: { latitude: 12.97, longitude: 77.59 } } as GeolocationPosition);
    });
    await getCity();
    await getCity();
    expect(asked).toBe(1);
  });

  it('falls back to the default city when you say no', async () => {
    fakeGeolocation((_, failed) => failed({ code: 1 } as GeolocationPositionError));
    expect(await getCity()).toEqual(DEFAULT_CITY);
  });

  it('falls back when the browser cannot locate anyone at all', async () => {
    fakeGeolocation(undefined);
    expect(await getCity()).toEqual(DEFAULT_CITY);
  });

  it('stops waiting after 10 seconds, in case the permission prompt is ignored', async () => {
    vi.useFakeTimers();
    fakeGeolocation(() => {});
    const place = getCity();
    vi.advanceTimersByTime(10_000);
    expect(await place).toEqual(DEFAULT_CITY);
  });
});
