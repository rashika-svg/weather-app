import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Hinglish } from '../../../core/hinglish/hinglish';
import { LessonPart, PartsLesson } from '../lesson.model';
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
  questions: [
    { question: 'What is a form?', answer: 'A tree of fields.', inNotebook: true },
    { question: 'What is debounce?', answer: 'It waits.', notInApp: 'One short field.' },
  ],
};

describe('LessonSummary', () => {
  let fixture: ComponentFixture<LessonSummary>;
  let summary: HTMLElement;
  let restarts: number;

  const getRules = () =>
    [...summary.querySelectorAll('.summary-rule')].map((rule) => rule.textContent?.trim());

  beforeEach(async () => {
    localStorage.clear();
    fixture = TestBed.createComponent(LessonSummary);
    fixture.componentRef.setInput('lesson', LESSON);
    restarts = 0;
    fixture.componentInstance.restart.subscribe(() => restarts++);
    summary = fixture.nativeElement;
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

  it('asks only the notebook questions under Check yourself', () => {
    const cards = summary.querySelectorAll('app-question-card');
    expect(cards.length).toBe(1);
    expect(cards[0].textContent).toContain('What is a form?');
  });

  it('keeps every question one click away', async () => {
    const fold = summary.querySelector<HTMLDetailsElement>('details.all-questions')!;
    expect(fold.querySelector('summary')?.textContent).toContain('All the questions (2)');
    expect(summary.querySelector('app-interview-questions')).toBeNull();

    fold.open = true;
    fold.dispatchEvent(new Event('toggle'));
    await fixture.whenStable();
    expect(summary.querySelector('app-interview-questions')?.textContent).toContain(
      'What is debounce?',
    );
  });

  it('starts the parts again', async () => {
    summary.querySelector<HTMLButtonElement>('.restart')!.click();
    await fixture.whenStable();
    expect(restarts).toBe(1);
  });
});
