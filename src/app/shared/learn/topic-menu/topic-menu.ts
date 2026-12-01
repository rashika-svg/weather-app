import { Component, computed, ElementRef, input, viewChild } from '@angular/core';
import { MatIcon } from '@angular/material/icon';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { Topic } from '../lesson.model';

// Shows the current topic, and a menu with a link to each one.
@Component({
  selector: 'app-topic-menu',
  imports: [MatIcon, RouterLink, RouterLinkActive],
  templateUrl: './topic-menu.html',
  styleUrl: './topic-menu.scss',
})
export class TopicMenu {
  readonly topics = input.required<Pick<Topic, 'step' | 'title'>[]>();
  readonly step = input.required<number>();

  protected readonly currentName = computed(() => {
    const current = this.topics().find((topic) => topic.step === this.step());
    return current ? `${current.step}. ${current.title}` : '';
  });

  private readonly list = viewChild.required<ElementRef<HTMLElement>>('list');

  protected closeMenu() {
    // The ?. is for jsdom, which runs the tests and has no popovers.
    this.list().nativeElement.hidePopover?.();
  }
}
