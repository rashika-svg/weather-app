import { Component, inject } from '@angular/core';
import { MatIconButton } from '@angular/material/button';
import { MatIcon } from '@angular/material/icon';
import { Wallpaper, WALLPAPER_LOOKS } from '../../core/wallpaper/wallpaper';

// A button that opens the intro page's backgrounds. It stays open, so you can try a few.
@Component({
  selector: 'app-wallpaper-picker',
  imports: [MatIconButton, MatIcon],
  templateUrl: './wallpaper-picker.html',
  styleUrl: './wallpaper-picker.scss',
})
export class WallpaperPicker {
  protected readonly wallpaper = inject(Wallpaper);
  protected readonly looks = WALLPAPER_LOOKS;
}
