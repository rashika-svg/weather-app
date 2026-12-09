import { Component } from '@angular/core';
import { MatIcon } from '@angular/material/icon';

// This app's real files, measured with ng build on 4 December 2026.
@Component({
  selector: 'app-bundle-sizes-illustration',
  imports: [MatIcon],
  template: `
    <figure class="diagram">
      <div class="diagram-box is-wide is-highlight">
        <span class="diagram-label">the first download</span>
        <span class="diagram-value">690 kB</span>
        <span class="diagram-note">about 151 kB compressed, and the budget warns at 750 kB</span>
      </div>
      <span class="diagram-arrow-down" aria-hidden="true"></span>
      <div class="diagram-box is-wide is-dashed">
        <span class="diagram-caption"
          ><mat-icon>cloud_download</mat-icon>only when you need them</span
        >
        <div class="diagram-stream">
          @for (file of lazyFiles; track file.name) {
            <span class="diagram-chip">{{ file.name }} · {{ file.size }}</span>
          }
        </div>
      </div>
    </figure>
  `,
})
export class BundleSizesIllustration {
  protected readonly lazyFiles = [
    { name: 'place form', size: '62 kB' },
    { name: 'interview questions', size: '35 kB' },
    { name: 'intro', size: '21 kB' },
    { name: 'each lesson', size: '9 to 18 kB' },
    { name: 'What just happened', size: '12 kB' },
    { name: 'hourly chart', size: '4 kB' },
    { name: 'not-found page', size: '2 kB' },
    { name: 'CSV exporter', size: '0.7 kB' },
  ];
}
