import { createForecastCsv } from './forecast-csv';

const CSV_DAYS = [
  { date: '2026-12-04', look: { label: 'Rain' }, max: 13, min: 9, rainChance: 99 },
  { date: '2026-12-05', look: { label: 'Partly cloudy' }, max: 11, min: 7, rainChance: 20 },
];

describe('createForecastCsv', () => {
  it('writes a header, one row per day, and the credit the licence asks for', () => {
    expect(createForecastCsv(CSV_DAYS, 'C').split('\n')).toEqual([
      'Date,Weather,High (°C),Low (°C),Rain chance (%)',
      '2026-12-04,Rain,13,9,99',
      '2026-12-05,Partly cloudy,11,7,20',
      'Weather data by Open-Meteo.com (CC BY 4.0)',
    ]);
  });

  // The numbers are already converted, so the header says which unit they are in.
  it('names the unit on screen', () => {
    expect(createForecastCsv(CSV_DAYS, 'F')).toContain('High (°F),Low (°F)');
  });
});
