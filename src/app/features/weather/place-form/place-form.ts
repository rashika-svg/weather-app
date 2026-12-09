import { afterNextRender, Component, input, model, output } from '@angular/core';
import { form, FormField, maxLength, required, submit, validate } from '@angular/forms/signals';
import { MatIcon } from '@angular/material/icon';
import { NewPlace, SavedPlace } from '../models/saved-place';
import { getNicknameError, MAX_NICKNAME_LENGTH } from '../utils/favourites';

// Names the place on screen. The weather card owns the data: this form only shows it, edits it and checks it.
@Component({
  selector: 'app-place-form',
  imports: [FormField, MatIcon],
  templateUrl: './place-form.html',
  styleUrl: './place-form.scss',
})
export class PlaceForm {
  // A model(), so what you type goes straight back into the card's signal.
  readonly place = model.required<NewPlace>();
  readonly places = input<SavedPlace[]>([]);
  readonly cityName = input('');
  readonly submitted = output();
  readonly closed = output();
  // The rule that said no, like 'required' or 'taken', so the card can tell the story.
  readonly refused = output<string>();

  // form() turns the signal into a tree of fields. Each field has its own value, errors and touched state.
  protected readonly placeForm = form(this.place, (place) => {
    required(place.nickname, { message: 'Give it a name, like Home.' });
    maxLength(place.nickname, MAX_NICKNAME_LENGTH);
    // Reads places(), so the rule runs again whenever the list changes.
    validate(place.nickname, ({ value }) => getNicknameError(value(), this.places()));
  });

  constructor() {
    // Once the form is on the page, the cursor goes into the field.
    afterNextRender(() => this.placeForm.nickname().focusBoundControl());
  }

  // submit() marks every field as touched, so any errors show. It only runs the action if every rule passes.
  protected async savePlace(event: Event) {
    event.preventDefault();
    const saved = await submit(this.placeForm, async () => this.submitted.emit());
    if (!saved) this.refused.emit(this.placeForm.nickname().errors()[0]?.kind ?? 'invalid');
  }
}
