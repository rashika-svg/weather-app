import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActionStory, GraphNode } from '../lesson.model';
import { WhatHappened } from './what-happened';

const nodes: GraphNode[] = [
  {
    id: 'count',
    kind: 'signal',
    row: 1,
    column: 1,
    reads: [],
    code: 'signal(1)',
    about: '',
    shows: 'the counter',
  },
  {
    id: 'double',
    kind: 'computed',
    row: 2,
    column: 1,
    reads: ['count'],
    code: '',
    about: '',
    shows: 'the doubled number',
  },
  {
    id: 'label',
    kind: 'signal',
    row: 1,
    column: 2,
    reads: [],
    code: '',
    about: '',
    shows: 'the greeting',
  },
];

const story: ActionStory = {
  action: 'You clicked "Add"',
  handler: 'add()',
  changes: [
    { name: 'count', was: 1, note: 'It went up.' },
    { name: 'double', note: 'It followed.' },
    { name: 'label', idle: true, note: 'It stayed.' },
  ],
  whyItMatters: 'Only `count` readers refresh.',
};

describe('WhatHappened', () => {
  let fixture: ComponentFixture<WhatHappened>;
  let element: HTMLElement;

  const getTexts = (selector: string) =>
    [...element.querySelectorAll(selector)].map((item) => item.textContent?.trim());

  beforeEach(async () => {
    fixture = TestBed.createComponent(WhatHappened);
    fixture.componentRef.setInput('nodes', nodes);
    fixture.componentRef.setInput('values', { count: '2', double: '4', label: 'hi' });
    fixture.componentRef.setInput('story', story);
    await fixture.whenStable();
    element = fixture.nativeElement;
  });

  it('invites a click before anything happened', async () => {
    fixture.componentRef.setInput('story', null);
    await fixture.whenStable();
    expect(element.querySelector('.story-hint')?.textContent).toContain('Click anything');
    expect(element.querySelector('.story-changes')).toBeNull();
  });

  it('says which action ran', () => {
    expect(element.querySelector('.story-action')?.textContent).toContain('You clicked "Add"');
    expect(element.querySelector('.story-handler')?.textContent).toBe('add()');
  });

  it('lists the touched values in the order the story tells them', () => {
    expect(getTexts('.change-name')).toEqual(['count', 'double', 'label']);
  });

  it('shows old → new when it knows the old value, otherwise just the value', () => {
    expect(getTexts('.change-value')).toEqual(['1 → 2', '4', 'hi']);
  });

  it('marks the values that did work, and leaves the idle ones calm', () => {
    expect(getTexts('.story-change.is-changed .change-name')).toEqual(['count', 'double']);
  });

  it('colors each row by the kind of its box', () => {
    const kinds = [...element.querySelectorAll('.story-change')].map((row) =>
      row.getAttribute('data-kind'),
    );
    expect(kinds).toEqual(['signal', 'computed', 'signal']);
  });

  it('explains why it matters', () => {
    expect(element.querySelector('.story-why')?.textContent).toContain(
      'Only count readers refresh.',
    );
  });

  it('shows where the changed values end up on screen', () => {
    expect(getTexts('.usage-code')).toEqual(['count', 'double']);
    expect(getTexts('.usage-place')).toEqual(['the counter', 'the doubled number']);
  });
});
