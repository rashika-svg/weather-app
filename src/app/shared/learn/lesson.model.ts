import { Type } from '@angular/core';

// Text fields can mark code with backticks, e.g. 'Read it with `unit()`'.
export interface InterviewQuestion {
  question: string;
  answer: string;
  points?: string[];
  illustration?: Type<unknown>;
  example?: string;
  trap?: string;
}

export interface Lesson {
  step: number;
  title: string;
  summary: string;
  points: string[];
  // The same points explained in Hinglish, in the same order. They show when the Hinglish switch is on.
  hinglish: string[];
  // Headings that split the points into a few groups, so the page isn't one long list.
  groups: PointGroup[];
  illustration?: Type<unknown>;
  tryIt: string[];
  code: CodeFile[];
  oldWay: string;
  newWay: string;
  questions: InterviewQuestion[];
}

// A heading over the points. Its group starts at point number `from` and runs until the next heading.
export interface PointGroup {
  title: string;
  from: number;
}

// What the menu needs. The lesson itself downloads when you open it.
export interface Topic {
  step: number;
  title: string;
  load: () => Promise<Lesson>;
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
