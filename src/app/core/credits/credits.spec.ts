import { vi } from 'vitest';
import { AUTHOR, showCredits } from './credits';

describe('credits', () => {
  afterEach(() => vi.restoreAllMocks());

  it('knows who built the app, and where to find more of their work', () => {
    expect(AUTHOR).toEqual({
      name: 'Rashika Varshney',
      profileUrl: 'https://github.com/rashika-svg',
    });
  });

  it('says hello in the console, with the name and the link', () => {
    const info = vi.spyOn(console, 'info').mockImplementation(() => undefined);
    showCredits();
    const message = info.mock.calls[0].join(' ');
    expect(message).toContain('Built by Rashika Varshney');
    expect(message).toContain('https://github.com/rashika-svg');
  });
});
