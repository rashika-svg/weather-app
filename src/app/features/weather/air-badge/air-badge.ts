import { Component, input } from '@angular/core';
import { AirQuality } from '../models/air-quality';

@Component({
  selector: 'app-air-badge',
  templateUrl: './air-badge.html',
  styleUrl: './air-badge.scss',
})
export class AirBadge {
  readonly quality = input.required<AirQuality>();
}
