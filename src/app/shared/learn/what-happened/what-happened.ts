import { Component, computed, input } from '@angular/core';
import { MatIcon } from '@angular/material/icon';
import { ActionStory, GraphNode } from '../lesson.model';
import { AnimateChange } from '../../motion/animate-change';
import { RichText } from '../rich-text/rich-text';

// The signal graph's story told as a timeline: what changed, from what to what, and where it shows.
@Component({
  selector: 'app-what-happened',
  imports: [AnimateChange, MatIcon, RichText],
  templateUrl: './what-happened.html',
  styleUrl: './what-happened.scss',
})
export class WhatHappened {
  readonly nodes = input.required<GraphNode[]>();
  readonly values = input.required<Record<string, string>>();
  readonly story = input<ActionStory | null>(null);

  // One row per box the click touched, in the order the story tells it.
  protected readonly rows = computed(() => {
    const byId = new Map(this.nodes().map((node) => [node.id, node]));
    return (this.story()?.changes ?? []).flatMap((change) => {
      const node = byId.get(change.name);
      return node
        ? [{ node, change, value: this.values()[node.id] ?? 'undefined', changed: !change.idle }]
        : [];
    });
  });

  protected readonly usages = computed(() =>
    this.rows().filter((row) => row.changed && row.node.shows),
  );
}
