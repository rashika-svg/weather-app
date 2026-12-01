// Two decimals is about a kilometre: enough for weather, short in a link, and kinder to your privacy.
export function roundCoordinate(degrees: number): number {
  return Math.round(degrees * 100) / 100;
}
