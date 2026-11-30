export interface TextPart {
  text: string;
  code: boolean;
}

// Every odd piece after splitting on ` was between two backticks, so it is code.
export function splitText(text: string): TextPart[] {
  return text
    .split('`')
    .map((part, index) => ({ text: part, code: index % 2 === 1 }))
    .filter((part) => part.text !== '');
}
