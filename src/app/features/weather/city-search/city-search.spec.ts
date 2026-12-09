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
  let host: HTMLElement;
  let input: HTMLInputElement;

  const getTexts = (selector: string) =>
    [...host.querySelectorAll(selector)].map((item) => item.textContent?.trim());
  const getOptions = () => [...host.querySelectorAll<HTMLElement>('[role="option"]')];

  async function typeText(text: string) {
    input.focus();
    input.value = text;
    input.dispatchEvent(new Event('input'));
    await fixture.whenStable();
  }

  async function pressKey(key: string) {
    input.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }));
    await fixture.whenStable();
  }

  async function showPlaces(text = 'Ber') {
    fixture.componentRef.setInput('places', [berlin, berle]);
    await typeText(text);
  }

  beforeEach(async () => {
    fixture = TestBed.createComponent(CitySearch);
    search = fixture.componentInstance;
    host = fixture.nativeElement;
    await fixture.whenStable();
    input = host.querySelector('input')!;
  });

  it('has a search field with a name screen readers can say', () => {
    expect(input.getAttribute('aria-label')).toBe('Search for a place');
    expect(input.getAttribute('role')).toBe('combobox');
    expect(input.getAttribute('aria-expanded')).toBe('false');
  });

  it('writes what you type into the query model', async () => {
    await typeText('Ber');
    expect(search.query()).toBe('Ber');
  });

  it('suggests the places it is given, with their region', async () => {
    await showPlaces();
    expect(getTexts('.place-name')).toEqual(['Berlin', 'Berlé']);
    expect(getTexts('.place-region')).toEqual(['State of Berlin, Germany', 'Wiltz, Luxembourg']);
    expect(input.getAttribute('aria-expanded')).toBe('true');
    expect(input.getAttribute('aria-controls')).toBe(host.querySelector('[role="listbox"]')?.id);
  });

  it('says it is still searching instead of showing old places', async () => {
    fixture.componentRef.setInput('places', [berlin]);
    fixture.componentRef.setInput('searching', true);
    await typeText('Ber');
    expect(getOptions()).toHaveLength(0);
    expect(getTexts('.place-status')).toEqual(['Searching…']);
  });

  it('says when nothing matches, and what to try instead', async () => {
    await typeText('zzqq');
    expect(getOptions()).toHaveLength(0);
    expect(getTexts('.place-status .place-name')).toEqual(['No places called "zzqq"']);
    expect(getTexts('.place-status .place-hint')).toEqual([
      'Check the spelling, or try a nearby town.',
    ]);
  });

  it('credits OpenStreetMap under the suggestions', async () => {
    await showPlaces();
    expect(getTexts('.place-credit')).toEqual(['Places © OpenStreetMap contributors']);
  });

  it('stays quiet for a single letter', async () => {
    fixture.componentRef.setInput('places', [berlin]);
    await typeText('B');
    expect(host.querySelector('.suggestions')).toBeNull();
    expect(input.getAttribute('aria-expanded')).toBe('false');
  });

  it('hands over the picked place and empties the field', async () => {
    const picked: City[] = [];
    search.picked.subscribe((city) => picked.push(city));
    await showPlaces();
    getOptions()[0].click();
    await fixture.whenStable();
    expect(picked).toEqual([berlin]);
    expect(search.query()).toBe('');
    expect(input.value).toBe('');
  });

  // Otherwise the field loses focus on mousedown, the list closes, and the click lands on nothing.
  it('keeps the focus in the field while you click a suggestion', async () => {
    await showPlaces();
    const press = new MouseEvent('mousedown', { bubbles: true, cancelable: true });
    getOptions()[0].dispatchEvent(press);
    expect(press.defaultPrevented).toBe(true);
  });

  it('empties the field with the clear button', async () => {
    await typeText('Ber');
    host.querySelector<HTMLElement>('.search-clear')!.click();
    await fixture.whenStable();
    expect(search.query()).toBe('');
    expect(host.querySelector('.search-clear')).toBeNull();
  });

  describe('with the keyboard', () => {
    it('moves through the places with the arrow keys, round and round', async () => {
      await showPlaces();
      await pressKey('ArrowDown');
      expect(input.getAttribute('aria-activedescendant')).toBe(getOptions()[0].id);
      expect(getOptions()[0].getAttribute('aria-selected')).toBe('true');
      await pressKey('ArrowDown');
      expect(input.getAttribute('aria-activedescendant')).toBe(getOptions()[1].id);
      await pressKey('ArrowDown');
      expect(input.getAttribute('aria-activedescendant')).toBe(getOptions()[0].id);
      await pressKey('ArrowUp');
      expect(input.getAttribute('aria-activedescendant')).toBe(getOptions()[1].id);
    });

    it('starts from the bottom with the up arrow', async () => {
      await showPlaces();
      await pressKey('ArrowUp');
      expect(getOptions()[1].getAttribute('aria-selected')).toBe('true');
    });

    it('picks the highlighted place with Enter', async () => {
      const picked: City[] = [];
      search.picked.subscribe((city) => picked.push(city));
      await showPlaces();
      await pressKey('ArrowDown');
      await pressKey('ArrowDown');
      await pressKey('Enter');
      expect(picked).toEqual([berle]);
    });

    it('ignores Enter when nothing is highlighted', async () => {
      const picked: City[] = [];
      search.picked.subscribe((city) => picked.push(city));
      await showPlaces();
      await pressKey('Enter');
      expect(picked).toEqual([]);
    });

    // A new list means the old highlight points at the wrong place.
    it('forgets the highlight when new places arrive', async () => {
      await showPlaces();
      await pressKey('ArrowDown');
      fixture.componentRef.setInput('places', [berle]);
      await fixture.whenStable();
      expect(input.getAttribute('aria-activedescendant')).toBeNull();
    });

    it('closes the list with Escape, and opens it again when you type', async () => {
      await showPlaces();
      await pressKey('Escape');
      expect(host.querySelector('.suggestions')).toBeNull();
      expect(input.getAttribute('aria-expanded')).toBe('false');
      await typeText('Berl');
      expect(getOptions()).toHaveLength(2);
    });
  });

  it('closes the list when you leave the field, and opens it when you come back', async () => {
    await showPlaces();
    input.dispatchEvent(new Event('blur'));
    await fixture.whenStable();
    expect(host.querySelector('.suggestions')).toBeNull();
    input.dispatchEvent(new Event('focus'));
    await fixture.whenStable();
    expect(getOptions()).toHaveLength(2);
  });
});
