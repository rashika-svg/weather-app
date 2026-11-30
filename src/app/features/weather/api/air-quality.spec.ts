import { DEFAULT_CITY } from '../constants/default-city';
import { getAirQualityUrl, parseUsAqi } from './air-quality';

describe('getAirQualityUrl', () => {
  it('asks Open-Meteo for the current US AQI of the city', () => {
    const url = new URL(getAirQualityUrl(DEFAULT_CITY));
    expect(url.origin + url.pathname).toBe('https://air-quality-api.open-meteo.com/v1/air-quality');
    expect(url.searchParams.get('latitude')).toBe(String(DEFAULT_CITY.latitude));
    expect(url.searchParams.get('longitude')).toBe(String(DEFAULT_CITY.longitude));
    expect(url.searchParams.get('current')).toBe('us_aqi');
  });
});

describe('parseUsAqi', () => {
  it('picks the current US AQI', () => {
    expect(parseUsAqi({ current: { us_aqi: 67 } })).toBe(67);
  });

  it('returns undefined when there is no reading for that place', () => {
    expect(parseUsAqi({ current: { us_aqi: null } })).toBeUndefined();
  });
});
