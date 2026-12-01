import { getPlacesUrl, parsePlaces } from './geocoding';

describe('getPlacesUrl', () => {
  it('asks Photon for up to 5 places, in English', () => {
    const url = new URL(getPlacesUrl('Berl'));
    expect(url.origin + url.pathname).toBe('https://photon.komoot.io/api/');
    expect(url.searchParams.get('q')).toBe('Berl');
    expect(url.searchParams.get('limit')).toBe('5');
    expect(url.searchParams.get('lang')).toBe('en');
  });

  it('only asks for real places, from villages up to states', () => {
    const url = new URL(getPlacesUrl('Berl'));
    expect(url.searchParams.get('osm_tag')).toBe('place');
    expect(url.searchParams.getAll('layer')).toEqual([
      'city',
      'district',
      'locality',
      'county',
      'state',
    ]);
  });
});

describe('parsePlaces', () => {
  // Photon answers in GeoJSON, where coordinates are [longitude, latitude].
  const createFeature = (properties: object, coordinates = [13.41, 52.52]) => ({
    geometry: { coordinates },
    properties,
  });

  it('turns each result into a city, latitude first', () => {
    const bengaluru = { name: 'Bengaluru', state: 'Karnataka', country: 'India' };
    expect(parsePlaces({ features: [createFeature(bengaluru, [77.59, 12.98])] })).toEqual([
      { name: 'Bengaluru', latitude: 12.98, longitude: 77.59, region: 'Karnataka, India' },
    ]);
  });

  it('rounds to about a kilometre, so links stay short', () => {
    const place = createFeature({ name: 'Mysuru' }, [76.6394, 12.3052]);
    expect(parsePlaces({ features: [place] })[0]).toMatchObject({
      latitude: 12.31,
      longitude: 76.64,
    });
  });

  it('works for a whole state, which has no state of its own', () => {
    const karnataka = createFeature({ name: 'Karnataka', country: 'India' }, [75.79, 14.96]);
    expect(parsePlaces({ features: [karnataka] })[0]).toMatchObject({
      name: 'Karnataka',
      region: 'India',
    });
  });

  it('skips a state that only repeats the place name', () => {
    const berlin = createFeature({ name: 'Berlin', state: 'Berlin', country: 'Germany' });
    expect(parsePlaces({ features: [berlin] })[0].region).toBe('Germany');
  });

  it('drops look-alikes that nobody could tell apart', () => {
    const koramangala = { name: 'Koramangala', state: 'Karnataka', country: 'India' };
    const raw = {
      features: [
        createFeature(koramangala, [77.62, 12.93]),
        createFeature(koramangala, [77.7, 13.2]),
      ],
    };
    expect(parsePlaces(raw)).toHaveLength(1);
  });

  it('returns no places when nothing matches', () => {
    expect(parsePlaces({ type: 'FeatureCollection', features: [] })).toEqual([]);
  });
});
