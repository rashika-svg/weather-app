import { Location } from '@angular/common';
import { HttpTestingController } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By, Title } from '@angular/platform-browser';
import { provideRouter, Router, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { vi } from 'vitest';
import { routes } from '../../../app.routes';
import { PageTransition } from '../../../core/page-transition/page-transition';
import { CitySearch } from '../city-search/city-search';
import { DEFAULT_CITY } from '../constants/default-city';
import { City } from '../models/city';
import { CurrentPlace } from '../services/current-place';
import { ForecastExporter } from '../services/forecast-exporter';
import { getSavedPlaces, savePlaces } from '../utils/favourites';

const FORECAST_API = 'https://api.open-meteo.com/v1/forecast';
const GEOCODING_API = 'https://photon.komoot.io/api/';
const AIR_API = 'https://air-quality-api.open-meteo.com/v1/air-quality';

const createAir = (usAqi: number) => ({ current: { us_aqi: usAqi } });

// Real time, not fake timers: just past the 300 ms debounce.
const pauseTyping = () => new Promise((resolve) => setTimeout(resolve, 350));

// Every 3 hours, like the real answer. Each day starts at its low and warms up by a degree each time.
const HOURS = ['00:00', '03:00', '06:00', '09:00', '12:00', '15:00', '18:00', '21:00'];

function createHourly(dates: string[], lows: number[]) {
  return {
    time: dates.flatMap((date) => HOURS.map((hour) => `${date}T${hour}`)),
    temperature_2m: lows.flatMap((low) => HOURS.map((_, index) => low + index)),
  };
}

function createForecast(celsius: number) {
  const dates = ['2026-11-27', '2026-11-28', '2026-11-29', '2026-11-30', '2026-12-01'];
  const lows = [9, 7, 10, 6, -1];
  return {
    current: { temperature_2m: celsius, weather_code: 3, is_day: 1 },
    daily: {
      time: dates,
      weather_code: [3, 61, 0, 3, 71],
      temperature_2m_max: [15, 12, 18, 11, 2],
      temperature_2m_min: lows,
      precipitation_probability_max: [10, 80, 0, 20, 60],
    },
    hourly: createHourly(dates, lows),
  };
}

describe('WeatherCard', () => {
  let fixture: ComponentFixture<unknown>;
  let card: HTMLElement;
  let http: HttpTestingController;

  const getText = (selector: string) => card.querySelector(selector)?.textContent ?? '';

  // Finds a box in the signal graph by its name.
  const getGraphNode = (name: string) =>
    [...card.querySelectorAll('.graph-node')].find(
      (node) => node.querySelector('.node-id')?.textContent?.trim() === name,
    );
  const getNodeValue = (name: string) =>
    getGraphNode(name)?.querySelector('.node-value')?.textContent?.trim();

  // whenStable() waits for unanswered requests, so tick() runs effects and change detection right away.
  const updateView = () => TestBed.tick();

  // The router changes the link a moment later, so this waits for that first.
  async function updateLink() {
    await new Promise((resolve) => setTimeout(resolve));
    updateView();
  }

  const getLink = () => TestBed.inject(Router).url;

  // Opens a link with the app's real routes, like a visitor would.
  async function openLink(link: string) {
    // A real app listens for the Back button from the start, but the test harness doesn't.
    TestBed.inject(Router).setUpLocationChangeListener();
    const harness = await RouterTestingHarness.create(link);
    fixture = harness.fixture;
    card = harness.routeNativeElement!;
    updateView();
  }

  // Plays the browser's Back button.
  async function goBack() {
    TestBed.inject(Location).back();
    await updateLink();
  }

  // Plays the user picking a suggestion from the search.
  async function pickPlace(place: City) {
    const search = fixture.debugElement.query(By.directive(CitySearch))
      .componentInstance as CitySearch;
    search.picked.emit(place);
    await updateLink();
  }

  async function clickElementByText(selector: string, label: string) {
    [...card.querySelectorAll<HTMLElement>(selector)]
      .find((el) => el.textContent?.includes(label))!
      .click();
    updateView();
  }

  // Plays the part of Open-Meteo: answers the one request that should be waiting.
  async function answerForecast(body: object, latitude?: number) {
    updateView();
    const request = http.expectOne((req) => req.url.startsWith(FORECAST_API));
    if (latitude !== undefined) {
      expect(request.request.url).toContain(`latitude=${latitude}`);
    }
    request.flush(body);
    answerAir();
    await fixture.whenStable();
  }

  // Air quality loads next to every forecast, so most tests answer it quietly.
  function answerAir(body: object = createAir(42), init?: { status: number; statusText: string }) {
    http
      .match((req) => req.url.startsWith(AIR_API))
      .forEach((request) => request.flush(body, init));
  }

  async function rejectForecast(reason: string) {
    updateView();
    http
      .expectOne((req) => req.url.startsWith(FORECAST_API))
      .flush({ error: true, reason }, { status: 400, statusText: 'Bad Request' });
    answerAir({ error: true, reason }, { status: 400, statusText: 'Bad Request' });
    await fixture.whenStable();
  }

  // The browser's answer to "where am I?", given by each test when it is ready.
  let foundYou: (place: City) => void;
  let getCurrentCity: ReturnType<typeof vi.fn<() => Promise<City>>>;
  // Stands in for the real file download, which jsdom cannot do.
  let exporter: { downloadForecast: ReturnType<typeof vi.fn> };

  async function setLocation(place: City) {
    foundYou(place);
    await new Promise((resolve) => setTimeout(resolve));
    updateView();
  }

  beforeEach(() => {
    // Like the real service, it gives everyone the same answer.
    const answer = new Promise<City>((resolve) => (foundYou = resolve));
    getCurrentCity = vi.fn(() => answer);
    exporter = { downloadForecast: vi.fn() };
    TestBed.configureTestingModule({
      providers: [
        provideRouter(routes, withComponentInputBinding()),
        { provide: CurrentPlace, useValue: { getCurrentCity } },
        { provide: ForecastExporter, useValue: exporter },
      ],
    });
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  describe('finding where you are', () => {
    beforeEach(() => openLink('/lesson/1'));

    it('says it is looking, and asks for no weather yet', () => {
      expect(getText('.city-name')).toContain('Finding you…');
      expect(card.querySelector('.skeleton')).not.toBeNull();
      expect(getNodeValue('here')).toBe('loading');
      expect(getNodeValue('city')).toBe('undefined');
      http.expectNone((req) => req.url.startsWith(FORECAST_API));
    });

    it('shows the weather where you are', async () => {
      await setLocation({ name: 'Your location', latitude: 12.97, longitude: 77.59 });
      await answerForecast(createForecast(27), 12.97);
      expect(getText('.city-name')).toContain('Your location');
      expect(getText('.temperature')).toContain('27°C');
      expect(TestBed.inject(Title).getTitle()).toBe('Your location · Weather App');
    });

    it('never puts your own location in the link', async () => {
      await setLocation({ name: 'Your location', latitude: 12.97, longitude: 77.59 });
      await answerForecast(createForecast(27), 12.97);
      expect(getLink()).toBe('/lesson/1');
      expect(getNodeValue('cityInLink')).toBe('undefined');
    });

    it('keeps the place you picked, even if your location arrives later', async () => {
      await pickPlace({ name: 'Paris', latitude: 48.85, longitude: 2.35 });
      await setLocation({ name: 'Your location', latitude: 12.97, longitude: 77.59 });
      expect(getText('.city-name')).toContain('Paris');
      await answerForecast(createForecast(18), 48.85);
    });
  });

  it('keeps the weather when you open the notebook', async () => {
    await openLink('/lesson/0?city=Mysuru&lat=12.31&lon=76.64');
    await answerForecast(createForecast(26), 12.31);
    expect(getText('.temperature')).toContain('26°C');

    card.querySelector<HTMLElement>('.cover-open')!.click();
    await updateLink();
    await fixture.whenStable();
    expect(getLink()).toBe('/lesson/1?city=Mysuru&lat=12.31&lon=76.64');
    expect(card.querySelector('app-notebook-cover')).toBeNull();
    expect(getText('.temperature')).toContain('26°C');
    http.expectNone((req) => req.url.startsWith(FORECAST_API));
  });

  describe('opened from a link with a city', () => {
    it('shows that city, and never asks where you are', async () => {
      await openLink('/lesson/1?city=Mysuru&lat=12.31&lon=76.64');
      await answerForecast(createForecast(26), 12.31);
      expect(getText('.city-name')).toContain('Mysuru');
      expect(getText('.temperature')).toContain('26°C');
      expect(getNodeValue('cityInLink')).toBe('Mysuru');
      expect(getNodeValue('here')).toBe('idle');
      expect(getCurrentCity).not.toHaveBeenCalled();
    });

    it('keeps the city and its weather when you move to another lesson', async () => {
      await openLink('/lesson/1?city=Mysuru&lat=12.31&lon=76.64');
      await answerForecast(createForecast(26), 12.31);

      card.querySelector<HTMLElement>('.lesson-next')!.click();
      await updateLink();
      await fixture.whenStable();
      expect(getLink()).toBe('/lesson/2?city=Mysuru&lat=12.31&lon=76.64');
      expect(getText('.lesson-title')).toContain('Signals');
      expect(getText('.city-name')).toContain('Mysuru');
      http.expectNone((req) => req.url.startsWith(FORECAST_API));
    });

    describe('and a lesson tab', () => {
      const MYSURU_CODE_LINK = '/lesson/1?tab=code&city=Mysuru&lat=12.31&lon=76.64';
      const getSelectedTab = () => getText('app-learn-panel [role="tab"][aria-selected="true"]');

      it('opens that tab, so a refresh lands where you were', async () => {
        await openLink(MYSURU_CODE_LINK);
        await answerForecast(createForecast(26), 12.31);
        await fixture.whenStable();
        expect(getSelectedTab()).toContain('Code');
      });

      it('keeps the tab when you pick another city', async () => {
        await openLink(MYSURU_CODE_LINK);
        await answerForecast(createForecast(26), 12.31);
        await pickPlace({ name: 'Paris', latitude: 48.85, longitude: 2.35 });
        expect(getLink()).toBe('/lesson/1?tab=code&city=Paris&lat=48.85&lon=2.35');
        await answerForecast(createForecast(18), 48.85);
      });

      // Back undoes a lesson or a city, not every tab you peeked at.
      it('leaves tab clicks out of the Back button', async () => {
        await openLink('/lesson/1?city=Mysuru&lat=12.31&lon=76.64');
        await answerForecast(createForecast(26), 12.31);
        await pickPlace({ name: 'Paris', latitude: 48.85, longitude: 2.35 });
        await answerForecast(createForecast(18), 48.85);
        await fixture.whenStable();

        await clickElementByText('app-learn-panel [role="tab"]', 'Code');
        await updateLink();
        expect(getLink()).toBe('/lesson/1?city=Paris&lat=48.85&lon=2.35&tab=code');

        await goBack();
        await answerForecast(createForecast(26), 12.31);
        expect(getLink()).toBe('/lesson/1?city=Mysuru&lat=12.31&lon=76.64');
      });
    });

    it('finds where you are instead when the link is broken', async () => {
      await openLink('/lesson/1?city=Nowhere&lat=999&lon=abc');
      expect(getNodeValue('cityInLink')).toBe('undefined');
      await setLocation(DEFAULT_CITY);
      await answerForecast(createForecast(14), 51.51);
      expect(getText('.city-name')).toContain('London');
    });
  });

  describe('while the first forecast loads', () => {
    beforeEach(async () => {
      await openLink('/lesson/1');
      await setLocation(DEFAULT_CITY);
    });

    it('asks for the weather and the air quality side by side', async () => {
      updateView();
      const forecast = http.expectOne((req) => req.url.startsWith(FORECAST_API));
      const air = http.expectOne((req) => req.url.startsWith(AIR_API));
      expect(air.request.url).toContain('latitude=51.51');
      air.flush(createAir(130));
      forecast.flush(createForecast(14));
      await fixture.whenStable();
      expect(getText('app-air-badge')).toContain('Unhealthy for sensitive groups');
    });

    it('shows the city and a loading placeholder', async () => {
      expect(getText('.city-name')).toContain('London');
      expect(card.querySelector('.skeleton')).not.toBeNull();
      expect(card.querySelector('mat-progress-bar')).not.toBeNull();
      await answerForecast(createForecast(14));
    });

    it("saves the forecast's space, so the card does not jump when it lands", async () => {
      expect(card.querySelector('.forecast-space')).not.toBeNull();
      await answerForecast(createForecast(14));
      expect(card.querySelector('.forecast-space')).toBeNull();
    });
  });

  describe('with London loaded', () => {
    beforeEach(async () => {
      await openLink('/lesson/1');
      await setLocation(DEFAULT_CITY);
      await answerForecast(createForecast(14), 51.51);
    });

    it('shows the temperature in °C', () => {
      expect(getText('.temperature')).toContain('14°C');
      expect(card.querySelector('.skeleton')).toBeNull();
      expect(card.querySelector('mat-progress-bar')).toBeNull();
    });

    it('shows the air quality next to the weather', () => {
      expect(getText('app-air-badge')).toContain('AQI 42');
      expect(getText('app-air-badge')).toContain('Good');
      expect(getNodeValue('air')).toBe('42');
      expect(getNodeValue('airQuality')).toBe('42 · Good');
    });

    it('shows the condition as a tooltip', () => {
      expect(card.querySelector<HTMLElement>('.reading')?.title).toBe('Cloudy');
    });

    it('paints a sky that matches the weather', () => {
      expect(card.querySelector('.weather')?.getAttribute('data-sky')).toBe('cloudy');
    });

    it("shows today's high and low", () => {
      expect(getText('.high-low')).toContain('15°');
      expect(getText('.high-low')).toContain('9°');
    });

    describe('the tutorial layout', () => {
      const getTutorial = () => card.querySelector<HTMLElement>('.tutorial')!;
      const getLessonWidth = () => getTutorial().style.getPropertyValue('--lesson-width');
      const clickElement = (selector: string) => {
        card.querySelector<HTMLElement>(selector)!.click();
        updateView();
      };

      it('shows the lesson beside the live app, with no drawer to open', () => {
        expect(card.querySelector('.lesson-pane app-learn-panel')).not.toBeNull();
        // The card adds its own button to the lesson's title bar.
        expect(card.querySelector('app-learn-panel .pane-bar .lesson-widen')).not.toBeNull();
        expect(card.querySelector('.workspace .weather')).not.toBeNull();
        expect(card.querySelector('mat-sidenav')).toBeNull();
      });

      it('widens the lesson, and narrows it again', () => {
        expect(getLessonWidth()).toBe('34%');
        clickElement('.lesson-widen');
        expect(getLessonWidth()).toBe('58%');
        expect(card.querySelector('.lesson-widen')?.getAttribute('aria-label')).toBe(
          'Narrow the lesson',
        );
        clickElement('.lesson-widen');
        expect(getLessonWidth()).toBe('34%');
      });

      it('resizes the lesson with the divider', () => {
        const divider = card.querySelector('app-split-divider')!;
        divider.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight' }));
        updateView();
        expect(getLessonWidth()).toBe('39%');
      });

      it('folds Under the hood into a slim rail, and back', () => {
        const playTransition = vi.spyOn(TestBed.inject(PageTransition), 'playTransition');
        clickElement('.lab-fold');
        expect(playTransition).toHaveBeenCalledWith('lab', expect.any(Function));
        expect(card.querySelector('.lab')?.classList).toContain('is-folded');
        expect(card.querySelector('app-signal-graph')).toBeNull();
        clickElement('.lab-rail');
        expect(card.querySelector('.lab')?.classList).not.toContain('is-folded');
        expect(card.querySelector('app-signal-graph')).not.toBeNull();
      });
    });

    it('credits the data right next to it, as its licence asks', () => {
      const links = [...card.querySelectorAll<HTMLAnchorElement>('.weather .credits a')];
      expect(links.map((link) => [link.textContent?.trim(), link.href])).toEqual([
        ['Weather data by Open-Meteo.com', 'https://open-meteo.com/'],
        ['CC BY 4.0', 'https://creativecommons.org/licenses/by/4.0/'],
        ['CAMS ENSEMBLE and CAMS global', 'https://atmosphere.copernicus.eu/'],
      ]);
      // A new tab, so your city and lesson step are still here when you come back.
      expect(links.every((link) => link.target === '_blank')).toBe(true);
    });

    it('shows a 5-day forecast with today picked', () => {
      expect(card.querySelectorAll('.forecast-day')).toHaveLength(5);
      expect(getText('.forecast-day.is-selected')).toContain('Today');
    });

    it('writes the city into the browser tab title with an effect', () => {
      expect(TestBed.inject(Title).getTitle()).toBe('London · Weather App');
    });

    it('shows the lesson without any extra clicks', () => {
      expect(getText('app-learn-panel .lesson-title')).toContain('Components');
    });

    it('shows the signal graph first, and the story on a second tab', () => {
      const labTabs = [...card.querySelectorAll('.lab-tabs [role="tab"]')].map((tab) =>
        tab.textContent?.trim(),
      );
      expect(labTabs).toEqual(['Signal graph', 'What just happened']);
      expect(card.querySelector('app-signal-graph')).not.toBeNull();
    });

    it('draws the signal graph with live values', () => {
      expect(getNodeValue('city')).toBe('London');
      expect(getNodeValue('temperature')).toBe('14');
      expect(getNodeValue('forecast')).toBe('resolved');
      expect(getText('.caption-hint')).toContain('Click anything');
    });

    describe('°C / °F toggle', () => {
      const clickToggle = () => clickElementByText('.unit-option', '°F');

      it('shows °F, then °C again', async () => {
        await clickToggle();
        expect(getText('.temperature')).toContain('57°F');
        expect(getText('.unit-option.is-selected')).toContain('°F');
        await clickElementByText('.unit-option', '°C');
        expect(getText('.temperature')).toContain('14°C');
      });

      it('lights up the boxes that reacted', async () => {
        await clickToggle();
        expect(getText('.caption-handler')).toBe('toggleUnit()');
        expect(getGraphNode('temperature')?.classList).toContain('is-lit');
        expect(getGraphNode('temperature')?.querySelector('.node-was')?.textContent).toContain(
          'was 14',
        );
        expect(getGraphNode('forecast')?.classList).toContain('is-idle');
        expect(getGraphNode('city')?.classList).toContain('is-quiet');
      });

      it('tells the same story on the "What just happened" tab', async () => {
        await clickToggle();
        await clickElementByText('.lab-tabs [role="tab"]', 'What just happened');
        await fixture.whenStable();
        expect(getText('app-what-happened .story-handler')).toBe('toggleUnit()');
        expect(getText('app-what-happened')).toContain('14 → 57');
        expect(getText('app-what-happened .usage-place')).toContain('the big number');
      });

      it('never makes a network request', async () => {
        await clickToggle();
        http.expectNone((req) => req.url.startsWith(FORECAST_API));
      });

      it('updates the values in the graph', async () => {
        await clickToggle();
        expect(getNodeValue('unit')).toBe('°F');
        expect(getNodeValue('temperature')).toBe('57');
        expect(getNodeValue('forecast')).toBe('resolved');
      });
    });

    describe('picking another city', () => {
      beforeEach(() => pickPlace({ name: 'Paris', latitude: 48.85, longitude: 2.35 }));

      it('fetches the new city and shows loading until it lands', async () => {
        expect(getText('.city-name')).toContain('Paris');
        expect(card.querySelector('.skeleton')).not.toBeNull();
        expect(getNodeValue('forecast')).toBe('loading');
        expect(getNodeValue('temperature')).toBe('undefined');
        await answerForecast(createForecast(18), 48.85);
        expect(getText('.temperature')).toContain('18°C');
        expect(getNodeValue('forecast')).toBe('resolved');
        expect(getNodeValue('title')).toBe('Paris · Weather App');
        expect(TestBed.inject(Title).getTitle()).toBe('Paris · Weather App');
      });

      // answerForecast() allows just one request, and http.verify() fails if there are any more.
      it('puts the city in the link, with only one request', async () => {
        expect(getLink()).toBe('/lesson/1?city=Paris&lat=48.85&lon=2.35');
        expect(getNodeValue('cityInLink')).toBe('Paris');
        await answerForecast(createForecast(18), 48.85);
      });

      it('goes back to the last city with the Back button, and ends the story', async () => {
        await answerForecast(createForecast(18), 48.85);
        expect(getText('.caption-action')).toContain('You picked Paris');

        await goBack();
        await answerForecast(createForecast(14), 51.51);
        expect(getLink()).toBe('/lesson/1');
        expect(getText('.city-name')).toContain('London');
        expect(getText('.caption-hint')).toContain('Click anything');
      });
    });

    it('puts the city you already see in the link, with no new request', async () => {
      await pickPlace(DEFAULT_CITY);
      expect(getLink()).toBe('/lesson/1?city=London&lat=51.51&lon=-0.13');
      expect(getText('.temperature')).toContain('14°C');
      expect(getText('.caption-hint')).toContain('Click anything');
      http.expectNone((req) => req.url.startsWith(FORECAST_API));
    });

    describe('picking a day (linkedSignal)', () => {
      it('selects the day, then resets to today when the city changes', async () => {
        await clickElementByText('.forecast-day', 'Sun');
        expect(getText('.forecast-day.is-selected')).toContain('Sun');
        // The white pill slides to this position.
        const days = card.querySelector<HTMLElement>('.forecast-days')!;
        expect(days.style.getPropertyValue('--picked')).toBe('2');
        expect(getText('.day-detail')).toContain('Clear');
        expect(getNodeValue('forecastDay')).toBe('Sun 18°');
        await pickPlace({ name: 'Tokyo', latitude: 35.68, longitude: 139.69 });
        await answerForecast(createForecast(9), 35.68);
        expect(getText('.forecast-day.is-selected')).toContain('Today');
      });

      it('ends the story when the Back button resets the day', async () => {
        await pickPlace({ name: 'Tokyo', latitude: 35.68, longitude: 139.69 });
        await answerForecast(createForecast(9), 35.68);
        await clickElementByText('.forecast-day', 'Sun');
        expect(getText('.caption-action')).toContain('You picked Sun');

        await goBack();
        await answerForecast(createForecast(14), 51.51);
        expect(getText('.caption-hint')).toContain('Click anything');
      });
    });

    describe('refreshing', () => {
      it('keeps the old numbers on screen while reloading', async () => {
        await clickElementByText('.refresh', 'refresh');
        expect(getText('.temperature')).toContain('14°C');
        expect(card.querySelector('mat-progress-bar')).not.toBeNull();
        expect(getNodeValue('forecast')).toBe('reloading');
        await answerForecast(createForecast(15));
        expect(getText('.temperature')).toContain('15°C');
      });
    });

    describe('the hourly chart (@defer)', () => {
      const getTexts = (selector: string) =>
        [...card.querySelectorAll(selector)].map((element) => element.textContent?.trim());

      // The click starts the download, and whenStable() waits for the chart's file to arrive.
      async function openHourlyChart() {
        await clickElementByText('.hourly-open', 'Show hourly');
        await fixture.whenStable();
      }

      it('shows a button, and no chart, until you ask', () => {
        expect(getText('.hourly-open')).toContain('Show hourly');
        expect(card.querySelector('app-hourly-chart')).toBeNull();
      });

      it('downloads the chart when you ask, with the picked day every 3 hours', async () => {
        await openHourlyChart();
        expect(card.querySelector('app-hourly-chart')).not.toBeNull();
        expect(card.querySelector('.hourly-open')).toBeNull();
        expect(getTexts('.hour-time')).toEqual([
          '12am',
          '3am',
          '6am',
          '9am',
          '12pm',
          '3pm',
          '6pm',
          '9pm',
        ]);
        expect(getTexts('.hour-temperature')).toEqual([
          '9°',
          '10°',
          '11°',
          '12°',
          '13°',
          '14°',
          '15°',
          '16°',
        ]);
      });

      it('makes no new request, because the hours came with the forecast', async () => {
        await openHourlyChart();
        http.expectNone((req) => req.url.startsWith(FORECAST_API));
      });

      it('follows the day you pick and the unit', async () => {
        await openHourlyChart();
        await clickElementByText('.forecast-day', 'Sun');
        expect(getTexts('.hour-temperature')[0]).toBe('10°');
        await clickElementByText('.unit-option', '°F');
        expect(getTexts('.hour-temperature')[0]).toBe('50°');
      });

      // A @defer block is a one-way door. Once it shows its content, it never goes back.
      it('stays open for the next city', async () => {
        await openHourlyChart();
        await pickPlace({ name: 'Tokyo', latitude: 35.68, longitude: 139.69 });
        await answerForecast(createForecast(9), 35.68);
        expect(card.querySelector('app-hourly-chart')).not.toBeNull();
      });

      it('lights up hourlyOpen in the graph, and nothing else changes', async () => {
        await openHourlyChart();
        expect(getText('.caption-handler')).toBe('hourlyOpen.set(true)');
        expect(getNodeValue('hourlyOpen')).toBe('true');
        expect(getGraphNode('hourlyOpen')?.classList).toContain('is-lit');
        expect(getGraphNode('forecast')?.classList).toContain('is-idle');
        expect(getGraphNode('city')?.classList).toContain('is-quiet');
      });
    });

    describe('downloading the forecast (injectAsync)', () => {
      // The exporter's code downloads on the first click, so this waits for it to arrive.
      async function downloadForecast() {
        await clickElementByText('.download-forecast', 'CSV');
        await vi.waitFor(() => expect(exporter.downloadForecast).toHaveBeenCalled());
      }

      it('saves the five days in the unit on screen', async () => {
        await clickElementByText('.unit-option', '°F');
        await downloadForecast();
        expect(exporter.downloadForecast).toHaveBeenCalledWith('London', expect.any(Array), 'F');
        expect(exporter.downloadForecast.mock.calls[0][1]).toHaveLength(5);
      });

      it('sends no request, and tells the story', async () => {
        await downloadForecast();
        http.expectNone((req) => req.url.startsWith(FORECAST_API));
        expect(getText('.caption-handler')).toBe('downloadForecast()');
      });
    });

    describe('searching for a place', () => {
      async function typeQuery(text: string) {
        const input = card.querySelector<HTMLInputElement>('app-city-search input')!;
        input.focus();
        input.value = text;
        input.dispatchEvent(new Event('input'));
        updateView();
      }

      it('waits for you to stop typing, then asks the geocoder once', async () => {
        await typeQuery('Berl');
        expect(getNodeValue('query')).toBe('"Berl"');
        expect(getNodeValue('searchTerm')).toBe('loading');
        http.expectNone((req) => req.url.startsWith(GEOCODING_API));
        await pauseTyping();
        updateView();
        const request = http.expectOne((req) => req.url.startsWith(GEOCODING_API));
        expect(request.request.url).toContain('q=Berl');
        request.flush({
          features: [{ geometry: { coordinates: [13.41, 52.52] }, properties: { name: 'Berlin' } }],
        });
        await fixture.whenStable();
        expect(getNodeValue('places')).toBe('1 place');
        expect(getText('.caption-action')).toContain('You typed "Berl"');
      });

      it('does not ask anything for a single letter', async () => {
        await typeQuery('B');
        await pauseTyping();
        updateView();
        http.expectNone((req) => req.url.startsWith(GEOCODING_API));
        expect(getNodeValue('places')).toBe('idle');
      });

      it('shows the weather for the place you pick', async () => {
        await pickPlace({ name: 'Berlin', latitude: 52.52, longitude: 13.41 });
        await answerForecast(createForecast(5), 52.52);
        expect(getText('.city-name')).toContain('Berlin');
        expect(getText('.temperature')).toContain('5°C');
        expect(getText('.caption-action')).toContain('You picked Berlin');
      });
    });

    describe('a city the API rejects', () => {
      beforeEach(async () => {
        await pickPlace({ name: 'Atlantis', latitude: 999, longitude: 0 });
        await rejectForecast('Latitude must be in range of -90 to 90°.');
      });

      it('shows the error instead of crashing', () => {
        expect(card.querySelector('.weather')?.getAttribute('data-sky')).toBe('unknown');
        expect(getText('.error-text')).toContain('Latitude must be in range');
        expect(getNodeValue('errorMessage')).toContain('Latitude must be in range');
        expect(card.querySelector('.temperature')).toBeNull();
        expect(card.querySelectorAll('.forecast-day')).toHaveLength(0);
        expect(card.querySelector('.forecast-space')).toBeNull();
      });

      it('tries again on Retry', async () => {
        await clickElementByText('.retry', 'Retry');
        await answerForecast(createForecast(20));
        expect(getText('.temperature')).toContain('20°C');
      });
    });
  });

  describe('lesson 7, which you do in parts', () => {
    const LONDON_LINK = '/lesson/7?city=London&lat=51.51&lon=-0.13';
    const getAllText = (selector: string) =>
      [...card.querySelectorAll(selector)].map((element) => element.textContent?.trim());

    async function clickLessonButton(selector: string, label?: string) {
      const buttons = [...card.querySelectorAll<HTMLButtonElement>(`app-lesson-parts ${selector}`)];
      buttons.find((button) => !label || button.textContent?.includes(label))!.click();
      await fixture.whenStable();
    }

    beforeEach(() => localStorage.clear());

    it('finishes part 1 when you click the star', async () => {
      await openLink(LONDON_LINK);
      await answerForecast(createForecast(14), 51.51);
      expect(getText('.parts-progress')).toContain('Part 1 of 5');

      await clickLessonButton('.guess-answer', 'Now');
      card.querySelector<HTMLButtonElement>('.favourite')!.click();
      await fixture.whenStable();
      expect(getText('.part-story')).toBe('You opened the place form');
      expect(getText('.part-guess-result')).toContain('You said Now. Correct!');
    });

    it('finishes part 2 when the rules refuse an empty name', async () => {
      await openLink(`${LONDON_LINK}&part=2`);
      await answerForecast(createForecast(14), 51.51);
      card.querySelector<HTMLButtonElement>('.favourite')!.click();
      await fixture.whenStable();
      expect(card.querySelector('app-lesson-parts .part-rule')).toBeNull();

      card.querySelector<HTMLButtonElement>('.place-save')!.click();
      await fixture.whenStable();
      expect(getText('.part-story')).toBe('The rules said no');
    });

    it('opens the summary from the link', async () => {
      await openLink(`${LONDON_LINK}&part=summary`);
      await answerForecast(createForecast(14), 51.51);
      expect(getAllText('.summary-rule').length).toBe(5);
      expect(card.querySelectorAll('app-question-card').length).toBe(3);
    });

    it('keeps your part when Back changes the city', async () => {
      await openLink(LONDON_LINK);
      await answerForecast(createForecast(14), 51.51);
      await pickPlace({ name: 'Paris', latitude: 48.85, longitude: 2.35 });
      await answerForecast(createForecast(18), 48.85);

      await clickLessonButton('.show-me');
      await clickLessonButton('.part-next');
      await updateLink();
      expect(getLink()).toBe('/lesson/7?city=Paris&lat=48.85&lon=2.35&part=2');

      await goBack();
      await updateLink();
      expect(getLink()).toBe(`${LONDON_LINK}&part=2`);
      expect(getText('.parts-progress')).toContain('Part 2 of 5');
      await answerForecast(createForecast(14), 51.51);
    });

    it("leaves the last lesson's link alone when Back goes to it", async () => {
      const lesson6Link = '/lesson/6?city=London&lat=51.51&lon=-0.13';
      await openLink(lesson6Link);
      await answerForecast(createForecast(14), 51.51);
      card.querySelector<HTMLAnchorElement>('.lesson-next')!.click();
      await updateLink();
      await fixture.whenStable();
      await clickLessonButton('.show-me');
      await clickLessonButton('.part-next');
      await updateLink();
      expect(getLink()).toBe(`${LONDON_LINK}&part=2`);

      await goBack();
      await fixture.whenStable();
      expect(getLink()).toBe(lesson6Link);
    });

    // Each one is a state the lesson itself can leave you in: a refresh, a saved place, a skipped part.
    it.each([
      [1, "Full star? Pick one you haven't saved"],
      [3, 'Form closed? Click the star again'],
      [4, 'Home already saved? Any other name works'],
      [5, 'No Home saved yet? Save one first'],
    ])('says how to get past part %i from where you might be', async (part, hint) => {
      await openLink(`${LONDON_LINK}&part=${part}`);
      await answerForecast(createForecast(14), 51.51);
      if (card.querySelector('app-lesson-parts .guess-answer')) {
        await clickLessonButton('.guess-answer');
      }
      expect(getText('app-lesson-parts .part-hint')).toContain(hint);
    });
  });

  describe('favourite places (Signal Forms)', () => {
    const MYSURU_LINK = '/lesson/1?city=Mysuru&lat=12.31&lon=76.64';
    const PARIS = { name: 'Paris', latitude: 48.85, longitude: 2.35 };

    const getStar = () => card.querySelector<HTMLButtonElement>('.favourite');
    const getChipNames = () =>
      [...card.querySelectorAll('.place-chip')].map((chip) => chip.textContent?.trim());

    // The first click downloads the form's file, and whenStable() waits for it.
    async function openPlaceForm() {
      getStar()!.click();
      updateView();
      await fixture.whenStable();
    }

    async function typeNickname(text: string) {
      const input = card.querySelector<HTMLInputElement>('.place-input')!;
      input.value = text;
      input.dispatchEvent(new Event('input'));
      updateView();
    }

    // submit() is async, so this waits for it to finish.
    async function clickSave() {
      card.querySelector<HTMLButtonElement>('.place-save')!.click();
      await fixture.whenStable();
    }

    beforeEach(() => localStorage.clear());

    describe('on a city you picked', () => {
      beforeEach(async () => {
        await openLink(MYSURU_LINK);
        await answerForecast(createForecast(26), 12.31);
      });

      it('shows an empty star, and no form until you ask', () => {
        expect(getStar()?.getAttribute('aria-label')).toBe('Save Mysuru as a favourite');
        expect(card.querySelector('app-place-form')).toBeNull();
        expect(card.querySelector('app-favourite-places')).toBeNull();
      });

      it('downloads the form when you click the star', async () => {
        await openPlaceForm();
        expect(getText('app-place-form label')).toContain('Save Mysuru as');
        expect(getNodeValue('placeFormOpen')).toBe('true');
        expect(getText('.caption-handler')).toBe('placeFormOpen.set(true)');
      });

      it("writes what you type into the card's newPlace signal, live in the graph", async () => {
        await openPlaceForm();
        await typeNickname('Home');
        expect(getNodeValue('newPlace')).toBe('"Home"');
      });

      it('saves the place as a chip, fills the star and closes the form', async () => {
        await openPlaceForm();
        await typeNickname('Home');
        await clickSave();
        expect(getChipNames()).toEqual(['Home']);
        expect(getStar()?.getAttribute('aria-label')).toBe('Remove Home from favourites');
        expect(card.querySelector('app-place-form')).toBeNull();
        expect(getNodeValue('favourites')).toBe('Home');
        expect(getNodeValue('newPlace')).toBe('""');
        expect(getText('.caption-handler')).toBe('savePlace()');
        http.expectNone((req) => req.url.startsWith(FORECAST_API));
      });

      it('remembers your places after a reload, with an effect', async () => {
        await openPlaceForm();
        await typeNickname('Home');
        await clickSave();
        expect(getSavedPlaces()).toEqual([
          { nickname: 'Home', city: { name: 'Mysuru', latitude: 12.31, longitude: 76.64 } },
        ]);
        expect(getNodeValue('storage')).toBe('1 saved');
      });

      it('saves nothing when the rules say no', async () => {
        await openPlaceForm();
        await clickSave();
        expect(getText('.place-error')).toContain('Give it a name');
        expect(getChipNames()).toEqual([]);
        expect(getNodeValue('favourites')).toBe('[]');
      });

      it('tells the story when the rules refuse a save, and saves nothing', async () => {
        await openPlaceForm();
        await clickSave();
        updateView();
        expect(getText('.caption-action')).toContain('The rules said no');
        expect(getNodeValue('favourites')).toBe('[]');
      });

      it('removes the place when you click the full star', async () => {
        await openPlaceForm();
        await typeNickname('Home');
        await clickSave();
        getStar()!.click();
        updateView();
        expect(getChipNames()).toEqual([]);
        expect(getStar()?.getAttribute('aria-label')).toBe('Save Mysuru as a favourite');
        expect(getSavedPlaces()).toEqual([]);
        expect(getText('.caption-action')).toContain('You removed Home');
      });

      // The card owns the data, so closing the form loses nothing.
      it('closes the form without saving, and keeps what you typed', async () => {
        await openPlaceForm();
        await typeNickname('Hom');
        card.querySelector<HTMLButtonElement>('.place-close')!.click();
        updateView();
        expect(card.querySelector('app-place-form')).toBeNull();
        expect(getNodeValue('favourites')).toBe('[]');
        await openPlaceForm();
        expect(card.querySelector<HTMLInputElement>('.place-input')!.value).toBe('Hom');
      });

      it('closes the form when you pick another city', async () => {
        await openPlaceForm();
        await pickPlace(PARIS);
        expect(card.querySelector('app-place-form')).toBeNull();
        await answerForecast(createForecast(18), 48.85);
      });
    });

    it('switches to a favourite with one click, like picking it from the search', async () => {
      savePlaces([{ nickname: 'Holiday', city: PARIS }]);
      await openLink(MYSURU_LINK);
      await answerForecast(createForecast(26), 12.31);
      expect(getChipNames()).toEqual(['Holiday']);

      await clickElementByText('.place-chip', 'Holiday');
      await updateLink();
      await answerForecast(createForecast(18), 48.85);
      expect(getText('.city-name')).toContain('Paris');
      expect(getLink()).toContain('city=Paris');
      expect(getStar()?.getAttribute('aria-label')).toBe('Remove Holiday from favourites');
      expect(card.querySelector('.place-chip')?.getAttribute('aria-pressed')).toBe('true');
    });

    // A favourite goes in the link when you pick it, and your own location must never go there.
    it('never offers to save your own location', async () => {
      await openLink('/lesson/1');
      await setLocation({ name: 'Your location', latitude: 12.97, longitude: 77.59 });
      await answerForecast(createForecast(27), 12.97);
      expect(getStar()).toBeNull();
    });
  });
});
