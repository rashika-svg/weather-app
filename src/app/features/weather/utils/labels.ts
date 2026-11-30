export function getDayLabel(date: string, index: number): string {
  return index === 0
    ? 'Today'
    : new Date(`${date}T12:00`).toLocaleDateString('en', { weekday: 'short' });
}

export const getTabTitle = (cityName?: string) =>
  cityName ? `${cityName} · Weather App` : 'Weather App';
