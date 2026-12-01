import { Component, input } from '@angular/core';
import { MatButton } from '@angular/material/button';
import { MatIcon } from '@angular/material/icon';
import { RouterLink } from '@angular/router';
import { Cover } from '../lesson.model';

// The notebook's cover. Click anywhere on it to open the first lesson.
@Component({
  selector: 'app-notebook-cover',
  imports: [MatButton, MatIcon, RouterLink],
  templateUrl: './notebook-cover.html',
  styleUrl: './notebook-cover.scss',
})
export class NotebookCover {
  readonly cover = input.required<Cover>();
  readonly lessonCount = input.required<number>();
}
