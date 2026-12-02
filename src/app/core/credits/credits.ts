// Who built the app. The intro, the footer and the notebook's cover all read the name from here.
export const AUTHOR = { name: 'Rashika Varshney', profileUrl: 'https://github.com/rashika-svg' };

// A hello for anyone who opens DevTools to see how it's made.
export function showCredits() {
  console.info(`Psst, you opened DevTools. Respect. Built by ${AUTHOR.name}: ${AUTHOR.profileUrl}`);
}
