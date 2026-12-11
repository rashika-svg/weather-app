import {
  Bilingual,
  isPartsLesson,
  LessonPart,
  PartsLesson,
  TabbedLesson,
  Topic,
} from '@shared/learn/lesson.model';
import { splitLead, splitText, TextPart } from '@shared/utils/text';
import { WEATHER_GRAPH } from './weather-card.graph';
import { WEATHER_ACTION_TYPES } from './weather-card.stories';
import { TOPICS } from './weather-card.topics';

const getParts = (text: string, kind: TextPart['kind']) =>
  splitText(text)
    .filter((part) => part.kind === kind)
    .map((part) => part.text);
const getHighlights = (text: string) => getParts(text, 'highlight');
const getCodeChips = (text: string) => getParts(text, 'code').sort();

// The lessons still on tabs. A lesson in parts gets its own checks.
async function loadTabbedLesson(topic: Topic): Promise<TabbedLesson | undefined> {
  const lesson = await topic.load();
  return isPartsLesson(lesson) ? undefined : lesson;
}

async function loadPartsLesson(topic: Topic): Promise<PartsLesson | undefined> {
  const lesson = await topic.load();
  return isPartsLesson(lesson) ? lesson : undefined;
}

// Everything in a part that you read, and that the Hinglish switch changes.
const getReadTexts = (part: LessonPart): Bilingual[] =>
  [
    part.hint,
    part.guess?.question,
    ...(part.guess?.answers ?? []),
    part.result,
    part.rule,
    part.why,
  ].filter((text) => text !== undefined);

const ACTION_TYPES = new Set(WEATHER_ACTION_TYPES);
const BOX_IDS = new Set(WEATHER_GRAPH.map((node) => node.id));

describe('TOPICS', () => {
  it('numbers the topics 1, 2, 3…, because the number is in the link', () => {
    expect(TOPICS.map((topic) => topic.step)).toEqual(TOPICS.map((_, index) => index + 1));
  });

  it('has a lesson about @defer, which teaches with the hourly chart', async () => {
    const topic = TOPICS.find((item) => item.title === '@defer and performance');
    const lesson = await loadTabbedLesson(topic!);
    expect(lesson?.points.join(' ')).toContain('hourly chart');
  });

  it('has a lesson about Signal Forms, which you do with the place form', async () => {
    const topic = TOPICS.find((item) => item.title === 'Signal Forms');
    const lesson = await loadPartsLesson(topic!);
    expect(lesson?.parts.some((part) => part.code?.includes('form(this.place'))).toBe(true);
    expect(lesson?.code.map((file) => file.file)).toContain('place-form.ts');
  });

  for (const topic of TOPICS) {
    it(`loads the right lesson for ${topic.step}. ${topic.title}`, async () => {
      const lesson = await topic.load();
      expect(lesson.step).toBe(topic.step);
      expect(lesson.title).toBe(topic.title);
      // It's handwritten, which takes more room than the printed text.
      expect(lesson.summary.length).toBeLessThanOrEqual(115);
    });

    // The interview page and the summary download the questions. Opening a lesson doesn't.
    it(`keeps the questions of ${topic.step}. ${topic.title} in a file of their own`, async () => {
      expect('questions' in (await topic.load())).toBe(false);
      expect((await topic.loadQuestions()).length).toBeGreaterThan(0);
    });

    // If everything is highlighted, nothing stands out.
    it(`highlights only the key phrases in ${topic.step}. ${topic.title}`, async () => {
      const questions = await topic.loadQuestions();
      const points = (await loadTabbedLesson(topic))?.points ?? [];
      for (const text of [...points, ...questions.map((question) => question.answer)]) {
        const highlights = getHighlights(text);
        expect(highlights.length).toBeLessThanOrEqual(2);
        expect(highlights.filter((phrase) => phrase.length > 50)).toEqual([]);
      }
      if (points.length === 0) return;

      const highlighted = points.filter((point) => getHighlights(point).length > 0);
      expect(highlighted.length).toBeGreaterThan(0);
      expect(highlighted.length).toBeLessThan(points.length);
    });

    // One small thing to do at a time, each ending in a rule to remember.
    it(`gives ${topic.step}. ${topic.title} 4 to 6 parts, each with a task you can do`, async () => {
      const lesson = await loadPartsLesson(topic);
      if (!lesson) return;
      const { parts } = lesson;
      expect(parts.length).toBeGreaterThanOrEqual(4);
      expect(parts.length).toBeLessThanOrEqual(6);
      // Guessing on every part would feel like an exam.
      const guesses = parts.filter((part) => part.guess).length;
      expect(guesses).toBeGreaterThanOrEqual(1);
      expect(guesses).toBeLessThanOrEqual(2);
      expect(parts.filter((part) => 'nothing' in part.doneWhen).length).toBeLessThanOrEqual(1);
      expect(parts.filter((part) => part.illustration).length).toBe(1);

      for (const part of parts) {
        const { task, doneWhen, guess, result, rule, hint, why, code } = part;
        expect(task.length, task).toBeLessThanOrEqual(60);
        expect(getHighlights(task), task).toEqual([]);
        expect(rule.english.length, rule.english).toBeLessThanOrEqual(100);
        expect(getHighlights(rule.english), rule.english).toEqual([]);
        if (hint) expect(hint.english.length, hint.english).toBeLessThanOrEqual(100);
        if (why) expect(why.english.length, why.english).toBeLessThanOrEqual(320);

        // An action part names its story instead of writing its own line.
        if ('action' in doneWhen) {
          expect(ACTION_TYPES.has(doneWhen.action), doneWhen.action).toBe(true);
          expect(result, task).toBeUndefined();
        } else {
          expect(result, task).toBeDefined();
          if ('box' in doneWhen) expect(BOX_IDS.has(doneWhen.box), doneWhen.box).toBe(true);
        }
        if (result) {
          expect(result.english.length, result.english).toBeLessThanOrEqual(100);
          expect(getHighlights(result.english).length, result.english).toBeLessThanOrEqual(1);
        }

        if (guess) {
          expect(guess.question.english.length).toBeLessThanOrEqual(80);
          expect(guess.answers.length).toBeGreaterThanOrEqual(2);
          expect(guess.answers.length).toBeLessThanOrEqual(3);
          for (const answer of guess.answers) expect(answer.english.length).toBeLessThanOrEqual(30);
          expect(guess.answers[guess.correct], task).toBeDefined();
        }

        // It fits the notebook at 360 px.
        if (code) {
          const lines = code.split('\n');
          expect(lines.length, code).toBeLessThanOrEqual(4);
          for (const line of lines) expect(line.length, line).toBeLessThanOrEqual(33);
        }
      }
    });

    // The task stays in English, because it's what you do. Everything you read switches.
    it(`has Hinglish for everything you read in ${topic.step}. ${topic.title}`, async () => {
      const lesson = await loadPartsLesson(topic);
      if (!lesson) return;
      for (const text of lesson.parts.flatMap(getReadTexts)) {
        const { english, hinglish } = text;
        expect(hinglish.trim(), english).not.toBe('');
        expect(hinglish, english).not.toBe(english);
        expect(hinglish.length, hinglish).toBeLessThanOrEqual(english.length * 1.35);
        expect(getHighlights(hinglish).length, hinglish).toBe(getHighlights(english).length);
        expect(getCodeChips(hinglish), hinglish).toEqual(getCodeChips(english));
      }
    });

    // The likeliest interview questions about what the app really does. The rest are on their page.
    it(`keeps 2 or 3 questions in the notebook for ${topic.step}. ${topic.title}`, async () => {
      const lesson = await loadPartsLesson(topic);
      if (!lesson) return;
      const questions = await topic.loadQuestions();
      const inNotebook = questions.filter((question) => question.inNotebook);
      expect(inNotebook.length).toBeGreaterThanOrEqual(2);
      expect(inNotebook.length).toBeLessThanOrEqual(3);
      expect(inNotebook.filter((question) => question.notInApp)).toEqual([]);
    });

    // Headings split the page into a few groups you can skim.
    it(`groups the points of ${topic.step}. ${topic.title} under a few headings`, async () => {
      const lesson = await loadTabbedLesson(topic);
      if (!lesson) return;
      const { points, groups } = lesson;
      expect(groups.length).toBeGreaterThanOrEqual(2);
      expect(groups.length).toBeLessThanOrEqual(4);
      expect(groups[0].from).toBe(0);
      groups.forEach((group, index) => {
        const end = groups[index + 1]?.from ?? points.length;
        expect(end, group.title).toBeGreaterThan(group.from);
        expect(group.title.length, group.title).toBeLessThanOrEqual(28);
      });
    });

    // The first sentence of each point is shown in bold. A long one would just be a bold paragraph.
    it(`starts each point of ${topic.step}. ${topic.title} with a short key sentence`, async () => {
      const lesson = await loadTabbedLesson(topic);
      if (!lesson) return;
      const { points, hinglish } = lesson;
      for (const point of points)
        expect(splitLead(point).lead.length, point).toBeLessThanOrEqual(100);
      for (const point of hinglish)
        expect(splitLead(point).lead.length, point).toBeLessThanOrEqual(120);
    });

    // The Hinglish switch swaps each point for its mixed Hinglish and English version.
    it(`has a Hinglish version of every point in ${topic.step}. ${topic.title}`, async () => {
      const lesson = await loadTabbedLesson(topic);
      if (!lesson) return;
      const { points, hinglish } = lesson;
      expect(hinglish.length).toBe(points.length);
      hinglish.forEach((version, index) => {
        expect(version.trim()).not.toBe('');
        // About as long as the English, so the page doesn't suddenly grow.
        expect(version.length).toBeLessThanOrEqual(points[index].length * 1.35);
        // The same key phrases stand out, in either language.
        const highlights = getHighlights(version);
        expect(highlights.length).toBe(getHighlights(points[index]).length);
        expect(highlights.filter((phrase) => phrase.length > 50)).toEqual([]);
      });
    });

    // The switch swaps the Try it steps too. You still click the same things, so the code chips stay.
    it(`has a Hinglish version of every try-it step in ${topic.step}. ${topic.title}`, async () => {
      const lesson = await loadTabbedLesson(topic);
      if (!lesson) return;
      const { tryIt, tryItHinglish } = lesson;
      expect(tryItHinglish.length).toBe(tryIt.length);
      tryItHinglish.forEach((version, index) => {
        const english = tryIt[index];
        expect(version.trim(), english).not.toBe('');
        expect(version, english).not.toBe(english);
        expect(version.length, version).toBeLessThanOrEqual(english.length * 1.35);
        expect(getHighlights(version).length, version).toBe(getHighlights(english).length);
        expect(getCodeChips(version), version).toEqual(getCodeChips(english));
      });
    });
  }
});
