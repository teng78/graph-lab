import { describe, expect, it } from 'vitest';
import { specToGraph } from '../src/content/spec';
import type { EdgeId, Graph, VertexId } from '../src/core/graph';
import type { AlgorithmRun } from '../src/core/steps';
import {
  FACE_COLORING_LIMIT,
  dualGraph,
  eulerCheck,
  facesFromRotation,
  geometricCrossings,
  isPlanar,
  rotationFromPositions,
  runFaceColoring,
  runPlanarEmbedding,
  runPlanarityTest,
} from '../src/core/algorithms/planarity';
import type { KuratowskiSubgraph } from '../src/core/algorithms/planarity';

type PEdge = [string, string];
type PosVertex = { label: string; x: number; y: number };

function mk(labels: string[], edges: PEdge[]): Graph {
  return specToGraph({
    directed: false,
    vertices: labels.map((label) => ({ label })),
    edges: edges.map(([u, v]) => ({ u, v })),
  });
}

function mkPos(vertices: PosVertex[], edges: PEdge[]): Graph {
  return specToGraph({ directed: false, vertices, edges: edges.map(([u, v]) => ({ u, v })) });
}

const labelOf = (g: Graph) => new Map(g.vertices.map((v) => [v.id, v.label] as const));
const idOf = (g: Graph, label: string): VertexId => g.vertices.find((v) => v.label === label)!.id;
const names = (g: Graph, ids: VertexId[]): string[] => ids.map((id) => labelOf(g).get(id)!);
const edgeOf = (g: Graph, id: EdgeId) => g.edges.find((e) => e.id === id)!;

describe('按图上坐标辨认外面', () => {
  it('一条对角线分出两个内三角形，外面仍是四边形', () => {
    const g = mkPos([
      { label:'a', x:0, y:0 }, { label:'b', x:10, y:0 },
      { label:'c', x:10, y:10 }, { label:'d', x:0, y:10 },
    ], [['a','b'],['b','c'],['c','d'],['d','a'],['a','c']]);
    const result = facesFromRotation(g, rotationFromPositions(g));
    expect(result.faces[result.outerFaceIndex].edges).toHaveLength(4);
  });

  it.each([1,-1])('两条悬边都向外，沿外面应走过七条半边，坐标方向 %i', (sign) => {
    const g = mkPos([
      { label:'a', x:0, y:0 }, { label:'b', x:10, y:0 }, { label:'c', x:5, y:10*sign },
      { label:'x', x:-4, y:2*sign }, { label:'y', x:14, y:2*sign },
    ], [['a','b'],['b','c'],['c','a'],['a','x'],['b','y']]);
    const result = facesFromRotation(g, rotationFromPositions(g));
    const outer = result.faces[result.outerFaceIndex];
    expect(outer.edges).toHaveLength(7);
    for (const bridge of result.bridges) expect(outer.edges.filter(e=>e===bridge)).toHaveLength(2);
  });
});

function makeRng(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function checkRun(run: AlgorithmRun<unknown>, g: Graph): void {
  expect(run.pseudocode.length).toBeGreaterThan(0);
  expect(run.preconditions.length).toBeGreaterThan(0);
  expect(run.steps.length).toBeGreaterThan(0);
  const vids = new Set(g.vertices.map((v) => v.id));
  const eids = new Set(g.edges.map((e) => e.id));
  for (const s of run.steps) {
    expect(s.title.trim().length).toBeGreaterThan(0);
    expect(s.why.trim().length).toBeGreaterThan(0);
    expect(s.codeLine).toBeGreaterThanOrEqual(1);
    expect(s.codeLine!).toBeLessThanOrEqual(run.pseudocode.length);
    expect(s.state).toBeDefined();
    for (const id of Object.keys(s.vertexMarks ?? {})) expect(vids.has(id)).toBe(true);
    for (const id of Object.keys(s.edgeMarks ?? {})) expect(eids.has(id)).toBe(true);
  }
}

function complete(labels: string[]): PEdge[] {
  const out: PEdge[] = [];
  for (let i = 0; i < labels.length; i++) {
    for (let j = i + 1; j < labels.length; j++) out.push([labels[i], labels[j]]);
  }
  return out;
}

const K5 = mk(['1', '2', '3', '4', '5'], complete(['1', '2', '3', '4', '5']));

const K33 = mk(
  ['1', '2', '3', '4', '5', '6'],
  [
    ['1', '4'],
    ['1', '5'],
    ['1', '6'],
    ['2', '4'],
    ['2', '5'],
    ['2', '6'],
    ['3', '4'],
    ['3', '5'],
    ['3', '6'],
  ],
);

const K4 = mk(['1', '2', '3', '4'], complete(['1', '2', '3', '4']));

const CUBE = mk(
  ['1', '2', '3', '4', '5', '6', '7', '8'],
  [
    ['1', '2'],
    ['2', '3'],
    ['3', '4'],
    ['4', '1'],
    ['5', '6'],
    ['6', '7'],
    ['7', '8'],
    ['8', '5'],
    ['1', '5'],
    ['2', '6'],
    ['3', '7'],
    ['4', '8'],
  ],
);

const WHEEL = mk(
  ['1', '2', '3', '4', '5', '6'],
  [
    ['1', '2'],
    ['1', '3'],
    ['1', '4'],
    ['1', '5'],
    ['1', '6'],
    ['2', '3'],
    ['3', '4'],
    ['4', '5'],
    ['5', '6'],
    ['6', '2'],
  ],
);

const GRID3 = mk(
  ['1', '2', '3', '4', '5', '6', '7', '8', '9'],
  [
    ['1', '2'],
    ['2', '3'],
    ['4', '5'],
    ['5', '6'],
    ['7', '8'],
    ['8', '9'],
    ['1', '4'],
    ['4', '7'],
    ['2', '5'],
    ['5', '8'],
    ['3', '6'],
    ['6', '9'],
  ],
);

const PETERSEN = mk(
  ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10'],
  [
    ['1', '2'],
    ['2', '3'],
    ['3', '4'],
    ['4', '5'],
    ['5', '1'],
    ['1', '6'],
    ['2', '7'],
    ['3', '8'],
    ['4', '9'],
    ['5', '10'],
    ['6', '8'],
    ['8', '10'],
    ['10', '7'],
    ['7', '9'],
    ['9', '6'],
  ],
);

const TREE = mk(
  ['1', '2', '3', '4', '5'],
  [
    ['1', '2'],
    ['1', '3'],
    ['2', '4'],
    ['3', '5'],
  ],
);

const TRIANGLE = mk(
  ['1', '2', '3'],
  [
    ['1', '2'],
    ['2', '3'],
    ['3', '1'],
  ],
);

const K5_SUBDIV = mk(
  ['1', '2', '3', '4', '5', '6'],
  [
    ['1', '6'],
    ['6', '2'],
    ['1', '3'],
    ['1', '4'],
    ['1', '5'],
    ['2', '3'],
    ['2', '4'],
    ['2', '5'],
    ['3', '4'],
    ['3', '5'],
    ['4', '5'],
  ],
);

const SQUARE_K4 = mkPos(
  [
    { label: '1', x: 0, y: 0 },
    { label: '2', x: 10, y: 0 },
    { label: '3', x: 10, y: 10 },
    { label: '4', x: 0, y: 10 },
  ],
  [
    ['1', '2'],
    ['1', '3'],
    ['1', '4'],
    ['2', '3'],
    ['2', '4'],
    ['3', '4'],
  ],
);

const INNER_K4 = mkPos(
  [
    { label: '1', x: 0, y: 0 },
    { label: '2', x: 10, y: 0 },
    { label: '3', x: 5, y: 10 },
    { label: '4', x: 5, y: 3 },
  ],
  [
    ['1', '2'],
    ['1', '3'],
    ['1', '4'],
    ['2', '3'],
    ['2', '4'],
    ['3', '4'],
  ],
);

const TRIANGLE_PENDANT = mkPos(
  [
    { label: '1', x: 0, y: 0 },
    { label: '2', x: 10, y: 0 },
    { label: '3', x: 5, y: 8 },
    { label: '4', x: -10, y: 0 },
  ],
  [
    ['1', '2'],
    ['2', '3'],
    ['3', '1'],
    ['1', '4'],
  ],
);

const SQUARE_DIAGONALS = mkPos(
  [
    { label: '1', x: 0, y: 0 },
    { label: '2', x: 10, y: 0 },
    { label: '3', x: 10, y: 10 },
    { label: '4', x: 0, y: 10 },
  ],
  [
    ['1', '2'],
    ['2', '3'],
    ['3', '4'],
    ['4', '1'],
    ['1', '3'],
    ['2', '4'],
  ],
);

function circlePositions(n: number, r: number): PosVertex[] {
  return Array.from({ length: n }, (_, i) => {
    const a = (2 * Math.PI * i) / n - Math.PI / 2;
    return { label: String(i + 1), x: r * Math.cos(a), y: r * Math.sin(a) };
  });
}

function subgraphOf(g: Graph, k: KuratowskiSubgraph): Graph {
  const labels = k.vertices.map((id) => g.vertices.find((v) => v.id === id)!.label);
  const set = new Set(k.vertices);
  const edges = k.edges
    .map((id) => edgeOf(g, id))
    .filter((e) => set.has(e.u) && set.has(e.v))
    .map((e) => ({
      u: g.vertices.find((v) => v.id === e.u)!.label,
      v: g.vertices.find((v) => v.id === e.v)!.label,
    }));
  return mk(labels, edges.map((e) => [e.u, e.v] as PEdge));
}

function withoutEdge(g: Graph, eid: EdgeId): Graph {
  const keep = g.edges.filter((e) => e.id !== eid);
  return specToGraph({
    directed: false,
    vertices: g.vertices.map((v) => ({ label: v.label })),
    edges: keep.map((e) => ({ u: g.vertices.find((v) => v.id === e.u)!.label, v: g.vertices.find((v) => v.id === e.v)!.label })),
  });
}

type Pair = [number, number];

function toSimplePairs(g: Graph): { n: number; edges: Pair[] } {
  const idx = new Map(g.vertices.map((v, i) => [v.id, i] as const));
  const seen = new Set<string>();
  const edges: Pair[] = [];
  for (const e of g.edges) {
    const a = idx.get(e.u)!;
    const b = idx.get(e.v)!;
    if (a === b) continue;
    const key = a < b ? `${a}-${b}` : `${b}-${a}`;
    if (seen.has(key)) continue;
    seen.add(key);
    edges.push(a < b ? [a, b] : [b, a]);
  }
  return { n: g.vertices.length, edges };
}

function suppressAll(n: number, edges: Pair[]): Pair[] {
  let cur = edges.map(([a, b]) => [a, b] as Pair);
  for (let guard = 0; guard < 400; guard++) {
    const deg = new Array<number>(n).fill(0);
    for (const [a, b] of cur) {
      deg[a]++;
      deg[b]++;
    }
    let target = -1;
    for (let v = 0; v < n; v++) {
      if (deg[v] === 2) {
        target = v;
        break;
      }
    }
    if (target < 0) return cur;
    const incident = cur.filter(([a, b]) => a === target || b === target);
    if (incident.length !== 2) return [];
    const o1 = incident[0][0] === target ? incident[0][1] : incident[0][0];
    const o2 = incident[1][0] === target ? incident[1][1] : incident[1][0];
    if (o1 === o2) return [];
    cur = cur.filter((e) => e !== incident[0] && e !== incident[1]);
    cur.push(o1 < o2 ? [o1, o2] : [o2, o1]);
  }
  return cur;
}

function isK5orK33(n: number, edges: Pair[]): boolean {
  const e = suppressAll(n, edges);
  const used = new Set<number>();
  for (const [a, b] of e) {
    used.add(a);
    used.add(b);
  }
  const verts = [...used].sort((x, y) => x - y);
  if (verts.length !== 5 && verts.length !== 6) return false;
  const wantDeg = verts.length === 5 ? 4 : 3;
  const wantEdges = verts.length === 5 ? 10 : 9;
  if (e.length !== wantEdges) return false;
  const deg = new Map<number, number>();
  for (const [a, b] of e) {
    deg.set(a, (deg.get(a) ?? 0) + 1);
    deg.set(b, (deg.get(b) ?? 0) + 1);
  }
  if (verts.some((v) => (deg.get(v) ?? 0) !== wantDeg)) return false;
  const adj = new Set(e.map(([a, b]) => `${a}-${b}`));
  if (verts.length === 5) {
    for (let i = 0; i < 5; i++) {
      for (let j = i + 1; j < 5; j++) {
        if (!adj.has(`${verts[i]}-${verts[j]}`)) return false;
      }
    }
    return true;
  }
  const side = new Map<number, number>([[verts[0], 0]]);
  const queue = [verts[0]];
  while (queue.length) {
    const u = queue.shift()!;
    for (const [a, b] of e) {
      const w = a === u ? b : b === u ? a : -1;
      if (w < 0) continue;
      if (!side.has(w)) {
        side.set(w, 1 - side.get(u)!);
        queue.push(w);
      } else if (side.get(w) === side.get(u)) {
        return false;
      }
    }
  }
  if (side.size !== 6) return false;
  const zeros = [...side.values()].filter((x) => x === 0).length;
  const ones = [...side.values()].filter((x) => x === 1).length;
  return zeros === 3 && ones === 3;
}

function bruteNonPlanar(n: number, edges: Pair[]): boolean {
  const m = edges.length;
  for (let mask = 0; mask < 1 << m; mask++) {
    const sub: Pair[] = [];
    for (let i = 0; i < m; i++) if (mask & (1 << i)) sub.push(edges[i]);
    if (sub.length < 9) continue;
    if (isK5orK33(n, sub)) return true;
  }
  return false;
}

describe('9.1 可平面性判定', () => {
  it('K5 不可平面（m = 10 > 3n − 6 = 9）', () => {
    expect(isPlanar(K5)).toBe(false);
    expect(K5.edges.length).toBe(10);
  });

  it('K3,3 不可平面（满足 m ≤ 3n − 6，但 LR 判定失败）', () => {
    expect(isPlanar(K33)).toBe(false);
    expect(K33.edges.length).toBe(9);
  });

  it('K4、立方体、轮图、网格、树都可平面', () => {
    expect(isPlanar(K4)).toBe(true);
    expect(isPlanar(CUBE)).toBe(true);
    expect(isPlanar(WHEEL)).toBe(true);
    expect(isPlanar(GRID3)).toBe(true);
    expect(isPlanar(TREE)).toBe(true);
    expect(isPlanar(TRIANGLE)).toBe(true);
  });

  it('K5 去掉一条边、K3,3 去掉一条边后都变成可平面', () => {
    expect(isPlanar(withoutEdge(K5, K5.edges[0].id))).toBe(true);
    expect(isPlanar(withoutEdge(K33, K33.edges[0].id))).toBe(true);
  });

  it('Petersen 图不可平面', () => {
    expect(isPlanar(PETERSEN)).toBe(false);
  });

  it('自环与平行边不影响可平面性', () => {
    const k5Messy = mk(
      ['1', '2', '3', '4', '5'],
      [...complete(['1', '2', '3', '4', '5']), ['1', '1'], ['1', '2'], ['3', '3']],
    );
    expect(isPlanar(k5Messy)).toBe(false);

    const k4Messy = mk(
      ['1', '2', '3', '4'],
      [...complete(['1', '2', '3', '4']), ['1', '1'], ['1', '2'], ['2', '3']],
    );
    expect(isPlanar(k4Messy)).toBe(true);
  });

  it('不连通图逐分支判定：两个三角形可平面', () => {
    const two = mk(
      ['1', '2', '3', '4', '5', '6'],
      [
        ['1', '2'],
        ['2', '3'],
        ['3', '1'],
        ['4', '5'],
        ['5', '6'],
        ['6', '4'],
      ],
    );
    expect(isPlanar(two)).toBe(true);
  });

  it('随机 20 组小图：与暴力枚举 K5 / K3,3 细分交叉验证', () => {
    const rnd = makeRng(311);
    let compared = 0;
    for (let t = 0; t < 500 && compared < 20; t++) {
      const n = 5 + Math.floor(rnd() * 2);
      const labels = Array.from({ length: n }, (_, i) => String(i + 1));
      const edges: PEdge[] = [];
      for (let i = 0; i < n; i++) {
        for (let j = i + 1; j < n; j++) {
          if (rnd() < 0.45 + rnd() * 0.45) edges.push([labels[i], labels[j]]);
        }
      }
      const g = mk(labels, edges);
      const simple = toSimplePairs(g);
      if (simple.edges.length > 12) continue;
      compared++;
      expect(isPlanar(g)).toBe(!bruteNonPlanar(simple.n, simple.edges));
    }
    expect(compared).toBe(20);
  });
});

describe('9.2 旋转系统与面', () => {
  it('由坐标按极角给出环绕顺序：正方形 K4 的四个顶点逐一核对', () => {
    const rot = rotationFromPositions(SQUARE_K4);
    expect(rot[idOf(SQUARE_K4, '1')]).toEqual(['e1', 'e2', 'e3']);
    expect(rot[idOf(SQUARE_K4, '2')]).toEqual(['e4', 'e5', 'e1']);
    expect(rot[idOf(SQUARE_K4, '3')]).toEqual(['e2', 'e4', 'e6']);
    expect(rot[idOf(SQUARE_K4, '4')]).toEqual(['e3', 'e5', 'e6']);
  });

  it('每个顶点的环绕顺序恰好是它的全部非自环边', () => {
    for (const g of [K4, CUBE, WHEEL, TREE]) {
      const rot = rotationFromPositions(g);
      for (const v of g.vertices) {
        const expected = g.edges
          .filter((e) => e.u !== e.v && (e.u === v.id || e.v === v.id))
          .map((e) => e.id)
          .sort();
        expect([...rot[v.id]].sort()).toEqual(expected);
      }
    }
  });

  it('K4 的平面嵌入：面数 f = 4，每条边在面遍历中恰好出现 2 次', () => {
    const rot = runPlanarEmbedding(K4).result.rotation!;
    const fr = facesFromRotation(K4, rot);
    expect(fr.faceCount).toBe(4);
    expect(fr.faces.length).toBe(4);
    for (const e of K4.edges) expect(fr.edgeOccurrences[e.id]).toBe(2);
    expect(fr.bridges).toEqual([]);
  });

  it('交叉画法给出的旋转系统不是平面嵌入：K4 凸位置只有 2 个面', () => {
    const fr = facesFromRotation(K4, rotationFromPositions(K4));
    expect(geometricCrossings(K4).count).toBeGreaterThan(0);
    expect(fr.faceCount).toBe(2);
    for (const e of K4.edges) expect(fr.edgeOccurrences[e.id]).toBe(2);
  });

  it('三角形的面数 f = 2（内面 + 外面）', () => {
    const fr = facesFromRotation(TRIANGLE, rotationFromPositions(TRIANGLE));
    expect(fr.faceCount).toBe(2);
    expect(fr.faces.map((f) => f.edges.length)).toEqual([3, 3]);
  });

  it('桥的两条半边落在同一个面里', () => {
    const fr = facesFromRotation(TRIANGLE_PENDANT, rotationFromPositions(TRIANGLE_PENDANT));
    expect(fr.faceCount).toBe(2);
    expect(fr.bridges).toEqual([TRIANGLE_PENDANT.edges[3].id]);
    for (const e of TRIANGLE_PENDANT.edges) expect(fr.edgeOccurrences[e.id]).toBe(2);
    const bridge = TRIANGLE_PENDANT.edges[3].id;
    const withBridge = fr.faces.filter((f) => f.edges.filter((x) => x === bridge).length === 2);
    expect(withBridge.length).toBe(1);
  });

  it('每个面都是闭合游走，且相邻半边首尾相接', () => {
    const g = CUBE;
    const fr = facesFromRotation(g, rotationFromPositions(g));
    for (const f of fr.faces) {
      expect(f.edges.length).toBe(f.vertices.length);
      for (let i = 0; i < f.edges.length; i++) {
        const e = edgeOf(g, f.edges[i]);
        const a = f.vertices[i];
        const b = f.vertices[(i + 1) % f.vertices.length];
        expect(e.u === a ? e.v : e.u).toBe(b);
      }
    }
  });

  it('旋转系统不合法时抛错', () => {
    const bad = rotationFromPositions(SQUARE_K4);
    bad[idOf(SQUARE_K4, '1')] = ['e1', 'e2'];
    expect(() => facesFromRotation(SQUARE_K4, bad)).toThrow(/不合法/);

    const dup = rotationFromPositions(SQUARE_K4);
    dup[idOf(SQUARE_K4, '1')] = ['e1', 'e1', 'e3'];
    expect(() => facesFromRotation(SQUARE_K4, dup)).toThrow(/不合法/);
  });

  it('自环不参与旋转系统', () => {
    const g = mk(
      ['1', '2'],
      [
        ['1', '2'],
        ['1', '1'],
      ],
    );
    expect(rotationFromPositions(g)[idOf(g, '1')]).toEqual([g.edges[0].id]);
  });
});

describe('9.3 欧拉公式', () => {
  it('连通平面图：n − m + f = 2', () => {
    for (const g of [K4, CUBE, WHEEL, GRID3, TREE, TRIANGLE]) {
      const emb = runPlanarEmbedding(g);
      expect(emb.result.planar).toBe(true);
      const ec = eulerCheck(g, facesFromRotation(g, emb.result.rotation!));
      expect(ec.n).toBe(g.vertices.length);
      expect(ec.m).toBe(g.edges.length);
      expect(ec.n - ec.m + ec.f).toBe(2);
      expect(ec.components).toBe(1);
      expect(ec.holds).toBe(true);
    }
  });

  it('K4：n = 4、m = 6、f = 4', () => {
    const emb = runPlanarEmbedding(K4);
    const ec = eulerCheck(K4, facesFromRotation(K4, emb.result.rotation!));
    expect(ec).toMatchObject({ n: 4, m: 6, f: 4, components: 1, holds: true });
    expect(ec.formula).toContain('4 − 6 + 4 = 2');
  });

  it('立方体：n = 8、m = 12、f = 6', () => {
    const emb = runPlanarEmbedding(CUBE);
    const ec = eulerCheck(CUBE, facesFromRotation(CUBE, emb.result.rotation!));
    expect(ec).toMatchObject({ n: 8, m: 12, f: 6, components: 1, holds: true });
  });

  it('非连通平面图：n − m + f = 2c', () => {
    const two = mk(
      ['1', '2', '3', '4', '5', '6'],
      [
        ['1', '2'],
        ['2', '3'],
        ['3', '1'],
        ['4', '5'],
        ['5', '6'],
        ['6', '4'],
      ],
    );
    const emb = runPlanarEmbedding(two);
    const ec = eulerCheck(two, facesFromRotation(two, emb.result.rotation!));
    expect(ec.n).toBe(6);
    expect(ec.m).toBe(6);
    expect(ec.f).toBe(4);
    expect(ec.components).toBe(2);
    expect(ec.n - ec.m + ec.f).toBe(4);
    expect(ec.holds).toBe(true);
  });

  it('孤立点与自环不计入欧拉公式', () => {
    const g = mk(
      ['1', '2', '3'],
      [
        ['1', '2'],
        ['1', '1'],
      ],
    );
    const emb = runPlanarEmbedding(g);
    const ec = eulerCheck(g, facesFromRotation(g, emb.result.rotation!));
    expect(ec.n).toBe(2);
    expect(ec.m).toBe(1);
    expect(ec.f).toBe(1);
    expect(ec.holds).toBe(true);
  });

  it('对偶图：顶点数 = 面数，边数 = 非自环边数', () => {
    for (const g of [K4, CUBE, WHEEL, TRIANGLE]) {
      const emb = runPlanarEmbedding(g);
      const rot = emb.result.rotation!;
      const fr = facesFromRotation(g, rot);
      const dual = dualGraph(g, rot);
      expect(dual.graph.vertices.length).toBe(fr.faceCount);
      expect(dual.graph.edges.length).toBe(g.edges.filter((e) => e.u !== e.v).length);
      expect(dual.faceOfVertex.size).toBe(fr.faceCount);
      expect(dual.facesOfEdge.size).toBe(g.edges.filter((e) => e.u !== e.v).length);
    }
  });

  it('对偶边 ID 与原边一一对应，两端面号来自 facesOfEdge', () => {
    const emb = runPlanarEmbedding(CUBE);
    const rot = emb.result.rotation!;
    const dual = dualGraph(CUBE, rot);
    const ids = dual.graph.edges.map((e) => e.id).sort();
    expect(ids).toEqual(CUBE.edges.map((e) => e.id).sort());
    for (const e of dual.graph.edges) {
      const [a, b] = dual.facesOfEdge.get(e.id)!;
      expect(e.u).toBe(`f${a}`);
      expect(e.v).toBe(`f${b}`);
    }
  });

  it('桥在对偶图里是一条自环，其余边连接两个不同的面', () => {
    const g = TRIANGLE_PENDANT;
    const rot = rotationFromPositions(g);
    const dual = dualGraph(g, rot);
    expect(dual.graph.vertices.length).toBe(2);
    expect(dual.graph.edges.length).toBe(4);
    const loops = dual.graph.edges.filter((e) => e.u === e.v);
    expect(loops.length).toBe(1);
    expect(loops[0].id).toBe(g.edges[3].id);
    expect(dual.facesOfEdge.get(g.edges[3].id)![0]).toBe(dual.facesOfEdge.get(g.edges[3].id)![1]);
    for (const e of g.edges.slice(0, 3)) {
      const [a, b] = dual.facesOfEdge.get(e.id)!;
      expect(a).not.toBe(b);
    }
  });
});

describe('9.4 几何交叉数', () => {
  it('正方形加两条对角线：恰好 1 处交叉', () => {
    const r = geometricCrossings(SQUARE_DIAGONALS);
    expect(r.count).toBe(1);
    expect(r.pairs.length).toBe(1);
    expect([...r.pairs[0]].sort()).toEqual([SQUARE_DIAGONALS.edges[4].id, SQUARE_DIAGONALS.edges[5].id].sort());
  });

  it('凸位置的 K5：恰有 C(5,4) = 5 处交叉', () => {
    const g = mkPos(circlePositions(5, 100), complete(['1', '2', '3', '4', '5']));
    expect(geometricCrossings(g).count).toBe(5);
  });

  it('凸位置的 K3,3：存在交叉（> 0）', () => {
    const g = mkPos(
      circlePositions(6, 100),
      [
        ['1', '4'],
        ['1', '5'],
        ['1', '6'],
        ['2', '4'],
        ['2', '5'],
        ['2', '6'],
        ['3', '4'],
        ['3', '5'],
        ['3', '6'],
      ],
    );
    expect(geometricCrossings(g).count).toBeGreaterThan(0);
  });

  it('直线平面画法没有交叉：K4 的一个顶点放在三角形内部', () => {
    expect(geometricCrossings(INNER_K4).count).toBe(0);
    expect(isPlanar(INNER_K4)).toBe(true);
  });

  it('共享端点的边不算相交：三角形与扇形都没有交叉', () => {
    expect(geometricCrossings(TRIANGLE).count).toBe(0);
    expect(geometricCrossings(TRIANGLE_PENDANT).count).toBe(0);
  });

  it('画法有交叉不代表不可平面：正方形 K4 画错成对角线相交，但仍然可平面', () => {
    expect(geometricCrossings(SQUARE_K4).count).toBeGreaterThan(0);
    expect(isPlanar(SQUARE_K4)).toBe(true);
  });
});

describe('9.5 平面性测试（步骤与 Kuratowski 证据）', () => {
  it('K5：不可平面，证据是 K5 本身（5 个顶点、10 条边、0 个细分点）', () => {
    const run = runPlanarityTest(K5);
    expect(run.result.planar).toBe(false);
    const k = run.result.kuratowski!;
    expect(k.type).toBe('K5');
    expect(k.vertices.length).toBe(5);
    expect(k.edges.length).toBe(10);
    expect(k.subdivisionVertices).toBe(0);
    expect(run.steps[run.steps.length - 1].kind).toBe('done');
    checkRun(run, K5);
  });

  it('K3,3：不可平面，证据是 K3,3 本身（6 个顶点、9 条边、0 个细分点）', () => {
    const run = runPlanarityTest(K33);
    expect(run.result.planar).toBe(false);
    const k = run.result.kuratowski!;
    expect(k.type).toBe('K3,3');
    expect(k.vertices.length).toBe(6);
    expect(k.edges.length).toBe(9);
    expect(k.subdivisionVertices).toBe(0);
    checkRun(run, K33);
  });

  it('K5 的一条边被细分后仍是 K5 的细分（6 个顶点、11 条边、1 个细分点）', () => {
    const run = runPlanarityTest(K5_SUBDIV);
    expect(run.result.planar).toBe(false);
    const k = run.result.kuratowski!;
    expect(k.type).toBe('K5');
    expect(k.vertices.length).toBe(6);
    expect(k.edges.length).toBe(11);
    expect(k.subdivisionVertices).toBe(1);
    checkRun(run, K5_SUBDIV);
  });

  it('Kuratowski 证据本身不可平面，且删掉其中任意一条边就变可平面', () => {
    for (const g of [K5, K33, K5_SUBDIV]) {
      const run = runPlanarityTest(g);
      const k = run.result.kuratowski!;
      const sub = subgraphOf(g, k);
      expect(isPlanar(sub)).toBe(false);
      for (const e of sub.edges) {
        expect(isPlanar(withoutEdge(sub, e.id))).toBe(true);
      }
    }
  });

  it('可平面图：结论为可平面，且 reason 给出面数与欧拉公式', () => {
    const run = runPlanarityTest(CUBE);
    expect(run.result.planar).toBe(true);
    expect(run.result.kuratowski).toBeUndefined();
    expect(run.result.reason).toContain('6');
    expect(run.steps[run.steps.length - 1].kind).toBe('done');
    checkRun(run, CUBE);
  });

  it('每个步骤都有 title / why，codeLine 落在伪代码行数内', () => {
    for (const g of [K5, K33, K4, CUBE, TREE]) {
      const run = runPlanarityTest(g);
      expect(run.steps.length).toBeGreaterThan(0);
      expect(run.pseudocode.length).toBe(9);
      for (const s of run.steps) {
        expect(s.title.length).toBeGreaterThan(0);
        expect(s.why.length).toBeGreaterThan(0);
        expect(s.codeLine!).toBeGreaterThanOrEqual(1);
        expect(s.codeLine!).toBeLessThanOrEqual(9);
      }
    }
  });
});

describe('9.6 平面嵌入', () => {
  it('可平面图得到旋转系统，面数与欧拉公式自洽', () => {
    for (const g of [K4, CUBE, WHEEL, GRID3, TREE]) {
      const run = runPlanarEmbedding(g);
      expect(run.result.planar).toBe(true);
      expect(run.result.rotation).not.toBeNull();
      expect(run.result.faceCount).toBe(run.result.faces.length);
      expect(run.result.euler!.holds).toBe(true);
      expect(run.result.euler!.f).toBe(run.result.faceCount);
      checkRun(run, g);
    }
  });

  it('嵌入给出的面与 facesFromRotation 逐项一致', () => {
    const run = runPlanarEmbedding(CUBE);
    const fr = facesFromRotation(CUBE, run.result.rotation!);
    expect(fr.faceCount).toBe(run.result.faceCount);
    expect(fr.faces).toEqual(run.result.faces);
    expect(fr.outerFaceIndex).toBe(run.result.outerFaceIndex);
    expect(fr.bridges.length).toBe(0);
  });

  it('不可平面图没有平面嵌入', () => {
    for (const g of [K5, K33]) {
      const run = runPlanarEmbedding(g);
      expect(run.result.planar).toBe(false);
      expect(run.result.rotation).toBeNull();
      expect(run.result.faces).toEqual([]);
      expect(run.result.faceCount).toBe(0);
      expect(run.result.euler).toBeNull();
      expect(run.result.outerFaceIndex).toBe(-1);
      checkRun(run, g);
    }
  });

  it('嵌入步骤覆盖初始化、半边插入与欧拉验证', () => {
    const run = runPlanarEmbedding(WHEEL);
    const kinds = new Set(run.steps.map((s) => s.kind));
    expect(kinds.has('init')).toBe(true);
    expect(kinds.has('embed')).toBe(true);
    expect(kinds.has('faces')).toBe(true);
    expect(kinds.has('done')).toBe(true);
    expect(run.steps[run.steps.length - 1].kind).toBe('done');
  });
});

describe('9.7 面染色', () => {
  it('K4 的对偶图是 K4，需要 4 种颜色', () => {
    const rot = runPlanarEmbedding(K4).result.rotation!;
    const run = runFaceColoring(K4, rot);
    expect(run.result.numColors).toBe(4);
    expect(run.result.colors.length).toBe(4);
    expect(Math.max(...run.result.colors)).toBe(4);
    expect(Math.min(...run.result.colors)).toBe(1);
    checkRun(run, K4);
  });

  it('三角形的两个面互相相邻，需要 2 种颜色', () => {
    const rot = runPlanarEmbedding(TRIANGLE).result.rotation!;
    const run = runFaceColoring(TRIANGLE, rot);
    expect(run.result.numColors).toBe(2);
    expect(run.result.colors.length).toBe(2);
    expect(run.result.colors[0]).not.toBe(run.result.colors[1]);
  });

  it('立方体的对偶图是八面体，需要 3 种颜色', () => {
    const rot = runPlanarEmbedding(CUBE).result.rotation!;
    const run = runFaceColoring(CUBE, rot);
    expect(run.result.numColors).toBe(3);
    expect(run.result.colors.length).toBe(6);
    checkRun(run, CUBE);
  });

  it('相邻面颜色一定不同（用 facesOfEdge 独立核对）', () => {
    for (const g of [K4, CUBE, WHEEL, GRID3]) {
      const rot = runPlanarEmbedding(g).result.rotation!;
      const run = runFaceColoring(g, rot);
      expect(run.result.numColors).toBeGreaterThanOrEqual(1);
      const dual = dualGraph(g, rot);
      for (const [a, b] of dual.facesOfEdge.values()) {
        expect(run.result.colors[a]).not.toBe(run.result.colors[b]);
      }
      expect(Math.max(...run.result.colors)).toBe(run.result.numColors);
    }
  });

  it('四色定理：任何可平面图的面色数不超过 4', () => {
    for (const g of [K4, CUBE, WHEEL, GRID3, TREE, TRIANGLE]) {
      const rot = runPlanarEmbedding(g).result.rotation!;
      const run = runFaceColoring(g, rot);
      expect(run.result.numColors).toBeLessThanOrEqual(4);
    }
  });

  it('有桥时不存在合法面染色', () => {
    const rot = rotationFromPositions(TRIANGLE_PENDANT);
    const run = runFaceColoring(TRIANGLE_PENDANT, rot);
    expect(run.result.numColors).toBe(-1);
    expect(run.result.colors).toEqual([]);
    expect(run.result.note).toContain('自环');
    expect(run.steps[run.steps.length - 1].kind).toBe('infeasible');
    checkRun(run, TRIANGLE_PENDANT);
  });

  it('面数超过 20 时直接报错', () => {
    const labels = Array.from({ length: 22 }, (_, i) => String(i + 1));
    const edges: PEdge[] = [];
    for (let i = 2; i <= 22; i++) edges.push(['1', String(i)]);
    for (let i = 2; i < 22; i++) edges.push([String(i), String(i + 1)]);
    const fan = mk(labels, edges);
    const emb = runPlanarEmbedding(fan);
    expect(emb.result.planar).toBe(true);
    expect(emb.result.faceCount).toBe(21);
    expect(emb.result.faceCount).toBeGreaterThan(FACE_COLORING_LIMIT);
    expect(() => runFaceColoring(fan, emb.result.rotation!)).toThrow(/20/);
  });
});
