import {
  afterNextRender,
  Component,
  computed,
  DestroyRef,
  ElementRef,
  inject,
  input,
  linkedSignal,
  signal,
  viewChild,
} from '@angular/core';
import { MatIcon } from '@angular/material/icon';
import { ActionStory, GraphNode, SignalKind } from '../lesson.model';
import { AnimateChange } from '../../motion/animate-change';
import { RichText } from '../rich-text/rich-text';
import { getDepths, getEdges } from './graph-layout';

const KIND_ICONS: Record<SignalKind, string> = {
  signal: 'edit',
  linkedSignal: 'link',
  resource: 'cloud_download',
  computed: 'calculate',
  effect: 'campaign',
};

// Seconds per hop, slow enough to watch a change travel down the wires.
const HOP = 0.3;

@Component({
  selector: 'app-signal-graph',
  imports: [AnimateChange, MatIcon, RichText],
  templateUrl: './signal-graph.html',
  styleUrl: './signal-graph.scss',
})
export class SignalGraph {
  readonly nodes = input.required<GraphNode[]>();
  readonly values = input.required<Record<string, string>>();
  readonly story = input<ActionStory | null>(null);

  protected readonly icons = KIND_ICONS;
  protected readonly kinds = computed(() => {
    const used = new Set(this.nodes().map((node) => node.kind));
    return (Object.keys(KIND_ICONS) as SignalKind[]).filter((kind) => used.has(kind));
  });

  protected readonly size = computed(() => ({
    columns: Math.max(...this.nodes().map((node) => node.column)),
    rows: Math.max(...this.nodes().map((node) => node.row)),
  }));

  // The canvas in pixels, measured by a ResizeObserver, so the SVG draws wires 1:1.
  private readonly canvas = viewChild.required<ElementRef<HTMLElement>>('canvas');
  protected readonly canvasSize = signal({ width: 0, height: 0 });

  private readonly depth = computed(() => getDepths(this.nodes()));
  private readonly edges = computed(() => {
    const { width, height } = this.canvasSize();
    const { columns, rows } = this.size();
    return getEdges(this.nodes(), { width: width / columns, height: height / rows });
  });

  protected readonly boxes = computed(() => {
    const story = this.story();
    return this.nodes().map((node) => {
      const change = story?.changes.find((item) => item.name === node.id);
      const value = this.values()[node.id] ?? 'undefined';
      const lit = !!change && !change.idle;
      return {
        node,
        value,
        note: change?.note ?? node.about,
        lit,
        idle: !!change?.idle,
        quiet: !!story && !change,
        was: lit ? change?.was : undefined,
        delay: `${this.depth().get(node.id)! * HOP}s`,
        // The box stays, so it can fade. A new key only re-creates its glow and its wires, which replays them.
        key: `${node.id}|${value}|${story?.action ?? ''}`,
      };
    });
  });

  protected readonly wires = computed(() => {
    const boxes = new Map(this.boxes().map((box) => [box.node.id, box]));
    return this.edges().map((edge) => {
      const target = boxes.get(edge.to.id)!;
      const lit = boxes.get(edge.from.id)!.lit && target.lit;
      return {
        ...edge,
        lit,
        delay: `${this.depth().get(edge.from.id)! * HOP}s`,
        key: lit ? `${edge.id}|${target.key}` : edge.id,
      };
    });
  });

  // The tapped box. Resets to none whenever a new click tells a new story.
  protected readonly selectedId = linkedSignal<string | undefined, string | null>({
    source: () => this.story()?.action,
    computation: () => null,
  });

  protected readonly selected = computed(() =>
    this.boxes().find((box) => box.node.id === this.selectedId()),
  );

  constructor() {
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      // jsdom, which runs the tests, has no ResizeObserver. The wires are decoration, so skip them there.
      if (typeof ResizeObserver === 'undefined') return;
      const observer = new ResizeObserver(([entry]) =>
        this.canvasSize.set({ width: entry.contentRect.width, height: entry.contentRect.height }),
      );
      observer.observe(this.canvas().nativeElement);
      destroyRef.onDestroy(() => observer.disconnect());
    });
  }

  protected toggleNode(id: string) {
    this.selectedId.update((current) => (current === id ? null : id));
  }
}
