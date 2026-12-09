import { HttpErrorResponse, httpResource } from '@angular/common/http';
import {
  Component,
  computed,
  debounced,
  effect,
  inject,
  injectAsync,
  input,
  linkedSignal,
  numberAttribute,
  resource,
  signal,
} from '@angular/core';
import { MatIconButton } from '@angular/material/button';
import { MatIcon } from '@angular/material/icon';
import { MatProgressBar } from '@angular/material/progress-bar';
import { Title } from '@angular/platform-browser';
import { Router } from '@angular/router';
import { AppMoment } from '@shared/learn/lesson.model';
import { convertTemperature, Unit } from '@shared/utils/temperature';
import { PageTransition } from '../../../core/page-transition/page-transition';
import { LearnPanel } from '../../../shared/learn/learn-panel/learn-panel';
import { UnderTheHood } from '../../../shared/learn/under-the-hood/under-the-hood';
import { AnimateChange } from '../../../shared/motion/animate-change';
import { SplitDivider } from '../../../shared/split-divider/split-divider';
import { AirBadge } from '../air-badge/air-badge';
import { getAirQualityUrl, parseUsAqi } from '../api/air-quality';
import { getPlacesUrl, parsePlaces } from '../api/geocoding';
import { getForecastUrl, parseForecast } from '../api/open-meteo';
import { CitySearch } from '../city-search/city-search';
import { FavouritePlaces } from '../favourite-places/favourite-places';
import { HourlyChart } from '../hourly-chart/hourly-chart';
import { City } from '../models/city';
import { NewPlace, SavedPlace } from '../models/saved-place';
import { PlaceForm } from '../place-form/place-form';
import { CurrentPlace } from '../services/current-place';
import { createCityParams, getCityFromLink, isSameCity } from '../utils/city-link';
import { describeAir } from '../utils/describe-air';
import { describeWeather } from '../utils/describe-weather';
import { findSavedPlace, getSavedPlaces, savePlaces } from '../utils/favourites';
import { getDayLabel, getHourLabel, getTabTitle } from '../utils/labels';
import { COVER } from './learn/weather-card.cover';
import { WEATHER_GRAPH } from './learn/weather-card.graph';
import {
  createCityStory,
  createCloseFormStory,
  createDayStory,
  createDownloadStory,
  createHourlyStory,
  createPlaceFormStory,
  createRefreshStory,
  createRefuseStory,
  createRemoveStory,
  createSaveStory,
  createSearchStory,
  createUnitStory,
  getPlaceNames,
  WeatherAction,
} from './learn/weather-card.stories';
import { TOPICS } from './learn/weather-card.topics';

// The lesson pane's width, in percent of the page.
const LESSON_WIDTHS = { min: 25, normal: 34, wide: 58, max: 65 };

@Component({
  selector: 'app-weather-card',
  imports: [
    MatIconButton,
    MatIcon,
    MatProgressBar,
    AirBadge,
    AnimateChange,
    CitySearch,
    FavouritePlaces,
    // Only used inside @defer, so the build puts each one in a file of its own.
    HourlyChart,
    PlaceForm,
    LearnPanel,
    SplitDivider,
    UnderTheHood,
  ],
  templateUrl: './weather-card.html',
  styleUrl: './weather-card.scss',
})
export class WeatherCard {
  private readonly title = inject(Title);
  private readonly router = inject(Router);
  private readonly currentPlace = inject(CurrentPlace);
  private readonly pageTransition = inject(PageTransition);
  // Few people download the forecast, so the exporter's code loads on the first click, not with the page.
  private readonly exporter = injectAsync(() =>
    import('../services/forecast-exporter').then((file) => file.ForecastExporter),
  );

  // The router fills these in from the link: /lesson/5?city=Mysuru&lat=12.31&lon=76.64
  readonly step = input.required({ transform: numberAttribute });
  // unknown, because anyone can type anything into a link. getCityFromLink() checks them.
  readonly cityName = input<unknown>(undefined, { alias: 'city' });
  readonly lat = input<unknown>();
  readonly lon = input<unknown>();
  // The lesson's tab, like ?tab=code. The lesson panel checks it.
  readonly tab = input<unknown>();
  // The lesson's part, like ?part=3. A lesson in parts checks it.
  readonly part = input<unknown>();

  protected readonly units: Unit[] = ['C', 'F'];

  protected readonly cityInLink = computed(() =>
    getCityFromLink(this.cityName(), this.lat(), this.lon()),
  );

  // Any Promise can become a resource: here, the browser answering "where am I?".
  // If the link has a city, params is undefined, so the loader never runs and nobody asks.
  protected readonly here = resource({
    params: () => (this.cityInLink() ? undefined : true),
    loader: () => this.currentPlace.getCurrentCity(),
  });

  // The city in the link wins, then wherever `here` found you. Still writable, so a picked place takes over.
  // A pick also changes the link. `equal` spots that it's the same city, so nothing loads twice.
  protected readonly city = linkedSignal(
    () => this.cityInLink() ?? (this.here.hasValue() ? this.here.value() : undefined),
    { equal: isSameCity },
  );
  protected readonly unit = signal<Unit>('C');

  // Every key press lands in `query`. `searchTerm` only catches up after 300 ms of quiet.
  protected readonly query = signal('');
  protected readonly searchTerm = debounced(this.query, 300);

  // chain() waits for the debounce. Under 2 letters the URL is undefined, so nothing is fetched.
  protected readonly places = httpResource(
    ({ chain }) => {
      const term = chain(this.searchTerm).trim();
      return term.length >= 2 ? getPlacesUrl(term) : undefined;
    },
    { parse: parsePlaces, defaultValue: [] },
  );

  // Reads city(), so a new city means a new request, and the old one gets cancelled.
  protected readonly forecast = httpResource(
    () => {
      const city = this.city();
      return city ? getForecastUrl(city) : undefined;
    },
    { parse: parseForecast },
  );

  // Also reads city(), so the air quality loads side by side with the forecast. No forkJoin needed.
  protected readonly air = httpResource(
    () => {
      const city = this.city();
      return city ? getAirQualityUrl(city) : undefined;
    },
    { parse: parseUsAqi },
  );

  protected readonly airQuality = computed(() => {
    const aqi = this.air.hasValue() ? this.air.value() : undefined;
    return aqi === undefined ? undefined : describeAir(aqi);
  });

  // Writable like a signal, but resets to today (0) whenever the city changes.
  protected readonly selectedDay = linkedSignal({ source: this.city, computation: () => 0 });

  protected readonly errorMessage = computed(() => {
    const error = this.forecast.error();
    const reason = error instanceof HttpErrorResponse ? error.error?.reason : undefined;
    return reason ?? error?.message;
  });

  protected readonly look = computed(() => {
    const now = this.getForecastData()?.current;
    return now ? describeWeather(now.code, now.isDay) : undefined;
  });

  protected readonly temperature = computed(() => {
    const now = this.getForecastData()?.current;
    return now ? convertTemperature(now.celsius, this.unit()) : undefined;
  });

  protected readonly days = computed(() =>
    (this.getForecastData()?.days ?? []).map((day, index) => ({
      date: day.date,
      label: getDayLabel(day.date, index),
      look: describeWeather(day.code),
      max: convertTemperature(day.maxCelsius, this.unit()),
      min: convertTemperature(day.minCelsius, this.unit()),
      rainChance: day.rainChance,
      hours: day.hours.map((hour) => ({
        time: getHourLabel(hour.time),
        temperature: convertTemperature(hour.celsius, this.unit()),
      })),
    })),
  );

  protected readonly forecastDay = computed(() => this.days()[this.selectedDay()]);

  // The template's @defer waits for this. It only ever becomes true, because a shown chart stays.
  protected readonly hourlyOpen = signal(false);

  // The places you starred. It starts with whatever this browser saved last time.
  protected readonly favourites = signal<SavedPlace[]>(getSavedPlaces());
  // The place form's data. The card owns it, and the form writes into it as you type.
  protected readonly newPlace = signal<NewPlace>({ nickname: '' });
  // Signal Forms are big, so the template's @defer only downloads the form once this is true.
  protected readonly placeFormOpen = signal(false);
  // The saved place on screen, if there is one. It fills the star.
  protected readonly savedPlace = computed(() => findSavedPlace(this.favourites(), this.city()));

  // The boxes of the signal graph, and what each one holds right now.
  protected readonly graph = WEATHER_GRAPH;
  protected readonly graphIntro =
    'Every box is a real field in `weather-card.ts`, live. Wires point from what is read to who reads it.';
  protected readonly graphValues = computed<Record<string, string>>(() => {
    const day = this.forecastDay();
    const found = this.places.hasValue() ? this.places.value().length : 0;
    const quality = this.airQuality();
    return {
      query: `"${this.query()}"`,
      searchTerm: this.searchTerm.isLoading() ? 'loading' : `"${this.searchTerm.value()}"`,
      places:
        this.places.status() === 'resolved'
          ? `${found} ${found === 1 ? 'place' : 'places'}`
          : this.places.status(),
      cityInLink: `${this.cityInLink()?.name}`,
      here: this.here.hasValue() ? this.here.value().name : this.here.status(),
      air: this.air.status() === 'resolved' ? `${this.air.value()}` : this.air.status(),
      airQuality: quality ? `${quality.aqi} · ${quality.label}` : 'undefined',
      title: getTabTitle(this.city()?.name),
      city: `${this.city()?.name}`,
      unit: `°${this.unit()}`,
      selectedDay: `${this.selectedDay()}`,
      forecast: this.forecast.status(),
      errorMessage: `${this.errorMessage()}`,
      look: `${this.look()?.label}`,
      temperature: `${this.temperature()}`,
      days: `${this.days().length} days`,
      forecastDay: day ? `${day.label} ${day.max}°` : 'undefined',
      hourlyOpen: `${this.hourlyOpen()}`,
      placeFormOpen: `${this.placeFormOpen()}`,
      newPlace: `"${this.newPlace().nickname}"`,
      favourites: getPlaceNames(this.getNicknames()),
      storage: `${this.favourites().length} saved`,
    };
  });

  private readonly lastAction = signal<WeatherAction | null>(null);

  // A computed story, so async boxes (loading → resolved) update while you watch.
  protected readonly story = computed(() => {
    const action = this.lastAction();
    const celsius = this.getForecastData()?.current.celsius;
    switch (action?.type) {
      case 'unit':
        return celsius === undefined ? null : createUnitStory(celsius, this.unit());
      case 'city':
        // The Back button can change the city again, and then this story is over.
        if (this.city()?.name !== action.to) return null;
        return createCityStory(
          action,
          this.forecast.status(),
          this.temperature(),
          this.air.status(),
        );
      case 'day':
        return this.selectedDay() === action.to ? createDayStory(action) : null;
      case 'refresh':
        return createRefreshStory(this.forecast.status());
      case 'search':
        return createSearchStory(
          action,
          this.searchTerm.status(),
          this.places.status(),
          this.places.hasValue() ? this.places.value().length : 0,
        );
      case 'hourly':
        return createHourlyStory();
      case 'download':
        return createDownloadStory();
      case 'placeForm':
        return createPlaceFormStory();
      case 'save':
        return createSaveStory(action);
      case 'remove':
        return createRemoveStory(action);
      case 'closeForm':
        return createCloseFormStory();
      case 'refuse':
        return createRefuseStory(action.reason);
      default:
        return null;
    }
  });

  // What a lesson in parts can see: your last action, its story's title and every box's value.
  protected readonly lessonMoment = computed<AppMoment>(() => ({
    action: this.lastAction(),
    story: this.story()?.action,
    values: this.graphValues(),
  }));

  protected readonly cover = COVER;
  protected readonly topics = TOPICS;

  // How much of the page the lesson pane takes, in percent. The divider and the widen button both write it.
  protected readonly lessonWidths = LESSON_WIDTHS;
  protected readonly lessonWidth = signal(LESSON_WIDTHS.normal);
  protected readonly lessonWide = computed(() => this.lessonWidth() >= LESSON_WIDTHS.wide);

  // Folds "Under the hood" into a slim rail, so the live app gets the room.
  protected readonly labFolded = signal(false);

  constructor() {
    // effect() is for the world outside signals, like the browser tab title.
    effect(() => this.title.setTitle(getTabTitle(this.city()?.name)));
    // And localStorage. Saving and removing only change the list, and this keeps storage in step.
    effect(() => savePlaces(this.favourites()));
  }

  // value() throws in the error state, so ask hasValue() first. A plain method, so callers track `forecast` itself.
  private getForecastData() {
    return this.forecast.hasValue() ? this.forecast.value() : undefined;
  }

  private getNicknames() {
    return this.favourites().map((place) => place.nickname);
  }

  protected updateQuery(text: string) {
    if (text === this.query()) return;
    this.lastAction.set({ type: 'search', from: this.query(), to: text });
    this.query.set(text);
  }

  protected updateCity(city: City) {
    // A half-named place belongs to the old city, so the form closes.
    this.placeFormOpen.set(false);
    this.updateLink(city);
    const current = this.city();
    if (isSameCity(city, current)) return;
    this.lastAction.set({
      type: 'city',
      from: current?.name ?? 'undefined',
      to: city.name,
      fromDay: this.selectedDay(),
      fromTemperature: this.temperature(),
    });
    this.city.set(city);
  }

  // [] means "stay on this page". Only the part after the ? changes, and Back undoes it.
  // merge keeps the rest of the link, like the lesson's tab.
  private updateLink(city: City) {
    this.router.navigate([], { queryParams: createCityParams(city), queryParamsHandling: 'merge' });
  }

  protected updateSelectedDay(index: number) {
    const from = this.selectedDay();
    if (index === from) return;
    const days = this.days();
    this.lastAction.set({
      type: 'day',
      from,
      to: index,
      fromLabel: days[from].label,
      toLabel: days[index].label,
    });
    this.selectedDay.set(index);
  }

  protected refreshWeather() {
    this.lastAction.set({ type: 'refresh' });
    this.reloadWeather();
  }

  protected retryWeather() {
    this.reloadWeather();
  }

  private reloadWeather() {
    this.forecast.reload();
    this.air.reload();
  }

  // The first call waits for the exporter's file. After that, it's already here.
  protected async downloadForecast() {
    const city = this.city();
    if (!city) return;
    this.lastAction.set({ type: 'download' });
    const exporter = await this.exporter();
    exporter.downloadForecast(city.name, this.days(), this.unit());
  }

  protected openHourlyChart() {
    this.lastAction.set({ type: 'hourly' });
    this.hourlyOpen.set(true);
  }

  protected openPlaceForm() {
    this.lastAction.set({ type: 'placeForm' });
    this.placeFormOpen.set(true);
  }

  // newPlace keeps what you typed, so opening the form again brings it back.
  protected closePlaceForm() {
    this.lastAction.set({ type: 'closeForm' });
    this.placeFormOpen.set(false);
  }

  // The form only calls this once every rule has passed.
  protected savePlace() {
    const city = this.city();
    if (!city) return;
    const nickname = this.newPlace().nickname.trim();
    this.lastAction.set({ type: 'save', nickname, cityName: city.name, from: this.getNicknames() });
    // A new array, so the signal sees the change. push() would change the old one quietly.
    this.favourites.update((places) => [...places, { nickname, city }]);
    this.newPlace.set({ nickname: '' });
    this.placeFormOpen.set(false);
  }

  // The form said no to the name. Nothing changes, but the graph tells you why.
  protected refusePlace(reason: string) {
    this.lastAction.set({ type: 'refuse', reason });
  }

  protected removePlace(saved: SavedPlace) {
    this.lastAction.set({ type: 'remove', nickname: saved.nickname, from: this.getNicknames() });
    this.favourites.update((places) => places.filter((place) => place !== saved));
  }

  protected updateUnit(unit: Unit) {
    if (unit !== this.unit()) this.toggleUnit();
  }

  protected toggleUnit() {
    this.unit.update((unit) => (unit === 'C' ? 'F' : 'C'));
    this.lastAction.set({ type: 'unit' });
  }

  protected toggleLab() {
    this.pageTransition.playTransition('lab', () => this.labFolded.update((folded) => !folded));
  }

  protected toggleLessonWidth() {
    this.lessonWidth.set(this.lessonWide() ? LESSON_WIDTHS.normal : LESSON_WIDTHS.wide);
  }
}
