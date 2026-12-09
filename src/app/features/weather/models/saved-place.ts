import { City } from './city';

// A place you starred, with the name you gave it.
export interface SavedPlace {
  nickname: string;
  city: City;
}

// What the place form edits. The city is whichever one is on screen.
export interface NewPlace {
  nickname: string;
}
