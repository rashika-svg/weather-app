import { Component } from '@angular/core';
import { MatIcon } from '@angular/material/icon';

@Component({
  selector: 'app-resource-states-illustration',
  imports: [MatIcon],
  template: `
    <figure class="diagram">
      @for (lane of lanes; track lane.trigger) {
        <div class="diagram-box is-wide">
          <span class="diagram-caption"
            ><mat-icon>{{ lane.icon }}</mat-icon
            >{{ lane.trigger }}</span
          >
          <div class="diagram-row">
            @for (status of lane.statuses; track $index) {
              @if ($index > 0) {
                <span class="diagram-arrow" aria-hidden="true"></span>
              }
              <code
                class="diagram-chip"
                [class.is-async]="status !== 'error'"
                [class.is-error]="status === 'error'"
              >
                {{ status }}
              </code>
            }
          </div>
          <span class="diagram-note">{{ lane.value }}</span>
        </div>
      }
    </figure>
  `,
})
export class ResourceStatesIllustration {
  protected readonly lanes = [
    {
      trigger: 'The city changes',
      icon: 'location_on',
      statuses: ['resolved', 'loading', 'resolved'],
      value: 'value() is undefined while loading',
    },
    {
      trigger: 'You call reload()',
      icon: 'refresh',
      statuses: ['resolved', 'reloading', 'resolved'],
      value: 'value() keeps the old data on screen',
    },
    {
      trigger: 'The request fails',
      icon: 'cloud_off',
      statuses: ['loading', 'error'],
      value: 'value() throws, so check hasValue() first',
    },
  ];
}
