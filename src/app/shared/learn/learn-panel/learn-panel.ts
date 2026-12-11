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
  viewChild,
} from '@angular/core';
import { MatButton } from '@angular/material/button';
import { MatIcon } from '@angular/material/icon';
import { MatTab, MatTabGroup } from '@angular/material/tabs';
import { Router, RouterLink } from '@angular/router';
import { getPointGroups } from '@shared/utils/point-groups';
import { Hinglish } from '../../../core/hinglish/hinglish';
import { HinglishToggle } from '../../hinglish-toggle/hinglish-toggle';
import { AnimateChange } from '../../motion/animate-change';
import { CodeBlock } from '../code-block/code-block';
import { InterviewQuestions } from '../interview-questions/interview-questions';
import { AppMoment, Cover, isPartsLesson, Lesson, Topic } from '../lesson.model';
import { LessonParts } from '../lesson-parts/lesson-parts';
import { NotebookCover } from '../notebook-cover/notebook-cover';
import { RichText } from '../rich-text/rich-text';
import { createTabParams, getTabFromLink } from '../tab-link';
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
    LessonParts,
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
  // The tab the link names, like ?tab=code. The router hands it to the page, and the page hands it here.
  readonly tab = input<unknown>();
  // The part the link names, like ?part=3, for a lesson in parts.
  readonly part = input<unknown>();
  // What you just did in the app, so a lesson in parts can tell when you've done its task.
  readonly moment = input<AppMoment>({ action: null, values: {} });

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
  // It starts from the link, so a refresh or a shared link opens the same tab.
  protected readonly selectedTab = linkedSignal(() => getTabFromLink(this.tab()));
  protected readonly interviewTab = INTERVIEW_TAB;
  protected readonly hinglish = inject(Hinglish);

  // The topic of the lesson on screen, which can lag behind the link while the next one downloads.
  protected readonly shownTopic = computed(() =>
    this.topics().find((topic) => topic.step === this.shownLesson()?.step),
  );

  // The shown lesson, if it's one you do in parts.
  protected readonly partsLesson = computed(() => {
    const lesson = this.shownLesson();
    return lesson && isPartsLesson(lesson) ? lesson : undefined;
  });

  // The shown lesson, if it's one with tabs.
  protected readonly tabbedLesson = computed(() => {
    const lesson = this.shownLesson();
    return lesson && !isPartsLesson(lesson) ? lesson : undefined;
  });

  // The Learn points under their headings, in English or Hinglish.
  protected readonly pointGroups = computed(() => {
    const lesson = this.tabbedLesson();
    return lesson ? getPointGroups(lesson, this.hinglish.shown()) : [];
  });

  // A lesson's questions download only once you open its Interview tab.
  protected readonly tabQuestions = resource({
    params: () =>
      this.selectedTab() === INTERVIEW_TAB && this.tabbedLesson() ? this.shownTopic() : undefined,
    loader: ({ params: topic }) => topic.loadQuestions(),
  });

  // The Try it steps, in English or Hinglish.
  protected readonly tryItSteps = computed(() => {
    const lesson = this.tabbedLesson();
    if (!lesson) return [];
    return this.hinglish.shown() ? lesson.tryItHinglish : lesson.tryIt;
  });

  private readonly document = inject(DOCUMENT);
  private readonly router = inject(Router);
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

  // replaceUrl: Back undoes a lesson or a city, not every tab you peeked at.
  protected updateTab(index: number) {
    this.selectedTab.set(index);
    this.router.navigate([], {
      queryParams: createTabParams(index),
      queryParamsHandling: 'merge',
      replaceUrl: true,
    });
  }

  // After a new version goes live, old lesson files are gone, and only a reload finds the new ones.
  protected reloadPage() {
    this.document.location.reload();
  }
}
