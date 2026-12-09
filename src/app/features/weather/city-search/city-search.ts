import { Component, computed, input, linkedSignal, model, output, signal } from '@angular/core';
import { MatIcon } from '@angular/material/icon';
import { City } from '../models/city';

// Shows the search field and its suggestions. The parent owns the data and does the fetching.
// Our own list, not Material's autocomplete: that one brought 76 kB, and pulled @angular/forms into the first download.
@Component({
  selector: 'app-city-search',
  imports: [MatIcon],
  templateUrl: './city-search.html',
  styleUrl: './city-search.scss',
})
export class CitySearch {
  readonly query = model('');
  readonly places = input<City[]>([]);
  readonly searching = input(false);
  readonly picked = output<City>();

  protected readonly term = computed(() => this.query().trim());

  // Escape or leaving the field closes the list. Typing or coming back opens it again.
  protected readonly dismissed = signal(false);
  protected readonly open = computed(() => this.term().length >= 2 && !this.dismissed());
  protected readonly shownPlaces = computed(() =>
    this.open() && !this.searching() ? this.places() : [],
  );

  // The suggestion the arrow keys are on, or -1 for none. A new list starts again with none.
  protected readonly active = linkedSignal({ source: this.places, computation: () => -1 });

  protected updateQuery(text: string) {
    this.query.set(text);
    this.dismissed.set(false);
  }

  // Wraps round at both ends. From no highlight, down starts at the top and up at the bottom.
  protected moveActive(event: Event, step: 1 | -1) {
    const count = this.shownPlaces().length;
    if (!count) return;
    // Stops the cursor jumping to the start or end of the text.
    event.preventDefault();
    const from = this.active() >= 0 ? this.active() : step > 0 ? -1 : count;
    this.active.set((from + step + count) % count);
  }

  protected pickActive(event: Event) {
    const place = this.shownPlaces()[this.active()];
    if (!place) return;
    event.preventDefault();
    this.selectPlace(place);
  }

  protected selectPlace(place: City) {
    // Clear first, so the parent hears "cleared" before "picked" and the pick is the last word.
    this.query.set('');
    this.picked.emit(place);
  }
}
