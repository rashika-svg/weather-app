import { getLevels, getLinePoints } from './hourly-line';

describe('getLevels', () => {
  it('puts the coldest reading at 0 and the warmest at 1', () => {
    expect(getLevels([4, 8, 6, 12])).toEqual([0, 0.5, 0.25, 1]);
  });

  // A flat day has no warmest hour, and dividing by zero helps nobody.
  it('puts every reading in the middle when they are all the same', () => {
    expect(getLevels([7, 7, 7])).toEqual([0.5, 0.5, 0.5]);
  });
});

describe('getLinePoints', () => {
  // The chart is 100 × 100. Each point sits in the middle of its column, warm at the top.
  it('places one point in the middle of each column', () => {
    expect(getLinePoints([0, 1, 0.5, 0.25])).toBe('12.5,100 37.5,0 62.5,50 87.5,75');
  });
});
