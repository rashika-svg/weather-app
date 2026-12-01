import { getEdges, GraphEdge } from '@shared/learn/signal-graph/graph-layout';
import { WEATHER_GRAPH } from './weather-card.graph';

const getCell = (row: number, column: number) => `${row},${column}`;
const createRange = (from: number, to: number) =>
  Array.from({ length: Math.abs(to - from) - 1 }, (_, index) => Math.min(from, to) + index + 1);

// The cells a wire crosses on its way: along the row, or down the source's column.
function getCrossedCells({ from, to }: GraphEdge) {
  return from.row === to.row
    ? createRange(from.column, to.column).map((column) => getCell(from.row, column))
    : createRange(from.row, to.row).map((row) => getCell(row, from.column));
}

describe('WEATHER_GRAPH', () => {
  it('gives every box its own cell', () => {
    const cells = WEATHER_GRAPH.map((node) => getCell(node.row, node.column));
    expect(new Set(cells).size).toBe(cells.length);
  });

  it('only reads boxes that exist', () => {
    expect(() => getEdges(WEATHER_GRAPH)).not.toThrow();
  });

  it('never runs a wire underneath a box', () => {
    const taken = new Set(WEATHER_GRAPH.map((node) => getCell(node.row, node.column)));
    const blocked = getEdges(WEATHER_GRAPH).filter((edge) =>
      getCrossedCells(edge).some((spot) => taken.has(spot)),
    );
    expect(blocked.map((edge) => edge.id)).toEqual([]);
  });

  // A wider bend comes in so low that it runs under the box beside its target.
  it('never bends a wire across more than two columns', () => {
    const wide = getEdges(WEATHER_GRAPH).filter(
      ({ from, to }) => from.row !== to.row && Math.abs(from.column - to.column) > 2,
    );
    expect(wide.map((edge) => edge.id)).toEqual([]);
  });
});
