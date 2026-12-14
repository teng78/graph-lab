import { describe, expect, it } from 'vitest';
import { emptyGraph, type EdgeId, type Graph, type VertexId } from '../src/core/graph';
import type { AlgorithmRun } from '../src/core/steps';
import { runMaxMatching } from '../src/core/algorithms/matching';
import {
  dominationNumber,
  edgeCoverNumber,
  edgeDominationNumber,
  independenceNumber,
  isDominatingSet,
  isEdgeCover,
  isEdgeDominatingSet,
  isIndependentSet,
  isMatching,
  isVertexCover,
  maxIndependentSet,
  maxIndependentSetSize,
  minDominatingSet,
  minEdgeCover,
  minVertexCover,
  runGreedyDominatingSet,
  runGreedyIndependentSet,
  runGreedyVertexCover,
  vertexCoverNumber,
} from '../src/core/algorithms/sets';

// ---------------------------------------------------------------------------
// 独立工具：构造图与暴力基准（全部不依赖被测实现）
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

function allVertexSubsets(g: Graph): VertexId[][] {
  const ids = g.vertices.map((v) => v.id);
  const out: VertexId[][] = [];
  for (let mask = 0; mask < 1 << ids.length; mask++) {
    const sub: VertexId[] = [];
    for (let i = 0; i < ids.length; i++) if (mask & (1 << i)) sub.push(ids[i]);
    out.push(sub);
  }
  return out;
}

function allEdgeSubsets(g: Graph): EdgeId[][] {
  const ids = g.edges.map((e) => e.id);
  const out: EdgeId[][] = [];
  for (let mask = 0; mask < 1 << ids.length; mask++) {
    const sub: EdgeId[] = [];
    for (let i = 0; i < ids.length; i++) if (mask & (1 << i)) sub.push(ids[i]);
    out.push(sub);
  }
  return out;
}

/** 暴力点独立数：枚举全部顶点子集，用边表逐条判断。 */
function bruteIndependenceNumber(g: Graph): number {
  let best = 0;
  for (const sub of allVertexSubsets(g)) {
    const inSet = new Set(sub);
    let ok = true;
    for (const e of g.edges) {
      if (inSet.has(e.u) && inSet.has(e.v)) {
        ok = false;
        break;
      }
    }
    if (ok && sub.length > best) best = sub.length;
  }
  return best;
}

/** 暴力点支配数：枚举全部顶点子集。 */
function bruteDominationNumber(g: Graph): number {
  let best = Infinity;
  for (const sub of allVertexSubsets(g)) {
    const inSet = new Set(sub);
    let ok = true;
    for (const v of g.vertices) {
      if (inSet.has(v.id)) continue;
      let dominated = false;
      for (const e of g.edges) {
        if (e.u === v.id && inSet.has(e.v)) dominated = true;
        else if (e.v === v.id && inSet.has(e.u)) dominated = true;
      }
      if (!dominated) {
        ok = false;
        break;
      }
    }
    if (ok && sub.length < best) best = sub.length;
  }
  return best;
}

/** 暴力最大匹配：回溯枚举所有匹配，与被测实现的位掩码 DP 完全独立。 */
function bruteMaxMatchingSize(g: Graph): number {
  const idx = new Map(g.vertices.map((v, i) => [v.id, i] as const));
  const edges = g.edges.filter((e) => e.u !== e.v);
  const used = new Set<number>();
  let best = 0;
  const rec = (k: number, count: number): void => {
    if (count > best) best = count;
    for (let i = k; i < edges.length; i++) {
      const a = idx.get(edges[i].u)!;
      const b = idx.get(edges[i].v)!;
      if (used.has(a) || used.has(b)) continue;
      used.add(a);
      used.add(b);
      rec(i + 1, count + 1);
      used.delete(a);
      used.delete(b);
    }
  };
  rec(0, 0);
  return best;
}

/** 暴力边覆盖数：枚举全部边子集。 */
function bruteEdgeCoverNumber(g: Graph): number {
  let best = Infinity;
  for (const sub of allEdgeSubsets(g)) {
    const covered = new Set<VertexId>();
    for (const eid of sub) {
      const e = g.edges.find((x) => x.id === eid)!;
      covered.add(e.u);
      covered.add(e.v);
    }
    if (covered.size !== g.vertices.length) continue;
    if (sub.length < best) best = sub.length;
  }
  return best;
}

/** 暴力边支配数：枚举全部边子集。 */
function bruteEdgeDominationNumber(g: Graph): number {
  let best = Infinity;
  for (const sub of allEdgeSubsets(g)) {
    const chosen = new Set(sub);
    const endpoints = new Set<VertexId>();
    for (const eid of sub) {
      const e = g.edges.find((x) => x.id === eid)!;
      endpoints.add(e.u);
      endpoints.add(e.v);
    }
    let ok = true;
    for (const e of g.edges) {
      if (chosen.has(e.id)) continue;
      if (endpoints.has(e.u) || endpoints.has(e.v)) continue;
      ok = false;
      break;
    }
    if (ok && sub.length < best) best = sub.length;
  }
  return best;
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
    expect(s.state!.vars).toBeDefined();
    expect(s.state!.vars!.length).toBeGreaterThan(0);
    expect(s.state!.table).toBeDefined();
    expect(s.vertexMarks).toBeDefined();
    expect(s.edgeMarks).toBeDefined();
  }
}

function ids(g: Graph, labels: number[]): VertexId[] {
  return labels.map((l) => `v${l}`);
}

function eids(g: Graph, indices: number[]): EdgeId[] {
  return indices.map((i) => g.edges[i].id);
}

// ---------------------------------------------------------------------------
// 手工样例：六个数
// ---------------------------------------------------------------------------

const K4 = (): Graph => makeGraph(4, [
  [1, 2],
  [1, 3],
  [1, 4],
  [2, 3],
  [2, 4],
  [3, 4],
]);

const P5 = (): Graph => makeGraph(5, [
  [1, 2],
  [2, 3],
  [3, 4],
  [4, 5],
]);

const STAR = (): Graph => makeGraph(5, [
  [1, 2],
  [1, 3],
  [1, 4],
  [1, 5],
]);

const C6 = (): Graph => makeGraph(6, [
  [1, 2],
  [2, 3],
  [3, 4],
  [4, 5],
  [5, 6],
  [6, 1],
]);

const C5 = (): Graph => makeGraph(5, [
  [1, 2],
  [2, 3],
  [3, 4],
  [4, 5],
  [5, 1],
]);

describe('完全图 K4', () => {
  it('α=1、β=3、γ=1、ρ=2、ν=2', () => {
    const g = K4();
    expect(independenceNumber(g)).toBe(1);
    expect(maxIndependentSetSize(g)).toBe(1);
    expect(vertexCoverNumber(g)).toBe(3);
    expect(dominationNumber(g)).toBe(1);
    expect(edgeCoverNumber(g)).toBe(2);
    expect(runMaxMatching(g).result.size).toBe(2);
  });

  it('边支配数 γ′ = 2（K4 的最小极大匹配有 2 条边）', () => {
    expect(edgeDominationNumber(K4())).toBe(2);
  });

  it('定理 8.2：α′ + β′ = ν(G)（阶）', () => {
    const g = K4();
    expect(runMaxMatching(g).result.size + edgeCoverNumber(g)).toBe(g.vertices.length);
  });
});

describe('路径 P5（1-2-3-4-5）', () => {
  it('α=3、β=2、γ=2', () => {
    const g = P5();
    expect(independenceNumber(g)).toBe(3);
    expect(vertexCoverNumber(g)).toBe(2);
    expect(dominationNumber(g)).toBe(2);
  });

  it('ρ = 3、γ′ = 2', () => {
    const g = P5();
    expect(edgeCoverNumber(g)).toBe(3);
    expect(edgeDominationNumber(g)).toBe(2);
  });

  it('精确集合本身合法且达到最优值', () => {
    const g = P5();
    const mis = maxIndependentSet(g);
    expect(isIndependentSet(g, mis).ok).toBe(true);
    expect(mis.length).toBe(3);

    const mvc = minVertexCover(g);
    expect(isVertexCover(g, mvc).ok).toBe(true);
    expect(mvc.length).toBe(2);

    const mds = minDominatingSet(g);
    expect(isDominatingSet(g, mds).ok).toBe(true);
    expect(mds.length).toBe(2);

    const mec = minEdgeCover(g);
    expect(isEdgeCover(g, mec).ok).toBe(true);
    expect(mec.length).toBe(3);
  });
});

describe('星 K1,4', () => {
  it('α=4、β=1、γ=1、ρ=4', () => {
    const g = STAR();
    expect(independenceNumber(g)).toBe(4);
    expect(vertexCoverNumber(g)).toBe(1);
    expect(dominationNumber(g)).toBe(1);
    expect(edgeCoverNumber(g)).toBe(4);
  });

  it('边支配数 γ′ = 1（星上任意一条边都是极大匹配）', () => {
    expect(edgeDominationNumber(STAR())).toBe(1);
  });
});

describe('圈 C6 与 C5', () => {
  it('C6：α=3、β=3、γ=2', () => {
    const g = C6();
    expect(independenceNumber(g)).toBe(3);
    expect(vertexCoverNumber(g)).toBe(3);
    expect(dominationNumber(g)).toBe(2);
  });

  it('C5：α=2、β=3、γ=2', () => {
    const g = C5();
    expect(independenceNumber(g)).toBe(2);
    expect(vertexCoverNumber(g)).toBe(3);
    expect(dominationNumber(g)).toBe(2);
  });

  it('C6：ρ=3、γ′=2；C5：ρ=3、γ′=2', () => {
    expect(edgeCoverNumber(C6())).toBe(3);
    expect(edgeDominationNumber(C6())).toBe(2);
    expect(edgeCoverNumber(C5())).toBe(3);
    expect(edgeDominationNumber(C5())).toBe(2);
  });
});

describe('定理 8.8：α + β = ν(G)（阶）', () => {
  it('随机图上恒成立（40 组）', () => {
    const rnd = makeRng(20260801);
    for (let t = 0; t < 40; t++) {
      const n = 2 + Math.floor(rnd() * 9);
      const g = randomGraph(rnd, n, 0.2 + rnd() * 0.5);
      expect(vertexCoverNumber(g)).toBe(n - independenceNumber(g));
    }
  });

  it('最大点独立集的补集就是最小点覆盖集', () => {
    const rnd = makeRng(20260802);
    for (let t = 0; t < 20; t++) {
      const n = 3 + Math.floor(rnd() * 6);
      const g = randomGraph(rnd, n, 0.3 + rnd() * 0.4);
      const mis = new Set(maxIndependentSet(g));
      const complement = g.vertices.filter((v) => !mis.has(v.id)).map((v) => v.id);
      expect(isVertexCover(g, complement).ok).toBe(true);
      expect(complement.length).toBe(vertexCoverNumber(g));
      expect(new Set(minVertexCover(g)).size).toBe(vertexCoverNumber(g));
    }
  });
});

// ---------------------------------------------------------------------------
// 性质校验
// ---------------------------------------------------------------------------

describe('isIndependentSet', () => {
  it('空集是点独立集', () => {
    const r = isIndependentSet(P5(), []);
    expect(r.ok).toBe(true);
    expect(r.conflictEdges).toEqual([]);
  });

  it('含冲突的集合返回 ok:false 且 conflictEdges 正确', () => {
    const g = P5(); // e1=12 e2=23 e3=34 e4=45
    const r = isIndependentSet(g, ids(g, [1, 2, 4]));
    expect(r.ok).toBe(false);
    expect(r.conflictEdges).toEqual([g.edges[0].id]);
    expect(r.reason).toContain('1–2');

    const r2 = isIndependentSet(g, ids(g, [2, 3, 4, 5]));
    expect(r2.ok).toBe(false);
    expect(r2.conflictEdges).toEqual([g.edges[1].id, g.edges[2].id, g.edges[3].id]);

    expect(isIndependentSet(g, ids(g, [1, 3, 5])).ok).toBe(true);
  });

  it('不存在的顶点会被拒绝', () => {
    const r = isIndependentSet(P5(), ['v99']);
    expect(r.ok).toBe(false);
    expect(r.reason).toContain('v99');
  });

  it('带自环的顶点不能进入点独立集', () => {
    const g = makeGraph(3, [
      [1, 1],
      [1, 2],
    ]);
    expect(isIndependentSet(g, ids(g, [1])).ok).toBe(false);
    expect(isIndependentSet(g, ids(g, [2])).ok).toBe(true);
  });
});

describe('isVertexCover', () => {
  it('未覆盖的边出现在 uncoveredEdges 里', () => {
    const g = P5();
    const r = isVertexCover(g, ids(g, [2]));
    expect(r.ok).toBe(false);
    expect(r.uncoveredEdges).toEqual([g.edges[2].id, g.edges[3].id]);
    expect(isVertexCover(g, ids(g, [2, 4])).ok).toBe(true);
    expect(isVertexCover(g, g.vertices.map((v) => v.id)).ok).toBe(true);
  });
});

describe('isEdgeCover', () => {
  it('未覆盖的顶点出现在 uncoveredVertices 里', () => {
    const g = P5();
    const r = isEdgeCover(g, eids(g, [0]));
    expect(r.ok).toBe(false);
    expect(r.uncoveredVertices).toEqual(['v3', 'v4', 'v5']);
    expect(isEdgeCover(g, eids(g, [0, 2, 3])).ok).toBe(true);
  });

  it('空边集在非空图上不是边覆盖集', () => {
    expect(isEdgeCover(P5(), []).ok).toBe(false);
  });
});

describe('isDominatingSet', () => {
  it('未支配的顶点出现在 uncoveredVertices 里', () => {
    const g = P5();
    const r = isDominatingSet(g, ids(g, [2]));
    expect(r.ok).toBe(false);
    expect(r.uncoveredVertices).toEqual(['v4', 'v5']);
    expect(isDominatingSet(g, ids(g, [2, 4])).ok).toBe(true);
  });

  it('孤立点只有自己被选入时才被支配', () => {
    const g = makeGraph(3, [[1, 2]]);
    const r = isDominatingSet(g, ids(g, [1]));
    expect(r.ok).toBe(false);
    expect(r.uncoveredVertices).toEqual(['v3']);
    expect(isDominatingSet(g, ids(g, [1, 3])).ok).toBe(true);
  });
});

describe('isEdgeDominatingSet', () => {
  it('不相邻的未选边出现在 uncoveredEdges 里', () => {
    const g = P5(); // e1=12 e2=23 e3=34 e4=45
    const r = isEdgeDominatingSet(g, eids(g, [0]));
    expect(r.ok).toBe(false);
    expect(r.uncoveredEdges).toEqual([g.edges[2].id, g.edges[3].id]);
    expect(isEdgeDominatingSet(g, eids(g, [0, 2])).ok).toBe(true);
  });

  it('空边集在有边的图上不是边支配集；无边图上空洞成立', () => {
    expect(isEdgeDominatingSet(P5(), []).ok).toBe(false);
    expect(isEdgeDominatingSet(makeGraph(3, []), []).ok).toBe(true);
  });
});

describe('isMatching（边独立集）', () => {
  it('共端点的边被标为冲突', () => {
    const g = P5();
    const r = isMatching(g, eids(g, [0, 1]));
    expect(r.ok).toBe(false);
    expect(r.conflictEdges).toEqual([g.edges[1].id]);
    expect(r.reason).toContain('2');
    expect(isMatching(g, eids(g, [0, 2])).ok).toBe(true);
  });

  it('自环与重复边都被拒绝', () => {
    const g = makeGraph(3, [
      [1, 1],
      [1, 2],
      [1, 2],
    ]);
    expect(isMatching(g, [g.edges[0].id]).ok).toBe(false);
    expect(isMatching(g, [g.edges[1].id, g.edges[2].id]).ok).toBe(false);
    expect(isMatching(g, [g.edges[1].id]).ok).toBe(true);
  });
});

// ---------------------------------------------------------------------------
// 孤立点与规模上限
// ---------------------------------------------------------------------------

describe('孤立点', () => {
  it('有孤立点时 edgeCoverNumber 为 Infinity', () => {
    const g = makeGraph(4, [
      [1, 2],
      [2, 3],
    ]);
    expect(edgeCoverNumber(g)).toBe(Infinity);
    expect(() => minEdgeCover(g)).toThrow();
  });

  it('孤立点不影响点支配数', () => {
    const g = makeGraph(4, [
      [1, 2],
      [2, 3],
    ]);
    expect(dominationNumber(g)).toBe(2);
    const mds = minDominatingSet(g);
    expect(isDominatingSet(g, mds).ok).toBe(true);
    expect(mds).toContain('v4');
  });

  it('孤立点不影响点独立数与点覆盖数的补集关系', () => {
    const g = makeGraph(4, [
      [1, 2],
      [2, 3],
    ]);
    expect(independenceNumber(g)).toBe(3);
    expect(vertexCoverNumber(g)).toBe(1);
  });
});

describe('规模上限', () => {
  it('顶点数超过 20 时精确算法抛出「图太大，请用贪心」', () => {
    const g = makeGraph(21, [[1, 2]]);
    expect(() => independenceNumber(g)).toThrow('图太大，请用贪心');
    expect(() => maxIndependentSet(g)).toThrow('图太大，请用贪心');
    expect(() => minVertexCover(g)).toThrow('图太大，请用贪心');
    expect(() => minDominatingSet(g)).toThrow('图太大，请用贪心');
    expect(() => edgeCoverNumber(g)).toThrow('图太大，请用贪心');
    expect(() => edgeDominationNumber(g)).toThrow('图太大，请用贪心');
  });

  it('贪心在大图上仍可运行，optimal 记为 false', () => {
    const g = makeGraph(21, [
      [1, 2],
      [2, 3],
      [3, 4],
    ]);
    const run = runGreedyIndependentSet(g);
    expect(run.result.optimal).toBe(false);
    expect(isIndependentSet(g, run.result.set).ok).toBe(true);
    checkRun(run);
  });
});

// ---------------------------------------------------------------------------
// 贪心算法
// ---------------------------------------------------------------------------

describe('贪心：最大点独立集的近似算法（算法 8.3）', () => {
  it('步骤非空且每步都有 title / why / 变量表', () => {
    checkRun(runGreedyIndependentSet(P5()));
    checkRun(runGreedyIndependentSet(C6()));
    checkRun(runGreedyIndependentSet(STAR()));
  });

  it('结果满足点独立集性质', () => {
    const rnd = makeRng(20260803);
    for (let t = 0; t < 20; t++) {
      const n = 3 + Math.floor(rnd() * 6);
      const g = randomGraph(rnd, n, 0.2 + rnd() * 0.5, true);
      const run = runGreedyIndependentSet(g);
      expect(isIndependentSet(g, run.result.set).ok).toBe(true);
      expect(run.result.size).toBe(run.result.set.length);
      expect(run.result.size).toBeLessThanOrEqual(independenceNumber(g));
      expect(run.result.optimal).toBe(run.result.size === independenceNumber(g));
    }
  });

  it('P5 上贪心恰好最优（|I| = α = 3）', () => {
    const run = runGreedyIndependentSet(P5());
    expect(run.result.size).toBe(3);
    expect(run.result.optimal).toBe(true);
  });

  it('存在贪心非最优的图', () => {
    const g = makeGraph(7, [
      [1, 2],
      [1, 6],
      [1, 7],
      [2, 3],
      [2, 4],
      [2, 5],
      [2, 6],
      [2, 7],
      [3, 4],
      [3, 5],
      [4, 5],
      [4, 6],
      [4, 7],
      [5, 7],
    ]);
    const run = runGreedyIndependentSet(g);
    expect(isIndependentSet(g, run.result.set).ok).toBe(true);
    expect(run.result.size).toBeLessThan(bruteIndependenceNumber(g));
    expect(run.result.optimal).toBe(false);
  });

  it('步骤里出现「选择 / 加入 / 删除」三类关键步骤', () => {
    const run = runGreedyIndependentSet(P5());
    const kinds = run.steps.map((s) => s.kind);
    expect(kinds).toContain('select');
    expect(kinds).toContain('add');
    expect(kinds).toContain('remove');
    expect(kinds[kinds.length - 1]).toBe('done');
  });
});

describe('贪心：最小点覆盖集的近似算法（算法 8.4）', () => {
  it('步骤非空且每步都有 title / why / 变量表', () => {
    checkRun(runGreedyVertexCover(P5()));
    checkRun(runGreedyVertexCover(K4()));
    checkRun(runGreedyVertexCover(STAR()));
  });

  it('结果满足点覆盖集性质', () => {
    const rnd = makeRng(20260804);
    for (let t = 0; t < 20; t++) {
      const n = 3 + Math.floor(rnd() * 6);
      const g = randomGraph(rnd, n, 0.2 + rnd() * 0.5, true);
      const run = runGreedyVertexCover(g);
      expect(isVertexCover(g, run.result.set).ok).toBe(true);
      expect(run.result.size).toBe(run.result.set.length);
      expect(run.result.size).toBeGreaterThanOrEqual(vertexCoverNumber(g));
      expect(run.result.optimal).toBe(run.result.size === vertexCoverNumber(g));
    }
  });

  it('K4 上贪心非最优（|C| = 4 > β = 3）', () => {
    const run = runGreedyVertexCover(K4());
    expect(isVertexCover(K4(), run.result.set).ok).toBe(true);
    expect(run.result.size).toBe(4);
    expect(run.result.optimal).toBe(false);
  });

  it('边序不同会让 P5 上的贪心更差（|C| = 4 > β = 2）', () => {
    const g = makeGraph(5, [
      [2, 3],
      [1, 2],
      [3, 4],
      [4, 5],
    ]);
    const run = runGreedyVertexCover(g);
    expect(isVertexCover(g, run.result.set).ok).toBe(true);
    expect(run.result.size).toBe(4);
    expect(run.result.optimal).toBe(false);
  });
});

describe('贪心：最小点支配集的近似算法（算法 8.5）', () => {
  it('步骤非空且每步都有 title / why / 变量表', () => {
    checkRun(runGreedyDominatingSet(P5()));
    checkRun(runGreedyDominatingSet(C6()));
    checkRun(runGreedyDominatingSet(STAR()));
  });

  it('结果满足点支配集性质', () => {
    const rnd = makeRng(20260805);
    for (let t = 0; t < 20; t++) {
      const n = 3 + Math.floor(rnd() * 6);
      const g = randomGraph(rnd, n, 0.2 + rnd() * 0.5, true);
      const run = runGreedyDominatingSet(g);
      expect(isDominatingSet(g, run.result.set).ok).toBe(true);
      expect(run.result.size).toBe(run.result.set.length);
      expect(run.result.size).toBeGreaterThanOrEqual(dominationNumber(g));
      expect(run.result.optimal).toBe(run.result.size === dominationNumber(g));
    }
  });

  it('P5 上贪心恰好最优（|D| = γ = 2）', () => {
    const run = runGreedyDominatingSet(P5());
    expect(run.result.size).toBe(2);
    expect(run.result.optimal).toBe(true);
  });

  it('存在贪心非最优的图', () => {
    const g = makeGraph(6, [
      [1, 2],
      [1, 5],
      [1, 6],
      [2, 3],
      [2, 4],
    ]);
    const run = runGreedyDominatingSet(g);
    expect(isDominatingSet(g, run.result.set).ok).toBe(true);
    expect(run.result.size).toBe(3);
    expect(dominationNumber(g)).toBe(2);
    expect(run.result.optimal).toBe(false);
  });
});

// ---------------------------------------------------------------------------
// 精确性：与暴力枚举对照
// ---------------------------------------------------------------------------

describe('精确性：与暴力枚举对照', () => {
  it('6~8 个顶点的随机图：maxIndependentSet 确实最大（40 组）', () => {
    const rnd = makeRng(20260806);
    for (let t = 0; t < 40; t++) {
      const n = 6 + Math.floor(rnd() * 3);
      const g = randomGraph(rnd, n, 0.15 + rnd() * 0.45);
      const mis = maxIndependentSet(g);
      expect(isIndependentSet(g, mis).ok).toBe(true);
      expect(mis.length).toBe(bruteIndependenceNumber(g));
      expect(independenceNumber(g)).toBe(bruteIndependenceNumber(g));
      expect(maxIndependentSetSize(g)).toBe(bruteIndependenceNumber(g));
    }
  });

  it('6~8 个顶点的随机图：点覆盖数与点支配数正确（40 组）', () => {
    const rnd = makeRng(20260807);
    for (let t = 0; t < 40; t++) {
      const n = 6 + Math.floor(rnd() * 3);
      const g = randomGraph(rnd, n, 0.15 + rnd() * 0.45);
      const mvc = minVertexCover(g);
      expect(isVertexCover(g, mvc).ok).toBe(true);
      expect(mvc.length).toBe(g.vertices.length - bruteIndependenceNumber(g));

      const mds = minDominatingSet(g);
      expect(isDominatingSet(g, mds).ok).toBe(true);
      expect(mds.length).toBe(bruteDominationNumber(g));
      expect(dominationNumber(g)).toBe(bruteDominationNumber(g));
    }
  });

  it('随机图：边覆盖数与边支配数正确（30 组，含与最大匹配的交叉验证）', () => {
    const rnd = makeRng(20260808);
    let checked = 0;
    for (let t = 0; t < 60 && checked < 30; t++) {
      const n = 4 + Math.floor(rnd() * 3);
      const g = randomGraph(rnd, n, 0.3 + rnd() * 0.4);
      if (g.edges.length > 15) continue;
      const nu = bruteMaxMatchingSize(g);
      expect(runMaxMatching(g).result.size).toBe(nu);
      expect(edgeDominationNumber(g)).toBe(bruteEdgeDominationNumber(g));
      if (g.vertices.some((v) => !g.edges.some((e) => e.u === v.id || e.v === v.id))) {
        expect(edgeCoverNumber(g)).toBe(Infinity);
        continue;
      }
      expect(edgeCoverNumber(g)).toBe(n - nu);
      expect(edgeCoverNumber(g)).toBe(bruteEdgeCoverNumber(g));
      const mec = minEdgeCover(g);
      expect(isEdgeCover(g, mec).ok).toBe(true);
      expect(mec.length).toBe(n - nu);
      checked++;
    }
    expect(checked).toBeGreaterThan(0);
  });

  it('含自环与重边的随机图：各校验器与精确值仍然自洽（30 组）', () => {
    const rnd = makeRng(20260809);
    for (let t = 0; t < 30; t++) {
      const n = 3 + Math.floor(rnd() * 5);
      const g = randomGraph(rnd, n, 0.3 + rnd() * 0.3, true);
      if (g.edges.length > 0 && rnd() < 0.4) {
        const e = g.edges[Math.floor(rnd() * g.edges.length)];
        g.edges.push({ id: `x${t}`, u: e.u, v: e.v, w: 1 });
      }
      const mis = maxIndependentSet(g);
      expect(isIndependentSet(g, mis).ok).toBe(true);
      expect(mis.length).toBe(bruteIndependenceNumber(g));

      const mvc = minVertexCover(g);
      expect(isVertexCover(g, mvc).ok).toBe(true);
      expect(mvc.length).toBe(g.vertices.length - bruteIndependenceNumber(g));

      const mds = minDominatingSet(g);
      expect(isDominatingSet(g, mds).ok).toBe(true);
      expect(mds.length).toBe(bruteDominationNumber(g));
    }
  });

  it('所有随机用例的贪心步骤都能独立渲染（步骤质量）', () => {
    const rnd = makeRng(20260810);
    for (let t = 0; t < 10; t++) {
      const n = 2 + Math.floor(rnd() * 6);
      const g = randomGraph(rnd, n, 0.4, true);
      checkRun(runGreedyIndependentSet(g));
      checkRun(runGreedyVertexCover(g));
      checkRun(runGreedyDominatingSet(g));
    }
  });
});
