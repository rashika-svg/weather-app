import { WeatherLook } from '../models/weather-look';

// Open-Meteo uses WMO weather codes: 0 is clear sky, 95+ is thunder.
export function describeWeather(code: number, isDay = true): WeatherLook {
  const look = describeCode(code, isDay);
  return { ...look, sky: isDay ? look.sky : 'night' };
}

function describeCode(code: number, isDay: boolean): WeatherLook {
  if (code === 0) return { label: 'Clear', icon: isDay ? 'sunny' : 'clear_night', sky: 'clear' };
  if (code <= 2)
    return {
      label: 'Partly cloudy',
      icon: isDay ? 'partly_cloudy_day' : 'partly_cloudy_night',
      sky: 'clear',
    };
  if (code === 3) return { label: 'Cloudy', icon: 'cloud', sky: 'cloudy' };
  if (code <= 48) return { label: 'Fog', icon: 'foggy', sky: 'fog' };
  if (code <= 57) return { label: 'Drizzle', icon: 'rainy', sky: 'rain' };
  if (code <= 67) return { label: 'Rain', icon: 'rainy', sky: 'rain' };
  if (code <= 77) return { label: 'Snow', icon: 'weather_snowy', sky: 'snow' };
  if (code <= 82) return { label: 'Showers', icon: 'rainy', sky: 'rain' };
  if (code <= 86) return { label: 'Snow showers', icon: 'weather_snowy', sky: 'snow' };
  return { label: 'Thunderstorm', icon: 'thunderstorm', sky: 'storm' };
}
