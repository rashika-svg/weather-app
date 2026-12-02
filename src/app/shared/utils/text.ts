export interface TextPart {
  text: string;
  kind: 'plain' | 'code' | 'highlight';
}

// Finds `code` and ==highlights==. The outer brackets make split() keep them in the list.
const MARKED_TEXT = /(`[^`]+`|==.+?==)/;

export function splitText(text: string): TextPart[] {
  return text
    .split(MARKED_TEXT)
    .filter((part) => part !== '')
    .map(createPart);
}

// Also takes off the marks, so they never show on the page.
function createPart(part: string): TextPart {
  if (!MARKED_TEXT.test(part)) return { text: part, kind: 'plain' };
  return part.startsWith('`')
    ? { text: part.slice(1, -1), kind: 'code' }
    : { text: part.slice(2, -2), kind: 'highlight' };
}

export interface Lead {
  lead: string;
  detail: string;
}

// The first sentence of a point is its key idea. A point with only one sentence splits at its first colon.
export function splitLead(text: string): Lead {
  const end = findEnd(text, '.?!') ?? findEnd(text, ':');
  if (end === undefined) return { lead: text, detail: '' };
  return { lead: text.slice(0, end + 1), detail: text.slice(end + 2) };
}

// Where the first of these marks is followed by a space. Marks inside `code` don't count.
function findEnd(text: string, marks: string): number | undefined {
  let inCode = false;
  for (let index = 0; index < text.length - 1; index++) {
    const letter = text[index];
    if (letter === '`') inCode = !inCode;
    if (!inCode && marks.includes(letter) && text[index + 1] === ' ') return index;
  }
  return undefined;
}
