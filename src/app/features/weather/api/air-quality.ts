import { City } from '../models/city';

// Open-Meteo's air quality API. `us_aqi` is null where there is no reading.
interface AirQualityResponse {
  current: { us_aqi: number | null };
}

export function getAirQualityUrl(city: City): string {
  const params = new URLSearchParams({
    latitude: String(city.latitude),
    longitude: String(city.longitude),
    current: 'us_aqi',
    timezone: 'auto',
  });
  return `https://air-quality-api.open-meteo.com/v1/air-quality?${params}`;
}

// Used as httpResource's `parse` option: keeps only the one number the app shows.
export function parseUsAqi(raw: unknown): number | undefined {
  return (raw as AirQualityResponse).current.us_aqi ?? undefined;
}
