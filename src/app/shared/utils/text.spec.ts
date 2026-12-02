import { splitLead, splitText } from './text';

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

describe('splitLead', () => {
  // The first sentence is the key idea, so it can stand out from the rest.
  it('splits off the first sentence', () => {
    expect(splitLead('First idea. More detail. Even more.')).toEqual({
      lead: 'First idea.',
      detail: 'More detail. Even more.',
    });
  });

  it('ignores full stops inside code', () => {
    expect(splitLead('Call `a. b` now. Then go.').lead).toBe('Call `a. b` now.');
  });

  it('ends the first sentence at a question mark too', () => {
    expect(splitLead('Copying a signal? Use `computed`.').lead).toBe('Copying a signal?');
  });

  // One long sentence would be all lead, so it splits where the explanation starts.
  it('splits a single sentence at its first colon', () => {
    expect(splitLead('`computed()` is ==lazy==: it waits until someone reads it.')).toEqual({
      lead: '`computed()` is ==lazy==:',
      detail: 'it waits until someone reads it.',
    });
  });

  it('keeps a short single sentence whole', () => {
    expect(splitLead('Signals tell Angular what changed.')).toEqual({
      lead: 'Signals tell Angular what changed.',
      detail: '',
    });
  });
});
