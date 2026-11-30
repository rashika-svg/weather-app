import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SplitDivider } from './split-divider';

@Component({
  imports: [SplitDivider],
  template: `<div>
    <app-split-divider [(value)]="width" [min]="20" [max]="60" label="Resize the lesson" />
  </div>`,
})
class Host {
  readonly width = signal(40);
}

describe('SplitDivider', () => {
  let fixture: ComponentFixture<Host>;
  let host: Host;
  let divider: HTMLElement;

  async function pressKey(key: string) {
    divider.dispatchEvent(new KeyboardEvent('keydown', { key }));
    await fixture.whenStable();
  }

  // jsdom has PointerEvent in some versions only. A MouseEvent carries the same clientX.
  const createPointerEvent = (type: string, clientX = 0) =>
    new MouseEvent(type, { clientX, bubbles: true });

  beforeEach(async () => {
    fixture = TestBed.createComponent(Host);
    host = fixture.componentInstance;
    await fixture.whenStable();
    divider = fixture.nativeElement.querySelector('app-split-divider');
  });

  it('is a separator that screen readers can name and read', () => {
    expect(divider.getAttribute('role')).toBe('separator');
    expect(divider.getAttribute('aria-label')).toBe('Resize the lesson');
    expect(divider.getAttribute('aria-valuenow')).toBe('40');
    expect(divider.tabIndex).toBe(0);
  });

  it('moves with the arrow keys', async () => {
    await pressKey('ArrowRight');
    expect(host.width()).toBe(45);
    await pressKey('ArrowLeft');
    await pressKey('ArrowLeft');
    expect(host.width()).toBe(35);
  });

  it('stops at its limits', async () => {
    for (let i = 0; i < 10; i++) await pressKey('ArrowRight');
    expect(host.width()).toBe(60);
  });

  it('follows the pointer while you drag, and stops when you let go', async () => {
    // jsdom has no layout, so the parent pretends to be 1000 px wide.
    divider.parentElement!.getBoundingClientRect = () => ({ left: 0, width: 1000 }) as DOMRect;
    divider.setPointerCapture = () => undefined;

    divider.dispatchEvent(createPointerEvent('pointerdown', 400));
    divider.dispatchEvent(createPointerEvent('pointermove', 500));
    divider.dispatchEvent(createPointerEvent('pointerup'));
    divider.dispatchEvent(createPointerEvent('pointermove', 200));
    await fixture.whenStable();
    expect(host.width()).toBe(50);
  });
});
