export type Sky = 'clear' | 'cloudy' | 'fog' | 'rain' | 'snow' | 'storm' | 'night' | 'unknown';

export interface WeatherLook {
  label: string;
  icon: string;
  sky: Sky;
}
