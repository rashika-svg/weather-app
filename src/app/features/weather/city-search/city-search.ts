import { Component, computed, input, model, output } from '@angular/core';
import { MatAutocomplete, MatAutocompleteTrigger } from '@angular/material/autocomplete';
import { MatOption } from '@angular/material/core';
import { MatIcon } from '@angular/material/icon';
import { City } from '../models/city';

// Shows the search field and its suggestions. The parent owns the data and does the fetching.
@Component({
  selector: 'app-city-search',
  imports: [MatAutocomplete, MatAutocompleteTrigger, MatOption, MatIcon],
  templateUrl: './city-search.html',
  styleUrl: './city-search.scss',
})
export class CitySearch {
  readonly query = model('');
  readonly places = input<City[]>([]);
  readonly searching = input(false);
  readonly picked = output<City>();

  protected readonly term = computed(() => this.query().trim());

  // After a pick the field empties, because the heading already shows the city.
  protected readonly getEmptyText = () => '';

  protected selectPlace(place: City) {
    // Clear first, so the parent hears "cleared" before "picked" and the pick is the last word.
    this.query.set('');
    this.picked.emit(place);
  }
}
