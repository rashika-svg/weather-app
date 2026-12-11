import { ExcelIllustration } from '@shared/learn/illustrations/excel-illustration';
import { LazyCachedIllustration } from '@shared/learn/illustrations/lazy-cached-illustration';
import { SetUpdateIllustration } from '@shared/learn/illustrations/set-update-illustration';
import { SignalBoxIllustration } from '@shared/learn/illustrations/signal-box-illustration';
import { SignalObservableIllustration } from '@shared/learn/illustrations/signal-observable-illustration';
import { ZoneSignalsIllustration } from '@shared/learn/illustrations/zone-signals-illustration';
import { InterviewQuestion } from '@shared/learn/lesson.model';

// Lesson 2's interview questions, downloaded by the interview page and by the lesson's summary.
export const QUESTIONS: InterviewQuestion[] = [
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
    answer: 'Excel rules: `signal()` is a cell you type into, `computed()` is ==a formula cell==.',
    points: [
      '`computed()` is read-only. There is no `set()`. Try it and TypeScript will roast you.',
      'It updates itself whenever a signal it reads changes.',
    ],
  },
  {
    question: '`set()` vs `update()`?',
    illustration: SetUpdateIllustration,
    answer: '`set()` replaces the value. `update()` ==calculates the new value from the old one==.',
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
];
