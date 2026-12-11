import { Component, computed, inject, input, output, resource } from '@angular/core';
import { MatButton } from '@angular/material/button';
import { MatIcon } from '@angular/material/icon';
import { RouterLink } from '@angular/router';
import { Hinglish } from '../../../core/hinglish/hinglish';
import { CodeBlock } from '../code-block/code-block';
import { PartsLesson, QuestionLoader } from '../lesson.model';
import { QuestionCard } from '../question-card/question-card';
import { RichText } from '../rich-text/rich-text';

// The page to come back to: every part's rule, all the code, and a few questions to test yourself.
@Component({
  selector: 'app-lesson-summary',
  imports: [MatButton, MatIcon, RouterLink, CodeBlock, QuestionCard, RichText],
  templateUrl: './lesson-summary.html',
  styleUrl: './lesson-summary.scss',
})
export class LessonSummary {
  readonly lesson = input.required<PartsLesson>();
  // Downloads the lesson's question file, once you reach the summary.
  readonly loadQuestions = input<QuestionLoader>();
  readonly restart = output();

  protected readonly hinglish = inject(Hinglish);
  protected readonly rules = computed(() =>
    this.lesson().parts.map((part) =>
      this.hinglish.shown() ? part.rule.hinglish : part.rule.english,
    ),
  );
  protected readonly questions = resource({
    params: () => this.loadQuestions(),
    loader: ({ params: loadQuestions }) => loadQuestions(),
  });
  protected readonly notebookQuestions = computed(() =>
    this.questions.hasValue()
      ? this.questions.value().filter((question) => question.inNotebook)
      : [],
  );
}
