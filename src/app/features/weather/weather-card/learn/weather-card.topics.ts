import { Topic } from '@shared/learn/lesson.model';

// The menu needs only the names. import() makes each lesson, and its questions, a file of its own.
export const TOPICS: Topic[] = [
  {
    step: 1,
    title: 'Components',
    load: () => import('./lessons/components.lesson').then((file) => file.LESSON),
    loadQuestions: () => import('./questions/components.questions').then((file) => file.QUESTIONS),
  },
  {
    step: 2,
    title: 'Signals',
    load: () => import('./lessons/signals.lesson').then((file) => file.LESSON),
    loadQuestions: () => import('./questions/signals.questions').then((file) => file.QUESTIONS),
  },
  {
    step: 3,
    title: 'Async reactivity',
    load: () => import('./lessons/async.lesson').then((file) => file.LESSON),
    loadQuestions: () => import('./questions/async.questions').then((file) => file.QUESTIONS),
  },
  {
    step: 4,
    title: 'Search, location and air',
    load: () => import('./lessons/search.lesson').then((file) => file.LESSON),
    loadQuestions: () => import('./questions/search.questions').then((file) => file.QUESTIONS),
  },
  {
    step: 5,
    title: 'Routing and lazy loading',
    load: () => import('./lessons/routing.lesson').then((file) => file.LESSON),
    loadQuestions: () => import('./questions/routing.questions').then((file) => file.QUESTIONS),
  },
  {
    step: 6,
    title: '@defer and performance',
    load: () => import('./lessons/defer.lesson').then((file) => file.LESSON),
    loadQuestions: () => import('./questions/defer.questions').then((file) => file.QUESTIONS),
  },
  {
    step: 7,
    title: 'Signal Forms',
    load: () => import('./lessons/forms.lesson').then((file) => file.LESSON),
    loadQuestions: () => import('./questions/forms.questions').then((file) => file.QUESTIONS),
  },
];
