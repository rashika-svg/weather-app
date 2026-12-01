import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { NotebookCover } from './notebook-cover';

describe('NotebookCover', () => {
  let element: HTMLElement;

  beforeEach(async () => {
    TestBed.configureTestingModule({
      providers: [provideRouter([{ path: '**', children: [] }])],
    });
    const fixture = TestBed.createComponent(NotebookCover);
    fixture.componentRef.setInput('cover', {
      title: 'Angular 22',
      subtitle: 'Lessons and experiments',
      icon: 'cloud',
      label: [
        { name: 'Name', value: 'A future senior' },
        { name: 'Class', value: 'Standalone' },
      ],
    });
    fixture.componentRef.setInput('lessonCount', 5);
    await TestBed.inject(Router).navigateByUrl('/lesson/0?city=Mysuru&lat=12.31&lon=76.64');
    await fixture.whenStable();
    element = fixture.nativeElement;
  });

  it('shows the title, and how many lessons are inside', () => {
    expect(element.querySelector('.cover-title')?.textContent).toBe('Angular 22');
    expect(element.querySelector('.cover-subtitle')?.textContent).toBe('Lessons and experiments');
    expect(element.querySelector('.cover-count')?.textContent).toContain('5 lessons inside');
  });

  it('fills in the label', () => {
    const getTexts = (selector: string) =>
      [...element.querySelectorAll(selector)].map((el) => el.textContent?.trim());
    expect(getTexts('dt')).toEqual(['Name', 'Class']);
    expect(getTexts('dd')).toEqual(['A future senior', 'Standalone']);
  });

  it('opens on the first lesson, and keeps the city in the link', () => {
    const link = element.querySelector('.cover-open');
    expect(link?.textContent).toContain('Open the notebook');
    expect(link?.getAttribute('href')).toBe('/lesson/1?city=Mysuru&lat=12.31&lon=76.64');
  });

  it('opens with a click anywhere, but the keyboard stops only at the button', () => {
    const wholeCover = element.querySelector('.cover-link')!;
    expect(wholeCover.getAttribute('href')).toBe('/lesson/1?city=Mysuru&lat=12.31&lon=76.64');
    expect(wholeCover.getAttribute('tabindex')).toBe('-1');
    expect(wholeCover.getAttribute('aria-hidden')).toBe('true');
  });
});
