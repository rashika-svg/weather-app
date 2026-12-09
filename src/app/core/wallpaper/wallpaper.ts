import { Service, signal } from '@angular/core';
import { getSavedChoice, saveChoice } from '@shared/utils/storage';

export type WallpaperLook = 'glow' | 'grid' | 'motifs' | 'paper';

// The choices in the background menu. The art itself is drawn by IntroWallpaper.
export const WALLPAPER_LOOKS: { id: WallpaperLook; name: string }[] = [
  { id: 'glow', name: 'Glow' },
  { id: 'grid', name: 'Grid' },
  { id: 'motifs', name: 'Motifs' },
  { id: 'paper', name: 'Paper' },
];

const LOOK_KEY = 'weather-app-wallpaper';

// The intro page's background. The top bar's menu changes it, and the intro page draws it.
@Service()
export class Wallpaper {
  readonly look = signal<WallpaperLook>(getSavedLook() ?? 'glow');

  updateLook(look: WallpaperLook) {
    saveChoice(LOOK_KEY, look);
    this.look.set(look);
  }
}

// Anything we don't know counts as "nothing saved".
function getSavedLook(): WallpaperLook | undefined {
  const saved = getSavedChoice(LOOK_KEY);
  return WALLPAPER_LOOKS.find((look) => look.id === saved)?.id;
}
