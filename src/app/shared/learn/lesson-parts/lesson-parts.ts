import { NgComponentOutlet } from '@angular/common';
import {
  afterNextRender,
  afterRenderEffect,
  Component,
  computed,
  DestroyRef,
  effect,
  ElementRef,
  inject,
  Injector,
  input,
  linkedSignal,
  untracked,
  viewChild,
} from '@angular/core';
import { MatButton } from '@angular/material/button';
import { MatIcon } from '@angular/material/icon';
import { Router } from '@angular/router';
import { Hinglish } from '../../../core/hinglish/hinglish';
import { CodeBlock } from '../code-block/code-block';
import { AppMoment, Bilingual, PartsLesson, QuestionLoader } from '../lesson.model';
import { LessonSummary } from '../lesson-summary/lesson-summary';
import { createPartParams, getPartFromLink, PartPosition } from '../part-link';
import { RichText } from '../rich-text/rich-text';
import { TaskBar } from '../task-bar/task-bar';

// Where you are, what you've finished (with the title of the story that finished it), and your guesses.
interface PartsProgress {
  position: PartPosition;
  finished: ReadonlyMap<number, string | undefined>;
  guesses: ReadonlyMap<number, number>;
}

// A refresh or a shared link opens the part it names, with the parts before it already done.
function createProgress(position: PartPosition, count: number): PartsProgress {
  const doneCount = position === 'summary' ? count : position;
  const finished = new Map<number, string | undefined>();
  for (let index = 0; index < doneCount; index++) finished.set(index, undefined);
  return { position, finished, guesses: new Map() };
}

// A lesson you do one part at a time. Each part waits for you to do something in the app, then explains it.
@Component({
  selector: 'app-lesson-parts',
  imports: [NgComponentOutlet, MatButton, MatIcon, CodeBlock, LessonSummary, RichText],
  templateUrl: './lesson-parts.html',
  styleUrl: './lesson-parts.scss',
})
export class LessonParts {
  readonly lesson = input.required<PartsLesson>();
  // What the app is doing: your last action, its story's title, and every graph box's value.
  readonly moment = input.required<AppMoment>();
  // The part the link names, like ?part=3. Only the first lesson reads it: after that, the link follows you.
  readonly linkPart = input<unknown>();
  // False while the next lesson downloads and this one is still on screen: the link is that lesson's.
  readonly ownsLink = input(true);
  // For the summary, which downloads the lesson's questions.
  readonly loadQuestions = input<QuestionLoader>();

  // Its source is the lesson, so another lesson starts again at part 1.
  protected readonly progress = linkedSignal<PartsLesson, PartsProgress>({
    source: this.lesson,
    computation: (lesson, previous) => {
      const count = lesson.parts.length;
      const position = previous ? 0 : getPartFromLink(untracked(this.linkPart), count);
      return createProgress(position, count);
    },
  });

  protected readonly position = computed(() => this.progress().position);
  protected readonly count = computed(() => this.lesson().parts.length);
  protected readonly partIndex = computed(() => {
    const position = this.position();
    return position === 'summary' ? undefined : position;
  });
  protected readonly part = computed(() => {
    const index = this.partIndex();
    return index === undefined ? undefined : this.lesson().parts[index];
  });
  protected readonly done = computed(() => {
    const index = this.partIndex();
    return index !== undefined && this.progress().finished.has(index);
  });
  protected readonly story = computed(() => {
    const index = this.partIndex();
    return index === undefined ? undefined : this.progress().finished.get(index);
  });
  private readonly guess = computed(() => {
    const index = this.partIndex();
    return index === undefined ? undefined : this.progress().guesses.get(index);
  });
  // The guess comes first, and goes away once the part is done, guessed or not.
  protected readonly guessing = computed(
    () => Boolean(this.part()?.guess) && !this.done() && this.guess() === undefined,
  );
  // Only if you guessed before the part was done.
  protected readonly guessCheck = computed(() => {
    const question = this.part()?.guess;
    const guess = this.guess();
    if (!question || guess === undefined) return undefined;
    const answer = this.getText(question.answers[guess]);
    return guess === question.correct
      ? `You said ${answer}. Correct!`
      : `You said ${answer}. Not quite:`;
  });

  protected readonly hinglish = inject(Hinglish);
  protected readonly lang = computed(() => (this.hinglish.shown() ? 'hi-Latn' : null));

  // The app as it was when this part began, so only what you do from now on counts.
  private readonly start = linkedSignal({
    source: () => [this.lesson(), this.position()],
    computation: () => untracked(this.moment),
  });
  private readonly didTask = computed(() => {
    const trigger = this.part()?.doneWhen;
    if (!trigger) return false;
    if ('nothing' in trigger) return true;
    const now = this.moment();
    const then = this.start();
    if ('action' in trigger)
      return now.action !== then.action && now.action?.type === trigger.action;
    return now.values[trigger.box] !== then.values[trigger.box];
  });

  private readonly router = inject(Router);
  private readonly taskBar = inject(TaskBar);
  private readonly top = viewChild.required<ElementRef<HTMLElement>>('top');
  private readonly progressLabel = viewChild.required<ElementRef<HTMLElement>>('progressLabel');
  private readonly injector = inject(Injector);

  constructor() {
    // Once you've done the task, the part stays done, even when you do something else.
    effect(() => {
      if (!this.didTask()) return;
      const story = this.moment().story;
      untracked(() => this.finishPart(story));
    });

    // The link follows you, so a refresh or a shared link opens the same part. When Back brings an
    // older part number, this puts yours back. replaceUrl: Back undoes a lesson or a city, not a part.
    effect(() => {
      if (!this.ownsLink()) return;
      const part = createPartParams(this.position())['part'] as string | null;
      if ((this.linkPart() ?? null) === part) return;
      untracked(() =>
        this.router.navigate([], {
          queryParams: { part },
          queryParamsHandling: 'merge',
          replaceUrl: true,
        }),
      );
    });

    // On a phone, the bar at the bottom shows the part you're on. The summary has no task.
    effect(() => {
      const part = this.part();
      this.taskBar.current.set(
        part
          ? {
              task: part.task,
              done: this.done(),
              revealPart: () => this.revealPart(),
              showPart: () => this.showPart(),
            }
          : null,
      );
    });
    inject(DestroyRef).onDestroy(() => this.taskBar.current.set(null));

    // A new part starts at the top, so the task is the first thing you see. Not on the first render,
    // when the lesson itself scrolls into view.
    let firstRender = true;
    afterRenderEffect(() => {
      this.position();
      const top = this.top().nativeElement;
      if (firstRender) firstRender = false;
      else top.scrollIntoView?.({ block: 'nearest' });
    });
  }

  // The language the Hinglish switch asks for.
  protected getText(text: Bilingual): string {
    return this.hinglish.shown() ? text.hinglish : text.english;
  }

  protected pickGuess(answer: number) {
    const index = this.partIndex();
    if (index === undefined) return;
    this.progress.update((progress) => ({
      ...progress,
      guesses: new Map(progress.guesses).set(index, answer),
    }));
  }

  // "Just show me": there's always a way past a part.
  protected revealPart() {
    this.finishPart(undefined);
  }

  // The button you pressed has often gone, so the keyboard focus moves to "Part 2 of 5", not to the page.
  protected focusTop() {
    afterNextRender(() => this.progressLabel().nativeElement.focus(), { injector: this.injector });
  }

  // From the phone bar, back up to the part, to read what happened.
  private showPart() {
    this.top().nativeElement.scrollIntoView?.({ block: 'start' });
  }

  protected goNext() {
    const index = this.partIndex();
    if (index === undefined) return;
    this.moveTo(index + 1 < this.count() ? index + 1 : 'summary');
  }

  protected goBack() {
    const index = this.partIndex();
    if (index) this.moveTo(index - 1);
  }

  protected openSummary() {
    this.moveTo('summary');
  }

  // Doing them again means nothing is finished.
  protected restartParts() {
    this.progress.set(createProgress(0, this.count()));
  }

  private moveTo(position: PartPosition) {
    this.progress.update((progress) => ({ ...progress, position }));
  }

  // An action part keeps the title of the story that finished it. Box and nothing parts have their own line.
  private finishPart(story: string | undefined) {
    const index = this.partIndex();
    if (index === undefined || this.progress().finished.has(index)) return;
    const byAction = 'action' in this.lesson().parts[index].doneWhen;
    this.progress.update((progress) => ({
      ...progress,
      finished: new Map(progress.finished).set(index, byAction ? story : undefined),
    }));
  }
}
