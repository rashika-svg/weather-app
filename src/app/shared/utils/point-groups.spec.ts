import { TabbedLesson } from '../learn/lesson.model';
import { getPointGroups } from './point-groups';

const lesson = {
  points: ['One. Detail one.', 'Two. Detail two.', 'Three. Detail three.'],
  hinglish: ['Ek. Detail ek.', 'Do. Detail do.', 'Teen. Detail teen.'],
  groups: [
    { title: 'Basics', from: 0 },
    { title: 'Gotchas', from: 2 },
  ],
} as unknown as TabbedLesson;

describe('getPointGroups', () => {
  it('puts each point under the heading before it', () => {
    const groups = getPointGroups(lesson, false);
    expect(groups.map((group) => group.title)).toEqual(['Basics', 'Gotchas']);
    expect(groups.map((group) => group.points.length)).toEqual([2, 1]);
  });

  it('splits each point into its key sentence and the rest', () => {
    expect(getPointGroups(lesson, false)[1].points[0]).toMatchObject({
      lead: 'Three.',
      detail: 'Detail three.',
    });
  });

  it('uses the Hinglish versions when the switch is on', () => {
    const point = getPointGroups(lesson, true)[0].points[1];
    expect(point).toMatchObject({ lead: 'Do.', detail: 'Detail do.', inHinglish: true });
  });
});
