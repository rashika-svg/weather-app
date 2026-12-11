import { Component, computed, inject } from '@angular/core';
import { MatButton } from '@angular/material/button';
import { MatIcon } from '@angular/material/icon';
import { isActive, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AUTHOR } from './core/credits/credits';
import { ColorPicker } from './shared/color-picker/color-picker';
import { ReadingToggle } from './shared/reading-toggle/reading-toggle';
import { TaskBarView } from './shared/learn/task-bar/task-bar-view';
import { ThemeToggle } from './shared/theme-toggle/theme-toggle';
import { WallpaperPicker } from './shared/wallpaper-picker/wallpaper-picker';

@Component({
  selector: 'app-root',
  imports: [
    ColorPicker,
    MatButton,
    MatIcon,
    ReadingToggle,
    RouterLink,
    RouterLinkActive,
    RouterOutlet,
    TaskBarView,
    ThemeToggle,
    WallpaperPicker,
  ],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {
  protected readonly author = AUTHOR;
  private readonly router = inject(Router);
  // New in v21.1: a signal that's true while the link is on this page. The city in the link doesn't count.
  private readonly onIntroLink = isActive('/', this.router, {
    paths: 'exact',
    queryParams: 'ignored',
  });
  // Until the first page has loaded, isActive() counts every link as '/', so wait for it.
  protected readonly onIntro = computed(
    () => this.router.lastSuccessfulNavigation() !== null && this.onIntroLink(),
  );
  protected readonly footerLinks = [
    { name: 'Source code', url: 'https://github.com/rashika-svg/weather-app' },
    { name: 'Report a problem', url: 'https://github.com/rashika-svg/weather-app/issues' },
    { name: 'Angular docs', url: 'https://angular.dev' },
  ];
}
