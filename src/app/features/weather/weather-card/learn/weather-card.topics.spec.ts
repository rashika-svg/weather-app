import { splitText } from '@shared/utils/text';
import { TOPICS } from './weather-card.topics';

const getHighlights = (text: string) =>
  splitText(text)
    .filter((part) => part.kind === 'highlight')
    .map((part) => part.text);

describe('TOPICS', () => {
  it('numbers the topics 1, 2, 3…, because the number is in the link', () => {
    expect(TOPICS.map((topic) => topic.step)).toEqual(TOPICS.map((_, index) => index + 1));
  });

  for (const topic of TOPICS) {
    it(`loads the right lesson for ${topic.step}. ${topic.title}`, async () => {
      const lesson = await topic.load();
      expect(lesson.step).toBe(topic.step);
      expect(lesson.title).toBe(topic.title);
      expect(lesson.points.length).toBeGreaterThan(0);
      expect(lesson.questions.length).toBeGreaterThan(0);
      // It's handwritten, which takes more room than the printed text.
      expect(lesson.summary.length).toBeLessThanOrEqual(115);
    });

    // If everything is highlighted, nothing stands out.
    it(`highlights only the key phrases in ${topic.step}. ${topic.title}`, async () => {
      const { points, questions } = await topic.load();
      for (const text of [...points, ...questions.map((question) => question.answer)]) {
        const highlights = getHighlights(text);
        expect(highlights.length).toBeLessThanOrEqual(2);
        expect(highlights.filter((phrase) => phrase.length > 50)).toEqual([]);
      }

      const highlighted = points.filter((point) => getHighlights(point).length > 0);
      expect(highlighted.length).toBeGreaterThan(0);
      expect(highlighted.length).toBeLessThan(points.length);
    });

    // The Hinglish switch swaps each point for its mixed Hinglish and English version.
    it(`has a Hinglish version of every point in ${topic.step}. ${topic.title}`, async () => {
      const { points, hinglish } = await topic.load();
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
  }
});
