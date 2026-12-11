import { TestBed } from '@angular/core/testing';
import { vi } from 'vitest';
import { getQuestionKey, QuestionProgress } from './question-progress';

describe('QuestionProgress', () => {
  beforeEach(() => localStorage.clear());
  afterEach(() => vi.restoreAllMocks());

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

  it('clears a mark', () => {
    const progress = TestBed.inject(QuestionProgress);
    progress.markQuestion('1:Q', 'again');
    progress.markQuestion('1:Q', undefined);
    expect(progress.marks()).toEqual({});
    expect(localStorage.getItem('weather-app-questions')).toBe('{}');
  });

  // Like the summary open in one browser tab, and the interview page in another.
  it("keeps another tab's marks when it saves", () => {
    const progress = TestBed.inject(QuestionProgress);
    localStorage.setItem('weather-app-questions', JSON.stringify({ '2:Other': 'got-it' }));
    progress.markQuestion('1:Q', 'again');
    const both = { '2:Other': 'got-it', '1:Q': 'again' };
    expect(progress.marks()).toEqual(both);
    expect(JSON.parse(localStorage.getItem('weather-app-questions')!)).toEqual(both);
  });

  // Some browsers block storage, and it can be full. The marks still work until you reload.
  it('keeps every mark on screen when storage is blocked', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('blocked');
    });
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('blocked');
    });
    const progress = TestBed.inject(QuestionProgress);
    progress.markQuestion('1:A', 'got-it');
    progress.markQuestion('1:B', 'again');
    expect(progress.marks()).toEqual({ '1:A': 'got-it', '1:B': 'again' });
  });

  it('picks up marks another tab saved', () => {
    const progress = TestBed.inject(QuestionProgress);
    localStorage.setItem('weather-app-questions', JSON.stringify({ '2:Other': 'got-it' }));
    window.dispatchEvent(new StorageEvent('storage', { key: 'weather-app-theme' }));
    expect(progress.marks()).toEqual({});

    window.dispatchEvent(new StorageEvent('storage', { key: 'weather-app-questions' }));
    expect(progress.marks()).toEqual({ '2:Other': 'got-it' });
  });
});

describe('getQuestionKey', () => {
  it('names a question by its lesson and its text', () => {
    expect(getQuestionKey(7, { question: 'What does `submit()` do?', answer: '' })).toBe(
      '7:What does `submit()` do?',
    );
  });
});
