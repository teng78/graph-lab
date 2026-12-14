// 内容里的 GraphSpec（用标签描述）→ 运行时的 Graph（稳定 ID）。
import {
  addEdge,
  addVertex,
  emptyGraph,
  type EdgeId,
  type Graph,
  type VertexId,
} from '../core/graph';
import type { FigureMark, GraphSpec } from './types';

const W = 800;
const H = 560;

export function specToGraph(spec: GraphSpec): Graph {
  const directed = !!spec.directed;
  let g = emptyGraph(directed);
  const idOf = new Map<string, VertexId>();
  const manual = spec.vertices.some((v) => v.x !== undefined && v.y !== undefined);
  const n = spec.vertices.length;
  spec.vertices.forEach((v, i) => {
    let x = v.x;
    let y = v.y;
    if (x === undefined || y === undefined) {
      if (spec.layout === 'grid') {
        const cols = Math.ceil(Math.sqrt(n));
        x = 120 + (i % cols) * 150;
        y = 110 + Math.floor(i / cols) * 130;
      } else {
        const angle = (2 * Math.PI * i) / Math.max(1, n) - Math.PI / 2;
        x = W / 2 + 210 * Math.cos(angle);
        y = H / 2 + 190 * Math.sin(angle);
      }
    }
    const r = addVertex(g, v.label, x, y);
    g = r.graph;
    idOf.set(v.label, r.id);
  });
  for (const e of spec.edges) {
    const u = idOf.get(e.u);
    const v = idOf.get(e.v);
    if (!u || !v) continue;
    g = addEdge(g, u, v, e.w ?? 1).graph;
  }
  if (!manual && spec.layout !== 'manual') {
    // 圆形布局时避免自环/重边导致的视觉重叠，这里不做额外处理，保持数据原样
  }
  return g;
}

/** 把 FigureMark（按标签）转换成按 ID 的标记表。 */
export function resolveMarks(g: Graph, marks?: FigureMark): {
  vertices: Record<string, string[]>;
  edges: Record<string, string[]>;
} {
  const out = { vertices: {} as Record<string, string[]>, edges: {} as Record<string, string[]> };
  if (!marks) return out;
  const idOf = new Map(g.vertices.map((v) => [v.label, v.id] as const));
  for (const [label, roles] of Object.entries(marks.vertices ?? {})) {
    const id = idOf.get(label);
    if (id) out.vertices[id] = roles as string[];
  }
  for (const [key, roles] of Object.entries(marks.edges ?? {})) {
    const id = edgeIdByLabelPair(g, key);
    if (id) out.edges[id] = roles as string[];
  }
  return out;
}

/** 边在内容里用 "3-4" 或 "3,4" 这样的标签对描述。 */
export function edgeIdByLabelPair(g: Graph, key: string): EdgeId | undefined {
  const m = /^([^-,\s]+)[-,\s]([^-,\s]+)$/.exec(key.trim());
  if (!m) return undefined;
  const a = g.vertices.find((v) => v.label === m[1]);
  const b = g.vertices.find((v) => v.label === m[2]);
  if (!a || !b) return undefined;
  const e = g.edges.find(
    (x) => (x.u === a.id && x.v === b.id) || (x.u === b.id && x.v === a.id),
  );
  return e?.id;
}

export function labelOf(g: Graph) {
  return new Map(g.vertices.map((v) => [v.id, v.label] as const));
}
