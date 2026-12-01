import {
  ComponentFixture,
  DeferBlockBehavior,
  DeferBlockState,
  TestBed,
} from '@angular/core/testing';
import { GraphNode } from '../lesson.model';
import { UnderTheHood } from './under-the-hood';

const nodes: GraphNode[] = [
  {
    id: 'count',
    kind: 'signal',
    row: 1,
    column: 1,
    reads: [],
    code: 'signal(0)',
    about: 'A number.',
  },
];

describe('UnderTheHood', () => {
  let fixture: ComponentFixture<UnderTheHood>;
  let panel: UnderTheHood;
  let element: HTMLElement;

  // Opens the tab, and hands the test its lazy part.
  async function openStory() {
    element.querySelectorAll<HTMLElement>('[role="tab"]')[1].click();
    await fixture.whenStable();
    return (await fixture.getDeferBlocks())[0];
  }

  async function clickElement(selector: string) {
    element.querySelector<HTMLElement>(selector)!.click();
    await fixture.whenStable();
  }

  beforeEach(async () => {
    // Manual: each test decides what happens to the lazy part.
    TestBed.configureTestingModule({ deferBlockBehavior: DeferBlockBehavior.Manual });
    fixture = TestBed.createComponent(UnderTheHood);
    panel = fixture.componentInstance;
    fixture.componentRef.setInput('nodes', nodes);
    fixture.componentRef.setInput('values', { count: '0' });
    fixture.componentRef.setInput('intro', 'Every box is a real field.');
    await fixture.whenStable();
    element = fixture.nativeElement;
  });

  it('shows the signal graph and the story as two tabs', () => {
    const tabs = [...element.querySelectorAll('[role="tab"]')].map((tab) =>
      tab.textContent?.trim(),
    );
    expect(tabs).toEqual(['Signal graph', 'What just happened']);
    expect(element.querySelector('app-signal-graph')).not.toBeNull();
    expect(element.textContent).toContain('Every box is a real field.');
  });

  it("loads the story's code only when you open its tab", async () => {
    expect(await fixture.getDeferBlocks()).toHaveLength(0);
    const story = await openStory();
    await story.render(DeferBlockState.Complete);
    expect(element.querySelector('app-what-happened')).not.toBeNull();
  });

  it('says so when the story does not download', async () => {
    const story = await openStory();
    await story.render(DeferBlockState.Error);
    expect(element.querySelector('[role="alert"]')?.textContent).toContain("didn't download");
  });

  it('asks to be folded away', async () => {
    let asked = 0;
    panel.fold.subscribe(() => asked++);
    await clickElement('.lab-fold');
    expect(asked).toBe(1);
  });

  it('shows only a rail when folded, and asks to unfold from it', async () => {
    let asked = 0;
    panel.unfold.subscribe(() => asked++);
    fixture.componentRef.setInput('folded', true);
    await fixture.whenStable();
    expect(element.querySelector('.lab')?.classList).toContain('is-folded');
    expect(element.querySelector('app-signal-graph')).toBeNull();
    await clickElement('.lab-rail');
    expect(asked).toBe(1);
  });
});
