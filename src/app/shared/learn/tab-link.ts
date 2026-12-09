import { Params } from '@angular/router';

// The lesson tabs as the link names them, in the order they appear: ?tab=code
const TAB_NAMES = ['learn', 'try-it', 'code', 'interview'];

// Anyone can edit a link, so a missing or unknown name means Learn, the first tab.
export function getTabFromLink(name: unknown): number {
  return Math.max(TAB_NAMES.indexOf(String(name)), 0);
}

// null takes the tab out of the link. Learn opens anyway, so it doesn't need saying.
export function createTabParams(index: number): Params {
  return { tab: index > 0 ? TAB_NAMES[index] : null };
}
