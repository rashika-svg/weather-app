import { NgComponentOutlet } from '@angular/common';
import { Component, computed, input, linkedSignal } from '@angular/core';
import { MatButton } from '@angular/material/button';
import {
  MatAccordion,
  MatExpansionPanel,
  MatExpansionPanelHeader,
  MatExpansionPanelTitle,
} from '@angular/material/expansion';
import { MatIcon } from '@angular/material/icon';
import { CodeBlock } from '../code-block/code-block';
import { InterviewQuestion } from '../lesson.model';
import { RichText } from '../rich-text/rich-text';

@Component({
  selector: 'app-interview-questions',
  imports: [
    NgComponentOutlet,
    MatButton,
    MatAccordion,
    MatExpansionPanel,
    MatExpansionPanelHeader,
    MatExpansionPanelTitle,
    MatIcon,
    CodeBlock,
    RichText,
  ],
  templateUrl: './interview-questions.html',
  styleUrl: './interview-questions.scss',
})
export class InterviewQuestions {
  readonly questions = input.required<InterviewQuestion[]>();

  // Which answers are open, by position. Its source is the questions, so a new lesson starts closed.
  protected readonly openQuestions = linkedSignal({
    source: this.questions,
    computation: () => new Set<number>(),
  });
  protected readonly questionCount = computed(() => {
    const count = this.questions().length;
    return `${count} ${count === 1 ? 'question' : 'questions'}`;
  });
  protected readonly allQuestionsOpen = computed(
    () => this.openQuestions().size === this.questions().length,
  );

  protected updateOpenQuestions(index: number, open: boolean) {
    // The panel also reports changes we made ourselves. Those need no new Set.
    if (this.openQuestions().has(index) === open) return;
    this.openQuestions.update((current) => {
      const next = new Set(current);
      if (open) next.add(index);
      else next.delete(index);
      return next;
    });
  }

  protected toggleAllQuestions() {
    const every = this.questions().map((_, index) => index);
    this.openQuestions.set(new Set(this.allQuestionsOpen() ? [] : every));
  }
}
