import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NavigationEnd, provideRouter, Router } from '@angular/router';
import { Hinglish } from '../../../core/hinglish/hinglish';
import { AppMoment, PartsLesson } from '../lesson.model';
import { TaskBar } from '../task-bar/task-bar';
import { LessonParts } from './lesson-parts';

const LESSON: PartsLesson = {
  step: 2,
  title: 'Signals',
  summary: 'Boxes that tell their readers.',
  parts: [
    {
      task: 'Switch to °F.',
      hint: { english: 'The switch is on the card.', hinglish: 'Switch card pe hai.' },
      guess: {
        question: { english: 'Will `forecast` light up?', hinglish: 'Kya `forecast` jalega?' },
        answers: [
          { english: 'Yes', hinglish: 'Haan' },
          { english: 'No', hinglish: 'Nahi' },
        ],
        correct: 1,
      },
      doneWhen: { action: 'unit' },
      rule: {
        english: 'A computed reruns only when what it reads changes.',
        hinglish: 'Computed tabhi chalta hai jab uska input badle.',
      },
      code: "unit.set('F')",
      why: {
        english: 'The forecast never read the unit.',
        hinglish: 'Forecast ne unit padha hi nahi.',
      },
    },
    {
      task: 'Type Home.',
      doneWhen: { box: 'newPlace' },
      result: {
        english: '`newPlace` changed as you typed.',
        hinglish: '`newPlace` typing ke saath badla.',
      },
      rule: { english: 'Your signal is the value.', hinglish: 'Value tumhara signal hi hai.' },
    },
    {
      task: 'Look at the graph.',
      doneWhen: { nothing: true },
      result: { english: 'Blue boxes are signals.', hinglish: 'Neele boxes signals hain.' },
      rule: { english: 'Signals hold values.', hinglish: 'Signals values rakhte hain.' },
    },
  ],
  code: [],
  oldWay: '',
  newWay: '',
  questions: [],
};

const OTHER_LESSON: PartsLesson = {
  ...LESSON,
  step: 3,
  title: 'Async',
  parts: LESSON.parts.slice(0, 2),
};
const IDLE: AppMoment = { action: null, values: { newPlace: '""' } };

describe('LessonParts', () => {
  let fixture: ComponentFixture<LessonParts>;
  let parts: HTMLElement;

  const getText = (selector: string) => parts.querySelector(selector)?.textContent?.trim() ?? '';
  const getLink = () => TestBed.inject(Router).url;

  async function createParts(linkPart?: string, moment: AppMoment = IDLE) {
    fixture = TestBed.createComponent(LessonParts);
    fixture.componentRef.setInput('lesson', LESSON);
    fixture.componentRef.setInput('moment', moment);
    fixture.componentRef.setInput('linkPart', linkPart);
    parts = fixture.nativeElement;
    // Plays the weather card, which hands the link's part back after every navigation.
    const router = TestBed.inject(Router);
    router.events.subscribe((event) => {
      if (!(event instanceof NavigationEnd)) return;
      const part = router.parseUrl(event.urlAfterRedirects).queryParams['part'];
      fixture.componentRef.setInput('linkPart', part);
    });
    await fixture.whenStable();
  }

  // Plays the weather card: every action is a new object, like a new click.
  async function setMoment(moment: Partial<AppMoment>) {
    fixture.componentRef.setInput('moment', { ...IDLE, ...moment });
    await fixture.whenStable();
  }

  async function click(selector: string, text?: string) {
    const buttons = [...parts.querySelectorAll<HTMLButtonElement>(selector)];
    const button = text ? buttons.find((item) => item.textContent?.includes(text)) : buttons[0];
    button!.click();
    await fixture.whenStable();
  }

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
  });

  describe('a part', () => {
    beforeEach(() => createParts());

    it('shows the first part, waiting for you', () => {
      expect(getText('.parts-progress')).toBe('Part 1 of 3');
      expect(parts.querySelectorAll('.parts-dot').length).toBe(3);
      expect(getText('.show-me')).toBe('Just show me');
      expect(parts.querySelector('.part-rule')).toBeNull();
    });

    it('asks the guess before the task', async () => {
      expect(getText('.part-guess-question')).toBe('Will forecast light up?');
      expect(parts.querySelector('.part-task')).toBeNull();
      await click('.guess-answer', 'No');
      expect(getText('.part-task')).toBe('Switch to °F.');
      expect(parts.querySelector('.guess-answer')).toBeNull();
    });

    it('finishes when its action happens after the part began', async () => {
      await setMoment({ action: { type: 'unit' }, story: 'You switched to °F' });
      expect(getText('.part-story')).toBe('You switched to °F');
      expect(getText('.part-rule')).toBe('A computed reruns only when what it reads changes.');
      expect(getText('.part-card app-code-block')).toContain("unit.set('F')");
      expect(getText('.part-why summary')).toBe('Why?');
      expect(getText('.part-next')).toContain('Next part');
      expect(parts.querySelector('.show-me')).toBeNull();
    });

    it('ignores other actions', async () => {
      await setMoment({ action: { type: 'day' }, story: 'You picked Sunday' });
      expect(parts.querySelector('.part-rule')).toBeNull();
    });

    it('stays finished, with its own story, when you do something else', async () => {
      await setMoment({ action: { type: 'unit' }, story: 'You switched to °F' });
      await setMoment({ action: { type: 'day' }, story: 'You picked Sunday' });
      expect(getText('.part-story')).toBe('You switched to °F');
      expect(parts.querySelector('.part-rule')).not.toBeNull();
    });

    it('checks your guess when you get it right', async () => {
      await click('.guess-answer', 'No');
      await setMoment({ action: { type: 'unit' }, story: 'You switched to °F' });
      expect(getText('.part-guess-result')).toBe('You said No. Correct!');
    });

    it('checks your guess when you get it wrong', async () => {
      await click('.guess-answer', 'Yes');
      await setMoment({ action: { type: 'unit' }, story: 'You switched to °F' });
      expect(getText('.part-guess-result')).toBe('You said Yes. Not quite:');
    });

    it('finishes without a guess when you act first, and drops the question', async () => {
      await setMoment({ action: { type: 'unit' }, story: 'You switched to °F' });
      expect(parts.querySelector('.part-rule')).not.toBeNull();
      expect(parts.querySelector('.part-guess-result')).toBeNull();
      expect(parts.querySelector('.guess-answer')).toBeNull();
      expect(getText('.part-task')).toBe('Switch to °F.');
    });

    it('shows the rule even when there is no story', async () => {
      await setMoment({ action: { type: 'unit' } });
      expect(getText('.part-rule')).toBe('A computed reruns only when what it reads changes.');
      expect(parts.querySelector('.part-story')).toBeNull();
    });

    it('hides the hint once the part is done', async () => {
      await click('.guess-answer', 'No');
      expect(getText('.part-hint')).toBe('The switch is on the card.');
      await setMoment({ action: { type: 'unit' } });
      expect(parts.querySelector('.part-hint')).toBeNull();
    });

    it('reveals the answer when you ask', async () => {
      await click('.show-me');
      expect(parts.querySelector('.part-rule')).not.toBeNull();
      expect(parts.querySelector('.part-story')).toBeNull();
      expect(getText('.part-next')).toContain('Next part');
    });

    it('explains in Hinglish, but keeps the task in English', async () => {
      TestBed.inject(Hinglish).toggleHinglish();
      await fixture.whenStable();
      expect(getText('.part-guess-question')).toBe('Kya forecast jalega?');
      await click('.guess-answer', 'Nahi');
      expect(getText('.part-task')).toBe('Switch to °F.');
      expect(getText('.part-hint')).toBe('Switch card pe hai.');
      await setMoment({ action: { type: 'unit' } });
      expect(getText('.part-guess-result')).toBe('You said Nahi. Correct!');
      expect(getText('.part-rule')).toBe('Computed tabhi chalta hai jab uska input badle.');
      expect(parts.querySelector('.part-rule')?.getAttribute('lang')).toBe('hi-Latn');
    });

    it('moves to the next part, and back', async () => {
      await click('.show-me');
      await click('.part-next');
      expect(getText('.parts-progress')).toBe('Part 2 of 3');
      expect(parts.querySelector('.part-rule')).toBeNull();
      await click('.part-back');
      expect(getText('.parts-progress')).toBe('Part 1 of 3');
      expect(parts.querySelector('.part-rule')).not.toBeNull();
    });

    it('writes the part into the link', async () => {
      await click('.show-me');
      await click('.part-next');
      expect(getLink()).toBe('/?part=2');
      await click('.part-back');
      expect(getLink()).toBe('/');
    });

    it('opens the summary from the top at any time', async () => {
      await click('.open-summary');
      expect(parts.querySelector('app-lesson-summary')).not.toBeNull();
      expect(parts.querySelector('.part-card')).toBeNull();
      expect(getText('.parts-progress')).toBe('Summary');
      expect(getLink()).toBe('/?part=summary');
    });
  });

  // The button you pressed often goes away, like Just show me, so the focus moves to the top of the card.
  describe('the keyboard focus', () => {
    beforeEach(() => createParts());

    async function press(selector: string, text?: string) {
      const buttons = [...parts.querySelectorAll<HTMLButtonElement>(selector)];
      const button = text ? buttons.find((item) => item.textContent?.includes(text)) : buttons[0];
      button!.focus();
      button!.click();
      await fixture.whenStable();
    }

    const getFocusedText = () => document.activeElement?.textContent?.trim();

    it('moves to the top of the card when you pick a guess', async () => {
      await press('.guess-answer', 'No');
      expect(getFocusedText()).toBe('Part 1 of 3');
    });

    it('moves to the top of the card when you reveal a part and move on', async () => {
      await press('.show-me');
      expect(getFocusedText()).toBe('Part 1 of 3');
      await press('.part-next');
      expect(getFocusedText()).toBe('Part 2 of 3');
      await press('.part-back');
      expect(getFocusedText()).toBe('Part 1 of 3');
    });

    it('moves to the top of the card on the summary, and when you start again', async () => {
      await press('.open-summary');
      expect(getFocusedText()).toBe('Summary');
      await press('.restart');
      expect(getFocusedText()).toBe('Part 1 of 3');
    });
  });

  describe('a part the app finishes', () => {
    it('ignores the action that was already there when the part began', async () => {
      await createParts(undefined, { ...IDLE, action: { type: 'unit' } });
      expect(parts.querySelector('.part-rule')).toBeNull();
    });

    it('finishes a box part when the box changes', async () => {
      await createParts('2');
      expect(parts.querySelector('.part-rule')).toBeNull();
      await setMoment({ values: { newPlace: '"H"' } });
      expect(getText('.part-result')).toBe('newPlace changed as you typed.');
      expect(getText('.part-rule')).toBe('Your signal is the value.');
    });

    it('finishes a part with nothing to do as soon as it opens', async () => {
      await createParts('3');
      expect(getText('.part-result')).toBe('Blue boxes are signals.');
      expect(getText('.part-next')).toContain('See the summary');
    });

    it('ends with the summary, and starts again from it', async () => {
      await createParts('3');
      await click('.part-next');
      expect(parts.querySelector('app-lesson-summary')).not.toBeNull();
      await click('.restart');
      expect(getText('.parts-progress')).toBe('Part 1 of 3');
      // Starting again means doing them again, so nothing is finished.
      expect(parts.querySelector('.guess-answer')).not.toBeNull();
      expect(parts.querySelector('.part-next')).toBeNull();
    });
  });

  // On a phone the app is a scroll away from the lesson, so a bar at the bottom keeps the task in view.
  describe('the phone bar', () => {
    const getBar = () => TestBed.inject(TaskBar).current();

    it('puts the waiting part in the phone bar', async () => {
      await createParts();
      expect(getBar()?.task).toBe('Switch to °F.');
      expect(getBar()?.done).toBe(false);

      getBar()!.revealPart();
      await fixture.whenStable();
      expect(getBar()?.done).toBe(true);
      expect(parts.querySelector('.part-rule')).not.toBeNull();
    });

    it('empties the phone bar on the summary', async () => {
      await createParts('summary');
      expect(getBar()).toBeNull();
    });

    it('empties the phone bar when you leave the lesson', async () => {
      await createParts();
      fixture.destroy();
      expect(getBar()).toBeNull();
    });
  });

  describe('the part in the link', () => {
    it('opens at the part in the link, with the parts before it finished', async () => {
      await createParts('2');
      expect(getText('.parts-progress')).toBe('Part 2 of 3');
      expect(parts.querySelector('.part-rule')).toBeNull();
      await click('.part-back');
      expect(parts.querySelector('.part-rule')).not.toBeNull();
    });

    it('opens the summary from the link', async () => {
      await createParts('summary');
      expect(parts.querySelector('app-lesson-summary')).not.toBeNull();
    });

    it('opens part 1 for a part that does not exist, and fixes the link', async () => {
      await createParts('9');
      expect(getText('.parts-progress')).toBe('Part 1 of 3');
      expect(getLink()).toBe('/');
    });

    it('starts another lesson at part 1, and takes part out of the link', async () => {
      await createParts('3');
      fixture.componentRef.setInput('lesson', OTHER_LESSON);
      await fixture.whenStable();
      expect(getText('.parts-progress')).toBe('Part 1 of 2');
      expect(parts.querySelector('.part-rule')).toBeNull();
      expect(getLink()).toBe('/');
    });

    it("leaves the link alone once it's another lesson's", async () => {
      await createParts('2');
      // Plays Back to another lesson: this one stays on screen until that one downloads.
      fixture.componentRef.setInput('ownsLink', false);
      await TestBed.inject(Router).navigateByUrl('/?city=Paris');
      await fixture.whenStable();
      expect(getLink()).toBe('/?city=Paris');
    });

    it('keeps your part when the link changes under it', async () => {
      await createParts('3');
      fixture.componentRef.setInput('linkPart', '1');
      await fixture.whenStable();
      expect(getText('.parts-progress')).toBe('Part 3 of 3');
      expect(getLink()).toBe('/?part=3');
    });
  });
});
