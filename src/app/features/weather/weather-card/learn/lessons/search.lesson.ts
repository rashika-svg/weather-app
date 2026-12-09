import { Lesson } from '@shared/learn/lesson.model';

export const LESSON: Lesson = {
  step: 4,
  title: 'Search, location and air',
  summary:
    'It starts where you are, searches anywhere else, and nobody has to subscribe to anything.',
  points: [
    '`query` is a plain signal that every key press sets. It is fast, jumpy and honest.',
    '`debounced(query, 300)` is new in v22 (experimental). It returns a resource that stays `loading` while you type and settles ==300 ms after you stop==.',
    '`chain(searchTerm)` inside the URL function makes `places` follow along: while the debounce waits, `places` waits too, without sending anything.',
    'Return `undefined` from the URL function and `httpResource` goes `idle`. That is how one letter stays free of network calls.',
    '`defaultValue: []` keeps `places.value()` a list. While idle or loading it is `[]`, not `undefined`. Fewer `?` in the template.',
    '`here = resource({ loader })` ==turns any Promise into a resource==. Here it is the browser answering "where am I?", with London as the fallback.',
    '`city` is now a `linkedSignal` of `here`. It starts at your location, and `city.set()` from the search still works. ==Default plus override==, one line.',
    '`air` is a second `httpResource` that also reads `city`. ==Both requests go out side by side==, with no `forkJoin` and no waiting on each other.',
    '`@Service()` is new in v22: the short way to say "one shared instance, available everywhere". `CurrentPlace` uses it.',
    '`CitySearch` only shows things: it gets `places`, emits `picked`, and owns no data. ==The card owns the data==, so the graph can show all of it.',
  ],
  hinglish: [
    '`query` ek simple signal hai jise har key press set karta hai. It is fast, jumpy and honest.',
    '`debounced(query, 300)` v22 mein naya hai (experimental). Yeh resource deta hai jo typing ke time `loading` rehta hai aur ==rukne ke 300 ms baad== settle hota hai.',
    'URL function mein `chain(searchTerm)` se `places` saath chalta hai: jab tak debounce wait karta hai, `places` bhi bina kuch send kiye wait karta hai.',
    'URL function se `undefined` return karo, toh `httpResource` `idle` ho jaata hai. That is how one letter stays free of network calls.',
    '`defaultValue: []` se `places.value()` hamesha list rehta hai. Idle ya loading mein woh `[]` hai, `undefined` nahi. Fewer `?` in the template.',
    '`here = resource({ loader })` ==kisi bhi Promise ko resource bana deta hai==. Yahan browser answer karta hai "where am I?", aur fallback London hai.',
    '`city` ab `here` ka `linkedSignal` hai. Aapki location se start hota hai, aur search se `city.set()` bhi kaam karta hai. ==Default plus override==, ek line mein.',
    '`air` doosra `httpResource` hai jo `city` bhi read karta hai. ==Dono requests saath-saath jaati hain==, with no `forkJoin` and no waiting on each other.',
    '`@Service()` v22 mein naya hai: "ek shared instance, har jagah available" kehne ka short tareeka. `CurrentPlace` yahi use karta hai.',
    '`CitySearch` sirf cheezein dikhata hai: `places` leta hai, `picked` emit karta hai, data uska nahi. ==Data card ka hai==, isliye graph sab dikha sakta hai.',
  ],
  groups: [
    { title: 'Search as you type', from: 0 },
    { title: 'Location and air', from: 5 },
    { title: 'Who owns what', from: 8 },
  ],
  tryIt: [
    'Click `Angular 22 Lab` in the top bar, then `Open the app`. The city is gone from the link, so it asks where you are. Allow it and the weather starts there. Block it and London steps in, no drama.',
    'Pick a place and watch `forecast` and `air` light up together: two requests, one signal change.',
    'Type "Berlin" quickly and watch the graph: `query` lights up on every key, `searchTerm` stays `loading`, then settles once you stop.',
    'Type one letter. `places` goes dashed and `idle`: the URL function returned `undefined`, so nothing was fetched.',
    'Open DevTools, then Network, and type fast. One geocoding request per pause, not one per key.',
    'Pick a place. The search empties, `city` changes, and the whole weather wave from step 3 runs again.',
    'Search for "zzqq". The geocoder finds nothing, and the dropdown says so instead of sulking.',
  ],
  tryItHinglish: [
    'Click `Angular 22 Lab` in the top bar, then `Open the app`. Link se city chali gayi, toh app poochta hai aap kahan ho. Allow it, aur weather wahin se start hota hai. Block it, aur London steps in, no drama.',
    'Pick a place and watch `forecast` and `air` light up together: do requests, ek signal change.',
    'Type "Berlin" quickly and watch the graph: `query` har key pe light up hota hai, `searchTerm` `loading` rehta hai, aur rukte hi settle ho jaata hai.',
    'Type one letter. `places` dashed aur `idle` ho jaata hai: URL function ne `undefined` return kiya, toh kuch fetch nahi hua.',
    'Open DevTools, then Network, and type fast. Har pause pe ek geocoding request, har key pe nahi.',
    'Pick a place. Search khaali ho jaata hai, `city` change hota hai, aur step 3 wali poori weather wave phir se chalti hai.',
    'Search for "zzqq". Geocoder ko kuch nahi milta, aur dropdown yeh bata deta hai instead of sulking.',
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
        'A `Resource`. While the source keeps changing it is `loading` and still holds the last settled value. Once the source is quiet for the wait time, it is `resolved` with the new value. A resource can say =="I am waiting"==, and a plain signal cannot.',
      points: [
        'It is experimental in v22, so the API may still change.',
        'The wait can also be a function that returns a promise, for custom timing.',
      ],
      trap: 'It is not `debounceTime` for signals. It does not drop values, it delays settling.',
    },
    {
      question: 'What happens to `places` while `searchTerm` is still `loading`?',
      answer:
        '`chain(searchTerm)` ==throws a special status== instead of returning a value, so `places` becomes `loading` too and sends no request. When `searchTerm` resolves, `chain` returns the text and the request goes out.',
    },
    {
      question: 'How do you stop `httpResource` from making a request?',
      answer:
        'Return `undefined` from the URL function. The resource goes `idle`, ==cancels anything in flight==, and `value()` is the `defaultValue`.',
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
        'It is a presentational component: ==inputs in, events out==. The card owns the data, so it is easy to test, easy to swap, and all the state sits in one place, the place the graph draws.',
      trap: 'The answer "because it is smaller" is not wrong, but interviewers want to hear "single owner of state".',
    },
    {
      question:
        'How do you turn a Promise, like the browser location, into something signals can read?',
      answer:
        'Wrap it in `resource({ loader })`. ==The loader returns the Promise==, and you get `status()`, `value()`, `hasValue()` and `isLoading()` like any other resource. `httpResource` is the same idea, made for HTTP.',
      points: [
        'Read a signal inside `params` and the loader runs again when it changes. With no params, it runs once.',
      ],
    },
    {
      question: 'Why is `city` a `linkedSignal` and not a `computed`?',
      answer:
        'A `computed` is ==read-only==, so the search could never change it. A `linkedSignal` takes its value from `here`, and still lets `set()` overwrite it when you pick a place.',
      trap: 'An `effect` that copies `here` into a `signal` also "works". Interviewers will ask why you did not use `linkedSignal`.',
    },
    {
      question: 'How do you load two things for the same input at the same time?',
      answer:
        'Give each ==its own resource that reads the same signal==. When `city` changes, both mark themselves dirty and both requests go out in parallel. Each one keeps its own status, so a slow air API never blocks the weather.',
      trap: 'Reaching for `forkJoin` first. You only need it when one screen really must wait for both, and then `computed` over both resources does the same job.',
    },
    {
      question: 'What is `@Service()`?',
      answer:
        'A v22 decorator that marks a class as a service and ==provides it at the root automatically==: the short form of `@Injectable({ providedIn: "root" })`. Pass `autoProvided: false` to provide it yourself.',
    },
    {
      question: 'How do you test a debounced search?',
      answer:
        'Type, check with `expectNone()` that no request went out yet, ==wait past the debounce==, call `TestBed.tick()`, then `expectOne()` the request and `flush()` an answer.',
      points: [
        'This app waits for real time, 350 ms. Fake timers work too, but real time is simpler to read.',
      ],
    },
  ],
};
