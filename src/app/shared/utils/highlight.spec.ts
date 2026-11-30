import { highlightCode, TokenKind } from './highlight';

describe('highlightCode', () => {
  const getKind = (code: string, text: string): TokenKind | null | undefined =>
    highlightCode(code).find((token) => token.text === text)?.kind;

  it('never loses or changes a character', () => {
    const code = `unit = signal<Unit>('C');\n<p>{{ temperature() }}°{{ unit() }}</p>`;
    expect(
      highlightCode(code)
        .map((token) => token.text)
        .join(''),
    ).toBe(code);
  });

  it('colors signals and computeds by meaning', () => {
    expect(getKind("unit = signal('C');", 'signal')).toBe('signal');
    expect(getKind('this.unit.update((u) => u);', '.update')).toBe('signal');
    expect(getKind('temperature = computed(() => 1);', 'computed')).toBe('computed');
  });

  it('colors template bindings', () => {
    expect(getKind('<p>{{ unit() }}</p>', '{{ unit() }}')).toBe('template');
    expect(getKind('<mat-card [title]="condition()">', '[title]="condition()"')).toBe('template');
    expect(getKind('<button (click)="toggleUnit()">', '(click)="toggleUnit()"')).toBe('template');
  });

  it('colors strings, numbers, comments and keywords', () => {
    expect(getKind("signal('C')", "'C'")).toBe('string');
    expect(getKind('celsius = signal(14);', '14')).toBe('number');
    expect(getKind('// runs only when unit changes', '// runs only when unit changes')).toBe(
      'comment',
    );
    expect(getKind('export class App {}', 'class')).toBe('keyword');
  });

  it('leaves arrays and generics alone', () => {
    expect(getKind('imports: [WeatherCard]', '[WeatherCard]')).toBeUndefined();
    expect(
      highlightCode('signal<Unit>').some((token) => token.text.includes('<Unit') && token.kind),
    ).toBe(false);
  });
});
