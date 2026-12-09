import { TestBed } from '@angular/core/testing';
import { getQuestionKey, QuestionProgress } from './question-progress';

describe('QuestionProgress', () => {
  beforeEach(() => localStorage.clear());

  it('starts with nothing marked', () => {
    expect(TestBed.inject(QuestionProgress).marks()).toEqual({});
  });

  it('remembers a mark after a reload', () => {
    TestBed.inject(QuestionProgress).markQuestion('7:What is a form?', 'again');
    expect(TestBed.inject(QuestionProgress).marks()).toEqual({ '7:What is a form?': 'again' });

    // A fresh app, like after a reload, reads it back from storage.
    TestBed.resetTestingModule();
    expect(TestBed.inject(QuestionProgress).marks()).toEqual({ '7:What is a form?': 'again' });
  });

  it('changes its mind when you do', () => {
    const progress = TestBed.inject(QuestionProgress);
    progress.markQuestion('7:Q', 'again');
    progress.markQuestion('7:Q', 'got-it');
    expect(progress.marks()).toEqual({ '7:Q': 'got-it' });
  });

  it('ignores broken storage', () => {
    localStorage.setItem('weather-app-questions', '{not json');
    expect(TestBed.inject(QuestionProgress).marks()).toEqual({});
  });

  it('keeps only marks it knows', () => {
    localStorage.setItem(
      'weather-app-questions',
      JSON.stringify({ '1:A': 'got-it', '1:B': 'maybe', '1:C': 3 }),
    );
    expect(TestBed.inject(QuestionProgress).marks()).toEqual({ '1:A': 'got-it' });
  });

  it('ignores storage that is not a list of marks', () => {
    localStorage.setItem('weather-app-questions', '["got-it"]');
    expect(TestBed.inject(QuestionProgress).marks()).toEqual({});
  });
});

describe('getQuestionKey', () => {
  it('names a question by its lesson and its text', () => {
    expect(getQuestionKey(7, { question: 'What does `submit()` do?', answer: '' })).toBe(
      '7:What does `submit()` do?',
    );
  });
});
