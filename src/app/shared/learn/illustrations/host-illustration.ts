import { Component } from '@angular/core';
import { MatIcon } from '@angular/material/icon';

@Component({
  selector: 'app-host-illustration',
  imports: [MatIcon],
  template: `
    <figure class="diagram">
      <div class="diagram-box is-dashed is-wide">
        <code class="diagram-chip is-highlight"
          ><span
            >:host = <span class="diagram-word">{{ hostTag }}</span></span
          ></code
        >
        <div class="diagram-box is-wide">
          <code class="diagram-code">.weather-card</code>
          <div class="diagram-box">
            <code class="diagram-code">.city-name</code>
            <span class="diagram-value">London</span>
          </div>
        </div>
      </div>
      <p class="diagram-caption">
        <mat-icon>lock</mat-icon>Styles inside stay inside. They never leak to the rest of the page.
      </p>
    </figure>
  `,
})
export class HostIllustration {
  protected readonly hostTag = '<app-weather-card>';
}
