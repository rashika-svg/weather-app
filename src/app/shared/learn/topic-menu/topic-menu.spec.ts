import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { TopicMenu } from './topic-menu';

@Component({ template: '' })
class BlankPage {}

describe('TopicMenu', () => {
  let fixture: ComponentFixture<TopicMenu>;
  let element: HTMLElement;

  const getOptions = () => [...element.querySelectorAll<HTMLAnchorElement>('.topic-option')];

  async function openLesson(link: string, step: number) {
    await TestBed.inject(Router).navigateByUrl(link);
    fixture.componentRef.setInput('step', step);
    await fixture.whenStable();
  }

  beforeEach(async () => {
    TestBed.configureTestingModule({
      providers: [provideRouter([{ path: 'lesson/:step', component: BlankPage }])],
    });
    fixture = TestBed.createComponent(TopicMenu);
    fixture.componentRef.setInput('topics', [
      { step: 1, title: 'Components' },
      { step: 2, title: 'Signals' },
    ]);
    element = fixture.nativeElement;
    await openLesson('/lesson/1', 1);
  });

  it('names the current topic, and lists them all', () => {
    const button = element.querySelector('.topic-button')!;
    expect(element.querySelector('.topic-current')?.textContent).toBe('1. Components');
    expect(button.getAttribute('aria-label')).toBe('Topics: 1. Components');

    const titles = getOptions().map((option) => option.querySelector('.topic-title')?.textContent);
    expect(titles).toEqual(['Components', 'Signals']);
  });

  it('lets the browser open the menu', () => {
    const menu = element.querySelector('.topic-list')!;
    expect(menu.hasAttribute('popover')).toBe(true);
    expect(element.querySelector('.topic-button')?.getAttribute('popovertarget')).toBe(menu.id);
  });

  it('closes the menu when you pick a topic', () => {
    // jsdom has no popovers, so this one only remembers that it was closed.
    let closed = 0;
    const menu = element.querySelector<HTMLElement>('.topic-list')!;
    menu.hidePopover = () => closed++;
    getOptions()[1].click();
    expect(closed).toBe(1);
  });

  it('links to each lesson, and keeps the city in the link', async () => {
    await openLesson('/lesson/1?city=Mysuru&lat=12.31&lon=76.64', 1);
    expect(getOptions().map((option) => option.getAttribute('href'))).toEqual([
      '/lesson/1?city=Mysuru&lat=12.31&lon=76.64',
      '/lesson/2?city=Mysuru&lat=12.31&lon=76.64',
    ]);
  });

  it('leaves the part behind, because each lesson has its own parts', async () => {
    await openLesson('/lesson/1?city=Mysuru&lat=12.31&lon=76.64&part=2', 1);
    expect(getOptions().map((option) => option.getAttribute('href'))).toEqual([
      '/lesson/1?city=Mysuru&lat=12.31&lon=76.64',
      '/lesson/2?city=Mysuru&lat=12.31&lon=76.64',
    ]);
  });

  it('marks the current topic, and puts the keyboard focus on it when the menu opens', async () => {
    await openLesson('/lesson/2', 2);
    const [first, second] = getOptions();
    expect(second.classList).toContain('is-current');
    expect(second.getAttribute('aria-current')).toBe('page');
    expect(second.hasAttribute('autofocus')).toBe(true);
    expect(first.classList).not.toContain('is-current');
    expect(first.hasAttribute('aria-current')).toBe(false);
    expect(first.hasAttribute('autofocus')).toBe(false);
  });
});
