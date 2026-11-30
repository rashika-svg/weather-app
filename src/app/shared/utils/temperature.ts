export type Unit = 'C' | 'F';

export function convertToFahrenheit(celsius: number): number {
  return Math.round((celsius * 9) / 5 + 32);
}

// Whole degrees in the unit the user picked.
export function convertTemperature(celsius: number, unit: Unit): number {
  return unit === 'C' ? Math.round(celsius) : convertToFahrenheit(celsius);
}
