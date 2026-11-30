import { Component, computed, inject } from '@angular/core';
import { MatIconButton } from '@angular/material/button';
import { MatIcon } from '@angular/material/icon';
import { Theme } from '../../core/theme/theme';

// One button: the moon takes you to dark mode, the sun brings you back.
@Component({
  selector: 'app-theme-toggle',
  imports: [MatIconButton, MatIcon],
  templateUrl: './theme-toggle.html',
})
export class ThemeToggle {
  protected readonly theme = inject(Theme);
  protected readonly dark = computed(() => this.theme.mode() === 'dark');
  protected readonly label = computed(() =>
    this.dark() ? 'Switch to light mode' : 'Switch to dark mode',
  );
}
