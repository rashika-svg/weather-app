import { Component, inject } from '@angular/core';
import { MatButton } from '@angular/material/button';
import { MatIcon } from '@angular/material/icon';
import { TaskBar } from './task-bar';

// On a phone the lesson sits above the app, a long scroll away. This bar keeps the task next to the app.
@Component({
  selector: 'app-task-bar-view',
  imports: [MatButton, MatIcon],
  templateUrl: './task-bar-view.html',
  styleUrl: './task-bar-view.scss',
})
export class TaskBarView {
  protected readonly taskBar = inject(TaskBar);
}
