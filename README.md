# Angular 22 Lab

[![Test and deploy](https://github.com/rashika-svg/weather-app/actions/workflows/deploy.yml/badge.svg?branch=master)](https://github.com/rashika-svg/weather-app/actions/workflows/deploy.yml)

**A weather app that can't keep a secret.** 🤫 Click something, and a live graph shows which Angular signals changed and which ones slept through it. The lesson next to it explains the code, with jokes.

Use it to learn Angular 22 or get ready for interviews. It also tells you if you need an umbrella.

Built by [Rashika Varshney](https://github.com/rashika-svg).

**[Open the live app](https://rashika-svg.github.io/weather-app/)** (no sign-up and no newsletter, just one polite question about your location)

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/app-dark.webp" />
  <img src="docs/app-light.webp" alt="A lesson about signals in a spiral notebook, the weather app showing London in Fahrenheit, and the signal graph with four boxes lit up after switching to Fahrenheit" />
</picture>

## Try it

1. **Start on the intro.** Click °F in the little demo, then click it again. The second time, nobody gets told, because the same value isn't news.
2. **Open the notebook.** Click its cover and it swings open. If you find it lost, please return it to the main branch.
3. **Click °F.** `unit`, `temperature`, `days` and `forecastDay` light up, but `forecast` stays asleep. 😴 Changing °C to °F is just maths, so there's no new request. The server never finds out.
4. **Search for a city and pick it.** The forecast and air quality load at the same time, and nobody had to invite `forkJoin`.
5. **Click a box in the graph.** It shows you its code and where its value is on the screen. It also has opinions.
6. **Copy the link and send it to a friend.** They'll see the same lesson and the city you picked. They may not thank you for the homework.
7. **Turn on Hinglish.** Every lesson point switches to Hinglish: Hindi and English mixed, the way people actually explain code. The jokes and highlights come along too.
8. **Open the Interview tab.** Say your answer out loud, then check it. Your flatmates will have questions too.

## Features

- 👋 **An intro page:** what the app is, who built it, and a tiny demo where a signal, a computed and a resource gossip about your click. Shared lesson links skip it, so nobody has to read the welcome twice.
- 🌤️ **Weather:** the weather now, a 5-day forecast and the US air quality index (AQI). See it for your location, or search for a city or state. You can't pick a whole country, because "the weather in India" is at least twelve different answers.
- 🕸️ **Signal graph:** the app's real signals, their live values and what each action changed. It's gossip, but strongly typed.
- 🕵️ **What just happened:** a detective's report on your last action, with the old and new values as evidence.
- 🎓 **Lessons:** components, signals, async reactivity, search with location and air quality, and routing with lazy loading. Each one has Learn, Try it, Code and Interview tabs, and only downloads when you open it. The app practises what it teaches.
- 📓 **A notebook for the lessons:** a spiral notebook with a cloth cover, ruled lines, divider tabs and pages that turn. Everything is handwritten except the code, because nobody wants to debug a handwritten semicolon. Key phrases are highlighted, but not whole pages, unlike that one friend's notes. The text even sits on the lines, which is more than most of us managed at school.
- 🗣️ **Explain in Hinglish:** one switch shows every lesson point in Hinglish instead, Hindi and English mixed, with the same jokes and highlights. On the intro, it explains the technical part of each step. The interview answers stay in English, because that's how you'll say them.
- 🔗 **Links with a memory:** the link remembers your lesson and the city you picked. You can refresh, go Back or share it without losing your place. Wrong links open a page that had a 0% chance of existing.
- 🎨 **Design:** panes you can resize, a phone layout, smooth animations and four colour themes, each in light and dark. If your system asks for less motion, the animations politely sit down.

## Angular features in the code

The app uses standalone components, keeps its state in signals and doesn't use `zone.js`. NgModules were invited, but they've retired. 🏖️

| Feature                             | What it does here                                                                                  | Where                                                                                        |
| ----------------------------------- | -------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| `httpResource()`                    | Loads the forecast, air quality and search results, without a single `subscribe()`                 | [weather-card.ts](src/app/features/weather/weather-card/weather-card.ts)                     |
| `debounced()` and `chain()`         | Wait until you stop typing before they search, like good listeners                                 | [weather-card.ts](src/app/features/weather/weather-card/weather-card.ts)                     |
| `resource()`                        | Turns "where am I?" into signals (for your location, not your career)                              | [weather-card.ts](src/app/features/weather/weather-card/weather-card.ts)                     |
| `linkedSignal()`                    | Goes back to today when you change the city, so London's Thursday doesn't follow you to Tokyo      | [weather-card.ts](src/app/features/weather/weather-card/weather-card.ts)                     |
| `withComponentInputBinding()`       | Fills in the weather card's inputs from the link, so `ActivatedRoute` gets a day off               | [app.config.ts](src/app/app.config.ts)                                                       |
| `canMatch`                          | Checks that a lesson exists before opening it, like a polite bouncer                               | [app.routes.ts](src/app/app.routes.ts)                                                       |
| `import()`                          | Downloads each lesson only when you open it, because nobody reads the whole textbook on day one    | [weather-card.topics.ts](src/app/features/weather/weather-card/learn/weather-card.topics.ts) |
| `loadComponent`                     | Downloads the intro only for people who see it, because shared links skip straight to a lesson     | [app.routes.ts](src/app/app.routes.ts)                                                       |
| `asReadonly()`                      | Signs the intro with the author's name, so nobody else gets to `set()` it                          | [intro.ts](src/app/features/intro/intro.ts)                                                  |
| `@defer`                            | Keeps the interview questions and the story tab out of the first download, so they wait their turn | [learn-panel.html](src/app/shared/learn/learn-panel/learn-panel.html)                        |
| `model()`                           | Keeps the divider and the lesson's width in sync, so they never argue                              | [split-divider.ts](src/app/shared/split-divider/split-divider.ts)                            |
| `@Service()`                        | Replaces `@Injectable({ providedIn: 'root' })`, and your keyboard says thanks                      | [current-place.ts](src/app/features/weather/services/current-place.ts)                       |
| `animate.enter` and `animate.leave` | Animate things as they appear and disappear, so the notebook's cover gets a proper exit            | [weather-card.html](src/app/features/weather/weather-card/weather-card.html)                 |
| A custom directive                  | Replays an animation when a value changes, because going from 9° to 48° deserves a moment          | [animate-change.ts](src/app/shared/motion/animate-change.ts)                                 |
| `ApplicationRef.tick()`             | Updates the page before the browser takes its "after" photo for a View Transition                  | [page-transition.ts](src/app/core/page-transition/page-transition.ts)                        |

## Built with

Angular 22, Angular Material, TypeScript, SCSS, Tailwind CSS v4 and Vitest. GitHub Actions tests and publishes it.

There's no backend, no API keys, and no `.env` file that only one person on the team has.

## Run it on your computer

You need Node.js 22 (22.22.3 or newer), 24 (24.15 or newer), or 26 and above.

```bash
git clone https://github.com/rashika-svg/weather-app.git
cd weather-app
npm install
npm start
```

While `npm install` runs, make some tea. ☕ Then open http://localhost:4200/ to see the weather you could also see through a window.

| Command                     | What it does                            |
| --------------------------- | --------------------------------------- |
| `npm start`                 | Runs the app while you work on it       |
| `npx ng test --watch=false` | Runs all the tests once (green is good) |
| `npm run build`             | Builds the app into `dist/`             |

## Project structure

```text
src/
├── app/
│   ├── app.routes.ts          Which link opens which page
│   ├── core/                  Theme, page transitions, the Hinglish switch and the credits
│   ├── features/
│   │   ├── intro/             The front page, with the gossip demo
│   │   ├── not-found/         The page for links that go nowhere
│   │   └── weather/
│   │       ├── api/           Request URLs, and turning responses into the app's own types
│   │       ├── city-search/   Search field and suggestions
│   │       ├── air-badge/     Air quality badge
│   │       ├── services/      The visitor's location
│   │       ├── utils/         Small helpers, such as reading a city from the link
│   │       └── weather-card/  The main page, plus its lessons, graph and stories in learn/
│   └── shared/                Lesson panel, topic menu, signal graph, divider, theme toggle and animations
└── styles/                    Colours, fonts, animation speeds and shared styles
```

Tests live next to the code they check, in files ending in `.spec.ts`. They're nosy neighbours, but helpful ones.

## Deployment

[deploy.yml](.github/workflows/deploy.yml) tests and builds every pull request into `master`. After a merge, it does it all again, because trust is earned. Then it publishes the app to GitHub Pages. If a test or the build fails, nothing new goes live.

GitHub Pages has no file called `/lesson/2`, so that link would normally show GitHub's own 404 page. To fix this, we copy the app's main page and call it `404.html`. Now the app starts, reads the link and opens the right lesson. Getting lost has never been so productive. 🧭

## Privacy

- The app asks for your location and rounds it to about 1 km before sending it to Open-Meteo. If you say no, it shows London. No hard feelings. If the link already has a city, the app doesn't ask.
- Your own location never goes in the link, so sharing the link doesn't share where you are.
- Your searches go to Photon. When you pick a place, its coordinates go to Open-Meteo. Its name and coordinates also go in the link, so your browser history keeps them. If you open or refresh that link, GitHub Pages sees them too.
- The fonts (even the handwriting) and icons come from Google Fonts.
- Your colour theme, your light or dark choice and the Hinglish switch are saved only in your browser.
- There are no accounts and no analytics. The graph does watch what you do, but it has the memory of a goldfish. Refresh the page, and it forgets everything. 🐠

## Licence

© 2026 Rashika Varshney. All rights reserved. You're welcome to read the code and run it on your computer to try it out. Please don't copy or republish the code, the lessons, the text or the design. See [LICENSE](LICENSE) for the details. The libraries, fonts and data below keep their own licences.

## Credits

This app doesn't make the weather, so please don't blame it for the rain. ☔ Thanks to:

- **Weather:** [Weather data by Open-Meteo.com](https://open-meteo.com/), under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The app rounds temperatures, converts them to °F, and turns weather codes into descriptions.
- **Air quality:** CAMS ENSEMBLE and CAMS global forecasts from the [Copernicus Atmosphere Monitoring Service](https://atmosphere.copernicus.eu/), through [Open-Meteo](https://open-meteo.com/). The app adds the labels and colours.
- **Place search:** [Photon](https://photon.komoot.io/) by komoot, with data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright).

This is an independent learning project. It isn't affiliated with Google or the Angular team.
