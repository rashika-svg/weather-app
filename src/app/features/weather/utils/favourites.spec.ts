import { SavedPlace } from '../models/saved-place';
import {
  findSavedPlace,
  getNicknameError,
  getSavedPlaces,
  MAX_NICKNAME_LENGTH,
  savePlaces,
} from './favourites';

const KEY = 'weather-app-favourites';
const PARIS = { name: 'Paris', latitude: 48.85, longitude: 2.35 };
const HOME: SavedPlace = {
  nickname: 'Home',
  city: { name: 'Mysuru', latitude: 12.31, longitude: 76.64 },
};

describe('favourites', () => {
  beforeEach(() => localStorage.clear());

  describe('saving and loading', () => {
    it('saves the places and reads them back', () => {
      savePlaces([HOME, { nickname: 'Holiday', city: PARIS }]);
      expect(getSavedPlaces()).toEqual([HOME, { nickname: 'Holiday', city: PARIS }]);
    });

    it('starts with no places', () => {
      expect(getSavedPlaces()).toEqual([]);
    });

    // Anyone can edit storage in DevTools, so it gets the same checks as a link.
    it('skips places that were edited into nonsense', () => {
      localStorage.setItem(
        KEY,
        JSON.stringify([
          HOME,
          { nickname: '', city: PARIS },
          { nickname: 'Moon', city: { name: 'Moon', latitude: 400, longitude: 0 } },
          { nickname: 'x'.repeat(MAX_NICKNAME_LENGTH + 1), city: PARIS },
          { nickname: 'No city' },
          42,
          null,
        ]),
      );
      expect(getSavedPlaces()).toEqual([HOME]);
    });

    it('treats broken text as no places', () => {
      localStorage.setItem(KEY, '[{"nickname":');
      expect(getSavedPlaces()).toEqual([]);
      localStorage.setItem(KEY, '{"nickname":"Home"}');
      expect(getSavedPlaces()).toEqual([]);
    });
  });

  describe('findSavedPlace', () => {
    it('finds the saved place for the city on screen', () => {
      expect(findSavedPlace([HOME], { ...HOME.city })).toBe(HOME);
    });

    it('finds nothing for a city you never saved, or no city at all', () => {
      expect(findSavedPlace([HOME], PARIS)).toBeUndefined();
      expect(findSavedPlace([HOME], undefined)).toBeUndefined();
    });
  });

  describe('getNicknameError', () => {
    it('accepts a new name', () => {
      expect(getNicknameError('Office', [HOME])).toBeNull();
    });

    // `required` already says that an empty field needs a name.
    it('leaves an empty name to the required rule', () => {
      expect(getNicknameError('', [HOME])).toBeNull();
    });

    it('says no to a name that is only spaces', () => {
      expect(getNicknameError('   ', [HOME])).toMatchObject({ kind: 'blank' });
    });

    it('says no to a name you already used, whatever the case or spaces', () => {
      const error = getNicknameError(' hOME ', [HOME]);
      expect(error).toMatchObject({ kind: 'taken' });
      expect(error?.message).toContain('Home');
    });
  });
});
