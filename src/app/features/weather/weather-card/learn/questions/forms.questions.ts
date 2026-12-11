import { InterviewQuestion } from '@shared/learn/lesson.model';

// Lesson 7's interview questions, downloaded by the interview page and by the lesson's summary.
export const QUESTIONS: InterviewQuestion[] = [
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
];
