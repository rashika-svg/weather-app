import { ComponentFixture, TestBed } from '@angular/core/testing';
import { InterviewQuestion } from '../lesson.model';
import { QuestionCard } from './question-card';
import { QuestionProgress } from '../question-progress';

const QUESTION: InterviewQuestion = {
  question: 'What does `submit()` do?',
  answer: 'It marks every field touched, then runs your action if every rule passes.',
  points: ['It returns a promise of whether it saved.'],
  example: 'await submit(form, save);',
  trap: 'It does nothing with a disabled field.',
};

const NOT_IN_APP: InterviewQuestion = {
  question: 'What does `debounce()` do?',
  answer: 'It waits before writing the value.',
  notInApp: 'Our form has one short field.',
};

describe('QuestionCard', () => {
  let fixture: ComponentFixture<QuestionCard>;
  let card: HTMLElement;

  async function createCard(question = QUESTION) {
    fixture = TestBed.createComponent(QuestionCard);
    fixture.componentRef.setInput('question', question);
    fixture.componentRef.setInput('step', 7);
    card = fixture.nativeElement;
    await fixture.whenStable();
  }

  async function click(selector: string) {
    card.querySelector<HTMLButtonElement>(selector)!.click();
    await fixture.whenStable();
  }

  beforeEach(() => localStorage.clear());

  it('hides the answer until you ask for it', async () => {
    await createCard();
    expect(card.textContent).toContain('What does submit() do?');
    expect(card.textContent).not.toContain('marks every field touched');

    await click('.show-answer');
    expect(card.textContent).toContain('marks every field touched');
    expect(card.querySelector('.show-answer')).toBeNull();
  });

  it('opens the rest under More', async () => {
    await createCard();
    await click('.show-answer');
    const more = card.querySelector('details.card-more')!;
    expect(more.querySelector('summary')?.textContent).toContain('More');
    expect(more.textContent).toContain('Go deeper');
    expect(more.textContent).toContain('returns a promise');
    expect(more.querySelector('app-code-block')?.textContent).toContain(
      'await submit(form, save);',
    );
    expect(more.textContent).toContain('Watch out');
    expect(more.textContent).toContain('disabled field');
  });

  it('says why a question is not in this app', async () => {
    await createCard(NOT_IN_APP);
    expect(card.querySelector('.not-in-app-tag')?.textContent).toContain('Not in this app');
    await click('.show-answer');
    const more = card.querySelector('details.card-more')!;
    expect(more.textContent).toContain('Why not in this app');
    expect(more.textContent).toContain('one short field');
  });

  it('has nothing under More when there is no more', async () => {
    await createCard({ question: 'Q?', answer: 'A.' });
    await click('.show-answer');
    expect(card.querySelector('details.card-more')).toBeNull();
  });

  it('remembers Got it and Again', async () => {
    await createCard();
    const gotIt = () => card.querySelector('.mark-got-it')!;
    const again = () => card.querySelector('.mark-again')!;
    expect(gotIt().getAttribute('aria-pressed')).toBe('false');

    await click('.mark-got-it');
    expect(gotIt().getAttribute('aria-pressed')).toBe('true');
    expect(again().getAttribute('aria-pressed')).toBe('false');

    // Like coming back tomorrow.
    TestBed.resetTestingModule();
    await createCard();
    expect(gotIt().getAttribute('aria-pressed')).toBe('true');

    await click('.mark-again');
    expect(again().getAttribute('aria-pressed')).toBe('true');
    expect(gotIt().getAttribute('aria-pressed')).toBe('false');
  });

  it('clears your mark when you press it again', async () => {
    await createCard();
    await click('.mark-got-it');
    await click('.mark-got-it');
    expect(card.querySelector('.mark-got-it')?.getAttribute('aria-pressed')).toBe('false');
    expect(TestBed.inject(QuestionProgress).marks()).toEqual({});
  });
});
