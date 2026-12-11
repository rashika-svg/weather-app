import { TestBed } from '@angular/core/testing';
import { provideRouter, Router, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { InterviewQuestion } from '@shared/learn/lesson.model';
import { getQuestionKey, QuestionProgress } from '@shared/learn/question-progress';
import { vi } from 'vitest';
import { routes } from '../../app.routes';
import { TOPICS } from '../weather/weather-card/learn/weather-card.topics';

describe('Interview', () => {
  let harness: RouterTestingHarness;
  let page: HTMLElement;
  // Every lesson's real question file, so no count here is typed in by hand.
  let files: InterviewQuestion[][];
  let total: number;

  const getText = (selector: string) => page.querySelector(selector)?.textContent?.trim() ?? '';
  const getAll = (selector: string) => [...page.querySelectorAll<HTMLElement>(selector)];
  const getFilter = (name: string) =>
    getAll('.filter-link').find((link) => link.textContent?.trim().startsWith(name))!;
  const getLink = () => TestBed.inject(Router).url;
  const markQuestion = (step: number, index: number, mark: 'got-it' | 'again') =>
    TestBed.inject(QuestionProgress).markQuestion(
      getQuestionKey(step, files[step - 1][index]),
      mark,
    );

  async function openLink(link: string) {
    harness = await RouterTestingHarness.create(link);
    await harness.fixture.whenStable();
    page = harness.routeNativeElement!;
  }

  async function click(element: HTMLElement) {
    element.focus();
    element.click();
    await harness.fixture.whenStable();
  }

  beforeAll(async () => {
    files = await Promise.all(TOPICS.map((topic) => topic.loadQuestions()));
    total = files.flat().length;
  });

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [provideRouter(routes, withComponentInputBinding())],
    });
  });

  afterEach(() => vi.restoreAllMocks());

  it('lists every topic with its number of questions', async () => {
    await openLink('/interview');
    const links = getAll('.topic-link');
    expect(links.length).toBe(TOPICS.length);
    TOPICS.forEach((topic, index) => {
      expect(links[index].textContent).toContain(topic.title);
      expect(links[index].textContent).toContain(`${files[index].length} questions`);
      expect(links[index].getAttribute('href')).toBe(`/interview?lesson=${topic.step}`);
    });
    expect(getText('.interview-score')).toBe(`You've got 0 of ${total}.`);
  });

  it('opens one topic from the link, with its questions and a way back', async () => {
    await openLink('/interview?lesson=7');
    expect(getText('.topic-title')).toBe('7. Signal Forms');
    expect(getAll('app-question-card').length).toBe(files[6].length);
    expect(page.querySelector('.topic-link')).toBeNull();
    expect(page.querySelector('.open-lesson')?.getAttribute('href')).toBe('/lesson/7');

    await click(page.querySelector<HTMLElement>('.all-topics')!);
    expect(getLink()).toBe('/interview');
    expect(getAll('.topic-link').length).toBe(TOPICS.length);
  });

  it('shows every topic, unfiltered, for a link that makes no sense', async () => {
    await openLink('/interview?lesson=99&show=junk');
    expect(getAll('.topic-link').length).toBe(TOPICS.length);
    expect(getFilter('All').getAttribute('aria-current')).toBe('true');
  });

  it('filters to the questions in this app, and not in this app', async () => {
    await openLink('/interview?lesson=7');
    const inApp = files[6].filter((question) => !question.notInApp).length;
    const count = (name: string) =>
      Number(getFilter(name).querySelector('.filter-count')?.textContent);
    expect(count('In this app') + count('Not in this app')).toBe(count('All'));

    await click(getFilter('In this app'));
    expect(getLink()).toBe('/interview?lesson=7&show=in-app');
    expect(getAll('app-question-card').length).toBe(inApp);

    await click(getFilter('Not in this app'));
    expect(getAll('app-question-card').length).toBe(files[6].length - inApp);
    expect(getFilter('Not in this app').getAttribute('aria-current')).toBe('true');
  });

  it('keeps an Again card in view after you mark it Got it', async () => {
    markQuestion(7, 0, 'again');
    await openLink('/interview?lesson=7&show=again');
    expect(getAll('app-question-card').length).toBe(1);

    await click(page.querySelector<HTMLElement>('app-question-card .mark-got-it')!);
    expect(getAll('app-question-card').length).toBe(1);

    // Choosing the filter again shows what's still marked Again: nothing.
    await click(getFilter('All'));
    await click(getFilter('Again'));
    expect(getAll('app-question-card').length).toBe(0);
    expect(getText('.interview-empty')).toContain('Nothing to try again');
  });

  it('says so when nothing is marked Again', async () => {
    await openLink('/interview?show=again');
    expect(page.querySelector('.topic-link')).toBeNull();
    expect(getText('.interview-empty')).toContain('Nothing to try again');
  });

  it('counts what you have got, on every topic and on one', async () => {
    markQuestion(7, 0, 'got-it');
    markQuestion(1, 0, 'got-it');
    markQuestion(1, 1, 'again');
    await openLink('/interview');
    expect(getText('.interview-score')).toBe(`You've got 2 of ${total}.`);
    expect(getAll('.topic-link')[6].textContent).toContain(`1 of ${files[6].length} got it`);

    await harness.navigateByUrl('/interview?lesson=7');
    await harness.fixture.whenStable();
    expect(getText('.interview-score')).toBe(`You've got 1 of ${files[6].length} in this topic.`);
  });

  it('moves the focus to the topic you open, and back to its link', async () => {
    await openLink('/interview');
    await click(getAll('.topic-link')[6]);
    expect(document.activeElement?.textContent?.trim()).toBe('7. Signal Forms');

    await click(page.querySelector<HTMLElement>('.all-topics')!);
    expect(document.activeElement?.classList).toContain('topic-link');
    expect(document.activeElement?.textContent).toContain('Signal Forms');
  });

  it("says so when a question file doesn't download", async () => {
    vi.spyOn(TOPICS[0], 'loadQuestions').mockRejectedValue(new Error('offline'));
    await openLink('/interview');
    expect(getText('.interview-error')).toContain("The questions didn't download");
    expect(getText('.interview-error button')).toContain('Reload the page');
    expect(page.querySelector('.topic-link')).toBeNull();
  });
});
