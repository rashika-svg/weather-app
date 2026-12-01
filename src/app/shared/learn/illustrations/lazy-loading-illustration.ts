import { Component } from '@angular/core';
import { MatIcon } from '@angular/material/icon';

@Component({
  selector: 'app-lazy-loading-illustration',
  imports: [MatIcon],
  template: `
    <figure class="diagram">
      <div class="diagram-columns">
        <div class="diagram-side">
          <p class="diagram-side-title is-bad"><mat-icon>inventory_2</mat-icon>All at once</p>
          <div class="diagram-box is-wide">
            <code class="diagram-code diagram-word">main.js</code>
            <div class="diagram-stream">
              <span class="diagram-chip">the app</span>
              @for (lesson of lessons; track lesson) {
                <span class="diagram-chip diagram-word">{{ lesson }}</span>
              }
            </div>
          </div>
          <p class="diagram-note">Everyone downloads every lesson.</p>
        </div>
        <div class="diagram-side">
          <p class="diagram-side-title is-good"><mat-icon>cloud_download</mat-icon>Lazy</p>
          <div class="diagram-box is-wide">
            <code class="diagram-code diagram-word">main.js</code>
            <span class="diagram-chip">the app</span>
          </div>
          <span class="diagram-note">you open lesson 2</span>
          <span class="diagram-arrow-down" aria-hidden="true"></span>
          <div class="diagram-box is-wide is-good">
            <span class="diagram-chip is-highlight diagram-word">lesson 2</span>
            <span class="diagram-note">downloads now</span>
          </div>
          <div class="diagram-box is-wide is-dashed">
            <div class="diagram-stream">
              <span class="diagram-chip diagram-word">lesson 1</span>
              <span class="diagram-chip diagram-word">lesson 3</span>
            </div>
            <span class="diagram-note">wait until you open them</span>
          </div>
        </div>
      </div>
    </figure>
  `,
})
export class LazyLoadingIllustration {
  protected readonly lessons = ['lesson 1', 'lesson 2', 'lesson 3'];
}
