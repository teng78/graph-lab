import { describe, expect, it } from 'vitest';
import type { EdgeId, Graph, VertexId } from '../src/core/graph';
import { runDfs } from '../src/core/algorithms/dfs';
import {
  runBlocks,
  runCutSetCheck,
  runEdgeConnectivity,
  runMinEdgeCut,
  runMinVertexCut,
  runVertexConnectivity,
} from '../src/core/algorithms/connectivity';

// ---------- 测试工具（独立实现，不复用被测模块） ----------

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

function makeGraph(n: number, edges: [number, number][]): Graph {
  return {
    directed: false,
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

/** 独立实现：删掉若干顶点 / 若干边后的图。 */
function subGraph(g: Graph, dropV: VertexId[], dropE: EdgeId[]): Graph {
  return {
    directed: g.directed,
    vertices: g.vertices.filter((v) => !dropV.includes(v.id)),
    edges: g.edges.filter((e) => !dropE.includes(e.id) && !dropV.includes(e.u) && !dropV.includes(e.v)),
  };
}

/** 独立实现：并查集统计连通分支数。 */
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

function connected(g: Graph, a: VertexId, b: VertexId): boolean {
  if (!g.vertices.some((v) => v.id === a) || !g.vertices.some((v) => v.id === b)) return false;
  const sub: Graph = { ...g, vertices: g.vertices.filter((v) => v.id === a || v.id === b) };
  // 用「a、b 是否在同一分支」判断：把其余顶点删掉前先看原图连通性
  const parent = new Map<VertexId, VertexId>();
  for (const v of g.vertices) parent.set(v.id, v.id);
  const find = (x: VertexId): VertexId => {
    let r = x;
    while (parent.get(r) !== r) r = parent.get(r)!;
    return r;
  };
  for (const e of g.edges) {
    const x = find(e.u);
    const y = find(e.v);
    if (x !== y) parent.set(x, y);
  }
  void sub;
  return find(a) === find(b);
}

function allSubsets<T>(items: T[], maxSize: number): T[][] {
  const out: T[][] = [[]];
  const rec = (start: number, cur: T[]): void => {
    for (let i = start; i < items.length; i++) {
      cur.push(items[i]);
      if (cur.length <= maxSize) out.push([...cur]);
      rec(i + 1, cur);
      cur.pop();
    }
  };
  rec(0, []);
  return out;
}

/** 暴力 κ：从小到大枚举删点集合。 */
function bruteKappa(g: Graph): number {
  const ids = g.vertices.map((v) => v.id);
  for (let k = 0; k <= ids.length; k++) {
    for (const comb of allSubsets(ids, k)) {
      if (comb.length !== k) continue;
      const h = subGraph(g, comb, []);
      if (h.vertices.length <= 1 || countComponents(h) >= 2) return k;
    }
  }
  return ids.length;
}

/** 暴力 λ：从小到大枚举删边集合。 */
function bruteLambda(g: Graph): number {
  const eids = g.edges.map((e) => e.id);
  for (let k = 0; k <= eids.length; k++) {
    for (const comb of allSubsets(eids, k)) {
      if (comb.length !== k) continue;
      const h = subGraph(g, [], comb);
      if (h.vertices.length <= 1 || countComponents(h) >= 2) return k;
    }
  }
  return eids.length;
}

/** 暴力最小点割（分离 s、t，不含 s、t 本身）。 */
function bruteMinVertexCut(g: Graph, s: VertexId, t: VertexId): number {
  const ids = g.vertices.map((v) => v.id).filter((id) => id !== s && id !== t);
  for (let k = 0; k <= ids.length; k++) {
    for (const comb of allSubsets(ids, k)) {
      if (comb.length !== k) continue;
      if (!connected(subGraph(g, comb, []), s, t)) return k;
    }
  }
  return -1;
}

/** 暴力最小边割（分离 s、t）。 */
function bruteMinEdgeCut(g: Graph, s: VertexId, t: VertexId): number {
  const eids = g.edges.map((e) => e.id);
  for (let k = 0; k <= eids.length; k++) {
    for (const comb of allSubsets(eids, k)) {
      if (comb.length !== k) continue;
      if (!connected(subGraph(g, [], comb), s, t)) return k;
    }
  }
  return -1;
}

/** 是否存在两条边不相交的 u–v 路：等价于「u、v 连通且删掉任意一条边后仍连通」。 */
function twoEdgeDisjointPaths(g: Graph, u: VertexId, v: VertexId): boolean {
  if (u === v) return false;
  if (!connected(g, u, v)) return false;
  for (const e of g.edges) {
    if (!connected(subGraph(g, [], [e.id]), u, v)) return false;
  }
  return true;
}

function expectWellFormed(run: { steps: unknown[]; pseudocode: string[]; preconditions: string[] }, g: Graph): void {
  expect(run.pseudocode.length).toBeGreaterThan(0);
  expect(run.preconditions.length).toBeGreaterThan(0);
  const steps = run.steps as {
    title: string;
    why: string;
    codeLine?: number;
    state?: { stack?: string[] };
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

describe('4.1 块（边双连通分量）', () => {
  it('双三角形共点：两个块，公共点是割点', () => {
    const g = makeGraph(5, [
      [1, 2],
      [2, 3],
      [3, 1],
      [3, 4],
      [4, 5],
      [5, 3],
    ]);
    const run = runBlocks(g);
    expect(run.result.blocks.length).toBe(2);
    expect(run.result.cutVertices).toEqual(['v3']);
    for (const b of run.result.blocks) expect(b.cutVertices).toEqual(['v3']);
    expect(run.result.bridges).toEqual([]);
    expectWellFormed(run, g);
  });

  it('路径：每条边自成一个块，全是割边', () => {
    const g = makeGraph(4, [
      [1, 2],
      [2, 3],
      [3, 4],
    ]);
    const run = runBlocks(g);
    expect(run.result.blocks.length).toBe(3);
    expect(run.result.bridges.length).toBe(3);
    expect(run.result.cutVertices).toEqual(['v2', 'v3']);
  });

  it('每个块是边集，且覆盖所有非自环边', () => {
    const g = makeGraph(6, [
      [1, 2],
      [2, 3],
      [3, 1],
      [3, 4],
      [4, 5],
      [5, 6],
      [6, 4],
      [1, 1],
    ]);
    const run = runBlocks(g);
    const covered = run.result.blocks.flatMap((b) => b.edges);
    expect(new Set(covered).size).toBe(covered.length);
    const nonLoop = g.edges.filter((e) => e.u !== e.v).map((e) => e.id);
    expect(new Set(covered)).toEqual(new Set(nonLoop));
  });

  it('每一步都显示当前边栈内容', () => {
    const g = makeGraph(5, [
      [1, 2],
      [2, 3],
      [3, 1],
      [3, 4],
      [4, 5],
      [5, 3],
    ]);
    const run = runBlocks(g);
    for (const s of run.steps) expect(Array.isArray(s.state?.stack)).toBe(true);
    // 压栈与弹栈都出现过
    expect(run.steps.some((s) => s.kind === 'push')).toBe(true);
    expect(run.steps.some((s) => s.kind === 'pop')).toBe(true);
  });

  it('与 dfs.ts 的 withBlocks 结果一致（随机 40 组）', () => {
    const rnd = makeRng(555);
    for (let t = 0; t < 40; t++) {
      const n = 2 + Math.floor(rnd() * 6);
      const g = randomGraph(rnd, n, 0.25 + rnd() * 0.4);
      const mine = runBlocks(g).result;
      const ref = runDfs(g, { withBlocks: true }).result;
      const norm = (blocks: EdgeId[][]) =>
        blocks
          .map((b) => [...b].sort().join(','))
          .sort()
          .join('|');
      expect(norm(mine.blocks.map((b) => b.edges))).toBe(norm(ref.blocks));
      expect(new Set(mine.cutVertices)).toEqual(new Set(ref.cutVertices));
      expect(new Set(mine.bridges)).toEqual(new Set(ref.bridges));
    }
  });

  it('块 vs 暴力：同一块 ⟺ 有两条边不相交的路（割边自成一类），随机 40 组', () => {
    const rnd = makeRng(31337);
    for (let t = 0; t < 40; t++) {
      const n = 2 + Math.floor(rnd() * 6);
      const g = randomGraph(rnd, n, 0.2 + rnd() * 0.45);
      const res = runBlocks(g).result;
      for (let i = 0; i < n; i++) {
        for (let j = i + 1; j < n; j++) {
          const u = g.vertices[i].id;
          const v = g.vertices[j].id;
          const shared = (res.vertexBlocks[u] ?? []).filter((b) => (res.vertexBlocks[v] ?? []).includes(b));
          const sameBlock = shared.length > 0;
          const twoPaths = twoEdgeDisjointPaths(g, u, v);
          if (twoPaths) {
            // 两条边不相交的路 ⟹ 同一块，且该块不止一条边
            expect(sameBlock).toBe(true);
            const block = res.blocks[shared[0]];
            expect(block.edges.length).toBeGreaterThanOrEqual(2);
          } else if (sameBlock) {
            // 只可能是「同一条割边的两端」
            const block = res.blocks[shared[0]];
            expect(block.edges.length).toBe(1);
            const e = edgeOf(g, block.edges[0]);
            expect(new Set([e.u, e.v])).toEqual(new Set([u, v]));
          }
        }
      }
    }
  });

  it('有向图：明确说明不处理', () => {
    const g: Graph = { ...makeGraph(2, [[1, 2]]), directed: true };
    const run = runBlocks(g);
    expect(run.result.blocks).toEqual([]);
    expect(run.result.reason).toContain('无向图');
  });
});

describe('4.2 点连通度 κ', () => {
  it('经典值：K4 = 3，路径 = 1，不连通 = 0', () => {
    const k4 = makeGraph(4, [
      [1, 2],
      [1, 3],
      [1, 4],
      [2, 3],
      [2, 4],
      [3, 4],
    ]);
    expect(runVertexConnectivity(k4).result.kappa).toBe(3);

    const path = makeGraph(4, [
      [1, 2],
      [2, 3],
      [3, 4],
    ]);
    const r = runVertexConnectivity(path);
    expect(r.result.kappa).toBe(1);
    expect(r.result.cut!.length).toBe(1);
    expectWellFormed(r, path);

    const disc = makeGraph(4, [
      [1, 2],
      [3, 4],
    ]);
    expect(runVertexConnectivity(disc).result.kappa).toBe(0);
    expect(runVertexConnectivity(disc).result.cut).toEqual([]);
  });

  it('暴力法与最大流法互相一致（随机 40 组）', () => {
    const rnd = makeRng(90210);
    for (let t = 0; t < 40; t++) {
      const n = 2 + Math.floor(rnd() * 7);
      const g = randomGraph(rnd, n, 0.2 + rnd() * 0.5);
      const brute = runVertexConnectivity(g, { method: 'brute' });
      const flow = runVertexConnectivity(g, { method: 'flow' });
      expect(flow.result.kappa).toBe(brute.result.kappa);
    }
  });

  it('与独立暴力枚举交叉验证（随机 40 组）', () => {
    const rnd = makeRng(13579);
    for (let t = 0; t < 40; t++) {
      const n = 1 + Math.floor(rnd() * 7);
      const g = randomGraph(rnd, n, 0.15 + rnd() * 0.5);
      const run = runVertexConnectivity(g);
      expect(run.result.kappa).toBe(bruteKappa(g));
      if (run.result.cut && run.result.cut.length > 0) {
        const h = subGraph(g, run.result.cut, []);
        expect(h.vertices.length <= 1 || countComponents(h) >= 2).toBe(true);
      }
    }
  });

  it('完全图：κ = n − 1（退化情形）', () => {
    const k5 = makeGraph(
      5,
      [
        [1, 2],
        [1, 3],
        [1, 4],
        [1, 5],
        [2, 3],
        [2, 4],
        [2, 5],
        [3, 4],
        [3, 5],
        [4, 5],
      ],
    );
    expect(runVertexConnectivity(k5).result.kappa).toBe(4);
    expect(runVertexConnectivity(k5, { method: 'flow' }).result.kappa).toBe(4);
  });

  it('n > 12：自动改用拆点 + 最大流，仍与暴力一致', () => {
    const rnd = makeRng(2024);
    for (let t = 0; t < 2; t++) {
      const g = randomGraph(rnd, 13, 0.25 + t * 0.2);
      const run = runVertexConnectivity(g);
      expect(run.result.method).toBe('flow');
      expect(run.result.status).toBe('ok');
      expect(run.result.kappa).toBe(bruteKappa(g));
    }
  });

  it('有向图 / 超大规模：如实拒绝', () => {
    const dg: Graph = { ...makeGraph(3, [[1, 2]]), directed: true };
    expect(runVertexConnectivity(dg).result.status).toBe('skipped');
    expect(runVertexConnectivity(dg).result.kappa).toBe(-1);
    expect(runEdgeConnectivity(dg).result.status).toBe('skipped');
    expect(runVertexConnectivity(makeGraph(61, [])).result.status).toBe('skipped');
  });
});

describe('4.3 边连通度 λ', () => {
  it('经典值：三角形 = 2，路径 = 1，不连通 = 0', () => {
    const tri = makeGraph(3, [
      [1, 2],
      [2, 3],
      [3, 1],
    ]);
    expect(runEdgeConnectivity(tri).result.lambda).toBe(2);

    const path = makeGraph(4, [
      [1, 2],
      [2, 3],
      [3, 4],
    ]);
    const r = runEdgeConnectivity(path);
    expect(r.result.lambda).toBe(1);
    expect(r.result.cut!.length).toBe(1);
    expectWellFormed(r, path);

    const disc = makeGraph(4, [
      [1, 2],
      [3, 4],
    ]);
    expect(runEdgeConnectivity(disc).result.lambda).toBe(0);
  });

  it('最大流法与独立暴力删边枚举一致（随机 40 组）', () => {
    const rnd = makeRng(24680);
    for (let t = 0; t < 40; t++) {
      const n = 2 + Math.floor(rnd() * 5);
      const g = randomGraph(rnd, n, 0.25 + rnd() * 0.45);
      if (g.edges.length > 12) continue;
      const run = runEdgeConnectivity(g);
      expect(run.result.lambda).toBe(bruteLambda(g));
      if (run.result.cut && run.result.cut.length > 0) {
        const h = subGraph(g, [], run.result.cut);
        expect(countComponents(h)).toBeGreaterThanOrEqual(2);
      }
    }
  });

  it('brute 方法与 flow 方法一致', () => {
    const rnd = makeRng(999);
    for (let t = 0; t < 30; t++) {
      const n = 2 + Math.floor(rnd() * 5);
      const g = randomGraph(rnd, n, 0.2 + rnd() * 0.4);
      if (g.edges.length > 14) continue;
      expect(runEdgeConnectivity(g, { method: 'brute' }).result.lambda).toBe(
        runEdgeConnectivity(g, { method: 'flow' }).result.lambda,
      );
    }
  });
});

describe('4.4 指定两点的最小割', () => {
  it('最小点割：与暴力一致，且确实分离 s、t（随机 30 组）', () => {
    const rnd = makeRng(777);
    for (let t = 0; t < 30; t++) {
      const n = 3 + Math.floor(rnd() * 5);
      const g = randomGraph(rnd, n, 0.3 + rnd() * 0.4);
      const s = g.vertices[0].id;
      const tt = g.vertices[n - 1].id;
      const run = runMinVertexCut(g, s, tt);
      const brute = bruteMinVertexCut(g, s, tt);
      if (brute === -1) {
        // s、t 相邻：不可分离
        expect(run.result.separable).toBe(false);
        expect(run.result.size).toBe(-1);
      } else {
        expect(run.result.size).toBe(brute);
        const cut = run.result.cut ?? [];
        expect(cut).not.toContain(s);
        expect(cut).not.toContain(tt);
        expect(connected(subGraph(g, cut, []), s, tt)).toBe(false);
      }
    }
  });

  it('最小边割：与暴力一致，且确实分离 s、t（随机 30 组）', () => {
    const rnd = makeRng(888);
    for (let t = 0; t < 30; t++) {
      const n = 3 + Math.floor(rnd() * 5);
      const g = randomGraph(rnd, n, 0.3 + rnd() * 0.4);
      if (g.edges.length > 12) continue;
      const s = g.vertices[0].id;
      const tt = g.vertices[n - 1].id;
      const run = runMinEdgeCut(g, s, tt);
      expect(run.result.size).toBe(bruteMinEdgeCut(g, s, tt));
      const cut = run.result.cut ?? [];
      expect(connected(subGraph(g, [], cut), s, tt)).toBe(false);
    }
  });

  it('相邻两点不可用点割分离；相同端点直接拒绝', () => {
    const g = makeGraph(3, [
      [1, 2],
      [2, 3],
    ]);
    expect(runMinVertexCut(g, 'v1', 'v2').result.separable).toBe(false);
    expect(runMinVertexCut(g, 'v1', 'v1').result.status).toBe('skipped');
    expect(runMinEdgeCut(g, 'v1', 'v1').result.status).toBe('skipped');
    expect(runMinEdgeCut(g, 'v1', 'v9').result.status).toBe('skipped');
  });
});

describe('4.5 割集校验', () => {
  const g = makeGraph(5, [
    [1, 2],
    [2, 3],
    [3, 4],
    [4, 5],
  ]);

  it('删掉中间顶点确实切断图', () => {
    const r = runCutSetCheck(g, 'vertex', ['v3']);
    expect(r.ok).toBe(true);
    expect(r.componentsBefore).toBe(1);
    expect(r.componentsAfter).toBe(2);
  });

  it('删掉端点不算切断', () => {
    const r = runCutSetCheck(g, 'vertex', ['v1']);
    expect(r.ok).toBe(false);
    expect(r.reason).toContain('没有被切断');
  });

  it('删掉割边确实切断图', () => {
    const r = runCutSetCheck(g, 'edge', ['e2']);
    expect(r.ok).toBe(true);
    expect(r.componentsAfter).toBe(2);
  });

  it('删掉非割边不能切断图', () => {
    const tri = makeGraph(3, [
      [1, 2],
      [2, 3],
      [3, 1],
    ]);
    expect(runCutSetCheck(tri, 'edge', ['e1']).ok).toBe(false);
  });

  it('s–t 模式：判断是否把指定两点分开', () => {
    expect(runCutSetCheck(g, 'vertex', ['v3'], { s: 'v1', t: 'v5' }).ok).toBe(true);
    expect(runCutSetCheck(g, 'edge', ['e2', 'e3'], { s: 'v1', t: 'v5' }).ok).toBe(true);
    // 不能靠删掉端点本身来「分离」
    expect(runCutSetCheck(g, 'vertex', ['v1'], { s: 'v1', t: 'v5' }).ok).toBe(false);

    // 有回路时，删掉回路上的点不会把两端分开
    const ring = makeGraph(4, [
      [1, 2],
      [2, 3],
      [3, 1],
      [3, 4],
    ]);
    expect(runCutSetCheck(ring, 'vertex', ['v2'], { s: 'v1', t: 'v4' }).ok).toBe(false);
    expect(runCutSetCheck(ring, 'vertex', ['v3'], { s: 'v1', t: 'v4' }).ok).toBe(true);
  });

  it('未知 ID 给出原因', () => {
    const r = runCutSetCheck(g, 'vertex', ['v9']);
    expect(r.ok).toBe(false);
    expect(r.reason).toContain('不在图中');
  });

  it('随机 30 组：与独立连通性判定一致', () => {
    const rnd = makeRng(4711);
    for (let t = 0; t < 30; t++) {
      const n = 3 + Math.floor(rnd() * 5);
      const gg = randomGraph(rnd, n, 0.35 + rnd() * 0.35);
      const ids = gg.vertices.map((v) => v.id);
      const pick = ids.filter(() => rnd() < 0.35);
      const r = runCutSetCheck(gg, 'vertex', pick);
      const h = subGraph(gg, pick, []);
      expect(r.componentsBefore).toBe(countComponents(gg));
      expect(r.componentsAfter).toBe(countComponents(h));
      expect(r.ok).toBe(countComponents(h) >= 2 && countComponents(h) > countComponents(gg));
    }
  });
});
