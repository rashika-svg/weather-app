import { DEFAULT_CITY } from '../constants/default-city';
import { getForecastUrl, parseForecast } from './open-meteo';

describe('getForecastUrl', () => {
  it('asks Open-Meteo for the city, with current weather and 5 days', () => {
    const url = new URL(getForecastUrl(DEFAULT_CITY));
    expect(url.origin + url.pathname).toBe('https://api.open-meteo.com/v1/forecast');
    expect(url.searchParams.get('latitude')).toBe(String(DEFAULT_CITY.latitude));
    expect(url.searchParams.get('longitude')).toBe(String(DEFAULT_CITY.longitude));
    expect(url.searchParams.get('current')).toContain('temperature_2m');
    expect(url.searchParams.get('forecast_days')).toBe('5');
  });
});

describe('parseForecast', () => {
  const raw = {
    current: { temperature_2m: 2.5, weather_code: 3, is_day: 1 },
    daily: {
      time: ['2026-11-27', '2026-11-28'],
      weather_code: [51, 0],
      temperature_2m_max: [4.9, 10.8],
      temperature_2m_min: [1.9, 4.9],
      precipitation_probability_max: [33, 94],
    },
  };

  it('turns the current weather into friendly names', () => {
    expect(parseForecast(raw).current).toEqual({ celsius: 2.5, code: 3, isDay: true });
  });

  it('turns the daily arrays into one object per day', () => {
    expect(parseForecast(raw).days[1]).toEqual({
      date: '2026-11-28',
      code: 0,
      maxCelsius: 10.8,
      minCelsius: 4.9,
      rainChance: 94,
    });
  });
});
