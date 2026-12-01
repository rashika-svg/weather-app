import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { NotFound } from './not-found';

describe('NotFound', () => {
  it('says the page does not exist, and links to the first lesson with the same city', async () => {
    TestBed.configureTestingModule({
      providers: [provideRouter([{ path: '**', component: NotFound }])],
    });
    const fixture = TestBed.createComponent(NotFound);
    await TestBed.inject(Router).navigateByUrl('/lesson/99?city=Mysuru&lat=12.31&lon=76.64');
    await fixture.whenStable();

    const page: HTMLElement = fixture.nativeElement;
    expect(page.querySelector('h1')?.textContent).toContain('chance of this page');
    expect(page.textContent).toContain('404');
    const link = page.querySelector('.not-found-link');
    expect(link?.getAttribute('href')).toBe('/lesson/1?city=Mysuru&lat=12.31&lon=76.64');
  });
});
