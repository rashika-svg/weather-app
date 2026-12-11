import { Component } from '@angular/core';
import {
  ComponentFixture,
  DeferBlockBehavior,
  DeferBlockState,
  TestBed,
} from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { Hinglish } from '../../../core/hinglish/hinglish';
import { Cover, InterviewQuestion, Lesson, PartsLesson, Topic } from '../lesson.model';
import { LearnPanel } from './learn-panel';

@Component({ selector: 'app-test-picture', template: '<p class="test-picture">picture</p>' })
class TestPicture {}

const lessons: Lesson[] = [
  {
    step: 1,
    title: 'Components',
    summary: 'A component is a LEGO block.',
    points: ['It has a `.ts` file. And a template.', 'It is standalone.'],
    hinglish: ['Iski ek `.ts` file hoti hai. Aur ek template.', 'Ye standalone hai.'],
    groups: [
      { title: 'Files', from: 0 },
      { title: 'Imports', from: 1 },
    ],
    illustration: TestPicture,
    tryIt: ['Hover the card.'],
    tryItHinglish: ['Card pe hover karo.'],
    code: [{ file: 'weather-card.ts', code: 'class WeatherCard {}' }],
    oldWay: 'NgModule',
    newWay: 'standalone',
  },
  {
    step: 2,
    title: 'Signals',
    summary: 'A signal is a box.',
    points: ['Read it with `unit()`.'],
    hinglish: ['`unit()` se padho.'],
    groups: [{ title: 'Reading', from: 0 }],
    tryIt: ['Click Show °F.'],
    tryItHinglish: ['Show °F click karo.'],
    code: [{ file: 'weather-card.ts', code: "signal('C')" }],
    oldWay: 'getter',
    newWay: 'computed',
  },
];

// Each lesson's question file.
const questionFiles: Record<number, InterviewQuestion[]> = {
  1: [{ question: 'What is a component?', answer: 'A block of the page.' }],
  2: [
    {
      question: 'What is a signal?',
      answer: 'A box that tells readers.',
      illustration: TestPicture,
      example: '{{ unit() }}',
      trap: 'Setting the same value does nothing.',
    },
  ],
};

// A lesson you do, one part at a time.
const partsLesson: PartsLesson = {
  step: 3,
  title: 'Signal Forms',
  summary: 'A form made of signals.',
  parts: [
    {
      task: 'Switch to °F.',
      doneWhen: { action: 'unit' },
      rule: { english: 'Signals tell their readers.', hinglish: 'Signals readers ko batate hain.' },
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
};

const cover: Cover = { title: 'Notebook', subtitle: 'Notes', icon: 'cloud', label: [] };

describe('LearnPanel', () => {
  let fixture: ComponentFixture<LearnPanel>;
  let panel: HTMLElement;
  let downloaded: number[];
  let questionsDownloaded: number[];

  // Each topic remembers that its lesson, or its questions, were downloaded.
  const createTopic = (lesson: Lesson): Topic => ({
    step: lesson.step,
    title: lesson.title,
    load: async () => {
      downloaded.push(lesson.step);
      return lesson;
    },
    loadQuestions: async () => {
      questionsDownloaded.push(lesson.step);
      return questionFiles[lesson.step] ?? [];
    },
  });

  beforeEach(async () => {
    localStorage.clear();
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    downloaded = [];
    questionsDownloaded = [];
    fixture = TestBed.createComponent(LearnPanel);
    fixture.componentRef.setInput('cover', cover);
    fixture.componentRef.setInput('topics', lessons.map(createTopic));
    fixture.componentRef.setInput('step', 1);
    await fixture.whenStable();
    panel = fixture.nativeElement;
  });

  async function clickElementByText(selector: string, text: string) {
    const element = [...panel.querySelectorAll<HTMLElement>(selector)].find((el) =>
      el.textContent?.includes(text),
    );
    element!.click();
    await fixture.whenStable();
  }

  // Plays the router, which sets the step from the link.
  async function showLesson(step: number) {
    fixture.componentRef.setInput('step', step);
    await fixture.whenStable();
  }

  // whenStable() would wait for a download that never ends, so this only gives Angular a moment.
  async function updateView() {
    TestBed.tick();
    await new Promise((resolve) => setTimeout(resolve));
    TestBed.tick();
  }

  const showTab = (label: string) => clickElementByText('[role="tab"]', label);
  const getText = (selector: string) => panel.querySelector(selector)?.textContent ?? '';

  it('shows the first lesson right away', () => {
    expect(getText('.lesson-step')).toContain('Step 1');
    expect(getText('.lesson-title')).toContain('Components');
    expect(getText('.lesson-summary')).toContain('LEGO block');
    expect(panel.querySelector('.test-picture')).not.toBeNull();
  });

  it('downloads only the lessons you open', async () => {
    expect(downloaded).toEqual([1]);
    await showLesson(2);
    expect(downloaded).toEqual([1, 2]);
  });

  describe('while a lesson downloads', () => {
    let finishDownload: (lesson: Lesson) => void;
    let failDownload: (error: Error) => void;

    // Step 1 is there already, and step 2 waits until the test says so.
    beforeEach(() => {
      const download = new Promise<Lesson>((resolve, reject) => {
        finishDownload = resolve;
        failDownload = reject;
      });
      const slowTopic: Topic = { ...createTopic(lessons[1]), load: () => download };
      fixture.componentRef.setInput('topics', [createTopic(lessons[0]), slowTopic]);
    });

    it('keeps the last lesson on screen, then shows the new one', async () => {
      fixture.componentRef.setInput('step', 2);
      await updateView();
      expect(getText('.topic-current')).toBe('2. Signals');
      expect(getText('.lesson-title')).toContain('Components');

      finishDownload(lessons[1]);
      await updateView();
      expect(getText('.lesson-title')).toContain('Signals');
    });

    it('says so when it fails, and offers to reload the page', async () => {
      fixture.componentRef.setInput('step', 2);
      failDownload(new Error('The file is gone'));
      await updateView();
      expect(getText('[role="alert"]')).toContain("didn't download");
      expect(getText('.lesson-reload')).toContain('Reload the page');
      expect(panel.querySelector('.lesson-title')).toBeNull();

      // The other lessons still work.
      fixture.componentRef.setInput('step', 1);
      await updateView();
      expect(panel.querySelector('[role="alert"]')).toBeNull();
      expect(getText('.lesson-title')).toContain('Components');
    });
  });

  it('says it is loading when there is no lesson to show yet', async () => {
    const waiting = TestBed.createComponent(LearnPanel);
    const load = () => new Promise<Lesson>(() => undefined);
    waiting.componentRef.setInput('cover', cover);
    waiting.componentRef.setInput('topics', [{ ...createTopic(lessons[0]), load }]);
    waiting.componentRef.setInput('step', 1);
    await updateView();
    const status = waiting.nativeElement.querySelector('[role="status"]');
    expect(status.textContent).toContain('Loading the lesson');
  });

  it('switches lesson when a lesson is picked', async () => {
    await showLesson(2);
    expect(getText('.lesson-title')).toContain('Signals');
    expect(getText('.lesson-summary')).toContain('A signal is a box.');
  });

  it('names the current topic in the title bar, and fills its progress line', async () => {
    const line = panel.querySelector<HTMLElement>('.lesson-progress')!;
    expect(getText('.pane-bar .topic-current')).toBe('1. Components');
    expect(line.style.width).toBe('50%');
    await showLesson(2);
    expect(getText('.pane-bar .topic-current')).toBe('2. Signals');
    expect(line.style.width).toBe('100%');
  });

  // Headings to skim, then each point's key sentence, then its detail.
  it('shows the points under headings, each starting with its key sentence', () => {
    const titles = [...panel.querySelectorAll('.point-group-title')].map((title) =>
      title.textContent?.trim(),
    );
    expect(titles).toEqual(['Files', 'Imports']);
    expect(getText('.point-lead')).toBe('It has a .ts file.');
    expect(getText('.point-detail')).toBe('And a template.');
  });

  describe('Hinglish', () => {
    const getPoint = () => panel.querySelector('.lesson-point')!;

    it('has the Hinglish switch in the title bar', () => {
      expect(panel.querySelector('.pane-bar app-hinglish-toggle')).not.toBeNull();
    });

    it('shows each point in English while the switch is off', () => {
      expect(getPoint().textContent?.trim()).toBe('It has a .ts file. And a template.');
      expect(getPoint().hasAttribute('lang')).toBe(false);
    });

    it('shows each point in Hinglish instead when it is on, never both', async () => {
      TestBed.inject(Hinglish).toggleHinglish();
      await fixture.whenStable();
      expect(getPoint().textContent?.trim()).toBe('Iski ek .ts file hoti hai. Aur ek template.');
      // Tells screen readers to read it as Hindi written in Latin letters.
      expect(getPoint().getAttribute('lang')).toBe('hi-Latn');
    });

    it('swaps the Try it steps and their hint for Hinglish too', async () => {
      TestBed.inject(Hinglish).toggleHinglish();
      await showTab('Try it');
      expect(getText('.try-steps')).toContain('Card pe hover karo.');
      expect(getText('.try-steps')).not.toContain('Hover the card.');
      expect(getText('.section-hint')).toContain('signal graph pe nazar');
      expect(panel.querySelector('.try-steps')!.closest('[lang="hi-Latn"]')).not.toBeNull();
    });
  });

  describe('the cover', () => {
    const getNotebook = () => panel.querySelector('.notebook')!;

    it('lies on top of the notebook, with its first lesson ready underneath', async () => {
      await showLesson(0);
      expect(getText('app-notebook-cover .cover-title')).toBe('Notebook');
      expect(getText('app-notebook-cover .cover-count')).toContain('2 lessons');
      expect(getText('.lesson-title')).toContain('Components');
      expect(getText('.topic-current')).toBe('0. Cover');
    });

    it('keeps the keyboard out of the closed notebook, and lets it back in', async () => {
      expect(getNotebook().hasAttribute('inert')).toBe(false);
      await showLesson(0);
      expect(getNotebook().hasAttribute('inert')).toBe(true);

      await showLesson(1);
      expect(getNotebook().hasAttribute('inert')).toBe(false);
      expect(panel.querySelector('app-notebook-cover')).toBeNull();
    });

    it('is the first page in the topic menu', () => {
      const pages = [...panel.querySelectorAll('.topic-title')].map((page) => page.textContent);
      expect(pages).toEqual(['Cover', 'Components', 'Signals']);
    });
  });

  it('walks through the steps with Previous and Next', async () => {
    expect(getText('.lesson-prev')).toContain('Cover');
    expect(panel.querySelector('.lesson-prev')?.getAttribute('href')).toBe('/lesson/0');
    expect(getText('.lesson-next')).toContain('Signals');
    expect(panel.querySelector('.lesson-next')?.getAttribute('href')).toBe('/lesson/2');

    await showLesson(2);
    expect(getText('.lesson-title')).toContain('Signals');
    expect(getText('.lesson-prev')).toContain('Components');
    expect(panel.querySelector('.lesson-prev')?.getAttribute('href')).toBe('/lesson/1');
    expect(panel.querySelector('.lesson-next')).toBeNull();
    expect(getText('.lesson-done')).not.toBe('');
  });

  it('keeps the city in Previous and Next, but leaves the part behind', async () => {
    await TestBed.inject(Router).navigateByUrl('/?city=Mysuru&part=2');
    await fixture.whenStable();
    expect(panel.querySelector('.lesson-prev')?.getAttribute('href')).toBe('/lesson/0?city=Mysuru');
    expect(panel.querySelector('.lesson-next')?.getAttribute('href')).toBe('/lesson/2?city=Mysuru');
  });

  it('turns the whole page when the lesson changes', async () => {
    const page = panel.querySelector('.notebook .lesson-body')!;
    page.classList.remove('is-changing');
    await showLesson(2);
    expect(page.classList).toContain('is-changing');
  });

  it('uses ruled paper only on the tabs you read', async () => {
    const ruledTabs: string[] = [];
    for (const tab of ['Learn', 'Try it', 'Code', 'Interview']) {
      await showTab(tab);
      if (panel.querySelector('.mat-mdc-tab-body-active .section.ruled')) ruledTabs.push(tab);
    }
    expect(ruledTabs).toEqual(['Learn', 'Try it']);
  });

  it('stays on the same tab when you move to another lesson', async () => {
    await showTab('Interview');
    await showLesson(2);
    expect(getText('[role="tab"][aria-selected="true"]')).toContain('Interview');
  });

  describe('the tab in the link', () => {
    const getLink = () => TestBed.inject(Router).url;

    // Plays the router, which sets the tab from the link.
    it('opens the tab the link names', async () => {
      fixture.componentRef.setInput('tab', 'code');
      await fixture.whenStable();
      expect(getText('[role="tab"][aria-selected="true"]')).toContain('Code');
    });

    it('writes the tab you open into the link, so a refresh keeps it', async () => {
      await showTab('Interview');
      expect(getLink()).toBe('/?tab=interview');
      await showTab('Learn');
      expect(getLink()).toBe('/');
    });
  });

  it('shows the try-it steps on the Try it tab', async () => {
    await showTab('Try it');
    expect(getText('.try-steps')).toContain('Hover the card.');
    expect(getText('.section-hint')).toContain('Keep an eye on the signal graph');
    expect(panel.querySelector('.try-steps')!.closest('[lang]')).toBeNull();
  });

  it('shows each code file, plus old vs new, on the Code tab', async () => {
    await showTab('Code');
    expect(getText('.real-code .code-title')).toContain('weather-card.ts');
    expect(getText('.real-code code')).toBe('class WeatherCard {}');
    expect(getText('.old-way code')).toBe('NgModule');
    expect(getText('.new-way code')).toBe('standalone');
  });

  it("loads the Interview tab's code only when you open it", async () => {
    expect(panel.querySelector('app-interview-questions')).toBeNull();
    await showTab('Interview');
    expect(panel.querySelector('app-interview-questions')).not.toBeNull();
  });

  it("downloads a lesson's questions only when you open the Interview tab", async () => {
    await showTab('Learn');
    expect(questionsDownloaded).toEqual([]);
    await showTab('Interview');
    expect(questionsDownloaded).toEqual([1]);
    expect(getText('.question-title')).toContain('What is a component?');
  });

  it("says so when the questions don't download", async () => {
    const offline = (topic: Topic): Topic => ({
      ...topic,
      loadQuestions: () => Promise.reject(new Error('offline')),
    });
    fixture.componentRef.setInput('topics', lessons.map(createTopic).map(offline));
    await showTab('Interview');
    expect(getText('.questions-error')).toContain("The questions didn't download");
  });

  it('shows questions with answer, picture, example and trap on the Interview tab', async () => {
    await showLesson(2);
    await showTab('Interview');
    expect(getText('.question-title')).toContain('What is a signal?');
    expect(getText('.answer-text')).toContain('A box that tells readers.');
    expect(panel.querySelector('.question .test-picture')).not.toBeNull();
    expect(getText('.question app-code-block code')).toBe('{{ unit() }}');
    expect(getText('.trap')).toContain('Setting the same value does nothing.');
  });

  describe('a lesson in parts', () => {
    beforeEach(async () => {
      fixture.componentRef.setInput('topics', [...lessons, partsLesson].map(createTopic));
      await showLesson(3);
    });

    it('shows a lesson in parts instead of tabs', () => {
      expect(panel.querySelector('[role="tab"]')).toBeNull();
      expect(panel.querySelectorAll('app-lesson-parts').length).toBe(1);
      expect(getText('.lesson-title')).toContain('Signal Forms');
      expect(getText('.lesson-prev')).toContain('Signals');
    });

    it('keeps the tabs for the other lessons', async () => {
      await showLesson(2);
      expect(panel.querySelector('app-lesson-parts')).toBeNull();
      expect(panel.querySelectorAll('[role="tab"]').length).toBe(4);
      expect(getText('.lesson-next')).toContain('Signal Forms');
    });

    it('hands what you do in the app to the parts', async () => {
      fixture.componentRef.setInput('moment', {
        action: { type: 'unit' },
        story: 'You switched to °F',
        values: {},
      });
      await fixture.whenStable();
      expect(getText('.part-story')).toContain('You switched to °F');
    });

    it('downloads the parts only for a lesson in parts', async () => {
      fixture.destroy();
      TestBed.resetTestingModule();
      TestBed.configureTestingModule({
        providers: [provideRouter([])],
        deferBlockBehavior: DeferBlockBehavior.Manual,
      });
      fixture = TestBed.createComponent(LearnPanel);
      fixture.componentRef.setInput('cover', cover);
      fixture.componentRef.setInput('topics', [...lessons, partsLesson].map(createTopic));
      fixture.componentRef.setInput('step', 3);
      await fixture.whenStable();
      panel = fixture.nativeElement;
      expect(getText('.lesson-loading')).toContain('Loading the lesson');
      expect(panel.querySelector('app-lesson-parts')).toBeNull();

      const [parts] = await fixture.getDeferBlocks();
      await parts.render(DeferBlockState.Complete);
      expect(panel.querySelector('app-lesson-parts')).not.toBeNull();
    });

    it('hands the part in the link to the parts', async () => {
      fixture.destroy();
      fixture = TestBed.createComponent(LearnPanel);
      fixture.componentRef.setInput('cover', cover);
      fixture.componentRef.setInput('topics', [...lessons, partsLesson].map(createTopic));
      fixture.componentRef.setInput('step', 3);
      fixture.componentRef.setInput('part', '2');
      await fixture.whenStable();
      panel = fixture.nativeElement;
      expect(getText('.parts-progress')).toContain('Part 2 of 2');
    });
  });
});
