import { Service, signal } from '@angular/core';
import { getSavedChoice, saveChoice } from '@shared/utils/storage';

const HINGLISH_KEY = 'weather-app-hinglish';

// The "Hinglish" switch. When it's on, the technical parts are also explained in Hinglish.
@Service()
export class Hinglish {
  readonly shown = signal(getSavedChoice(HINGLISH_KEY) === 'on');

  toggleHinglish() {
    const next = !this.shown();
    saveChoice(HINGLISH_KEY, next ? 'on' : 'off');
    this.shown.set(next);
  }
}
