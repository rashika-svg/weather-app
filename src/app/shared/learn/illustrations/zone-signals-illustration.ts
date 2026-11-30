import { Component } from '@angular/core';
import { MatIcon } from '@angular/material/icon';

@Component({
  selector: 'app-zone-signals-illustration',
  imports: [MatIcon],
  template: `
    <figure class="diagram">
      <div class="diagram-columns">
        <div class="diagram-side">
          <p class="diagram-side-title is-bad"><mat-icon>hourglass_top</mat-icon>Old: zone.js</p>
          <span class="diagram-note">any click, anywhere</span>
          <span class="diagram-arrow-down" aria-hidden="true"></span>
          <div class="diagram-grid">
            @for (cell of components; track $index) {
              <span class="diagram-cell is-busy"></span>
            }
          </div>
          <p class="diagram-note">checks EVERY component</p>
        </div>
        <div class="diagram-side">
          <p class="diagram-side-title is-good"><mat-icon>bolt</mat-icon>New: signals</p>
          <code class="diagram-chip is-signal">unit.update(...)</code>
          <span class="diagram-arrow-down" aria-hidden="true"></span>
          <div class="diagram-grid">
            @for (cell of components; track $index) {
              <span class="diagram-cell" [class.is-lit]="$index === 5"></span>
            }
          </div>
          <p class="diagram-note">updates ONLY the one that reads unit</p>
        </div>
      </div>
    </figure>
  `,
})
export class ZoneSignalsIllustration {
  protected readonly components = Array.from({ length: 12 });
}
