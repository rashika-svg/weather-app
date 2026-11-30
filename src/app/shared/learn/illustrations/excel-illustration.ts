import { Component } from '@angular/core';
import { MatIcon } from '@angular/material/icon';

@Component({
  selector: 'app-excel-illustration',
  imports: [MatIcon],
  template: `
    <figure class="diagram">
      <div class="diagram-sheet">
        <span class="diagram-sheet-head"></span>
        <span class="diagram-sheet-head">A</span>
        <span class="diagram-sheet-head">B</span>
        <span class="diagram-sheet-row">1</span>
        <div class="diagram-sheet-cell is-signal">
          <span class="diagram-value">14</span>
          <span class="diagram-note"><mat-icon>edit</mat-icon> you type it</span>
          <code class="diagram-chip is-signal">signal()</code>
        </div>
        <div class="diagram-sheet-cell is-computed">
          <span class="diagram-value">57</span>
          <span class="diagram-note"><mat-icon>calculate</mat-icon> =A1 × 9/5 + 32</span>
          <code class="diagram-chip is-computed">computed()<mat-icon>lock</mat-icon></code>
        </div>
      </div>
      <p class="diagram-caption">Change A1 and B1 updates by itself. You can't type into B1.</p>
    </figure>
  `,
})
export class ExcelIllustration {}
