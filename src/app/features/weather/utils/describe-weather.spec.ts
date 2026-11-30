import { describeWeather } from './describe-weather';

describe('describeWeather', () => {
  it.each([
    [0, true, 'Clear', 'sunny', 'clear'],
    [2, true, 'Partly cloudy', 'partly_cloudy_day', 'clear'],
    [3, true, 'Cloudy', 'cloud', 'cloudy'],
    [45, true, 'Fog', 'foggy', 'fog'],
    [53, true, 'Drizzle', 'rainy', 'rain'],
    [63, true, 'Rain', 'rainy', 'rain'],
    [73, true, 'Snow', 'weather_snowy', 'snow'],
    [81, true, 'Showers', 'rainy', 'rain'],
    [95, true, 'Thunderstorm', 'thunderstorm', 'storm'],
  ])('code %i (day: %s) looks like %s', (code, isDay, label, icon, sky) => {
    expect(describeWeather(code, isDay)).toEqual({ label, icon, sky });
  });

  it('uses night icons and a night sky after dark', () => {
    expect(describeWeather(0, false)).toEqual({
      label: 'Clear',
      icon: 'clear_night',
      sky: 'night',
    });
    expect(describeWeather(63, false).sky).toBe('night');
  });
});
