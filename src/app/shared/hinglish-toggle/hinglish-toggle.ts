import { Component, inject } from '@angular/core';
import { MatButton } from '@angular/material/button';
import { MatIcon } from '@angular/material/icon';
import { Hinglish } from '../../core/hinglish/hinglish';

// One switch for the whole app: it lives in the shared Hinglish service, so every copy stays in step.
@Component({
  selector: 'app-hinglish-toggle',
  imports: [MatButton, MatIcon],
  template: `
    <button
      matButton
      type="button"
      class="hinglish-button"
      title="Explain the technical parts in Hinglish"
      [attr.aria-pressed]="hinglish.shown()"
      (click)="hinglish.toggleHinglish()"
    >
      <mat-icon>{{ hinglish.shown() ? 'check' : 'translate' }}</mat-icon>
      <span class="hinglish-label">Hinglish</span>
    </button>
  `,
  styleUrl: './hinglish-toggle.scss',
})
export class HinglishToggle {
  protected readonly hinglish = inject(Hinglish);
}
