import { describeAir } from './describe-air';

describe('describeAir', () => {
  it.each([
    [0, 'good', 'Good'],
    [50, 'good', 'Good'],
    [51, 'moderate', 'Moderate'],
    [101, 'sensitive', 'Unhealthy for sensitive groups'],
    [151, 'unhealthy', 'Unhealthy'],
    [201, 'very-unhealthy', 'Very unhealthy'],
    [301, 'hazardous', 'Hazardous'],
  ])('calls a US AQI of %i "%s"', (aqi, level, label) => {
    expect(describeAir(aqi)).toEqual({ aqi, level, label });
  });
});
