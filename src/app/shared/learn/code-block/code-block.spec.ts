import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CodeBlock } from './code-block';

describe('CodeBlock', () => {
  let fixture: ComponentFixture<CodeBlock>;
  let block: HTMLElement;
  const code = "unit = signal('C');\n\ntemperature = computed(() => 1);";

  beforeEach(async () => {
    fixture = TestBed.createComponent(CodeBlock);
    fixture.componentRef.setInput('code', code);
    fixture.componentRef.setInput('title', 'weather-card.ts');
    await fixture.whenStable();
    block = fixture.nativeElement;
  });

  it('shows the code exactly as written', () => {
    expect(block.querySelector('code')?.textContent).toBe(code);
  });

  it('shows the file name as the title', () => {
    expect(block.querySelector('.code-title')?.textContent).toContain('weather-card.ts');
  });

  it('colors signals and computeds', () => {
    expect(block.querySelector('.tok-signal')?.textContent).toBe('signal');
    expect(block.querySelector('.tok-computed')?.textContent).toBe('computed');
  });

  it('marks old and new code', async () => {
    fixture.componentRef.setInput('tone', 'old');
    await fixture.whenStable();
    expect(block.classList).toContain('is-old');
  });
});
