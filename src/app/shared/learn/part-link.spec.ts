import { createPartParams, getPartFromLink } from './part-link';

describe('getPartFromLink', () => {
  it('turns the number in the link into a position, counting from 1', () => {
    expect(getPartFromLink('1', 5)).toBe(0);
    expect(getPartFromLink('5', 5)).toBe(4);
  });

  it('opens the summary when the link says so', () => {
    expect(getPartFromLink('summary', 5)).toBe('summary');
  });

  it('opens part 1 for a missing, impossible or doubled part', () => {
    for (const value of [undefined, '0', '-1', '2.5', 'abc', '9', '', ['2', '3']]) {
      expect(getPartFromLink(value, 5), String(value)).toBe(0);
    }
  });
});

describe('createPartParams', () => {
  it('names the part from 1, and the summary by name', () => {
    expect(createPartParams(1)).toEqual({ part: '2' });
    expect(createPartParams('summary')).toEqual({ part: 'summary' });
  });

  it('leaves part 1 out of the link, because it opens anyway', () => {
    expect(createPartParams(0)).toEqual({ part: null });
  });
});
