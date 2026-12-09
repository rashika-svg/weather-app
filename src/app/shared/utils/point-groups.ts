import { TabbedLesson } from '../learn/lesson.model';
import { splitLead } from './text';

export interface ShownPoint {
  lead: string;
  detail: string;
  inHinglish: boolean;
}

export interface ShownGroup {
  title: string;
  points: ShownPoint[];
}

// The Learn points under their headings, in the language the Hinglish switch asks for.
export function getPointGroups(lesson: TabbedLesson, inHinglish: boolean): ShownGroup[] {
  const texts = inHinglish ? lesson.hinglish : lesson.points;
  return lesson.groups.map((group, index) => {
    const end = lesson.groups[index + 1]?.from ?? texts.length;
    const points = texts.slice(group.from, end).map((text) => ({ ...splitLead(text), inHinglish }));
    return { title: group.title, points };
  });
}
