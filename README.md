# Angular 22 Lab

[![Test and deploy](https://github.com/rashika-svg/weather-app/actions/workflows/deploy.yml/badge.svg?branch=master)](https://github.com/rashika-svg/weather-app/actions/workflows/deploy.yml)

**A weather app that can't keep a secret.** 🤫 Click something, and a live graph shows which Angular signals changed and which ones slept through it. The lesson next to it explains the code, with jokes.

Use it to learn Angular 22 or get ready for interviews. It also tells you if you need an umbrella.

Built by [Rashika Varshney](https://github.com/rashika-svg).

**[Open the live app](https://rashika-svg.github.io/weather-app/)** (no sign-up and no newsletter, just one polite question about your location)

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/app-dark.webp" />
  <img src="docs/app-light.webp" alt="A lesson about signals in a spiral notebook, the weather app showing London in Fahrenheit, saved as a favourite called Rainy days, and the signal graph with four boxes lit up after switching to Fahrenheit" />
</picture>

## Try it

1. **Start on the intro.** Click °F in the little demo, then click it again. The second time, nobody gets told, because the same value isn't news.
2. **Open the notebook.** Click its cover and it swings open. If you find it lost, please return it to the main branch.
3. **Click °F.** `unit`, `temperature`, `days` and `forecastDay` light up, but `forecast` stays asleep. 😴 Changing °C to °F is just maths, so there's no new request. The server never finds out.
4. **Click Show hourly.** The chart was downloaded quietly while you read, so it appears at once, with no new request. Only `hourlyOpen` lights up, because `@defer` moves code, not data.
5. **Search for a city and pick it.** The forecast and air quality load at the same time, and nobody had to invite `forkJoin`.
6. **Click the star and call the place Home.** The form downloads only now, because most people never click it. Pick a second city and try Home again. The form says no, politely. Two homes is a lot of rent.
7. **Click a box in the graph.** It shows you its code and where its value is on the screen. It also has opinions.
8. **Copy the link and send it to a friend.** They'll see the same lesson, the same tab and the city you picked. They may not thank you for the homework.
9. **Turn on Hinglish.** Every lesson point and Try it step switches to Hinglish: Hindi and English mixed, the way people actually explain code. The jokes and highlights come along too.
10. **Open Interview prep in the top bar.** Say your answer out loud, then check it and mark it Got it or Again. Your flatmates will have questions too.

## Features

- 👋 **An intro page:** what the app is, who built it, and a tiny demo where a signal, a computed and a resource gossip about your click. Shared lesson links skip it, so nobody has to read the welcome twice.
- 🌤️ **Weather:** the weather now, a 5-day forecast with an hourly chart for each day, the US air quality index (AQI), and a CSV download for your spreadsheet. See it for your location, or search for a city or state, with the mouse or the arrow keys. You can't pick a whole country, because "the weather in India" is at least twelve different answers.
- ⭐ **Favourite places:** star a city you picked, give it a nickname, and it becomes a chip that takes you back in one click. The form won't let you save two places called Home, and it only downloads when you click the star. Your places stay in your browser, not on a server.
- 🕸️ **Signal graph:** the app's real signals, their live values and what each action changed. It's gossip, but strongly typed.
- 🕵️ **What just happened:** a detective's report on your last action, with the old and new values as evidence.
- 🎓 **Lessons:** components, signals, async reactivity, search with location and air quality, routing with lazy loading, `@defer` with performance, and Signal Forms. Each one only downloads when you open it, because the app practises what it teaches. Signal Forms is the first you learn by doing: one task at a time, then a summary and a few questions to check yourself. The others still have Learn, Try it, Code and Interview tabs, for now.
- 🎤 **Interview prep:** every lesson's interview questions on one page, one topic at a time. Answer out loud, open the answer, then mark it Got it or Again. The Agains wait for you, like the dishes. Your marks stay in your browser, and each lesson's summary shares them.
- 📓 **A notebook for the lessons:** a spiral notebook with a cloth cover, ruled lines, divider tabs and pages that turn. Everything is handwritten except the code, because nobody wants to debug a handwritten semicolon. Key phrases are highlighted, but not whole pages, unlike that one friend's notes. The text even sits on the lines, which is more than most of us managed at school.
- 🗣️ **Explain in Hinglish:** one switch shows every lesson point and Try it step in Hinglish instead, Hindi and English mixed, with the same jokes and highlights. On the intro, it explains the technical part of each step. The interview answers stay in English, because that's how you'll say them.
- 🔗 **Links with a memory:** the link remembers your lesson, the tab or part you're on and the city you picked. You can refresh, go Back or share it without losing your place. Back skips the tabs and parts you only peeked at. Wrong links open a page that had a 0% chance of existing.
- 🎨 **Design:** panes you can resize, a phone layout, smooth animations and four colour themes, each in light and dark. If your system asks for less motion, the animations politely sit down.

## Angular features in the code

The app uses standalone components, keeps its state in signals and doesn't use `zone.js`. NgModules were invited, but they've retired. 🏖️

| Feature                             | What it does here                                                                                           | Where                                                                                        |
| ----------------------------------- | ----------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| `httpResource()`                    | Loads the forecast, air quality and search results, without a single `subscribe()`                          | [weather-card.ts](src/app/features/weather/weather-card/weather-card.ts)                     |
| `debounced()` and `chain()`         | Wait until you stop typing before they search, like good listeners                                          | [weather-card.ts](src/app/features/weather/weather-card/weather-card.ts)                     |
| `resource()`                        | Turns "where am I?" into signals (for your location, not your career)                                       | [weather-card.ts](src/app/features/weather/weather-card/weather-card.ts)                     |
| `linkedSignal()`                    | Goes back to today when you change the city, so London's Thursday doesn't follow you to Tokyo               | [weather-card.ts](src/app/features/weather/weather-card/weather-card.ts)                     |
| `withComponentInputBinding()`       | Fills in the weather card's inputs from the link, so `ActivatedRoute` gets a day off                        | [app.config.ts](src/app/app.config.ts)                                                       |
| `canMatch`                          | Checks that a lesson exists before opening it, like a polite bouncer                                        | [app.routes.ts](src/app/app.routes.ts)                                                       |
| `import()`                          | Downloads each lesson only when you open it, because nobody reads the whole textbook on day one             | [weather-card.topics.ts](src/app/features/weather/weather-card/learn/weather-card.topics.ts) |
| `loadComponent`                     | Downloads the intro only for people who see it, because shared links skip straight to a lesson              | [app.routes.ts](src/app/app.routes.ts)                                                       |
| `asReadonly()`                      | Signs the intro with the author's name, so nobody else gets to `set()` it                                   | [intro.ts](src/app/features/intro/intro.ts)                                                  |
| `@defer`                            | Keeps the hourly chart, the place form, the interview questions and the story tab out of the first download | [weather-card.html](src/app/features/weather/weather-card/weather-card.html)                 |
| `form()` and `[formField]`          | Checks a place's nickname before it's saved. Your signal keeps the data, and the form only keeps the rules  | [place-form.ts](src/app/features/weather/place-form/place-form.ts)                           |
| `model()`                           | Keeps the divider and the lesson's width in sync, so they never argue                                       | [split-divider.ts](src/app/shared/split-divider/split-divider.ts)                            |
| `@Service()`                        | Replaces `@Injectable({ providedIn: 'root' })`, and your keyboard says thanks                               | [current-place.ts](src/app/features/weather/services/current-place.ts)                       |
| `injectAsync()`                     | Loads the CSV exporter on the first download, and we measured that a service this small saves nothing       | [weather-card.ts](src/app/features/weather/weather-card/weather-card.ts)                     |
| `animate.enter` and `animate.leave` | Animate things as they appear and disappear, so the notebook's cover gets a proper exit                     | [weather-card.html](src/app/features/weather/weather-card/weather-card.html)                 |
| A custom directive                  | Replays an animation when a value changes, because going from 9° to 48° deserves a moment                   | [animate-change.ts](src/app/shared/motion/animate-change.ts)                                 |
| `ApplicationRef.tick()`             | Updates the page before the browser takes its "after" photo for a View Transition                           | [page-transition.ts](src/app/core/page-transition/page-transition.ts)                        |

## Built with

Angular 22, Angular Material, TypeScript, SCSS, Tailwind CSS v4 and Vitest. GitHub Actions tests and publishes it.

There's no backend, no API keys, and no `.env` file that only one person on the team has.

## Running it

There's nothing to install. The [live app](https://rashika-svg.github.io/weather-app/) is the whole thing, and nobody has to make tea while `npm install` runs. ☕

The code is here to read, not to download, so please don't clone it. See [Licence](#licence).

## Project structure

```text
src/
├── app/
│   ├── app.routes.ts              Which link opens which page
│   ├── core/                      Theme, page transitions, the Hinglish switch and the credits
│   ├── features/
│   │   ├── intro/                 The front page, with the gossip demo
│   │   ├── not-found/             The page for links that go nowhere
│   │   └── weather/
│   │       ├── api/               Request URLs, and turning responses into the app's own types
│   │       ├── city-search/       Search field and suggestions, built by hand to keep the first download small
│   │       ├── hourly-chart/      The hourly chart, in a file of its own thanks to @defer
│   │       ├── place-form/        The star's form, also in a file of its own
│   │       ├── favourite-places/  The chips for your saved places
│   │       ├── air-badge/         Air quality badge
│   │       ├── services/          The visitor's location and the CSV exporter
│   │       ├── utils/             Small helpers, such as reading a city from the link or saving your places
│   │       └── weather-card/      The main page, plus its lessons, graph and stories in learn/
│   └── shared/                    Lesson panel, topic menu, signal graph, divider, theme and Hinglish switches, animations
└── styles/                        Colours, fonts, animation speeds and shared styles
```

Tests live next to the code they check, in files ending in `.spec.ts`. They're nosy neighbours, but helpful ones.

## Deployment

[deploy.yml](.github/workflows/deploy.yml) tests and builds every pull request into `master`. After a merge, it does it all again, because trust is earned. Then it publishes the app to GitHub Pages. If a test or the build fails, nothing new goes live.

GitHub Pages has no file called `/lesson/2`, so that link would normally show GitHub's own 404 page. To fix this, we copy the app's main page and call it `404.html`. Now the app starts, reads the link and opens the right lesson. Getting lost has never been so productive. 🧭

## Privacy

- The intro never asks for your location. Once you open the app, it asks and rounds your location to about 1 km before sending it to Open-Meteo. If you say no, it shows London. No hard feelings. If the link already has a city, the app doesn't ask.
- Your own location never goes in the link, so sharing the link doesn't share where you are.
- Your searches go to Photon. When you pick a place, its coordinates go to Open-Meteo. Its name and coordinates also go in the link, so your browser history keeps them. If you open or refresh that link, GitHub Pages sees them too.
- The fonts (even the handwriting) and icons come from Google Fonts.
- Your colour theme, your light or dark choice, the Hinglish switch and your favourite places are saved only in your browser.
- There are no accounts and no analytics. The graph does watch what you do, but it has the memory of a goldfish. Refresh the page, and it forgets everything. 🐠

## Licence

© 2026 Rashika Varshney. All rights reserved. The code is public so you can read it here on GitHub. Please don't clone, download, copy or republish it, or reuse the lessons, the text or the design. See [LICENSE](LICENSE) for the details. The libraries, fonts and data below keep their own licences.

## Credits

This app doesn't make the weather, so please don't blame it for the rain. ☔ Thanks to:

- **Weather:** [Weather data by Open-Meteo.com](https://open-meteo.com/), under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The app rounds temperatures, converts them to °F, and turns weather codes into descriptions.
- **Air quality:** CAMS ENSEMBLE and CAMS global forecasts from the [Copernicus Atmosphere Monitoring Service](https://atmosphere.copernicus.eu/), through [Open-Meteo](https://open-meteo.com/). The app adds the labels and colours.
- **Place search:** [Photon](https://photon.komoot.io/) by komoot, with data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright).

This is an independent learning project. It isn't affiliated with Google or the Angular team.
