import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TaskBar } from './task-bar';
import { TaskBarView } from './task-bar-view';

describe('TaskBarView', () => {
  let fixture: ComponentFixture<TaskBarView>;
  let view: HTMLElement;
  let revealed: number;
  let shown: number;

  const setPart = async (done: boolean) => {
    TestBed.inject(TaskBar).current.set({
      task: 'Click the star next to the city name.',
      done,
      revealPart: () => revealed++,
      showPart: () => shown++,
    });
    await fixture.whenStable();
  };

  beforeEach(async () => {
    revealed = 0;
    shown = 0;
    fixture = TestBed.createComponent(TaskBarView);
    view = fixture.nativeElement;
    await fixture.whenStable();
  });

  it('shows nothing when no part is waiting', () => {
    expect(view.querySelector('.task-bar')).toBeNull();
  });

  it('shows the task and Just show me while you work', async () => {
    await setPart(false);
    expect(view.querySelector('.task-bar-text')?.textContent).toContain(
      'Click the star next to the city name.',
    );
    view.querySelector<HTMLButtonElement>('.task-bar-action')!.click();
    expect(view.querySelector('.task-bar-action')?.textContent).toContain('Just show me');
    expect(revealed).toBe(1);
  });

  it('offers to show what happened once you are done', async () => {
    await setPart(true);
    expect(view.querySelector('.task-bar-text')?.textContent).toContain('Done');
    view.querySelector<HTMLButtonElement>('.task-bar-action')!.click();
    expect(view.querySelector('.task-bar-action')?.textContent).toContain('See what happened');
    expect(shown).toBe(1);
    expect(revealed).toBe(0);
  });
});
