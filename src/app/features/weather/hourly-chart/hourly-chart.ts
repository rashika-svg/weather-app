import { Component, computed, input } from '@angular/core';
import { AnimateChange } from '../../../shared/motion/animate-change';
import { HourReading } from '../models/forecast';
import { getLevels, getLinePoints } from '../utils/hourly-line';

// The picked day, every 3 hours. The weather card shows it with @defer, so its code downloads only when you ask.
@Component({
  selector: 'app-hourly-chart',
  imports: [AnimateChange],
  templateUrl: './hourly-chart.html',
  styleUrl: './hourly-chart.scss',
})
export class HourlyChart {
  readonly hours = input.required<HourReading[]>();

  protected readonly levels = computed(() =>
    getLevels(this.hours().map((hour) => hour.temperature)),
  );
  protected readonly linePoints = computed(() => getLinePoints(this.levels()));
}
