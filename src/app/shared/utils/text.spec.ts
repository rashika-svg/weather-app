import { splitText } from './text';

describe('splitText', () => {
  it('keeps plain text as one part', () => {
    expect(splitText('plain text')).toEqual([{ text: 'plain text', code: false }]);
  });

  it('marks the words between backticks as code', () => {
    expect(splitText('Read it with `unit()` now')).toEqual([
      { text: 'Read it with ', code: false },
      { text: 'unit()', code: true },
      { text: ' now', code: false },
    ]);
  });

  it('handles code at the start and end', () => {
    expect(splitText('`set()` or `update()`')).toEqual([
      { text: 'set()', code: true },
      { text: ' or ', code: false },
      { text: 'update()', code: true },
    ]);
  });

  it('returns nothing for empty text', () => {
    expect(splitText('')).toEqual([]);
  });
});
