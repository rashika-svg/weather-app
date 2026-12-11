import { LinkedSignalIllustration } from '@shared/learn/illustrations/linked-signal-illustration';
import { ResourceStatesIllustration } from '@shared/learn/illustrations/resource-states-illustration';
import { InterviewQuestion } from '@shared/learn/lesson.model';

// Lesson 3's interview questions, downloaded by the interview page and by the lesson's summary.
export const QUESTIONS: InterviewQuestion[] = [
  {
    question: 'What is `httpResource`, and how is it different from `HttpClient.get()`?',
    answer:
      '`get()` hands you a cold Observable and wishes you luck. `httpResource` is HttpClient in a signal costume: it ==fetches whenever its URL function changes== and gives you `value()`, `status()`, `error()`, `isLoading()` and `headers()`.',
    points: [
      'Built on HttpClient, so interceptors and `HttpTestingController` still work.',
      'Cancels the request in flight when the URL changes.',
      'Return `undefined` from the URL function to mean "not yet": the status stays `idle`.',
      'Made for reading data. For saving (POST, PUT, DELETE), call `HttpClient` directly.',
    ],
  },
  {
    question: '`loading` vs `reloading`?',
    illustration: ResourceStatesIllustration,
    answer:
      '`loading`: the params changed, so ==the old value is gone==. `reloading`: same params, someone called `reload()`, so ==the old value stays==.',
    trap: '`isLoading()` is true for BOTH. Hide the content whenever `isLoading()` is true and every refresh flickers. Use `hasValue()` to decide what to show.',
  },
  {
    question: 'What happens if you read `value()` while the resource is in `error`?',
    answer:
      'In v22 ==it throws==. Guard with `hasValue()`, which also narrows the type, or check `error()` first.',
    example: `@if (forecast.hasValue()) {
  {{ forecast.value().current.celsius }}
} @else if (forecast.error()) {
  Something went wrong
}`,
  },
  {
    question: '`signal` vs `computed` vs `linkedSignal`?',
    illustration: LinkedSignalIllustration,
    answer:
      '`computed` is read-only. `signal` is writable but knows nothing about anyone. `linkedSignal` is writable AND recalculates when its source changes: ==a user choice with an automatic reset==.',
    example: `selectedDay = linkedSignal({
  source: this.city,
  computation: (city, previous) => 0,
});`,
    points: [
      'Use `previous` to keep the old choice when it still makes sense, like the same weekday.',
    ],
  },
  {
    question: 'When should you use `effect()`, and when not?',
    answer:
      'For ==syncing signals to the world outside them==: the DOM, `localStorage`, logging, analytics, the tab title.',
    trap: 'Writing a signal inside an effect just to mirror another signal. It works, it is a code smell, and it is how infinite loops are born. Reach for `computed` or `linkedSignal`.',
  },
  {
    question: 'What does `untracked()` do?',
    answer:
      '==Reads a signal without subscribing to it==: "use this value, but do not re-run me when it changes".',
    example: `effect(() => {
  // re-runs when city changes...
  const city = this.city();
  // ...but not when unit changes
  const unit = untracked(this.unit);
  log(city.name, unit);
});`,
    notInApp:
      'No effect here needs to ignore a signal it reads. Each one should run again when anything it reads changes.',
  },
  {
    question: 'How do you chain one resource off another in v22?',
    answer:
      'The params function receives a context with `chain()`. It returns ==the other resource value once that one is resolved==, and passes its loading or error status along until then.',
    example: `place = httpResource(
  () => geoUrl(this.query()),
);

forecast = httpResource(({ chain }) =>
  getForecastUrl(chain(this.place)),
);`,
  },
  {
    question: 'What is `debounced()`?',
    answer:
      'New in v22 and still experimental: it wraps a fast-changing signal in a resource that ==only settles once the signal stops changing==. Search boxes, rejoice.',
    example: `query = signal('');
search = debounced(this.query, 300);
// search.value() catches up 300ms
// after the typing stops`,
  },
  {
    question: 'Is `withFetch()` still needed?',
    answer:
      'No. In v22 `FetchBackend` is the default, so `withFetch()` ==is deprecated==. A plain `provideHttpClient()` is enough.',
  },
  {
    question:
      'Why does `fixture.whenStable()` hang when you test a component that uses `httpResource`?',
    answer:
      '==An unanswered request counts as a pending task==, and `whenStable()` waits for pending tasks (that is how server-side rendering knows the page is ready). Answer the request with `HttpTestingController`, or call `TestBed.tick()` to run change detection without waiting.',
    points: [
      'We hit exactly this while building this step. Real bug, real fix, now yours for free.',
    ],
  },
];
