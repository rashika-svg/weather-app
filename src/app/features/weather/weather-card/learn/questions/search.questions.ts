import { InterviewQuestion } from '@shared/learn/lesson.model';

// Lesson 4's interview questions, downloaded by the interview page and by the lesson's summary.
export const QUESTIONS: InterviewQuestion[] = [
  {
    question: 'What does `debounced()` give back, and why a resource instead of a signal?',
    answer:
      'A `Resource`. While the source keeps changing it is `loading` and still holds the last settled value. Once the source is quiet for the wait time, it is `resolved` with the new value. A resource can say =="I am waiting"==, and a plain signal cannot.',
    points: [
      'It is experimental in v22, so the API may still change.',
      'The wait can also be a function that returns a promise, for custom timing.',
    ],
    trap: 'It is not `debounceTime` for signals. It does not drop values, it delays settling.',
  },
  {
    question: 'What happens to `places` while `searchTerm` is still `loading`?',
    answer:
      '`chain(searchTerm)` ==throws a special status== instead of returning a value, so `places` becomes `loading` too and sends no request. When `searchTerm` resolves, `chain` returns the text and the request goes out.',
  },
  {
    question: 'How do you stop `httpResource` from making a request?',
    answer:
      'Return `undefined` from the URL function. The resource goes `idle`, ==cancels anything in flight==, and `value()` is the `defaultValue`.',
    example: `httpResource(() =>
  ok ? url : undefined,
);`,
  },
  {
    question: 'What is `[(query)]` short for, and why did we not use it here?',
    answer:
      'It is `[query]` plus `(queryChange)`, wired to a `model()` input. We wrote the long form on purpose: the card needs to hear each change, so it can tell the story in the graph.',
    example: `<!-- short -->
<app-city-search [(query)]="query" />

<!-- long, same thing -->
<app-city-search
  [query]="query()"
  (queryChange)="query.set($event)"
/>`,
  },
  {
    question: 'Why does `CitySearch` not fetch the places itself?',
    answer:
      'It is a presentational component: ==inputs in, events out==. The card owns the data, so it is easy to test, easy to swap, and all the state sits in one place, the place the graph draws.',
    trap: 'The answer "because it is smaller" is not wrong, but interviewers want to hear "single owner of state".',
  },
  {
    question:
      'How do you turn a Promise, like the browser location, into something signals can read?',
    answer:
      'Wrap it in `resource({ loader })`. ==The loader returns the Promise==, and you get `status()`, `value()`, `hasValue()` and `isLoading()` like any other resource. `httpResource` is the same idea, made for HTTP.',
    points: [
      'Read a signal inside `params` and the loader runs again when it changes. With no params, it runs once.',
    ],
  },
  {
    question: 'Why is `city` a `linkedSignal` and not a `computed`?',
    answer:
      'A `computed` is ==read-only==, so the search could never change it. A `linkedSignal` takes its value from `here`, and still lets `set()` overwrite it when you pick a place.',
    trap: 'An `effect` that copies `here` into a `signal` also "works". Interviewers will ask why you did not use `linkedSignal`.',
  },
  {
    question: 'How do you load two things for the same input at the same time?',
    answer:
      'Give each ==its own resource that reads the same signal==. When `city` changes, both mark themselves dirty and both requests go out in parallel. Each one keeps its own status, so a slow air API never blocks the weather.',
    trap: 'Reaching for `forkJoin` first. You only need it when one screen really must wait for both, and then `computed` over both resources does the same job.',
  },
  {
    question: 'What is `@Service()`?',
    answer:
      'A v22 decorator that marks a class as a service and ==provides it at the root automatically==: the short form of `@Injectable({ providedIn: "root" })`. Pass `autoProvided: false` to provide it yourself.',
  },
  {
    question: 'How do you test a debounced search?',
    answer:
      'Type, check with `expectNone()` that no request went out yet, ==wait past the debounce==, call `TestBed.tick()`, then `expectOne()` the request and `flush()` an answer.',
    points: [
      'This app waits for real time, 350 ms. Fake timers work too, but real time is simpler to read.',
    ],
  },
];
