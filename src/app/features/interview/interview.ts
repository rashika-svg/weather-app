import {
  afterRenderEffect,
  Component,
  computed,
  DOCUMENT,
  ElementRef,
  inject,
  input,
  linkedSignal,
  resource,
  untracked,
  viewChild,
} from '@angular/core';
import { MatButton } from '@angular/material/button';
import { MatIcon } from '@angular/material/icon';
import { RouterLink } from '@angular/router';
import { InterviewQuestion } from '@shared/learn/lesson.model';
import { QuestionCard } from '@shared/learn/question-card/question-card';
import { getQuestionKey, QuestionMark, QuestionProgress } from '@shared/learn/question-progress';
import { TOPICS } from '../weather/weather-card/learn/weather-card.topics';
import { getFilterFromLink, getLessonFromLink, QuestionFilter } from './interview-link';

const FILTERS: { id: QuestionFilter; name: string }[] = [
  { id: 'all', name: 'All' },
  { id: 'again', name: 'Again' },
  { id: 'in-app', name: 'In this app' },
  { id: 'not-in-app', name: 'Not in this app' },
];

const STEPS = TOPICS.map((topic) => topic.step);

// The keys of the questions with this mark.
function getMarkedKeys(marks: Record<string, QuestionMark>, mark: QuestionMark): Set<string> {
  return new Set(Object.keys(marks).filter((key) => marks[key] === mark));
}

// Does the question belong under this filter? "Again" is the set of questions marked Again.
function matchQuestion(question: InterviewQuestion, filter: QuestionFilter, isAgain: boolean) {
  if (filter === 'again') return isAgain;
  if (filter === 'in-app') return !question.notInApp;
  if (filter === 'not-in-app') return Boolean(question.notInApp);
  return true;
}

// Every lesson's interview questions, one topic at a time, with Got it and Again saved in this browser.
@Component({
  selector: 'app-interview',
  imports: [MatButton, MatIcon, RouterLink, QuestionCard],
  templateUrl: './interview.html',
  styleUrl: './interview.scss',
})
export class Interview {
  // From the link: ?lesson=7 opens one topic, and ?show=again filters the questions.
  readonly lesson = input<unknown>();
  readonly show = input<unknown>();

  protected readonly filters = FILTERS;
  protected readonly lessonStep = computed(() => getLessonFromLink(this.lesson(), STEPS));
  protected readonly filter = computed(() => getFilterFromLink(this.show()));

  // Every question file at once, because the counts and filters cover every topic.
  protected readonly topics = resource({
    loader: () =>
      Promise.all(
        TOPICS.map(async ({ step, title, loadQuestions }) => ({
          step,
          title,
          questions: await loadQuestions(),
        })),
      ),
  });

  private readonly progress = inject(QuestionProgress);
  // "Again" lists what was marked Again when you chose it, so a card you mark Got it stays put.
  private readonly againKeys = linkedSignal({
    source: () => [this.lessonStep(), this.filter()],
    computation: () => untracked(() => getMarkedKeys(this.progress.marks(), 'again')),
  });

  // Each topic with the questions the filter lets through, and how many of all of them you've got.
  protected readonly rows = computed(() => {
    const filter = this.filter();
    const againKeys = this.againKeys();
    const gotKeys = getMarkedKeys(this.progress.marks(), 'got-it');
    return (this.topics.value() ?? []).map(({ step, title, questions }) => ({
      step,
      title,
      questions: questions.filter((question) =>
        matchQuestion(question, filter, againKeys.has(getQuestionKey(step, question))),
      ),
      total: questions.length,
      got: questions.filter((question) => gotKeys.has(getQuestionKey(step, question))).length,
    }));
  });

  protected readonly openRow = computed(() =>
    this.rows().find((row) => row.step === this.lessonStep()),
  );
  // Topics with nothing under the filter drop out of the list.
  protected readonly listedRows = computed(() => this.rows().filter((row) => row.questions.length));

  // The topic you're on, or all of them.
  private readonly scope = computed(() => {
    const topics = this.topics.value() ?? [];
    const open = topics.filter((topic) => topic.step === this.lessonStep());
    return open.length ? open : topics;
  });

  protected readonly score = computed(() => {
    const gotKeys = getMarkedKeys(this.progress.marks(), 'got-it');
    const keys = this.scope().flatMap(({ step, questions }) =>
      questions.map((question) => getQuestionKey(step, question)),
    );
    return { got: keys.filter((key) => gotKeys.has(key)).length, total: keys.length };
  });

  // How many questions each filter has, with today's marks.
  protected readonly counts = computed(() => {
    const againKeys = getMarkedKeys(this.progress.marks(), 'again');
    const counts = {} as Record<QuestionFilter, number>;
    for (const { id } of FILTERS) {
      counts[id] = this.scope().flatMap(({ step, questions }) =>
        questions.filter((question) =>
          matchQuestion(question, id, againKeys.has(getQuestionKey(step, question))),
        ),
      ).length;
    }
    return counts;
  });

  protected readonly emptyText = computed(() =>
    this.filter() === 'again'
      ? 'Nothing to try again. Mark a question Again, and it waits for you here.'
      : 'No questions here with this filter.',
  );

  private readonly document = inject(DOCUMENT);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly topicTitle = viewChild<ElementRef<HTMLElement>>('topicTitle');

  constructor() {
    // The link you clicked is gone, so the focus moves to the topic's title, or back to the topic's link.
    let shownStep: number | undefined | 'start' = 'start';
    afterRenderEffect(() => {
      const step = this.lessonStep();
      const title = this.topicTitle();
      if (!this.topics.hasValue() || step === shownStep) return;
      const lastStep = shownStep;
      shownStep = step;
      if (lastStep === 'start') return;
      if (step) title?.nativeElement.focus();
      else this.host.nativeElement.querySelector<HTMLElement>(`[data-step="${lastStep}"]`)?.focus();
    });
  }

  // After a new version goes live, old files are gone, and only a reload finds the new ones.
  protected reloadPage() {
    this.document.location.reload();
  }
}
