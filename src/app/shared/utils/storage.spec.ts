import { vi } from 'vitest';
import { getSavedChoice, saveChoice } from './storage';

describe('storage', () => {
  beforeEach(() => localStorage.clear());
  afterEach(() => vi.restoreAllMocks());

  it('saves a choice and reads it back', () => {
    saveChoice('test-key', 'on');
    expect(getSavedChoice('test-key')).toBe('on');
  });

  it('reads nothing when nothing was saved', () => {
    expect(getSavedChoice('test-key')).toBeNull();
  });

  // Some private windows throw instead of saving.
  it('treats storage that throws as "nothing saved", and never crashes', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('blocked');
    });
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('blocked');
    });
    expect(() => saveChoice('test-key', 'on')).not.toThrow();
    expect(getSavedChoice('test-key')).toBeNull();
  });
});
