import { describe, expect, it } from 'vitest';
import { compareLabel, emptyGraph, type EdgeId, type Graph, type VertexId } from '../src/core/graph';
import type { AlgorithmRun } from '../src/core/steps';
import {
  STEINER_APPROX_PRECONDITIONS,
  STEINER_APPROX_PSEUDOCODE,
  runSteinerApprox,
  steinerExact,
  type SteinerApproxResult,
} from '../src/core/algorithms/steiner';

// ---------------------------------------------------------------------------
// 独立工具：构造带权图、与实现完全独立的精确解、通用步骤检查
// ---------------------------------------------------------------------------

/** 直接构造图：顶点 v1..vn（标签 1..n），边 e1..em，权重取三元组第三项（缺省 1）。 */
function makeGraph(n: number, edges: [number, number, number?][]): Graph {
  const g = emptyGraph(false);
  for (let i = 1; i <= n; i++) g.vertices.push({ id: `v${i}`, label: String(i), x: 0, y: 0 });
  edges.forEach(([a, b, w], i) => {
    g.edges.push({ id: `e${i + 1}`, u: `v${a}`, v: `v${b}`, w: w ?? 1 });
  });
  return g;
}

const v = (label: number): VertexId => `v${label}`;
const labels = (g: Graph, ids: VertexId[]): string[] =>
  ids.map((id) => g.vertices.find((x) => x.id === id)!.label);

/** 固定种子线性同余发生器，保证随机图可复现。 */
function makeRng(seed: number): () => number {
  let s = seed;
  return () => {
    s = (s * 1103515245 + 12345) % 2147483648;
    return s / 2147483648;
  };
}

function randomGraph(rnd: () => number, n: number, p: number, wmax: number): Graph {
  const edges: [number, number, number][] = [];
  for (let i = 1; i <= n; i++) {
    for (let j = i + 1; j <= n; j++) {
      if (rnd() < p) edges.push([i, j, 1 + Math.floor(rnd() * wmax)]);
    }
  }
  return makeGraph(n, edges);
}

/**
 * 独立精确解：枚举包含全部终端的点集 S，对导出子图 G[S] 求最小生成树（Prim），
 * 取所有 S 的最小值。与实现里的「枚举边子集 + 并查集」是两条完全不同的路径。
 */
function bruteSteinerOpt(g: Graph, terminals: VertexId[]): number {
  const ids = g.vertices.map((x) => x.id);
  const idx = new Map(ids.map((id, i) => [id, i] as const));
  const ts = [...new Set(terminals)].map((t) => idx.get(t)!);
  const n = ids.length;
  const w: number[][] = Array.from({ length: n }, () => new Array<number>(n).fill(Infinity));
  for (const e of g.edges) {
    const a = idx.get(e.u)!;
    const b = idx.get(e.v)!;
    if (a === b) continue;
    w[a][b] = Math.min(w[a][b], e.w);
    w[b][a] = Math.min(w[b][a], e.w);
  }
  let best = Infinity;
  for (let mask = 0; mask < 1 << n; mask++) {
    if (ts.some((t) => !(mask & (1 << t)))) continue;
    const inS = (i: number) => (mask & (1 << i)) !== 0;
    let size = 0;
    for (let i = 0; i < n; i++) if (inS(i)) size++;
    const used = new Array<boolean>(n).fill(false);
    const best2 = new Array<number>(n).fill(Infinity);
    const start = ts[0];
    used[start] = true;
    for (let i = 0; i < n; i++) if (inS(i) && i !== start) best2[i] = w[start][i];
    let total = 0;
    let ok = true;
    for (let step = 1; step < size; step++) {
      let bi = -1;
      let bd = Infinity;
      for (let i = 0; i < n; i++) {
        if (inS(i) && !used[i] && best2[i] < bd) {
          bd = best2[i];
          bi = i;
        }
      }
      if (bi < 0) {
        ok = false;
        break;
      }
      used[bi] = true;
      total += bd;
      for (let i = 0; i < n; i++) if (inS(i) && !used[i] && w[bi][i] < best2[i]) best2[i] = w[bi][i];
    }
    if (ok && total < best) best = total;
  }
  return best;
}

/** 独立的多源最短路：反复松弛到不动点，不依赖实现里的 Dijkstra 写法。 */
function distancesFrom(g: Graph, sources: VertexId[]): Map<VertexId, number> {
  const dist = new Map<VertexId, number>();
  for (const x of g.vertices) dist.set(x.id, Infinity);
  for (const s of sources) dist.set(s, 0);
  for (let pass = 0; pass < g.vertices.length; pass++) {
    let changed = false;
    for (const e of g.edges) {
      const du = dist.get(e.u)!;
      const dv = dist.get(e.v)!;
      if (du + e.w < dist.get(e.v)!) {
        dist.set(e.v, du + e.w);
        changed = true;
      }
      if (dv + e.w < dist.get(e.u)!) {
        dist.set(e.u, dv + e.w);
        changed = true;
      }
    }
    if (!changed) break;
  }
  return dist;
}

/** E 中的边权之和（按边 ID 去重）。 */
function costOfEdges(g: Graph, edges: EdgeId[]): number {
  const byId = new Map(g.edges.map((e) => [e.id, e] as const));
  let sum = 0;
  for (const id of new Set(edges)) sum += byId.get(id)?.w ?? 0;
  return sum;
}

/** (V, E) 是否是一棵覆盖全部终端的树：连通、无圈、恰好 |V|−1 条边。 */
function isSteinerTree(g: Graph, V: VertexId[], E: EdgeId[], terminals: VertexId[]): boolean {
  const inV = new Set(V);
  for (const t of terminals) if (!inV.has(t)) return false;
  const byId = new Map(g.edges.map((e) => [e.id, e] as const));
  const parent = new Map<VertexId, VertexId>();
  for (const id of V) parent.set(id, id);
  const find = (x: VertexId): VertexId => {
    let cur = x;
    while (parent.get(cur)! !== cur) cur = parent.get(cur)!;
    return cur;
  };
  let edges = 0;
  for (const id of new Set(E)) {
    const e = byId.get(id);
    if (!e) return false;
    if (!inV.has(e.u) || !inV.has(e.v)) return false;
    const a = find(e.u);
    const b = find(e.v);
    if (a === b) return false; // 出现圈
    parent.set(a, b);
    edges++;
  }
  if (edges !== V.length - 1) return false;
  const root = find(V[0]);
  return V.every((id) => find(id) === root);
}

/** 与其它测试一致的步骤质量检查：标题/原因非空、codeLine 在伪代码范围内、marks 合法。 */
function checkRun(run: AlgorithmRun<unknown>, g: Graph): void {
  expect(run.pseudocode.length).toBeGreaterThan(0);
  expect(run.preconditions.length).toBeGreaterThan(0);
  expect(run.steps.length).toBeGreaterThan(0);
  const vids = new Set(g.vertices.map((x) => x.id));
  const eids = new Set(g.edges.map((x) => x.id));
  for (const s of run.steps) {
    expect(typeof s.title).toBe('string');
    expect(s.title.trim().length).toBeGreaterThan(0);
    expect(typeof s.why).toBe('string');
    expect(s.why.trim().length).toBeGreaterThan(0);
    expect(s.codeLine).toBeGreaterThanOrEqual(1);
    expect(s.codeLine!).toBeLessThanOrEqual(run.pseudocode.length);
    expect(s.state).toBeDefined();
    for (const id of Object.keys(s.vertexMarks ?? {})) expect(vids.has(id)).toBe(true);
    for (const id of Object.keys(s.edgeMarks ?? {})) expect(eids.has(id)).toBe(true);
  }
}

/** 逐轮检查近似算法的不变量：集合单调、累计代价正确、每轮确实接到最近的终端。 */
function checkRounds(g: Graph, terminals: VertexId[], run: AlgorithmRun<SteinerApproxResult>): void {
  const { rounds, vertices, edges, cost } = run.result;
  expect(rounds.length).toBeGreaterThan(0);
  expect(rounds[0].i).toBe(1);
  expect(rounds[0].dist).toBe(0);
  expect(rounds[0].cost).toBe(0);

  let prevV = new Set<VertexId>(rounds[0].V);
  let prevE = new Set<EdgeId>(rounds[0].E);
  for (const r of rounds.slice(1)) {
    // 集合只增不减
    for (const id of prevV) expect(r.V).toContain(id);
    for (const id of prevE) expect(r.E).toContain(id);
    // 本轮并入的正是路径上的点与边
    for (const id of r.pathVertices) expect(r.V).toContain(id);
    for (const id of r.pathEdges) expect(r.E).toContain(id);
    // 路径起点落在上一轮的 V 里，长度等于 dist
    expect(prevV.has(r.pathVertices[0])).toBe(true);
    expect(r.pathVertices[r.pathVertices.length - 1]).toBe(r.chosen);
    expect(r.pathEdges.length).toBe(r.pathVertices.length - 1);
    // 累计代价 = 当前 E 的边权之和
    expect(r.cost).toBe(costOfEdges(g, r.E));
    prevV = new Set(r.V);
    prevE = new Set(r.E);
  }

  expect(new Set(vertices)).toEqual(prevV);
  expect(new Set(edges)).toEqual(prevE);
  expect(cost).toBe(costOfEdges(g, edges));

  // 每一轮选中的都是「不在 V 中、距离最小、并列取标签最小」的终端，路径权重之和等于 dist
  const S = [...new Set(terminals)];
  const labelOf = new Map(g.vertices.map((x) => [x.id, x.label] as const));
  const byId = new Map(g.edges.map((e) => [e.id, e] as const));
  let curV = rounds[0].V;
  for (const r of rounds.slice(1)) {
    const rest = S.filter((t) => !curV.includes(t));
    expect(rest).toContain(r.chosen);
    const dist = distancesFrom(g, curV);
    let best = Infinity;
    for (const t of rest) best = Math.min(best, dist.get(t)!);
    expect(r.dist).toBe(best);
    const tied = rest.filter((t) => dist.get(t) === best);
    expect(tied).toContain(r.chosen);
    const minLabel = tied.map((t) => labelOf.get(t)!).sort(compareLabel)[0];
    expect(labelOf.get(r.chosen)).toBe(minLabel);

    let w = 0;
    for (let j = 0; j < r.pathEdges.length; j++) {
      const e = byId.get(r.pathEdges[j])!;
      expect([e.u, e.v].sort()).toEqual([r.pathVertices[j], r.pathVertices[j + 1]].sort());
      w += e.w;
    }
    expect(w).toBe(r.dist);
    curV = r.V;
  }
}

// ---------------------------------------------------------------------------
// 测试用图
// ---------------------------------------------------------------------------

/** 星形：中心 1，叶子 2..n。SPH 从任一叶出发都会先接中心，之后每轮 1 条边。 */
const STAR = makeGraph(5, [
  [1, 2],
  [1, 3],
  [1, 4],
  [1, 5],
]);

/** 中心 4 同时邻接 2、3，而 1–3、2–3 都很贵：只有从已并入的 Steiner 点 4 出发才便宜。 */
const HUB = makeGraph(4, [
  [1, 4],
  [4, 2],
  [4, 3],
  [1, 3, 10],
  [2, 3, 10],
]);

/** 两个终端到起点的距离并列（都是 2），标签小的 2 应被选中。 */
const TIE = makeGraph(5, [
  [1, 4],
  [4, 2],
  [1, 5],
  [5, 3],
]);

/** 卷五的紧反例：星（最优）+ 从 t₁ 出发的私有路（近似算法被迫走）。 */
function starPrivate(k: number): { g: Graph; terminals: VertexId[]; start: VertexId } {
  // 1 = t₁（起点），2..k = 私有路的中点 x₂..x_k，k+1..2k−1 = t₂..t_k，2k = 中心 c
  const edges: [number, number, number?][] = [];
  for (let i = 2; i <= k; i++) {
    edges.push([1, i]);
    edges.push([i, k + i - 1]);
  }
  for (let i = 1; i <= k; i++) edges.push([2 * k, i === 1 ? 1 : k + i - 1]);
  const g = makeGraph(2 * k, edges);
  const terminals = [v(1)];
  for (let i = 2; i <= k; i++) terminals.push(v(k + i - 1));
  return { g, terminals, start: v(1) };
}

// ---------------------------------------------------------------------------

describe('Steiner 近似：严格照卷五伪代码', () => {
  it('伪代码与前提非空，步骤满足通用不变量', () => {
    const run = runSteinerApprox(STAR, [v(2), v(3), v(4)], v(2));
    expect(run.pseudocode).toBe(STEINER_APPROX_PSEUDOCODE);
    expect(run.preconditions).toBe(STEINER_APPROX_PRECONDITIONS);
    expect(run.pseudocode.length).toBe(6);
    checkRun(run, STAR);
  });

  it('每轮恰好 4 步（候选表 / 选中 / 最短路 / 并入），最后一步是返回', () => {
    const run = runSteinerApprox(STAR, [v(2), v(3), v(4)], v(2));
    const kinds = run.steps.map((s) => s.kind);
    expect(kinds[0]).toBe('init');
    expect(kinds[kinds.length - 1]).toBe('done');
    // 3 个终端、起点本身是终端 ⇒ 第 2、3 轮，每轮 4 步
    expect(run.steps.length).toBe(1 + 2 * 4 + 1);
    expect(kinds.slice(1, 5)).toEqual(['candidates', 'choose', 'path', 'merge']);
    expect(run.result.rounds.length).toBe(3);
  });

  it('候选表步骤给出每个候选终端到 V 的距离', () => {
    const run = runSteinerApprox(TIE, [v(2), v(3)], v(1));
    const step = run.steps.find((s) => s.kind === 'candidates')!;
    const rows = step.state!.table!.rows;
    expect(rows.map((r) => r.cells[0].value)).toEqual(['2', '3']);
    expect(rows.map((r) => r.cells[1].value)).toEqual(['2', '2']);
    expect(rows[0].cells[1].changed).toBe(true);
  });

  it('距离并列时取标签最小的候选终端', () => {
    const run = runSteinerApprox(TIE, [v(2), v(3)], v(1));
    expect(labels(TIE, [run.result.rounds[1].chosen])).toEqual(['2']);
    // 再把 2、3 的标签对调：起点不变时仍应选标签最小者
    const flipped = makeGraph(5, [
      [1, 4],
      [4, 3],
      [1, 5],
      [5, 2],
    ]);
    const run2 = runSteinerApprox(flipped, [v(2), v(3)], v(1));
    expect(labels(flipped, [run2.result.rounds[1].chosen])).toEqual(['2']);
  });

  it('V_{i−1} 是已加入的点集（含 Steiner 点），不是终端集合', () => {
    // 起点 1 是终端；第 2 轮必须经过中心 4 接到 2，于是 4 ∈ V₂
    const run = runSteinerApprox(HUB, [v(1), v(2), v(3)], v(1));
    const r2 = run.result.rounds[1];
    expect(labels(HUB, r2.pathVertices)).toEqual(['1', '4', '2']);
    expect(r2.dist).toBe(2);
    expect(r2.V).toContain(v(4));
    // 第 3 轮：3 只能从 Steiner 点 4 以距离 1 接到，若只从终端 {1,2} 出发距离是 10
    const r3 = run.result.rounds[2];
    expect(labels(HUB, [r3.chosen])).toEqual(['3']);
    expect(r3.dist).toBe(1);
    expect(labels(HUB, r3.pathVertices)).toEqual(['4', '3']);
    expect(run.result.cost).toBe(3);
  });

  it('v₁ 可以不在终端集合中：非终端起点同样得到合法的 Steiner 树', () => {
    const g = makeGraph(4, [
      [1, 2],
      [2, 3],
      [3, 4],
    ]);
    const run = runSteinerApprox(g, [v(3), v(4)], v(1));
    expect(run.result.rounds[0].chosen).toBe(v(1));
    expect(run.result.vertices).toContain(v(1));
    expect(isSteinerTree(g, run.result.vertices, run.result.edges, [v(3), v(4)])).toBe(true);
    // 起点在终端集合之外：第一轮要把 1、2 一并拉进来，比最优的「只用边 3–4」贵
    expect(run.result.cost).toBe(3);
    expect(steinerExact(g, [v(3), v(4)]).cost).toBe(1);
    checkRun(run, g);
  });

  it('最优图上近似解恰好等于精确最优', () => {
    const run = runSteinerApprox(STAR, [v(2), v(3), v(4), v(5)], v(2));
    const exact = steinerExact(STAR, [v(2), v(3), v(4), v(5)]);
    expect(run.result.cost).toBe(4);
    expect(exact.available).toBe(true);
    expect(exact.cost).toBe(4);
    expect(run.result.cost).toBe(exact.cost);
  });

  it('逐轮不变量：集合单调、累计代价正确、树连通且覆盖全部终端', () => {
    const cases: [Graph, VertexId[], VertexId][] = [
      [STAR, [v(2), v(3), v(4), v(5)], v(2)],
      [HUB, [v(1), v(2), v(3)], v(1)],
      [TIE, [v(2), v(3)], v(1)],
      [starPrivate(4).g, starPrivate(4).terminals, starPrivate(4).start],
    ];
    for (const [g, terminals, start] of cases) {
      const run = runSteinerApprox(g, terminals, start);
      checkRun(run, g);
      checkRounds(g, terminals, run);
      expect(isSteinerTree(g, run.result.vertices, run.result.edges, terminals)).toBe(true);
    }
  });

  it('终端不可达时算法中止并说明原因', () => {
    const g = makeGraph(4, [
      [1, 2],
      [3, 4],
    ]);
    const run = runSteinerApprox(g, [v(1), v(3)], v(1));
    expect(run.result.note).toBeTruthy();
    expect(run.result.note).toContain('不连通');
    expect(run.result.vertices).toEqual([v(1)]);
    checkRun(run, g);
  });

  it('单终端：无需扩展，代价为 0', () => {
    const run = runSteinerApprox(STAR, [v(3)], v(3));
    expect(run.result.rounds.length).toBe(1);
    expect(run.result.cost).toBe(0);
    expect(run.result.vertices).toEqual([v(3)]);
    expect(run.result.edges).toEqual([]);
    expect(steinerExact(STAR, [v(3)]).cost).toBe(0);
  });

  it('非法输入抛错：起点或终端不在图中、边权为负', () => {
    expect(() => runSteinerApprox(STAR, [v(2)], v(9))).toThrow();
    expect(() => runSteinerApprox(STAR, [v(9)], v(1))).toThrow();
    const neg = makeGraph(2, [[1, 2, -1]]);
    expect(() => runSteinerApprox(neg, [v(1), v(2)], v(1))).toThrow();
  });

  it('随机小图：近似代价 ≥ 精确最优，且精确解与独立暴力解一致', () => {
    const rnd = makeRng(20240103);
    let checked = 0;
    for (let it = 0; it < 40; it++) {
      const n = 5 + (it % 4);
      const g = randomGraph(rnd, n, 0.45, 1 + (it % 3));
      const all = g.vertices.map((x) => x.id);
      const k = 3 + (it % 3);
      const terminals = all.filter((_, i) => i % 2 === 0).slice(0, k);
      if (terminals.length < 3) continue;
      const exact = steinerExact(g, terminals);
      const brute = bruteSteinerOpt(g, terminals);
      if (!Number.isFinite(brute)) continue;
      expect(exact.available).toBe(true);
      expect(exact.cost).toBe(brute);
      const run = runSteinerApprox(g, terminals, terminals[0]);
      if (!Number.isFinite(run.result.cost)) continue;
      expect(run.result.cost).toBeGreaterThanOrEqual(brute);
      expect(isSteinerTree(g, run.result.vertices, run.result.edges, terminals)).toBe(true);
      checked++;
    }
    expect(checked).toBeGreaterThan(10);
  });

  it('图过大时不做精确对照，并给出原因', () => {
    const edges: [number, number][] = [];
    for (let i = 1; i <= 13; i++) edges.push([i, (i % 13) + 1]);
    const big = makeGraph(13, edges);
    const exact = steinerExact(big, [v(1), v(5), v(9)]);
    expect(exact.available).toBe(false);
    expect(exact.reason).toContain('未做精确对照');
    expect(exact.cost).toBe(Infinity);
  });

  it('m 超过 20 时同样不做精确对照', () => {
    const edges: [number, number][] = [];
    for (let i = 1; i <= 7; i++) for (let j = i + 1; j <= 7; j++) edges.push([i, j]);
    const dense = makeGraph(7, edges); // K₇：m = 21
    expect(dense.edges.length).toBe(21);
    const exact = steinerExact(dense, [v(1), v(2), v(3)]);
    expect(exact.available).toBe(false);
    expect(exact.reason).toContain('未做精确对照');
  });
});

describe('卷五紧反例：近似比恰为 2(k−1)/k', () => {
  for (const k of [4, 5]) {
    it(`k = ${k}：最优是星（代价 ${k}），近似走私有路（代价 ${2 * (k - 1)}）`, () => {
      const { g, terminals, start } = starPrivate(k);
      const run = runSteinerApprox(g, terminals, start);
      const exact = steinerExact(g, terminals);
      expect(exact.available).toBe(true);
      expect(exact.cost).toBe(k);
      expect(bruteSteinerOpt(g, terminals)).toBe(k);
      expect(run.result.cost).toBe(2 * (k - 1));
      // 比值恰为 2(k−1)/k（用整数等式判断，避免浮点误差）
      expect(run.result.cost * k).toBe(exact.cost * 2 * (k - 1));
      expect(isSteinerTree(g, run.result.vertices, run.result.edges, terminals)).toBe(true);
      checkRun(run, g);
    });
  }
});
