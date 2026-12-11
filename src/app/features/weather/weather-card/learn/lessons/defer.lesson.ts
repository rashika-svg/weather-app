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
};
