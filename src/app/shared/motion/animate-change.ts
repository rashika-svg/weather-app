import { Directive, effect, ElementRef, inject, input } from '@angular/core';

// Replays a soft animation each time a value changes: <p [appAnimateChange]="temperature()">.
@Directive({ selector: '[appAnimateChange]' })
export class AnimateChange {
  readonly value = input.required<unknown>({ alias: 'appAnimateChange' });

  constructor() {
    const element: HTMLElement = inject(ElementRef).nativeElement;

    effect(() => {
      // Reading the value is what makes this run again when it changes.
      this.value();
      element.classList.remove('is-changing');
      // Asking for the size makes the browser notice the class is gone, so adding it restarts the animation.
      element.getBoundingClientRect();
      element.classList.add('is-changing');
    });
  }
}
