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
};
