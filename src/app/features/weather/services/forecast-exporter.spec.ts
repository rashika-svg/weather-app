import { TestBed } from '@angular/core/testing';
import { vi } from 'vitest';
import { ForecastExporter } from './forecast-exporter';

const CSV_DAYS = [{ date: '2026-12-04', look: { label: 'Rain' }, max: 13, min: 9, rainChance: 99 }];

describe('ForecastExporter', () => {
  let saved: Blob[];
  let clicked: HTMLAnchorElement[];

  // jsdom can't make file links or download anything, so these stand in for the browser.
  beforeEach(() => {
    saved = [];
    clicked = [];
    URL.createObjectURL = (file: Blob) => {
      saved.push(file);
      return 'blob:forecast';
    };
    URL.revokeObjectURL = () => undefined;
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (
      this: HTMLAnchorElement,
    ) {
      clicked.push(this);
    });
  });

  afterEach(() => vi.restoreAllMocks());

  it('saves the forecast as a CSV file named after the city', async () => {
    TestBed.inject(ForecastExporter).downloadForecast('London', CSV_DAYS, 'C');
    expect(clicked.map((link) => link.download)).toEqual(['London forecast.csv']);
    expect(clicked[0].href).toBe('blob:forecast');
    expect(saved[0].type).toBe('text/csv');
    expect(await saved[0].text()).toContain('2026-12-04,Rain,13,9,99');
  });

  // Without it, Excel shows the ° sign as two odd letters.
  it('starts the file with a byte-order mark', async () => {
    TestBed.inject(ForecastExporter).downloadForecast('London', CSV_DAYS, 'C');
    const start = new Uint8Array(await saved[0].arrayBuffer()).slice(0, 3);
    expect([...start]).toEqual([0xef, 0xbb, 0xbf]);
  });
});
