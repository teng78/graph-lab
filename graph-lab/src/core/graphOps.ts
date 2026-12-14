// 图的运算：并、交、差、补、线图、联、笛卡尔积。全部是纯函数，不修改输入图。
// 约定：并/交/差按顶点标签对齐（教材的通常约定）；重边按重数处理（并取较大、交取较小、差取 max(0, a−b)）。
import { compareLabel, type Graph, type VertexId } from './graph';

const CX = 400;
const CY = 300;

type Pair = [string, string];

function edgeKey(a: string, b: string, directed: boolean): string {
  if (directed) return `${a}>${b}`;
  return compareLabel(a, b) <= 0 ? `${a}|${b}` : `${b}|${a}`;
}

interface Norm {
  labels: string[];
  counts: Map<string, number>;
  pairs: Map<string, Pair>;
  pos: Map<string, { x: number; y: number }>;
}

function normalize(g: Graph, directed: boolean): Norm {
  const labelOf = new Map<VertexId, string>();
  const pos = new Map<string, { x: number; y: number }>();
  for (const v of g.vertices) {
    if (labelOf.has(v.id)) continue;
    labelOf.set(v.id, v.label);
    if (!pos.has(v.label)) pos.set(v.label, { x: v.x, y: v.y });
  }
  const labels = [...new Set(g.vertices.map((v) => v.label))].sort(compareLabel);
  const counts = new Map<string, number>();
  const pairs = new Map<string, Pair>();
  for (const e of g.edges) {
    const a = labelOf.get(e.u);
    const b = labelOf.get(e.v);
    if (a === undefined || b === undefined) continue;
    const key = edgeKey(a, b, directed);
    counts.set(key, (counts.get(key) ?? 0) + 1);
    if (!pairs.has(key)) pairs.set(key, directed || compareLabel(a, b) <= 0 ? [a, b] : [b, a]);
  }
  return { labels, counts, pairs, pos };
}

function circleLayout(n: number): { x: number; y: number }[] {
  if (n <= 1) return [{ x: CX, y: CY }];
  return Array.from({ length: n }, (_, i) => {
    const angle = (2 * Math.PI * i) / n - Math.PI / 2;
    return { x: CX + 210 * Math.cos(angle), y: CY + 190 * Math.sin(angle) };
  });
}

interface EdgeSpec {
  a: string;
  b: string;
  n: number;
}

function build(
  directed: boolean,
  labels: string[],
  edges: EdgeSpec[],
  pos?: Map<string, { x: number; y: number }>,
): Graph {
  const usePos = !!pos && labels.every((l) => pos.has(l));
  const layout = usePos ? labels.map((l) => pos!.get(l)!) : circleLayout(labels.length);
  const idOf = new Map<string, VertexId>();
  const vertices = labels.map((label, i) => {
    const id = `v${i + 1}`;
    idOf.set(label, id);
    return { id, label, x: layout[i].x, y: layout[i].y };
  });
  const out: Graph = { directed, vertices, edges: [] };
  let k = 1;
  for (const e of edges) {
    const u = idOf.get(e.a);
    const v = idOf.get(e.b);
    if (!u || !v) continue;
    for (let i = 0; i < e.n; i++) out.edges.push({ id: `e${k++}`, u, v, w: 1 });
  }
  return out;
}

function toEdgeList(
  labels: string[],
  counts: Map<string, number>,
  pairs: Map<string, Pair>,
  directed: boolean,
): EdgeSpec[] {
  const out: EdgeSpec[] = [];
  for (let i = 0; i < labels.length; i++) {
    for (let j = directed ? 0 : i; j < labels.length; j++) {
      const key = edgeKey(labels[i], labels[j], directed);
      const n = counts.get(key);
      if (!n) continue;
      const p = pairs.get(key);
      out.push(p ? { a: p[0], b: p[1], n } : { a: labels[i], b: labels[j], n });
    }
  }
  return out;
}

function unionLabels(a: string[], b: string[]): string[] {
  return [...new Set([...a, ...b])].sort(compareLabel);
}

function intersectLabels(a: string[], b: string[]): string[] {
  const s = new Set(b);
  return a.filter((l) => s.has(l));
}

export function unionGraph(a: Graph, b: Graph): Graph {
  const directed = a.directed && b.directed;
  const A = normalize(a, directed);
  const B = normalize(b, directed);
  const counts = new Map(A.counts);
  const pairs = new Map(A.pairs);
  for (const [key, n] of B.counts) {
    counts.set(key, Math.max(counts.get(key) ?? 0, n));
    if (!pairs.has(key)) pairs.set(key, B.pairs.get(key)!);
  }
  const labels = unionLabels(A.labels, B.labels);
  return build(directed, labels, toEdgeList(labels, counts, pairs, directed));
}

export function intersectionGraph(a: Graph, b: Graph): Graph {
  const directed = a.directed && b.directed;
  const A = normalize(a, directed);
  const B = normalize(b, directed);
  const counts = new Map<string, number>();
  const pairs = new Map<string, Pair>();
  for (const [key, n] of A.counts) {
    const m = B.counts.get(key);
    if (!m) continue;
    counts.set(key, Math.min(n, m));
    pairs.set(key, A.pairs.get(key)!);
  }
  const labels = intersectLabels(A.labels, B.labels);
  return build(directed, labels, toEdgeList(labels, counts, pairs, directed), A.pos);
}

export function differenceGraph(a: Graph, b: Graph): Graph {
  const directed = a.directed && b.directed;
  const A = normalize(a, directed);
  const B = normalize(b, directed);
  const counts = new Map<string, number>();
  const pairs = new Map<string, Pair>();
  for (const [key, n] of A.counts) {
    const rest = n - (B.counts.get(key) ?? 0);
    if (rest <= 0) continue;
    counts.set(key, rest);
    pairs.set(key, A.pairs.get(key)!);
  }
  return build(directed, A.labels, toEdgeList(A.labels, counts, pairs, directed), A.pos);
}

export function complementGraph(g: Graph): Graph {
  const directed = g.directed;
  const A = normalize(g, directed);
  const edges: EdgeSpec[] = [];
  for (let i = 0; i < A.labels.length; i++) {
    for (let j = directed ? 0 : i + 1; j < A.labels.length; j++) {
      if (i === j) continue;
      if (A.counts.has(edgeKey(A.labels[i], A.labels[j], directed))) continue;
      edges.push({ a: A.labels[i], b: A.labels[j], n: 1 });
    }
  }
  return build(directed, A.labels, edges, A.pos);
}

export function lineGraph(g: Graph): Graph {
  const labelOf = new Map(g.vertices.map((v) => [v.id, v.label] as const));
  const items = g.edges
    .filter((e) => labelOf.has(e.u) && labelOf.has(e.v))
    .map((e) => {
      const a = labelOf.get(e.u)!;
      const b = labelOf.get(e.v)!;
      const [x, y] = compareLabel(a, b) <= 0 ? [a, b] : [b, a];
      return { u: e.u, v: e.v, base: `${x}${y}` };
    });
  const used = new Map<string, number>();
  const labels = items.map((it) => {
    const k = (used.get(it.base) ?? 0) + 1;
    used.set(it.base, k);
    return k === 1 ? it.base : `${it.base}#${k}`;
  });
  const adjacent = new Set<string>();
  for (let i = 0; i < items.length; i++) {
    for (let j = i + 1; j < items.length; j++) {
      const p = items[i];
      const q = items[j];
      if (p.u === q.u || p.u === q.v || p.v === q.u || p.v === q.v) {
        adjacent.add(edgeKey(labels[i], labels[j], false));
      }
    }
  }
  const sorted = [...new Set(labels)].sort(compareLabel);
  const edges: EdgeSpec[] = [];
  for (let i = 0; i < sorted.length; i++) {
    for (let j = i + 1; j < sorted.length; j++) {
      if (adjacent.has(edgeKey(sorted[i], sorted[j], false))) edges.push({ a: sorted[i], b: sorted[j], n: 1 });
    }
  }
  return build(false, sorted, edges);
}

export function joinGraph(a: Graph, b: Graph): Graph {
  const A = normalize(a, false);
  const B = normalize(b, false);
  const clash = new Set(A.labels.filter((l) => B.labels.includes(l)));
  const used = new Set<string>();
  const assign = (label: string, prefix: string) => {
    const base = clash.has(label) ? `${prefix}${label}` : label;
    let cand = base;
    let k = 1;
    while (used.has(cand)) {
      k++;
      cand = `${base}#${k}`;
    }
    used.add(cand);
    return cand;
  };
  const mapA = new Map(A.labels.map((l) => [l, assign(l, 'a')] as const));
  const mapB = new Map(B.labels.map((l) => [l, assign(l, 'b')] as const));
  const counts = new Map<string, number>();
  const pairs = new Map<string, Pair>();
  const add = (x: string, y: string, n: number) => {
    const key = edgeKey(x, y, false);
    counts.set(key, (counts.get(key) ?? 0) + n);
    if (!pairs.has(key)) pairs.set(key, compareLabel(x, y) <= 0 ? [x, y] : [y, x]);
  };
  for (const [key, n] of A.counts) {
    const p = A.pairs.get(key)!;
    add(mapA.get(p[0])!, mapA.get(p[1])!, n);
  }
  for (const [key, n] of B.counts) {
    const p = B.pairs.get(key)!;
    add(mapB.get(p[0])!, mapB.get(p[1])!, n);
  }
  for (const la of A.labels) for (const lb of B.labels) add(mapA.get(la)!, mapB.get(lb)!, 1);
  const labels = [...mapA.values(), ...mapB.values()].sort(compareLabel);
  return build(false, labels, toEdgeList(labels, counts, pairs, false));
}

export function cartesianProduct(a: Graph, b: Graph): Graph {
  const A = normalize(a, false);
  const B = normalize(b, false);
  const name = (x: string, y: string) => `(${x},${y})`;
  const counts = new Map<string, number>();
  const pairs = new Map<string, Pair>();
  const add = (x: string, y: string, n: number) => {
    const key = edgeKey(x, y, false);
    counts.set(key, (counts.get(key) ?? 0) + n);
    if (!pairs.has(key)) pairs.set(key, compareLabel(x, y) <= 0 ? [x, y] : [y, x]);
  };
  for (const [key, n] of A.counts) {
    const p = A.pairs.get(key)!;
    for (const lb of B.labels) add(name(p[0], lb), name(p[1], lb), n);
  }
  for (const [key, n] of B.counts) {
    const p = B.pairs.get(key)!;
    for (const la of A.labels) add(name(la, p[0]), name(la, p[1]), n);
  }
  const pos = new Map<string, { x: number; y: number }>();
  const cols = A.labels.length;
  const rows = B.labels.length;
  A.labels.forEach((la, i) =>
    B.labels.forEach((lb, j) => {
      const x = cols <= 1 ? CX : 90 + (i * 620) / (cols - 1);
      const y = rows <= 1 ? CY : 90 + (j * 380) / (rows - 1);
      pos.set(name(la, lb), { x, y });
    }),
  );
  const labels: string[] = [];
  for (const la of A.labels) for (const lb of B.labels) labels.push(name(la, lb));
  const sorted = [...new Set(labels)].sort(compareLabel);
  return build(false, sorted, toEdgeList(sorted, counts, pairs, false), pos);
}
