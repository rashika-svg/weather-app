import { splitText } from './text';

describe('splitText', () => {
  it('keeps plain text as one part', () => {
    expect(splitText('plain text')).toEqual([{ text: 'plain text', kind: 'plain' }]);
  });

  it('marks the words between backticks as code', () => {
    expect(splitText('Read it with `unit()` now')).toEqual([
      { text: 'Read it with ', kind: 'plain' },
      { text: 'unit()', kind: 'code' },
      { text: ' now', kind: 'plain' },
    ]);
  });

  it('handles code at the start and end', () => {
    expect(splitText('`set()` or `update()`')).toEqual([
      { text: 'set()', kind: 'code' },
      { text: ' or ', kind: 'plain' },
      { text: 'update()', kind: 'code' },
    ]);
  });

  it('highlights the words between double equals signs', () => {
    expect(splitText('It is ==lazy and memoized==: `computed()`')).toEqual([
      { text: 'It is ', kind: 'plain' },
      { text: 'lazy and memoized', kind: 'highlight' },
      { text: ': ', kind: 'plain' },
      { text: 'computed()', kind: 'code' },
    ]);
  });

  it('leaves equals signs inside code alone', () => {
    expect(splitText('Compare with `a == b && b == c`')).toEqual([
      { text: 'Compare with ', kind: 'plain' },
      { text: 'a == b && b == c', kind: 'code' },
    ]);
  });

  it('returns nothing for empty text', () => {
    expect(splitText('')).toEqual([]);
  });
});
