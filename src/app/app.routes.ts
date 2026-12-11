import { CanMatchFn, Routes } from '@angular/router';
import { AUTHOR } from './core/credits/credits';
import { TOPICS } from './features/weather/weather-card/learn/weather-card.topics';
import { WeatherCard } from './features/weather/weather-card/weather-card';

// Page 0 is the notebook's cover.
const PAGES = [0, ...TOPICS.map((topic) => topic.step)];

// A guard. There is no lesson 99, so /lesson/99 doesn't match and the router tries the next route.
const checkLesson: CanMatchFn = (_route, segments) =>
  PAGES.some((page) => `${page}` === segments[1].path);

export const routes: Routes = [
  // pathMatch 'full' means only an empty path. Without it, '' would match the start of every link.
  // Lazy: shared links skip the intro, so people who open one never download it.
  {
    path: '',
    pathMatch: 'full',
    title: `Angular 22 Lab by ${AUTHOR.name}`,
    loadComponent: () => import('./features/intro/intro').then((file) => file.Intro),
  },
  // Not lazy: almost everyone opens it, so loading it later would only add a wait.
  { path: 'lesson/:step', component: WeatherCard, canMatch: [checkLesson] },
  // Lazy: only people practising for an interview download it, with every lesson's questions.
  {
    path: 'interview',
    title: 'Interview prep · Angular 22 Lab',
    loadComponent: () => import('./features/interview/interview').then((file) => file.Interview),
  },
  // Lazy: most people never see this page, so it only downloads for someone who gets lost.
  {
    path: '**',
    title: 'Page not found · Angular 22 Lab',
    loadComponent: () => import('./features/not-found/not-found').then((file) => file.NotFound),
  },
];
