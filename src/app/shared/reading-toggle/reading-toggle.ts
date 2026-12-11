import { Component, inject } from '@angular/core';
import { MatIconButton } from '@angular/material/button';
import { MatIcon } from '@angular/material/icon';
import { Theme } from '../../core/theme/theme';

// Reading mode: the whole app turns into warm paper, which is easier on the eyes for a long lesson.
@Component({
  selector: 'app-reading-toggle',
  imports: [MatIconButton, MatIcon],
  templateUrl: './reading-toggle.html',
  styleUrl: './reading-toggle.scss',
})
export class ReadingToggle {
  protected readonly theme = inject(Theme);
}
