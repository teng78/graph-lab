import { describe, expect, it } from 'vitest';
import type { EdgeId, Graph, VertexId } from '../src/core/graph';
import type { Step } from '../src/core/steps';
import {
  chromaticNumber,
  colorOrderings,
  compareColorings,
  exactColoring,
  greedyColoring,
  greedyEdgeColoring,
  isProperEdgeColoring,
  isProperVertexColoring,
  maxDegree,
  runGreedyColoring,
  runGreedyEdgeColoring,
} from '../src/core/algorithms/coloring';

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

/** 直接构造图：顶点 v1..vn（标签 1..n）。 */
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

const vid = (i: number): VertexId => `v${i}`;
const allVertexIds = (g: Graph): VertexId[] => g.vertices.map((v) => v.id);
const allEdgeIds = (g: Graph): EdgeId[] => g.edges.map((e) => e.id);

/** 独立的暴力点色数：按顶点下标顺序逐点试色，不做任何对称性破缺。 */
function bruteChromatic(g: Graph): number {
  const n = g.vertices.length;
  if (n === 0) return 0;
  const index = new Map<VertexId, number>(g.vertices.map((v, i) => [v.id, i] as const));
  const adj: number[][] = Array.from({ length: n }, () => []);
  for (const e of g.edges) {
    const a = index.get(e.u)!;
    const b = index.get(e.v)!;
    if (a === b) throw new Error('暴力点色数不处理自环');
    adj[a].push(b);
    adj[b].push(a);
  }
  const color = new Array<number>(n).fill(0);
  const rec = (v: number, k: number): boolean => {
    if (v === n) return true;
    for (let c = 1; c <= k; c++) {
      if (adj[v].some((u) => color[u] === c)) continue;
      color[v] = c;
      if (rec(v + 1, k)) return true;
      color[v] = 0;
    }
    return false;
  };
  for (let k = 1; k <= n; k++) {
    color.fill(0);
    if (rec(0, k)) return k;
  }
  return n;
}

/**
 * 第二个独立的点色数实现：固定按顶点下标顺序，只允许「已用颜色 + 1」以内的新颜色。
 * 与被测模块（DSATUR 选点 + 最大团下界）没有共同代码路径，用于更大规模的交叉验证。
 */
function altChromatic(g: Graph): number {
  const n = g.vertices.length;
  if (n === 0) return 0;
  const index = new Map<VertexId, number>(g.vertices.map((v, i) => [v.id, i] as const));
  const adj: number[][] = Array.from({ length: n }, () => []);
  for (const e of g.edges) {
    const a = index.get(e.u)!;
    const b = index.get(e.v)!;
    if (a === b) throw new Error('altChromatic 不处理自环');
    if (!adj[a].includes(b)) adj[a].push(b);
    if (!adj[b].includes(a)) adj[b].push(a);
  }
  const color = new Array<number>(n).fill(0);
  const rec = (v: number, k: number, maxUsed: number): boolean => {
    if (v === n) return true;
    const limit = Math.min(k, maxUsed + 1);
    for (let c = 1; c <= limit; c++) {
      if (adj[v].some((u) => color[u] === c)) continue;
      color[v] = c;
      if (rec(v + 1, k, Math.max(maxUsed, c))) return true;
      color[v] = 0;
    }
    return false;
  };
  for (let k = 1; k <= n; k++) {
    color.fill(0);
    if (rec(0, k, 0)) return k;
  }
  return n;
}

/** 独立的暴力边色数：按边下标顺序逐边试色。 */
function bruteEdgeChromatic(g: Graph): number {
  const m = g.edges.length;
  if (m === 0) return 0;
  const index = new Map<EdgeId, number>(g.edges.map((e, i) => [e.id, i] as const));
  const adj: number[][] = Array.from({ length: m }, () => []);
  for (const v of g.vertices) {
    const list = g.edges.filter((e) => e.u === v.id || e.v === v.id).map((e) => index.get(e.id)!);
    for (const a of list) {
      for (const b of list) {
        if (a !== b && !adj[a].includes(b)) adj[a].push(b);
      }
    }
  }
  if (g.edges.some((e) => e.u === e.v)) throw new Error('暴力边色数不处理自环');
  const color = new Array<number>(m).fill(0);
  const rec = (i: number, k: number): boolean => {
    if (i === m) return true;
    for (let c = 1; c <= k; c++) {
      if (adj[i].some((j) => color[j] === c)) continue;
      color[i] = c;
      if (rec(i + 1, k)) return true;
      color[i] = 0;
    }
    return false;
  };
  for (let k = 1; k <= m; k++) {
    color.fill(0);
    if (rec(0, k)) return k;
  }
  return m;
}

/** 步骤里记录的颜色数（用色数变量）。 */
function usesInStep(s: Step): number {
  const v = s.state?.vars?.find((x) => x.name === '用色数');
  return v ? Number(v.value) : -1;
}

/** 步骤的 vertexLabels / edgeLabels 里出现的不同颜色个数。 */
function distinctLabelColors(s: Step, field: 'vertexLabels' | 'edgeLabels'): number {
  const labels = s[field] ?? {};
  return new Set(Object.values(labels)).size;
}

// ---------- 验收数据 ----------

const K4 = makeGraph(4, [
  [1, 2],
  [1, 3],
  [1, 4],
  [2, 3],
  [2, 4],
  [3, 4],
]);
const K3 = makeGraph(3, [
  [1, 2],
  [2, 3],
  [3, 1],
]);
const C6 = makeGraph(6, [
  [1, 2],
  [2, 3],
  [3, 4],
  [4, 5],
  [5, 6],
  [6, 1],
]);
const C5 = makeGraph(5, [
  [1, 2],
  [2, 3],
  [3, 4],
  [4, 5],
  [5, 1],
]);
const STAR = makeGraph(5, [
  [1, 2],
  [1, 3],
  [1, 4],
  [1, 5],
]);
const P5 = makeGraph(5, [
  [1, 2],
  [2, 3],
  [3, 4],
  [4, 5],
]);
const K23 = makeGraph(5, [
  [1, 3],
  [1, 4],
  [1, 5],
  [2, 3],
  [2, 4],
  [2, 5],
]);

describe('9.1/9.2 验收数据：点色数 χ 与边色数 χ′', () => {
  it('K4：χ = 4，χ′ = 3', () => {
    // 任务清单里写「K4：χ = 3」，但 K4 的四个顶点两两相邻，点色数只能是 4；此处按数学事实断言。
    expect(chromaticNumber(K4)).toBe(4);
    expect(bruteChromatic(K4)).toBe(4);
    expect(bruteEdgeChromatic(K4)).toBe(3);
    expect(maxDegree(K4)).toBe(3);
    const run = runGreedyEdgeColoring(K4);
    expect(run.result.delta).toBe(3);
    expect(run.result.uses).toBe(3);
    expect(run.result.optimal).toBe(true);
  });

  it('K3：χ = 3，χ′ = 3', () => {
    expect(chromaticNumber(K3)).toBe(3);
    expect(bruteChromatic(K3)).toBe(3);
    expect(bruteEdgeChromatic(K3)).toBe(3);
    expect(maxDegree(K3)).toBe(2);
    expect(runGreedyEdgeColoring(K3).result.uses).toBe(3);
  });

  it('偶圈 C6：χ = 2，χ′ = 2 = Δ', () => {
    expect(chromaticNumber(C6)).toBe(2);
    expect(bruteChromatic(C6)).toBe(2);
    expect(bruteEdgeChromatic(C6)).toBe(2);
    expect(maxDegree(C6)).toBe(2);
    const run = runGreedyEdgeColoring(C6);
    expect(run.result.uses).toBe(2);
    expect(run.result.delta).toBe(2);
    expect(run.result.optimal).toBe(true);
  });

  it('奇圈 C5：χ = 3，χ′ = 3', () => {
    expect(chromaticNumber(C5)).toBe(3);
    expect(bruteChromatic(C5)).toBe(3);
    expect(bruteEdgeChromatic(C5)).toBe(3);
    const run = runGreedyEdgeColoring(C5);
    expect(run.result.uses).toBe(3);
    expect(run.result.delta).toBe(2);
    // 奇圈的边色数是 Δ + 1，贪心达到了 χ′，但 optimal（是否等于 Δ）为 false
    expect(run.result.optimal).toBe(false);
  });

  it('星 K1,4：χ = 2，χ′ = 4 = Δ', () => {
    expect(chromaticNumber(STAR)).toBe(2);
    expect(bruteChromatic(STAR)).toBe(2);
    expect(bruteEdgeChromatic(STAR)).toBe(4);
    expect(maxDegree(STAR)).toBe(4);
    const run = runGreedyEdgeColoring(STAR);
    expect(run.result.uses).toBe(4);
    expect(run.result.optimal).toBe(true);
  });

  it('路径 P5：χ = 2，χ′ = 2', () => {
    expect(chromaticNumber(P5)).toBe(2);
    expect(bruteChromatic(P5)).toBe(2);
    expect(bruteEdgeChromatic(P5)).toBe(2);
    expect(maxDegree(P5)).toBe(2);
    expect(runGreedyEdgeColoring(P5).result.uses).toBe(2);
  });

  it('二部图 K2,3：χ = 2，χ′ = 3 = Δ', () => {
    expect(chromaticNumber(K23)).toBe(2);
    expect(bruteChromatic(K23)).toBe(2);
    expect(bruteEdgeChromatic(K23)).toBe(3);
    expect(maxDegree(K23)).toBe(3);
    // 边色数 χ′ = 3 = Δ（二部图一定达到 Δ）；但贪心依赖边的顺序：
    // 图中顺序下贪心用了 Δ + 1 = 4 种，
    expect(runGreedyEdgeColoring(K23).result.uses).toBe(4);
    // 换成「先染完 v1 的三条边，再逆序染 v2 的三条边」就只要 Δ = 3 种
    const good = runGreedyEdgeColoring(K23, ['e1', 'e2', 'e3', 'e6', 'e5', 'e4']);
    expect(good.result.uses).toBe(3);
    expect(good.result.delta).toBe(3);
    expect(good.result.optimal).toBe(true);
    expect(isProperEdgeColoring(K23, good.result.colors).ok).toBe(true);
  });

  it('孤立点与空图', () => {
    const edgeless = makeGraph(4, []);
    expect(chromaticNumber(edgeless)).toBe(1);
    expect(maxDegree(edgeless)).toBe(0);
    expect(runGreedyColoring(edgeless).result.uses).toBe(1);
    expect(chromaticNumber(makeGraph(0, []))).toBe(0);
  });
});

// ---------- 精确着色 ----------

describe('exactColoring：回溯与暴力枚举交叉验证', () => {
  it('结果一定是正常顶点染色，且 χ 与暴力枚举一致（≤ 8 顶点，稀疏到稠密都覆盖）', () => {
    const rnd = makeRng(20241209);
    for (let t = 0; t < 200; t++) {
      const n = 2 + Math.floor(rnd() * 7); // 2..8
      const p = 0.1 + rnd() * 0.8;
      const g = randomGraph(rnd, n, p);
      const exact = exactColoring(g);
      const check = isProperVertexColoring(g, exact.colors);
      expect(check.ok).toBe(true);
      expect(exact.chi).toBe(bruteChromatic(g));
      expect(exact.chi).toBe(altChromatic(g));
      expect(new Set(Object.values(exact.colors)).size).toBe(exact.chi);
      expect(chromaticNumber(g)).toBe(exact.chi);
    }
  });

  it('较大的随机图（9..12 顶点）：与第二个独立实现交叉验证', () => {
    const rnd = makeRng(314159);
    for (let t = 0; t < 60; t++) {
      const n = 9 + Math.floor(rnd() * 4);
      const p = 0.2 + rnd() * 0.6;
      const g = randomGraph(rnd, n, p);
      const exact = exactColoring(g);
      expect(isProperVertexColoring(g, exact.colors).ok).toBe(true);
      expect(exact.chi).toBe(altChromatic(g));
    }
  });

  it('命名图：χ 与暴力枚举一致', () => {
    for (const g of [K3, K4, C5, C6, STAR, P5, K23]) {
      expect(chromaticNumber(g)).toBe(bruteChromatic(g));
    }
  });

  it('n > 14 时抛错', () => {
    const g = makeGraph(15, [[1, 2]]);
    expect(() => exactColoring(g)).toThrow();
    expect(() => chromaticNumber(g)).toThrow();
    try {
      chromaticNumber(g);
      expect.unreachable('应当抛错');
    } catch (err) {
      expect(String(err)).toContain('14');
    }
  });

  it('含自环时不存在正常顶点染色，抛错', () => {
    const g = makeGraph(3, [
      [1, 2],
      [2, 2],
    ]);
    expect(() => exactColoring(g)).toThrow();
  });

  it('图太大时贪心不做精确比较：optimal = false、chi = −1', () => {
    const g = makeGraph(15, [
      [1, 2],
      [2, 3],
      [3, 4],
    ]);
    const run = runGreedyColoring(g);
    expect(run.result.optimal).toBe(false);
    expect(run.result.chi).toBe(-1);
    expect(run.preconditions.some((p) => p.includes('未做精确比较'))).toBe(true);
    expect(run.steps[run.steps.length - 1].why).toContain('未做精确比较');
  });
});

// ---------- 贪心：顺序影响结果 ----------

/** 路径 2–4–3–1：图中顺序 1,2,3,4 会用 3 种颜色，度降序只用 2 种。 */
const ORDER_SENSITIVE = makeGraph(4, [
  [1, 3],
  [2, 4],
  [3, 4],
]);

describe('贪心着色：顺序影响用色数', () => {
  it('同一张图不同顺序用色数不同（compareColorings 至少有两个不同的 uses）', () => {
    const table = compareColorings(ORDER_SENSITIVE);
    expect(table.length).toBe(5);
    const uses = table.map((r) => r.uses);
    expect(new Set(uses).size).toBeGreaterThanOrEqual(2);
    // 具体值：图中顺序用 3 种，度降序用 2 种；χ = 2
    expect(greedyColoring(ORDER_SENSITIVE, [vid(1), vid(2), vid(3), vid(4)]).uses).toBe(3);
    expect(greedyColoring(ORDER_SENSITIVE, [vid(3), vid(4), vid(1), vid(2)]).uses).toBe(2);
    expect(chromaticNumber(ORDER_SENSITIVE)).toBe(2);
    for (const row of table) {
      expect(row.uses).toBe(greedyColoring(ORDER_SENSITIVE, row.order).uses);
    }
  });

  it('贪心结果一定合法；用色数 ≥ χ，≤ Δ + 1', () => {
    const rnd = makeRng(977);
    for (let t = 0; t < 40; t++) {
      const n = 2 + Math.floor(rnd() * 6);
      const g = randomGraph(rnd, n, 0.2 + rnd() * 0.4);
      const chi = chromaticNumber(g);
      for (const row of compareColorings(g)) {
        const res = greedyColoring(g, row.order);
        expect(isProperVertexColoring(g, res.colors).ok).toBe(true);
        expect(res.uses).toBeGreaterThanOrEqual(chi);
        expect(res.uses).toBeLessThanOrEqual(maxDegree(g) + 1);
      }
    }
  });

  it('runGreedyColoring 的 optimal / chi 反映贪心是否达到 χ', () => {
    const good = runGreedyColoring(ORDER_SENSITIVE, [vid(3), vid(4), vid(1), vid(2)]);
    expect(good.result.uses).toBe(2);
    expect(good.result.chi).toBe(2);
    expect(good.result.optimal).toBe(true);
    const bad = runGreedyColoring(ORDER_SENSITIVE, [vid(1), vid(2), vid(3), vid(4)]);
    expect(bad.result.uses).toBe(3);
    expect(bad.result.chi).toBe(2);
    expect(bad.result.optimal).toBe(false);
  });

  it('colorOrderings：5 种顺序都恰好覆盖全部顶点', () => {
    for (const g of [K4, C6, STAR, ORDER_SENSITIVE, K23]) {
      const orders = colorOrderings(g);
      expect(orders.map((o) => o.name)).toEqual(['natural', 'degree-desc', 'degree-asc', 'largest-first', 'smallest-last']);
      for (const o of orders) {
        expect(o.label.length).toBeGreaterThan(0);
        expect(new Set(o.order)).toEqual(new Set(allVertexIds(g)));
        expect(o.order.length).toBe(g.vertices.length);
      }
    }
  });

  it('贪心边着色：结果合法，用色数 ≥ Δ，不超过 2Δ − 1（贪心上界）', () => {
    const rnd = makeRng(4242);
    for (let t = 0; t < 40; t++) {
      const n = 3 + Math.floor(rnd() * 6);
      const g = randomGraph(rnd, n, 0.25 + rnd() * 0.4);
      if (g.edges.length === 0) continue;
      const delta = maxDegree(g);
      const res = greedyEdgeColoring(g, allEdgeIds(g));
      expect(isProperEdgeColoring(g, res.colors).ok).toBe(true);
      expect(res.uses).toBeGreaterThanOrEqual(delta);
      expect(res.uses).toBeLessThanOrEqual(2 * delta - 1);
    }
  });
});

// ---------- 合法性检查 ----------

describe('isProperVertexColoring / isProperEdgeColoring', () => {
  it('相邻边同色：ok = false，conflictVertices 是共享端点', () => {
    const g = makeGraph(3, [
      [1, 2],
      [2, 3],
    ]);
    const bad = isProperEdgeColoring(g, { e1: 1, e2: 1 });
    expect(bad.ok).toBe(false);
    expect(bad.reason.length).toBeGreaterThan(0);
    expect(bad.conflictVertices).toEqual([vid(2)]);
    expect(new Set(bad.conflictEdges)).toEqual(new Set(['e1', 'e2']));

    const good = isProperEdgeColoring(g, { e1: 1, e2: 2 });
    expect(good.ok).toBe(true);
  });

  it('相邻边同色（星）：两个叶子边同色只在中心冲突', () => {
    const bad = isProperEdgeColoring(STAR, { e1: 1, e2: 1, e3: 2, e4: 3 });
    expect(bad.ok).toBe(false);
    expect(bad.conflictVertices).toEqual([vid(1)]);
    expect(new Set(bad.conflictEdges)).toEqual(new Set(['e1', 'e2']));
  });

  it('相邻顶点同色：ok = false', () => {
    const g = makeGraph(3, [
      [1, 2],
      [2, 3],
    ]);
    const bad = isProperVertexColoring(g, { v1: 1, v2: 1, v3: 2 });
    expect(bad.ok).toBe(false);
    expect(new Set(bad.conflictVertices)).toEqual(new Set([vid(1), vid(2)]));
    expect(bad.conflictEdges).toEqual(['e1']);
    expect(isProperVertexColoring(g, { v1: 1, v2: 2, v3: 1 }).ok).toBe(true);
  });

  it('未着色 / 颜色编号不合法会被报告', () => {
    const g = makeGraph(2, [[1, 2]]);
    expect(isProperVertexColoring(g, { v1: 1 }).ok).toBe(false);
    expect(isProperVertexColoring(g, { v1: 0, v2: 1 }).ok).toBe(false);
    expect(isProperEdgeColoring(g, { e1: 1 }).ok).toBe(true);
    expect(isProperEdgeColoring(g, {}).ok).toBe(false);
  });

  it('自环：顶点与自身相邻 / 自环与自身相邻', () => {
    const g = makeGraph(2, [
      [1, 1],
      [1, 2],
    ]);
    expect(isProperVertexColoring(g, { v1: 1, v2: 2 }).ok).toBe(false);
    expect(isProperEdgeColoring(g, { e1: 1, e2: 2 }).ok).toBe(false);
  });
});

// ---------- 步骤完整性 ----------

describe('步骤：runGreedyColoring / runGreedyEdgeColoring', () => {
  it('顶点着色：步骤非空、每步有 title / why、末步用色数 = result.uses', () => {
    for (const g of [ORDER_SENSITIVE, C5, K4, STAR]) {
      const run = runGreedyColoring(g);
      expect(run.steps.length).toBeGreaterThan(0);
      expect(run.pseudocode.length).toBeGreaterThan(0);
      expect(run.preconditions.length).toBeGreaterThan(0);
      for (const s of run.steps) {
        expect(typeof s.title).toBe('string');
        expect(s.title.length).toBeGreaterThan(0);
        expect(typeof s.why).toBe('string');
        expect(s.why.length).toBeGreaterThan(0);
        expect(s.state?.table?.headers).toEqual(['顶点', '颜色', '禁用色集合']);
      }
      const last = run.steps[run.steps.length - 1];
      expect(usesInStep(last)).toBe(run.result.uses);
      expect(distinctLabelColors(last, 'vertexLabels')).toBe(run.result.uses);
      // 着色步骤数 = 顶点数（init + n 个着色 + done）
      expect(run.steps.length).toBe(g.vertices.length + 2);
    }
  });

  it('边着色：步骤非空、每步有 title / why、末步用色数 = result.uses', () => {
    for (const g of [K4, C5, STAR, K23]) {
      const run = runGreedyEdgeColoring(g);
      expect(run.steps.length).toBeGreaterThan(0);
      for (const s of run.steps) {
        expect(s.title.length).toBeGreaterThan(0);
        expect(s.why.length).toBeGreaterThan(0);
        expect(s.state?.table?.headers).toEqual(['边', '颜色', '禁用色集合']);
      }
      const last = run.steps[run.steps.length - 1];
      expect(usesInStep(last)).toBe(run.result.uses);
      expect(distinctLabelColors(last, 'edgeLabels')).toBe(run.result.uses);
      expect(run.steps.length).toBe(g.edges.length + 2);
    }
  });

  it('逐点着色：结果合法，且每步用色数单调不减', () => {
    const rnd = makeRng(31337);
    for (let t = 0; t < 20; t++) {
      const n = 3 + Math.floor(rnd() * 5);
      const g = randomGraph(rnd, n, 0.3 + rnd() * 0.4);
      const run = runGreedyColoring(g);
      expect(isProperVertexColoring(g, run.result.colors).ok).toBe(true);
      let prev = 0;
      for (const s of run.steps) {
        const cur = distinctLabelColors(s, 'vertexLabels');
        expect(cur).toBeGreaterThanOrEqual(prev);
        expect(usesInStep(s)).toBe(cur);
        prev = cur;
      }
      expect(prev).toBe(run.result.uses);
    }
  });

  it('逐边着色：结果合法，且每步用色数单调不减', () => {
    const rnd = makeRng(271828);
    for (let t = 0; t < 20; t++) {
      const n = 3 + Math.floor(rnd() * 5);
      const g = randomGraph(rnd, n, 0.35 + rnd() * 0.4);
      if (g.edges.length === 0) continue;
      const run = runGreedyEdgeColoring(g);
      expect(isProperEdgeColoring(g, run.result.colors).ok).toBe(true);
      let prev = 0;
      for (const s of run.steps) {
        const cur = distinctLabelColors(s, 'edgeLabels');
        expect(cur).toBeGreaterThanOrEqual(prev);
        expect(usesInStep(s)).toBe(cur);
        prev = cur;
      }
      expect(prev).toBe(run.result.uses);
      expect(run.result.delta).toBe(maxDegree(g));
      expect(run.result.optimal).toBe(run.result.uses === run.result.delta);
    }
  });

  it('着色步骤的标记与标签：current / visited / conflict，标签写颜色编号', () => {
    const run = runGreedyColoring(ORDER_SENSITIVE, [vid(1), vid(2), vid(3), vid(4)]);
    const colorSteps = run.steps.filter((s) => s.kind === 'color');
    expect(colorSteps.length).toBe(4);
    colorSteps.forEach((s, i) => {
      const v = run.result.order[i];
      expect(s.vertexMarks?.[v]).toContain('current');
      expect(s.vertexMarks?.[v]).toContain('visited');
      expect(s.vertexLabels?.[v]).toBe(String(run.result.colors[v]));
    });
    // 第 3 步（给 v3 着色）时，v1 已着色且与 v3 相邻，应标 conflict
    const third = colorSteps[2];
    expect(third.vertexMarks?.[vid(1)]).toContain('conflict');
    expect(third.vertexMarks?.[vid(1)]).toContain('visited');
  });

  it('边着色步骤：当前边与已着色边标记正确', () => {
    const run = runGreedyEdgeColoring(P5);
    const colorSteps = run.steps.filter((s) => s.kind === 'color');
    expect(colorSteps.length).toBe(P5.edges.length);
    colorSteps.forEach((s, i) => {
      const eid = P5.edges[i].id;
      expect(s.edgeMarks?.[eid]).toContain('current');
      expect(s.edgeMarks?.[eid]).toContain('visited');
      expect(s.edgeLabels?.[eid]).toBe(String(run.result.colors[eid]));
    });
  });

  it('未给出的顺序默认按图中顺序；多余的 / 重复的 / 不存在的 ID 被忽略', () => {
    const g = makeGraph(3, [
      [1, 2],
      [2, 3],
    ]);
    const run = runGreedyColoring(g);
    expect(run.result.order).toEqual(allVertexIds(g));
    const weird = greedyColoring(g, ['v2', 'v2', 'nope']);
    expect(weird.order).toEqual(['v2', 'v1', 'v3']);
    expect(isProperVertexColoring(g, weird.colors).ok).toBe(true);
    const weirdEdge = greedyEdgeColoring(g, ['e2', 'e2', 'nope']);
    expect(Object.keys(weirdEdge.colors).sort()).toEqual(['e1', 'e2']);
    expect(isProperEdgeColoring(g, weirdEdge.colors).ok).toBe(true);
  });
});
