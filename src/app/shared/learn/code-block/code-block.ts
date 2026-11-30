import { Component, computed, input } from '@angular/core';
import { MatIcon } from '@angular/material/icon';
import { highlightCode } from '@shared/utils/highlight';

@Component({
  selector: 'app-code-block',
  imports: [MatIcon],
  templateUrl: './code-block.html',
  styleUrl: './code-block.scss',
  host: {
    '[class.is-old]': "tone() === 'old'",
    '[class.is-new]': "tone() === 'new'",
  },
})
export class CodeBlock {
  readonly code = input.required<string>();
  readonly title = input<string>();
  readonly tone = input<'old' | 'new'>();

  protected readonly tokens = computed(() => highlightCode(this.code()));

  protected readonly icon = computed(() => {
    const tone = this.tone();
    return tone === 'old' ? 'cancel' : tone === 'new' ? 'check_circle' : 'description';
  });
}
