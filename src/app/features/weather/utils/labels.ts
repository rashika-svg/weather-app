export function getDayLabel(date: string, index: number): string {
  return index === 0
    ? 'Today'
    : new Date(`${date}T12:00`).toLocaleDateString('en', { weekday: 'short' });
}

// "15:00" becomes "3pm". It's shorter, so eight of them fit side by side on a phone.
export function getHourLabel(time: string): string {
  const hour = Number(time.slice(0, 2));
  const half = hour < 12 ? 'am' : 'pm';
  return `${hour % 12 || 12}${half}`;
}

export const getTabTitle = (cityName?: string) =>
  cityName ? `${cityName} · Weather App` : 'Weather App';
