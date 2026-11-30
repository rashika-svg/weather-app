import { ComponentFixture, TestBed } from '@angular/core/testing';
import { City } from '../models/city';
import { CitySearch } from './city-search';

const berlin: City = {
  name: 'Berlin',
  latitude: 52.52,
  longitude: 13.41,
  region: 'State of Berlin, Germany',
};
const berle: City = {
  name: 'Berlé',
  latitude: 49.95,
  longitude: 5.86,
  region: 'Wiltz, Luxembourg',
};

describe('CitySearch', () => {
  let fixture: ComponentFixture<CitySearch>;
  let search: CitySearch;
  let input: HTMLInputElement;

  // The suggestions open in an overlay at the end of <body>, outside the component.
  const getTexts = (selector: string) =>
    [...document.querySelectorAll(selector)].map((item) => item.textContent?.trim());

  async function typeText(text: string) {
    input.focus();
    input.value = text;
    input.dispatchEvent(new Event('input'));
    await fixture.whenStable();
  }

  beforeEach(async () => {
    fixture = TestBed.createComponent(CitySearch);
    search = fixture.componentInstance;
    await fixture.whenStable();
    input = fixture.nativeElement.querySelector('input');
  });

  it('has a search field with a name screen readers can say', () => {
    expect(input.getAttribute('aria-label')).toBe('Search for a place');
  });

  it('writes what you type into the query model', async () => {
    await typeText('Ber');
    expect(search.query()).toBe('Ber');
  });

  it('suggests the places it is given, with their region', async () => {
    fixture.componentRef.setInput('places', [berlin, berle]);
    await typeText('Ber');
    expect(getTexts('.place-name')).toEqual(['Berlin', 'Berlé']);
    expect(getTexts('.place-region')).toEqual(['State of Berlin, Germany', 'Wiltz, Luxembourg']);
  });

  it('says it is still searching instead of showing old places', async () => {
    fixture.componentRef.setInput('places', [berlin]);
    fixture.componentRef.setInput('searching', true);
    await typeText('Ber');
    expect(getTexts('mat-option')).toEqual(['Searching…']);
  });

  it('says when nothing matches, and what to try instead', async () => {
    await typeText('zzqq');
    expect(getTexts('mat-option')).toHaveLength(1);
    expect(getTexts('.place-status .place-name')).toEqual(['No places called "zzqq"']);
    expect(getTexts('.place-status .place-hint')).toEqual([
      'Check the spelling, or try a nearby town.',
    ]);
  });

  it('credits OpenStreetMap under the suggestions', async () => {
    fixture.componentRef.setInput('places', [berlin]);
    await typeText('Ber');
    expect(getTexts('.place-credit')).toEqual(['Places © OpenStreetMap contributors']);
  });

  it('stays quiet for a single letter', async () => {
    await typeText('B');
    expect(document.querySelectorAll('mat-option')).toHaveLength(0);
  });

  it('hands over the picked place and empties the field', async () => {
    const picked: City[] = [];
    search.picked.subscribe((city) => picked.push(city));
    fixture.componentRef.setInput('places', [berlin]);
    await typeText('Ber');
    document.querySelector<HTMLElement>('mat-option')!.click();
    await fixture.whenStable();
    expect(picked).toEqual([berlin]);
    expect(search.query()).toBe('');
    expect(input.value).toBe('');
  });

  it('empties the field with the clear button', async () => {
    await typeText('Ber');
    fixture.nativeElement.querySelector('.search-clear').click();
    await fixture.whenStable();
    expect(search.query()).toBe('');
    expect(fixture.nativeElement.querySelector('.search-clear')).toBeNull();
  });
});
