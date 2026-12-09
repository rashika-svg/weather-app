import { ComponentRef } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SavedPlace } from '../models/saved-place';
import { FavouritePlaces } from './favourite-places';

const HOME: SavedPlace = {
  nickname: 'Home',
  city: { name: 'Mysuru', latitude: 12.31, longitude: 76.64 },
};
const HOLIDAY: SavedPlace = {
  nickname: 'Holiday',
  city: { name: 'Paris', latitude: 48.85, longitude: 2.35 },
};

describe('FavouritePlaces', () => {
  let fixture: ComponentFixture<FavouritePlaces>;
  let ref: ComponentRef<FavouritePlaces>;
  let host: HTMLElement;

  const getChips = () => [...host.querySelectorAll<HTMLButtonElement>('.place-chip')];

  beforeEach(async () => {
    fixture = TestBed.createComponent(FavouritePlaces);
    ref = fixture.componentRef;
    host = fixture.nativeElement;
    ref.setInput('places', [HOME, HOLIDAY]);
    ref.setInput('current', HOLIDAY);
    await fixture.whenStable();
  });

  it('shows a chip for each place, with the real city as a tooltip', () => {
    expect(getChips().map((chip) => chip.textContent?.trim())).toEqual(['Home', 'Holiday']);
    expect(getChips()[0].title).toBe('Mysuru');
  });

  it('marks the place on screen', () => {
    expect(getChips().map((chip) => chip.getAttribute('aria-pressed'))).toEqual(['false', 'true']);
  });

  it('tells the card which place you picked', () => {
    const picked: SavedPlace[] = [];
    fixture.componentInstance.picked.subscribe((place) => picked.push(place));
    getChips()[0].click();
    expect(picked).toEqual([HOME]);
  });

  it('is a labelled group, so screen readers know what the chips are', () => {
    expect(host.querySelector('[role="group"]')?.getAttribute('aria-label')).toBe(
      'Favourite places',
    );
  });
});
