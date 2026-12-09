import { Component } from '@angular/core';
import { MatIcon } from '@angular/material/icon';

@Component({
  selector: 'app-link-state-illustration',
  imports: [MatIcon],
  template: `
    <figure class="diagram">
      <div class="diagram-box">
        <mat-icon class="diagram-icon">link</mat-icon>
        <span class="diagram-label">the link</span>
        <div class="diagram-stream">
          @for (part of linkParts; track part) {
            <code class="diagram-chip diagram-word">{{ part }}</code>
          }
        </div>
      </div>
      <span class="diagram-arrow-down" aria-hidden="true"></span>
      <div class="diagram-box">
        <span class="diagram-label">the router fills in the inputs</span>
        <div class="diagram-stream">
          @for (name of inputNames; track name) {
            <code class="diagram-chip is-highlight diagram-word">{{ name }}</code>
          }
        </div>
      </div>
      <span class="diagram-arrow-down" aria-hidden="true"></span>
      <div class="diagram-box is-computed">
        <mat-icon class="diagram-icon">calculate</mat-icon>
        <span class="diagram-label">computed · cityInLink()</span>
        <span class="diagram-value">Paris</span>
      </div>
      <span class="diagram-arrow-down" aria-hidden="true"></span>
      <div class="diagram-box is-signal">
        <mat-icon class="diagram-icon">location_on</mat-icon>
        <span class="diagram-label">linkedSignal · city()</span>
        <span class="diagram-value">Paris</span>
        <span class="diagram-note">a pick changes this and the link, so both always agree</span>
      </div>
    </figure>
  `,
})
export class LinkStateIllustration {
  protected readonly linkParts = [
    '/lesson/5',
    '?city=Paris',
    '&lat=48.85',
    '&lon=2.35',
    '&tab=code',
  ];
  protected readonly inputNames = ['step()', 'cityName()', 'lat()', 'lon()', 'tab()'];
}
