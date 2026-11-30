import { Component } from '@angular/core';
import { MatIcon } from '@angular/material/icon';

@Component({
  selector: 'app-lazy-cached-illustration',
  imports: [MatIcon],
  template: `
    <figure class="diagram">
      <ol class="diagram-steps">
        <li class="diagram-step">
          <mat-icon>menu_book</mat-icon>
          <span>read <code class="diagram-code">temperature()</code>: calculates</span>
          <span class="diagram-chip is-computed">14<mat-icon>save</mat-icon></span>
        </li>
        <li class="diagram-step">
          <mat-icon>menu_book</mat-icon>
          <span>read again: uses the saved answer</span>
          <span class="diagram-chip">14</span>
        </li>
        <li class="diagram-step">
          <mat-icon>menu_book</mat-icon>
          <span>read again: uses the saved answer</span>
          <span class="diagram-chip">14</span>
        </li>
        <li class="diagram-step is-reset">
          <mat-icon>edit</mat-icon>
          <span><code class="diagram-code">unit.update(...)</code>: saved answer thrown away</span>
          <mat-icon>delete</mat-icon>
        </li>
        <li class="diagram-step">
          <mat-icon>menu_book</mat-icon>
          <span>read: calculates again</span>
          <span class="diagram-chip is-computed">57<mat-icon>save</mat-icon></span>
        </li>
      </ol>
      <p class="diagram-caption">4 reads, only 2 calculations.</p>
    </figure>
  `,
})
export class LazyCachedIllustration {}
