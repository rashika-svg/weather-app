import { splitLead, splitText } from '@shared/utils/text';
import { TOPICS } from './weather-card.topics';

const getHighlights = (text: string) =>
  splitText(text)
    .filter((part) => part.kind === 'highlight')
    .map((part) => part.text);

describe('TOPICS', () => {
  it('numbers the topics 1, 2, 3…, because the number is in the link', () => {
    expect(TOPICS.map((topic) => topic.step)).toEqual(TOPICS.map((_, index) => index + 1));
  });

  it('has a lesson about @defer, which teaches with the hourly chart', async () => {
    const topic = TOPICS.find((item) => item.title === '@defer and performance');
    const lesson = await topic!.load();
    expect(lesson.points.join(' ')).toContain('hourly chart');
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

    // Headings split the page into a few groups you can skim.
    it(`groups the points of ${topic.step}. ${topic.title} under a few headings`, async () => {
      const { points, groups } = await topic.load();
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
      const { points, hinglish } = await topic.load();
      for (const point of points)
        expect(splitLead(point).lead.length, point).toBeLessThanOrEqual(100);
      for (const point of hinglish)
        expect(splitLead(point).lead.length, point).toBeLessThanOrEqual(120);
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
