import { convertToFahrenheit, convertTemperature } from './temperature';

describe('convertToFahrenheit', () => {
  it.each([
    [0, 32],
    [100, 212],
    [-40, -40],
    [14, 57],
    [37, 99],
  ])('%i°C is %i°F', (celsius, fahrenheit) => {
    expect(convertToFahrenheit(celsius)).toBe(fahrenheit);
  });
});

describe('convertTemperature', () => {
  it('rounds Celsius for display', () => {
    expect(convertTemperature(2.5, 'C')).toBe(3);
    expect(convertTemperature(14.2, 'C')).toBe(14);
  });

  it('converts to Fahrenheit', () => {
    expect(convertTemperature(14, 'F')).toBe(57);
  });
});
