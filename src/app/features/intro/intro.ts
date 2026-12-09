import { Component, computed, inject, signal } from '@angular/core';
import { MatButton } from '@angular/material/button';
import { MatIcon } from '@angular/material/icon';
import { RouterLink } from '@angular/router';
import { convertTemperature, Unit } from '@shared/utils/temperature';
import { AUTHOR } from '../../core/credits/credits';
import { Hinglish } from '../../core/hinglish/hinglish';
import { Wallpaper } from '../../core/wallpaper/wallpaper';
import { HinglishToggle } from '../../shared/hinglish-toggle/hinglish-toggle';
import { CodeBlock } from '../../shared/learn/code-block/code-block';
import { RichText } from '../../shared/learn/rich-text/rich-text';
import { AnimateChange } from '../../shared/motion/animate-change';
import { IntroWallpaper } from './intro-wallpaper/intro-wallpaper';
import { INTRO_STEPS } from './intro.steps';

// The demo's temperature in °C, the same as in the signals lesson.
const CELSIUS = 14;

// What the last click did: nothing yet, a new unit, or the unit it already had.
type DemoNews = 'none' | 'changed' | 'same';

// The front page: what the app is, who built it, and a tiny signal demo to try before going in.
@Component({
  selector: 'app-intro',
  imports: [
    AnimateChange,
    CodeBlock,
    HinglishToggle,
    IntroWallpaper,
    MatButton,
    MatIcon,
    RichText,
    RouterLink,
  ],
  templateUrl: './intro.html',
  styleUrl: './intro.scss',
})
export class Intro {
  // Read-only, so nobody else gets to set() it.
  protected readonly builtBy = signal(AUTHOR.name).asReadonly();
  protected readonly profileUrl = AUTHOR.profileUrl;
  // On two lines, so it fits on a phone.
  protected readonly signature = `builtBy = signal('${this.builtBy()}')
  .asReadonly();
// read-only: nobody else gets to set() it`;

  protected readonly tagline = "A weather app that ==can't keep a secret==.";
  protected readonly steps = INTRO_STEPS;
  protected readonly hinglish = inject(Hinglish);
  protected readonly wallpaper = inject(Wallpaper);

  // The gossip demo. These are real signals, so they behave exactly like the app's.
  protected readonly units: Unit[] = ['C', 'F'];
  protected readonly unit = signal<Unit>('C');
  protected readonly temperature = computed(() => convertTemperature(CELSIUS, this.unit()));
  private readonly news = signal<DemoNews>('none');

  protected readonly unitNote = computed(() => {
    const unit = this.unit();
    if (this.news() === 'changed') return `Now '${unit}'. Telling everyone who reads me!`;
    if (this.news() === 'same') return `Already '${unit}'. Same value, so I tell nobody.`;
    return 'Click °F. I dare you.';
  });

  protected readonly temperatureNote = computed(() => {
    if (this.news() === 'changed') return `Heard it! Now ${this.temperature()}°${this.unit()}.`;
    if (this.news() === 'same') return 'Nothing new, so I did not even look.';
    return 'I read unit, so I will hear about it.';
  });

  protected readonly forecastNote = computed(() =>
    this.news() === 'none'
      ? 'I do not read unit. Not my business.'
      : 'Zzz. I never read unit, so I never woke up.',
  );

  updateUnit(unit: Unit) {
    this.news.set(unit === this.unit() ? 'same' : 'changed');
    this.unit.set(unit);
  }
}
