# Angular 22 Lab

[![Test and deploy](https://github.com/rashika-svg/weather-app/actions/workflows/deploy.yml/badge.svg?branch=master)](https://github.com/rashika-svg/weather-app/actions/workflows/deploy.yml)

**A weather app that can't keep a secret.** Use it, and a live graph shows which Angular signals reacted and which ones slept through it. The lesson beside it teaches the ideas behind the code, with jokes.

It's a hands-on way to learn Angular 22 and practise for interviews. It also tells you if you need an umbrella.

**[Open the live app](https://rashika-svg.github.io/weather-app/)** (no sign-up and no newsletter, just one polite question about your location)

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/app-dark.webp" />
  <img src="docs/app-light.webp" alt="A lesson about signals, the weather app showing London in Fahrenheit, and the signal graph with four boxes lit up after switching to Fahrenheit" />
</picture>

## Try it

1. **Click °F.** `unit`, `temperature`, `days` and `forecastDay` light up, while `forecast` keeps napping. Converting degrees is just maths, so there's no new request. The server never finds out.
2. **Search for a city and pick it.** The forecast and the air quality load side by side, and nobody had to invite `forkJoin`.
3. **Click a box in the graph.** It shows you its code and where its value appears on screen. It also has opinions.
4. **Open the Interview tab** and answer a question out loud before you peek. Your flatmates will have questions too.

## Features

- **Weather:** current conditions, a 5-day forecast and the US air quality index (AQI), for your location or any city or state you search for. You can't pick a whole country, because "the weather in India" is at least twelve different answers.
- **Signal graph:** the weather app's real signals, their live values and what each action changed. It's gossip, but strongly typed.
- **What just happened:** a detective's report on your last action, with old and new values as evidence.
- **Lessons:** components, signals, async reactivity, and search, location and air quality. Each one has Learn, Try it, Code and Interview tabs.
- **Interface:** resizable panes, a phone layout, smooth transitions, and four colour themes, each in light and dark, for before and after midnight. If your system asks for reduced motion, the transitions politely sit down.

## Angular features in the code

The app uses standalone components, has no `zone.js`, and keeps its state in signals. NgModules were invited, but they've retired.

| Feature                             | What it does here                                                                          | Where                                                                        |
| ----------------------------------- | ------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------- |
| `httpResource()`                    | Loads the forecast, air quality and search results, without a single `subscribe()`         | [weather-card.ts](src/app/features/weather/weather-card/weather-card.ts)     |
| `debounced()` and `chain()`         | Wait for you to stop typing before they search, like good listeners                        | [weather-card.ts](src/app/features/weather/weather-card/weather-card.ts)     |
| `resource()`                        | Turns "where am I?" into signals (for your location, not your career)                      | [weather-card.ts](src/app/features/weather/weather-card/weather-card.ts)     |
| `linkedSignal()`                    | Goes back to today when the city changes, so London's Thursday doesn't follow you to Tokyo | [weather-card.ts](src/app/features/weather/weather-card/weather-card.ts)     |
| `model()`                           | Keeps the divider and the lesson's width on speaking terms                                 | [split-divider.ts](src/app/shared/split-divider/split-divider.ts)            |
| `@Service()`                        | Replaces `@Injectable({ providedIn: 'root' })`, and your keyboard says thanks              | [current-place.ts](src/app/features/weather/services/current-place.ts)       |
| `animate.enter` and `animate.leave` | Give elements a proper entrance and exit                                                   | [weather-card.html](src/app/features/weather/weather-card/weather-card.html) |
| A custom directive                  | Replays an animation when a value changes, because 9° becoming 48° deserves a moment       | [animate-change.ts](src/app/shared/motion/animate-change.ts)                 |
| `ApplicationRef.tick()`             | Gets the page ready before the browser takes its "after" photo for a View Transition       | [page-transition.ts](src/app/core/page-transition/page-transition.ts)        |

## Built with

Angular 22, Angular Material, TypeScript, SCSS, Tailwind CSS v4 and Vitest. GitHub Actions tests and deploys it.

There's no backend, no API keys, and no `.env` file that only one person on the team has.

## Run it on your computer

You need Node.js 22.22.3 or a later 22.x version, 24.15 or a later 24.x version, or 26 and above.

```bash
git clone https://github.com/rashika-svg/weather-app.git
cd weather-app
npm install
npm start
```

While `npm install` runs, stretch your legs. Then open http://localhost:4200/ to see the weather you could also see through a window.

| Command                     | What it does                            |
| --------------------------- | --------------------------------------- |
| `npm start`                 | Runs the app for development            |
| `npx ng test --watch=false` | Runs all the tests once (green is good) |
| `npm run build`             | Builds the app into `dist/`             |

## Project structure

```text
src/
├── app/
│   ├── core/              Theme and page transitions
│   ├── features/weather/
│   │   ├── api/           Request URLs, and turning responses into the app's own types
│   │   ├── city-search/   Search field and suggestions
│   │   ├── air-badge/     Air quality badge
│   │   ├── services/      The visitor's location
│   │   └── weather-card/  The main page, plus its lessons, graph and stories in learn/
│   └── shared/            Lesson panel, topic menu, signal graph, divider, theme toggle and animations
└── styles/                Colours, animation speeds and shared styles
```

Tests live next to the code they check, in files ending in `.spec.ts`. They're nosy neighbours, but helpful ones.

## Deployment

[deploy.yml](.github/workflows/deploy.yml) tests and builds every pull request into `master`. After a merge, it does it all again, because trust is earned, then publishes the app to GitHub Pages. If a test or the build fails, nothing new is published.

## Privacy

- The app asks for your location and rounds it to about 1 km before sending it to Open-Meteo. If you say no, it shows London. No hard feelings.
- Your searches go to Photon. When you pick a place, its coordinates go to Open-Meteo.
- Fonts and icons load from Google Fonts.
- Your colour theme and your light or dark choice are saved only in your browser.
- The app has no accounts and no analytics. The graph does watch what you do, but it forgets everything when you refresh.

## Credits

This app makes none of its own weather, so please don't blame it for the rain. Thanks to:

- **Weather:** [Weather data by Open-Meteo.com](https://open-meteo.com/), under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The app rounds temperatures, converts them to °F, and turns weather codes into descriptions.
- **Air quality:** CAMS ENSEMBLE and CAMS global forecasts from the [Copernicus Atmosphere Monitoring Service](https://atmosphere.copernicus.eu/), through [Open-Meteo](https://open-meteo.com/). The app adds the labels and colours.
- **Place search:** [Photon](https://photon.komoot.io/) by komoot, with data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright).

This is an independent learning project. It isn't affiliated with Google or the Angular team.
