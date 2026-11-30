import { BindingIllustration } from '@shared/learn/illustrations/binding-illustration';
import { BootstrapIllustration } from '@shared/learn/illustrations/bootstrap-illustration';
import { ExcelIllustration } from '@shared/learn/illustrations/excel-illustration';
import { HostIllustration } from '@shared/learn/illustrations/host-illustration';
import { LazyCachedIllustration } from '@shared/learn/illustrations/lazy-cached-illustration';
import { LinkedSignalIllustration } from '@shared/learn/illustrations/linked-signal-illustration';
import { ResourceFlowIllustration } from '@shared/learn/illustrations/resource-flow-illustration';
import { ResourceStatesIllustration } from '@shared/learn/illustrations/resource-states-illustration';
import { SetUpdateIllustration } from '@shared/learn/illustrations/set-update-illustration';
import { SignalBoxIllustration } from '@shared/learn/illustrations/signal-box-illustration';
import { SignalFlowIllustration } from '@shared/learn/illustrations/signal-flow-illustration';
import { SignalObservableIllustration } from '@shared/learn/illustrations/signal-observable-illustration';
import { StandaloneIllustration } from '@shared/learn/illustrations/standalone-illustration';
import { ZoneSignalsIllustration } from '@shared/learn/illustrations/zone-signals-illustration';
import { Lesson } from '@shared/learn/lesson.model';

export const WEATHER_CARD_LESSONS: Lesson[] = [
  {
    step: 1,
    title: 'Components',
    summary: 'Components went standalone. NgModules got a farewell cake and a gold watch.',
    illustration: StandaloneIllustration,
    points: [
      'Standalone is the default since v19. Writing `standalone: true` today is like printing your emails "just in case".',
      "`imports` is the bouncer's list. A tag that is not on it does not get in: the build fails with NG8001.",
      'v22 makes new components `OnPush` by default: they refresh when a signal or input they use changes, not every time someone sneezes.',
      'Zoneless is the default too. No zone.js monkey-patching every `setTimeout` on the planet.',
      'Template fields are `protected`: the template can see them, other classes cannot. A VIP door, not an open house.',
    ],
    tryIt: [
      'Hover the big temperature and wait. That tooltip with the current weather comes from a `[title]` property binding.',
      'Inspect the card. Those odd `_ngcontent-…` attributes are Angular fencing in your styles, so `.city-name` cannot leak out.',
      'Search `package.json` for zone.js. Go on, we will wait. (It is not there.)',
    ],
    code: [
      {
        file: 'weather-card.ts',
        code: `@Component({
  selector: 'app-weather-card',
  templateUrl: './weather-card.html',
  styleUrl: './weather-card.scss',
})
export class WeatherCard { ... }`,
      },
      {
        file: 'weather-card.html',
        code: `<mat-card [title]="condition()">
  <h2 class="city-name">{{ city() }}</h2>
</mat-card>`,
      },
      {
        file: 'app.ts',
        code: `@Component({
  selector: 'app-root',
  // the bouncer's list
  imports: [WeatherCard],
})
export class App {}`,
      },
    ],
    oldWay: `@NgModule({
  declarations: [
    App,
    WeatherCard,
  ],
  imports: [BrowserModule],
  bootstrap: [App],
})
export class AppModule {}`,
    newWay: `@Component({
  selector: 'app-root',
  imports: [WeatherCard],
})
export class App {}
// yes, that is all of it`,
    questions: [
      {
        question: 'What is a standalone component, and why did NgModules retire?',
        answer:
          'A standalone component lists its own dependencies in `imports`. No central module has to know it exists, so every component is self-contained and easy to tree-shake.',
        points: [
          'Less boilerplate: no module file to keep in sync.',
          'Local reasoning: one file tells you everything it uses.',
          'Lazy loading is one line: `loadComponent: () => import(...)` (step 8).',
        ],
        trap: '"Can standalone and NgModule code mix?" Yes. A standalone component can import an NgModule, and an NgModule can import a standalone component. Migrations happen one file at a time.',
      },
      {
        question: 'What does `bootstrapApplication()` actually do?',
        illustration: BootstrapIllustration,
        answer: 'It is the ignition key.',
        points: [
          'Builds the root injector from the `appConfig` providers.',
          'Finds `<app-root>` in `index.html`.',
          'Renders `App` inside it and starts change detection.',
        ],
      },
      {
        question: '`{{ value }}` vs `[property]="value"`?',
        illustration: BindingIllustration,
        answer:
          '`{{ }}` writes text. `[ ]` sets a DOM property with its real type: boolean, number, object, whatever you hand it.',
        points: ['Showing text? `{{ }}`.', 'Setting `title`, `src` or `disabled`? `[ ]`.'],
        trap: '`disabled="{{ false }}"` hands the DOM the string "false". Any non-empty string is truthy, so congratulations: your button is now disabled. Write `[disabled]="false"`.',
      },
      {
        question: 'What happens if you forget to add a component to `imports`?',
        answer:
          'The bouncer stops it at the door: the build fails, loudly and helpfully. We tried it so you do not have to:',
        example: `✘ [ERROR] NG8001: 'app-weather-card' is not a known element
  Error occurs in the template of component App.`,
      },
      {
        question: 'What is `:host`, and why can my styles not leak?',
        illustration: HostIllustration,
        answer:
          "`:host` targets the component's own element, `<app-weather-card>`. With the default emulated encapsulation, Angular stamps unique `_ngcontent` attributes on your elements and rewrites your selectors to match them.",
        points: [
          '`.city-name` in this file cannot touch any other `.city-name`.',
          'Need to escape the fence? Use global `styles.scss`, or `ViewEncapsulation.None` if you enjoy chaos.',
        ],
      },
    ],
  },
  {
    step: 2,
    title: 'Signals',
    summary:
      'A signal is a value with a megaphone. Change it, and everyone who reads it hears about it.',
    illustration: SignalFlowIllustration,
    points: [
      'Read it by calling it: `unit()`. Yes, it is a function. Yes, you will forget the brackets at least once.',
      '`set()` replaces the value. `update()` works out the new value from the old one.',
      '`computed()` is lazy and memoized: it does nothing until someone reads it, then caches the answer like a squirrel before winter.',
      'Angular knows which templates read which signals, so it refreshes only those components. A scalpel, not a leaf blower.',
    ],
    tryIt: [
      'Click °F and watch the signal graph: `unit` lights up, then the wire carries it to `temperature` and `days`.',
      'Spot `forecast` during that click: dashed and quiet. It never reads `unit`, so it did nothing. Laziness, but make it a feature.',
      'Tap any box in the graph to hear its side of the story.',
    ],
    code: [
      {
        file: 'weather-card.ts',
        code: `unit = signal<Unit>('C');
celsius = signal(14);

temperature = computed(() =>
  this.unit() === 'C'
    ? this.celsius()
    : convertToFahrenheit(this.celsius()),
);

otherUnit = computed(() =>
  this.unit() === 'C' ? 'F' : 'C',
);

toggleUnit() {
  this.unit.update((unit) =>
    unit === 'C' ? 'F' : 'C',
  );
}`,
      },
      {
        file: 'weather-card.html',
        code: `<p>{{ temperature() }}°{{ unit() }}</p>
<button matButton="filled" (click)="toggleUnit()">
  Show °{{ otherUnit() }}
</button>`,
      },
    ],
    oldWay: `unit = 'C';

get temperature() {
  return this.unit === 'C'
    ? this.celsius
    : toF(this.celsius);
}
// runs on EVERY check. Every.`,
    newWay: `unit = signal('C');

temperature = computed(() =>
  this.unit() === 'C'
    ? this.celsius()
    : toF(this.celsius()),
);
// runs only when unit changes`,
    questions: [
      {
        question: 'What is a signal?',
        illustration: SignalBoxIllustration,
        answer:
          'A reactive box: it holds a value and remembers everyone who read it. Change the value and they all get a ping.',
        points: ['Read it: `unit()`', "Change it: `unit.set('F')` or `unit.update(u => ...)`"],
      },
      {
        question: '`signal()` vs `computed()`?',
        illustration: ExcelIllustration,
        answer: 'Excel rules: `signal()` is a cell you type into, `computed()` is a formula cell.',
        points: [
          '`computed()` is read-only. There is no `set()`. Try it and TypeScript will roast you.',
          'It updates itself whenever a signal it reads changes.',
        ],
      },
      {
        question: '`set()` vs `update()`?',
        illustration: SetUpdateIllustration,
        answer: '`set()` replaces the value. `update()` calculates the new value from the old one.',
        points: [
          'Reach for `update()` when the new value depends on the old one: toggles, counters, adding to a list.',
        ],
      },
      {
        question: 'Why `unit()` with brackets in the template?',
        answer:
          'Calling it does two jobs: it reads the value AND signs the template up as a reader. No brackets, no tracking, and a very confused screen.',
        example: `{{ unit() }}   →  shows C              (right)
{{ unit }}     →  shows [Signal: C]    (wrong)

Angular warns: "unit is a function and should be invoked: unit()"`,
      },
      {
        question: 'Is `computed()` lazy? Is it cached?',
        illustration: LazyCachedIllustration,
        answer:
          'Yes and yes. It is the coworker who only does the task when you check on it, and then remembers the answer forever (or until something changes).',
        points: [
          'Lazy: it calculates only when someone reads it.',
          'Cached: 100 reads = 1 calculation, until a signal it reads changes.',
        ],
        trap: "`unit.set('C')` when it is already 'C' does nothing: signals compare with `Object.is`. Same with objects: mutate one in place and set it again, and nobody hears a thing. Always set a NEW object.",
      },
      {
        question: 'Why are signals such a big deal in Angular 22?',
        illustration: ZoneSignalsIllustration,
        answer:
          'Zoneless and OnPush are the defaults, so Angular no longer guesses what changed. Signals tell it.',
        points: [
          'Old way: zone.js saw any click, anywhere, and Angular checked everything "just in case".',
          'New way: a signal changes, and only the components that read it refresh.',
          'Smaller bundle, faster updates, and stack traces without zone.js in every line.',
        ],
      },
      {
        question: 'Signals vs RxJS Observables?',
        illustration: SignalObservableIllustration,
        answer:
          'A signal is a value right now. An Observable is values over time. One is a thermometer, the other is the weather forecast.',
        points: [
          'Signals: no subscribe, no unsubscribe, perfect for what is on screen.',
          'Observables: events, streams and fancy async choreography.',
          'Step 11 makes them friends with `toSignal()` and `rxResource()`.',
        ],
      },
    ],
  },
  {
    step: 3,
    title: 'Async reactivity',
    summary:
      'httpResource turns a URL into a signal. Change the city, and the request follows like a loyal golden retriever.',
    illustration: ResourceFlowIllustration,
    points: [
      '`httpResource(() => url)` fetches again whenever a signal inside that function changes. No `subscribe`, no `switchMap`, no `takeUntil`, no tears.',
      'Everything you read inside the URL function is a dependency. Read `unit()` in there and every °F click becomes a network call.',
      'Six statuses: `idle`, `loading`, `reloading`, `resolved`, `error` and `local`. `reloading` keeps the old value on screen, `loading` does not.',
      'In v22, reading `value()` in the `error` state throws. Check `hasValue()` first, like a responsible adult.',
      '`linkedSignal` is a writable signal with a reset button wired to another signal. Pick Sunday, switch city, and it snaps back to today.',
      '`effect()` is for talking to the world outside signals, like the tab title. Copying one signal into another? That is a job for `computed`.',
    ],
    tryIt: [
      'Search for Paris and pick it. Watch the orange `forecast` box go from `loading` to `resolved`. When the data lands, a second wave lights up everything below it.',
      'Pick Sunday, then search for another city. `selectedDay` resets to today: that is `linkedSignal` doing its thing.',
      'Hit refresh. The numbers stay on screen while it reloads: `reloading`, not `loading`.',
      'In DevTools, set Network to Offline and hit refresh. Enjoy the error state, and notice that nothing crashed.',
      'Open DevTools, go to Network, and pick a few places quickly. Requests that are no longer needed show up as cancelled.',
      'Look at your browser tab: an `effect()` wrote that title.',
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
          '`get()` hands you a cold Observable and wishes you luck. `httpResource` is HttpClient in a signal costume: it fetches whenever its URL function changes and gives you `value()`, `status()`, `error()`, `isLoading()` and `headers()`.',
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
          '`loading`: the params changed, so the old value is gone. `reloading`: same params, someone called `reload()`, so the old value stays.',
        trap: '`isLoading()` is true for BOTH. Hide the content whenever `isLoading()` is true and every refresh flickers. Use `hasValue()` to decide what to show.',
      },
      {
        question: 'What happens if you read `value()` while the resource is in `error`?',
        answer:
          'In v22 it throws. Guard with `hasValue()`, which also narrows the type, or check `error()` first.',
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
          '`computed` is read-only. `signal` is writable but knows nothing about anyone. `linkedSignal` is writable AND recalculates when its source changes: a user choice with an automatic reset.',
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
          'For syncing signals to the world outside them: the DOM, `localStorage`, logging, analytics, the tab title.',
        trap: 'Writing a signal inside an effect just to mirror another signal. It works, it is a code smell, and it is how infinite loops are born. Reach for `computed` or `linkedSignal`.',
      },
      {
        question: 'What does `untracked()` do?',
        answer:
          'Reads a signal without subscribing to it: "use this value, but do not re-run me when it changes".',
        example: `effect(() => {
  // re-runs when city changes...
  const city = this.city();
  // ...but not when unit changes
  const unit = untracked(this.unit);
  log(city.name, unit);
});`,
      },
      {
        question: 'How do you chain one resource off another in v22?',
        answer:
          'The params function receives a context with `chain()`. It returns the other resource value once that one is resolved, and passes its loading or error status along until then.',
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
          'New in v22 and still experimental: it wraps a fast-changing signal in a resource that only settles once the signal stops changing. Search boxes, rejoice.',
        example: `query = signal('');
search = debounced(this.query, 300);
// search.value() catches up 300ms
// after the typing stops`,
      },
      {
        question: 'Is `withFetch()` still needed?',
        answer:
          'No. In v22 `FetchBackend` is the default, so `withFetch()` is deprecated. A plain `provideHttpClient()` is enough.',
      },
      {
        question:
          'Why does `fixture.whenStable()` hang when you test a component that uses `httpResource`?',
        answer:
          'An unanswered request counts as a pending task, and `whenStable()` waits for pending tasks (that is how server-side rendering knows the page is ready). Answer the request with `HttpTestingController`, or call `TestBed.tick()` to run change detection without waiting.',
        points: [
          'We hit exactly this while building this step. Real bug, real fix, now yours for free.',
        ],
      },
    ],
  },
  {
    step: 4,
    title: 'Search, location and air',
    summary:
      'The app starts where you are, and you can search anywhere else. A Promise becomes a resource, a debounce is a function call, and nobody subscribes to anything.',
    points: [
      '`query` is a plain signal that every key press sets. It is fast, jumpy and honest.',
      '`debounced(query, 300)` is new in v22 (experimental). It returns a resource that stays `loading` while you type and settles 300 ms after you stop.',
      '`chain(searchTerm)` inside the URL function makes `places` follow along: while the debounce waits, `places` waits too, without sending anything.',
      'Return `undefined` from the URL function and `httpResource` goes `idle`. That is how one letter stays free of network calls.',
      '`defaultValue: []` means `places.value()` is an empty list instead of `undefined` while idle or loading. Fewer `?` in the template.',
      '`here = resource({ loader })` turns any Promise into a resource. Here it is the browser answering "where am I?", with London as the fallback.',
      '`city` is now a `linkedSignal` of `here`: it starts at your location, and `city.set()` from the search still works. Default plus override, one line.',
      '`air` is a second `httpResource` that also reads `city`. Both requests go out side by side, with no `forkJoin` and no waiting on each other.',
      '`@Service()` is new in v22: the short way to say "one shared instance, available everywhere". `CurrentPlace` uses it.',
      '`CitySearch` only shows things: it gets `places`, emits `picked`, and owns no data. The card owns the data, so the graph can show all of it.',
    ],
    tryIt: [
      'Reload and allow location: the weather starts where you are. Block it and London steps in, no drama.',
      'Pick a place and watch `forecast` and `air` light up together: two requests, one signal change.',
      'Type "Berlin" quickly and watch the graph: `query` lights up on every key, `searchTerm` stays `loading`, then settles once you stop.',
      'Type one letter. `places` goes dashed and `idle`: the URL function returned `undefined`, so nothing was fetched.',
      'Open DevTools, then Network, and type fast. One geocoding request per pause, not one per key.',
      'Pick a place. The search empties, `city` changes, and the whole weather wave from step 3 runs again.',
      'Search for "zzqq". The geocoder finds nothing, and the dropdown says so instead of sulking.',
    ],
    code: [
      {
        file: 'weather-card.ts',
        code: `query = signal('');
searchTerm = debounced(this.query, 300);

places = httpResource(
  ({ chain }) => {
    const term =
      chain(this.searchTerm).trim();
    return term.length >= 2
      ? getPlacesUrl(term)
      : undefined; // idle
  },
  {
    parse: parsePlaces,
    defaultValue: [],
  },
);`,
      },
      {
        file: 'current-place.ts',
        code: `@Service()
export class CurrentPlace {
  getCurrentCity(): Promise<City> {
    // geolocation, or London
  }
}

// weather-card.ts
here = resource({
  loader: () =>
    this.place.getCurrentCity(),
});
city = linkedSignal(
  () => this.here.value(),
);`,
      },
      {
        file: 'weather-card.html',
        code: `<app-city-search
  [query]="query()"
  (queryChange)="updateQuery($event)"
  [places]="places.hasValue()
    ? places.value() : []"
  [searching]="places.isLoading()"
  (picked)="updateCity($event)"
/>`,
      },
      {
        file: 'city-search.ts',
        code: `query = model('');
places = input<City[]>([]);
searching = input(false);
picked = output<City>();

selectPlace(place: City) {
  this.query.set('');
  this.picked.emit(place);
}`,
      },
    ],
    oldWay: `query$ = new Subject<string>();

places$ = this.query$.pipe(
  debounceTime(300),
  map((text) => text.trim()),
  filter((text) => text.length >= 2),
  distinctUntilChanged(),
  switchMap((text) =>
    this.http.get(getPlacesUrl(text)),
  ),
);
// + async pipe, + takeUntilDestroyed()`,
    newWay: `query = signal('');
term = debounced(this.query, 300);

places = httpResource(({ chain }) => {
  const text = chain(this.term);
  return text.length >= 2
    ? getPlacesUrl(text)
    : undefined;
});`,
    questions: [
      {
        question: 'What does `debounced()` give back, and why a resource instead of a signal?',
        answer:
          'A `Resource`. While the source keeps changing it is `loading` and still holds the last settled value. Once the source is quiet for the wait time, it is `resolved` with the new value. A resource can say "I am waiting", and a plain signal cannot.',
        points: [
          'It is experimental in v22, so the API may still change.',
          'The wait can also be a function that returns a promise, for custom timing.',
        ],
        trap: 'It is not `debounceTime` for signals. It does not drop values, it delays settling.',
      },
      {
        question: 'What happens to `places` while `searchTerm` is still `loading`?',
        answer:
          '`chain(searchTerm)` throws a special status instead of returning a value, so `places` becomes `loading` too and sends no request. When `searchTerm` resolves, `chain` returns the text and the request goes out.',
      },
      {
        question: 'How do you stop `httpResource` from making a request?',
        answer:
          'Return `undefined` from the URL function. The resource goes `idle`, cancels anything in flight, and `value()` is the `defaultValue`.',
        example: `httpResource(() =>
  ok ? url : undefined,
);`,
      },
      {
        question: 'What is `[(query)]` short for, and why did we not use it here?',
        answer:
          'It is `[query]` plus `(queryChange)`, wired to a `model()` input. We wrote the long form on purpose: the card needs to hear each change, so it can tell the story in the graph.',
        example: `<!-- short -->
<app-city-search [(query)]="query" />

<!-- long, same thing -->
<app-city-search
  [query]="query()"
  (queryChange)="query.set($event)"
/>`,
      },
      {
        question: 'Why does `CitySearch` not fetch the places itself?',
        answer:
          'It is a presentational component: inputs in, events out. The card owns the data, so it is easy to test, easy to swap, and all the state sits in one place, the place the graph draws.',
        trap: 'The answer "because it is smaller" is not wrong, but interviewers want to hear "single owner of state".',
      },
      {
        question:
          'How do you turn a Promise, like the browser location, into something signals can read?',
        answer:
          'Wrap it in `resource({ loader })`. The loader returns the Promise, and you get `status()`, `value()`, `hasValue()` and `isLoading()` like any other resource. `httpResource` is the same idea, made for HTTP.',
        points: [
          'Read a signal inside `params` and the loader runs again when it changes. With no params, it runs once.',
        ],
      },
      {
        question: 'Why is `city` a `linkedSignal` and not a `computed`?',
        answer:
          'A `computed` is read-only, so the search could never change it. A `linkedSignal` takes its value from `here`, and still lets `set()` overwrite it when you pick a place.',
        trap: 'An `effect` that copies `here` into a `signal` also "works". Interviewers will ask why you did not use `linkedSignal`.',
      },
      {
        question: 'How do you load two things for the same input at the same time?',
        answer:
          'Give each its own resource that reads the same signal. When `city` changes, both mark themselves dirty and both requests go out in parallel. Each one keeps its own status, so a slow air API never blocks the weather.',
        trap: 'Reaching for `forkJoin` first. You only need it when one screen really must wait for both, and then `computed` over both resources does the same job.',
      },
      {
        question: 'What is `@Service()`?',
        answer:
          'A v22 decorator that marks a class as a service and provides it at the root automatically: the short form of `@Injectable({ providedIn: "root" })`. Pass `autoProvided: false` to provide it yourself.',
      },
      {
        question: 'How do you test a debounced search?',
        answer:
          'Type, check with `expectNone()` that no request went out yet, wait past the debounce, call `TestBed.tick()`, then `expectOne()` the request and `flush()` an answer.',
        points: [
          'This app waits for real time, 350 ms. Fake timers work too, but real time is simpler to read.',
        ],
      },
    ],
  },
];
