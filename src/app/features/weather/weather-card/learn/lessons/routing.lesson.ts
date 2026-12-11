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
};
