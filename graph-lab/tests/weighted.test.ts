import { describe, expect, it } from 'vitest';
import { specToGraph } from '../src/content/spec';
import type { Edge, EdgeId, Graph, VertexId } from '../src/core/graph';
import type { AlgorithmRun } from '../src/core/steps';
import {
  floydPath,
  runBellmanFord,
  runChinesePostman,
  runDijkstra,
  runFloydWarshall,
  runKruskal,
  runPrim,
  runTspApprox,
  runTspExact,
} from '../src/core/algorithms/weighted';

type WEdge = [string, string, number];

function mk(directed: boolean, labels: string[], edges: WEdge[]): Graph {
  return specToGraph({
    directed,
    vertices: labels.map((label) => ({ label })),
    edges: edges.map(([u, v, w]) => ({ u, v, w })),
  });
}

const labelOf = (g: Graph) => new Map(g.vertices.map((v) => [v.id, v.label] as const));
const idOf = (g: Graph, label: string): VertexId => g.vertices.find((v) => v.label === label)!.id;
const names = (g: Graph, ids: VertexId[]): string[] => ids.map((id) => labelOf(g).get(id)!);
const edgeOf = (g: Graph, id: EdgeId): Edge => g.edges.find((e) => e.id === id)!;

function makeRng(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function bruteAllPairs(g: Graph, ids: VertexId[]): number[][] {
  const idx = new Map(ids.map((id, i) => [id, i] as const));
  const n = ids.length;
  const arcs: { to: number; w: number }[][] = Array.from({ length: n }, () => []);
  for (const e of g.edges) {
    const a = idx.get(e.u);
    const b = idx.get(e.v);
    if (a === undefined || b === undefined) continue;
    arcs[a].push({ to: b, w: e.w });
    if (!g.directed) arcs[b].push({ to: a, w: e.w });
  }
  const best: number[][] = Array.from({ length: n }, (_, i) =>
    Array.from({ length: n }, (_, j) => (i === j ? 0 : Infinity)),
  );
  for (let s = 0; s < n; s++) {
    const used = new Array<boolean>(n).fill(false);
    const go = (u: number, d: number): void => {
      if (d < best[s][u]) best[s][u] = d;
      for (const a of arcs[u]) {
        if (used[a.to]) continue;
        used[a.to] = true;
        go(a.to, d + a.w);
        used[a.to] = false;
      }
    };
    used[s] = true;
    go(s, 0);
  }
  return best;
}

function makeUnionFind(ids: VertexId[]): { find: (x: VertexId) => VertexId; union: (a: VertexId, b: VertexId) => boolean; reset: () => void } {
  const parent = new Map<VertexId, VertexId>();
  const reset = () => {
    for (const id of ids) parent.set(id, id);
  };
  const find = (x: VertexId): VertexId => {
    let r = x;
    while (parent.get(r) !== r) r = parent.get(r)!;
    return r;
  };
  const union = (a: VertexId, b: VertexId): boolean => {
    const ra = find(a);
    const rb = find(b);
    if (ra === rb) return false;
    parent.set(ra, rb);
    return true;
  };
  reset();
  return { find, union, reset };
}

function myComponents(g: Graph): VertexId[][] {
  const uf = makeUnionFind(g.vertices.map((v) => v.id));
  for (const e of g.edges) uf.union(e.u, e.v);
  const groups = new Map<VertexId, VertexId[]>();
  for (const v of g.vertices) {
    const r = uf.find(v.id);
    const list = groups.get(r) ?? [];
    list.push(v.id);
    groups.set(r, list);
  }
  return [...groups.values()];
}

function bruteForestWeight(g: Graph): number {
  const ids = g.vertices.map((v) => v.id);
  const n = ids.length;
  const m = g.edges.length;
  const c = myComponents(g).length;
  const need = n - c;
  const uf = makeUnionFind(ids);
  const chosen: number[] = [];
  let best = Infinity;
  const rec = (from: number): void => {
    if (chosen.length === need) {
      uf.reset();
      let ok = true;
      for (const i of chosen) {
        if (!uf.union(g.edges[i].u, g.edges[i].v)) {
          ok = false;
          break;
        }
      }
      if (ok && new Set(ids.map((id) => uf.find(id))).size === c) {
        let w = 0;
        for (const i of chosen) w += g.edges[i].w;
        if (w < best) best = w;
      }
      return;
    }
    for (let i = from; i < m; i++) {
      chosen.push(i);
      rec(i + 1);
      chosen.pop();
    }
  };
  rec(0);
  return best;
}

function bruteTspCost(D: number[][], s: number): number {
  const n = D.length;
  const rest: number[] = [];
  for (let i = 0; i < n; i++) if (i !== s) rest.push(i);
  let best = Infinity;
  const walk = (arr: number[], k: number, cur: number, acc: number): void => {
    if (k === arr.length) {
      const total = acc + D[cur][s];
      if (total < best) best = total;
      return;
    }
    for (let i = k; i < arr.length; i++) {
      [arr[k], arr[i]] = [arr[i], arr[k]];
      walk(arr, k + 1, arr[k], acc + D[cur][arr[k]]);
      [arr[k], arr[i]] = [arr[i], arr[k]];
    }
  };
  walk(rest, 0, s, 0);
  return best;
}

function bruteMatchingCost(cost: number[][]): number {
  const k = cost.length;
  if (k === 0) return 0;
  const used = new Array<boolean>(k).fill(false);
  let best = Infinity;
  const go = (acc: number): void => {
    let j = 0;
    while (j < k && used[j]) j++;
    if (j === k) {
      if (acc < best) best = acc;
      return;
    }
    used[j] = true;
    for (let p = j + 1; p < k; p++) {
      if (used[p]) continue;
      used[p] = true;
      go(acc + cost[j][p]);
      used[p] = false;
    }
    used[j] = false;
  };
  go(0);
  return best;
}

function isAcyclic(g: Graph, edgeIds: EdgeId[]): boolean {
  const uf = makeUnionFind(g.vertices.map((v) => v.id));
  for (const id of edgeIds) {
    const e = edgeOf(g, id);
    if (!uf.union(e.u, e.v)) return false;
  }
  return true;
}

function coveredVertices(g: Graph, edgeIds: EdgeId[]): Set<VertexId> {
  const out = new Set<VertexId>();
  for (const id of edgeIds) {
    const e = edgeOf(g, id);
    out.add(e.u);
    out.add(e.v);
  }
  return out;
}

function sumWeights(g: Graph, edgeIds: EdgeId[]): number {
  let s = 0;
  for (const id of edgeIds) s += edgeOf(g, id).w;
  return s;
}

function walkError(g: Graph, verts: VertexId[], edges: EdgeId[]): string | null {
  if (verts.length !== edges.length + 1) return `长度不符：${verts.length} 个顶点 vs ${edges.length} 条边`;
  if (verts[0] !== verts[verts.length - 1]) return '首尾不闭合';
  for (let i = 0; i < edges.length; i++) {
    const e = g.edges.find((x) => x.id === edges[i]);
    if (!e) return `未知边 ${edges[i]}`;
    const a = verts[i];
    const b = verts[i + 1];
    if (!((e.u === a && e.v === b) || (e.u === b && e.v === a))) return `第 ${i} 步 ${a}→${b} 与边 ${edges[i]} 不符`;
  }
  return null;
}

function closedCycleError(g: Graph, verts: VertexId[], edges: EdgeId[]): string | null {
  if (edges.length === 0) return '负圈为空';
  if (verts.length !== edges.length) return `顶点数 ${verts.length} 与边数 ${edges.length} 不符`;
  for (let i = 0; i < edges.length; i++) {
    const e = edgeOf(g, edges[i]);
    const prev = verts[(i - 1 + edges.length) % edges.length];
    if (e.u !== prev) return `第 ${i} 条边起点 ${e.u} 不是上一个顶点 ${prev}`;
    if (e.v !== verts[i]) return `第 ${i} 条边终点 ${e.v} 不是 vertices[${i}] = ${verts[i]}`;
  }
  return null;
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

function randomUndirected(rnd: () => number, n: number, p: number, maxW: number): Graph {
  const edges: WEdge[] = [];
  for (let i = 1; i <= n; i++) {
    for (let j = i + 1; j <= n; j++) {
      if (rnd() < p) edges.push([String(i), String(j), 1 + Math.floor(rnd() * maxW)]);
    }
  }
  for (let i = 2; i <= n; i++) {
    if (!edges.some(([a, b]) => a === String(i) || b === String(i))) {
      edges.push([String(i - 1), String(i), 1 + Math.floor(rnd() * maxW)]);
    }
  }
  return mk(false, Array.from({ length: n }, (_, i) => String(i + 1)), edges);
}

function randomDag(rnd: () => number, n: number, p: number, minW: number, maxW: number): Graph {
  const edges: WEdge[] = [];
  for (let i = 1; i <= n; i++) {
    for (let j = i + 1; j <= n; j++) {
      if (rnd() < p) edges.push([String(i), String(j), minW + Math.floor(rnd() * (maxW - minW + 1))]);
    }
  }
  return mk(true, Array.from({ length: n }, (_, i) => String(i + 1)), edges);
}

const CLRS_UNDIRECTED = mk(false, ['1', '2', '3', '4', '5', '6'], [
  ['1', '2', 7],
  ['1', '3', 9],
  ['1', '6', 14],
  ['2', '3', 10],
  ['2', '4', 15],
  ['3', '4', 11],
  ['3', '6', 2],
  ['4', '5', 6],
  ['5', '6', 9],
]);

const CLRS_FLOYD = mk(true, ['1', '2', '3', '4'], [
  ['1', '2', 3],
  ['1', '3', 8],
  ['1', '4', -4],
  ['2', '3', 1],
  ['2', '4', 7],
  ['3', '2', 4],
  ['4', '3', 5],
]);

describe('8.1 Dijkstra', () => {
  it('经典例子：从 1 出发的 dist 与手工计算一致', () => {
    const run = runDijkstra(CLRS_UNDIRECTED, idOf(CLRS_UNDIRECTED, '1'));
    expect(run.result.violated).toBe(false);
    expect(CLRS_UNDIRECTED.vertices.map((v) => run.result.dist[v.id])).toEqual([0, 7, 9, 20, 20, 11]);
    expect(run.result.unreachable).toEqual([]);
    expect(run.result.order.length).toBe(6);
    checkRun(run, CLRS_UNDIRECTED);
  });

  it('确定顺序的 dist 单调不减，且起点排在最前', () => {
    const run = runDijkstra(CLRS_UNDIRECTED, idOf(CLRS_UNDIRECTED, '1'));
    const seq = run.result.order.map((id) => run.result.dist[id]);
    expect(run.result.order[0]).toBe(idOf(CLRS_UNDIRECTED, '1'));
    for (let i = 1; i < seq.length; i++) expect(seq[i]).toBeGreaterThanOrEqual(seq[i - 1]);
  });

  it('最短路树：每条树弧满足 dist[v] = dist[parent] + w，权和等于 dist', () => {
    const g = CLRS_UNDIRECTED;
    const run = runDijkstra(g, idOf(g, '1'));
    const start = idOf(g, '1');
    expect(run.result.parent[start]).toBeNull();
    expect(run.result.parentEdge[start]).toBeNull();
    for (const v of g.vertices) {
      if (v.id === start) continue;
      const p = run.result.parent[v.id];
      const pe = run.result.parentEdge[v.id];
      expect(p).not.toBeNull();
      const e = edgeOf(g, pe!);
      expect([e.u, e.v].sort()).toEqual([p!, v.id].sort());
      expect(run.result.dist[v.id]).toBe(run.result.dist[p!] + e.w);
    }
  });

  it('不可达顶点的 dist 为 Infinity 并列入 unreachable', () => {
    const g = mk(false, ['1', '2', '3', '4'], [
      ['1', '2', 5],
      ['3', '4', 2],
    ]);
    const run = runDijkstra(g, idOf(g, '1'));
    expect(g.vertices.map((v) => run.result.dist[v.id])).toEqual([0, 5, Infinity, Infinity]);
    expect(names(g, run.result.unreachable)).toEqual(['3', '4']);
    expect(names(g, run.result.order)).toEqual(['1', '2']);
    checkRun(run, g);
  });

  it('存在负权边时拒绝运行并列出违规边', () => {
    const g = mk(false, ['1', '2', '3'], [
      ['1', '2', 4],
      ['2', '3', -2],
    ]);
    const run = runDijkstra(g, idOf(g, '1'));
    expect(run.result.violated).toBe(true);
    expect(run.result.negativeEdges).toEqual([g.edges[1].id]);
    expect(run.result.dist).toEqual({});
    expect(run.result.order).toEqual([]);
    expect(run.steps.length).toBe(1);
    expect(run.steps[0].kind).toBe('precondition-violated');
    expect(run.steps[0].why).toContain('-2');
    checkRun(run, g);
  });

  it('起点不存在时说明原因且不算违反前提', () => {
    const run = runDijkstra(CLRS_UNDIRECTED, 'v99');
    expect(run.result.violated).toBe(false);
    expect(run.result.reason).toContain('v99');
    expect(run.result.dist).toEqual({});
    expect(run.steps[0].kind).toBe('error');
    checkRun(run, CLRS_UNDIRECTED);
  });

  it('最后一步与 result 一致：结束步骤复述已确定的顶点数', () => {
    const g = mk(false, ['1', '2', '3'], [
      ['1', '2', 1],
      ['2', '3', 1],
    ]);
    const run = runDijkstra(g, idOf(g, '1'));
    const last = run.steps[run.steps.length - 1];
    expect(last.kind).toBe('done');
    expect(last.why).toContain(String(run.result.order.length));
  });

  it('随机 30 组：与独立的简单路径全源最短路交叉验证', () => {
    const rnd = makeRng(4001);
    for (let t = 0; t < 30; t++) {
      const n = 2 + Math.floor(rnd() * 6);
      const g = randomUndirected(rnd, n, 0.3 + rnd() * 0.4, 9);
      const ids = g.vertices.map((v) => v.id);
      const D = bruteAllPairs(g, ids);
      const start = ids[Math.floor(rnd() * n)];
      const run = runDijkstra(g, start);
      const si = ids.indexOf(start);
      for (let i = 0; i < n; i++) {
        expect(run.result.dist[ids[i]]).toBe(D[si][i]);
        if (!Number.isFinite(D[si][i])) expect(run.result.unreachable).toContain(ids[i]);
      }
    }
  });
});

describe('8.2 Bellman-Ford', () => {
  it('含负权边但无负圈：dist 与手工计算一致', () => {
    const g = mk(true, ['1', '2', '3', '4'], [
      ['1', '2', 5],
      ['1', '3', 4],
      ['2', '3', -2],
      ['3', '4', 3],
      ['4', '2', 1],
    ]);
    const run = runBellmanFord(g, idOf(g, '1'));
    expect(run.result.hasNegativeCycle).toBe(false);
    expect(g.vertices.map((v) => run.result.dist[v.id])).toEqual([0, 5, 3, 6]);
    expect(run.result.negativeCycle).toEqual([]);
    expect(run.result.negativeCycleWeight).toBeNull();
    expect(run.result.rounds).toBeGreaterThanOrEqual(1);
    expect(run.result.rounds).toBeLessThanOrEqual(3);
    checkRun(run, g);
  });

  it('负圈：检测到并给出一条权和为负的闭合有向途径', () => {
    const g = mk(true, ['1', '2', '3', '4'], [
      ['1', '2', 1],
      ['2', '3', -1],
      ['3', '4', -1],
      ['4', '2', -1],
    ]);
    const run = runBellmanFord(g, idOf(g, '1'));
    expect(run.result.hasNegativeCycle).toBe(true);
    expect(run.result.negativeCycle.length).toBeGreaterThanOrEqual(2);
    expect(closedCycleError(g, run.result.negativeCycleVertices, run.result.negativeCycle)).toBeNull();
    expect(sumWeights(g, run.result.negativeCycle)).toBe(run.result.negativeCycleWeight);
    expect(run.result.negativeCycleWeight!).toBeLessThan(0);
    const ends = new Set<VertexId>();
    for (const id of run.result.negativeCycle) {
      ends.add(edgeOf(g, id).u);
      ends.add(edgeOf(g, id).v);
    }
    expect([...ends].every((id) => names(g, [id])[0] !== '1')).toBe(true);
    expect(run.steps[run.steps.length - 1].kind).toBe('done');
    checkRun(run, g);
  });

  it('负圈不可达时不报告负圈', () => {
    const g = mk(true, ['1', '2', '3', '4'], [
      ['1', '2', 1],
      ['3', '4', -1],
      ['4', '3', -1],
    ]);
    const run = runBellmanFord(g, idOf(g, '1'));
    expect(run.result.hasNegativeCycle).toBe(false);
    expect(run.result.negativeCycle).toEqual([]);
    expect(g.vertices.map((v) => run.result.dist[v.id])).toEqual([0, 1, Infinity, Infinity]);
    checkRun(run, g);
  });

  it('起点不存在时返回空距离表', () => {
    const run = runBellmanFord(CLRS_UNDIRECTED, 'v99');
    expect(run.result.dist).toEqual({});
    expect(run.result.hasNegativeCycle).toBe(false);
    expect(run.result.rounds).toBe(0);
    expect(run.steps[0].kind).toBe('error');
    checkRun(run, CLRS_UNDIRECTED);
  });

  it('随机 30 组有向无环图（允许负权）：与独立全源最短路交叉验证', () => {
    const rnd = makeRng(6007);
    for (let t = 0; t < 30; t++) {
      const n = 2 + Math.floor(rnd() * 6);
      const g = randomDag(rnd, n, 0.25 + rnd() * 0.5, -3, 9);
      const ids = g.vertices.map((v) => v.id);
      const D = bruteAllPairs(g, ids);
      const si = 0;
      const run = runBellmanFord(g, ids[si]);
      expect(run.result.hasNegativeCycle).toBe(false);
      for (let i = 0; i < n; i++) expect(run.result.dist[ids[i]]).toBe(D[si][i]);
    }
  });
});

describe('8.3 Floyd-Warshall', () => {
  it('经典例子：距离矩阵与手工计算逐项一致', () => {
    const run = runFloydWarshall(CLRS_FLOYD);
    expect(run.result.violated).toBe(false);
    expect(names(CLRS_FLOYD, run.result.ids)).toEqual(['1', '2', '3', '4']);
    expect(run.result.dist).toEqual([
      [0, 3, 1, -4],
      [Infinity, 0, 1, 7],
      [Infinity, 4, 0, 11],
      [Infinity, 9, 5, 0],
    ]);
    expect(run.result.hasNegativeCycle).toBe(false);
    checkRun(run, CLRS_FLOYD);
  });

  it('next 矩阵与 dist 自洽：对角线为自身，改进项满足三角等式', () => {
    const run = runFloydWarshall(CLRS_FLOYD);
    const n = run.result.ids.length;
    for (let i = 0; i < n; i++) {
      expect(run.result.next[i][i]).toBe(i);
      for (let j = 0; j < n; j++) {
        if (i === j || !Number.isFinite(run.result.dist[i][j])) continue;
        const nx = run.result.next[i][j];
        expect(nx).toBeGreaterThanOrEqual(0);
        expect(run.result.dist[i][j]).toBe(run.result.dist[i][nx] + run.result.dist[nx][j]);
      }
    }
  });

  it('floydPath 还原的路径逐跳权值之和等于 dist', () => {
    const run = runFloydWarshall(CLRS_FLOYD);
    const ids = run.result.ids;
    const idx = new Map(ids.map((id, i) => [id, i] as const));
    for (const a of ids) {
      for (const b of ids) {
        const path = floydPath(run.result, a, b);
        const want = run.result.dist[idx.get(a)!][idx.get(b)!];
        if (!Number.isFinite(want)) {
          expect(path).toBeNull();
          continue;
        }
        expect(path).not.toBeNull();
        expect(path![0]).toBe(a);
        expect(path![path!.length - 1]).toBe(b);
        let hop = 0;
        for (let i = 0; i + 1 < path!.length; i++) {
          hop += run.result.dist[idx.get(path![i])!][idx.get(path![i + 1])!];
        }
        expect(hop).toBe(want);
      }
    }
  });

  it('经典例子：1 到 3 的最短路经由 4，权值 −4 + 5 = 1', () => {
    const run = runFloydWarshall(CLRS_FLOYD);
    const path = floydPath(run.result, idOf(CLRS_FLOYD, '1'), idOf(CLRS_FLOYD, '3'));
    expect(names(CLRS_FLOYD, path!)).toEqual(['1', '4', '3']);
  });

  it('不可达返回 null，自身返回单点', () => {
    const run = runFloydWarshall(CLRS_FLOYD);
    expect(floydPath(run.result, idOf(CLRS_FLOYD, '2'), idOf(CLRS_FLOYD, '1'))).toBeNull();
    expect(floydPath(run.result, idOf(CLRS_FLOYD, '3'), idOf(CLRS_FLOYD, '3'))).toEqual([idOf(CLRS_FLOYD, '3')]);
    expect(floydPath(run.result, 'v99', idOf(CLRS_FLOYD, '1'))).toBeNull();
  });

  it('含负圈时 hasNegativeCycle 为 true 且对角线出现负值', () => {
    const g = mk(true, ['1', '2', '3'], [
      ['1', '2', 1],
      ['2', '3', -2],
      ['3', '2', -2],
    ]);
    const run = runFloydWarshall(g);
    expect(run.result.hasNegativeCycle).toBe(true);
    expect(run.result.dist[1][1]).toBeLessThan(0);
    checkRun(run, g);
  });

  it('n > 40 时拒绝运行', () => {
    const g = mk(false, Array.from({ length: 41 }, (_, i) => String(i + 1)), []);
    const run = runFloydWarshall(g);
    expect(run.result.violated).toBe(true);
    expect(run.result.dist).toEqual([]);
    expect(run.result.next).toEqual([]);
    expect(run.result.ids.length).toBe(41);
    expect(run.steps.length).toBe(1);
    expect(run.steps[0].kind).toBe('precondition-violated');
    expect(floydPath(run.result, run.result.ids[0], run.result.ids[1])).toBeNull();
    checkRun(run, g);
  });

  it('随机 30 组：与独立全源最短路交叉验证', () => {
    const rnd = makeRng(9001);
    for (let t = 0; t < 30; t++) {
      const n = 2 + Math.floor(rnd() * 6);
      const directed = t % 2 === 0;
      const g = directed ? randomDag(rnd, n, 0.3 + rnd() * 0.4, -3, 9) : randomUndirected(rnd, n, 0.3 + rnd() * 0.4, 9);
      const run = runFloydWarshall(g);
      const D = bruteAllPairs(g, run.result.ids);
      expect(run.result.dist).toEqual(D);
      expect(run.result.hasNegativeCycle).toBe(false);
    }
  });
});

describe('8.4 最小生成树（Kruskal 与 Prim）', () => {
  it('同一张图上 Kruskal 与 Prim 得到相同的最小权值 33', () => {
    const k = runKruskal(CLRS_UNDIRECTED);
    const p = runPrim(CLRS_UNDIRECTED, idOf(CLRS_UNDIRECTED, '1'));
    expect(k.result.available).toBe(true);
    expect(p.result.available).toBe(true);
    expect(k.result.weight).toBe(33);
    expect(p.result.weight).toBe(33);
    expect(k.result.forest).toBe(false);
    expect(p.result.forest).toBe(false);
    expect(k.result.componentCount).toBe(1);
    expect(p.result.componentCount).toBe(1);
    checkRun(k, CLRS_UNDIRECTED);
    checkRun(p, CLRS_UNDIRECTED);
  });

  it('生成树合法：无环、n−1 条边、覆盖全部顶点、权值与边集吻合', () => {
    const g = CLRS_UNDIRECTED;
    for (const run of [runKruskal(g), runPrim(g, idOf(g, '1'))]) {
      expect(run.result.tree.length).toBe(g.vertices.length - 1);
      expect(isAcyclic(g, run.result.tree)).toBe(true);
      expect(coveredVertices(g, run.result.tree).size).toBe(g.vertices.length);
      expect(sumWeights(g, run.result.tree)).toBe(run.result.weight);
      expect(new Set(run.result.tree).size).toBe(run.result.tree.length);
    }
  });

  it('Kruskal：每条被丢弃的边两端在树中已经连通', () => {
    const g = CLRS_UNDIRECTED;
    const run = runKruskal(g);
    expect(run.result.considered.length).toBe(g.edges.length);
    expect(run.result.tree.length + run.result.rejected.length).toBe(g.edges.length);
    const uf = makeUnionFind(g.vertices.map((v) => v.id));
    for (const id of run.result.tree) uf.union(edgeOf(g, id).u, edgeOf(g, id).v);
    for (const id of run.result.rejected) {
      const e = edgeOf(g, id);
      expect(uf.find(e.u)).toBe(uf.find(e.v));
    }
  });

  it('Prim：每条被丢弃的边两端都已在树中', () => {
    const g = CLRS_UNDIRECTED;
    const run = runPrim(g, idOf(g, '1'));
    expect(run.result.tree.length + run.result.rejected.length).toBe(run.result.considered.length);
    const uf = makeUnionFind(g.vertices.map((v) => v.id));
    for (const id of run.result.tree) uf.union(edgeOf(g, id).u, edgeOf(g, id).v);
    for (const id of run.result.rejected) {
      const e = edgeOf(g, id);
      expect(uf.find(e.u)).toBe(uf.find(e.v));
    }
  });

  it('不连通图：Kruskal 得到最小生成森林，Prim 只覆盖起点所在分支', () => {
    const g = mk(false, ['1', '2', '3', '4', '5'], [
      ['1', '2', 1],
      ['2', '3', 2],
      ['4', '5', 3],
    ]);
    const k = runKruskal(g);
    expect(k.result.forest).toBe(true);
    expect(k.result.componentCount).toBe(2);
    expect(k.result.tree.length).toBe(3);
    expect(k.result.weight).toBe(6);

    const p = runPrim(g, idOf(g, '1'));
    expect(p.result.forest).toBe(true);
    expect(p.result.tree.length).toBe(2);
    expect(p.result.weight).toBe(3);
    expect(names(g, [...coveredVertices(g, p.result.tree)].sort())).toEqual(['1', '2', '3']);
    checkRun(k, g);
    checkRun(p, g);
  });

  it('有向图不适用', () => {
    const g = mk(true, ['1', '2'], [['1', '2', 1]]);
    const k = runKruskal(g);
    const p = runPrim(g, idOf(g, '1'));
    expect(k.result.available).toBe(false);
    expect(p.result.available).toBe(false);
    expect(k.result.tree).toEqual([]);
    expect(p.result.tree).toEqual([]);
    expect(k.steps[0].kind).toBe('unavailable');
    expect(p.steps[0].kind).toBe('unavailable');
    checkRun(k, g);
    checkRun(p, g);
  });

  it('Prim 起点不存在', () => {
    const run = runPrim(CLRS_UNDIRECTED, 'v99');
    expect(run.result.available).toBe(false);
    expect(run.result.reason).toContain('v99');
    expect(run.steps[0].kind).toBe('error');
    checkRun(run, CLRS_UNDIRECTED);
  });

  it('随机 30 组：与暴力枚举全部生成森林交叉验证', () => {
    const rnd = makeRng(11001);
    for (let t = 0; t < 30; t++) {
      const n = 2 + Math.floor(rnd() * 5);
      const g = randomUndirected(rnd, n, 0.25 + rnd() * 0.4, 9);
      const expected = bruteForestWeight(g);
      const k = runKruskal(g);
      expect(k.result.weight).toBe(expected);
      expect(k.result.tree.length).toBe(n - myComponents(g).length);
      expect(isAcyclic(g, k.result.tree)).toBe(true);
      const p = runPrim(g, g.vertices[0].id);
      const comp = myComponents(g).find((c) => c.includes(g.vertices[0].id))!;
      expect(p.result.tree.length).toBe(comp.length - 1);
      expect(p.result.forest).toBe(myComponents(g).length > 1);
    }
  });
});

describe('8.5 中国邮递员问题', () => {
  it('三角形全部偶度：总权就是所有边权之和，没有复制边', () => {
    const g = mk(false, ['1', '2', '3'], [
      ['1', '2', 1],
      ['2', '3', 1],
      ['3', '1', 1],
    ]);
    const run = runChinesePostman(g);
    expect(run.result.available).toBe(true);
    expect(run.result.baseWeight).toBe(3);
    expect(run.result.matchingCost).toBe(0);
    expect(run.result.totalWeight).toBe(3);
    expect(run.result.oddVertices).toEqual([]);
    expect(run.result.duplicated).toEqual([]);
    expect(run.result.circuit.length).toBe(3);
    checkRun(run, g);
  });

  it('星形 K1,3：奇度顶点两两配对，代价 3，总权 6', () => {
    const g = mk(false, ['1', '2', '3', '4'], [
      ['1', '2', 1],
      ['1', '3', 1],
      ['1', '4', 1],
    ]);
    const run = runChinesePostman(g);
    expect(names(g, run.result.oddVertices)).toEqual(['1', '2', '3', '4']);
    expect(run.result.baseWeight).toBe(3);
    expect(run.result.matchingCost).toBe(3);
    expect(run.result.totalWeight).toBe(6);
    expect(run.result.pairing.length).toBe(2);
    checkRun(run, g);
  });

  it('非平凡例子：配对走 2-3-4 而不是 2-4 这条权值为 5 的边，总权 11', () => {
    const g = mk(false, ['1', '2', '3', '4'], [
      ['1', '2', 1],
      ['2', '3', 1],
      ['3', '4', 1],
      ['4', '1', 1],
      ['2', '4', 5],
    ]);
    const run = runChinesePostman(g);
    expect(names(g, run.result.oddVertices)).toEqual(['2', '4']);
    expect(run.result.baseWeight).toBe(9);
    expect(run.result.matchingCost).toBe(2);
    expect(run.result.totalWeight).toBe(11);
    expect(run.result.duplicated.length).toBe(2);
    checkRun(run, g);
  });

  it('回路合法：首尾闭合、逐跳接得上、覆盖每条原边且复制边至少走两遍', () => {
    const g = mk(false, ['1', '2', '3', '4'], [
      ['1', '2', 1],
      ['2', '3', 1],
      ['3', '4', 1],
      ['4', '1', 1],
      ['2', '4', 5],
    ]);
    const run = runChinesePostman(g);
    expect(walkError(g, run.result.circuitVertices, run.result.circuit)).toBeNull();
    const counts = new Map<EdgeId, number>();
    for (const id of run.result.circuit) counts.set(id, (counts.get(id) ?? 0) + 1);
    for (const e of g.edges) expect(counts.get(e.id) ?? 0).toBeGreaterThanOrEqual(1);
    for (const id of run.result.duplicated) expect(counts.get(id) ?? 0).toBeGreaterThanOrEqual(2);
    expect(run.result.circuit.length).toBe(g.edges.length + run.result.duplicated.length);
    expect(sumWeights(g, run.result.circuit)).toBe(run.result.totalWeight);
  });

  it('有向图 / 不连通 / 负权分别给出不适用说明', () => {
    const directed = mk(true, ['1', '2'], [['1', '2', 1]]);
    expect(runChinesePostman(directed).result.available).toBe(false);

    const split = mk(false, ['1', '2', '3', '4'], [
      ['1', '2', 1],
      ['3', '4', 1],
    ]);
    const r2 = runChinesePostman(split);
    expect(r2.result.available).toBe(false);
    expect(r2.result.reason).toContain('2');

    const negative = mk(false, ['1', '2'], [['1', '2', -1]]);
    const r3 = runChinesePostman(negative);
    expect(r3.result.available).toBe(false);
    expect(r3.result.reason).toContain('负权');
    checkRun(r2, split);
    checkRun(r3, negative);
  });

  it('随机 20 组：总权与独立的最小权完美匹配交叉验证', () => {
    const rnd = makeRng(13001);
    for (let t = 0; t < 20; t++) {
      const n = 2 + Math.floor(rnd() * 4);
      const g = randomUndirected(rnd, n, 0.4 + rnd() * 0.4, 9);
      if (myComponents(g).length > 1) continue;
      const ids = g.vertices.map((v) => v.id);
      const D = bruteAllPairs(g, ids);
      const deg = new Map<VertexId, number>(ids.map((id) => [id, 0] as const));
      let base = 0;
      for (const e of g.edges) {
        deg.set(e.u, deg.get(e.u)! + 1);
        deg.set(e.v, deg.get(e.v)! + 1);
        base += e.w;
      }
      const odd = ids.filter((id) => deg.get(id)! % 2 === 1);
      const cost = odd.map((a) => odd.map((b) => D[ids.indexOf(a)][ids.indexOf(b)]));
      const expected = base + bruteMatchingCost(cost);
      const run = runChinesePostman(g);
      expect(run.result.available).toBe(true);
      expect(run.result.baseWeight).toBe(base);
      expect(run.result.matchingCost).toBe(bruteMatchingCost(cost));
      expect(run.result.totalWeight).toBe(expected);
      expect(walkError(g, run.result.circuitVertices, run.result.circuit)).toBeNull();
    }
  });
});

describe('8.6 旅行商问题', () => {
  const CYCLE4 = mk(false, ['1', '2', '3', '4'], [
    ['1', '2', 1],
    ['2', '3', 1],
    ['3', '4', 1],
    ['4', '1', 1],
  ]);

  it('精确解：四元环上最优周游代价为 4', () => {
    const run = runTspExact(CYCLE4, idOf(CYCLE4, '1'));
    expect(run.result.available).toBe(true);
    expect(run.result.cost).toBe(4);
    expect(run.result.tour[0]).toBe(idOf(CYCLE4, '1'));
    expect(run.result.tour[run.result.tour.length - 1]).toBe(idOf(CYCLE4, '1'));
    expect(run.result.order[0]).toBe(idOf(CYCLE4, '1'));
    checkRun(run, CYCLE4);
  });

  it('精确解：周游逐跳代价之和等于 cost（按度量闭包计）', () => {
    const g = mk(false, ['1', '2', '3', '4'], [
      ['1', '2', 1],
      ['2', '3', 1],
      ['3', '4', 1],
      ['1', '4', 10],
    ]);
    const run = runTspExact(g, idOf(g, '1'));
    const ids = g.vertices.map((v) => v.id);
    const D = bruteAllPairs(g, ids);
    let sum = 0;
    for (let i = 0; i + 1 < run.result.tour.length; i++) {
      sum += D[ids.indexOf(run.result.tour[i])][ids.indexOf(run.result.tour[i + 1])];
    }
    expect(sum).toBe(run.result.cost);
    expect(run.result.cost).toBe(6);
  });

  it('精确解：n > 12 时拒绝运行', () => {
    const g = mk(false, Array.from({ length: 13 }, (_, i) => String(i + 1)), []);
    const run = runTspExact(g, g.vertices[0].id);
    expect(run.result.available).toBe(false);
    expect(run.result.reason).toContain('12');
    expect(run.result.tour).toEqual([]);
    expect(run.steps[0].kind).toBe('unavailable');
    checkRun(run, g);
  });

  it('精确解：有向图与不连通图拒绝运行', () => {
    const directed = mk(true, ['1', '2'], [['1', '2', 1]]);
    expect(runTspExact(directed, idOf(directed, '1')).result.available).toBe(false);

    const split = mk(false, ['1', '2', '3', '4'], [
      ['1', '2', 1],
      ['3', '4', 1],
    ]);
    const r = runTspExact(split, idOf(split, '1'));
    expect(r.result.available).toBe(false);
    expect(r.result.reason).toContain('不连通');
    checkRun(r, split);
  });

  it('精确解：起点不存在', () => {
    const run = runTspExact(CYCLE4, 'v99');
    expect(run.result.available).toBe(false);
    expect(run.result.reason).toContain('v99');
    checkRun(run, CYCLE4);
  });

  it('精确解：随机 20 组与暴力全排列交叉验证', () => {
    const rnd = makeRng(15001);
    let compared = 0;
    for (let t = 0; t < 200 && compared < 20; t++) {
      const n = 2 + Math.floor(rnd() * 5);
      const g = randomUndirected(rnd, n, 0.4 + rnd() * 0.4, 9);
      if (myComponents(g).length > 1) continue;
      compared++;
      const ids = g.vertices.map((v) => v.id);
      const D = bruteAllPairs(g, ids);
      const s = Math.floor(rnd() * n);
      const run = runTspExact(g, ids[s]);
      expect(run.result.available).toBe(true);
      expect(run.result.cost).toBe(bruteTspCost(D, s));
      let sum = 0;
      for (let i = 0; i + 1 < run.result.tour.length; i++) {
        sum += D[ids.indexOf(run.result.tour[i])][ids.indexOf(run.result.tour[i + 1])];
      }
      expect(sum).toBe(run.result.cost);
    }
    expect(compared).toBe(20);
  });

  it('近似解：四元环上得到代价 4，mstWeight = 3，bound = 6', () => {
    const run = runTspApprox(CYCLE4, idOf(CYCLE4, '1'));
    expect(run.result.available).toBe(true);
    expect(run.result.mstWeight).toBe(3);
    expect(run.result.bound).toBe(6);
    expect(run.result.cost).toBe(4);
    expect(run.result.mst.length).toBe(3);
    expect(run.result.order.length).toBe(4);
    expect(new Set(run.result.order).size).toBe(4);
    expect(run.result.tour).toEqual([...run.result.order, idOf(CYCLE4, '1')]);
    checkRun(run, CYCLE4);
  });

  it('近似解：mst 是一棵最小生成树，且 bound = 2·mstWeight', () => {
    const run = runTspApprox(CLRS_UNDIRECTED, idOf(CLRS_UNDIRECTED, '1'));
    expect(run.result.available).toBe(true);
    expect(run.result.mstWeight).toBe(33);
    expect(run.result.bound).toBe(66);
    expect(run.result.mst.length).toBe(5);
    expect(isAcyclic(CLRS_UNDIRECTED, run.result.mst)).toBe(true);
    expect(coveredVertices(CLRS_UNDIRECTED, run.result.mst).size).toBe(6);
    expect(sumWeights(CLRS_UNDIRECTED, run.result.mst)).toBe(33);
  });

  it('近似解：代价落在 [最优值, 2·w(MST)] 区间内，且周游闭合', () => {
    const exact = runTspExact(CLRS_UNDIRECTED, idOf(CLRS_UNDIRECTED, '1'));
    const approx = runTspApprox(CLRS_UNDIRECTED, idOf(CLRS_UNDIRECTED, '1'));
    expect(approx.result.cost).toBeGreaterThanOrEqual(exact.result.cost);
    expect(approx.result.cost).toBeLessThanOrEqual(approx.result.bound);
    expect(approx.result.cost).toBeLessThanOrEqual(2 * exact.result.cost);
    const ids = CLRS_UNDIRECTED.vertices.map((v) => v.id);
    const D = bruteAllPairs(CLRS_UNDIRECTED, ids);
    let sum = 0;
    for (let i = 0; i + 1 < approx.result.tour.length; i++) {
      sum += D[ids.indexOf(approx.result.tour[i])][ids.indexOf(approx.result.tour[i + 1])];
    }
    expect(sum).toBe(approx.result.cost);
    expect(approx.result.tour[0]).toBe(idOf(CLRS_UNDIRECTED, '1'));
    expect(approx.result.tour[approx.result.tour.length - 1]).toBe(idOf(CLRS_UNDIRECTED, '1'));
  });

  it('近似解：随机 20 组满足 1 ≤ 近似比 ≤ 2', () => {
    const rnd = makeRng(17001);
    let compared = 0;
    for (let t = 0; t < 200 && compared < 20; t++) {
      const n = 2 + Math.floor(rnd() * 5);
      const g = randomUndirected(rnd, n, 0.4 + rnd() * 0.4, 9);
      if (myComponents(g).length > 1) continue;
      compared++;
      const ids = g.vertices.map((v) => v.id);
      const D = bruteAllPairs(g, ids);
      const s = 0;
      const exact = runTspExact(g, ids[s]);
      const approx = runTspApprox(g, ids[s]);
      expect(exact.result.available).toBe(true);
      expect(approx.result.available).toBe(true);
      expect(exact.result.cost).toBe(bruteTspCost(D, s));
      expect(approx.result.cost).toBeGreaterThanOrEqual(exact.result.cost);
      expect(approx.result.cost).toBeLessThanOrEqual(2 * exact.result.cost);
      expect(approx.result.cost).toBeLessThanOrEqual(approx.result.bound);
      expect(approx.result.mstWeight).toBe(bruteForestWeight(g));
      expect(new Set(approx.result.order).size).toBe(n);
    }
    expect(compared).toBe(20);
  });

  it('近似解：有向图拒绝运行', () => {
    const g = mk(true, ['1', '2'], [['1', '2', 1]]);
    const run = runTspApprox(g, idOf(g, '1'));
    expect(run.result.available).toBe(false);
    expect(run.steps[0].kind).toBe('unavailable');
    checkRun(run, g);
  });
});
