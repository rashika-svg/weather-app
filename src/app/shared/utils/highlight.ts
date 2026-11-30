export type TokenKind =
  'comment' | 'string' | 'template' | 'signal' | 'computed' | 'keyword' | 'tag' | 'number';

export interface CodeToken {
  text: string;
  kind: TokenKind | null;
}

// Earlier rules win, so a string inside a comment stays part of the comment.
const RULES: [TokenKind, string][] = [
  ['comment', String.raw`\/\/.*|<!--[\s\S]*?-->`],
  [
    'template',
    String.raw`\{\{[\s\S]*?\}\}|[\[(][\w.-]+[\])]="[^"]*"|@(?:if|else|for|switch|case|let|defer)\b`,
  ],
  ['string', String.raw`'[^'\n]*'|"[^"\n]*"`],
  ['signal', String.raw`\bsignal\b|\.(?:set|update)\b`],
  ['computed', String.raw`\bcomputed\b`],
  [
    'keyword',
    String.raw`\b(?:import|export|from|class|const|let|return|new|this|get|true|false)\b|@\w+`,
  ],
  ['tag', String.raw`<\/?[a-z][\w-]*>?`],
  ['number', String.raw`\b\d+(?:\.\d+)?\b`],
];

const PATTERN = new RegExp(RULES.map(([, rule]) => `(${rule})`).join('|'), 'g');

// Splits code into colored pieces: blue signals, green computeds, purple template bindings.
export function highlightCode(code: string): CodeToken[] {
  const tokens: CodeToken[] = [];
  let last = 0;

  for (const match of code.matchAll(PATTERN)) {
    if (match.index > last) {
      tokens.push({ text: code.slice(last, match.index), kind: null });
    }
    const rule = match.slice(1).findIndex((group) => group !== undefined);
    tokens.push({ text: match[0], kind: RULES[rule][0] });
    last = match.index + match[0].length;
  }

  if (last < code.length) {
    tokens.push({ text: code.slice(last), kind: null });
  }
  return tokens;
}
