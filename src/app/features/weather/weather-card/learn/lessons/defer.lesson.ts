import { BundleSizesIllustration } from '@shared/learn/illustrations/bundle-sizes-illustration';
import { DeferBlockIllustration } from '@shared/learn/illustrations/defer-block-illustration';
import { Lesson } from '@shared/learn/lesson.model';

// The sizes here come from ng build on 4 December 2026. Measure again after big changes.
export const LESSON: Lesson = {
  step: 6,
  title: '@defer and performance',
  summary:
    'The hourly chart waits in its own file, because every kilobyte in the first download has to earn its place.',
  points: [
    '`@defer` puts the components inside it ==in a file of their own==. The hourly chart is 4.4 kB, and none of it is in the first download.',
    '`@defer` delays code, not data. The hours came with the forecast, so the chart sends no request. A component that fetches its own data waits too, because ==it only starts when it shows==.',
    'Only standalone components get their own file, and only if nothing outside the block uses them. Add one `viewChild()` of the chart, and it quietly moves back into the first download.',
    'A trigger decides ==when the block shows==. Options include `on viewport`, `on interaction` and `when` with a condition. With no trigger, it waits until the page is idle.',
    'The chart uses `when hourlyOpen()`. `on interaction` looks like the obvious choice, but it also fires on key presses, so pressing Tab past the button would open it.',
    '`prefetch` is a second trigger, ==only for the download==. The chart downloads once the page is idle, so it is usually ready before you click.',
    "==Measure before you pick==. We tried `prefetch on hover` first, and it added 1.6 kB of Angular code to everyone's first download. Idle was already in use for the Interview tab.",
    '`@placeholder` is what you see first: the `Show hourly` button. `@loading` only shows if the download is slow, and then ==stays long enough not to flicker==.',
    'A `@defer` block is ==a one-way door==. Once the chart shows, it stays. To hide it again, wrap the block in `@if`.',
    'The budget in `angular.json` warns at 750 kB, and we are at 690. The intro is lazy because it once pushed us to 751. ==Every kilobyte has to earn its place==.',
    'New in v22: `injectAsync()` does for services what `@defer` does for components. Our `CSV` button uses it, but a 0.7 kB service saves nothing: ==it pays off for big ones==.',
  ],
  hinglish: [
    '`@defer` andar ke components ko ==alag file mein rakhta hai==. Hourly chart 4.4 kB ka hai, aur first download mein uska kuch nahi hai.',
    '`@defer` code ko delay karta hai, data ko nahi. Hours forecast ke saath aa gaye, toh chart koi request nahi bhejta. Jo component apna data khud fetch kare, woh bhi wait karta hai, kyunki ==dikhne pe hi start hota hai==.',
    'Sirf standalone components ki alag file banti hai, aur tab, jab block ke bahar koi unhe use na kare. Chart ka ek `viewChild()` add karo, aur woh quietly first download mein wapas.',
    'Trigger decide karta hai ==block kab dikhega==. Options hain `on viewport`, `on interaction`, aur `when` ke saath koi condition. Trigger na ho, toh page idle hone ka wait karta hai.',
    'Chart `when hourlyOpen()` use karta hai. `on interaction` obvious lagta hai, but woh key press pe bhi chalta hai, toh Tab press karke aage jao aur chart khul jaata.',
    '`prefetch` ek second trigger hai, ==sirf download ke liye==. Page idle hote hi chart download ho jaata hai, toh click se pehle usually ready hota hai.',
    '==Pick karne se pehle measure karo==. Pehle humne `prefetch on hover` try kiya, aur sabke first download mein 1.6 kB Angular code add ho gaya. Idle toh Interview tab ke liye pehle se tha.',
    '`@placeholder` sabse pehle dikhta hai: `Show hourly` button. `@loading` sirf slow download pe aata hai, aur phir ==itni der rukta hai ki flicker na ho==.',
    '`@defer` block ==a one-way door== hai. Chart ek baar dikh gaya, toh dikhta rahega. Hide karna ho, toh block ko `@if` mein wrap karo.',
    '`angular.json` ka budget 750 kB pe warn karta hai, aur hum 690 pe hain. Intro isliye lazy hai, kyunki usne ek baar humein 751 tak pahuncha diya tha. ==Every kilobyte has to earn its place==.',
    'New in v22: `injectAsync()` services ke liye wahi karta hai, jo `@defer` components ke liye. Hamara `CSV` button ise use karta hai, par 0.7 kB ki service pe kuch nahi bachta: ==yeh badi services ke liye hai==.',
  ],
  groups: [
    { title: 'What gets deferred', from: 0 },
    { title: 'Picking a trigger', from: 3 },
    { title: 'Before and after it shows', from: 7 },
    { title: 'Keeping it small', from: 9 },
  ],
  illustration: DeferBlockIllustration,
  tryIt: [
    'Open DevTools, then Network, and refresh. Once the page settles, two small JavaScript files arrive together: the Interview questions and the chart. Both use `prefetch on idle`.',
    'Click `Show hourly`. The chart shows, no request goes out, and only `hourlyOpen` lights up in the graph.',
    'With Network still open, click `CSV`. One small JavaScript file arrives first: the exporter. Click again, and only your CSV file downloads.',
    'Pick another day, then switch to °F. The chart follows, because it reads `forecastDay`.',
    'Pick another city. The chart comes back by itself: the block is rebuilt with the new forecast, and `hourlyOpen()` is still `true`.',
    "Refresh, right-click the chart's file in Network and choose Block request URL. Refresh again and click `Show hourly`. The `@error` block shows instead.",
    'Open the Interview tab. Its questions use the same trick: `prefetch on idle`, then `when` you open the tab.',
  ],
  tryItHinglish: [
    'Open DevTools, then Network, and refresh. Page settle hote hi do chhoti JavaScript files saath aati hain: Interview questions aur chart. Dono `prefetch on idle` use karti hain.',
    'Click `Show hourly`. Chart dikhta hai, koi request nahi jaati, aur graph mein sirf `hourlyOpen` light up hota hai.',
    'With Network still open, click `CSV`. Pehle ek chhoti JavaScript file aati hai: exporter. Click again, aur sirf aapki CSV file download hoti hai.',
    'Pick another day, then switch to °F. Chart bhi follow karta hai, kyunki woh `forecastDay` read karta hai.',
    'Pick another city. Chart khud wapas aa jaata hai: block naye forecast ke saath rebuild hota hai, aur `hourlyOpen()` abhi bhi `true` hai.',
    "Refresh, right-click the chart's file in Network and choose Block request URL. Refresh again and click `Show hourly`. Ab chart ki jagah `@error` block dikhta hai.",
    'Open the Interview tab. Uske questions bhi same trick use karte hain: `prefetch on idle`, then `when` you open the tab.',
  ],
  code: [
    {
      file: 'weather-card.html',
      code: `@defer (
  when hourlyOpen();
  prefetch on idle
) {
  <app-hourly-chart
    [hours]="chosen.hours" />
} @placeholder {
  <button
    (click)="openHourlyChart()">
    Show hourly
  </button>
} @loading (
  after 100ms; minimum 500ms
) {
  <p>Drawing the hours…</p>
} @error {
  <p>It didn't download.</p>
}`,
    },
    {
      file: 'weather-card.ts',
      code: `imports: [
  // Only used inside @defer,
  // so it gets its own file.
  HourlyChart,
],

hourlyOpen = signal(false);

openHourlyChart() {
  this.lastAction.set({
    type: 'hourly',
  });
  this.hourlyOpen.set(true);
}`,
    },
    {
      file: 'open-meteo.ts',
      code: `// Every 3 hours is plenty
// for a small chart.
hourly: 'temperature_2m',
temporal_resolution: 'hourly_3',`,
    },
    {
      file: 'hourly-chart.ts',
      code: `export class HourlyChart {
  hours = input.required<
    HourReading[]
  >();

  levels = computed(() =>
    getLevels(
      this.hours().map(
        (hour) =>
          hour.temperature,
      ),
    ),
  );
}`,
    },
    {
      file: 'weather-card.ts (the CSV button)',
      code: `exporter = injectAsync(() =>
  import('./forecast-exporter')
    .then((file) =>
      file.ForecastExporter),
);

async downloadForecast() {
  // waits on the first click only
  const exporter =
    await this.exporter();
  exporter.downloadForecast(
    city.name,
    this.days(),
    this.unit(),
  );
}`,
    },
    {
      file: 'learn-panel.html (the Interview tab)',
      code: `@defer (
  when selectedTab() ===
    interviewTab;
  prefetch on idle
) {
  <app-interview-questions
    [questions]=
      "current.questions" />
}`,
    },
    {
      file: 'angular.json',
      code: `"budgets": [
  {
    "type": "initial",
    "maximumWarning": "750kB",
    "maximumError": "1MB"
  },
  {
    "type": "anyComponentStyle",
    "maximumWarning": "16kB",
    "maximumError": "24kB"
  }
]`,
    },
  ],
  oldWay: `@ViewChild('slot', {
  read: ViewContainerRef,
})
slot!: ViewContainerRef;

async openHourlyChart() {
  const file = await import(
    './hourly-chart'
  );
  const chart = this.slot
    .createComponent(
      file.HourlyChart,
    );
  chart.setInput(
    'hours', this.hours,
  );
}
// + loading, errors and clean-up
// by hand`,
  newWay: `@defer (when hourlyOpen()) {
  <app-hourly-chart
    [hours]="chosen.hours" />
} @placeholder {
  <button
    (click)="openHourlyChart()">
    Show hourly
  </button>
}`,
  questions: [
    {
      question: 'What does `@defer` do, and what actually gets deferred?',
      answer:
        'It ==moves what is inside the block into its own file==, and shows it when a trigger fires. The build does the split, so there is no `import()` to write.',
      points: [
        'Components, directives and pipes inside the block are deferred. They must be standalone, and nothing outside the block in the same file may use them.',
        'Whatever the `@placeholder` and `@loading` blocks use comes with the page, because those blocks have to show first.',
        'Anything those components use comes along into the same file, standalone or not.',
      ],
      trap: 'A `viewChild()` of the component, or using it outside the block in the same file, quietly puts it back in the first download. Nothing warns you.',
    },
    {
      question: 'Which trigger would you pick, and why?',
      answer:
        'It depends on ==how likely people are to need it==. Below the fold: `on viewport`. Behind a click: `when` or `on interaction`. Nice to have: `on idle`. Needed right after the first paint: `on immediate`.',
      points: [
        'Several triggers mean "whichever comes first", like `on viewport; on timer(5s)`.',
        '`on viewport`, `on interaction` and `on hover` watch the `@placeholder`, unless you name another element, like `on viewport(footer)`. That placeholder needs exactly one root element.',
        'Since v21, `on viewport` takes the options of an `IntersectionObserver`, like `rootMargin`. v22.3 added `scrollMargin`.',
      ],
      trap: '`on interaction` listens for `click` and `keydown`. Pressing Tab to leave the placeholder is a keydown too, so it opens the block.',
    },
    {
      question: 'What is the difference between the trigger and `prefetch`?',
      answer:
        'The trigger ==decides when the block shows==. `prefetch` only ==downloads the code early==, so the block is ready the moment its trigger fires.',
      points: [
        'Without `prefetch`, the download starts when the trigger fires, and people see `@loading` while it arrives.',
        'New in v22: the compiler warns when a block has a `prefetch` but no main trigger.',
      ],
      example: `@defer (
  on interaction;
  prefetch on idle
) {
  <app-hourly-chart />
}`,
      trap: 'Prefetching everything `on immediate`. Then it all downloads at the start again, just in more files.',
    },
    {
      question: 'What are `@placeholder`, `@loading` and `@error` for?',
      answer:
        '`@placeholder` shows ==before the trigger fires==, `@loading` while the file downloads, and `@error` if it never arrives. All three are optional.',
      points: [
        '`@placeholder (minimum 500ms)` stays at least that long, so a fast download does not flash it away.',
        '`@loading (after 100ms; minimum 500ms)` waits 100 ms before it shows, so fast downloads skip it. Once it shows, it stays at least 500 ms, so it never flickers.',
        'Give the placeholder the same size as the real content, or the page jumps when it arrives.',
      ],
      trap: 'Everything in those three blocks is in the first download, so a heavy spinner component defeats the point.',
    },
    {
      question: 'Can a `@defer` block go back to its placeholder?',
      answer:
        'No. ==Once its content shows, it stays==, even if the `when` condition turns false again. To remove it, wrap the block in `@if`.',
      points: [
        'If an `@if` removes the block and brings it back, it starts again at the placeholder. The file is already downloaded, so a true `when` shows the content at once.',
        'That is what happens to our chart when you pick a city: the forecast reloads, the block is rebuilt, and `hourlyOpen()` is still `true`.',
      ],
      trap: 'Expecting `when` to work like `@if`. It is a trigger, not a switch.',
    },
    {
      question: 'Does `@defer` delay data as well as code?',
      answer:
        'Only data the deferred component loads itself. ==Its constructor runs only when the block shows==, so its resources, requests and effects wait too. Data the parent passes in is already there.',
      points: [
        'Our chart gets its hours with the forecast, for about 0.2 kB more per city. That is cheaper than a second request.',
        'If the chart loaded its own data with an `httpResource()`, that request would wait for the click too.',
      ],
      trap: 'A service that something outside the block injects is still in the first download. `@defer` cannot help there. That is the job of `injectAsync()`.',
    },
    {
      question: 'How do you test a component with a `@defer` block?',
      answer:
        'By default, ==blocks in tests behave like in the browser==: fire the trigger and wait. Our test clicks `Show hourly`, then `await fixture.whenStable()` waits for the file.',
      points: [
        '`DeferBlockBehavior.Manual` lets you show each state yourself: placeholder, loading, complete or error. `under-the-hood.spec.ts` uses it to check the error message of the What just happened tab.',
      ],
      example: `const manual =
  DeferBlockBehavior.Manual;
TestBed
  .configureTestingModule({
    deferBlockBehavior:
      manual,
  });
const blocks =
  await fixture
    .getDeferBlocks();
await blocks[0].render(
  DeferBlockState.Complete,
);`,
      trap: 'With `Manual`, triggers do nothing. A test that clicks the placeholder sees nothing happen, and it is easy to think the app is broken.',
    },
    {
      question: 'How do you find out what makes your first download big?',
      answer:
        "`ng build` lists the first download and every lazy file. For the details, build with `--stats-json` and ==drop the file into esbuild's bundle analyzer==.",
      points: [
        'Ours is 690 kB, or about 151 kB compressed. Angular, Material and the router are most of it. Our own code is about a quarter.',
        "Budgets in `angular.json` turn the numbers into a rule. Ours warn at 750 kB for the first download, and at 16 kB for one component's styles.",
        'Compare two builds before you believe a guess. That is how we found the 1.6 kB that `prefetch on hover` cost.',
      ],
      illustration: BundleSizesIllustration,
      trap: 'Watching only the compressed size. The browser still has to read and run every byte of the raw size.',
    },
    {
      question: 'When would you not use `@defer`?',
      answer:
        'For anything ==on screen when the page opens==: it arrives late and pushes the page around. And for tiny things, because the first `@defer` adds about 11 kB of Angular code, so it has to save more than that.',
      points: [
        'The weather card is not deferred, because almost everyone sees it straight away.',
        'Later blocks reuse that code, so the second `@defer` costs much less than the first.',
      ],
      trap: 'Deferring the biggest thing on the first screen. The first download gets smaller, but the page feels slower.',
    },
    {
      question: 'What is new in v22 for lazy loading?',
      answer:
        '`injectAsync()` ==loads a service only when you need it==. `on idle(500)` waits for a quiet moment, but no longer than 500 ms.',
      points: [
        'Our `CSV` button uses it with no `prefetch`. Downloads are rare, and a few milliseconds of waiting after a click is fine.',
        'We measured it. The exporter is 0.7 kB, and `injectAsync()` added about as much Angular code to the first download. A draw. Save it for big services, like a PDF or Excel library.',
        "`injectAsync()` only works with services that provide themselves, with `@Service()` or `providedIn: 'root'`.",
        '`provideIdleServiceWith()` lets you change what "idle" means, for both `on idle` and `onIdle`.',
        'If you use SSR, incremental hydration is now the default, so blocks can use `hydrate on viewport` and friends.',
      ],
      example: `// To fetch it early instead:
exporter = injectAsync(
  () =>
    import(
      './forecast-exporter'
    ).then((file) =>
      file.ForecastExporter),
  { prefetch: onIdle },
);`,
      trap: 'Calling `injectAsync()` inside a click handler. Like `inject()`, it has to run in an injection context, such as a field.',
    },
  ],
};
