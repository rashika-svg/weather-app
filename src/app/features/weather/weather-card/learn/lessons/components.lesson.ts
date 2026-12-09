import { BindingIllustration } from '@shared/learn/illustrations/binding-illustration';
import { BootstrapIllustration } from '@shared/learn/illustrations/bootstrap-illustration';
import { HostIllustration } from '@shared/learn/illustrations/host-illustration';
import { StandaloneIllustration } from '@shared/learn/illustrations/standalone-illustration';
import { Lesson } from '@shared/learn/lesson.model';

export const LESSON: Lesson = {
  step: 1,
  title: 'Components',
  summary: 'Components went standalone. NgModules got a farewell cake and a gold watch.',
  illustration: StandaloneIllustration,
  points: [
    '==Standalone is the default== since v19. Writing `standalone: true` today is like printing your emails "just in case".',
    "`imports` is the bouncer's list. A tag that is not on it does not get in: the build fails with NG8001.",
    'Template fields are `protected`: the template can see them, other classes cannot. A VIP door, not an open house.',
    'v22 makes new components `OnPush` by default: they refresh ==when a signal or input they use changes==, not every time someone sneezes.',
    '==Zoneless is the default== too. No zone.js monkey-patching every `setTimeout` on the planet.',
  ],
  hinglish: [
    'v19 se ==standalone hi default hai==. Aaj `standalone: true` likhna is like printing your emails "just in case".',
    "`imports` is the bouncer's list. Jo tag ismein nahi hai, woh template mein use nahi ho sakta: build NG8001 se fail ho jaata hai.",
    'Template fields `protected` hote hain: template unhe dekh sakta hai, doosri classes nahi. A VIP door, not an open house.',
    'v22 mein naye components by default `OnPush` hain: woh refresh hote hain ==jab unka signal ya input change ho==, not every time someone sneezes.',
    '==Zoneless bhi default hai==. No zone.js monkey-patching every `setTimeout` on the planet.',
  ],
  groups: [
    { title: 'Standalone components', from: 0 },
    { title: 'Change detection', from: 3 },
  ],
  tryIt: [
    'Hover the big temperature and wait. That tooltip with the current weather comes from a `[title]` property binding.',
    'Inspect the card. Those odd `_ngcontent-…` attributes are Angular fencing in your styles, so `.city-name` cannot leak out.',
    'Search `package.json` for zone.js. Go on, we will wait. (It is not there.)',
  ],
  tryItHinglish: [
    'Hover the big temperature and wait. Current weather wala tooltip ek `[title]` property binding se aata hai.',
    'Inspect the card. Woh ajeeb `_ngcontent-…` attributes aapke styles ke around Angular ki fence hain, toh `.city-name` bahar leak nahi ho sakta.',
    'Search `package.json` for zone.js. Go on, we will wait. (Woh wahan hai hi nahi.)',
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
        'A standalone component ==lists its own dependencies== in `imports`. No central module has to know it exists, so every component is self-contained and easy to tree-shake.',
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
        '`{{ }}` writes text. `[ ]` ==sets a DOM property with its real type==: boolean, number, object, whatever you hand it.',
      points: ['Showing text? `{{ }}`.', 'Setting `title`, `src` or `disabled`? `[ ]`.'],
      trap: '`disabled="{{ false }}"` hands the DOM the string "false". Any non-empty string is truthy, so congratulations: your button is now disabled. Write `[disabled]="false"`.',
    },
    {
      question: 'What happens if you forget to add a component to `imports`?',
      answer:
        'The bouncer stops it at the door: ==the build fails==, loudly and helpfully. We tried it so you do not have to:',
      example: `✘ [ERROR] NG8001:
'app-weather-card' is not a known element
  Error occurs in the template
  of component App.`,
    },
    {
      question: 'What is `:host`, and why can my styles not leak?',
      illustration: HostIllustration,
      answer:
        "`:host` ==targets the component's own element==, `<app-weather-card>`. With the default emulated encapsulation, Angular stamps unique `_ngcontent` attributes on your elements and rewrites your selectors to match them.",
      points: [
        '`.city-name` in this file cannot touch any other `.city-name`.',
        'Need to escape the fence? Use global `styles.scss`, or `ViewEncapsulation.None` if you enjoy chaos.',
      ],
    },
  ],
};
