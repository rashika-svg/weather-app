import { INTRO_STEPS } from './intro.steps';

describe('INTRO_STEPS', () => {
  // The four steps sit side by side, so a long line makes one column much taller than the rest.
  it('keeps each Hinglish line about as long as its English one', () => {
    for (const step of INTRO_STEPS) {
      expect(step.hinglish.length, step.title).toBeLessThanOrEqual(step.reason.length * 1.25);
    }
  });
});
