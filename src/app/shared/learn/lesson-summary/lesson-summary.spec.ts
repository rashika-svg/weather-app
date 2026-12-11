import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Hinglish } from '../../../core/hinglish/hinglish';
import { InterviewQuestion, LessonPart, PartsLesson, QuestionLoader } from '../lesson.model';
import { LessonSummary } from './lesson-summary';

const createPart = (english: string, hinglish: string): LessonPart => ({
  task: 'Click something.',
  doneWhen: { action: 'unit' },
  rule: { english, hinglish },
});

const LESSON: PartsLesson = {
  step: 7,
  title: 'Signal Forms',
  summary: 'Forms made of signals.',
  parts: [
    createPart('A form is a tree of fields.', 'Form fields ka ek tree hai.'),
    createPart('Errors wait for `touched()`.', 'Errors `touched()` ka wait karte hain.'),
    createPart('One effect writes storage.', 'Storage ek hi effect likhta hai.'),
  ],
  code: [{ file: 'place-form.ts', code: 'form(this.place)' }],
  oldWay: 'new FormGroup({})',
  newWay: 'form(signal({}))',
};

// The lesson's question file.
const QUESTIONS: InterviewQuestion[] = [
  { question: 'What is a form?', answer: 'A tree of fields.', inNotebook: true },
  { question: 'What is debounce?', answer: 'It waits.', notInApp: 'One short field.' },
];

describe('LessonSummary', () => {
  let fixture: ComponentFixture<LessonSummary>;
  let summary: HTMLElement;
  let restarts: number;

  const getRules = () =>
    [...summary.querySelectorAll('.summary-rule')].map((rule) => rule.textContent?.trim());

  function createSummary(loadQuestions: QuestionLoader) {
    fixture = TestBed.createComponent(LessonSummary);
    fixture.componentRef.setInput('lesson', LESSON);
    fixture.componentRef.setInput('loadQuestions', loadQuestions);
    restarts = 0;
    fixture.componentInstance.restart.subscribe(() => restarts++);
    summary = fixture.nativeElement;
  }

  // whenStable() would wait for a download that never ends, so this only gives Angular a moment.
  async function updateView() {
    TestBed.tick();
    await new Promise((resolve) => setTimeout(resolve));
    TestBed.tick();
  }

  beforeEach(async () => {
    localStorage.clear();
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    createSummary(async () => QUESTIONS);
    await fixture.whenStable();
  });

  it('lists the rule from every part, in order', () => {
    expect(getRules()).toEqual([
      'A form is a tree of fields.',
      'Errors wait for touched().',
      'One effect writes storage.',
    ]);
  });

  it('lists the rules in Hinglish when the switch is on', async () => {
    TestBed.inject(Hinglish).toggleHinglish();
    await fixture.whenStable();
    expect(getRules()[0]).toBe('Form fields ka ek tree hai.');
    expect(summary.querySelector('.summary-rules')?.getAttribute('lang')).toBe('hi-Latn');
  });

  it('folds away all the code, with the old and new ways', () => {
    const fold = summary.querySelector<HTMLDetailsElement>('details.all-code')!;
    expect(fold.open).toBe(false);
    expect(fold.querySelector('summary')?.textContent).toContain('All the code');
    expect(fold.textContent).toContain('place-form.ts');
    expect(fold.querySelector('.old-way')?.textContent).toContain('new FormGroup({})');
    expect(fold.querySelector('.new-way')?.textContent).toContain('form(signal({}))');
  });

  it('asks only the notebook questions from the question file under Check yourself', () => {
    const cards = summary.querySelectorAll('app-question-card');
    expect(cards.length).toBe(1);
    expect(cards[0].textContent).toContain('What is a form?');
  });

  it('links to the rest of the questions on the interview page', () => {
    const link = summary.querySelector('a.more-questions');
    expect(link?.getAttribute('href')).toBe('/interview?lesson=7');
    expect(link?.textContent).toContain('More questions on this topic (2)');
    expect(summary.querySelector('details.all-questions')).toBeNull();
  });

  it('says so while the questions download', async () => {
    createSummary(() => new Promise(() => {}));
    await updateView();
    expect(summary.querySelector('.questions-status')?.textContent).toContain(
      'Loading the questions',
    );
    expect(summary.querySelector('app-question-card')).toBeNull();
    expect(summary.querySelector('a.more-questions')).toBeNull();
  });

  it("says so when the questions don't download", async () => {
    createSummary(() => Promise.reject(new Error('offline')));
    await updateView();
    expect(summary.querySelector('.questions-status')?.textContent).toContain(
      "The questions didn't download",
    );
  });

  it('starts the parts again', async () => {
    summary.querySelector<HTMLButtonElement>('.restart')!.click();
    await fixture.whenStable();
    expect(restarts).toBe(1);
  });
});
