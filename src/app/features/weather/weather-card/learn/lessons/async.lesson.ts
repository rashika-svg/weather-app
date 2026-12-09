import { LinkedSignalIllustration } from '@shared/learn/illustrations/linked-signal-illustration';
import { ResourceFlowIllustration } from '@shared/learn/illustrations/resource-flow-illustration';
import { ResourceStatesIllustration } from '@shared/learn/illustrations/resource-states-illustration';
import { Lesson } from '@shared/learn/lesson.model';

export const LESSON: Lesson = {
  step: 3,
  title: 'Async reactivity',
  summary:
    'httpResource turns a URL into a signal. Change the city, and the request follows like a loyal golden retriever.',
  illustration: ResourceFlowIllustration,
  points: [
    '`httpResource(() => url)` fetches again ==whenever a signal inside that function changes==. No `subscribe`, no `switchMap`, no `takeUntil`, no tears.',
    'Everything you read inside the URL function is a dependency. Read `unit()` in there and every °F click becomes a network call.',
    'Six statuses: `idle`, `loading`, `reloading`, `resolved`, `error` and `local`. `reloading` ==keeps the old value on screen==, `loading` does not.',
    'In v22, reading `value()` in the `error` state throws. Check `hasValue()` first, like a responsible adult.',
    '`linkedSignal` is ==a writable signal with a reset button== wired to another signal. Pick Sunday, switch city, and it snaps back to today.',
    '`effect()` is for talking to ==the world outside signals==, like the tab title. Copying one signal into another? That is a job for `computed`.',
  ],
  hinglish: [
    '`httpResource(() => url)` phir se fetch karta hai ==jab bhi function ke andar ka signal change ho==. No `subscribe`, no `switchMap`, no `takeUntil`, no tears.',
    'URL function ke andar jo bhi read karoge, woh dependency hai. Wahan `unit()` read kiya, toh har °F click ek network call ban jaayega.',
    'Chhe statuses hain: `idle`, `loading`, `reloading`, `resolved`, `error` aur `local`. `reloading` mein ==purani value screen par rehti hai==, `loading` mein nahi.',
    'v22 mein `error` state mein `value()` read karoge toh error throw hoga. Pehle `hasValue()` check karo, like a responsible adult.',
    '`linkedSignal` ek ==writable signal hai, reset button ke saath==, jo doosre signal se juda hai. Pick Sunday, switch city, and it snaps back to today.',
    '`effect()` ==signals ke bahar ki duniya== se baat karne ke liye hai, jaise tab ka title. Ek signal ko doosre mein copy karna hai? Woh `computed` ka kaam hai.',
  ],
  groups: [
    { title: 'Requests follow signals', from: 0 },
    { title: 'Loading and errors', from: 2 },
    { title: 'Resets and side effects', from: 4 },
  ],
  tryIt: [
    'Search for Paris and pick it. Watch the orange `forecast` box go from `loading` to `resolved`. When the data lands, a second wave lights up everything below it.',
    'Pick Sunday, then search for another city. `selectedDay` resets to today: that is `linkedSignal` doing its thing.',
    'Hit refresh. The numbers stay on screen while it reloads: `reloading`, not `loading`.',
    'In DevTools, set Network to Offline and hit refresh. Enjoy the error state, and notice that nothing crashed.',
    'Open DevTools, go to Network, and pick a few places quickly. Requests that are no longer needed show up as cancelled.',
    'Look at your browser tab: an `effect()` wrote that title.',
  ],
  tryItHinglish: [
    'Search for Paris and pick it. Watch the orange `forecast` box go from `loading` to `resolved`. Data aate hi, ek second wave uske neeche sab light up kar deti hai.',
    'Pick Sunday, then search for another city. `selectedDay` wapas today pe reset ho jaata hai: yeh `linkedSignal` apna kaam kar raha hai.',
    'Hit refresh. Reload ke time numbers screen pe hi rehte hain: `reloading`, not `loading`.',
    'In DevTools, set Network to Offline and hit refresh. Enjoy the error state, aur dekho, kuch crash nahi hua.',
    'Open DevTools, go to Network, and pick a few places quickly. Jo requests ab kaam ki nahi, woh cancelled dikhti hain.',
    'Look at your browser tab: woh title ek `effect()` ne likha hai.',
  ],
  code: [
    {
      file: 'weather-card.ts',
      code: `city = signal(DEFAULT_CITY);

forecast = httpResource(
  () => getForecastUrl(this.city()),
  { parse: parseForecast },
);

selectedDay = linkedSignal({
  source: this.city,
  computation: () => 0,
});

constructor() {
  effect(() =>
    this.title.setTitle(
      this.city().name + ' · Weather App',
    ),
  );
}`,
    },
    {
      file: 'weather-card.html',
      code: `@if (forecast.isLoading()) {
  <mat-progress-bar mode="indeterminate" />
}

@if (look(); as now) {
  <p>{{ temperature() }}°{{ unit() }}</p>
} @else if (errorMessage(); as message) {
  <p>{{ message }}</p>
  <button (click)="retryWeather()">
    Retry
  </button>
}`,
    },
    {
      file: 'app.config.ts',
      code: `providers: [
  // fetch() is the default in v22,
  // so withFetch() is deprecated
  provideHttpClient(),
]`,
    },
  ],
  oldWay: `city$ = new BehaviorSubject(london);

forecast$ = this.city$.pipe(
  switchMap((city) =>
    this.http.get(url(city)).pipe(
      catchError(() => of(null)),
    ),
  ),
);
// + async pipe, loading flags,
// + takeUntilDestroyed()...`,
  newWay: `city = signal(london);

forecast = httpResource(
  () => url(this.city()),
);
// loading, error, value and
// cancelling: all built in`,
  questions: [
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
  ],
};
