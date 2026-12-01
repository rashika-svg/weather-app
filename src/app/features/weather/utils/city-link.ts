import { Params } from '@angular/router';
import { City } from '../models/city';

// Long enough for real place names, and short enough that a prank link can't fill the page.
const MAX_NAME_LENGTH = 80;

// The part of a link that remembers a city, like ?city=Mysuru&lat=12.31&lon=76.64
export function createCityParams(city: City): Params {
  return { city: city.name, lat: city.latitude, lon: city.longitude };
}

// Anyone can edit a link, so a missing or impossible value means "no city in this link".
export function getCityFromLink(city: unknown, lat: unknown, lon: unknown): City | undefined {
  const name = getText(city);
  const latitude = getCoordinate(lat, 90);
  const longitude = getCoordinate(lon, 180);

  if (!name || name.length > MAX_NAME_LENGTH) return undefined;
  if (latitude === undefined || longitude === undefined) return undefined;
  return { name, latitude, longitude };
}

// The region only helps you choose from the search list, so it doesn't count.
export function isSameCity(a: City | undefined, b: City | undefined): boolean {
  return a?.name === b?.name && a?.latitude === b?.latitude && a?.longitude === b?.longitude;
}

// ?lat=1&lat=2 gives a list instead of text. That counts as empty.
function getText(value: unknown): string {
  return typeof value === 'string' ? value.trim() : '';
}

// Empty text has its own check, because Number('') is 0, which is a real latitude.
function getCoordinate(value: unknown, limit: number): number | undefined {
  const text = getText(value);
  const degrees = text ? Number(text) : NaN;
  return Math.abs(degrees) <= limit ? degrees : undefined;
}
