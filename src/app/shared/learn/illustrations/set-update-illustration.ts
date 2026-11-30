import { Component } from '@angular/core';
import { MatIcon } from '@angular/material/icon';

@Component({
  selector: 'app-set-update-illustration',
  imports: [MatIcon],
  template: `
    <figure class="diagram">
      <div class="diagram-columns">
        <div class="diagram-side">
          <code class="diagram-chip is-signal">{{ setCode }}</code>
          <div class="diagram-row">
            <span class="diagram-value">'C'</span>
            <span class="diagram-arrow" aria-hidden="true"></span>
            <span class="diagram-value">'F'</span>
          </div>
          <div class="diagram-row">
            <span class="diagram-value">'F'</span>
            <span class="diagram-arrow" aria-hidden="true"></span>
            <span class="diagram-value">'F'</span>
          </div>
          <p class="diagram-note">
            <mat-icon>swap_horiz</mat-icon> Replace: always 'F', whatever it was before.
          </p>
        </div>
        <div class="diagram-side">
          <code class="diagram-chip is-signal">{{ updateCode }}</code>
          <div class="diagram-row">
            <span class="diagram-value">'C'</span>
            <span class="diagram-arrow" aria-hidden="true"></span>
            <span class="diagram-value">'F'</span>
          </div>
          <div class="diagram-row">
            <span class="diagram-value">'F'</span>
            <span class="diagram-arrow" aria-hidden="true"></span>
            <span class="diagram-value">'C'</span>
          </div>
          <p class="diagram-note">
            <mat-icon>calculate</mat-icon> Calculate: the new value depends on the old one.
          </p>
        </div>
      </div>
    </figure>
  `,
})
export class SetUpdateIllustration {
  protected readonly setCode = "unit.set('F')";
  protected readonly updateCode = "unit.update(u => u === 'C' ? 'F' : 'C')";
}
