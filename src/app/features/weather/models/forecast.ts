// The app's own shape, so templates never touch Open-Meteo's raw arrays.
export interface Forecast {
  current: { celsius: number; code: number; isDay: boolean };
  days: ForecastDay[];
}

export interface ForecastDay {
  date: string;
  code: number;
  maxCelsius: number;
  minCelsius: number;
  rainChance: number;
}
