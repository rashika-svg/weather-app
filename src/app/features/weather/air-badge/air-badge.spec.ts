import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AirBadge } from './air-badge';

describe('AirBadge', () => {
  let fixture: ComponentFixture<AirBadge>;
  let badge: HTMLElement;

  beforeEach(async () => {
    fixture = TestBed.createComponent(AirBadge);
    fixture.componentRef.setInput('quality', { aqi: 67, label: 'Moderate', level: 'moderate' });
    await fixture.whenStable();
    badge = fixture.nativeElement;
  });

  it('shows the index and the word for it', () => {
    expect(badge.textContent).toContain('AQI 67');
    expect(badge.textContent).toContain('Moderate');
  });

  it('colors the dot by level', () => {
    expect(badge.querySelector('.air-dot')?.getAttribute('data-level')).toBe('moderate');
  });

  it('explains the number on hover', () => {
    expect(badge.querySelector<HTMLElement>('.air')?.title).toContain('US Air Quality Index');
  });
});
