import { Service, signal } from '@angular/core';

// The part you're on, as the phone bar needs it.
export interface TaskBarState {
  task: string;
  done: boolean;
  // "Just show me", for when you're stuck.
  revealPart: () => void;
  // Scrolls back up to the part, to read what happened.
  showPart: () => void;
}

// The lesson writes its waiting part here, and the bar at the bottom of a phone screen shows it.
@Service()
export class TaskBar {
  readonly current = signal<TaskBarState | null>(null);
}
