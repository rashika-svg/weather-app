import { Component, computed, input } from '@angular/core';
import { splitText } from '@shared/utils/text';

@Component({
  selector: 'app-rich-text',
  template: `
    @for (part of parts(); track $index) {
      @switch (part.kind) {
        @case ('code') {
          <code class="inline-code">{{ part.text }}</code>
        }
        @case ('highlight') {
          <mark class="highlight">{{ part.text }}</mark>
        }
        @default {
          <span>{{ part.text }}</span>
        }
      }
    }
  `,
  styleUrl: './rich-text.scss',
})
export class RichText {
  readonly text = input.required<string>();

  protected readonly parts = computed(() => splitText(this.text()));
}
