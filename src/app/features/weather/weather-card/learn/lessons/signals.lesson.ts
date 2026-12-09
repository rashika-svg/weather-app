import { ExcelIllustration } from '@shared/learn/illustrations/excel-illustration';
import { LazyCachedIllustration } from '@shared/learn/illustrations/lazy-cached-illustration';
import { SetUpdateIllustration } from '@shared/learn/illustrations/set-update-illustration';
import { SignalBoxIllustration } from '@shared/learn/illustrations/signal-box-illustration';
import { SignalFlowIllustration } from '@shared/learn/illustrations/signal-flow-illustration';
import { SignalObservableIllustration } from '@shared/learn/illustrations/signal-observable-illustration';
import { ZoneSignalsIllustration } from '@shared/learn/illustrations/zone-signals-illustration';
import { Lesson } from '@shared/learn/lesson.model';

export const LESSON: Lesson = {
  step: 2,
  title: 'Signals',
  summary:
    'A signal is a value with a megaphone. Change it, and everyone who reads it hears about it.',
  illustration: SignalFlowIllustration,
  points: [
    'Read it by calling it: `unit()`. Yes, it is a function. Yes, you will forget the brackets at least once.',
    '`set()` ==replaces the value==. `update()` works out the new value from the old one.',
    '`computed()` is ==lazy and memoized==: it does nothing until someone reads it, then caches the answer like a squirrel before winter.',
    'Angular knows which templates read which signals, so it ==refreshes only those components==. A scalpel, not a leaf blower.',
  ],
  hinglish: [
    'Value read karne ke liye use call karo: `unit()`. Yes, it is a function. Yes, you will forget the brackets at least once.',
    '`set()` ==value replace karta hai==. `update()` purani value se nayi value banata hai.',
    '`computed()` ==lazy aur memoized hai==: jab tak koi read na kare, kuch nahi karta, phir answer cache kar leta hai like a squirrel before winter.',
    'Angular ko pata hai kaunsa template kaunsa signal read karta hai, isliye ==sirf wahi components refresh hote hain==. A scalpel, not a leaf blower.',
  ],
  groups: [
    { title: 'Reading and writing', from: 0 },
    { title: 'Who reacts', from: 2 },
  ],
  tryIt: [
    'Click °F and watch the signal graph: `unit` lights up, then the wire carries it to `temperature` and `days`.',
    'Spot `forecast` during that click: dashed and quiet. It never reads `unit`, so it did nothing. Laziness, but make it a feature.',
    'Tap any box in the graph to hear its side of the story.',
  ],
  tryItHinglish: [
    'Click °F and watch the signal graph: `unit` light up hota hai, phir wire use `temperature` aur `days` tak le jaati hai.',
    'Spot `forecast` during that click: dashed aur quiet. Woh `unit` read hi nahi karta, toh usne kuch nahi kiya. Laziness, but make it a feature.',
    'Tap any box in the graph: har box apni side of the story sunata hai.',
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
        'A reactive box: it ==holds a value and remembers everyone who read it==. Change the value and they all get a ping.',
      points: ['Read it: `unit()`', "Change it: `unit.set('F')` or `unit.update(u => ...)`"],
    },
    {
      question: '`signal()` vs `computed()`?',
      illustration: ExcelIllustration,
      answer:
        'Excel rules: `signal()` is a cell you type into, `computed()` is ==a formula cell==.',
      points: [
        '`computed()` is read-only. There is no `set()`. Try it and TypeScript will roast you.',
        'It updates itself whenever a signal it reads changes.',
      ],
    },
    {
      question: '`set()` vs `update()`?',
      illustration: SetUpdateIllustration,
      answer:
        '`set()` replaces the value. `update()` ==calculates the new value from the old one==.',
      points: [
        'Reach for `update()` when the new value depends on the old one: toggles, counters, adding to a list.',
      ],
    },
    {
      question: 'Why `unit()` with brackets in the template?',
      answer:
        'Calling it does two jobs: it reads the value AND ==signs the template up as a reader==. No brackets, no tracking, and a very confused screen.',
      example: `{{ unit() }}  →  C            (right)
{{ unit }}    →  [Signal: C]  (wrong)

Angular warns: "unit is a function
and should be invoked: unit()"`,
    },
    {
      question: 'Is `computed()` lazy? Is it cached?',
      illustration: LazyCachedIllustration,
      answer:
        'Yes and yes. It is the coworker who ==only does the task when you check on it==, and then remembers the answer forever (or until something changes).',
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
        'Zoneless and OnPush are the defaults, so Angular ==no longer guesses what changed==. Signals tell it.',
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
        'A signal is ==a value right now==. An Observable is ==values over time==. One is a thermometer, the other is the weather forecast.',
      points: [
        'Signals: no subscribe, no unsubscribe, perfect for what is on screen.',
        'Observables: events, streams and fancy async choreography.',
        'Step 11 makes them friends with `toSignal()` and `rxResource()`.',
      ],
    },
  ],
};
