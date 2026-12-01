import { Component } from '@angular/core';
import { MatButton } from '@angular/material/button';
import { MatIcon } from '@angular/material/icon';
import { RouterLink } from '@angular/router';
import { CodeBlock } from '../../shared/learn/code-block/code-block';

@Component({
  selector: 'app-not-found',
  imports: [CodeBlock, MatButton, MatIcon, RouterLink],
  templateUrl: './not-found.html',
  styleUrl: './not-found.scss',
})
export class NotFound {
  protected readonly code = `page.status();   // 'error'
page.hasValue(); // false
page.error();    // 404`;
}
