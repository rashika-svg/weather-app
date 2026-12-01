import { Component, input, output } from '@angular/core';
import { MatIconButton } from '@angular/material/button';
import { MatIcon } from '@angular/material/icon';
import { MatTab, MatTabContent, MatTabGroup } from '@angular/material/tabs';
import { ActionStory, GraphNode } from '../lesson.model';
import { RichText } from '../rich-text/rich-text';
import { SignalGraph } from '../signal-graph/signal-graph';
import { WhatHappened } from '../what-happened/what-happened';

// The signal graph and its story. Like CitySearch, it only shows things: the parent owns the state.
@Component({
  selector: 'app-under-the-hood',
  imports: [
    MatIconButton,
    MatIcon,
    MatTabGroup,
    MatTab,
    MatTabContent,
    RichText,
    SignalGraph,
    WhatHappened,
  ],
  templateUrl: './under-the-hood.html',
  styleUrl: './under-the-hood.scss',
})
export class UnderTheHood {
  readonly nodes = input.required<GraphNode[]>();
  readonly values = input.required<Record<string, string>>();
  readonly story = input<ActionStory | null>(null);
  readonly intro = input('');
  readonly folded = input(false);

  readonly fold = output();
  readonly unfold = output();
}
