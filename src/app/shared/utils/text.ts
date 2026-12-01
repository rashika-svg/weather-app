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
