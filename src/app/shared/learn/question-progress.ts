import { Service, signal } from '@angular/core';
import { getSavedChoice, saveChoice } from '@shared/utils/storage';
import { InterviewQuestion } from './lesson.model';

const QUESTIONS_KEY = 'weather-app-questions';

export type QuestionMark = 'got-it' | 'again';

// One name per question, the same in the notebook and on the interview page.
export function getQuestionKey(step: number, question: InterviewQuestion): string {
  return `${step}:${question.question}`;
}

// Anyone can edit storage, so only marks we know survive the trip back.
function readMarks(): Record<string, QuestionMark> {
  try {
    const saved: unknown = JSON.parse(getSavedChoice(QUESTIONS_KEY) ?? '{}');
    if (typeof saved !== 'object' || saved === null || Array.isArray(saved)) return {};
    const marks = Object.entries(saved).filter(([, mark]) => mark === 'got-it' || mark === 'again');
    return Object.fromEntries(marks);
  } catch {
    return {};
  }
}

// Which questions you've got, and which to try again. Saved in this browser only, like the theme.
@Service()
export class QuestionProgress {
  readonly marks = signal(readMarks());

  markQuestion(key: string, mark: QuestionMark) {
    this.marks.update((marks) => ({ ...marks, [key]: mark }));
    saveChoice(QUESTIONS_KEY, JSON.stringify(this.marks()));
  }
}
