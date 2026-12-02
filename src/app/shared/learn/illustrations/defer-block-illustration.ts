import { Component } from '@angular/core';
import { MatIcon } from '@angular/material/icon';

// The life of the hourly chart's @defer block, from the button to the chart.
@Component({
  selector: 'app-defer-block-illustration',
  imports: [MatIcon],
  template: `
    <figure class="diagram">
      <p class="diagram-caption"><mat-icon>schedule</mat-icon>The hourly chart, step by step</p>
      <ol class="diagram-steps">
        @for (stage of stages; track stage.block) {
          <li class="diagram-step" [class.is-reset]="stage.failed">
            <mat-icon>{{ stage.icon }}</mat-icon>
            <span>{{ stage.text }}</span>
            <code class="diagram-chip" [class.is-template]="!stage.failed">{{ stage.block }}</code>
          </li>
        }
      </ol>
      <p class="diagram-caption">Only the button is in the first download.</p>
    </figure>
  `,
})
export class DeferBlockIllustration {
  protected readonly stages = [
    { icon: 'touch_app', text: 'Everyone gets the button', block: '@placeholder' },
    {
      icon: 'cloud_download',
      text: 'The page goes quiet, so the chart downloads',
      block: 'prefetch',
    },
    { icon: 'check', text: 'You click, and hourlyOpen() is true', block: 'when' },
    {
      icon: 'hourglass_top',
      text: 'Still on its way after 100 ms? A note says so',
      block: '@loading',
    },
    { icon: 'check_circle', text: 'The chart shows, and it stays', block: '@defer' },
    { icon: 'cloud_off', text: 'The file never arrived', block: '@error', failed: true },
  ];
}
