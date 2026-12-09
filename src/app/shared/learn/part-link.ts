import { Params } from '@angular/router';

// Where you are in a lesson: a part, counted from 0, or the summary after the last one.
export type PartPosition = number | 'summary';

// Anyone can edit a link, so anything but a whole part number in range, or "summary", opens part 1.
export function getPartFromLink(value: unknown, count: number): PartPosition {
  if (value === 'summary') return 'summary';
  const part = typeof value === 'string' && /^\d+$/.test(value) ? Number(value) : 0;
  return part >= 1 && part <= count ? part - 1 : 0;
}

// The link counts parts from 1, like the page does. null takes part 1 out, because it opens anyway.
export function createPartParams(position: PartPosition): Params {
  if (position === 'summary') return { part: 'summary' };
  return { part: position > 0 ? String(position + 1) : null };
}
