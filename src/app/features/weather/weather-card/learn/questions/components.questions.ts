import { BindingIllustration } from '@shared/learn/illustrations/binding-illustration';
import { BootstrapIllustration } from '@shared/learn/illustrations/bootstrap-illustration';
import { HostIllustration } from '@shared/learn/illustrations/host-illustration';
import { InterviewQuestion } from '@shared/learn/lesson.model';

// Lesson 1's interview questions, downloaded by the interview page and by the lesson's summary.
export const QUESTIONS: InterviewQuestion[] = [
  {
    question: 'What is a standalone component, and why did NgModules retire?',
    answer:
      'A standalone component ==lists its own dependencies== in `imports`. No central module has to know it exists, so every component is self-contained and easy to tree-shake.',
    points: [
      'Less boilerplate: no module file to keep in sync.',
      'Local reasoning: one file tells you everything it uses.',
      'Lazy loading is one line: `loadComponent: () => import(...)` (step 8).',
    ],
    trap: '"Can standalone and NgModule code mix?" Yes. A standalone component can import an NgModule, and an NgModule can import a standalone component. Migrations happen one file at a time.',
  },
  {
    question: 'What does `bootstrapApplication()` actually do?',
    illustration: BootstrapIllustration,
    answer: 'It is the ignition key.',
    points: [
      'Builds the root injector from the `appConfig` providers.',
      'Finds `<app-root>` in `index.html`.',
      'Renders `App` inside it and starts change detection.',
    ],
  },
  {
    question: '`{{ value }}` vs `[property]="value"`?',
    illustration: BindingIllustration,
    answer:
      '`{{ }}` writes text. `[ ]` ==sets a DOM property with its real type==: boolean, number, object, whatever you hand it.',
    points: ['Showing text? `{{ }}`.', 'Setting `title`, `src` or `disabled`? `[ ]`.'],
    trap: '`disabled="{{ false }}"` hands the DOM the string "false". Any non-empty string is truthy, so congratulations: your button is now disabled. Write `[disabled]="false"`.',
  },
  {
    question: 'What happens if you forget to add a component to `imports`?',
    answer:
      'The bouncer stops it at the door: ==the build fails==, loudly and helpfully. We tried it so you do not have to:',
    example: `✘ [ERROR] NG8001:
'app-weather-card' is not a known element
  Error occurs in the template
  of component App.`,
  },
  {
    question: 'What is `:host`, and why can my styles not leak?',
    illustration: HostIllustration,
    answer:
      "`:host` ==targets the component's own element==, `<app-weather-card>`. With the default emulated encapsulation, Angular stamps unique `_ngcontent` attributes on your elements and rewrites your selectors to match them.",
    points: [
      '`.city-name` in this file cannot touch any other `.city-name`.',
      'Need to escape the fence? Use global `styles.scss`, or `ViewEncapsulation.None` if you enjoy chaos.',
    ],
  },
];
