import { Type } from '@angular/core';

// Text fields can mark code with backticks, e.g. 'Read it with `unit()`'.
export interface InterviewQuestion {
  question: string;
  answer: string;
  points?: string[];
  illustration?: Type<unknown>;
  example?: string;
  trap?: string;
  // Why this app doesn't use it. The question then gets a "Not in this app" tag.
  notInApp?: string;
  // It also shows in the lesson's summary, under "Check yourself".
  inNotebook?: boolean;
}

// Every lesson has these, whichever way it's taught.
interface LessonBase {
  step: number;
  title: string;
  summary: string;
  code: CodeFile[];
  oldWay: string;
  newWay: string;
}

// A lesson you do one part at a time, then revise from its summary.
export interface PartsLesson extends LessonBase {
  parts: LessonPart[];
}

// A lesson on the Learn, Try it, Code and Interview tabs.
export interface TabbedLesson extends LessonBase {
  points: string[];
  // The same points explained in Hinglish, in the same order. They show when the Hinglish switch is on.
  hinglish: string[];
  // Headings that split the points into a few groups, so the page isn't one long list.
  groups: PointGroup[];
  illustration?: Type<unknown>;
  tryIt: string[];
  // The same steps in Hinglish, in the same order. You still do the same things, so only the explaining changes.
  tryItHinglish: string[];
}

export type Lesson = TabbedLesson | PartsLesson;

export function isPartsLesson(lesson: Lesson): lesson is PartsLesson {
  return 'parts' in lesson;
}

// A text you read, in both languages. The Hinglish switch picks one.
export interface Bilingual {
  english: string;
  hinglish: string;
}

// How a part knows you did its task: you did an action, a graph box changed, or there's nothing to do.
export type PartTrigger = { action: string } | { box: string } | { nothing: true };

// A question to answer before the task. `correct` is the index of the right answer.
export interface PartGuess {
  question: Bilingual;
  answers: Bilingual[];
  correct: number;
}

// One thing to do in the app, and what it teaches once you've done it.
export interface LessonPart {
  // It stays in English, because it's what you do, not what you read.
  task: string;
  hint?: Bilingual;
  guess?: PartGuess;
  doneWhen: PartTrigger;
  // Only box and nothing parts have one. An action part names its "What just happened" story instead.
  result?: Bilingual;
  rule: Bilingual;
  code?: string;
  why?: Bilingual;
  illustration?: Type<unknown>;
}

// What a lesson can see of the app: your last action, its story's title, and every graph box's value.
export interface AppMoment {
  action: { type: string } | null;
  story?: string;
  values: Record<string, string>;
}

// A heading over the points. Its group starts at point number `from` and runs until the next heading.
export interface PointGroup {
  title: string;
  from: number;
}

// What the menu needs. The lesson itself downloads when you open it.
// Downloads a lesson's question file. Only the interview page, a summary and the Interview tab need it.
export type QuestionLoader = () => Promise<InterviewQuestion[]>;

export interface Topic {
  step: number;
  title: string;
  load: () => Promise<Lesson>;
  loadQuestions: QuestionLoader;
}

// The front of the lesson notebook.
export interface Cover {
  title: string;
  subtitle: string;
  icon: string;
  label: { name: string; value: string }[];
}

export interface CodeFile {
  file: string;
  code: string;
}

// Each kind has its own color: blue signals, green computeds, orange resources, purple effects.
export type SignalKind = 'signal' | 'linkedSignal' | 'computed' | 'resource' | 'effect';

// One box in the signal graph. It sits on a grid cell, and each id in `reads` becomes a wire into it.
export interface GraphNode {
  id: string;
  kind: SignalKind;
  row: number;
  column: number;
  reads: string[];
  code: string;
  about: string;
  shows?: string;
}

// What one click did, told by the boxes it touched.
export interface ActionStory {
  action: string;
  handler: string;
  changes: SignalChange[];
  whyItMatters: string;
}

// `was` is the value before the click. `idle` means the box was involved but had nothing to do.
export interface SignalChange {
  name: string;
  note: string;
  was?: string | number;
  idle?: boolean;
}
