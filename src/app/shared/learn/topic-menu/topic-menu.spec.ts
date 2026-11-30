import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TopicMenu } from './topic-menu';

describe('TopicMenu', () => {
  let fixture: ComponentFixture<TopicMenu>;
  let element: HTMLElement;

  const getOptions = () => [...element.querySelectorAll<HTMLElement>('.topic-option')];

  beforeEach(async () => {
    fixture = TestBed.createComponent(TopicMenu);
    fixture.componentRef.setInput('topics', [
      { step: 1, title: 'Components' },
      { step: 2, title: 'Signals' },
    ]);
    fixture.componentRef.setInput('selectedIndex', 0);
    await fixture.whenStable();
    element = fixture.nativeElement;
  });

  it('names the current topic, and lists them all', () => {
    const button = element.querySelector('.topic-button')!;
    expect(element.querySelector('.topic-current')?.textContent).toBe('1. Components');
    expect(button.getAttribute('aria-label')).toBe('Topics: 1. Components');

    const titles = getOptions().map((option) => option.querySelector('.topic-title')?.textContent);
    expect(titles).toEqual(['Components', 'Signals']);
  });

  it('lets the browser open the menu, and close it when you pick a topic', () => {
    const menu = element.querySelector('.topic-list')!;
    expect(menu.hasAttribute('popover')).toBe(true);
    expect(element.querySelector('.topic-button')?.getAttribute('popovertarget')).toBe(menu.id);
    for (const option of getOptions()) {
      expect(option.getAttribute('popovertarget')).toBe(menu.id);
      expect(option.getAttribute('popovertargetaction')).toBe('hide');
    }
  });

  it('says which topic you picked', () => {
    const picked: number[] = [];
    fixture.componentInstance.picked.subscribe((index) => picked.push(index));
    getOptions()[1].click();
    expect(picked).toEqual([1]);
  });

  it('marks the current topic, and puts the keyboard focus on it when the menu opens', async () => {
    fixture.componentRef.setInput('selectedIndex', 1);
    await fixture.whenStable();
    const [first, second] = getOptions();
    expect(second.getAttribute('aria-current')).toBe('step');
    expect(second.hasAttribute('autofocus')).toBe(true);
    expect(first.hasAttribute('aria-current')).toBe(false);
    expect(first.hasAttribute('autofocus')).toBe(false);
  });
});
