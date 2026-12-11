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
};
