import { Component, ElementRef, inject, input, model, signal } from '@angular/core';

// How far one arrow-key press moves the divider, in percent.
const STEP = 5;

// The handle between two panes. `value` is the left pane's width, in percent of the parent.
@Component({
  selector: 'app-split-divider',
  template: '<span class="grip"></span>',
  styleUrl: './split-divider.scss',
  host: {
    role: 'separator',
    tabindex: '0',
    'aria-orientation': 'vertical',
    '[attr.aria-label]': 'label()',
    '[attr.aria-valuenow]': 'value()',
    '[attr.aria-valuemin]': 'min()',
    '[attr.aria-valuemax]': 'max()',
    '[class.is-dragging]': 'dragging()',
    '(keydown.arrowleft)': 'updateWidth(value() - step)',
    '(keydown.arrowright)': 'updateWidth(value() + step)',
    '(pointerdown)': 'startDrag($event)',
  },
})
export class SplitDivider {
  // model() is an input the child may also write. The parent reads it back with [(value)].
  readonly value = model(50);
  readonly min = input(20);
  readonly max = input(80);
  readonly label = input('Resize');

  protected readonly step = STEP;
  protected readonly dragging = signal(false);
  private readonly handle: HTMLElement = inject(ElementRef).nativeElement;

  protected updateWidth(percent: number) {
    const kept = Math.min(this.max(), Math.max(this.min(), percent));
    this.value.set(Math.round(kept));
  }

  protected startDrag(event: PointerEvent) {
    // Stops the browser from selecting text while you drag.
    event.preventDefault();
    const box = this.handle.parentElement!.getBoundingClientRect();
    // Capture keeps the moves coming even when the pointer runs ahead of the thin handle.
    this.handle.setPointerCapture(event.pointerId);
    this.dragging.set(true);

    const followPointer = (move: PointerEvent) =>
      this.updateWidth(((move.clientX - box.left) / box.width) * 100);
    const stopDrag = () => {
      this.dragging.set(false);
      this.handle.removeEventListener('pointermove', followPointer);
    };
    this.handle.addEventListener('pointermove', followPointer);
    this.handle.addEventListener('pointerup', stopDrag, { once: true });
  }
}
