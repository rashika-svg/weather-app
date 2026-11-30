import { City } from '../models/city';
import { Forecast } from '../models/forecast';

// Open-Meteo's raw JSON. Only this file knows about it.
interface OpenMeteoResponse {
  current: { temperature_2m: number; weather_code: number; is_day: number };
  daily: {
    time: string[];
    weather_code: number[];
    temperature_2m_max: number[];
    temperature_2m_min: number[];
    precipitation_probability_max: number[];
  };
}

export function getForecastUrl(city: City): string {
  const params = new URLSearchParams({
    latitude: String(city.latitude),
    longitude: String(city.longitude),
    current: 'temperature_2m,weather_code,is_day',
    daily: 'weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max',
    timezone: 'auto',
    forecast_days: '5',
  });
  return `https://api.open-meteo.com/v1/forecast?${params}`;
}

// Used as httpResource's `parse` option: runs on the raw JSON before it reaches the signal.
export function parseForecast(raw: unknown): Forecast {
  const { current, daily } = raw as OpenMeteoResponse;
  return {
    current: {
      celsius: current.temperature_2m,
      code: current.weather_code,
      isDay: current.is_day === 1,
    },
    days: daily.time.map((date, index) => ({
      date,
      code: daily.weather_code[index],
      maxCelsius: daily.temperature_2m_max[index],
      minCelsius: daily.temperature_2m_min[index],
      rainChance: daily.precipitation_probability_max[index],
    })),
  };
}
