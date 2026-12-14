import { describe, expect, it } from 'vitest';
import { emptyGraph, type EdgeId, type Graph, type VertexId } from '../src/core/graph';
import type { AlgorithmRun } from '../src/core/steps';
import {
  findAugmentingPath,
  isPerfectMatching,
  runBipartiteMatching,
  runMaximalMatching,
  runMaxMatching,
  validateAugmentingPath,
} from '../src/core/algorithms/matching';

// ---------------------------------------------------------------------------
// 独立工具：构造图、暴力基准、合法性检查
// ---------------------------------------------------------------------------

/** 直接构造图：顶点 v1..vn（标签 1..n），边 e1..em 按给定顺序。 */
function makeGraph(n: number, edges: [number, number][], directed = false): Graph {
  const g = emptyGraph(directed);
  for (let i = 1; i <= n; i++) {
    g.vertices.push({ id: `v${i}`, label: String(i), x: 0, y: 0 });
  }
  edges.forEach(([a, b], i) => {
    g.edges.push({ id: `e${i + 1}`, u: `v${a}`, v: `v${b}`, w: 1 });
  });
  return g;
}

const edgeOf = (g: Graph, id: EdgeId) => g.edges.find((e) => e.id === id)!;

/** 固定种子线性同余发生器，保证随机图可复现。 */
function makeRng(seed: number): () => number {
  let s = seed;
  return () => {
    s = (s * 1103515245 + 12345) % 2147483648;
    return s / 2147483648;
  };
}

function randomGraph(rnd: () => number, n: number, p: number, allowSelfLoops = false): Graph {
  const edges: [number, number][] = [];
  for (let i = 1; i <= n; i++) {
    for (let j = i; j <= n; j++) {
      if (i === j) {
        if (allowSelfLoops && rnd() < p / 2) edges.push([i, j]);
        continue;
      }
      if (rnd() < p) edges.push([i, j]);
    }
  }
  return makeGraph(n, edges);
}

/** 随机二分图：前 half 个顶点是左部，其余是右部。 */
function randomBipartite(rnd: () => number, left: number, right: number, p: number): Graph {
  const edges: [number, number][] = [];
  for (let i = 1; i <= left; i++) {
    for (let j = left + 1; j <= left + right; j++) {
      if (rnd() < p) edges.push([i, j]);
    }
  }
  return makeGraph(left + right, edges);
}

/** 暴力最大匹配：顶点子集位掩码 DP，与开花算法完全独立。 */
function bruteMaxMatchingSize(g: Graph): number {
  const ids = g.vertices.map((v) => v.id);
  const idx = new Map(ids.map((id, i) => [id, i] as const));
  const n = ids.length;
  const adjMat: boolean[][] = Array.from({ length: n }, () => new Array<boolean>(n).fill(false));
  for (const e of g.edges) {
    const a = idx.get(e.u)!;
    const b = idx.get(e.v)!;
    if (a === b) continue; // 自环不能进入匹配
    adjMat[a][b] = true;
    adjMat[b][a] = true;
  }
  const full = 1 << n;
  const dp = new Int32Array(full).fill(-1);
  dp[0] = 0;
  for (let mask = 0; mask < full; mask++) {
    if (dp[mask] < 0) continue;
    let i = 0;
    while (i < n && mask & (1 << i)) i++;
    if (i === n) continue;
    const leave = mask | (1 << i);
    if (dp[mask] > dp[leave]) dp[leave] = dp[mask];
    for (let j = i + 1; j < n; j++) {
      if (mask & (1 << j)) continue;
      if (!adjMat[i][j]) continue;
      const nm = mask | (1 << i) | (1 << j);
      if (dp[mask] + 1 > dp[nm]) dp[nm] = dp[mask] + 1;
    }
  }
  return dp[full - 1];
}

/** 暴力极大性检查：是否不存在「两个端点都未匹配」的边。 */
function isMaximal(g: Graph, matching: EdgeId[]): boolean {
  const used = new Set<VertexId>();
  for (const eid of matching) {
    const e = edgeOf(g, eid);
    used.add(e.u);
    used.add(e.v);
  }
  for (const e of g.edges) {
    if (e.u === e.v) continue; // 自环永远不可加入
    if (!used.has(e.u) && !used.has(e.v)) return false;
  }
  return true;
}

function expectValidMatching(g: Graph, matching: EdgeId[]): void {
  const used = new Set<VertexId>();
  for (const eid of matching) {
    const e = edgeOf(g, eid);
    expect(e).toBeDefined();
    expect(e.u).not.toBe(e.v);
    expect(used.has(e.u)).toBe(false);
    expect(used.has(e.v)).toBe(false);
    used.add(e.u);
    used.add(e.v);
  }
}

function coveredVertices(g: Graph, matching: EdgeId[]): VertexId[] {
  const used = new Set<VertexId>();
  for (const eid of matching) {
    const e = edgeOf(g, eid);
    used.add(e.u);
    used.add(e.v);
  }
  return g.vertices.filter((v) => used.has(v.id)).map((v) => v.id);
}

/** 步骤质量自检：每一步都能独立渲染。 */
function checkRun(run: AlgorithmRun<unknown>): void {
  expect(run.pseudocode.length).toBeGreaterThan(0);
  expect(run.preconditions.length).toBeGreaterThan(0);
  expect(run.steps.length).toBeGreaterThan(0);
  for (const s of run.steps) {
    expect(typeof s.title).toBe('string');
    expect(s.title.trim().length).toBeGreaterThan(0);
    expect(typeof s.why).toBe('string');
    expect(s.why.trim().length).toBeGreaterThan(0);
    expect(s.codeLine).toBeDefined();
    expect(s.codeLine!).toBeGreaterThanOrEqual(1);
    expect(s.codeLine!).toBeLessThanOrEqual(run.pseudocode.length);
    expect(s.state).toBeDefined();
    expect(s.vertexMarks).toBeDefined();
    expect(s.edgeMarks).toBeDefined();
  }
}

// ---------------------------------------------------------------------------
// 手工样例
// ---------------------------------------------------------------------------

describe('极大匹配（贪心）', () => {
  it('路径 1-2-3-4：按边序贪心得到 {12,34}', () => {
    const g = makeGraph(4, [
      [1, 2],
      [2, 3],
      [3, 4],
    ]);
    const run = runMaximalMatching(g);
    expect(run.result.size).toBe(2);
    expect(run.result.matching.map((id) => edgeOf(g, id))).toHaveLength(2);
    expect(isMaximal(g, run.result.matching)).toBe(true);
    checkRun(run);
  });

  it('路径 1-2-3-4-5：贪心可能只选 2 条（极大但不是最大）', () => {
    const g = makeGraph(5, [
      [2, 3],
      [1, 2],
      [3, 4],
      [4, 5],
    ]);
    const run = runMaximalMatching(g);
    expect(isMaximal(g, run.result.matching)).toBe(true);
    expect(run.result.size).toBeLessThanOrEqual(bruteMaxMatchingSize(g));
    // 极大 ≠ 最大：这里最大是 2，贪心选了 {23,45} 也是 2；换一种顺序验证「可能更小」
    const g2 = makeGraph(5, [
      [1, 2],
      [2, 3],
      [3, 4],
      [4, 5],
    ]);
    const run2 = runMaximalMatching(g2);
    expect(isMaximal(g2, run2.result.matching)).toBe(true);
  });

  it('自环与重边不会破坏结果', () => {
    const g = makeGraph(3, [
      [1, 1],
      [1, 2],
      [1, 2],
      [2, 3],
    ]);
    const run = runMaximalMatching(g);
    expectValidMatching(g, run.result.matching);
    expect(isMaximal(g, run.result.matching)).toBe(true);
    expect(run.result.rejected.some((r) => r.reason.includes('自环'))).toBe(true);
  });
});

describe('一般图最大匹配（开花算法）', () => {
  it('三角形：最大匹配为 1，需要开花', () => {
    const g = makeGraph(3, [
      [1, 2],
      [2, 3],
      [1, 3],
    ]);
    const run = runMaxMatching(g);
    expect(run.result.size).toBe(1);
    expect(run.result.augmentingPaths.length).toBe(1);
    checkRun(run);
  });

  it('5 个顶点的圈：最大匹配为 2', () => {
    const g = makeGraph(5, [
      [1, 2],
      [2, 3],
      [3, 4],
      [4, 5],
      [5, 1],
    ]);
    const run = runMaxMatching(g);
    expect(run.result.size).toBe(2);
    expectValidMatching(g, run.result.matching);
  });

  it('完全图 K4：完美匹配，大小 2', () => {
    const g = makeGraph(4, [
      [1, 2],
      [1, 3],
      [1, 4],
      [2, 3],
      [2, 4],
      [3, 4],
    ]);
    const run = runMaxMatching(g);
    expect(run.result.size).toBe(2);
    expect(isPerfectMatching(g, run.result.matching)).toBe(true);
  });

  it('Petersen 图：最大匹配为 5（完美匹配）', () => {
    const edges: [number, number][] = [
      [1, 2],
      [2, 3],
      [3, 4],
      [4, 5],
      [5, 1],
      [1, 6],
      [2, 7],
      [3, 8],
      [4, 9],
      [5, 10],
      [6, 8],
      [8, 10],
      [10, 7],
      [7, 9],
      [9, 6],
    ];
    const g = makeGraph(10, edges);
    const run = runMaxMatching(g);
    expect(run.result.size).toBe(5);
    expect(isPerfectMatching(g, run.result.matching)).toBe(true);
  });

  it('每次增广都让匹配数恰好 +1，且增广路本身是合法的 M 增广路', () => {
    const g = makeGraph(7, [
      [1, 2],
      [2, 3],
      [3, 1],
      [3, 4],
      [4, 5],
      [5, 6],
      [6, 7],
      [7, 5],
    ]);
    const run = runMaxMatching(g);
    expect(run.result.size).toBe(bruteMaxMatchingSize(g));
    for (const aug of run.result.augmentations) {
      expect(aug.after.length).toBe(aug.before.length + 1);
      const v = validateAugmentingPath(g, aug.before, aug.path);
      expect(v.ok).toBe(true);
      // 翻转后的匹配 = before 对称差 path
      const expectAfter = new Set(aug.before);
      for (const eid of aug.path) {
        if (expectAfter.has(eid)) expectAfter.delete(eid);
        else expectAfter.add(eid);
      }
      expect(new Set(aug.after)).toEqual(expectAfter);
    }
  });

  it('步骤里出现「找到增广路 / 翻转 / +1」三类关键步骤', () => {
    const g = makeGraph(4, [
      [1, 2],
      [2, 3],
      [3, 4],
    ]);
    const run = runMaxMatching(g);
    const kinds = run.steps.map((s) => s.kind);
    expect(kinds).toContain('augment-found');
    expect(kinds).toContain('augment-flip');
    expect(kinds).toContain('augment-done');
    const found = run.steps.find((s) => s.kind === 'augment-found')!;
    const pathEdges = Object.entries(found.edgeMarks!)
      .filter(([, roles]) => roles.includes('path'))
      .map(([id]) => id);
    expect(pathEdges.length).toBeGreaterThan(0);
  });
});

describe('二分图最大匹配（Kuhn）', () => {
  it('非二分图：返回说明原因的步骤并标记不可用', () => {
    const g = makeGraph(3, [
      [1, 2],
      [2, 3],
      [1, 3],
    ]);
    const run = runBipartiteMatching(g);
    expect(run.result.available).toBe(false);
    expect(run.result.bipartite).toBe(false);
    expect(run.result.reason).toBeTruthy();
    expect(run.result.oddCycle.length).toBe(3);
    expect(run.steps.some((s) => s.kind === 'not-bipartite')).toBe(true);
    expect(run.steps.length).toBeGreaterThan(0);
    checkRun(run);
  });

  it('含自环的图不是二分图', () => {
    const g = makeGraph(2, [
      [1, 2],
      [1, 1],
    ]);
    const run = runBipartiteMatching(g);
    expect(run.result.available).toBe(false);
    expect(run.result.oddCycle.length).toBe(1);
  });

  it('偶圈是二分图，匹配数为 2', () => {
    const g = makeGraph(4, [
      [1, 2],
      [2, 3],
      [3, 4],
      [4, 1],
    ]);
    const run = runBipartiteMatching(g);
    expect(run.result.available).toBe(true);
    expect(run.result.size).toBe(2);
  });
});

describe('增广路查找与校验', () => {
  it('在非最大匹配上能找到增广路，校验器判定合法', () => {
    const g = makeGraph(4, [
      [1, 2],
      [2, 3],
      [3, 4],
    ]);
    const matching = [g.edges[0].id]; // 只有 1-2
    const run = findAugmentingPath(g, matching);
    expect(run.result.found).toBe(true);
    const v = validateAugmentingPath(g, matching, run.result.edges);
    expect(v.ok).toBe(true);
    expect(run.result.edges.length % 2).toBe(1);
    checkRun(run);
  });

  it('在最大匹配上找不到增广路', () => {
    const g = makeGraph(4, [
      [1, 2],
      [2, 3],
      [3, 4],
    ]);
    const matching = [g.edges[0].id, g.edges[2].id];
    const run = findAugmentingPath(g, matching);
    expect(run.result.found).toBe(false);
    expect(run.result.reason).toBeTruthy();
  });

  it('校验器：严格拒绝各类非法输入', () => {
    const g = makeGraph(5, [
      [1, 2], // e1
      [2, 3], // e2
      [3, 4], // e3
      [4, 5], // e4
      [1, 5], // e5
    ]);
    const matching = [g.edges[1].id]; // {2,3}
    // 合法：2-3 已匹配，增广路 1-2,2-3,3-4
    expect(validateAugmentingPath(g, matching, [g.edges[0].id, g.edges[1].id, g.edges[2].id]).ok).toBe(true);
    // 空路径
    expect(validateAugmentingPath(g, matching, []).ok).toBe(false);
    // 端点已被匹配：1-2-3 中 2、3 都在匹配里
    const r1 = validateAugmentingPath(g, matching, [g.edges[0].id, g.edges[1].id]);
    expect(r1.ok).toBe(false);
    expect(r1.reason).toContain('端点');
    // 不交替：1-2,2-3,3-4,4-5 全是非匹配边
    const r2 = validateAugmentingPath(g, matching, [
      g.edges[0].id,
      g.edges[1].id,
      g.edges[2].id,
      g.edges[3].id,
    ]);
    expect(r2.ok).toBe(false);
    // 不存在的边
    expect(validateAugmentingPath(g, matching, ['e999']).ok).toBe(false);
    // 重复边
    expect(validateAugmentingPath(g, matching, [g.edges[0].id, g.edges[0].id]).ok).toBe(false);
    // 不首尾相接：e1(1-2) 与 e3(3-4)
    expect(validateAugmentingPath(g, matching, [g.edges[0].id, g.edges[2].id]).ok).toBe(false);
    // 匹配本身不合法
    expect(validateAugmentingPath(g, [g.edges[0].id, g.edges[1].id], [g.edges[2].id]).ok).toBe(false);
  });

  it('校验器：自环不能出现在增广路里', () => {
    const g = makeGraph(2, [
      [1, 2],
      [1, 1],
    ]);
    const r = validateAugmentingPath(g, [], [g.edges[1].id]);
    expect(r.ok).toBe(false);
    expect(r.reason).toContain('自环');
  });

  it('isPerfectMatching：覆盖所有顶点且合法', () => {
    const g = makeGraph(4, [
      [1, 2],
      [2, 3],
      [3, 4],
    ]);
    expect(isPerfectMatching(g, [g.edges[0].id, g.edges[2].id])).toBe(true);
    expect(isPerfectMatching(g, [g.edges[0].id])).toBe(false);
    expect(isPerfectMatching(g, [g.edges[0].id, g.edges[1].id])).toBe(false);
  });
});

// ---------------------------------------------------------------------------
// 随机交叉验证（固定种子）
// ---------------------------------------------------------------------------

describe('随机交叉验证（固定种子）', () => {
  it('极大匹配：暴力检查「不存在可加入的边」（40 组）', () => {
    const rnd = makeRng(20240501);
    for (let t = 0; t < 40; t++) {
      const n = 2 + Math.floor(rnd() * 8);
      const g = randomGraph(rnd, n, 0.35 + rnd() * 0.3, true);
      const run = runMaximalMatching(g);
      expectValidMatching(g, run.result.matching);
      expect(isMaximal(g, run.result.matching)).toBe(true);
      expect(run.result.size).toBe(run.result.matching.length);
      expect(run.result.matched).toEqual(coveredVertices(g, run.result.matching));
      expect(run.result.size).toBeLessThanOrEqual(bruteMaxMatchingSize(g));
    }
  });

  it('最大匹配 vs 位掩码暴力（60 组，含自环与重边）', () => {
    const rnd = makeRng(20240502);
    for (let t = 0; t < 60; t++) {
      const n = 2 + Math.floor(rnd() * 9); // n ≤ 10
      const g = randomGraph(rnd, n, 0.25 + rnd() * 0.5, true);
      if (rnd() < 0.3 && g.edges.length > 0) {
        // 加入重边
        const e = g.edges[Math.floor(rnd() * g.edges.length)];
        g.edges.push({ id: `x${t}`, u: e.u, v: e.v, w: 1 });
      }
      const run = runMaxMatching(g);
      expectValidMatching(g, run.result.matching);
      expect(run.result.size).toBe(bruteMaxMatchingSize(g));
      expect(run.result.matched).toEqual(coveredVertices(g, run.result.matching));
      expect(run.result.augmentingPaths.length).toBe(run.result.size);
    }
  });

  it('最大匹配：每个增广路都被严格校验器接受（60 组）', () => {
    const rnd = makeRng(20240503);
    for (let t = 0; t < 60; t++) {
      const n = 2 + Math.floor(rnd() * 9);
      const g = randomGraph(rnd, n, 0.3 + rnd() * 0.4);
      const run = runMaxMatching(g);
      for (const aug of run.result.augmentations) {
        const v = validateAugmentingPath(g, aug.before, aug.path);
        expect(v.ok).toBe(true);
        expect(aug.after.length).toBe(aug.before.length + 1);
      }
      // 最终匹配上不应再有增广路
      const again = findAugmentingPath(g, run.result.matching);
      expect(again.result.found).toBe(false);
    }
  });

  it('二分匹配 vs 一般图最大匹配（60 组随机二分图）', () => {
    const rnd = makeRng(20240504);
    for (let t = 0; t < 60; t++) {
      const left = 1 + Math.floor(rnd() * 5);
      const right = 1 + Math.floor(rnd() * 5);
      const g = randomBipartite(rnd, left, right, 0.2 + rnd() * 0.6);
      const bi = runBipartiteMatching(g);
      const gen = runMaxMatching(g);
      expect(bi.result.available).toBe(true);
      expect(bi.result.bipartite).toBe(true);
      expect(bi.result.size).toBe(gen.result.size);
      expect(bi.result.size).toBe(bruteMaxMatchingSize(g));
      expectValidMatching(g, bi.result.matching);
    }
  });

  it('随机图上：二分匹配不可用时，一般图匹配仍给出正确答案（30 组）', () => {
    const rnd = makeRng(20240505);
    let notBipartite = 0;
    for (let t = 0; t < 30; t++) {
      const n = 3 + Math.floor(rnd() * 6);
      const g = randomGraph(rnd, n, 0.5);
      const bi = runBipartiteMatching(g);
      const gen = runMaxMatching(g);
      expect(gen.result.size).toBe(bruteMaxMatchingSize(g));
      if (!bi.result.available) {
        notBipartite++;
        expect(bi.result.reason).toBeTruthy();
        expect(bi.result.oddCycle.length % 2).toBe(1);
        expect(bi.result.matching).toEqual([]);
      } else {
        expect(bi.result.size).toBe(gen.result.size);
      }
    }
    expect(notBipartite).toBeGreaterThan(0);
  });

  it('findAugmentingPath：找到的路必合法，找不到说明已最大（40 组）', () => {
    const rnd = makeRng(20240506);
    for (let t = 0; t < 40; t++) {
      const n = 3 + Math.floor(rnd() * 6);
      const g = randomGraph(rnd, n, 0.35);
      if (g.edges.length === 0) continue;
      // 随机取一个合法匹配：随机顺序贪心
      const order = [...g.edges].sort(() => rnd() - 0.5);
      const matching: EdgeId[] = [];
      const used = new Set<VertexId>();
      for (const e of order) {
        if (e.u === e.v) continue;
        if (used.has(e.u) || used.has(e.v)) continue;
        used.add(e.u);
        used.add(e.v);
        matching.push(e.id);
      }
      const run = findAugmentingPath(g, matching);
      if (run.result.found) {
        const v = validateAugmentingPath(g, matching, run.result.edges);
        expect(v.ok).toBe(true);
        expect(matching.length).toBeLessThan(bruteMaxMatchingSize(g));
      } else {
        expect(matching.length).toBe(bruteMaxMatchingSize(g));
      }
    }
  });

  it('所有随机用例的步骤都能独立渲染（步骤质量）', () => {
    const rnd = makeRng(20240507);
    for (let t = 0; t < 10; t++) {
      const n = 2 + Math.floor(rnd() * 6);
      const g = randomGraph(rnd, n, 0.4, true);
      checkRun(runMaximalMatching(g));
      checkRun(runMaxMatching(g));
      checkRun(runBipartiteMatching(g));
      checkRun(findAugmentingPath(g, []));
    }
  });
});
