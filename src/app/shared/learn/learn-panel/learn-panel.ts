import { NgComponentOutlet } from '@angular/common';
import {
  afterRenderEffect,
  Component,
  computed,
  DOCUMENT,
  ElementRef,
  inject,
  input,
  linkedSignal,
  resource,
  signal,
  viewChild,
} from '@angular/core';
import { MatButton } from '@angular/material/button';
import { MatIcon } from '@angular/material/icon';
import { MatTab, MatTabGroup } from '@angular/material/tabs';
import { RouterLink } from '@angular/router';
import { getPointGroups } from '@shared/utils/point-groups';
import { Hinglish } from '../../../core/hinglish/hinglish';
import { HinglishToggle } from '../../hinglish-toggle/hinglish-toggle';
import { AnimateChange } from '../../motion/animate-change';
import { CodeBlock } from '../code-block/code-block';
import { InterviewQuestions } from '../interview-questions/interview-questions';
import { Cover, Lesson, Topic } from '../lesson.model';
import { NotebookCover } from '../notebook-cover/notebook-cover';
import { RichText } from '../rich-text/rich-text';
import { TopicMenu } from '../topic-menu/topic-menu';

// The position of the Interview tab, whose code downloads separately.
const INTERVIEW_TAB = 3;

@Component({
  selector: 'app-learn-panel',
  imports: [
    AnimateChange,
    NgComponentOutlet,
    MatButton,
    MatTabGroup,
    MatTab,
    MatIcon,
    CodeBlock,
    HinglishToggle,
    InterviewQuestions,
    NotebookCover,
    RichText,
    RouterLink,
    TopicMenu,
  ],
  templateUrl: './learn-panel.html',
  styleUrl: './learn-panel.scss',
})
export class LearnPanel {
  readonly cover = input.required<Cover>();
  readonly topics = input.required<Topic[]>();
  readonly step = input.required<number>();

  // The cover is page 0, because developers count from zero. So each lesson's step is also its position here.
  protected readonly pages = computed(() => [{ step: 0, title: 'Cover' }, ...this.topics()]);
  protected readonly onCover = computed(() => this.step() === 0);

  // Past either end there is no page, so these are undefined and the link hides.
  protected readonly previous = computed(() => this.pages()[this.step() - 1]);
  protected readonly next = computed(() => this.pages()[this.step() + 1]);
  protected readonly progress = computed(() => (this.step() / this.topics().length) * 100);

  // A new step downloads that lesson's file. Lessons you never open aren't downloaded, except lesson 1:
  // it waits under the cover, so it's ready when you open the notebook.
  protected readonly lesson = resource({
    params: () => this.topics()[Math.max(this.step(), 1) - 1],
    loader: ({ params: topic }) => topic.load(),
  });

  // Keeps the last lesson on screen until the next one arrives, so the pane never goes blank.
  protected readonly shownLesson = linkedSignal<Lesson | undefined, Lesson | undefined>({
    source: () => (this.lesson.hasValue() ? this.lesson.value() : undefined),
    computation: (loaded, last) => loaded ?? last?.value,
  });

  // Lives here, so you stay on the same tab when the lesson changes.
  protected readonly selectedTab = signal(0);
  protected readonly interviewTab = INTERVIEW_TAB;
  protected readonly hinglish = inject(Hinglish);

  // The Learn points under their headings, in English or Hinglish.
  protected readonly pointGroups = computed(() => {
    const lesson = this.shownLesson();
    return lesson ? getPointGroups(lesson, this.hinglish.shown()) : [];
  });

  private readonly document = inject(DOCUMENT);
  private readonly body = viewChild.required<ElementRef<HTMLElement>>('body');

  constructor() {
    // A new lesson starts at the top, not wherever you stopped reading the last one.
    // afterRenderEffect() runs once the new lesson is on the page, so it's safe to measure and scroll.
    afterRenderEffect(() => {
      this.shownLesson();
      const body = this.body().nativeElement;
      body.scrollTop = 0;
      // On a phone the whole page scrolls instead, so bring the lesson back into view.
      if (body.getBoundingClientRect().top < 0) body.scrollIntoView();
    });
  }

  // After a new version goes live, old lesson files are gone, and only a reload finds the new ones.
  protected reloadPage() {
    this.document.location.reload();
  }
}
