import { getDayLabel, getTabTitle } from './labels';

describe('getDayLabel', () => {
  it('calls the first day "Today" and the rest by weekday', () => {
    expect(getDayLabel('2026-11-27', 0)).toBe('Today');
    expect(getDayLabel('2026-11-28', 1)).toBe('Sat');
  });
});

describe('getTabTitle', () => {
  it('puts the city first, so it shows even in a narrow browser tab', () => {
    expect(getTabTitle('Paris')).toBe('Paris · Weather App');
  });
});

describe('getTabTitle before a place is known', () => {
  it('shows just the app name', () => {
    expect(getTabTitle(undefined)).toBe('Weather App');
  });
});
