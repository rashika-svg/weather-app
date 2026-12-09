import { Component } from '@angular/core';
import { MatIcon } from '@angular/material/icon';

// The place form, from the card's signal down to the input.
@Component({
  selector: 'app-form-tree-illustration',
  imports: [MatIcon],
  template: `
    <figure class="diagram">
      <div class="diagram-box is-signal">
        <mat-icon class="diagram-icon">inventory_2</mat-icon>
        <code class="diagram-code">newPlace</code>
        <span class="diagram-value">{{ data }}</span>
        <span class="diagram-note">The card owns the data</span>
      </div>
      <code class="diagram-chip">form(newPlace, rules)</code>
      <span class="diagram-arrow-down" aria-hidden="true"></span>
      <div class="diagram-box is-wide is-computed">
        <mat-icon class="diagram-icon">account_tree</mat-icon>
        <code class="diagram-code">placeForm.nickname()</code>
        <div class="diagram-row">
          @for (state of states; track state) {
            <code class="diagram-chip is-computed">{{ state }}</code>
          }
        </div>
        <span class="diagram-note">Every part of the state is a signal</span>
      </div>
      <code class="diagram-chip is-template">[formField]</code>
      <span class="diagram-arrow-down" aria-hidden="true"></span>
      <div class="diagram-box is-template">
        <mat-icon class="diagram-icon">edit</mat-icon>
        <span class="diagram-label">the input</span>
        <span class="diagram-note">Typing writes straight back into newPlace</span>
      </div>
    </figure>
  `,
})
export class FormTreeIllustration {
  protected readonly data = "{ nickname: 'Home' }";
  protected readonly states = ['value()', 'valid()', 'errors()', 'touched()'];
}
