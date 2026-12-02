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

  // Every 3 hours is enough for a small chart, and it keeps the answer small.
  it('asks for the temperature every 3 hours, for the hourly chart', () => {
    const url = new URL(getForecastUrl(DEFAULT_CITY));
    expect(url.searchParams.get('hourly')).toBe('temperature_2m');
    expect(url.searchParams.get('temporal_resolution')).toBe('hourly_3');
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
    hourly: {
      time: ['2026-11-27T00:00', '2026-11-27T12:00', '2026-11-28T00:00', '2026-11-28T12:00'],
      temperature_2m: [2.1, 4.4, 5.2, 10.3],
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
      hours: [
        { time: '00:00', celsius: 5.2 },
        { time: '12:00', celsius: 10.3 },
      ],
    });
  });

  it('gives each day only its own hours', () => {
    expect(parseForecast(raw).days[0].hours.map((hour) => hour.time)).toEqual(['00:00', '12:00']);
  });
});
