import { NgComponentOutlet } from '@angular/common';
import {
  Component,
  computed,
  ElementRef,
  input,
  linkedSignal,
  signal,
  viewChild,
} from '@angular/core';
import { MatButton } from '@angular/material/button';
import {
  MatAccordion,
  MatExpansionPanel,
  MatExpansionPanelHeader,
  MatExpansionPanelTitle,
} from '@angular/material/expansion';
import { MatIcon } from '@angular/material/icon';
import { MatTab, MatTabGroup } from '@angular/material/tabs';
import { AnimateChange } from '../../motion/animate-change';
import { CodeBlock } from '../code-block/code-block';
import { Lesson } from '../lesson.model';
import { RichText } from '../rich-text/rich-text';
import { TopicMenu } from '../topic-menu/topic-menu';

@Component({
  selector: 'app-learn-panel',
  imports: [
    AnimateChange,
    NgComponentOutlet,
    MatButton,
    MatTabGroup,
    MatTab,
    MatAccordion,
    MatExpansionPanel,
    MatExpansionPanelHeader,
    MatExpansionPanelTitle,
    MatIcon,
    CodeBlock,
    RichText,
    TopicMenu,
  ],
  templateUrl: './learn-panel.html',
  styleUrl: './learn-panel.scss',
})
export class LearnPanel {
  readonly lessons = input.required<Lesson[]>();

  protected readonly selectedIndex = signal(0);
  protected readonly lesson = computed(() => this.lessons()[this.selectedIndex()]);
  // Past either end there is no lesson, so these are undefined and the button hides.
  protected readonly previous = computed(() => this.lessons()[this.selectedIndex() - 1]);
  protected readonly next = computed(() => this.lessons()[this.selectedIndex() + 1]);

  // Which interview answers are open, by position. Its source is the lesson, so a new step starts closed.
  protected readonly openQuestions = linkedSignal({
    source: this.selectedIndex,
    computation: () => new Set<number>(),
  });
  protected readonly questionCount = computed(() => {
    const count = this.lesson().questions.length;
    return `${count} ${count === 1 ? 'question' : 'questions'}`;
  });
  protected readonly allQuestionsOpen = computed(
    () => this.openQuestions().size === this.lesson().questions.length,
  );

  private readonly body = viewChild.required<ElementRef<HTMLElement>>('body');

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
    const every = this.lesson().questions.map((_, index) => index);
    this.openQuestions.set(new Set(this.allQuestionsOpen() ? [] : every));
  }

  protected selectLesson(index: number) {
    this.selectedIndex.set(index);
    // A new step starts at the top, not wherever you stopped reading the last one.
    this.body().nativeElement.scrollTop = 0;
  }
}
