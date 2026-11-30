import { ApplicationRef, DOCUMENT, inject, Service } from '@angular/core';

// Each name has its own rules in _motion.scss.
export type TransitionName = 'theme' | 'lab';

// For big changes: the browser takes a picture before and after, then animates between the two.
@Service()
export class PageTransition {
  private readonly app = inject(ApplicationRef);
  private readonly document = inject(DOCUMENT);

  playTransition(name: TransitionName, change: () => void) {
    // Older browsers can't name a transition (nor can jsdom, in the tests). They change without the animation.
    if (!('ViewTransitionTypeSet' in globalThis)) {
      change();
      return;
    }

    const update = () => {
      change();
      // Signals normally update the page a moment later. The "after" picture can't wait, so do it now.
      this.app.tick();
    };
    const transition = this.document.startViewTransition({ types: [name], update });

    // A second click can skip the animation. The change still happened, so that is not an error.
    transition.ready.catch(() => undefined);
  }
}
