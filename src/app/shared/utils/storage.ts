// Choices saved in this browser only, like the theme. Storage throws in some private windows,
// and that counts as "nothing saved".
export function getSavedChoice(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

export function saveChoice(key: string, choice: string) {
  try {
    localStorage.setItem(key, choice);
  } catch {
    // Not saved this time. The choice still works until you reload.
  }
}
