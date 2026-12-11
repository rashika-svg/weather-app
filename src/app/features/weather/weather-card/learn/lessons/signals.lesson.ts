import { SignalFlowIllustration } from '@shared/learn/illustrations/signal-flow-illustration';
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
};
