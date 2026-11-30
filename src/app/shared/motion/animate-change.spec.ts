import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { vi } from 'vitest';
import { AnimateChange } from './animate-change';

@Component({
  imports: [AnimateChange],
  template: `<p class="degrees" [appAnimateChange]="degrees()">{{ degrees() }}{{ unit() }}</p>`,
})
class Host {
  readonly degrees = signal(14);
  readonly unit = signal('C');
}

describe('AnimateChange', () => {
  let fixture: ComponentFixture<Host>;
  let host: Host;
  let text: HTMLElement;

  beforeEach(async () => {
    fixture = TestBed.createComponent(Host);
    host = fixture.componentInstance;
    await fixture.whenStable();
    text = fixture.nativeElement.querySelector('.degrees');
  });

  it('plays when the element first shows up', () => {
    expect(text.classList).toContain('is-changing');
    expect(text.classList).toContain('degrees');
  });

  it('starts over when the value changes', async () => {
    const remove = vi.spyOn(text.classList, 'remove');
    host.degrees.set(57);
    await fixture.whenStable();
    expect(remove).toHaveBeenCalledWith('is-changing');
    expect(text.classList).toContain('is-changing');
  });

  it('stays still when something else changes', async () => {
    const remove = vi.spyOn(text.classList, 'remove');
    host.unit.set('F');
    await fixture.whenStable();
    expect(text.textContent).toBe('14F');
    expect(remove).not.toHaveBeenCalled();
  });
});
