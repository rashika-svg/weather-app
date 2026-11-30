import { AirLevel, AirQuality } from '../models/air-quality';

// Each band's upper limit, from the US EPA scale.
const BANDS: [max: number, level: AirLevel, label: string][] = [
  [50, 'good', 'Good'],
  [100, 'moderate', 'Moderate'],
  [150, 'sensitive', 'Unhealthy for sensitive groups'],
  [200, 'unhealthy', 'Unhealthy'],
  [300, 'very-unhealthy', 'Very unhealthy'],
  [Infinity, 'hazardous', 'Hazardous'],
];

export function describeAir(aqi: number): AirQuality {
  const [, level, label] = BANDS.find(([max]) => aqi <= max)!;
  return { aqi, level, label };
}
