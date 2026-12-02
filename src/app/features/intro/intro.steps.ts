// The first four things to try. The joke stays in English. The Hinglish switch translates only the reason.
export interface IntroStep {
  title: string;
  joke: string;
  reason: string;
  hinglish: string;
}

export const INTRO_STEPS: IntroStep[] = [
  {
    title: 'Pick a city.',
    joke: 'The forecast and air quality load together, and nobody had to invite `forkJoin`.',
    reason:
      '`forecast` and `air` are both `httpResource()`, and both read `city`. Change it, and both fetch again. No `subscribe()`.',
    hinglish:
      '`forecast` aur `air` dono `httpResource()` hain, aur dono `city` read karte hain. City change karo, toh dono phir se fetch karte hain. `subscribe()` nahi chahiye.',
  },
  {
    title: 'Switch to °F.',
    joke: 'The temperatures change, but the server never finds out.',
    reason:
      '`temperature` reads `unit`, so it updates. `forecast` does not, so it sleeps through it.',
    hinglish:
      '`temperature` `unit` ko read karta hai, isliye update hota hai. `forecast` nahi karta, isliye sota rehta hai.',
  },
  {
    title: 'Pick another day, then another city.',
    joke: "You're back on today, because London's Thursday doesn't follow you to Tokyo.",
    reason:
      '`selectedDay` is a `linkedSignal()`: you can set it, and it resets when `city` changes.',
    hinglish:
      '`selectedDay` ek `linkedSignal()` hai: aap ise set kar sakte ho, aur `city` change hote hi yeh reset ho jaata hai.',
  },
  {
    title: 'Open a lesson.',
    joke: 'It only downloads now, because nobody reads the whole textbook on day one.',
    reason: '`import()` puts each lesson in its own file, downloaded the first time you open it.',
    hinglish:
      '`import()` har lesson ko apni file mein rakhta hai, jo lesson pehli baar kholne par download hoti hai.',
  },
];
