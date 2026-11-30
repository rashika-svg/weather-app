import { Component } from '@angular/core';
import { MatIcon } from '@angular/material/icon';

@Component({
  selector: 'app-signal-observable-illustration',
  imports: [MatIcon],
  template: `
    <figure class="diagram">
      <div class="diagram-columns">
        <div class="diagram-side">
          <p class="diagram-side-title"><mat-icon>inventory_2</mat-icon>Signal</p>
          <div class="diagram-box is-signal">
            <span class="diagram-value">14</span>
          </div>
          <p class="diagram-note">has a value RIGHT NOW</p>
          <code class="diagram-chip">temperature()</code>
        </div>
        <div class="diagram-side">
          <p class="diagram-side-title"><mat-icon>stream</mat-icon>Observable</p>
          <div class="diagram-stream">
            <span class="diagram-dot">12</span>
            <span class="diagram-arrow-right" aria-hidden="true"></span>
            <span class="diagram-dot">13</span>
            <span class="diagram-arrow-right" aria-hidden="true"></span>
            <span class="diagram-dot">14</span>
            <span class="diagram-arrow-right" aria-hidden="true"></span>
            <span class="diagram-note">…</span>
          </div>
          <p class="diagram-note"><mat-icon>timer</mat-icon> values arrive over time</p>
          <code class="diagram-chip">subscribe(...)</code>
        </div>
      </div>
    </figure>
  `,
})
export class SignalObservableIllustration {}
