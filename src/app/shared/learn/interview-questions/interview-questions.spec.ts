import { ComponentFixture, TestBed } from '@angular/core/testing';
import { InterviewQuestion } from '../lesson.model';
import { InterviewQuestions } from './interview-questions';

const questions: InterviewQuestion[] = [
  {
    question: 'What is a signal?',
    answer: 'A box that tells readers.',
    example: '{{ unit() }}',
    trap: 'Setting the same value does nothing.',
  },
  { question: 'What is a computed?', answer: 'A formula.' },
];

describe('InterviewQuestions', () => {
  let fixture: ComponentFixture<InterviewQuestions>;
  let element: HTMLElement;

  const getTexts = (selector: string) =>
    [...element.querySelectorAll(selector)].map((el) => el.textContent?.trim());
  const countOpenAnswers = () => element.querySelectorAll('.question.mat-expanded').length;

  async function showQuestions(list: InterviewQuestion[]) {
    fixture.componentRef.setInput('questions', list);
    await fixture.whenStable();
  }

  async function toggleAll() {
    element.querySelector<HTMLElement>('.toggle-all')!.click();
    await fixture.whenStable();
  }

  beforeEach(async () => {
    fixture = TestBed.createComponent(InterviewQuestions);
    element = fixture.nativeElement;
    await showQuestions(questions);
  });

  it('numbers the questions and says how many there are', async () => {
    expect(getTexts('.question-number')).toEqual(['Q1', 'Q2']);
    expect(getTexts('.interview-count')).toEqual(['2 questions']);
    await showQuestions([questions[0]]);
    expect(getTexts('.interview-count')).toEqual(['1 question']);
  });

  // Worth knowing for an interview, even though this app has no use for it.
  it('tags a question the app does not use, and says why', async () => {
    await showQuestions([
      {
        question: 'What does untracked() do?',
        answer: 'Reads without following.',
        notInApp: 'Nothing here needs it.',
      },
      questions[1],
    ]);
    expect(getTexts('.not-in-app-tag')).toEqual(['Not in this app']);
    await toggleAll();
    expect(getTexts('.answer-label')).toEqual(['In short', 'Why not in this app', 'In short']);
    expect(getTexts('.not-in-app-text')).toEqual(['Nothing here needs it.']);
  });

  it('labels each part of an answer', () => {
    expect(getTexts('.answer-label')).toEqual(['In short', 'Example', 'In short']);
    expect(getTexts('.trap-label')).toEqual(['Watch out']);
  });

  it('opens and closes every answer at once', async () => {
    expect(countOpenAnswers()).toBe(0);
    await toggleAll();
    expect(countOpenAnswers()).toBe(2);
    expect(getTexts('.toggle-all')).toEqual(['Close all']);
    await toggleAll();
    expect(countOpenAnswers()).toBe(0);
  });

  it('starts with every answer closed when the questions change', async () => {
    await toggleAll();
    await showQuestions([...questions]);
    expect(countOpenAnswers()).toBe(0);
  });
});
