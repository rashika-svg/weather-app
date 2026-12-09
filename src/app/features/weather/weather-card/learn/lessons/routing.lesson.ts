import { LazyLoadingIllustration } from '@shared/learn/illustrations/lazy-loading-illustration';
import { LinkStateIllustration } from '@shared/learn/illustrations/link-state-illustration';
import { Lesson } from '@shared/learn/lesson.model';

export const LESSON: Lesson = {
  step: 5,
  title: 'Routing and lazy loading',
  summary:
    'The link remembers your lesson, tab and city, and each lesson only downloads when you show up.',
  points: [
    '`provideRouter(routes)` gives the router a list of routes. It uses ==the first one that matches the link==, and `<router-outlet />` marks where its component goes.',
    'In `/lesson/5?city=Paris`, `5` fills the route param `:step`: which page you want. `city` is a query param: an optional extra for that page.',
    '`withComponentInputBinding()` hands both kinds to plain inputs with the same name. No `ActivatedRoute`, no `subscribe`.',
    '==Links are only text, and anyone can edit them==. `numberAttribute` turns `"5"` into `5`, and `getCityFromLink()` checks the city before anyone trusts it.',
    '`city` now checks `cityInLink` first. If the link has a city, the `params` of `here` are `undefined`, so its loader never runs and nobody asks where you are.',
    'Picking a city sets `city` and updates the link. Then the link hands back the same city as a new object, and `equal: isSameCity` stops a second request.',
    '==Your own location never goes in the link==. If you share it, friends should get the weather, not your whereabouts.',
    '`import()` ==puts code in its own file==, and the browser downloads it when that line runs. Every lesson works this way, so a new one adds almost nothing to the first download.',
    '==Lazy is not always better==. Almost everyone opens the weather card, so it is not lazy. Shared links skip the intro, and hardly anyone needs the not-found page, so those two are.',
    '`canMatch` checks the lesson number. `/lesson/99` fails the check, so the router moves on to the `**` route: the not-found page.',
  ],
  hinglish: [
    '`provideRouter(routes)` router ko routes ki list deta hai. Woh ==link se match hone wala pehla route== use karta hai, aur `<router-outlet />` batata hai component kahan aayega.',
    '`/lesson/5?city=Paris` mein `5` route param `:step` hai: aapko kaunsa page chahiye. `city` query param hai: us page ka optional extra.',
    '`withComponentInputBinding()` dono ko same naam ke plain inputs mein de deta hai. No `ActivatedRoute`, no `subscribe`.',
    '==Link sirf text hai, aur koi bhi edit kar sakta hai==. `numberAttribute` `"5"` ko `5` banata hai, aur `getCityFromLink()` city ko trust karne se pehle check karta hai.',
    '`city` ab pehle `cityInLink` check karta hai. Link mein city hai toh `here` ke `params` `undefined` hain, loader chalta hi nahi, aur koi location nahi poochta.',
    'City select karne par `city` set hota hai aur link update hota hai. Phir link wahi city naye object mein lautata hai, aur `equal: isSameCity` doosri request rok deta hai.',
    '==Aapki apni location kabhi link mein nahi jaati==. If you share it, friends should get the weather, not your whereabouts.',
    '`import()` ==code ko alag file mein rakhta hai==, aur woh line chalne par browser use download karta hai. Har lesson aisa hi hai, isliye naya lesson first download mein lagbhag kuch nahi jodta.',
    '==Lazy hamesha better nahi==. Weather card lagbhag sab kholte hain, isliye woh lazy nahi. Shared links intro skip karte hain, aur not-found page kam hi chahiye, isliye woh dono lazy hain.',
    '`canMatch` lesson number check karta hai. `/lesson/99` fail hota hai, toh router `**` route par chala jaata hai: not-found page.',
  ],
  groups: [
    { title: 'Routes and the link', from: 0 },
    { title: 'Trusting the link', from: 3 },
    { title: 'Lazy loading and guards', from: 7 },
  ],
  illustration: LinkStateIllustration,
  tryIt: [
    'Pick a city and watch the address bar. In the graph, `cityInLink` lights up and `here` goes `idle`.',
    'Press Back. The last city returns with fresh weather, and the story in the graph ends. Forward brings your pick back.',
    'Open the Code tab, then refresh the page. Same lesson, same tab, same city, and nobody asks where you are.',
    'Open DevTools, then Network, and open a lesson you have not seen yet. It downloads then. Open it again and nothing downloads.',
    'Change the lesson number in the link to 99. Enjoy the weather forecast for that page.',
    'Change `lat` in the link to 999. No such place, so the app ignores that city and finds you instead.',
    'In DevTools, set Network to Offline, then open a lesson you have not seen yet. Only the lesson shows an error. Go back online and press `Reload the page`.',
    'Middle-click a lesson in the topic menu. It opens in a new tab, because it is a real link.',
  ],
  tryItHinglish: [
    'Pick a city and watch the address bar. Graph mein `cityInLink` light up hota hai aur `here` `idle` ho jaata hai.',
    'Press Back. Pichhli city fresh weather ke saath wapas aati hai, aur graph ki story khatam ho jaati hai. Forward se aapka pick wapas aata hai.',
    'Open the Code tab, then refresh the page. Same lesson, same tab, same city, aur koi nahi poochta ki aap kahan ho.',
    'Open DevTools, then Network, and open a lesson you have not seen yet. Woh tabhi download hota hai. Open it again, aur kuch download nahi hota.',
    'Change the lesson number in the link to 99. Ab us page ka weather forecast enjoy karo.',
    'Change `lat` in the link to 999. Aisi koi jagah nahi hai, toh app us city ko ignore karke aapko dhoondh leta hai.',
    'In DevTools, set Network to Offline, then open a lesson you have not seen yet. Error sirf lesson mein dikhta hai. Go back online and press `Reload the page`.',
    'Middle-click a lesson in the topic menu. Woh new tab mein khulta hai, kyunki woh ek real link hai.',
  ],
  code: [
    {
      file: 'app.routes.ts',
      code: `{
  path: '',
  pathMatch: 'full',
  loadComponent: () =>
    import('./intro')
      .then((file) => file.Intro),
},
{
  path: 'lesson/:step',
  component: WeatherCard,
  canMatch: [checkLesson],
},
{
  path: '**',
  loadComponent: () =>
    import('./not-found')
      .then((file) => file.NotFound),
},`,
    },
    {
      file: 'app.config.ts',
      code: `provideRouter(
  routes,
  withComponentInputBinding(),
),`,
    },
    {
      file: 'weather-card.ts (reading the link)',
      code: `step = input.required({
  transform: numberAttribute,
});
cityName = input<unknown>(undefined, {
  alias: 'city',
});
lat = input<unknown>();
lon = input<unknown>();

cityInLink = computed(() =>
  getCityFromLink(
    this.cityName(),
    this.lat(),
    this.lon(),
  ),
);`,
    },
    {
      file: 'weather-card.ts (changing the link)',
      code: `here = resource({
  params: () =>
    this.cityInLink()
      ? undefined : true,
  loader: () =>
    this.place.getCurrentCity(),
});
city = linkedSignal(
  () => this.cityInLink() ??
    this.here.value(),
  { equal: isSameCity },
);

updateLink(city: City) {
  // [] means "stay on this page"
  this.router.navigate([], {
    queryParams:
      createCityParams(city),
    queryParamsHandling: 'merge',
  });
}`,
    },
    {
      file: 'weather-card.topics.ts',
      code: `{
  step: 5,
  title: 'Routing and lazy loading',
  load: () =>
    import('./lessons/routing.lesson')
      .then((file) => file.LESSON),
},`,
    },
    {
      file: 'learn-panel.ts',
      code: `lesson = resource({
  params: () =>
    this.topics()[this.index()],
  loader: ({ params: topic }) =>
    topic.load(),
});`,
    },
    {
      file: 'learn-panel.ts (tabs)',
      code: `// Back skips tab clicks
updateTab(index: number) {
  this.selectedTab.set(index);
  this.router.navigate([], {
    queryParams:
      createTabParams(index),
    queryParamsHandling: 'merge',
    replaceUrl: true,
  });
}`,
    },
    {
      file: 'topic-menu.html',
      code: `<a
  [routerLink]="['/lesson', topic.step]"
  queryParamsHandling="preserve"
  routerLinkActive="is-current"
  ariaCurrentWhenActive="page"
>`,
    },
  ],
  oldWay: `route = inject(ActivatedRoute);
step = 1;

ngOnInit() {
  this.route.paramMap
    .subscribe((params) => {
      this.step =
        Number(params.get('step'));
    });
}
// + an unsubscribe

// app-routing.module.ts
loadChildren: () =>
  import('./lesson/lesson.module')
    .then((m) => m.LessonModule),`,
  newWay: `step = input.required({
  transform: numberAttribute,
});

// app.routes.ts
loadComponent: () =>
  import('./lesson/lesson')
    .then((file) => file.Lesson),`,
  questions: [
    {
      question: 'What is lazy loading, and how do you do it?',
      answer:
        '==Downloading code only when someone needs it==. Call `import()`, and the build puts that code in its own file. In routes, use it inside `loadComponent` or `loadChildren`.',
      points: [
        '`loadComponent` loads one component. `loadChildren` loads a list of child routes, which suits a whole area such as `/admin`.',
        'It works without the router too. This app loads each lesson with a plain `import()` in a `resource()`.',
        'Measure it with `ng build`. When we added the router, it was bigger than all the lessons we split out. Shareable links make up for it.',
      ],
      illustration: LazyLoadingIllustration,
      trap: 'If any code that loads at the start also has a normal `import` of that file, it goes back into the first download. Nothing warns you.',
    },
    {
      question: 'What belongs in the link, and where in it?',
      answer:
        'Anything people would want to keep after a refresh, get back with the Back button, or share. Use a route param for ==which page or item it is==, like `/lesson/5`. Use query params for ==optional extras==, like a filter, a sort order or our city.',
      points: [
        'Leave out short-lived things, like an open menu.',
        'Both kinds are text that anyone can edit, so check them like any other user input.',
      ],
      trap: 'Never put anything private in a link. It ends up in browser history, server logs and group chats. That is why your own location stays out of ours.',
    },
    {
      question: 'How can a component read the link without `ActivatedRoute`?',
      answer:
        'Add `withComponentInputBinding()` to `provideRouter()`. The router then ==fills the inputs of each routed component== with the query params, route params, route data and resolver results that have the same name.',
      points: [
        'If names clash, resolver results and route data beat route params, and route params beat query params.',
        'Only the component on the route gets them. Its children get theirs through normal inputs, like `<app-learn-panel [step]="step()">`.',
      ],
      example: `// /lesson/5 gives step() = 5
step = input.required({
  transform: numberAttribute,
});`,
      trap: 'An input with no match gets `undefined`, even if you gave it a default value. Use `transform` to turn `undefined` into your fallback.',
    },
    {
      question: 'What is the difference between `canMatch` and `canActivate`?',
      answer:
        '`canMatch` ==decides if the route matches at all==. If it says no, the router tries the next route. `canActivate` ==runs after a route has matched==. If it says no, navigation stops or redirects.',
      points: [
        'We use `canMatch`, so `/lesson/99` carries on to the not-found page and the link stays the same.',
        '`canMatch` can stop a `loadChildren` file from downloading, but `canActivate` cannot. The router needs that file to finish matching, so it has already arrived. The old `canLoad` did this job too, but it is deprecated.',
        'New in v22: `canMatch` guards get a third argument, `currentSnapshot`. A guard can ignore it, but a test that calls a `CanMatchFn` must now pass it.',
      ],
      trap: 'Guards are not security. They run in the browser, where anyone can change them. The server must check who is allowed to see the data.',
    },
    {
      question: 'Would you load data with a resolver or with a `resource()`?',
      answer:
        'A resolver loads the data ==before the page opens==, so people wait on the old page. A `resource()` ==opens the page right away== and loads inside it, with its own loading and error states.',
      points: [
        'If a resolver fails, the whole navigation fails. If a `resource()` fails, only the part that uses it needs to show an error.',
        'That is why lessons load with a `resource()`. If one fails, the weather and the graph carry on as if nothing happened.',
      ],
      trap: 'With a resolver and nothing on screen to show it is loading, a slow server makes a click look broken.',
    },
    {
      question: 'What can go wrong if you deploy while someone has the app open?',
      answer:
        'Lazy files have a code in their name that changes with their content. After a deploy, ==the open tab still asks for the old name==. If that file is gone, the `import()` fails. A reload gets the new `index.html`, which leads to the new names.',
      points: [
        'So our lesson error offers a reload. The link remembers the lesson and the city, so nobody loses their place.',
        'You can also keep the old files online for a while after each deploy.',
      ],
      trap: 'Trying the same `import()` again does not help here. The old file is not coming back.',
    },
    {
      question: 'Clicking to `/lesson/2` works, but refreshing it gives a 404. Why?',
      answer:
        'On a click, the router changes the page without asking the server. On a refresh, ==the browser asks the server== for `/lesson/2`, and there is no such file. The server must send `index.html` for links like this, so the router can take over.',
      points: [
        'GitHub Pages has no setting for that, but it sends `404.html` for links it does not know. Our deploy makes that file a copy of `index.html`.',
        'Those links still arrive with a 404 status. People never notice, but search engines may leave them out.',
        '`withHashLocation()` avoids the problem, because servers never see the part after `#`. The price is links like `/#/lesson/2`.',
      ],
      trap: 'If the app lives in a folder such as `/weather-app/`, also set `--base-href`. Otherwise the page opens but its files do not load.',
    },
    {
      question: 'Why use `routerLink` instead of a plain `href`?',
      answer:
        'A plain `href` ==reloads the whole app==, and everything in memory is lost. `routerLink` ==only changes the page==. On an `<a>`, it also adds a real `href`, so people can still copy the link or open it in a new tab.',
      points: [
        '`queryParamsHandling="preserve"` keeps the current query params, like our city. `"merge"` keeps them and adds yours, like our tab. By default, they are dropped.',
        '`routerLinkActive` adds a class to the link of the current page. `ariaCurrentWhenActive="page"` tells screen readers the same thing.',
      ],
      trap: 'A `<button>` that calls `router.navigate()` is not a link. Nobody can copy it or open it in a new tab.',
    },
    {
      question: 'Does going from `/lesson/1` to `/lesson/2` create a new component?',
      answer:
        'No. Both links use the same route, so the router ==keeps the component and only updates its inputs==. That is why the weather stays on screen when you change lessons.',
      points: [
        'Anything that reads those inputs as signals updates by itself.',
        'If you need different behaviour, you can write your own `RouteReuseStrategy`.',
      ],
      trap: 'Reading `route.snapshot` once, in the constructor or `ngOnInit`. It works for the first lesson, then never changes again.',
    },
    {
      question: 'What does the `equal` option of a signal do?',
      answer:
        'It decides ==if a new value counts as a change==. The default is `Object.is`, so a new object is always a change, even if everything in it is the same. Our link creates a new city object, and `equal: isSameCity` knows it is the same city, so no second request goes out.',
      example: `city = linkedSignal(
  () => this.cityInLink() ??
    this.here.value(),
  { equal: isSameCity },
);`,
      trap: 'Editing an object and then calling `set()` with that same object. To `Object.is` nothing changed, so nothing updates.',
    },
    {
      question: 'What is new in the router in v22?',
      answer:
        'Child routes now get all the params of their parents by default, `provideRoutes()` is gone, and `canMatch` guards get a third argument. Since 22.3, `withViewTransitions()` ==is stable==, so you can animate page changes with it.',
      points: [
        'For the old behaviour, set `paramsInheritanceStrategy` to `"emptyOnly"`. Replace `provideRoutes()` with `provideRouter()`.',
        'Route `resources` (22.2) start loading data during navigation. They are still in developer preview, so they may change.',
        '`errorComponent` with `withErrorBoundaries()` (22.3) replaces a page that crashes. It is also in developer preview.',
      ],
      trap: '`errorComponent` does not catch errors from guards or resolvers. Those go to `withNavigationErrorHandler()`.',
      notInApp:
        'This app has no child routes, route resources or crash pages, so these changes pass it by. Our `canMatch` guard simply ignores the new third argument.',
    },
  ],
};
