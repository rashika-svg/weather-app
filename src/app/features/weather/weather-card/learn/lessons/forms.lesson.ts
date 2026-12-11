import { FormTreeIllustration } from '@shared/learn/illustrations/form-tree-illustration';
import { PartsLesson } from '@shared/learn/lesson.model';

// The sizes here come from ng build on 4 December 2026. Measure again after big changes.
export const LESSON: PartsLesson = {
  step: 7,
  title: 'Signal Forms',
  summary:
    'The star opens our first form. Your signal keeps the data, and the form only keeps the rules.',
  parts: [
    {
      task: 'Click the star next to the city name.',
      hint: {
        english:
          "No star? Search for a city, not your own location. Full star? Pick one you haven't saved.",
        hinglish:
          'Star nahi hai? City search karo, apni location nahi. Star bhara hai? Koi aur city lo jo save nahi hui.',
      },
      guess: {
        question: {
          english: "Will the form's code download now, or did it come with the page?",
          hinglish: 'Form ka code abhi download hoga, ya page ke saath aa chuka hai?',
        },
        answers: [
          { english: 'Now', hinglish: 'Abhi' },
          { english: 'With the page', hinglish: 'Page ke saath' },
        ],
        correct: 0,
      },
      doneWhen: { action: 'placeForm' },
      rule: {
        english: '`@defer (when …)` downloads its code the first time the condition turns true.',
        hinglish:
          '`@defer (when …)` ka code tab download hota hai jab condition pehli baar true ho.',
      },
      code: `@defer (when placeFormOpen()) {
  <app-place-form />
}`,
      why: {
        english:
          "`@defer` alone wasn't enough at first. Material's autocomplete imported `@angular/forms`, so the forms code stayed in the first download: 811 kB. Our own search list replaced it, and the first download fell to 690 kB.",
        hinglish:
          'Shuru mein sirf `@defer` kaafi nahi tha. Material ka autocomplete `@angular/forms` import karta tha, toh forms ka code first download mein hi raha: 811 kB. Humne apni search list banayi, aur first download 690 kB pe aa gaya.',
      },
    },
    {
      task: 'Press Save with the field empty.',
      hint: {
        english: 'Form closed? Click the star again.',
        hinglish: 'Form band ho gaya? Star phir click karo.',
      },
      doneWhen: { action: 'refuse' },
      rule: {
        english: "Every field's state is a signal: `value()`, `errors()`, `touched()`, `valid()`.",
        hinglish:
          'Har field ki state ek signal hai: `value()`, `errors()`, `touched()`, `valid()`.',
      },
      code: `required(place.nickname, {
  message: 'Give it a name…',
});`,
      why: {
        english:
          'The rules are plain code, and the built-ins tell the input too: `maxLength()` becomes `maxlength="20"`, so the browser stops you at 20 before any rule has to say no.',
        hinglish:
          'Rules plain code hain, aur built-ins input ko bhi batate hain: `maxLength()` ban jaata hai `maxlength="20"`, toh koi rule mana kare usse pehle browser 20 pe rok deta hai.',
      },
    },
    {
      task: 'Type Home.',
      hint: {
        english:
          'Form closed? Click the star again, then watch `newPlace` in the graph as you type.',
        hinglish:
          'Form band hai? Star phir click karo, aur type karte waqt graph mein `newPlace` dekho.',
      },
      doneWhen: { box: 'newPlace' },
      result: {
        english:
          "Every key went straight into `newPlace`, the card's own signal. ==The form keeps no copy==.",
        hinglish:
          'Har key seedha `newPlace` mein gayi, card ke apne signal mein. ==Form apni copy nahi rakhta==.',
      },
      rule: {
        english:
          '`form()` wraps a signal you own in a tree of fields. Typing writes to your signal.',
        hinglish:
          '`form()` aapke signal ko fields ke tree mein wrap karta hai. Typing aapke signal mein likhti hai.',
      },
      illustration: FormTreeIllustration,
      code: `form(this.place, rules)

<input [formField]=
  "placeForm.nickname" />`,
      why: {
        english:
          'The big change from Reactive Forms. There, a `FormGroup` owned the value and you read it back. Here your signal is the value, and the form only adds rules on top.',
        hinglish:
          'Reactive Forms se yahi bada change hai. Wahan value `FormGroup` ke paas thi aur aap use wapas padhte the. Yahan value aapka signal hai, aur form bas upar se rules lagata hai.',
      },
    },
    {
      task: 'Press Save.',
      hint: {
        english:
          'Form closed? Star it and type Home again. Home already saved? Any other name works.',
        hinglish:
          'Form band hai? Star karo aur phir Home type karo. Home pehle se saved hai? Koi aur naam chalega.',
      },
      guess: {
        question: {
          english: 'Which code writes your place into localStorage?',
          hinglish: 'Aapki place localStorage mein kaunsa code likhta hai?',
        },
        answers: [
          { english: 'In `savePlace()`', hinglish: '`savePlace()` mein' },
          { english: 'In an `effect()`', hinglish: 'Ek `effect()` mein' },
        ],
        correct: 1,
      },
      doneWhen: { action: 'save' },
      rule: {
        english:
          'Write storage in one `effect()`, and every change gets saved, wherever it came from.',
        hinglish:
          'Storage ek `effect()` mein likho, toh har change save hoga, chahe kahin se bhi aaye.',
      },
      code: `effect(() =>
  savePlaces(
    this.favourites()));`,
      why: {
        english:
          'Saving and removing only change `favourites`. Reading storage back checks every entry, like a link, because anyone can edit localStorage.',
        hinglish:
          'Save aur remove sirf `favourites` badalte hain. Storage se wapas padhte waqt har entry check hoti hai, link ki tarah, kyunki localStorage koi bhi edit kar sakta hai.',
      },
    },
    {
      task: 'Pick another city, star it and save it as Home too.',
      hint: {
        english: 'Search for any city, star it and type home. No Home saved yet? Save one first.',
        hinglish:
          'Search se koi bhi city lo, star karo aur home type karo. Home saved nahi hai? Pehle ek save karo.',
      },
      doneWhen: { action: 'refuse' },
      rule: {
        english:
          'A `validate()` rule that reads a signal checks again whenever that signal changes.',
        hinglish:
          'Jo `validate()` rule signal padhta hai, woh signal badalte hi phir se check karta hai.',
      },
      code: `validate(place.nickname,
  ({ value }) =>
    getNicknameError(
      value(), this.places()));`,
      why: {
        english:
          'No `updateValueAndValidity()`, no subscription. Rules read signals like a computed does, so Angular knows exactly when to run them again.',
        hinglish:
          'Na `updateValueAndValidity()`, na subscription. Rules computed ki tarah signals padhte hain, toh Angular ko pata hai kab phir chalana hai.',
      },
    },
  ],
  code: [
    {
      file: 'place-form.ts',
      code: `place = model.required<
  NewPlace
>();

placeForm = form(
  this.place,
  (place) => {
    required(place.nickname, {
      message: 'Give it a name',
    });
    maxLength(
      place.nickname, 20);
    validate(
      place.nickname,
      ({ value }) =>
        getNicknameError(
          value(),
          this.places(),
        ),
    );
  },
);`,
    },
    {
      file: 'place-form.ts (saving)',
      code: `async savePlace(event: Event) {
  // or the page reloads
  event.preventDefault();
  await submit(
    this.placeForm,
    async () =>
      this.submitted.emit(),
  );
}`,
    },
    {
      file: 'place-form.html',
      code: `<form novalidate
  (submit)="savePlace($event)">
  <input [formField]=
    "placeForm.nickname" />

  @let nickname =
    placeForm.nickname();
  @if (nickname.touched()
    && nickname.invalid()) {
    <p role="alert">{{
      nickname.errors()[0]
        .message
    }}</p>
  }
</form>`,
    },
    {
      file: 'weather-card.html',
      code: `@defer (
  when placeFormOpen()
) {
  @if (placeFormOpen()) {
    <app-place-form
      [(place)]="newPlace"
      [places]="favourites()"
      (submitted)=
        "savePlace()" />
  }
}`,
    },
    {
      file: 'weather-card.ts',
      code: `favourites = signal(
  getSavedPlaces(),
);
newPlace = signal({
  nickname: '',
});

constructor() {
  // keeps localStorage in step
  effect(() =>
    savePlaces(
      this.favourites()));
}

savePlace() {
  this.favourites.update(
    (places) => [
      ...places,
      { nickname, city },
    ]);
}`,
    },
    {
      file: 'city-search.html',
      code: `<input
  role="combobox"
  aria-autocomplete="list"
  [attr.aria-expanded]=
    "open()"
  [attr.aria-activedescendant]=
    "'place-option-' + active()"
  (keydown.arrowdown)=
    "moveActive($event, 1)" />

<div class="suggestions"
  (mousedown)=
    "$event.preventDefault()">
  <ul role="listbox">…</ul>
</div>`,
    },
  ],
  oldWay: `placeForm = new FormGroup({
  nickname: new FormControl(
    '',
    {
      nonNullable: true,
      validators: [
        Validators.required,
        Validators.maxLength(20),
      ],
    },
  ),
});

// A second copy of the data,
// kept in step by hand
this.placeForm.valueChanges
  .subscribe(...);`,
  newWay: `newPlace = signal({
  nickname: '',
});

placeForm = form(
  this.newPlace,
  (place) => {
    required(place.nickname);
    maxLength(
      place.nickname, 20);
  },
);`,
};
