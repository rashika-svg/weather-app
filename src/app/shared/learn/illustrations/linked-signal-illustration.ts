import { Component } from '@angular/core';
import { MatIcon } from '@angular/material/icon';

@Component({
  selector: 'app-linked-signal-illustration',
  imports: [MatIcon],
  template: `
    <figure class="diagram">
      <div class="diagram-columns">
        <div class="diagram-side">
          <p class="diagram-side-title"><mat-icon>touch_app</mat-icon>You pick Sunday</p>
          <code class="diagram-chip is-signal">selectedDay.set(2)</code>
          <span class="diagram-arrow-down" aria-hidden="true"></span>
          <div class="diagram-box is-signal">
            <span class="diagram-label">selectedDay()</span>
            <span class="diagram-value">2</span>
          </div>
          <p class="diagram-note">Writable, like any signal.</p>
        </div>
        <div class="diagram-side">
          <p class="diagram-side-title"><mat-icon>location_on</mat-icon>The city changes</p>
          <code class="diagram-chip is-signal">city.set(paris)</code>
          <span class="diagram-arrow-down" aria-hidden="true"></span>
          <div class="diagram-box is-signal">
            <span class="diagram-label">selectedDay()</span>
            <span class="diagram-value">0</span>
          </div>
          <p class="diagram-note">Its source changed, so it resets to today.</p>
        </div>
      </div>
    </figure>
  `,
})
export class LinkedSignalIllustration {}
