import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NewPlace, SavedPlace } from '../models/saved-place';
import { PlaceForm } from './place-form';

const HOME: SavedPlace = {
  nickname: 'Home',
  city: { name: 'Mysuru', latitude: 12.31, longitude: 76.64 },
};

// Plays the weather card: it owns the data and counts what the form tells it.
@Component({
  imports: [PlaceForm],
  template: `<app-place-form
    [(place)]="place"
    [places]="places"
    cityName="Paris"
    (submitted)="submits = submits + 1"
    (closed)="closes = closes + 1"
    (refused)="refusals.push($event)"
  />`,
})
class CardStandIn {
  readonly place = signal<NewPlace>({ nickname: '' });
  readonly places = [HOME];
  submits = 0;
  closes = 0;
  refusals: string[] = [];
}

describe('PlaceForm', () => {
  let fixture: ComponentFixture<CardStandIn>;
  let host: HTMLElement;
  let card: CardStandIn;

  const getInput = () => host.querySelector<HTMLInputElement>('.place-input')!;
  const getError = () => host.querySelector('.place-error')?.textContent?.trim();

  async function typeName(text: string) {
    getInput().value = text;
    getInput().dispatchEvent(new Event('input'));
    await fixture.whenStable();
  }

  async function leaveField() {
    getInput().dispatchEvent(new Event('blur'));
    await fixture.whenStable();
  }

  async function clickSave() {
    host.querySelector<HTMLButtonElement>('.place-save')!.click();
    await fixture.whenStable();
  }

  beforeEach(async () => {
    fixture = TestBed.createComponent(CardStandIn);
    host = fixture.nativeElement;
    card = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('asks for a name for the city on screen', () => {
    expect(host.querySelector('label')?.textContent).toContain('Save Paris as');
  });

  it('puts you straight in the field, ready to type', () => {
    expect(document.activeElement).toBe(getInput());
  });

  it("writes what you type into the card's own signal", async () => {
    await typeName('Holiday');
    expect(card.place()).toEqual({ nickname: 'Holiday' });
  });

  it('shows what the card already holds', async () => {
    card.place.set({ nickname: 'Office' });
    await fixture.whenStable();
    expect(getInput().value).toBe('Office');
  });

  it('keeps quiet until you have left the field', async () => {
    await typeName('home');
    expect(getError()).toBeUndefined();
    await leaveField();
    expect(getError()).toContain('You already have a place called Home');
    expect(getInput().getAttribute('aria-invalid')).toBe('true');
  });

  it('tells you to pick a name when you save an empty one, and saves nothing', async () => {
    await clickSave();
    expect(getError()).toContain('Give it a name');
    expect(card.submits).toBe(0);
  });

  it('says no to a name that is only spaces', async () => {
    await typeName('   ');
    await clickSave();
    expect(getError()).toContain('Spaces alone');
    expect(card.submits).toBe(0);
  });

  it('checks again as you fix it', async () => {
    await typeName('Home');
    await clickSave();
    expect(getError()).toBeDefined();
    await typeName('Home 2');
    expect(getError()).toBeUndefined();
  });

  it('stops at 20 letters, with the browser doing the stopping', () => {
    expect(getInput().getAttribute('maxlength')).toBe('20');
  });

  it('tells the card when a good name is saved', async () => {
    await typeName('Holiday');
    await clickSave();
    expect(card.submits).toBe(1);
    expect(getError()).toBeUndefined();
  });

  it('reports a refused Save with the reason, so the card can tell the story', async () => {
    await clickSave();
    expect(card.refusals).toEqual(['required']);
  });

  it('reports a name that is taken', async () => {
    await typeName('home');
    await clickSave();
    expect(card.refusals).toEqual(['taken']);
  });

  it('reports nothing when the name is good', async () => {
    await typeName('Holiday');
    await clickSave();
    expect(card.submits).toBe(1);
    expect(card.refusals).toEqual([]);
  });

  it('closes without saving', async () => {
    host.querySelector<HTMLButtonElement>('.place-close')!.click();
    await fixture.whenStable();
    expect(card.closes).toBe(1);
    expect(card.submits).toBe(0);
  });

  it('closes with the Escape key too', async () => {
    getInput().dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    await fixture.whenStable();
    expect(card.closes).toBe(1);
  });
});
