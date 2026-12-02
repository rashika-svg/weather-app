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
  hours: ForecastHour[];
}

// One reading every 3 hours. `time` is the local time, like "15:00".
export interface ForecastHour {
  time: string;
  celsius: number;
}

// One point on the hourly chart: a label like "3pm", and the temperature in the unit you picked.
export interface HourReading {
  time: string;
  temperature: number;
}
