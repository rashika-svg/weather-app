import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HourReading } from '../models/forecast';
import { HourlyChart } from './hourly-chart';

describe('HourlyChart', () => {
  let fixture: ComponentFixture<HourlyChart>;
  let chart: HTMLElement;

  const hours: HourReading[] = [
    { time: '00:00', temperature: 4 },
    { time: '03:00', temperature: 8 },
    { time: '06:00', temperature: 6 },
    { time: '09:00', temperature: 12 },
  ];

  const getTexts = (selector: string) =>
    [...chart.querySelectorAll(selector)].map((element) => element.textContent?.trim());

  beforeEach(async () => {
    fixture = TestBed.createComponent(HourlyChart);
    fixture.componentRef.setInput('hours', hours);
    await fixture.whenStable();
    chart = fixture.nativeElement;
  });

  it('shows each time with its temperature', () => {
    expect(getTexts('.hour-time')).toEqual(['00:00', '03:00', '06:00', '09:00']);
    expect(getTexts('.hour-temperature')).toEqual(['4°', '8°', '6°', '12°']);
  });

  // Screen readers get a plain list. The line is only a picture of it.
  it('is a list, with the line hidden from screen readers', () => {
    expect(chart.querySelectorAll('ol li')).toHaveLength(4);
    expect(chart.querySelector('svg')?.getAttribute('aria-hidden')).toBe('true');
  });

  it('draws a line through the temperatures, warm at the top', () => {
    expect(chart.querySelector('polyline')?.getAttribute('points')).toBe(
      '12.5,100 37.5,50 62.5,75 87.5,0',
    );
  });

  it('lifts each temperature to its point on the line', () => {
    const levels = [...chart.querySelectorAll<HTMLElement>('.hourly-hour')].map((hour) =>
      hour.style.getPropertyValue('--level'),
    );
    expect(levels).toEqual(['0', '0.5', '0.25', '1']);
  });
});
