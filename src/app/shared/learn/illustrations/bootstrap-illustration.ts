import { Component } from '@angular/core';
import { MatIcon } from '@angular/material/icon';

@Component({
  selector: 'app-bootstrap-illustration',
  imports: [MatIcon],
  template: `
    <figure class="diagram">
      <div class="diagram-flow is-long">
        <div class="diagram-box is-highlight">
          <mat-icon class="diagram-icon">power</mat-icon>
          <span class="diagram-label">1 · main.ts</span>
          <code class="diagram-code">bootstrapApplication(<br />App, appConfig)</code>
          <span class="diagram-note">turns the app ON</span>
        </div>
        <span class="diagram-arrow" aria-hidden="true"></span>
        <div class="diagram-box is-dashed">
          <mat-icon class="diagram-icon">inbox</mat-icon>
          <span class="diagram-label">2 · index.html</span>
          <code class="diagram-code diagram-word">{{ openTag }}<br />{{ closeTag }}</code>
          <span class="diagram-note">finds the empty box</span>
        </div>
        <span class="diagram-arrow" aria-hidden="true"></span>
        <div class="diagram-box is-good">
          <mat-icon class="diagram-icon">desktop_windows</mat-icon>
          <span class="diagram-label">3 · screen</span>
          <span class="diagram-note">draws App inside it</span>
        </div>
      </div>
    </figure>
  `,
})
export class BootstrapIllustration {
  protected readonly openTag = '<app-root>';
  protected readonly closeTag = '</app-root>';
}
