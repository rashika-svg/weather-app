import { Component, inject } from '@angular/core';
import { MatIconButton } from '@angular/material/button';
import { MatIcon } from '@angular/material/icon';
import { Theme, THEME_COLORS } from '../../core/theme/theme';

// A palette button that opens the colour themes. It stays open, so you can try a few.
@Component({
  selector: 'app-color-picker',
  imports: [MatIconButton, MatIcon],
  templateUrl: './color-picker.html',
  styleUrl: './color-picker.scss',
})
export class ColorPicker {
  protected readonly theme = inject(Theme);
  protected readonly colors = THEME_COLORS;
}
