import { Component } from '@angular/core';
import { MatIcon } from '@angular/material/icon';

@Component({
  selector: 'app-signal-box-illustration',
  imports: [MatIcon],
  template: `
    <figure class="diagram">
      <div class="diagram-row">
        <div class="diagram-box is-signal">
          <mat-icon class="diagram-icon">inventory_2</mat-icon>
          <code class="diagram-code">unit = signal('C')</code>
          <span class="diagram-value">'C'</span>
        </div>
        <span class="diagram-bubble"><mat-icon>campaign</mat-icon>I changed!</span>
      </div>
      <span class="diagram-arrow-down" aria-hidden="true"></span>
      <div class="diagram-row">
        <code class="diagram-chip is-computed">temperature()</code>
        <code class="diagram-chip is-computed">otherUnit()</code>
        <code class="diagram-chip is-template">{{ templateRead }}</code>
      </div>
      <p class="diagram-caption">Everyone who reads the box gets told.</p>
    </figure>
  `,
})
export class SignalBoxIllustration {
  protected readonly templateRead = '{{ unit() }}';
}
