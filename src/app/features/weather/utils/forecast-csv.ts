import { Unit } from '@shared/utils/temperature';

// What the CSV needs from each day on the card.
export interface CsvDay {
  date: string;
  look: { label: string };
  max: number;
  min: number;
  rainChance: number;
}

// One row per day, in the unit on screen. The licence asks for the credit wherever the data goes.
export function createForecastCsv(days: CsvDay[], unit: Unit): string {
  const header = ['Date', 'Weather', `High (°${unit})`, `Low (°${unit})`, 'Rain chance (%)'];
  const rows = days.map((day) => [day.date, day.look.label, day.max, day.min, day.rainChance]);
  const lines = [header, ...rows].map((row) => row.join(','));
  return [...lines, 'Weather data by Open-Meteo.com (CC BY 4.0)'].join('\n');
}
