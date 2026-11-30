import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { PageTransition } from './page-transition';

@Component({ template: '{{ mode() }}' })
class Host {
  readonly mode = signal('light');
}

describe('PageTransition', () => {
  let options: StartViewTransitionOptions | undefined;

  // jsdom has no view transitions, so this one only remembers what it was asked to do.
  function fakeViewTransition(ready: Promise<void>) {
    Object.defineProperty(globalThis, 'ViewTransitionTypeSet', { configurable: true, value: Set });
    Object.defineProperty(document, 'startViewTransition', {
      configurable: true,
      value: (asked: StartViewTransitionOptions) => {
        options = asked;
        return { ready };
      },
    });
  }

  beforeEach(() => (options = undefined));
  afterEach(() => {
    Reflect.deleteProperty(document, 'startViewTransition');
    Reflect.deleteProperty(globalThis, 'ViewTransitionTypeSet');
  });

  it('just makes the change when the browser cannot animate it', () => {
    let changed = false;
    TestBed.inject(PageTransition).playTransition('theme', () => (changed = true));
    expect(changed).toBe(true);
  });

  it('also just makes the change when the browser has no named transitions yet', () => {
    fakeViewTransition(Promise.resolve());
    Reflect.deleteProperty(globalThis, 'ViewTransitionTypeSet');
    let changed = false;
    TestBed.inject(PageTransition).playTransition('theme', () => (changed = true));
    expect(changed).toBe(true);
    expect(options).toBeUndefined();
  });

  it('lets the browser decide when to make the change', () => {
    fakeViewTransition(Promise.resolve());
    let changed = false;
    TestBed.inject(PageTransition).playTransition('lab', () => (changed = true));
    expect(options?.types).toEqual(['lab']);
    expect(changed).toBe(false);
    options?.update?.();
    expect(changed).toBe(true);
  });

  it('updates the page at once, so the "after" picture is right', async () => {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    fakeViewTransition(Promise.resolve());

    const { mode } = fixture.componentInstance;
    TestBed.inject(PageTransition).playTransition('theme', () => mode.set('dark'));
    options?.update?.();
    expect(fixture.nativeElement.textContent).toBe('dark');
  });

  it('does not report a skipped animation as an error', async () => {
    // Vitest fails the run when a rejected Promise is left unhandled.
    fakeViewTransition(Promise.reject(new Error('Transition was skipped')));
    TestBed.inject(PageTransition).playTransition('theme', () => undefined);
    await new Promise((resolve) => setTimeout(resolve));
    expect(options?.types).toEqual(['theme']);
  });
});
