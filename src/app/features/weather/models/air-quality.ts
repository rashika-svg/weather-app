// The US EPA bands, from "Good" (0 to 50) up to "Hazardous" (301 and above).
export type AirLevel =
  'good' | 'moderate' | 'sensitive' | 'unhealthy' | 'very-unhealthy' | 'hazardous';

export interface AirQuality {
  aqi: number;
  label: string;
  level: AirLevel;
}
