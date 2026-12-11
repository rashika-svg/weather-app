import { NgComponentOutlet } from '@angular/common';
import { Component, computed, inject, input, linkedSignal } from '@angular/core';
import { MatButton } from '@angular/material/button';
import { MatIcon } from '@angular/material/icon';
import { CodeBlock } from '../code-block/code-block';
import { InterviewQuestion } from '../lesson.model';
import { getQuestionKey, QuestionMark, QuestionProgress } from '../question-progress';
import { RichText } from '../rich-text/rich-text';

// One question to answer in your head first. Then the answer, the rest under More, and how it went.
@Component({
  selector: 'app-question-card',
  imports: [NgComponentOutlet, MatButton, MatIcon, CodeBlock, RichText],
  templateUrl: './question-card.html',
  styleUrl: './question-card.scss',
})
export class QuestionCard {
  readonly question = input.required<InterviewQuestion>();
  // The lesson it belongs to, so the same question in two lessons keeps two marks.
  readonly step = input.required<number>();

  // A new question starts hidden again.
  protected readonly answerShown = linkedSignal({
    source: this.question,
    computation: () => false,
  });
  protected readonly hasMore = computed(() => {
    const { notInApp, points, illustration, example, trap } = this.question();
    return Boolean(notInApp || points?.length || illustration || example || trap);
  });

  private readonly progress = inject(QuestionProgress);
  private readonly key = computed(() => getQuestionKey(this.step(), this.question()));
  protected readonly mark = computed(() => this.progress.marks()[this.key()]);

  // Pressing your mark again takes it off.
  protected markQuestion(mark: QuestionMark) {
    this.progress.markQuestion(this.key(), mark === this.mark() ? undefined : mark);
  }
}
