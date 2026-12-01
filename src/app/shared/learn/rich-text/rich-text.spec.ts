import { TestBed } from '@angular/core/testing';
import { RichText } from './rich-text';

describe('RichText', () => {
  async function renderText(text: string) {
    const fixture = TestBed.createComponent(RichText);
    fixture.componentRef.setInput('text', text);
    await fixture.whenStable();
    return fixture.nativeElement as HTMLElement;
  }

  it('shows words between backticks as code', async () => {
    const host = await renderText('Read it with `unit()` now');
    expect(host.querySelector('code.inline-code')?.textContent).toBe('unit()');
  });

  it('highlights key words with a real <mark>', async () => {
    const host = await renderText('It is ==lazy==.');
    expect(host.querySelector('mark.highlight')?.textContent).toBe('lazy');
    expect(host.textContent).toBe('It is lazy.');
  });

  it('keeps the sentence exactly as written, without extra spaces', async () => {
    const host = await renderText('Call `unit()`.');
    expect(host.textContent).toBe('Call unit().');
  });
});
