import { Component, input, signal } from '@angular/core';
import { WallpaperLook } from '../../../core/wallpaper/wallpaper';

// The intro page's background. Decoration only: screen readers skip it, and clicks go through it.
@Component({
  selector: 'app-intro-wallpaper',
  templateUrl: './intro-wallpaper.html',
  styleUrl: './intro-wallpaper.scss',
  host: {
    'aria-hidden': 'true',
    '(window:pointermove)': 'updateCursor($event)',
    '[style.--cursor-x.px]': 'cursor().x',
    '[style.--cursor-y.px]': 'cursor().y',
  },
})
export class IntroWallpaper {
  readonly look = input.required<WallpaperLook>();
  // Where the mouse is. Motifs lights up the bits around it. It starts off the screen.
  protected readonly cursor = signal({ x: -1000, y: -1000 });

  // Only a mouse: a finger scrolling the page shouldn't drag a light along with it.
  protected updateCursor(event: PointerEvent) {
    if (event.pointerType !== 'mouse') {
      return;
    }
    this.cursor.set({ x: event.clientX, y: event.clientY });
  }
}
