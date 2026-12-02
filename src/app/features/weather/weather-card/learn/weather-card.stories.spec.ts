import { ActionStory } from '@shared/learn/lesson.model';
import { WEATHER_GRAPH } from './weather-card.graph';
import {
  createCityStory,
  createDayStory,
  createHourlyStory,
  createRefreshStory,
  createSearchStory,
  createUnitStory,
} from './weather-card.stories';

const getRow = (story: ActionStory, name: string) =>
  story.changes.find((item) => item.name === name);
const city = { from: 'London', to: 'Paris', fromDay: 3, fromTemperature: 14 };

describe('createUnitStory', () => {
  it('names the button that was clicked and the method that ran', () => {
    const story = createUnitStory(14, 'F');
    expect(story.action).toBe('You switched to °F');
    expect(story.handler).toBe('toggleUnit()');
  });

  it('remembers the unit and temperature from before the click', () => {
    expect(getRow(createUnitStory(14, 'F'), 'unit')).toMatchObject({ was: '°C' });
    expect(getRow(createUnitStory(14, 'F'), 'temperature')).toMatchObject({ was: 14 });
    expect(getRow(createUnitStory(14, 'C'), 'unit')).toMatchObject({ was: '°F' });
    expect(getRow(createUnitStory(14, 'C'), 'temperature')).toMatchObject({ was: 57 });
  });

  it('converts the days without asking the server', () => {
    const story = createUnitStory(14, 'F');
    expect(getRow(story, 'days')?.idle).toBeFalsy();
    expect(getRow(story, 'forecastDay')?.idle).toBeFalsy();
    expect(getRow(story, 'forecast')).toMatchObject({ idle: true });
  });
});

describe('createCityStory', () => {
  it('shows the city signal changing', () => {
    expect(getRow(createCityStory(city, 'loading', undefined), 'city')).toMatchObject({
      was: 'London',
    });
  });

  it('puts the city in the link, and leaves your location alone', () => {
    const story = createCityStory(city, 'loading', undefined);
    expect(getRow(story, 'cityInLink')?.note).toContain('`equal`');
    expect(getRow(story, 'here')).toMatchObject({ idle: true });
  });

  it('shows the request in flight, then landing', () => {
    expect(getRow(createCityStory(city, 'loading', undefined), 'forecast')).toMatchObject({
      was: 'resolved',
    });
    expect(getRow(createCityStory(city, 'resolved', 18), 'forecast')).toMatchObject({
      was: 'loading',
    });
    expect(getRow(createCityStory(city, 'resolved', 18), 'temperature')).toMatchObject({ was: 14 });
  });

  it('resets the linked day back to today, or says it had nothing to do', () => {
    expect(getRow(createCityStory(city, 'resolved', 18), 'selectedDay')).toMatchObject({ was: 3 });
    expect(
      getRow(createCityStory({ ...city, fromDay: 0 }, 'resolved', 18), 'selectedDay'),
    ).toMatchObject({
      idle: true,
    });
  });

  it('fetches the air quality side by side with the forecast', () => {
    const story = createCityStory(city, 'loading', undefined, 'loading');
    expect(getRow(story, 'air')).toMatchObject({ was: 'resolved' });
    expect(getRow(story, 'air')?.note).toContain('side by side');
    expect(getRow(createCityStory(city, 'resolved', 18, 'resolved'), 'air')).toMatchObject({
      was: 'loading',
    });
  });

  it('shows the effect writing the tab title', () => {
    expect(getRow(createCityStory(city, 'resolved', 18), 'title')).toMatchObject({
      was: 'London · Weather App',
    });
  });

  it('explains errors as just another status', () => {
    const story = createCityStory({ ...city, to: 'Atlantis' }, 'error', undefined);
    expect(getRow(story, 'errorMessage')).toMatchObject({ was: 'undefined' });
    expect(story.whyItMatters).toContain('hasValue()');
    expect(getRow(createCityStory(city, 'resolved', 18), 'errorMessage')).toMatchObject({
      idle: true,
    });
  });
});

describe('createDayStory', () => {
  const story = createDayStory({ from: 0, to: 2, fromLabel: 'Today', toLabel: 'Sun' });

  it('shows the linked signal being set by hand', () => {
    expect(story.action).toBe('You picked Sun');
    expect(getRow(story, 'selectedDay')).toMatchObject({ was: 0 });
    expect(getRow(story, 'forecastDay')).toMatchObject({ was: 'Today' });
  });

  it('shows that no new request was made', () => {
    expect(getRow(story, 'forecast')).toMatchObject({ idle: true });
  });
});

describe('createRefreshStory', () => {
  it('shows reloading, then resolved', () => {
    expect(getRow(createRefreshStory('reloading'), 'forecast')).toMatchObject({ was: 'resolved' });
    expect(getRow(createRefreshStory('resolved'), 'forecast')).toMatchObject({ was: 'reloading' });
    expect(getRow(createRefreshStory('resolved'), 'city')).toMatchObject({ idle: true });
  });
});

describe('createSearchStory', () => {
  const typed = { from: 'Be', to: 'Ber' };

  it('names what you typed', () => {
    expect(createSearchStory(typed, 'loading', 'loading', 0).action).toBe('You typed "Ber"');
    expect(createSearchStory({ from: 'Ber', to: '' }, 'resolved', 'idle', 0).action).toBe(
      'You cleared the search',
    );
  });

  it('shows the query changing on every key', () => {
    expect(getRow(createSearchStory(typed, 'loading', 'loading', 0), 'query')).toMatchObject({
      was: '"Be"',
    });
  });

  it('shows the debounce waiting for a pause', () => {
    const term = getRow(createSearchStory(typed, 'loading', 'loading', 0), 'searchTerm');
    expect(term?.idle).toBeFalsy();
    expect(term?.note).toContain('300 ms');
  });

  it('counts the places once the pause is over', () => {
    expect(getRow(createSearchStory(typed, 'resolved', 'resolved', 3), 'places')?.note).toContain(
      '3 places',
    );
  });

  it('explains an empty answer instead of asking you to pick one', () => {
    const note = getRow(createSearchStory(typed, 'resolved', 'resolved', 0), 'places')?.note;
    expect(note).not.toContain('Pick one');
    expect(note).toContain('`resolved`');
    expect(note).not.toContain('Karnataka');
  });

  it('stays idle for fewer than 2 letters', () => {
    const story = createSearchStory({ from: '', to: 'B' }, 'resolved', 'idle', 0);
    expect(getRow(story, 'places')).toMatchObject({ idle: true });
  });

  it('never touches the city', () => {
    expect(getRow(createSearchStory(typed, 'resolved', 'resolved', 3), 'city')).toMatchObject({
      idle: true,
    });
  });
});

describe('createHourlyStory', () => {
  it('names the button and the signal it set', () => {
    const story = createHourlyStory();
    expect(story.action).toBe('You opened the hourly chart');
    expect(story.handler).toBe('hourlyOpen.set(true)');
  });

  // The hours came with the forecast, so only the chart's code had to download.
  it('changes hourlyOpen, and nothing has to load again', () => {
    const story = createHourlyStory();
    expect(getRow(story, 'hourlyOpen')).toMatchObject({ was: 'false' });
    expect(getRow(story, 'forecastDay')).toMatchObject({ idle: true });
    expect(getRow(story, 'forecast')).toMatchObject({ idle: true });
  });
});

describe('every story', () => {
  it('only talks about boxes that are in the graph', () => {
    const boxes = new Set(WEATHER_GRAPH.map((node) => node.id));
    const stories = [
      createUnitStory(14, 'F'),
      createCityStory(city, 'loading', undefined),
      createCityStory(city, 'error', undefined),
      createDayStory({ from: 0, to: 2, fromLabel: 'Today', toLabel: 'Sun' }),
      createRefreshStory('reloading'),
      createSearchStory({ from: 'Be', to: 'Ber' }, 'resolved', 'resolved', 3),
      createHourlyStory(),
    ];
    const unknown = stories
      .flatMap((story) => story.changes.map((change) => change.name))
      .filter((name) => !boxes.has(name));
    expect(unknown).toEqual([]);
  });
});
