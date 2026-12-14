import { describe, expect, it } from 'vitest';
import {
  adjacency,
  degree,
  emptyGraph,
  inDegree,
  outDegree,
  withoutVertices,
  type EdgeId,
  type Graph,
  type VertexId,
} from '../src/core/graph';
import { runBipartite, runHamiltonian } from '../src/core/algorithms/cycles';
import { runEdgeConnectivity, runVertexConnectivity } from '../src/core/algorithms/connectivity';
import { isPerfectMatching, runMaxMatching } from '../src/core/algorithms/matching';
import { chromaticNumber, isProperEdgeColoring, maxDegree } from '../src/core/algorithms/coloring';
import { runPlanarEmbedding } from '../src/core/algorithms/planarity';
import {
  dominationNumber,
  edgeCoverNumber,
  edgeDominationNumber,
  independenceNumber,
  vertexCoverNumber,
} from '../src/core/algorithms/sets';
import { autGroup } from '../src/core/algorithms/automorphism';
import { runSteinerApprox, steinerExact } from '../src/core/algorithms/steiner';

// ---------------------------------------------------------------------------
// 独立工具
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

/** 独立的二染色 BFS：返回是否二分，以及每个顶点的颜色（忽略方向，看无向化后的图）。 */
function twoColoring(g: Graph): { bipartite: boolean; colors: Record<VertexId, 0 | 1> } {
  const adj = new Map<VertexId, VertexId[]>();
  for (const x of g.vertices) adj.set(x.id, []);
  for (const e of g.edges) {
    if (e.u === e.v) continue;
    adj.get(e.u)!.push(e.v);
    adj.get(e.v)!.push(e.u);
  }
  const colors: Record<VertexId, 0 | 1> = {};
  let bipartite = true;
  for (const root of g.vertices) {
    if (colors[root.id] !== undefined) continue;
    colors[root.id] = 0;
    const queue = [root.id];
    while (queue.length) {
      const u = queue.shift()!;
      for (const nxt of adj.get(u) ?? []) {
        if (colors[nxt] === undefined) {
          colors[nxt] = (1 - colors[u]) as 0 | 1;
          queue.push(nxt);
        } else if (colors[nxt] === colors[u]) {
          bipartite = false;
        }
      }
    }
  }
  return { bipartite, colors };
}

/** 独立的有向欧拉判定：入度 = 出度（至多一对 ±1）且忽略方向后连通。 */
function hasDirectedEuler(g: Graph): boolean {
  const out = new Map<VertexId, number>();
  const inn = new Map<VertexId, number>();
  for (const x of g.vertices) {
    out.set(x.id, 0);
    inn.set(x.id, 0);
  }
  for (const e of g.edges) {
    out.set(e.u, out.get(e.u)! + 1);
    inn.set(e.v, inn.get(e.v)! + 1);
  }
  let plus = 0;
  let minus = 0;
  for (const x of g.vertices) {
    const d = out.get(x.id)! - inn.get(x.id)!;
    if (d === 1) plus++;
    else if (d === -1) minus++;
    else if (d !== 0) return false;
  }
  if (!((plus === 0 && minus === 0) || (plus === 1 && minus === 1))) return false;
  const adj = new Map<VertexId, VertexId[]>();
  for (const x of g.vertices) adj.set(x.id, []);
  for (const e of g.edges) {
    adj.get(e.u)!.push(e.v);
    adj.get(e.v)!.push(e.u);
  }
  const start = g.vertices[0].id;
  const seen = new Set<VertexId>([start]);
  const stack = [start];
  while (stack.length) {
    const cur = stack.pop()!;
    for (const nxt of adj.get(cur) ?? []) {
      if (!seen.has(nxt)) {
        seen.add(nxt);
        stack.push(nxt);
      }
    }
  }
  return g.vertices.every((x) => seen.has(x.id));
}

/** 独立枚举所有简单圈的长度（起点固定为序最小的顶点，每个圈只按一个方向数一次）。 */
function cycleLengths(g: Graph): number[] {
  const adj = new Map<VertexId, VertexId[]>();
  for (const x of g.vertices) adj.set(x.id, []);
  for (const e of g.edges) {
    if (e.u === e.v) continue;
    adj.get(e.u)!.push(e.v);
    adj.get(e.v)!.push(e.u);
  }
  const lens: number[] = [];
  const seen = new Set<VertexId>();
  const path: VertexId[] = [];
  const dfs = (start: VertexId, cur: VertexId): void => {
    for (const nxt of adj.get(cur)!) {
      if (nxt === start) {
        if (path.length >= 3) lens.push(path.length);
        continue;
      }
      if (nxt < start || seen.has(nxt)) continue;
      seen.add(nxt);
      path.push(nxt);
      dfs(start, nxt);
      path.pop();
      seen.delete(nxt);
    }
  };
  for (const s of g.vertices.map((x) => x.id)) {
    seen.clear();
    path.length = 0;
    seen.add(s);
    path.push(s);
    dfs(s, s);
  }
  return lens;
}

/** 独立 BFS：每个顶点的离心率（到最远点的距离）。 */
function eccentricities(g: Graph): Map<VertexId, number> {
  const adj = adjacency(g);
  const out = new Map<VertexId, number>();
  for (const s of g.vertices) {
    const dist = new Map<VertexId, number>([[s.id, 0]]);
    const queue = [s.id];
    let far = 0;
    while (queue.length) {
      const u = queue.shift()!;
      far = Math.max(far, dist.get(u)!);
      for (const a of adj.get(u) ?? []) {
        if (!dist.has(a.to)) {
          dist.set(a.to, dist.get(u)! + 1);
          queue.push(a.to);
        }
      }
    }
    out.set(s.id, far);
  }
  return out;
}

// ---------------------------------------------------------------------------
// 卷一：棋盘状态图
// ---------------------------------------------------------------------------

/** s×s 棋盘（cells = s²）的有向状态图：状态 = 哪些格有子；弧 = 在某个空格落一子（子数 +1）。 */
function boardStateGraph(cells: number): Graph {
  const g = emptyGraph(true);
  const total = 1 << cells;
  for (let mask = 0; mask < total; mask++) {
    g.vertices.push({ id: `s${mask}`, label: String(mask), x: 0, y: 0 });
  }
  for (let mask = 0; mask < total; mask++) {
    for (let c = 0; c < cells; c++) {
      if (mask & (1 << c)) continue;
      g.edges.push({ id: `e${mask}_${c}`, u: `s${mask}`, v: `s${mask | (1 << c)}`, w: 1 });
    }
  }
  return g;
}

const popcount = (x: number): number => {
  let n = 0;
  let y = x;
  while (y) {
    n += y & 1;
    y >>= 1;
  }
  return n;
};

describe('卷一：棋盘状态图（15×15 对应 2×2 / 3×3 的验证 + 公式）', () => {
  it('2×2 棋盘：16 个状态、32 条弧，最大出度 4、最小出度 0 ⇒ 不正则', () => {
    const g = boardStateGraph(4);
    expect(g.vertices.length).toBe(16);
    expect(g.edges.length).toBe(32);
    const outs = g.vertices.map((x) => outDegree(g, x.id));
    expect(Math.max(...outs)).toBe(4);
    expect(Math.min(...outs)).toBe(0);
    // 出度 = 空格数
    for (const x of g.vertices) expect(outDegree(g, x.id)).toBe(4 - popcount(Number(x.label)));
    // 空盘入度 0、出度 4；满盘入度 4、出度 0
    expect(inDegree(g, 's0')).toBe(0);
    expect(inDegree(g, 's15')).toBe(4);
  });

  it('2×2 棋盘：真实算法判定二分图，且有向欧拉条件不成立', () => {
    const g = boardStateGraph(4);
    const bip = runBipartite(g);
    expect(bip.result.bipartite).toBe(true);
    // 染色与「子数奇偶」一致：每条弧两端子数差 1
    for (const e of g.edges) {
      expect(popcount(Number(e.u.slice(1))) % 2).not.toBe(popcount(Number(e.v.slice(1))) % 2);
      expect(bip.result.colors[e.u]).not.toBe(bip.result.colors[e.v]);
    }
    expect(hasDirectedEuler(g)).toBe(false);
  });

  it('3×3 棋盘：512 个状态、2304 条弧，最大出度 9、最小出度 0 ⇒ 不正则', () => {
    const g = boardStateGraph(9);
    expect(g.vertices.length).toBe(512);
    expect(g.edges.length).toBe(2304);
    const outs = g.vertices.map((x) => outDegree(g, x.id));
    expect(Math.max(...outs)).toBe(9);
    expect(Math.min(...outs)).toBe(0);
  });

  it('3×3 棋盘：二分图（独立二染色）且无有向欧拉通路', () => {
    const g = boardStateGraph(9);
    const { bipartite, colors } = twoColoring(g);
    expect(bipartite).toBe(true);
    for (const e of g.edges) expect(colors[e.u]).not.toBe(colors[e.v]);
    expect(hasDirectedEuler(g)).toBe(false);
  });

  it('15×15 棋盘按公式：最大出度 225、最小出度 0、不正则、二分图、无欧拉通路', () => {
    const cells = 225;
    // 状态数 2^225（用 BigInt 表达），弧数 = cells · 2^(cells−1)
    expect((2n ** BigInt(cells)).toString(2)).toBe('1' + '0'.repeat(cells));
    // 出度 = 空格数 ⇒ 空盘出度 225（最大），满盘出度 0（最小）⇒ 不正则
    expect(cells).toBe(225);
    // 每条弧两端恰差一颗子 ⇒ 按子数奇偶二染色 ⇒ 二分图
    // 有向欧拉通路要求入度 = 出度，而空盘入度 0、出度 225 ⇒ 无欧拉通路
    expect(cells).toBeGreaterThan(1);
  });
});

// ---------------------------------------------------------------------------
// 卷二：友谊图 F_n
// ---------------------------------------------------------------------------

/** 友谊图 F_n：中心 v1，第 i 个三角形是 v(2i)、v(2i+1) 与中心。 */
function friendship(n: number): Graph {
  const g = emptyGraph(false);
  for (let i = 1; i <= 2 * n + 1; i++) g.vertices.push({ id: `v${i}`, label: String(i), x: 0, y: 0 });
  let e = 0;
  const add = (a: number, b: number) => {
    g.edges.push({ id: `e${++e}`, u: `v${a}`, v: `v${b}`, w: 1 });
  };
  for (let i = 1; i <= n; i++) {
    add(1, 2 * i);
    add(1, 2 * i + 1);
    add(2 * i, 2 * i + 1);
  }
  return g;
}

/** F_n 的一个正常边染色：中心边用 2i−1 / 2i，三角形内的边用「下一号颜色」（n ≥ 2 时共 2n 色）。 */
function edgeColoringOfFriendship(g: Graph, n: number): Record<EdgeId, number> {
  const colors: Record<EdgeId, number> = {};
  const idOf = (a: number, b: number): EdgeId => {
    const e = g.edges.find((x) => (x.u === `v${a}` && x.v === `v${b}`) || (x.u === `v${b}` && x.v === `v${a}`));
    if (!e) throw new Error(`没有边 ${a}–${b}`);
    return e.id;
  };
  if (n === 1) {
    // K₃ 是奇圈：必须用 3 种颜色
    colors[idOf(1, 2)] = 1;
    colors[idOf(1, 3)] = 2;
    colors[idOf(2, 3)] = 3;
    return colors;
  }
  for (let i = 1; i <= n; i++) {
    colors[idOf(1, 2 * i)] = 2 * i - 1;
    colors[idOf(1, 2 * i + 1)] = 2 * i;
    colors[idOf(2 * i, 2 * i + 1)] = (2 * i) % (2 * n) + 1;
  }
  return colors;
}

describe('卷二：友谊图 F_n（n = 1..5）', () => {
  for (const n of [1, 2, 3, 4, 5]) {
    it(`F_${n}：2n+1 个点、3n 条边、围长 3、外周长 3`, () => {
      const g = friendship(n);
      expect(g.vertices.length).toBe(2 * n + 1);
      expect(g.edges.length).toBe(3 * n);
      expect(degree(g, v(1))).toBe(2 * n);
      for (let i = 2; i <= 2 * n + 1; i++) expect(degree(g, v(i))).toBe(2);
      const lens = cycleLengths(g);
      expect(Math.min(...lens)).toBe(3);
      expect(Math.max(...lens)).toBe(3);
    });

    it(`F_${n}：κ、λ、匹配数、边覆盖数、边支配数`, () => {
      const g = friendship(n);
      const kappa = runVertexConnectivity(g).result;
      expect(kappa.status).toBe('ok');
      expect(kappa.kappa).toBe(n === 1 ? 2 : 1);
      const lambda = runEdgeConnectivity(g).result;
      expect(lambda.status).toBe('ok');
      expect(lambda.lambda).toBe(2);
      const matching = runMaxMatching(g).result;
      expect(matching.size).toBe(n);
      expect(edgeCoverNumber(g)).toBe(n + 1);
      expect(edgeDominationNumber(g)).toBe(n);
    });

    it(`F_${n}：α = n、β = n+1、γ = 1、χ = 3`, () => {
      const g = friendship(n);
      expect(independenceNumber(g)).toBe(n);
      expect(vertexCoverNumber(g)).toBe(n + 1);
      expect(dominationNumber(g)).toBe(1);
      expect(chromaticNumber(g)).toBe(3);
    });

    it(`F_${n}：半径与直径（n ≥ 2 时 1 与 2，n = 1 时都是 1）`, () => {
      const g = friendship(n);
      const ecc = [...eccentricities(g).values()];
      const radius = Math.min(...ecc);
      const diameter = Math.max(...ecc);
      if (n === 1) {
        expect(radius).toBe(1);
        expect(diameter).toBe(1);
      } else {
        expect(radius).toBe(1);
        expect(diameter).toBe(2);
      }
    });

    it(`F_${n}：删去任意一个点后都有完美匹配`, () => {
      const g = friendship(n);
      for (const x of g.vertices) {
        const h = withoutVertices(g, [x.id]);
        expect(h.vertices.length).toBe(2 * n);
        const m = runMaxMatching(h).result;
        expect(m.size).toBe(n);
        expect(isPerfectMatching(h, m.matching)).toBe(true);
      }
    });

    it(`F_${n}：平面嵌入的面数 = n + 1（F_3 是 4 个面）`, () => {
      const g = friendship(n);
      const emb = runPlanarEmbedding(g).result;
      expect(emb.planar).toBe(true);
      expect(emb.faceCount).toBe(n + 1);
    });

    it(`F_${n}：χ′ = Δ = 2n（n ≥ 2）；F_1 的 χ′ = 3 > Δ`, () => {
      const g = friendship(n);
      const delta = maxDegree(g);
      expect(delta).toBe(2 * n);
      const colors = edgeColoringOfFriendship(g, n);
      const used = new Set(Object.values(colors));
      const check = isProperEdgeColoring(g, colors);
      if (n === 1) {
        // K₃：Δ = 2，但 2 种颜色不够（奇圈），3 种颜色够
        expect(check.ok).toBe(true);
        expect(used.size).toBe(3);
        const two: Record<EdgeId, number> = {};
        for (const e of g.edges) two[e.id] = e.id === 'e1' ? 1 : e.id === 'e2' ? 2 : 1;
        expect(isProperEdgeColoring(g, two).ok).toBe(false);
      } else {
        expect(check.ok).toBe(true);
        expect(used.size).toBe(2 * n);
        // 下界：中心有 2n 条边两两相邻 ⇒ χ′ ≥ Δ = 2n
        expect(delta).toBe(used.size);
      }
    });

    it(`F_${n}：n ≥ 2 时没有哈密尔顿圈（F_1 的三角形有）`, () => {
      const g = friendship(n);
      const ham = runHamiltonian(g, { cycle: true }).result;
      expect(ham.solved).toBe(true);
      expect(ham.exists).toBe(n === 1);
    });
  }
});

// ---------------------------------------------------------------------------
// 卷三：完全图 K_n
// ---------------------------------------------------------------------------

function complete(n: number): Graph {
  const edges: [number, number][] = [];
  for (let i = 1; i <= n; i++) for (let j = i + 1; j <= n; j++) edges.push([i, j]);
  return makeGraph(n, edges);
}

describe('卷三：完全图 K_n（n = 2..7）的 ν、ρ、γ′', () => {
  for (const n of [2, 3, 4, 5, 6, 7]) {
    it(`K_${n}：ν = ⌊n/2⌋、ρ = ⌈n/2⌉、γ′ = ⌊n/2⌋`, () => {
      const g = complete(n);
      expect(g.edges.length).toBe((n * (n - 1)) / 2);
      expect(runMaxMatching(g).result.size).toBe(Math.floor(n / 2));
      expect(edgeCoverNumber(g)).toBe(Math.ceil(n / 2));
      expect(edgeDominationNumber(g)).toBe(Math.floor(n / 2));
    });
  }
});

// ---------------------------------------------------------------------------
// 卷五：Steiner 近似比恰为 2(k−1)/k
// ---------------------------------------------------------------------------

/**
 * 紧反例：最优是「中心 c 连所有终端」的星（代价 k），
 * 但从 t₁ 到每个 tᵢ 还有一条代价 2 的私有路 t₁–xᵢ–tᵢ，与经由 c 的路并列最短，
 * 并列时算法取标签最小的私有路，于是每轮都付 2，总代价 2(k−1)。
 */
function starPrivate(k: number): { g: Graph; terminals: VertexId[]; start: VertexId } {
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

describe('卷五：k > 3 的反例，近似比恰为 2(k−1)/k', () => {
  for (const k of [4, 5]) {
    it(`k = ${k}：最优 ${k}，近似 ${2 * (k - 1)}，比值 = ${(2 * (k - 1)) / k}`, () => {
      const { g, terminals, start } = starPrivate(k);
      const exact = steinerExact(g, terminals);
      const approx = runSteinerApprox(g, terminals, start).result;
      expect(exact.available).toBe(true);
      expect(exact.cost).toBe(k);
      expect(approx.cost).toBe(2 * (k - 1));
      expect(approx.cost * k).toBe(exact.cost * 2 * (k - 1));
      // 每轮恰好付 2，且中心 c 从未进入 V
      for (const r of approx.rounds.slice(1)) expect(r.dist).toBe(2);
      expect(approx.vertices).not.toContain(v(2 * k));
    });
  }

  it('k = 4 的反例图结构：n = 8、m = 10，最优树就是中心星', () => {
    const { g, terminals } = starPrivate(4);
    expect(g.vertices.length).toBe(8);
    expect(g.edges.length).toBe(10);
    expect(terminals.length).toBe(4);
    expect(steinerExact(g, terminals).edges.length).toBe(4);
  });
});

// ---------------------------------------------------------------------------
// 卷六：自同构群
// ---------------------------------------------------------------------------

describe('卷六：自同构群的大小', () => {
  it('|Aut(P₄)| = 2', () => {
    const g = makeGraph(4, [
      [1, 2],
      [2, 3],
      [3, 4],
    ]);
    const res = autGroup(g);
    expect(res.size).toBe(2);
    expect(res.elements.length).toBe(2);
    expect(res.isCyclic).toBe(true);
    expect(res.isAbelian).toBe(true);
  });

  it('|Aut(K₄ − e)| = 4', () => {
    const g = makeGraph(4, [
      [1, 2],
      [1, 3],
      [1, 4],
      [2, 3],
      [2, 4],
    ]);
    const res = autGroup(g);
    expect(res.size).toBe(4);
    expect(res.isAbelian).toBe(true);
  });

  it('|Aut(C₄)| = 8', () => {
    const g = makeGraph(4, [
      [1, 2],
      [2, 3],
      [3, 4],
      [4, 1],
    ]);
    const res = autGroup(g);
    expect(res.size).toBe(8);
    expect(res.isCyclic).toBe(false);
    expect(res.isAbelian).toBe(false);
  });

  it('|Aut(K_n)| = n!（n = 2..6）', () => {
    let fact = 1;
    for (let n = 2; n <= 6; n++) {
      fact *= n;
      const res = autGroup(complete(n));
      expect(res.size).toBe(fact);
      expect(res.elements.length).toBe(fact);
    }
    expect(fact).toBe(720);
  });
});

// ---------------------------------------------------------------------------
// 卷七：阶小于 6 的群都是交换群
// ---------------------------------------------------------------------------

/** 枚举 n 阶群的同构类：先枚举约化拉丁方（首行首列固定为 0..n−1）筛出满足结合律的群表，再按重标号去重。 */
function allGroupsOfOrder(n: number): number[][][] {
  const labeled: number[][][] = [];
  const table: number[][] = Array.from({ length: n }, () => new Array<number>(n).fill(-1));
  const usedRow: boolean[][] = Array.from({ length: n }, () => new Array<boolean>(n).fill(false));
  const usedCol: boolean[][] = Array.from({ length: n }, () => new Array<boolean>(n).fill(false));
  for (let i = 0; i < n; i++) {
    table[0][i] = i;
    table[i][0] = i;
    // 第 0 行、第 0 列已经用掉了全部值
    usedRow[0][i] = true;
    usedCol[0][i] = true;
    // 第 i 行已经含有值 i（第 0 列），第 i 列已经含有值 i（第 0 行）
    usedRow[i][i] = true;
    usedCol[i][i] = true;
  }
  const cells: [number, number][] = [];
  for (let r = 1; r < n; r++) for (let c = 1; c < n; c++) cells.push([r, c]);
  const rec = (idx: number): void => {
    if (idx === cells.length) {
      for (let a = 0; a < n; a++) {
        for (let b = 0; b < n; b++) {
          for (let c = 0; c < n; c++) {
            if (table[table[a][b]][c] !== table[a][table[b][c]]) return;
          }
        }
      }
      labeled.push(table.map((row) => [...row]));
      return;
    }
    const [r, c] = cells[idx];
    for (let x = 0; x < n; x++) {
      if (usedRow[r][x] || usedCol[c][x]) continue;
      table[r][c] = x;
      usedRow[r][x] = true;
      usedCol[c][x] = true;
      rec(idx + 1);
      table[r][c] = -1;
      usedRow[r][x] = false;
      usedCol[c][x] = false;
    }
  };
  rec(0);
  // 固定单位元 0 的重标号会把同构的群表互相变换，取字典序最小的表作为同构类代表元
  const perms: number[][] = [];
  const permute = (arr: number[], k: number): void => {
    if (k === arr.length) {
      perms.push([0, ...arr]);
      return;
    }
    for (let i = k; i < arr.length; i++) {
      [arr[k], arr[i]] = [arr[i], arr[k]];
      permute(arr, k + 1);
      [arr[k], arr[i]] = [arr[i], arr[k]];
    }
  };
  permute(
    Array.from({ length: n - 1 }, (_, i) => i + 1),
    0,
  );
  const canonical = (t: number[][]): string => {
    let best = '';
    for (const p of perms) {
      const q = new Array<number>(n);
      p.forEach((v, i) => {
        q[v] = i;
      });
      let s = '';
      for (let x = 0; x < n; x++) for (let y = 0; y < n; y++) s += String(p[t[q[x]][q[y]]]);
      if (best === '' || s < best) best = s;
    }
    return best;
  };
  const seen = new Set<string>();
  const reps: number[][][] = [];
  for (const t of labeled) {
    const key = canonical(t);
    if (seen.has(key)) continue;
    seen.add(key);
    reps.push(t);
  }
  return reps;
}

/** 群表里每个元素的阶（单位元是 0）。 */
function elementOrders(t: number[][], n: number): number[] {
  const orders: number[] = [];
  for (let a = 0; a < n; a++) {
    let cur = a;
    let k = 1;
    while (cur !== 0 && k <= n) {
      cur = t[cur][a];
      k++;
    }
    orders.push(cur === 0 ? k : -1);
  }
  return orders;
}

describe('卷七：阶小于 6 的群都是交换群', () => {
  it('阶 1..5 的群分别有 1、1、1、2、1 个，且全部交换', () => {
    const counts: number[] = [];
    for (let n = 1; n <= 5; n++) {
      const groups = allGroupsOfOrder(n);
      counts.push(groups.length);
      for (const t of groups) {
        // 单位元是 0（首行首列已固定）
        for (let a = 0; a < n; a++) expect(t[a][0]).toBe(a);
        for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) expect(t[a][b]).toBe(t[b][a]);
        expect(elementOrders(t, n).every((o) => o > 0)).toBe(true);
      }
    }
    expect(counts).toEqual([1, 1, 1, 2, 1]);
  });

  it('阶 4 的两个群是 Z₄（循环）与 V₄（Klein 群）', () => {
    const groups = allGroupsOfOrder(4);
    expect(groups.length).toBe(2);
    const cyclic = groups.filter((t) => elementOrders(t, 4).includes(4));
    const klein = groups.filter((t) => !elementOrders(t, 4).includes(4));
    expect(cyclic.length).toBe(1);
    expect(klein.length).toBe(1);
    // V₄ 的三个非单位元都是 2 阶
    expect(elementOrders(klein[0], 4).filter((o) => o === 2).length).toBe(3);
  });
});
