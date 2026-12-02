import { Component } from '@angular/core';
import { MatIcon } from '@angular/material/icon';
import { RouterLink, RouterOutlet } from '@angular/router';
import { AUTHOR } from './core/credits/credits';
import { ColorPicker } from './shared/color-picker/color-picker';
import { ThemeToggle } from './shared/theme-toggle/theme-toggle';

@Component({
  selector: 'app-root',
  imports: [ColorPicker, MatIcon, RouterLink, RouterOutlet, ThemeToggle],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {
  protected readonly author = AUTHOR;
  protected readonly footerLinks = [
    { name: 'Source code', url: 'https://github.com/rashika-svg/weather-app' },
    { name: 'Report a problem', url: 'https://github.com/rashika-svg/weather-app/issues' },
    { name: 'Angular docs', url: 'https://angular.dev' },
  ];
}
