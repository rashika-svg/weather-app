import { GraphNode } from '../lesson.model';
import { getDepths, getEdgePath, getEdges } from './graph-layout';

const createBox = (id: string, row: number, column: number, reads: string[] = []): GraphNode => ({
  id,
  kind: 'computed',
  row,
  column,
  reads,
  code: '',
  about: '',
});

describe('getEdgePath', () => {
  it('runs straight across when both boxes share a row', () => {
    expect(getEdgePath(createBox('a', 1, 2), createBox('b', 1, 1))).toBe('M 150 50 H 50');
  });

  it('bends into the box one row down', () => {
    expect(getEdgePath(createBox('a', 1, 2), createBox('b', 2, 1))).toBe(
      'M 150 50 V 50 C 150 100, 50 100, 50 150',
    );
  });

  it('drops down its own column first when the target is further away', () => {
    expect(getEdgePath(createBox('a', 1, 4), createBox('b', 3, 3))).toBe(
      'M 350 50 V 150 C 350 200, 250 200, 250 250',
    );
  });
});

describe('getEdges', () => {
  it('makes one wire per read', () => {
    const nodes = [createBox('a', 1, 1), createBox('b', 1, 2), createBox('c', 2, 1, ['a', 'b'])];
    expect(getEdges(nodes).map((edge) => edge.id)).toEqual(['a->c', 'b->c']);
  });

  it('complains about a read that has no box', () => {
    expect(() => getEdges([createBox('c', 2, 1, ['ghost'])])).toThrowError(
      'c reads ghost, which is not in the graph',
    );
  });
});

describe('getDepths', () => {
  it('puts each box one hop after the deepest thing it reads', () => {
    const nodes = [
      createBox('a', 1, 1),
      createBox('b', 2, 1, ['a']),
      createBox('c', 3, 1, ['a', 'b']),
    ];
    expect([...getDepths(nodes)]).toEqual([
      ['a', 0],
      ['b', 1],
      ['c', 2],
    ]);
  });
});

describe('getEdgePath on a real canvas', () => {
  it('uses the cell size in pixels', () => {
    expect(
      getEdgePath(createBox('a', 1, 1), createBox('b', 2, 2), { width: 200, height: 120 }),
    ).toBe('M 100 60 V 60 C 100 120, 300 120, 300 180');
  });
});
