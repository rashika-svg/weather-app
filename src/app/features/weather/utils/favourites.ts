import { getSavedChoice, saveChoice } from '@shared/utils/storage';
import { City } from '../models/city';
import { SavedPlace } from '../models/saved-place';
import { getCityFromLink, isSameCity } from './city-link';

const FAVOURITES_KEY = 'weather-app-favourites';

// Long enough for "Grandma's house", short enough to fit on a chip.
export const MAX_NICKNAME_LENGTH = 20;

// What came out of storage, before the checks. Every part may be missing or wrong.
interface StoredPlace {
  nickname?: unknown;
  city?: { name?: unknown; latitude?: unknown; longitude?: unknown };
}

export function getSavedPlaces(): SavedPlace[] {
  try {
    const saved: unknown = JSON.parse(getSavedChoice(FAVOURITES_KEY) ?? '[]');
    if (!Array.isArray(saved)) return [];
    return saved.map(readPlace).filter((place) => place !== undefined);
  } catch {
    return [];
  }
}

export function savePlaces(places: SavedPlace[]) {
  saveChoice(FAVOURITES_KEY, JSON.stringify(places));
}

export function findSavedPlace(places: SavedPlace[], city: City | undefined) {
  return city ? places.find((place) => isSameCity(place.city, city)) : undefined;
}

// The place form's own rule. An empty name is left to `required`, so it doesn't say the same thing twice.
export function getNicknameError(nickname: string, places: SavedPlace[]) {
  const name = nickname.trim().toLowerCase();
  if (nickname && !name) {
    return { kind: 'blank', message: "Spaces alone won't do. Try a word." };
  }
  const taken = places.find((place) => place.nickname.toLowerCase() === name);
  if (taken) {
    return { kind: 'taken', message: `You already have a place called ${taken.nickname}.` };
  }
  return null;
}

// Anyone can edit storage in DevTools, so each place gets the same checks as a link.
function readPlace(entry: StoredPlace | null): SavedPlace | undefined {
  const nickname = typeof entry?.nickname === 'string' ? entry.nickname.trim() : '';
  const city = getCityFromLink(
    entry?.city?.name,
    String(entry?.city?.latitude),
    String(entry?.city?.longitude),
  );
  if (!nickname || nickname.length > MAX_NICKNAME_LENGTH || !city) return undefined;
  return { nickname, city };
}
