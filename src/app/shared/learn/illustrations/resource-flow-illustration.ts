import { Component } from '@angular/core';
import { MatIcon } from '@angular/material/icon';

@Component({
  selector: 'app-resource-flow-illustration',
  imports: [MatIcon],
  template: `
    <figure class="diagram">
      <div class="diagram-box is-signal">
        <mat-icon class="diagram-icon">location_on</mat-icon>
        <span class="diagram-label">signal · city()</span>
        <span class="diagram-value">London → Paris</span>
      </div>
      <span class="diagram-arrow-down" aria-hidden="true"></span>
      <div class="diagram-box">
        <span class="diagram-label">the URL function reads it</span>
        <code class="diagram-code">{{ urlCode }}</code>
      </div>
      <span class="diagram-arrow-down" aria-hidden="true"></span>
      <div class="diagram-box is-async">
        <mat-icon class="diagram-icon">sync</mat-icon>
        <span class="diagram-label">httpResource · forecast</span>
        <div class="diagram-row">
          <code class="diagram-chip is-async">status()</code>
          <code class="diagram-chip is-async">value()</code>
          <code class="diagram-chip is-async">error()</code>
        </div>
        <span class="diagram-note">old request cancelled, new one sent</span>
      </div>
      <span class="diagram-arrow-down" aria-hidden="true"></span>
      <div class="diagram-box is-template">
        <mat-icon class="diagram-icon">desktop_windows</mat-icon>
        <code class="diagram-code">{{ templateCode }}</code>
        <span class="diagram-note">the screen shows whatever state it is in</span>
      </div>
    </figure>
  `,
})
export class ResourceFlowIllustration {
  protected readonly urlCode = '() => getForecastUrl(this.city())';
  protected readonly templateCode = '@if (forecast.hasValue()) { … }';
}
