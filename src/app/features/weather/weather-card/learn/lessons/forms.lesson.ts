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
  questions: [
    {
      question: 'What are Signal Forms, and how are they different from Reactive Forms?',
      inNotebook: true,
      answer:
        'Your data stays in a signal, and ==the form is a view over it==. Reactive Forms keep their own copy in `FormControl`s, and you keep the two in step with `valueChanges`.',
      points: [
        'Every part of the state is a signal: `value()`, `valid()`, `errors()`, `touched()`, `dirty()`, `pending()`.',
        'The types come from your model. `placeForm.nickname` only exists because `newPlace` has a `nickname`.',
        'Experimental in v21, stable in v22.',
      ],
      trap: "Saying Reactive Forms are deprecated. They aren't: both are supported, and they can even mix.",
    },
    {
      question: 'How do validation rules work in Signal Forms?',
      answer:
        'You list them in a schema function: built-ins like `required()`, `email()`, `min()` and `maxLength()`, plus `validate()` for your own. ==Rules are reactive==, like computeds.',
      points: [
        "`validate()` returns `null` when all is well, or an error like `{ kind: 'taken', message }`.",
        'Limits can be signals too: `maxLength(path, () => limit())`.',
        '`when` makes a rule conditional, as in `required(path, { when: … })`. `applyWhen()` does it for a whole group of rules.',
      ],
      example: `validate(
  place.nickname,
  ({ value }) =>
    getNicknameError(
      value(),
      this.places(),
    ),
);`,
      trap: 'Returning a plain string from `validate()`. It wants error objects with a `kind`, so the template can tell errors apart.',
    },
    {
      question: 'When should a form show its errors?',
      inNotebook: true,
      answer:
        'When the person has had a chance to finish: ==after the field is touched==, or after a submit. `submit()` marks every field as touched, so nothing slips through.',
      points: [
        '`touched()` turns true when you leave the field. `dirty()` turns true when you change it.',
        'Give the error `role="alert"`, and link it to the input with `aria-describedby`, like our place form.',
      ],
      trap: '`valid()` is not the opposite of `invalid()`. While an async rule is still checking, both are `false`.',
    },
    {
      question: 'What does `submit()` do?',
      inNotebook: true,
      answer:
        'It marks every field as touched, checks the rules, and ==only runs your action if they pass==. While the action runs, `submitting()` is true.',
      points: [
        'The action can return server errors, each with a `fieldTree`, and each one shows on its field.',
        'A second `submit()` while one is running returns `false` and does nothing.',
        "By default, it doesn't wait for async rules that are still checking. `ignoreValidators: 'none'` makes it wait.",
      ],
      example: `await submit(
  this.placeForm,
  async () =>
    this.submitted.emit(),
);`,
      trap: 'Forgetting `preventDefault()` on the `submit` event. The browser reloads the page, and the app starts again from scratch.',
    },
    {
      question: 'How do you check a value with the server?',
      answer:
        '`validateHttp()` turns a rule into an `httpResource()`. ==It only runs once the other rules pass==, and the field is `pending()` while it waits.',
      points: [
        '`validateAsync()` does the same with any resource you build yourself.',
        'Give it a `debounce`, so it does not ask the server on every key press.',
      ],
      example: `validateHttp(place.nickname, {
  request: ({ value }) =>
    \`/api/names/\${value()}\`,
  onSuccess: (taken) =>
    taken
      ? { kind: 'taken' }
      : null,
  onError: () => null,
});`,
      trap: 'Showing an error while the check is still running. Look at `pending()` first, and show a "Checking…" line instead.',
      notInApp: 'Nicknames live in your browser, so there is no server to ask.',
    },
    {
      question: 'What does `debounce()` do in a form, and how is it different from `debounced()`?',
      answer:
        '`debounce(path, 300)` in a schema ==holds back the model== until typing pauses. `debounced()` from `@angular/core`, which our search uses, works on any signal.',
      points: [
        'While it holds back, `controlValue()` already has the new text, and `value()` does not.',
        "`debounce(path, 'blur')` waits until you leave the field.",
      ],
      trap: 'Debouncing cheap rules. It only delays the feedback. Save it for rules that cost something, like a request.',
      notInApp: 'Our nickname rules are instant, so there is nothing to wait for.',
    },
    {
      question: 'How do you make your own component work with `[formField]`?',
      answer:
        'Implement `FormValueControl`: give the component a `value` that is a `model()`. Then `[formField]` ==works on it like on an input==.',
      points: [
        'Optional inputs like `disabled`, `errors` or `touched` are kept in step for you, if you declare them.',
        "Old `ControlValueAccessor` controls work with `[formField]` too, so a component library doesn't have to change first.",
      ],
      example: `export class Stars
  implements FormValueControl<
    number
  > {
  value = model(0);
}`,
      trap: 'Calling it anything but `value`. The contract looks for that exact name.',
      notInApp: "Our only field is a plain text input, and the browser's own control is enough.",
    },
    {
      question: 'How would you move an app from Reactive Forms to Signal Forms?',
      answer:
        'One form at a time. ==Both kinds can live side by side==, and the compat API lets them mix inside one form.',
      points: [
        '`compatForm()` accepts Reactive `FormControl`s inside a Signal Forms model.',
        '`SignalFormControl` goes the other way: a control with Signal Forms rules, inside a `FormGroup`.',
        'Both come from `@angular/forms/signals/compat`.',
      ],
      trap: 'Rewriting every form in one big change. Move the forms you touch anyway, and test each one.',
      notInApp: 'This app had no forms before, so there was nothing to move.',
    },
    {
      question: "Why didn't `@defer` keep Signal Forms out of our first download at first?",
      answer:
        "The build puts each file in exactly one place. Material's autocomplete imported `@angular/forms`, so those files were already in the first download, and ==the forms code went with them==.",
      points: [
        'We measured it: 811 kB with the form behind `@defer`, over our 750 kB budget.',
        "Our own search list replaced the autocomplete. The first download fell to 690 kB, and the forms code moved into the form's own 62 kB file.",
        'Before you defer something, check that nothing in the first download imports it already, not even a library.',
      ],
      trap: 'Trusting `@defer` without measuring. If the deferred file is tiny and the first download grew, something pulled the code back.',
    },
    {
      question: 'How do you build an accessible autocomplete without a library?',
      answer:
        'Follow the combobox pattern: ==the focus stays in the input==, and `aria-activedescendant` points at the highlighted option.',
      points: [
        'The input gets `role="combobox"`, `aria-expanded` and `aria-controls`. The list is a `listbox` of `option`s with `aria-selected`.',
        'The arrow keys move the highlight, Enter picks, Escape closes. Our highlight is a `linkedSignal`, so a new list starts with nothing highlighted.',
        '`preventDefault()` on `mousedown` keeps the focus in the field, so a click on a place still lands.',
      ],
      trap: 'Skipping that `mousedown` fix. The field loses focus first, the list closes, and the click lands on nothing.',
    },
  ],
};
