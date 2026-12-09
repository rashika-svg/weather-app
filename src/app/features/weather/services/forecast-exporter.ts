import { DOCUMENT, inject, Service } from '@angular/core';
import { Unit } from '@shared/utils/temperature';
import { createForecastCsv, CsvDay } from '../utils/forecast-csv';

// Saves the forecast as a CSV file. The weather card loads it with injectAsync(), on the first download.
@Service()
export class ForecastExporter {
  private readonly document = inject(DOCUMENT);

  downloadForecast(cityName: string, days: CsvDay[], unit: Unit) {
    // The byte-order mark at the start tells Excel the file is UTF-8, so ° shows correctly.
    const file = new Blob(['﻿', createForecastCsv(days, unit)], { type: 'text/csv' });
    const link = this.document.createElement('a');
    link.href = URL.createObjectURL(file);
    link.download = `${cityName} forecast.csv`;
    link.click();
    // The browser has started the download by now, so the link can go.
    setTimeout(() => URL.revokeObjectURL(link.href));
  }
}
