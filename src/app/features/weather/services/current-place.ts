import { Service } from '@angular/core';
import { DEFAULT_CITY } from '../constants/default-city';
import { City } from '../models/city';
import { roundCoordinate } from '../utils/round-coordinate';

// Long enough to read the permission prompt, short enough not to wait forever if it is ignored.
const TEN_SECONDS = 10_000;
// A position this recent is fine to reuse, so the browser need not look again.
const TEN_MINUTES = 600_000;

// New in v22: @Service() is the short way to write @Injectable({ providedIn: 'root' }).
@Service()
export class CurrentPlace {
  private city?: Promise<City>;

  // Asks the browser only once per visit. After that, everyone gets the same answer.
  getCurrentCity(): Promise<City> {
    this.city ??= this.findCity();
    return this.city;
  }

  // Gives your location, or the default city if the browser says no, cannot tell, or takes too long.
  private findCity(): Promise<City> {
    return new Promise((resolve) => {
      const returnLocation = (position: GeolocationPosition) => resolve(createCity(position));
      const returnDefaultCity = () => resolve(DEFAULT_CITY);

      if (!navigator.geolocation) {
        returnDefaultCity();
        return;
      }

      // A Promise keeps its first answer and ignores the rest, so whoever is first wins.
      setTimeout(returnDefaultCity, TEN_SECONDS);
      navigator.geolocation.getCurrentPosition(returnLocation, returnDefaultCity, {
        maximumAge: TEN_MINUTES,
      });
    });
  }
}

function createCity(position: GeolocationPosition): City {
  return {
    name: 'Your location',
    latitude: roundCoordinate(position.coords.latitude),
    longitude: roundCoordinate(position.coords.longitude),
  };
}
