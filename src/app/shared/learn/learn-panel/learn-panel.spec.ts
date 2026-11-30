import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Lesson } from '../lesson.model';
import { LearnPanel } from './learn-panel';

@Component({ selector: 'app-test-picture', template: '<p class="test-picture">picture</p>' })
class TestPicture {}

const lessons: Lesson[] = [
  {
    step: 1,
    title: 'Components',
    summary: 'A component is a LEGO block.',
    points: ['It has a `.ts` file.'],
    illustration: TestPicture,
    tryIt: ['Hover the card.'],
    code: [{ file: 'weather-card.ts', code: 'class WeatherCard {}' }],
    oldWay: 'NgModule',
    newWay: 'standalone',
    questions: [{ question: 'What is a component?', answer: 'A block of the page.' }],
  },
  {
    step: 2,
    title: 'Signals',
    summary: 'A signal is a box.',
    points: ['Read it with `unit()`.'],
    tryIt: ['Click Show °F.'],
    code: [{ file: 'weather-card.ts', code: "signal('C')" }],
    oldWay: 'getter',
    newWay: 'computed',
    questions: [
      {
        question: 'What is a signal?',
        answer: 'A box that tells readers.',
        illustration: TestPicture,
        example: '{{ unit() }}',
        trap: 'Setting the same value does nothing.',
      },
    ],
  },
];

describe('LearnPanel', () => {
  let fixture: ComponentFixture<LearnPanel>;
  let panel: HTMLElement;

  beforeEach(async () => {
    fixture = TestBed.createComponent(LearnPanel);
    fixture.componentRef.setInput('lessons', lessons);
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

  const showLesson = (title: string) => clickElementByText('.topic-option', title);
  const showTab = (label: string) => clickElementByText('[role="tab"]', label);
  const getText = (selector: string) => panel.querySelector(selector)?.textContent ?? '';

  it('shows the first lesson right away', () => {
    expect(getText('.lesson-step')).toContain('Step 1');
    expect(getText('.lesson-title')).toContain('Components');
    expect(getText('.lesson-summary')).toContain('LEGO block');
    expect(panel.querySelector('.test-picture')).not.toBeNull();
  });

  it('switches lesson when a lesson is picked', async () => {
    await showLesson('Signals');
    expect(getText('.lesson-title')).toContain('Signals');
    expect(getText('.lesson-summary')).toContain('A signal is a box.');
  });

  it('names the current topic in the title bar, and fills its progress line', async () => {
    const line = panel.querySelector<HTMLElement>('.lesson-progress')!;
    expect(getText('.pane-bar .topic-current')).toBe('1. Components');
    expect(line.style.width).toBe('50%');
    await showLesson('Signals');
    expect(getText('.pane-bar .topic-current')).toBe('2. Signals');
    expect(line.style.width).toBe('100%');
  });

  it('walks through the steps with Previous and Next', async () => {
    expect(panel.querySelector('.lesson-prev')).toBeNull();
    expect(getText('.lesson-next')).toContain('Signals');

    await clickElementByText('.lesson-next', 'Signals');
    expect(getText('.lesson-title')).toContain('Signals');
    expect(getText('.lesson-prev')).toContain('Components');
    expect(panel.querySelector('.lesson-next')).toBeNull();
    expect(getText('.lesson-done')).not.toBe('');
  });

  it('shows the try-it steps on the Try it tab', async () => {
    await showTab('Try it');
    expect(getText('.try-steps')).toContain('Hover the card.');
  });

  it('shows each code file, plus old vs new, on the Code tab', async () => {
    await showTab('Code');
    expect(getText('.real-code .code-title')).toContain('weather-card.ts');
    expect(getText('.real-code code')).toBe('class WeatherCard {}');
    expect(getText('.old-way code')).toBe('NgModule');
    expect(getText('.new-way code')).toBe('standalone');
  });

  it('shows questions with answer, picture, example and trap on the Interview tab', async () => {
    await showLesson('Signals');
    await showTab('Interview');
    expect(getText('.question-title')).toContain('What is a signal?');
    expect(getText('.answer-text')).toContain('A box that tells readers.');
    expect(panel.querySelector('.question .test-picture')).not.toBeNull();
    expect(getText('.question app-code-block code')).toBe('{{ unit() }}');
    expect(getText('.trap')).toContain('Setting the same value does nothing.');
  });

  describe('the Interview tab', () => {
    const countOpenAnswers = () => panel.querySelectorAll('.question.mat-expanded').length;

    beforeEach(async () => {
      await showLesson('Signals');
      await showTab('Interview');
    });

    it('numbers the questions and says how many there are', () => {
      expect(getText('.question-number')).toBe('Q1');
      expect(getText('.interview-count')).toBe('1 question');
    });

    it('labels each part of an answer', () => {
      const labels = [...panel.querySelectorAll('.answer-label')].map((label) =>
        label.textContent?.trim(),
      );
      expect(labels).toEqual(['In short', 'Example']);
      expect(getText('.trap-label')).toBe('Watch out');
    });

    it('opens and closes every answer at once', async () => {
      expect(countOpenAnswers()).toBe(0);
      await clickElementByText('.toggle-all', 'Open all');
      expect(countOpenAnswers()).toBe(1);
      expect(getText('.toggle-all')).toContain('Close all');
      await clickElementByText('.toggle-all', 'Close all');
      expect(countOpenAnswers()).toBe(0);
    });

    it('starts the next lesson with every answer closed', async () => {
      await clickElementByText('.toggle-all', 'Open all');
      await showLesson('Components');
      await showTab('Interview');
      expect(countOpenAnswers()).toBe(0);
    });
  });
});
