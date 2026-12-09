import { Component, computed, inject, input, output, signal } from '@angular/core';
import { MatButton } from '@angular/material/button';
import { MatIcon } from '@angular/material/icon';
import { Hinglish } from '../../../core/hinglish/hinglish';
import { CodeBlock } from '../code-block/code-block';
import { InterviewQuestions } from '../interview-questions/interview-questions';
import { PartsLesson } from '../lesson.model';
import { QuestionCard } from '../question-card/question-card';
import { RichText } from '../rich-text/rich-text';

// The page to come back to: every part's rule, all the code, and a few questions to test yourself.
@Component({
  selector: 'app-lesson-summary',
  imports: [MatButton, MatIcon, CodeBlock, InterviewQuestions, QuestionCard, RichText],
  templateUrl: './lesson-summary.html',
  styleUrl: './lesson-summary.scss',
})
export class LessonSummary {
  readonly lesson = input.required<PartsLesson>();
  readonly restart = output();

  protected readonly hinglish = inject(Hinglish);
  protected readonly rules = computed(() =>
    this.lesson().parts.map((part) =>
      this.hinglish.shown() ? part.rule.hinglish : part.rule.english,
    ),
  );
  protected readonly notebookQuestions = computed(() =>
    this.lesson().questions.filter((question) => question.inNotebook),
  );
  // The full list only downloads once you open it.
  protected readonly allQuestionsOpen = signal(false);

  protected updateAllQuestions(event: Event) {
    if ((event.target as HTMLDetailsElement).open) this.allQuestionsOpen.set(true);
  }
}
