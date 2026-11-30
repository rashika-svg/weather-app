import { Component } from '@angular/core';
import { MatIcon } from '@angular/material/icon';

@Component({
  selector: 'app-signal-flow-illustration',
  imports: [MatIcon],
  template: `
    <figure class="diagram">
      <div class="diagram-box">
        <mat-icon class="diagram-icon">touch_app</mat-icon>
        <span class="diagram-note">You click</span>
        <span class="diagram-chip">Show °F</span>
      </div>
      <span class="diagram-arrow-down" aria-hidden="true"></span>
      <div class="diagram-box is-signal">
        <mat-icon class="diagram-icon">inventory_2</mat-icon>
        <span class="diagram-label">signal · unit()</span>
        <span class="diagram-value">'C' → 'F'</span>
        <code class="diagram-code">unit.update(...)</code>
      </div>
      <span class="diagram-arrow-down" aria-hidden="true"></span>
      <div class="diagram-row">
        <div class="diagram-box is-computed">
          <mat-icon class="diagram-icon">calculate</mat-icon>
          <span class="diagram-label">computed · temperature()</span>
          <span class="diagram-value">14 → 57</span>
        </div>
        <div class="diagram-box is-computed">
          <mat-icon class="diagram-icon">calculate</mat-icon>
          <span class="diagram-label">computed · otherUnit()</span>
          <span class="diagram-value">'F' → 'C'</span>
        </div>
      </div>
      <span class="diagram-arrow-down" aria-hidden="true"></span>
      <div class="diagram-box is-template">
        <mat-icon class="diagram-icon">desktop_windows</mat-icon>
        <span class="diagram-note">Angular updates ONLY the spots on screen that read them</span>
      </div>
    </figure>
  `,
})
export class SignalFlowIllustration {}
