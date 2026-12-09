import { createTabParams, getTabFromLink } from './tab-link';

describe('getTabFromLink', () => {
  it('turns a tab name from the link into its position', () => {
    expect(getTabFromLink('learn')).toBe(0);
    expect(getTabFromLink('try-it')).toBe(1);
    expect(getTabFromLink('code')).toBe(2);
    expect(getTabFromLink('interview')).toBe(3);
  });

  it('opens Learn when the link has no tab, or one that does not exist', () => {
    expect(getTabFromLink(undefined)).toBe(0);
    expect(getTabFromLink('gossip')).toBe(0);
    expect(getTabFromLink('CODE')).toBe(0);
  });

  // ?tab=code&tab=interview gives a list instead of text.
  it('opens Learn when the link has the tab twice', () => {
    expect(getTabFromLink(['code', 'interview'])).toBe(0);
  });
});

describe('createTabParams', () => {
  it('names the tab in the link', () => {
    expect(createTabParams(1)).toEqual({ tab: 'try-it' });
    expect(createTabParams(3)).toEqual({ tab: 'interview' });
  });

  // null takes the tab out of the link, so the usual link stays short.
  it('leaves Learn out of the link, because it opens anyway', () => {
    expect(createTabParams(0)).toEqual({ tab: null });
  });
});
