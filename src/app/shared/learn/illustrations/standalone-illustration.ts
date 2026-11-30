import { Component } from '@angular/core';
import { MatIcon } from '@angular/material/icon';

@Component({
  selector: 'app-standalone-illustration',
  imports: [MatIcon],
  template: `
    <figure class="diagram">
      <div class="diagram-columns">
        <div class="diagram-side">
          <p class="diagram-side-title is-bad"><mat-icon>cancel</mat-icon>Old: NgModule</p>
          <div class="diagram-box is-dashed is-wide">
            <code class="diagram-code">AppModule</code>
            <span class="diagram-label">declarations</span>
            <div class="diagram-row">
              <code class="diagram-chip">App</code>
              <code class="diagram-chip">WeatherCard</code>
            </div>
          </div>
          <p class="diagram-note">One big module registers everyone.</p>
        </div>
        <div class="diagram-side">
          <p class="diagram-side-title is-good"><mat-icon>check_circle</mat-icon>New: standalone</p>
          <div class="diagram-box is-wide">
            <code class="diagram-code">App</code>
            <span class="diagram-chip is-highlight"
              ><mat-icon>backpack</mat-icon>imports: [WeatherCard]</span
            >
          </div>
          <div class="diagram-box is-wide">
            <code class="diagram-code">WeatherCard</code>
            <span class="diagram-chip is-highlight"><mat-icon>backpack</mat-icon>imports: [ ]</span>
          </div>
          <p class="diagram-note">Each component packs its own bag.</p>
        </div>
      </div>
    </figure>
  `,
})
export class StandaloneIllustration {}
