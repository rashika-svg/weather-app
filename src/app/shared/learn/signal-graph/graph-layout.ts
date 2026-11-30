import { GraphNode } from '../lesson.model';

export interface GraphEdge {
  id: string;
  from: GraphNode;
  to: GraphNode;
  path: string;
}

// The size of one grid cell in pixels. Wires are drawn in real pixels, so they never get stretched.
export interface CellSize {
  width: number;
  height: number;
}

const SQUARE: CellSize = { width: 100, height: 100 };

const getCentre = (node: GraphNode, cell: CellSize) => ({
  x: Math.round((node.column - 0.5) * cell.width),
  y: Math.round((node.row - 0.5) * cell.height),
});

// Drops straight down the source's column, then bends into the target in the last gap.
export function getEdgePath(from: GraphNode, to: GraphNode, cell = SQUARE): string {
  const start = getCentre(from, cell);
  const end = getCentre(to, cell);
  if (from.row === to.row) return `M ${start.x} ${start.y} H ${end.x}`;
  const lastRow = Math.round(end.y - cell.height);
  const bend = Math.round(end.y - cell.height / 2);
  return `M ${start.x} ${start.y} V ${lastRow} C ${start.x} ${bend}, ${end.x} ${bend}, ${end.x} ${end.y}`;
}

export function getEdges(nodes: GraphNode[], cell = SQUARE): GraphEdge[] {
  const byId = new Map(nodes.map((node) => [node.id, node]));
  return nodes.flatMap((to) =>
    to.reads.map((id) => {
      const from = byId.get(id);
      if (!from) throw new Error(`${to.id} reads ${id}, which is not in the graph`);
      return { id: `${id}->${to.id}`, from, to, path: getEdgePath(from, to, cell) };
    }),
  );
}

// The order a change travels in: a box lights up one hop after the deepest box it reads.
export function getDepths(nodes: GraphNode[]): Map<string, number> {
  const byId = new Map(nodes.map((node) => [node.id, node]));
  const depth = new Map<string, number>();
  const measureDepth = (node: GraphNode): number => {
    if (!depth.has(node.id)) {
      depth.set(node.id, Math.max(0, ...node.reads.map((id) => measureDepth(byId.get(id)!) + 1)));
    }
    return depth.get(node.id)!;
  };
  nodes.forEach(measureDepth);
  return depth;
}
