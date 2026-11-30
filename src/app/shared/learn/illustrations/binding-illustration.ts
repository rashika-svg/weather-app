import { Component } from '@angular/core';
import { MatIcon } from '@angular/material/icon';

@Component({
  selector: 'app-binding-illustration',
  imports: [MatIcon],
  template: `
    <figure class="diagram">
      <div class="diagram-box is-wide">
        <span class="diagram-label">{{ interpolationLabel }}</span>
        <div class="diagram-flow">
          <code class="diagram-chip diagram-word is-template">{{ interpolationCode }}</code>
          <span class="diagram-arrow" aria-hidden="true"></span>
          <span class="diagram-value">London</span>
        </div>
        <span class="diagram-note">puts TEXT on the screen</span>
      </div>
      <div class="diagram-box is-wide">
        <span class="diagram-label">{{ propertyLabel }}</span>
        <div class="diagram-flow">
          <code class="diagram-chip is-template">{{ propertyCode }}</code>
          <span class="diagram-arrow" aria-hidden="true"></span>
          <code class="diagram-chip is-highlight">card.title = 'Cloudy'</code>
        </div>
        <span class="diagram-note"
          >sets a PROPERTY: you see it as a <mat-icon>chat_bubble</mat-icon> tooltip</span
        >
      </div>
    </figure>
  `,
})
export class BindingIllustration {
  protected readonly interpolationLabel = 'Interpolation {{ }}';
  protected readonly interpolationCode = '<h2>{{ city() }}</h2>';
  protected readonly propertyLabel = 'Property binding [ ]';
  protected readonly propertyCode = '<mat-card [title]="condition()">';
}
