import { Component, input, output } from '@angular/core';
import { SavedPlace } from '../models/saved-place';

// The places you starred, as chips. Like the search, it only shows them: the parent owns the list.
@Component({
  selector: 'app-favourite-places',
  templateUrl: './favourite-places.html',
  styleUrl: './favourite-places.scss',
})
export class FavouritePlaces {
  readonly places = input<SavedPlace[]>([]);
  // The saved place on screen right now, if there is one.
  readonly current = input<SavedPlace>();
  readonly picked = output<SavedPlace>();
}
