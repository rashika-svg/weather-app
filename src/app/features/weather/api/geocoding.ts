import { City } from '../models/city';
import { roundCoordinate } from '../utils/round-coordinate';

// Photon by Komoot searches OpenStreetMap, and unlike Nominatim it allows search-as-you-type.
const PHOTON_API = 'https://photon.komoot.io/api/';

// Villages up to states. Countries are left out: their weather would be one random spot.
const PLACE_TYPES = ['city', 'district', 'locality', 'county', 'state'];

// Photon answers in GeoJSON, where coordinates are [longitude, latitude].
interface PhotonFeature {
  geometry: { coordinates: [number, number] };
  properties: { name: string; state?: string; country?: string };
}

interface PhotonResponse {
  features: PhotonFeature[];
}

export function getPlacesUrl(name: string): string {
  // `osm_tag=place` keeps real places and drops look-alike shops, hotels and streams.
  const params = new URLSearchParams({ q: name, limit: '5', lang: 'en', osm_tag: 'place' });
  for (const type of PLACE_TYPES) params.append('layer', type);
  return `${PHOTON_API}?${params}`;
}

// Used as httpResource's `parse` option for the search suggestions.
export function parsePlaces(raw: unknown): City[] {
  const places = (raw as PhotonResponse).features.map(createCity);
  return removeLookAlikes(places);
}

function createCity({ geometry, properties }: PhotonFeature): City {
  const [longitude, latitude] = geometry.coordinates;
  return {
    name: properties.name,
    latitude: roundCoordinate(latitude),
    longitude: roundCoordinate(longitude),
    region: getRegion(properties),
  };
}

// "Karnataka, India". The state is skipped when it just repeats the name, like "Berlin, Berlin".
function getRegion({ name, state, country }: PhotonFeature['properties']): string {
  const parent = state === name ? undefined : state;
  return [parent, country].filter(Boolean).join(', ');
}

// Two villages with the same name and region look identical in a list, so keep the first.
function removeLookAlikes(places: City[]): City[] {
  const seen = new Set<string>();
  return places.filter((place) => {
    const label = `${place.name}, ${place.region}`;
    if (seen.has(label)) return false;
    seen.add(label);
    return true;
  });
}
