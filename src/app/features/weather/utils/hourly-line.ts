// How warm each reading is compared with the rest of the day: 0 is the coldest, 1 the warmest.
export function getLevels(temperatures: number[]): number[] {
  const coldest = Math.min(...temperatures);
  const range = Math.max(...temperatures) - coldest;
  return temperatures.map((temperature) => (range === 0 ? 0.5 : (temperature - coldest) / range));
}

// The points of an SVG line in a 100 × 100 box: one in the middle of each column, warm at the top.
export function getLinePoints(levels: number[]): string {
  const columnWidth = 100 / levels.length;
  return levels
    .map((level, index) => `${(index + 0.5) * columnWidth},${100 - level * 100}`)
    .join(' ');
}
