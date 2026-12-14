import { describe, expect, it } from 'vitest';
import type { EdgeId, Graph, VertexId } from '../src/core/graph';
import {
  diracCondition,
  oreCondition,
  runBipartite,
  runCycleCheck,
  runEuler,
  runHamiltonian,
  runTreeCheck,
  validateWalk,
} from '../src/core/algorithms/cycles';

// ---------- 测试工具（全部独立实现，不复用被测模块的逻辑） ----------

function makeRng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** 直接构造图：顶点 v1..vn（标签 1..n），保证孤立点也存在。 */
function makeGraph(n: number, edges: [number, number][], directed = false): Graph {
  return {
    directed,
    vertices: Array.from({ length: n }, (_, i) => ({ id: `v${i + 1}`, label: String(i + 1), x: 0, y: 0 })),
    edges: edges.map(([a, b], i) => ({ id: `e${i + 1}`, u: `v${a}`, v: `v${b}`, w: 1 })),
  };
}

function randomGraph(rnd: () => number, n: number, p: number): Graph {
  const edges: [number, number][] = [];
  for (let i = 1; i <= n; i++) {
    for (let j = i + 1; j <= n; j++) {
      if (rnd() < p) edges.push([i, j]);
    }
  }
  return makeGraph(n, edges);
}

const edgeOf = (g: Graph, id: EdgeId) => g.edges.find((e) => e.id === id)!;

/** 并查集：独立统计连通分支数（无向图）。 */
function countComponents(g: Graph): number {
  const parent = new Map<VertexId, VertexId>();
  for (const v of g.vertices) parent.set(v.id, v.id);
  const find = (x: VertexId): VertexId => {
    let r = x;
    while (parent.get(r) !== r) r = parent.get(r)!;
    return r;
  };
  for (const e of g.edges) {
    const a = find(e.u);
    const b = find(e.v);
    if (a !== b) parent.set(a, b);
  }
  const roots = new Set<VertexId>();
  for (const v of g.vertices) roots.add(find(v.id));
  return roots.size;
}

/** 独立校验一条走法：相邻顶点确实相邻。返回 null 表示合法。 */
function checkWalk(g: Graph, vs: VertexId[], es: EdgeId[]): string | null {
  if (vs.length !== es.length + 1) return `长度不符：${vs.length} 个顶点 / ${es.length} 条边`;
  for (let i = 0; i < es.length; i++) {
    const e = edgeOf(g, es[i]);
    if (!e) return `第 ${i + 1} 步的边不存在`;
    const a = vs[i];
    const b = vs[i + 1];
    const ok = g.directed ? e.u === a && e.v === b : (e.u === a && e.v === b) || (e.u === b && e.v === a);
    if (!ok) return `第 ${i + 1} 步：边 ${e.id} 不连接 ${a} 与 ${b}`;
  }
  return null;
}

/** 只凭边序列独立还原顶点走法。 */
function walkFromEdges(g: Graph, es: EdgeId[]): VertexId[] | null {
  if (es.length === 0) return [];
  const e0 = edgeOf(g, es[0]);
  for (const [start, second] of [
    [e0.u, e0.v],
    [e0.v, e0.u],
  ] as [VertexId, VertexId][]) {
    const vs: VertexId[] = [start, second];
    let ok = true;
    for (let i = 1; i < es.length; i++) {
      const e = edgeOf(g, es[i]);
      const cur = vs[vs.length - 1];
      if (e.u === cur) vs.push(e.v);
      else if (e.v === cur) vs.push(e.u);
      else {
        ok = false;
        break;
      }
    }
    if (ok) return vs;
  }
  return null;
}

/** 独立校验圈：顶点互异、边互异、边依次连接相邻顶点（含首尾相接）。 */
function checkCycle(g: Graph, vertices: VertexId[], edges: EdgeId[]): string | null {
  if (vertices.length !== edges.length) return '顶点数与边数不等';
  if (new Set(vertices).size !== vertices.length) return '顶点重复';
  if (new Set(edges).size !== edges.length) return '边重复';
  const k = vertices.length;
  for (let i = 0; i < k; i++) {
    const e = edgeOf(g, edges[i]);
    if (!e) return `边 ${edges[i]} 不存在`;
    const a = vertices[i];
    const b = vertices[(i + 1) % k];
    const ok = g.directed ? e.u === a && e.v === b : (e.u === a && e.v === b) || (e.u === b && e.v === a);
    if (!ok) return `第 ${i + 1} 条边 ${e.id} 不连接 ${a} 与 ${b}`;
  }
  return null;
}

/** 暴力枚举全部 2^n 染色，判断是否存在合法二染色。 */
function bruteBipartite(g: Graph): boolean {
  const n = g.vertices.length;
  const idx = new Map(g.vertices.map((v, i) => [v.id, i] as const));
  for (let mask = 0; mask < 1 << n; mask++) {
    let ok = true;
    for (const e of g.edges) {
      const cu = (mask >> idx.get(e.u)!) & 1;
      const cv = (mask >> idx.get(e.v)!) & 1;
      if (cu === cv) {
        ok = false;
        break;
      }
    }
    if (ok) return true;
  }
  return false;
}

/** 暴力全排列判断哈密尔顿圈 / 路是否存在（边不能重复使用）。 */
function bruteHamiltonian(g: Graph, cycle: boolean): boolean {
  const n = g.vertices.length;
  if (n === 0) return false;
  const idx = new Map(g.vertices.map((v, i) => [v.id, i] as const));
  const adj: { to: number; edge: EdgeId }[][] = Array.from({ length: n }, () => []);
  for (const e of g.edges) {
    if (g.directed) {
      adj[idx.get(e.u)!].push({ to: idx.get(e.v)!, edge: e.id });
    } else {
      adj[idx.get(e.u)!].push({ to: idx.get(e.v)!, edge: e.id });
      adj[idx.get(e.v)!].push({ to: idx.get(e.u)!, edge: e.id });
    }
  }
  const usedV = new Array<boolean>(n).fill(false);
  const usedE = new Set<EdgeId>();
  const path: number[] = [];
  const go = (): boolean => {
    if (path.length === n) {
      if (!cycle) return true;
      // 回到起点需要一条尚未使用的边（严格定义：n = 2 要两条平行边）
      return adj[path[n - 1]].some((x) => x.to === path[0] && !usedE.has(x.edge));
    }
    if (path.length === 0) {
      for (let v = 0; v < n; v++) {
        usedV[v] = true;
        path.push(v);
        if (go()) return true;
        path.pop();
        usedV[v] = false;
      }
      return false;
    }
    for (const x of adj[path[path.length - 1]]) {
      if (usedV[x.to] || usedE.has(x.edge)) continue;
      usedV[x.to] = true;
      usedE.add(x.edge);
      path.push(x.to);
      if (go()) return true;
      path.pop();
      usedV[x.to] = false;
      usedE.delete(x.edge);
    }
    return false;
  };
  return go();
}

/** 校验步骤结构：可重放、字段齐全、标记只引用真实 ID。 */
function expectWellFormed(run: { steps: unknown[]; pseudocode: string[]; preconditions: string[] }, g: Graph): void {
  expect(run.pseudocode.length).toBeGreaterThan(0);
  expect(run.preconditions.length).toBeGreaterThan(0);
  const steps = run.steps as {
    title: string;
    why: string;
    codeLine?: number;
    state?: unknown;
    vertexMarks?: Record<string, unknown>;
    edgeMarks?: Record<string, unknown>;
  }[];
  expect(steps.length).toBeGreaterThan(0);
  const vids = new Set(g.vertices.map((v) => v.id));
  const eids = new Set(g.edges.map((e) => e.id));
  for (const s of steps) {
    expect(s.title.length).toBeGreaterThan(0);
    expect(s.why.length).toBeGreaterThan(0);
    expect(s.codeLine).toBeGreaterThanOrEqual(1);
    expect(s.codeLine).toBeLessThanOrEqual(run.pseudocode.length);
    expect(s.state).toBeDefined();
    for (const id of Object.keys(s.vertexMarks ?? {})) expect(vids.has(id)).toBe(true);
    for (const id of Object.keys(s.edgeMarks ?? {})) expect(eids.has(id)).toBe(true);
  }
}

// ---------------------------------------------------------------------------

describe('3.1 找圈', () => {
  it('三角形：给出一个真正的圈', () => {
    const g = makeGraph(3, [
      [1, 2],
      [2, 3],
      [3, 1],
    ]);
    const run = runCycleCheck(g);
    expect(run.result.hasCycle).toBe(true);
    expect(checkCycle(g, run.result.cycle!.vertices, run.result.cycle!.edges)).toBeNull();
    expect(run.result.cycle!.edges.length).toBe(3);
    expectWellFormed(run, g);
  });

  it('路径：无圈并明确说明', () => {
    const g = makeGraph(4, [
      [1, 2],
      [2, 3],
      [3, 4],
    ]);
    const run = runCycleCheck(g);
    expect(run.result.hasCycle).toBe(false);
    expect(run.result.cycle).toBeNull();
    expect(run.result.reason).toContain('无圈');
    expectWellFormed(run, g);
  });

  it('自环是长度为 1 的圈；平行边是长度为 2 的圈', () => {
    const g1 = makeGraph(2, [[1, 1]]);
    const r1 = runCycleCheck(g1);
    expect(r1.result.hasCycle).toBe(true);
    expect(checkCycle(g1, r1.result.cycle!.vertices, r1.result.cycle!.edges)).toBeNull();
    expect(r1.result.cycle!.edges.length).toBe(1);

    const g2 = makeGraph(2, [
      [1, 2],
      [1, 2],
    ]);
    const r2 = runCycleCheck(g2);
    expect(r2.result.hasCycle).toBe(true);
    expect(checkCycle(g2, r2.result.cycle!.vertices, r2.result.cycle!.edges)).toBeNull();
    expect(r2.result.cycle!.edges.length).toBe(2);
  });

  it('有向图：只认方向一致的弧', () => {
    const g = makeGraph(
      3,
      [
        [1, 2],
        [2, 3],
        [3, 1],
      ],
      true,
    );
    const run = runCycleCheck(g);
    expect(run.result.hasCycle).toBe(true);
    expect(checkCycle(g, run.result.cycle!.vertices, run.result.cycle!.edges)).toBeNull();

    const dag = makeGraph(
      3,
      [
        [1, 2],
        [1, 3],
        [2, 3],
      ],
      true,
    );
    expect(runCycleCheck(dag).result.hasCycle).toBe(false);
  });

  it('与圈数公式交叉验证（m − n + c ≥ 1 ⟺ 有圈），随机 40 组', () => {
    const rnd = makeRng(20240311);
    for (let t = 0; t < 40; t++) {
      const n = 2 + Math.floor(rnd() * 6);
      const g = randomGraph(rnd, n, 0.3 + rnd() * 0.4);
      const expected = g.edges.length - g.vertices.length + countComponents(g) >= 1;
      const run = runCycleCheck(g);
      expect(run.result.hasCycle).toBe(expected);
      if (run.result.cycle) {
        expect(checkCycle(g, run.result.cycle.vertices, run.result.cycle.edges)).toBeNull();
      }
    }
  });
});

describe('3.2 树的判定', () => {
  it('路径是树，并给出生成树', () => {
    const g = makeGraph(4, [
      [1, 2],
      [2, 3],
      [3, 4],
    ]);
    const run = runTreeCheck(g);
    expect(run.result.isTree).toBe(true);
    expect(run.result.spanningTree!.length).toBe(3);
    expectWellFormed(run, g);
  });

  it('三角形不是树：边数 m = n', () => {
    const g = makeGraph(3, [
      [1, 2],
      [2, 3],
      [3, 1],
    ]);
    const run = runTreeCheck(g);
    expect(run.result.isTree).toBe(false);
    expect(run.result.reason).toContain('m = 3');
    expect(run.result.spanningTree!.length).toBe(2);
  });

  it('不连通：说明分支数且不给生成树', () => {
    const g = makeGraph(4, [
      [1, 2],
      [3, 4],
    ]);
    const run = runTreeCheck(g);
    expect(run.result.isTree).toBe(false);
    expect(run.result.componentCount).toBe(2);
    expect(run.result.spanningTree).toBeNull();
    expect(run.result.reason).toContain('不连通');
  });

  it('单点无边是树；空图不是树', () => {
    expect(runTreeCheck(makeGraph(1, [])).result.isTree).toBe(true);
    expect(runTreeCheck(makeGraph(0, [])).result.isTree).toBe(false);
  });

  it('随机 40 组：与独立判定（连通且 m = n − 1）交叉验证', () => {
    const rnd = makeRng(977);
    for (let t = 0; t < 40; t++) {
      const n = 1 + Math.floor(rnd() * 7);
      const g = randomGraph(rnd, n, 0.2 + rnd() * 0.5);
      const expected = n > 0 && countComponents(g) === 1 && g.edges.length === n - 1;
      const run = runTreeCheck(g);
      expect(run.result.isTree).toBe(expected);
      if (run.result.spanningTree) {
        expect(run.result.spanningTree.length).toBe(n - 1);
        const sub: Graph = { ...g, edges: run.result.spanningTree.map((id) => edgeOf(g, id)) };
        expect(countComponents(sub)).toBe(1);
      }
    }
  });
});

describe('3.3 二分图', () => {
  it('圈 C4 是二分图；三角形不是，且给出奇圈', () => {
    const c4 = makeGraph(4, [
      [1, 2],
      [2, 3],
      [3, 4],
      [4, 1],
    ]);
    const r1 = runBipartite(c4);
    expect(r1.result.bipartite).toBe(true);
    expect(r1.result.oddCycle).toBeUndefined();
    expectWellFormed(r1, c4);

    const c3 = makeGraph(3, [
      [1, 2],
      [2, 3],
      [3, 1],
    ]);
    const r2 = runBipartite(c3);
    expect(r2.result.bipartite).toBe(false);
    const odd = r2.result.oddCycle!;
    expect(odd.edges.length % 2).toBe(1);
    expect(checkCycle(c3, odd.vertices, odd.edges)).toBeNull();
  });

  it('自环就是长度为 1 的奇圈', () => {
    const g = makeGraph(2, [[1, 1]]);
    const run = runBipartite(g);
    expect(run.result.bipartite).toBe(false);
    expect(run.result.oddCycle!.edges.length).toBe(1);
    expect(checkCycle(g, run.result.oddCycle!.vertices, run.result.oddCycle!.edges)).toBeNull();
  });

  it('非连通：每个分支各自染色，colors 覆盖所有顶点', () => {
    const g = makeGraph(5, [
      [1, 2],
      [3, 4],
      [4, 5],
      [5, 3],
    ]);
    const run = runBipartite(g);
    expect(run.result.bipartite).toBe(false);
    expect(Object.keys(run.result.colors).length).toBe(5);
    expect(run.result.oddCycle!.edges.length).toBe(3);
  });

  it('随机 40 组：与暴力枚举全部 2 着色交叉验证', () => {
    const rnd = makeRng(1234567);
    for (let t = 0; t < 40; t++) {
      const n = 2 + Math.floor(rnd() * 8); // n ≤ 9，2^n ≤ 512
      const g = randomGraph(rnd, n, 0.15 + rnd() * 0.5);
      const run = runBipartite(g);
      expect(run.result.bipartite).toBe(bruteBipartite(g));
      expect(Object.keys(run.result.colors).length).toBe(n);
      if (!run.result.bipartite) {
        const odd = run.result.oddCycle!;
        expect(odd.edges.length % 2).toBe(1);
        expect(checkCycle(g, odd.vertices, odd.edges)).toBeNull();
        // 反例必须真的破坏二染色：闭合的那条边两端同色，树路径上的边两端异色
        const colorOf = run.result.colors;
        odd.edges.forEach((eid, i) => {
          const edge = edgeOf(g, eid);
          if (i === odd.edges.length - 1) expect(colorOf[edge.u]).toBe(colorOf[edge.v]);
          else expect(colorOf[edge.u]).not.toBe(colorOf[edge.v]);
        });
      }
      expectWellFormed(run, g);
    }
  });

  it('n = 10 的 30 组：暴力 2 着色交叉验证', () => {
    const rnd = makeRng(88);
    for (let t = 0; t < 30; t++) {
      const g = randomGraph(rnd, 10, 0.1 + rnd() * 0.3);
      expect(runBipartite(g).result.bipartite).toBe(bruteBipartite(g));
    }
  });
});

describe('3.4 欧拉回路 / 欧拉迹', () => {
  it('三角形：欧拉回路，每条边恰好一次', () => {
    const g = makeGraph(3, [
      [1, 2],
      [2, 3],
      [3, 1],
    ]);
    const run = runEuler(g);
    expect(run.result.type).toBe('circuit');
    expect(new Set(run.result.sequence).size).toBe(g.edges.length);
    expect(run.result.sequence.length).toBe(g.edges.length);
    expect(checkWalk(g, run.result.vertexSequence, run.result.sequence)).toBeNull();
    expect(run.result.vertexSequence[0]).toBe(run.result.vertexSequence[run.result.vertexSequence.length - 1]);
    expectWellFormed(run, g);
  });

  it('两个奇度顶点：欧拉迹，端点恰是这两个顶点', () => {
    const g = makeGraph(4, [
      [1, 2],
      [2, 3],
      [3, 4],
    ]);
    const run = runEuler(g);
    expect(run.result.type).toBe('trail');
    const vs = run.result.vertexSequence;
    expect(new Set([vs[0], vs[vs.length - 1]])).toEqual(new Set(['v1', 'v4']));
    expect(checkWalk(g, vs, run.result.sequence)).toBeNull();
    expect(new Set(run.result.sequence).size).toBe(g.edges.length);
  });

  it('四个奇度顶点：无欧拉通路并指出奇度顶点', () => {
    const g = makeGraph(4, [
      [1, 2],
      [1, 3],
      [1, 4],
    ]);
    const run = runEuler(g);
    expect(run.result.type).toBe('none');
    expect(run.result.oddVertices.length).toBe(4);
    expect(run.result.reason).toContain('奇度顶点');
  });

  it('不连通：无欧拉通路', () => {
    const g = makeGraph(4, [
      [1, 2],
      [3, 4],
    ]);
    const run = runEuler(g);
    expect(run.result.type).toBe('none');
    expect(run.result.reason).toContain('不连通');
  });

  it('含自环与重边：自环计 2 度，仍可一笔画', () => {
    const g = makeGraph(2, [
      [1, 2],
      [1, 2],
      [1, 1],
    ]);
    const run = runEuler(g);
    expect(run.result.type).toBe('circuit');
    expect(new Set(run.result.sequence).size).toBe(3);
    expect(checkWalk(g, run.result.vertexSequence, run.result.sequence)).toBeNull();
  });

  it('有向图：明确说明不处理', () => {
    const g = makeGraph(2, [[1, 2]], true);
    const run = runEuler(g);
    expect(run.result.type).toBe('none');
    expect(run.result.reason).toContain('有向图');
  });

  it('随机 40 组：与度数条件交叉验证，并独立还原走法', () => {
    const rnd = makeRng(424242);
    for (let t = 0; t < 40; t++) {
      const n = 2 + Math.floor(rnd() * 6);
      const g = randomGraph(rnd, n, 0.3 + rnd() * 0.4);
      if (g.edges.length === 0) continue;
      const deg = new Map<VertexId, number>();
      for (const v of g.vertices) deg.set(v.id, 0);
      for (const e of g.edges) {
        deg.set(e.u, deg.get(e.u)! + 1);
        if (e.v !== e.u) deg.set(e.v, deg.get(e.v)! + 1);
      }
      const odd = g.vertices.filter((v) => deg.get(v.id)! % 2 === 1).map((v) => v.id);
      const nonIsolated = g.vertices.filter((v) => deg.get(v.id)! > 0).map((v) => v.id);
      const sub: Graph = { ...g, vertices: g.vertices.filter((v) => nonIsolated.includes(v.id)) };
      const connected = countComponents(sub) === 1;
      const expected = !connected ? 'none' : odd.length === 0 ? 'circuit' : odd.length === 2 ? 'trail' : 'none';

      const run = runEuler(g);
      expect(run.result.type).toBe(expected);
      if (run.result.type !== 'none') {
        expect(new Set(run.result.sequence).size).toBe(g.edges.length);
        expect(run.result.sequence.length).toBe(g.edges.length);
        expect(checkWalk(g, run.result.vertexSequence, run.result.sequence)).toBeNull();
        const rebuilt = walkFromEdges(g, run.result.sequence);
        expect(rebuilt).not.toBeNull();
        expect(rebuilt).toEqual(run.result.vertexSequence);
        if (run.result.type === 'circuit') {
          expect(run.result.vertexSequence[0]).toBe(run.result.vertexSequence[run.result.vertexSequence.length - 1]);
        } else {
          const vs = run.result.vertexSequence;
          expect(new Set([vs[0], vs[vs.length - 1]])).toEqual(new Set(odd));
        }
      }
    }
  });
});

describe('3.5 哈密尔顿', () => {
  it('C5 有哈密尔顿圈；星形没有', () => {
    const c5 = makeGraph(5, [
      [1, 2],
      [2, 3],
      [3, 4],
      [4, 5],
      [5, 1],
    ]);
    const run = runHamiltonian(c5, { cycle: true });
    expect(run.result.exists).toBe(true);
    expect(run.result.sequence.length).toBe(5);
    expect(run.result.edgeSequence.length).toBe(5);
    expectWellFormed(run, c5);

    const star = makeGraph(5, [
      [1, 2],
      [1, 3],
      [1, 4],
      [1, 5],
    ]);
    expect(runHamiltonian(star, { cycle: true }).result.exists).toBe(false);
  });

  it('路径 P4：有哈密顿路，无哈密顿圈', () => {
    const g = makeGraph(4, [
      [1, 2],
      [2, 3],
      [3, 4],
    ]);
    expect(runHamiltonian(g, { cycle: false }).result.exists).toBe(true);
    expect(runHamiltonian(g, { cycle: true }).result.exists).toBe(false);
  });

  it('严格定义：n = 1 的圈需要自环，n = 2 的圈需要平行边', () => {
    expect(runHamiltonian(makeGraph(1, []), { cycle: true }).result.exists).toBe(false);
    expect(runHamiltonian(makeGraph(1, [[1, 1]]), { cycle: true }).result.exists).toBe(true);
    expect(runHamiltonian(makeGraph(2, [[1, 2]]), { cycle: true }).result.exists).toBe(false);
    expect(
      runHamiltonian(
        makeGraph(2, [
          [1, 2],
          [1, 2],
        ]),
        { cycle: true },
      ).result.exists,
    ).toBe(true);
    expect(runHamiltonian(makeGraph(1, []), { cycle: false }).result.exists).toBe(true);
  });

  it('n > 12 拒绝求解并如实说明', () => {
    const g = makeGraph(13, [[1, 2]]);
    const run = runHamiltonian(g, { cycle: true });
    expect(run.result.solved).toBe(false);
    expect(run.result.reason).toContain('12');
  });

  it('有向图：按弧的方向搜索', () => {
    const cyc = makeGraph(
      3,
      [
        [1, 2],
        [2, 3],
        [3, 1],
      ],
      true,
    );
    expect(runHamiltonian(cyc, { cycle: true }).result.exists).toBe(true);
    const reversed = makeGraph(
      3,
      [
        [2, 1],
        [3, 2],
        [1, 3],
      ],
      true,
    );
    expect(runHamiltonian(reversed, { cycle: true }).result.exists).toBe(true);
    const broken = makeGraph(
      3,
      [
        [1, 2],
        [2, 3],
        [1, 3],
      ],
      true,
    );
    expect(runHamiltonian(broken, { cycle: true }).result.exists).toBe(false);
    expect(runHamiltonian(broken, { cycle: false }).result.exists).toBe(true);
  });

  it('随机 40 组：与暴力全排列交叉验证（n ≤ 8）', () => {
    const rnd = makeRng(31337);
    for (let t = 0; t < 40; t++) {
      const n = 2 + Math.floor(rnd() * 7);
      const g = randomGraph(rnd, n, 0.2 + rnd() * 0.5);
      for (const cycle of [true, false]) {
        const run = runHamiltonian(g, { cycle });
        expect(run.result.solved).toBe(true);
        expect(run.result.exists).toBe(bruteHamiltonian(g, cycle));
        if (run.result.exists) {
          expect(new Set(run.result.sequence).size).toBe(n);
          if (cycle) {
            expect(run.result.edgeSequence.length).toBe(n);
            const closed = [...run.result.sequence, run.result.sequence[0]];
            expect(checkWalk(g, closed, run.result.edgeSequence)).toBeNull();
          } else {
            expect(run.result.edgeSequence.length).toBe(n - 1);
            expect(checkWalk(g, run.result.sequence, run.result.edgeSequence)).toBeNull();
          }
        }
      }
    }
  });
});

describe('3.6 充分条件', () => {
  it('K3,3 满足狄拉克与奥雷条件；C5 不满足', () => {
    const g = makeGraph(6, [
      [1, 4],
      [1, 5],
      [1, 6],
      [2, 4],
      [2, 5],
      [2, 6],
      [3, 4],
      [3, 5],
      [3, 6],
    ]);
    expect(diracCondition(g).result.holds).toBe(true);
    expect(oreCondition(g).result.holds).toBe(true);

    const c5 = makeGraph(5, [
      [1, 2],
      [2, 3],
      [3, 4],
      [4, 5],
      [5, 1],
    ]);
    // δ(C5) = 2 < 5/2，狄拉克不成立；C5 仍有哈密尔顿圈（充分非必要）
    expect(diracCondition(c5).result.holds).toBe(false);
    expect(runHamiltonian(c5, { cycle: true }).result.exists).toBe(true);
  });

  it('星形不满足，并列出违反者', () => {
    const g = makeGraph(5, [
      [1, 2],
      [1, 3],
      [1, 4],
      [1, 5],
    ]);
    const d = diracCondition(g);
    expect(d.result.holds).toBe(false);
    expect(d.result.violations.length).toBeGreaterThan(0);
    const o = oreCondition(g);
    expect(o.result.holds).toBe(false);
    expect(o.result.violations.length).toBeGreaterThan(0);
  });

  it('充分性：条件成立时一定有哈密尔顿圈（随机 30 组）', () => {
    const rnd = makeRng(2718);
    for (let t = 0; t < 30; t++) {
      const n = 3 + Math.floor(rnd() * 5);
      const g = randomGraph(rnd, n, 0.55 + rnd() * 0.4);
      if (diracCondition(g).result.holds || oreCondition(g).result.holds) {
        expect(runHamiltonian(g, { cycle: true }).result.exists).toBe(true);
      }
    }
  });

  it('与独立计算交叉验证（随机 30 组）', () => {
    const rnd = makeRng(1618);
    for (let t = 0; t < 30; t++) {
      const n = 3 + Math.floor(rnd() * 6);
      const g = randomGraph(rnd, n, 0.2 + rnd() * 0.5);
      const deg = new Map<VertexId, number>();
      for (const v of g.vertices) deg.set(v.id, 0);
      for (const e of g.edges) {
        deg.set(e.u, deg.get(e.u)! + 1);
        deg.set(e.v, deg.get(e.v)! + 1);
      }
      const dirac = n >= 3 && g.vertices.every((v) => 2 * deg.get(v.id)! >= n);
      expect(diracCondition(g).result.holds).toBe(dirac);

      const adjacent = new Set(g.edges.map((e) => [e.u, e.v].sort().join('|')));
      let ore = n >= 3;
      for (let i = 0; i < n && ore; i++) {
        for (let j = i + 1; j < n && ore; j++) {
          const a = g.vertices[i].id;
          const b = g.vertices[j].id;
          if (adjacent.has([a, b].sort().join('|'))) continue;
          if (deg.get(a)! + deg.get(b)! < n) ore = false;
        }
      }
      expect(oreCondition(g).result.holds).toBe(ore);
    }
  });
});

describe('3.7 手绘路线校验', () => {
  const g = makeGraph(4, [
    [1, 2],
    [2, 3],
    [3, 4],
  ]);

  it('合法开迹：无重复', () => {
    const r = validateWalk(g, ['v1', 'v2', 'v3', 'v4'], ['e1', 'e2', 'e3']);
    expect(r.ok).toBe(true);
    expect(r.repeatedEdges).toBe(0);
    expect(r.repeatedVertices).toBe(0);
    expect(r.trail).toBe(true);
    expect(r.closed).toBe(false);
    expect(r.edgeUseCount).toEqual({ e1: 1, e2: 1, e3: 1 });
  });

  it('重复使用边：统计重复次数', () => {
    const r = validateWalk(g, ['v1', 'v2', 'v1', 'v2'], ['e1', 'e1', 'e1']);
    expect(r.ok).toBe(true);
    expect(r.repeatedEdges).toBe(2);
    expect(r.edgeUseCount.e1).toBe(3);
    expect(r.trail).toBe(false);
    expect(r.repeatedVertices).toBe(2); // v1 出现 2 次、v2 出现 2 次
  });

  it('重复访问顶点：闭迹回到起点也计一次', () => {
    const r = validateWalk(g, ['v1', 'v2', 'v3', 'v2', 'v1'], ['e1', 'e2', 'e2', 'e1']);
    expect(r.ok).toBe(true);
    expect(r.closed).toBe(true);
    expect(r.repeatedEdges).toBe(2);
    expect(r.repeatedVertices).toBe(2); // v1、v2 各多出现一次
  });

  it('不相邻的顶点：给出原因', () => {
    const r = validateWalk(g, ['v1', 'v3'], ['e1']);
    expect(r.ok).toBe(false);
    expect(r.reason).toContain('并不连接');
  });

  it('边存在但不连接这两个顶点：给出原因', () => {
    const r = validateWalk(g, ['v1', 'v2', 'v4'], ['e1', 'e3']);
    expect(r.ok).toBe(false);
    expect(r.reason).toContain('第 2 步');
  });

  it('长度不匹配 / 未知 ID', () => {
    expect(validateWalk(g, ['v1', 'v2'], []).ok).toBe(false);
    expect(validateWalk(g, ['v1', 'v9'], ['e1']).ok).toBe(false);
    expect(validateWalk(g, ['v1', 'v2'], ['e9']).ok).toBe(false);
  });

  it('有向图要求弧方向一致', () => {
    const dg = makeGraph(
      2,
      [
        [1, 2],
        [2, 1],
      ],
      true,
    );
    expect(validateWalk(dg, ['v1', 'v2'], ['e1']).ok).toBe(true);
    expect(validateWalk(dg, ['v1', 'v2'], ['e2']).ok).toBe(false);
    expect(validateWalk(dg, ['v1', 'v2'], ['e2']).reason).toContain('方向');
  });

  it('单顶点空走法合法', () => {
    const r = validateWalk(g, ['v1'], []);
    expect(r.ok).toBe(true);
    expect(r.repeatedEdges).toBe(0);
    expect(r.repeatedVertices).toBe(0);
  });
});
