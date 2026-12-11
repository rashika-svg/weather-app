export type QuestionFilter = 'all' | 'again' | 'in-app' | 'not-in-app';

const FILTERS: QuestionFilter[] = ['all', 'again', 'in-app', 'not-in-app'];

// ?lesson=7 shows one topic. Anyone can edit a link, so anything else shows them all.
export function getLessonFromLink(value: unknown, steps: number[]): number | undefined {
  const step = typeof value === 'string' && /^\d+$/.test(value) ? Number(value) : undefined;
  return step !== undefined && steps.includes(step) ? step : undefined;
}

// ?show=again filters the questions. Anything else shows them all.
export function getFilterFromLink(value: unknown): QuestionFilter {
  return FILTERS.find((filter) => filter === value) ?? 'all';
}
