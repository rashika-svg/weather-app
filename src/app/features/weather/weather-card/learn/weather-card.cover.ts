import { Cover } from '@shared/learn/lesson.model';
import { AUTHOR } from '../../../../core/credits/credits';

export const COVER: Cover = {
  title: 'Angular 22',
  subtitle: 'Lessons, experiments and interview answers',
  icon: 'partly_cloudy_day',
  label: [
    { name: 'Name', value: 'A future senior developer' },
    { name: 'Subject', value: 'Signals, and some weather' },
    { name: 'Class', value: 'Standalone (no NgModule)' },
    { name: 'If lost, return to', value: 'the main branch' },
    { name: 'Written by', value: AUTHOR.name },
  ],
};
