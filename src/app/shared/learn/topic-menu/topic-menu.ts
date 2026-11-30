import { Component, computed, input, output } from '@angular/core';
import { MatIcon } from '@angular/material/icon';
import { Lesson } from '../lesson.model';

// Shows the current topic, and a menu of all of them. The parent decides what a pick does.
@Component({
  selector: 'app-topic-menu',
  imports: [MatIcon],
  templateUrl: './topic-menu.html',
  styleUrl: './topic-menu.scss',
})
export class TopicMenu {
  readonly topics = input.required<Pick<Lesson, 'step' | 'title'>[]>();
  readonly selectedIndex = input.required<number>();
  readonly picked = output<number>();

  protected readonly currentName = computed(() => {
    const topic = this.topics()[this.selectedIndex()];
    return `${topic.step}. ${topic.title}`;
  });
}
