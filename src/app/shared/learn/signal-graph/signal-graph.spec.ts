import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActionStory, GraphNode } from '../lesson.model';
import { SignalGraph } from './signal-graph';

const nodes: GraphNode[] = [
  {
    id: 'count',
    kind: 'signal',
    row: 1,
    column: 1,
    reads: [],
    code: 'signal(1)',
    about: 'The number.',
    shows: 'the counter',
  },
  {
    id: 'double',
    kind: 'computed',
    row: 2,
    column: 1,
    reads: ['count'],
    code: 'computed(() => count() * 2)',
    about: 'Twice the number.',
  },
  {
    id: 'label',
    kind: 'signal',
    row: 1,
    column: 2,
    reads: [],
    code: "signal('hi')",
    about: 'A greeting.',
  },
];

const story: ActionStory = {
  action: 'You clicked "Add"',
  handler: 'add()',
  changes: [
    { name: 'count', was: 1, note: 'It went up.' },
    { name: 'double', was: 2, note: 'It followed.' },
  ],
  whyItMatters: 'Only `count` readers refresh.',
};

describe('SignalGraph', () => {
  let fixture: ComponentFixture<SignalGraph>;
  let graph: HTMLElement;

  const getTexts = (selector: string) =>
    [...graph.querySelectorAll(selector)].map((item) => item.textContent?.trim());
  const getText = (selector: string) => graph.querySelector(selector)?.textContent ?? '';
  const getNode = (name: string) =>
    [...graph.querySelectorAll<HTMLElement>('.graph-node')].find(
      (node) => node.querySelector('.node-id')?.textContent?.trim() === name,
    )!;

  async function tellStory(value: ActionStory | null) {
    fixture.componentRef.setInput('story', value);
    await fixture.whenStable();
  }

  async function tapNode(name: string) {
    getNode(name).click();
    await fixture.whenStable();
  }

  beforeEach(async () => {
    fixture = TestBed.createComponent(SignalGraph);
    fixture.componentRef.setInput('nodes', nodes);
    fixture.componentRef.setInput('values', { count: '2', double: '4', label: 'hi' });
    await fixture.whenStable();
    graph = fixture.nativeElement;
  });

  it('shows one box per node with its live value', () => {
    expect(getTexts('.node-id')).toEqual(['count', 'double', 'label']);
    expect(getTexts('.node-value')).toEqual(['2', '4', 'hi']);
  });

  it('puts each box on its own grid cell', () => {
    const label = getNode('label');
    expect(label.style.gridRow).toBe('1');
    expect(label.style.gridColumn).toBe('2');
  });

  it('draws one wire per read', () => {
    expect(graph.querySelectorAll('.wire')).toHaveLength(1);
  });

  it('lists only the kinds it uses in the legend', () => {
    expect(getTexts('.legend-name')).toEqual(['signal', 'computed']);
  });

  it('invites a click before anything happened', () => {
    expect(getText('.caption-hint')).toContain('Click anything');
    expect(graph.querySelector('.is-lit')).toBeNull();
  });

  describe('after a click', () => {
    beforeEach(() => tellStory(story));

    it('lights the boxes the click changed, and says what they were', () => {
      expect(getTexts('.graph-node.is-lit .node-id')).toEqual(['count', 'double']);
      expect(getTexts('.node-was')).toEqual(['was 1', 'was 2']);
    });

    it('keeps the same boxes for the next click, so they can fade, but plays a new glow', async () => {
      const box = getNode('count');
      const glow = box.querySelector('.node-glow');
      expect(glow).not.toBeNull();

      await tellStory({ ...story, action: 'You clicked "Add" again' });
      expect(getNode('count')).toBe(box);
      expect(box.querySelectorAll('.node-glow')).toHaveLength(1);
      expect(box.querySelector('.node-glow')).not.toBe(glow);
      expect(getNode('label').querySelector('.node-glow')).toBeNull();
    });

    it('fades the boxes the click never touched', () => {
      expect(getTexts('.graph-node.is-quiet .node-id')).toEqual(['label']);
    });

    it('lights the wire between two lit boxes', () => {
      expect(graph.querySelectorAll('.wire-lit')).toHaveLength(1);
    });

    it('marks a box that was asked but had nothing to do', async () => {
      await tellStory({
        ...story,
        changes: [...story.changes, { name: 'label', idle: true, note: 'Stayed put.' }],
      });
      expect(getTexts('.graph-node.is-idle .node-id')).toEqual(['label']);
      expect(getNode('label').classList).not.toContain('is-lit');
    });

    it('tells the story of the click in the caption', () => {
      expect(getText('.caption-action')).toContain('You clicked "Add"');
      expect(getText('.caption-handler')).toBe('add()');
      expect(getText('.caption-why')).toContain('Only count readers refresh.');
    });

    it("tells a box's side of the story when you tap it, and stops on a second tap", async () => {
      await tapNode('double');
      expect(getNode('double').getAttribute('aria-pressed')).toBe('true');
      expect(getText('.caption-name')).toBe('double');
      expect(getText('.caption-kind')).toBe('computed');
      expect(getText('.caption-code')).toBe('computed(() => count() * 2)');
      expect(getText('.caption-note')).toContain('It followed.');
      await tapNode('double');
      expect(getText('.caption-action')).toContain('You clicked "Add"');
    });

    it('forgets the tapped box when the next click happens', async () => {
      await tapNode('double');
      await tellStory({ ...story, action: 'You clicked "Reset"' });
      expect(graph.querySelector('.caption-name')).toBeNull();
      expect(getText('.caption-action')).toContain('Reset');
    });
  });

  it('explains what a box is for when no click touched it', async () => {
    await tapNode('count');
    expect(getText('.caption-note')).toContain('The number.');
    expect(getText('.caption-shows')).toContain('the counter');
    await tapNode('double');
    expect(getText('.caption-shows')).toContain('Not on screen');
  });
});
