import { COVER } from './weather-card.cover';

describe('COVER', () => {
  it('is signed by the author, on the label like a real school notebook', () => {
    expect(COVER.label).toContainEqual({ name: 'Written by', value: 'Rashika Varshney' });
  });
});
