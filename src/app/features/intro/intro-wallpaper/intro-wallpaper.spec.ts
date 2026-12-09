import { ComponentFixture, TestBed } from '@angular/core/testing';
import { IntroWallpaper } from './intro-wallpaper';

describe('IntroWallpaper', () => {
  let fixture: ComponentFixture<IntroWallpaper>;
  let element: HTMLElement;

  beforeEach(async () => {
    fixture = TestBed.createComponent(IntroWallpaper);
    fixture.componentRef.setInput('look', 'glow');
    await fixture.whenStable();
    element = fixture.nativeElement;
  });

  it.each([
    ['glow', '.art-glow'],
    ['grid', '.art-grid'],
    ['motifs', '.art-motifs'],
    ['paper', '.art-paper'],
  ] as const)('draws only the %s', async (look, selector) => {
    fixture.componentRef.setInput('look', look);
    await fixture.whenStable();
    expect(element.querySelectorAll('.art').length).toBe(1);
    expect(element.querySelector(selector)).not.toBeNull();
  });

  it('lights the motifs up around the mouse, but not around a finger', async () => {
    const createPointerMove = (pointerType: string, x: number, y: number) =>
      Object.assign(new MouseEvent('pointermove', { clientX: x, clientY: y }), { pointerType });
    fixture.componentRef.setInput('look', 'motifs');
    window.dispatchEvent(createPointerMove('mouse', 120, 80));
    await fixture.whenStable();
    expect(element.querySelector('.motifs-layer.is-lit')).not.toBeNull();
    expect(element.style.getPropertyValue('--cursor-x')).toBe('120px');
    expect(element.style.getPropertyValue('--cursor-y')).toBe('80px');

    window.dispatchEvent(createPointerMove('touch', 300, 300));
    await fixture.whenStable();
    expect(element.style.getPropertyValue('--cursor-x')).toBe('120px');
  });

  it('hides the art from screen readers', () => {
    expect(element.getAttribute('aria-hidden')).toBe('true');
  });
});
