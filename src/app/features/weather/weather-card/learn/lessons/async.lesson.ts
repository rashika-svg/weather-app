import { ResourceFlowIllustration } from '@shared/learn/illustrations/resource-flow-illustration';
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
};
