import { getFilterFromLink, getLessonFromLink } from './interview-link';

const STEPS = [1, 2, 3, 4, 5, 6, 7];

describe('getLessonFromLink', () => {
  it('reads a lesson that exists', () => {
    expect(getLessonFromLink('7', STEPS)).toBe(7);
  });

  // Anyone can edit a link, so anything else shows every topic.
  it.each([['99'], ['0'], ['-1'], ['2.5'], ['abc'], [''], [['7', '7']], [undefined]])(
    'shows every topic for %j',
    (value) => {
      expect(getLessonFromLink(value, STEPS)).toBeUndefined();
    },
  );
});

describe('getFilterFromLink', () => {
  it.each(['again', 'in-app', 'not-in-app'])('reads the %s filter', (filter) => {
    expect(getFilterFromLink(filter)).toBe(filter);
  });

  it.each([[undefined], ['all'], ['junk'], [['again']]])('shows them all for %j', (value) => {
    expect(getFilterFromLink(value)).toBe('all');
  });
});
