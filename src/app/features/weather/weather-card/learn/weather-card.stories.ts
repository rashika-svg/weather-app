import { ResourceStatus } from '@angular/core';
import { ActionStory } from '@shared/learn/lesson.model';
import { convertTemperature, Unit } from '@shared/utils/temperature';
import { getTabTitle } from '../../utils/labels';

// Every button on the weather card tells the signal graph what just happened.
export type WeatherAction =
  | { type: 'unit' }
  | ({ type: 'city' } & CityChange)
  | ({ type: 'day' } & DayChange)
  | ({ type: 'search' } & SearchChange)
  | { type: 'refresh' }
  | { type: 'hourly' }
  | { type: 'download' }
  | { type: 'placeForm' }
  | ({ type: 'save' } & SaveChange)
  | ({ type: 'remove' } & RemoveChange)
  | { type: 'closeForm' }
  | { type: 'refuse'; reason: string };

// The compiler checks this list is complete, so a lesson can only wait for an action that exists.
const ACTION_TYPES: Record<WeatherAction['type'], true> = {
  unit: true,
  city: true,
  day: true,
  search: true,
  refresh: true,
  hourly: true,
  download: true,
  placeForm: true,
  save: true,
  remove: true,
  closeForm: true,
  refuse: true,
};
export const WEATHER_ACTION_TYPES = Object.keys(ACTION_TYPES);

// `from` is the list of nicknames before the click.
export interface SaveChange {
  nickname: string;
  cityName: string;
  from: string[];
}

export interface RemoveChange {
  nickname: string;
  from: string[];
}

export interface SearchChange {
  from: string;
  to: string;
}

export interface CityChange {
  from: string;
  to: string;
  fromDay: number;
  fromTemperature: number | undefined;
}

export interface DayChange {
  from: number;
  to: number;
  fromLabel: string;
  toLabel: string;
}

// `unit` is the value AFTER the click, so the old values are the opposite ones.
export function createUnitStory(celsius: number, unit: Unit): ActionStory {
  const oldUnit: Unit = unit === 'C' ? 'F' : 'C';

  return {
    action: `You switched to °${unit}`,
    handler: 'toggleUnit()',
    changes: [
      {
        name: 'unit',
        was: `°${oldUnit}`,
        note: '`update()` flipped it, then the signal grabbed a megaphone: "I CHANGED!"',
      },
      {
        name: 'temperature',
        was: convertTemperature(celsius, oldUnit),
        note: 'It reads `unit`, so it recalculated. Nobody asked it to. It just knew.',
      },
      {
        name: 'days',
        note: 'Also reads `unit`, so all five tiles converted at once. Peer pressure, but useful.',
      },
      {
        name: 'forecastDay',
        note: 'Reads `days`, so it got the converted day for free. Second-hand news is still news.',
      },
      {
        name: 'forecast',
        idle: true,
        note: 'Not invited. `unit` is not read inside the URL function, so no request. The server keeps napping.',
      },
    ],
    whyItMatters:
      'The conversion happens locally, because `unit` is NOT read inside the URL function. Read it there and every °F click would become a network request.',
  };
}

const forecastNotes: Partial<Record<ResourceStatus, string>> = {
  loading: 'Spotted a new URL and fired a request. `value()` is `undefined` until it lands.',
  resolved:
    'The response landed and went through `parse`. Had an older request still been running, it would have been cancelled.',
  error: 'The API said no. `error()` has the reason, and reading `value()` now would throw.',
};

const waitingNotes: Partial<Record<ResourceStatus, string>> = {
  loading: 'Its forecast is loading, so it is `undefined` for a moment. Patience.',
  error: 'No data, nothing to show. It stays `undefined` and nobody crashes.',
};

const airNotes: Partial<Record<ResourceStatus, string>> = {
  loading:
    'Reads `city` too, so a second request went out side by side with the forecast. Two resources, one signal, zero coordination code.',
  resolved:
    'Landed on its own schedule. It never waits for the forecast, and the forecast never waits for it.',
  error: 'No air data for this place. The badge quietly steps aside.',
};

export function createCityStory(
  change: CityChange,
  status: ResourceStatus,
  temperature: number | undefined,
  airStatus: ResourceStatus = 'resolved',
): ActionStory {
  const failed = status === 'error';
  const waiting = waitingNotes[status];

  return {
    action: `You picked ${change.to}`,
    handler: 'city.set(...)',
    changes: [
      {
        name: 'city',
        was: change.from,
        note: 'The URL function reads it, so the request follows. Changing the city IS the request.',
      },
      {
        name: 'cityInLink',
        note: 'Look at the address bar: the pick went there too, and the router handed it straight back. `equal` saw the same city, so no second request.',
      },
      {
        name: 'here',
        idle: true,
        note: 'The link has a city, so its `params` are `undefined`. It stays `idle` and leaves your location alone.',
      },
      {
        name: 'title',
        was: getTabTitle(change.from),
        note: 'An `effect()` reads `city`, so it re-ran and wrote the new name into your browser tab. Look up!',
      },
      change.fromDay === 0
        ? {
            name: 'selectedDay',
            idle: true,
            note: 'Already on today, so the reset had nothing to do.',
          }
        : {
            name: 'selectedDay',
            was: change.fromDay,
            note: 'Its source is `city`, so it snapped back to today. A plain signal would still point at a day from the old city.',
          },
      {
        name: 'forecast',
        was: status === 'loading' ? 'resolved' : 'loading',
        note: forecastNotes[status] ?? 'Busy being a resource.',
      },
      {
        name: 'air',
        was: airStatus === 'loading' ? 'resolved' : 'loading',
        note: airNotes[airStatus] ?? 'Busy being a resource.',
      },
      {
        name: 'airQuality',
        note:
          airStatus === 'resolved'
            ? 'Turned the number into a word and a colour. Pure maths, no requests.'
            : '`undefined` until `air` lands, so the badge hides for a moment.',
      },
      failed
        ? {
            name: 'errorMessage',
            was: 'undefined',
            note: 'Reads `forecast.error()`, so now it holds the reason. The template shows it instead of crashing.',
          }
        : {
            name: 'errorMessage',
            idle: true,
            note: 'Got poked, checked `error()`, found the same `undefined` and skipped the work. Same value, so nothing re-renders.',
          },
      {
        name: 'temperature',
        was:
          change.fromTemperature === temperature
            ? undefined
            : (change.fromTemperature ?? 'undefined'),
        note: waiting ?? 'The data landed, so it recalculated by itself.',
      },
      {
        name: 'look',
        note: waiting ?? 'New weather code, so a new label, icon and sky colour.',
      },
      {
        name: 'days',
        note: waiting ?? 'Five fresh days, converted with whatever `unit` says.',
      },
      {
        name: 'forecastDay',
        note: 'Reads `selectedDay` and `days`, and follows whichever one moves. Loyal to both.',
      },
    ],
    whyItMatters: failed
      ? 'Errors are just another status. No try/catch in the template: check `hasValue()` or `error()` and show the right thing.'
      : 'No `subscribe`, no `switchMap`, no cleanup. The URL is a function of `city()`, and stale requests get cancelled for you.',
  };
}

export function createDayStory(change: DayChange): ActionStory {
  return {
    action: `You picked ${change.toLabel}`,
    handler: 'selectedDay.set(...)',
    changes: [
      {
        name: 'selectedDay',
        was: change.from,
        note: 'Still writable: `set()` works like on any signal. It only resets when `city` changes.',
      },
      {
        name: 'forecastDay',
        was: change.fromLabel,
        note: 'Reads `selectedDay`, so it switched to the new day.',
      },
      {
        name: 'forecast',
        idle: true,
        note: 'Not involved. Same URL, so no new request. The server can keep sleeping.',
      },
    ],
    whyItMatters:
      '`linkedSignal` is user choice plus an automatic reset. Without it you would write an effect that watches `city` and resets the day: more code, more timing bugs.',
  };
}

export function createRefreshStory(status: ResourceStatus): ActionStory {
  const done = status !== 'reloading';

  return {
    action: 'You clicked refresh',
    handler: 'forecast.reload()',
    changes: [
      {
        name: 'forecast',
        was: done ? 'reloading' : 'resolved',
        note: done
          ? 'Fresh data is in. The numbers never left the screen while it loaded.'
          : 'Same URL, asked again: the status is `reloading`, and the old `value()` stays on screen.',
      },
      {
        name: 'air',
        note: 'Reloaded too, in parallel. `refreshWeather()` calls `reload()` on both resources.',
      },
      {
        name: 'city',
        idle: true,
        note: 'Untouched. `reload()` is how you ask again without changing anything.',
      },
    ],
    whyItMatters:
      '`loading` throws the old value away, `reloading` keeps it. `isLoading()` is true for both, so use it for a progress bar, and `hasValue()` to decide whether to show the data.',
  };
}

const placesNotes: Partial<Record<ResourceStatus, string>> = {
  idle: 'Fewer than 2 letters, so the URL function returned `undefined`. No request. Idle and proud of it.',
  loading:
    '`chain()` saw `searchTerm` still waiting, so this waits too. Then it asks the geocoder.',
  error: 'The geocoder said no. The list stays empty and nothing crashes.',
};

export function createSearchStory(
  change: SearchChange,
  termStatus: ResourceStatus,
  placesStatus: ResourceStatus,
  found: number,
): ActionStory {
  const foundNote =
    found === 0
      ? 'Found nothing, and that still counts as `resolved`: `value()` is just `[]`. The geocoder is good, but it is not psychic.'
      : `Found ${found} ${found === 1 ? 'place' : 'places'}. Pick one and \`updateCity()\` sets \`city\`, which wakes up the rest of this graph.`;

  return {
    action: change.to ? `You typed "${change.to}"` : 'You cleared the search',
    handler: 'query.set(...)',
    changes: [
      {
        name: 'query',
        was: `"${change.from}"`,
        note: 'Set on every key press. Fast typists, this signal feels every single one.',
      },
      {
        name: 'searchTerm',
        note:
          termStatus === 'loading'
            ? 'Waiting for 300 ms of silence before passing the text on. Patience, but as a feature.'
            : 'You paused, so it passed the text on. One calm value instead of a storm of keys.',
      },
      placesStatus === 'idle'
        ? { name: 'places', idle: true, note: placesNotes.idle! }
        : {
            name: 'places',
            note:
              placesStatus === 'resolved'
                ? foundNote
                : (placesNotes[placesStatus] ?? 'Busy being a resource.'),
          },
      {
        name: 'city',
        idle: true,
        note: 'Untouched. Typing never changes the weather. Only picking a place does.',
      },
    ],
    whyItMatters:
      '`debounced()` turns a jumpy signal into a calm resource, and `chain()` makes the search wait for it. No `debounceTime`, no `switchMap`, no `subscribe`. Return `undefined` from the URL function and nothing is fetched at all.',
  };
}

export function createHourlyStory(): ActionStory {
  return {
    action: 'You opened the hourly chart',
    handler: 'hourlyOpen.set(true)',
    changes: [
      {
        name: 'hourlyOpen',
        was: 'false',
        note: '`@defer (when hourlyOpen())` was waiting for this, so it swapped the button for the chart. It flips only once: a `@defer` block never goes back.',
      },
      {
        name: 'forecastDay',
        idle: true,
        note: "Already had the day's eight readings. The chart just reads them, so nothing had to recalculate.",
      },
      {
        name: 'forecast',
        idle: true,
        note: 'No new request. The hours came with the forecast, for about 0.2 kB more. Only the code was missing.',
      },
    ],
    whyItMatters:
      '`@defer` delays code, not data. The button is in the first download, and the chart is not. `prefetch on idle` fetched the chart once the page was quiet, so by your click it was already there. Watch it in DevTools, under Network.',
  };
}

export function createDownloadStory(): ActionStory {
  return {
    action: 'You downloaded the forecast',
    handler: 'downloadForecast()',
    changes: [
      {
        name: 'days',
        idle: true,
        note: 'Read once to fill the file. Nothing changed, so nothing on screen had to update.',
      },
      {
        name: 'unit',
        idle: true,
        note: 'The file uses whatever it says: °F on screen means °F in the file.',
      },
      {
        name: 'forecast',
        idle: true,
        note: 'No new request. The file is made from data the card already has.',
      },
    ],
    whyItMatters:
      '`injectAsync()` downloaded `ForecastExporter` on your first click, with the CSV code inside it. Nobody pays for a button they never press. Click again, and it is already here.',
  };
}

// How the favourites box shows a list of nicknames: "Home, Office", or [] for none.
export function getPlaceNames(names: string[]): string {
  return names.length ? names.join(', ') : '[]';
}

export function createPlaceFormStory(): ActionStory {
  return {
    action: 'You opened the place form',
    handler: 'placeFormOpen.set(true)',
    changes: [
      {
        name: 'placeFormOpen',
        was: 'false',
        note: "`@defer (when placeFormOpen())` was waiting for this. The first time, the form's file downloads, with Signal Forms inside.",
      },
      {
        name: 'newPlace',
        idle: true,
        note: 'Handed to the form with `[(place)]`. Type a name and watch this box, not the form.',
      },
      {
        name: 'favourites',
        idle: true,
        note: "The form's `validate()` rule reads it, to say no to a name you already used. Reading is not changing.",
      },
    ],
    whyItMatters:
      'Signal Forms bring about 60 kB of Angular code. In the first download, that would break our 750 kB budget. Behind `@defer`, only the people who click the star download it.',
  };
}

export function createSaveStory(change: SaveChange): ActionStory {
  return {
    action: `You saved ${change.cityName} as ${change.nickname}`,
    handler: 'savePlace()',
    changes: [
      {
        name: 'favourites',
        was: getPlaceNames(change.from),
        note: '`update()` added the place to a new array. Push into the old one, and the signal would never notice.',
      },
      {
        name: 'storage',
        note: 'An effect that reads `favourites`, so it ran and wrote the list into localStorage. Reload the page: your place is still here.',
      },
      {
        name: 'newPlace',
        was: `"${change.nickname}"`,
        note: 'Emptied for the next place. The form never had a copy of its own to clean up.',
      },
      {
        name: 'placeFormOpen',
        was: 'true',
        note: 'Closed the form. Its file stays downloaded, so next time it opens at once.',
      },
      {
        name: 'city',
        idle: true,
        note: 'Read, never changed. You saved the place that is on screen.',
      },
    ],
    whyItMatters:
      '`submit()` marked the field as touched, checked every rule, and only then told the card to save. Try the same name twice: the `validate()` rule reads `favourites`, so it already knows.',
  };
}

export function createRemoveStory(change: RemoveChange): ActionStory {
  return {
    action: `You removed ${change.nickname}`,
    handler: 'removePlace(saved)',
    changes: [
      {
        name: 'favourites',
        was: getPlaceNames(change.from),
        note: '`update()` with `filter()`: a new array, minus one place. Same rule as adding.',
      },
      {
        name: 'storage',
        note: 'Ran again and wrote the shorter list. An effect never asks why something changed.',
      },
      {
        name: 'city',
        idle: true,
        note: 'Still here. Removing a favourite never moves you anywhere.',
      },
    ],
    whyItMatters:
      'Saving and removing never touch localStorage. They only change `favourites`, and the effect keeps storage in step. One place to get it right, instead of two.',
  };
}

export function createCloseFormStory(): ActionStory {
  return {
    action: 'You closed the place form',
    handler: 'placeFormOpen.set(false)',
    changes: [
      {
        name: 'placeFormOpen',
        was: 'true',
        note: 'The `@if` inside the `@defer` block removed the form. The block itself stays loaded: a one-way door.',
      },
      {
        name: 'newPlace',
        idle: true,
        note: 'Kept what you typed. The form is gone, but the data lives in the card, so opening it again brings it all back.',
      },
      {
        name: 'favourites',
        idle: true,
        note: 'Nothing saved, nothing changed.',
      },
    ],
    whyItMatters:
      'The card owns the data, and the form only borrows it. That is the big idea of Signal Forms: your signal is the one source of truth, not a copy hidden inside a `FormGroup`.',
  };
}

// Why Save said no, by the rule that failed.
const REFUSE_REASONS: Record<string, string> = {
  required:
    'Errors wait until a field is `touched()`, so nobody gets told off mid-typing. Pressing Save counts as touching every field, so now you see it.',
  taken:
    'Your `validate()` rule reads `favourites`, so it knew the name was taken before you pressed Save. All `submit()` had to do was show it and stop.',
};

export function createRefuseStory(reason: string): ActionStory {
  return {
    action: 'The rules said no',
    handler: 'submit(placeForm, …)',
    changes: [
      {
        name: 'placeFormOpen',
        idle: true,
        note: 'Still open, so you can fix the name. Saying no closes nothing.',
      },
      {
        name: 'newPlace',
        idle: true,
        note: 'Kept what you typed. Nothing was saved, so nothing was cleared.',
      },
      {
        name: 'favourites',
        idle: true,
        note: 'Untouched. `submit()` never ran the save.',
      },
    ],
    whyItMatters:
      REFUSE_REASONS[reason === 'blank' ? 'required' : reason] ??
      'A rule failed, so `submit()` showed the error and skipped the save. The action only runs when every rule passes.',
  };
}
