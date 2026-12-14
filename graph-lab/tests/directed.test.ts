import { describe, expect, it } from 'vitest';
import { specToGraph } from '../src/content/spec';
import type { EdgeId, Graph, VertexId } from '../src/core/graph';
import type { AlgorithmRun } from '../src/core/steps';
import {
  bruteForceScc,
  isStronglyConnected,
  isValidTopologicalOrder,
  runCondensationDag,
  runDirectedBfs,
  runReachability,
  runScc,
  runStrongConnectivity,
  runTopologicalSort,
  sortVerticesByLabel,
  withReversedArcs,
} from '../src/core/algorithms/directed';

function mk(directed: boolean, labels: string[], edges: [string, string][]): Graph {
  return specToGraph({
    directed,
    vertices: labels.map((label) => ({ label })),
    edges: edges.map(([u, v]) => ({ u, v })),
  });
}

const labelOf = (g: Graph) => new Map(g.vertices.map((v) => [v.id, v.label] as const));
const idOf = (g: Graph, label: string): VertexId => g.vertices.find((v) => v.label === label)!.id;
const names = (g: Graph, ids: VertexId[]): string[] => ids.map((id) => labelOf(g).get(id)!);
const edgeOf = (g: Graph, id: EdgeId) => g.edges.find((e) => e.id === id)!;

function makeRng(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function randomDigraph(rnd: () => number, n: number, p: number): Graph {
  const edges: [string, string][] = [];
  for (let i = 1; i <= n; i++) {
    for (let j = 1; j <= n; j++) {
      if (i !== j && rnd() < p) edges.push([String(i), String(j)]);
    }
  }
  return mk(true, Array.from({ length: n }, (_, i) => String(i + 1)), edges);
}

function outReach(g: Graph, start: VertexId): Set<VertexId> {
  const seen = new Set<VertexId>([start]);
  const stack = [start];
  while (stack.length) {
    const u = stack.pop()!;
    for (const e of g.edges) {
      if (e.u !== u) continue;
      if (!seen.has(e.v)) {
        seen.add(e.v);
        stack.push(e.v);
      }
    }
  }
  return seen;
}

function inReach(g: Graph, start: VertexId): Set<VertexId> {
  const seen = new Set<VertexId>([start]);
  const stack = [start];
  while (stack.length) {
    const u = stack.pop()!;
    for (const e of g.edges) {
      if (e.v !== u) continue;
      if (!seen.has(e.u)) {
        seen.add(e.u);
        stack.push(e.u);
      }
    }
  }
  return seen;
}

function arcDist(g: Graph, start: VertexId): Map<VertexId, number> {
  const dist = new Map<VertexId, number>([[start, 0]]);
  const queue = [start];
  while (queue.length) {
    const u = queue.shift()!;
    for (const e of g.edges) {
      if (e.u !== u || dist.has(e.v)) continue;
      dist.set(e.v, dist.get(u)! + 1);
      queue.push(e.v);
    }
  }
  return dist;
}

function mutualGroupKeys(g: Graph): string[] {
  const reach = new Map<VertexId, Set<VertexId>>();
  for (const v of g.vertices) reach.set(v.id, outReach(g, v.id));
  const keys = new Set<string>();
  for (const v of g.vertices) {
    const members = g.vertices
      .filter((w) => reach.get(v.id)!.has(w.id) && reach.get(w.id)!.has(v.id))
      .map((w) => w.id)
      .sort();
    keys.add(members.join('|'));
  }
  return [...keys].sort();
}

function hasDirectedCycle(g: Graph): boolean {
  const indeg = new Map<VertexId, number>(g.vertices.map((v) => [v.id, 0] as const));
  for (const e of g.edges) indeg.set(e.v, (indeg.get(e.v) ?? 0) + 1);
  const queue = g.vertices.map((v) => v.id).filter((id) => indeg.get(id) === 0);
  let removed = 0;
  while (queue.length) {
    const u = queue.shift()!;
    removed++;
    for (const e of g.edges) {
      if (e.u !== u) continue;
      const d = indeg.get(e.v)! - 1;
      indeg.set(e.v, d);
      if (d === 0) queue.push(e.v);
    }
  }
  return removed !== g.vertices.length;
}

function validTopoOrder(g: Graph, order: VertexId[]): boolean {
  if (order.length !== g.vertices.length) return false;
  if (new Set(order).size !== g.vertices.length) return false;
  const pos = new Map<VertexId, number>(order.map((id, i) => [id, i] as const));
  for (const e of g.edges) {
    if (!pos.has(e.u) || !pos.has(e.v)) return false;
    if (pos.get(e.u)! >= pos.get(e.v)!) return false;
  }
  return true;
}

function checkRun(run: AlgorithmRun<unknown>, g: Graph): void {
  expect(run.pseudocode.length).toBeGreaterThan(0);
  expect(run.preconditions.length).toBeGreaterThan(0);
  expect(run.steps.length).toBeGreaterThan(0);
  const vids = new Set(g.vertices.map((v) => v.id));
  const eids = new Set(g.edges.map((e) => e.id));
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

function checkRunLoose(run: AlgorithmRun<unknown>): void {
  expect(run.pseudocode.length).toBeGreaterThan(0);
  expect(run.preconditions.length).toBeGreaterThan(0);
  expect(run.steps.length).toBeGreaterThan(0);
  for (const s of run.steps) {
    expect(s.title.trim().length).toBeGreaterThan(0);
    expect(s.why.trim().length).toBeGreaterThan(0);
    expect(s.codeLine).toBeGreaterThanOrEqual(1);
    expect(s.codeLine!).toBeLessThanOrEqual(run.pseudocode.length);
    expect(s.state).toBeDefined();
  }
}

const LAYERED = mk(true, ['1', '2', '3', '4', '5', '6', '7'], [
  ['1', '2'],
  ['1', '3'],
  ['1', '4'],
  ['2', '5'],
  ['3', '5'],
  ['3', '6'],
  ['4', '6'],
  ['5', '7'],
  ['6', '7'],
  ['7', '1'],
]);

const SCC_GRAPH = mk(true, ['1', '2', '3', '4', '5', '6', '7', '8'], [
  ['1', '2'],
  ['2', '3'],
  ['3', '1'],
  ['3', '4'],
  ['4', '5'],
  ['5', '6'],
  ['6', '4'],
  ['6', '7'],
  ['7', '8'],
]);

describe('7.1 可达性', () => {
  it('DFS 与 BFS 两种模式给出相同的可达集', () => {
    const dfs = runReachability(LAYERED, idOf(LAYERED, '1'));
    const bfs = runReachability(LAYERED, idOf(LAYERED, '1'), { mode: 'bfs' });
    expect(dfs.result.reachable.length).toBe(7);
    expect(dfs.result.unreachable).toEqual([]);
    expect(new Set(bfs.result.reachable)).toEqual(new Set(dfs.result.reachable));
    expect(bfs.result.unreachable).toEqual([]);
    checkRun(dfs, LAYERED);
    checkRun(bfs, LAYERED);
  });

  it('弧的方向决定可达性：反向弧走不通', () => {
    const g = mk(true, ['1', '2', '3'], [
      ['1', '2'],
      ['3', '2'],
    ]);
    const fromOne = runReachability(g, idOf(g, '1'));
    expect(names(g, fromOne.result.reachable)).toEqual(['1', '2']);
    expect(names(g, fromOne.result.unreachable)).toEqual(['3']);

    const fromThree = runReachability(g, idOf(g, '3'));
    expect(names(g, fromThree.result.reachable)).toEqual(['2', '3']);
    expect(names(g, fromThree.result.order)).toEqual(['3', '2']);
    expect(names(g, fromThree.result.unreachable)).toEqual(['1']);
    expect(fromThree.result.reachable).not.toContain(idOf(g, '1'));
  });

  it('DFS 模式：出弧逆序入栈，先弹出标签最小的邻点', () => {
    const run = runReachability(LAYERED, idOf(LAYERED, '1'));
    expect(names(LAYERED, run.result.order)).toEqual(['1', '4', '3', '2', '5', '7', '6']);
  });

  it('BFS 模式：访问顺序按层推进', () => {
    const run = runReachability(LAYERED, idOf(LAYERED, '1'), { mode: 'bfs' });
    expect(names(LAYERED, run.result.order)).toEqual(['1', '2', '3', '4', '5', '6', '7']);
  });

  it('搜索树：每条树弧的起点正是终点的 parent，树弧数 = 可达数 − 1', () => {
    const run = runReachability(LAYERED, idOf(LAYERED, '1'));
    const start = idOf(LAYERED, '1');
    expect(run.result.parent[start]).toBeNull();
    expect(run.result.tree.length).toBe(run.result.reachable.length - 1);
    for (const eid of run.result.tree) {
      const e = edgeOf(LAYERED, eid);
      expect(run.result.parent[e.v]).toBe(e.u);
      expect(run.result.reachable).toContain(e.u);
      expect(run.result.reachable).toContain(e.v);
    }
    expect(run.result.order.length).toBe(run.result.reachable.length);
  });

  it('自环与重边不改变可达集', () => {
    const base = mk(true, ['1', '2', '3'], [
      ['1', '2'],
      ['2', '3'],
    ]);
    const messy = mk(true, ['1', '2', '3'], [
      ['1', '1'],
      ['1', '2'],
      ['1', '2'],
      ['2', '3'],
      ['3', '3'],
    ]);
    const a = runReachability(base, idOf(base, '1'));
    const b = runReachability(messy, idOf(messy, '1'));
    expect(new Set(names(messy, b.result.reachable))).toEqual(new Set(names(base, a.result.reachable)));
    expect(names(messy, b.result.unreachable)).toEqual([]);
  });

  it('起点不存在：可达集为空，步骤说明原因', () => {
    const run = runReachability(LAYERED, 'v99');
    expect(run.result.reachable).toEqual([]);
    expect(run.result.unreachable.length).toBe(7);
    expect(run.result.order).toEqual([]);
    expect(run.result.tree).toEqual([]);
    expect(run.steps.length).toBe(1);
    expect(run.steps[0].kind).toBe('no-start');
    checkRun(run, LAYERED);
  });

  it('最后一步与 result 一致：结束步骤复述可达集与不可达集合', () => {
    const g = mk(true, ['1', '2', '3'], [
      ['1', '2'],
      ['3', '2'],
    ]);
    const run = runReachability(g, idOf(g, '1'));
    const last = run.steps[run.steps.length - 1];
    expect(last.kind).toBe('done');
    expect(last.why).toContain(String(run.result.reachable.length));
    expect(last.why).toContain('3');
    expect(last.why).toContain('1');
  });

  it('随机 30 组：可达集与独立闭包交叉验证', () => {
    const rnd = makeRng(7121);
    for (let t = 0; t < 30; t++) {
      const n = 2 + Math.floor(rnd() * 6);
      const g = randomDigraph(rnd, n, 0.25 + rnd() * 0.4);
      const start = g.vertices[Math.floor(rnd() * n)].id;
      const expected = outReach(g, start);
      for (const mode of ['dfs', 'bfs'] as const) {
        const run = runReachability(g, start, { mode });
        expect(new Set(run.result.reachable)).toEqual(expected);
        expect(run.result.unreachable.length).toBe(n - expected.size);
        expect(run.result.tree.length).toBe(expected.size - 1);
      }
    }
  });
});

describe('7.2 有向 BFS（按弧数计距离）', () => {
  it('分层结果：dist 与 layers 由弧数决定', () => {
    const run = runDirectedBfs(LAYERED, idOf(LAYERED, '1'));
    expect(LAYERED.vertices.map((v) => run.result.dist[v.id])).toEqual([0, 1, 1, 1, 2, 2, 3]);
    expect(run.result.layers.map((l) => names(LAYERED, l))).toEqual([['1'], ['2', '3', '4'], ['5', '6'], ['7']]);
    expect(run.result.unreachable).toEqual([]);
    expect(run.result.tree.length).toBe(6);
    checkRun(run, LAYERED);
  });

  it('BFS 树弧逐跳距离恰好递增 1，且 parent 与树弧一致', () => {
    const run = runDirectedBfs(LAYERED, idOf(LAYERED, '1'));
    for (const eid of run.result.tree) {
      const e = edgeOf(LAYERED, eid);
      expect(run.result.dist[e.v]).toBe(run.result.dist[e.u] + 1);
      expect(run.result.parent[e.v]).toBe(e.u);
      expect(run.result.parentEdge[e.v]).toBe(eid);
    }
  });

  it('不可达顶点没有 dist，并被列入 unreachable', () => {
    const g = mk(true, ['1', '2', '3', '4'], [
      ['1', '2'],
      ['3', '4'],
    ]);
    const run = runDirectedBfs(g, idOf(g, '1'));
    expect(g.vertices.map((v) => run.result.dist[v.id])).toEqual([0, 1, undefined, undefined]);
    expect(names(g, run.result.unreachable)).toEqual(['3', '4']);
    expect(run.result.layers.length).toBe(2);
  });

  it('起点不存在：距离表为空', () => {
    const run = runDirectedBfs(LAYERED, 'v99');
    expect(run.result.dist).toEqual({});
    expect(run.result.layers).toEqual([]);
    expect(run.result.unreachable.length).toBe(7);
    expect(run.steps[0].kind).toBe('no-start');
    checkRun(run, LAYERED);
  });

  it('最后一步与 result 一致：结束步骤复述层数与不可达集合', () => {
    const run = runDirectedBfs(LAYERED, idOf(LAYERED, '1'));
    const last = run.steps[run.steps.length - 1];
    expect(last.kind).toBe('done');
    expect(last.why).toContain(String(run.result.layers.length));
  });

  it('随机 30 组：距离与独立 BFS 交叉验证', () => {
    const rnd = makeRng(20417);
    for (let t = 0; t < 30; t++) {
      const n = 2 + Math.floor(rnd() * 6);
      const g = randomDigraph(rnd, n, 0.2 + rnd() * 0.45);
      const start = g.vertices[Math.floor(rnd() * n)].id;
      const expected = arcDist(g, start);
      const run = runDirectedBfs(g, start);
      for (const v of g.vertices) {
        const want = expected.get(v.id);
        if (want === undefined) {
          expect(run.result.dist[v.id]).toBeUndefined();
          expect(run.result.unreachable).toContain(v.id);
        } else {
          expect(run.result.dist[v.id]).toBe(want);
        }
      }
      expect(run.result.tree.length).toBe(expected.size - 1);
    }
  });
});

describe('7.3 强连通分量（Tarjan）', () => {
  it('经典例子：分量划分、发现时刻 d 与 low 值', () => {
    const run = runScc(SCC_GRAPH);
    expect(run.result.components.map((c) => names(SCC_GRAPH, c))).toEqual([
      ['8'],
      ['7'],
      ['4', '5', '6'],
      ['1', '2', '3'],
    ]);
    expect(SCC_GRAPH.vertices.map((v) => run.result.d[v.id])).toEqual([1, 2, 3, 4, 5, 6, 7, 8]);
    expect(SCC_GRAPH.vertices.map((v) => run.result.low[v.id])).toEqual([1, 1, 1, 4, 4, 4, 7, 8]);
    expect(names(SCC_GRAPH, run.result.order)).toEqual(['1', '2', '3', '4', '5', '6', '7', '8']);
    checkRun(run, SCC_GRAPH);
  });

  it('分量编号先输出汇分量，缩点拓扑序是编号的逆序', () => {
    const run = runScc(SCC_GRAPH);
    expect(run.result.topoOrder).toEqual(['c4', 'c3', 'c2', 'c1']);
    const pos = new Map(run.result.topoOrder.map((id, i) => [id, i] as const));
    for (const e of run.result.condensation.edges) {
      expect(pos.get(e.u)!).toBeLessThan(pos.get(e.v)!);
    }
  });

  it('缩点 DAG：顶点数 = 分量数，弧只连接不同分量', () => {
    const run = runScc(SCC_GRAPH);
    const dag = run.result.condensation;
    expect(dag.vertices.length).toBe(run.result.components.length);
    expect(dag.vertices.map((v) => v.label)).toEqual(['8', '7', '4,5,6', '1,2,3']);
    expect(dag.edges.length).toBe(3);
    for (const e of dag.edges) {
      expect(e.u).not.toBe(e.v);
      expect(run.result.componentOf[SCC_GRAPH.vertices[0].id]).toBeDefined();
    }
    expect(dag.edges.map((e) => `${e.u}->${e.v}`).sort()).toEqual(['c2->c1', 'c3->c2', 'c4->c3']);
  });

  it('每个分量内部任意两点互相可达（不变式）', () => {
    const run = runScc(SCC_GRAPH);
    for (const comp of run.result.components) {
      for (const a of comp) {
        for (const b of comp) {
          expect(outReach(SCC_GRAPH, a).has(b)).toBe(true);
        }
      }
    }
  });

  it('自环与重边不影响分量划分', () => {
    const g = mk(true, ['1', '2', '3', '4'], [
      ['1', '1'],
      ['1', '2'],
      ['1', '2'],
      ['2', '3'],
      ['3', '1'],
      ['3', '4'],
      ['4', '4'],
    ]);
    const run = runScc(g);
    expect(run.result.components.map((c) => names(g, c).sort())).toEqual([['4'], ['1', '2', '3']]);
    expect(new Set(run.result.components.map((c) => c.slice().sort().join('|')))).toEqual(new Set(mutualGroupKeys(g)));
  });

  it('最后一步与 result 一致：结束步骤复述分量数与缩点规模', () => {
    const run = runScc(SCC_GRAPH);
    const last = run.steps[run.steps.length - 1];
    expect(last.kind).toBe('done');
    expect(last.why).toContain(String(run.result.components.length));
    expect(last.why).toContain(String(run.result.condensation.edges.length));
  });

  it('随机 40 组：与暴力 SCC 枚举交叉验证', () => {
    const rnd = makeRng(99371);
    for (let t = 0; t < 40; t++) {
      const n = 2 + Math.floor(rnd() * 6);
      const g = randomDigraph(rnd, n, 0.2 + rnd() * 0.5);
      const run = runScc(g);
      const tarjan = new Set(run.result.components.map((c) => c.slice().sort().join('|')));
      const brute = new Set(bruteForceScc(g).map((c) => c.slice().sort().join('|')));
      const mine = new Set(mutualGroupKeys(g));
      expect(tarjan).toEqual(brute);
      expect(tarjan).toEqual(mine);
      expect(run.result.components.reduce((acc, c) => acc + c.length, 0)).toBe(n);
    }
  });
});

describe('7.3 强连通判定', () => {
  it('有向圈强连通：正反可达集都是全部顶点', () => {
    const g = mk(true, ['1', '2', '3', '4'], [
      ['1', '2'],
      ['2', '3'],
      ['3', '4'],
      ['4', '1'],
    ]);
    const run = runStrongConnectivity(g);
    expect(run.result.stronglyConnected).toBe(true);
    expect(run.result.forward.length).toBe(4);
    expect(run.result.backward.length).toBe(4);
    expect(run.result.witness).toBeNull();
    expect(isStronglyConnected(g)).toBe(true);
    expect(run.steps[run.steps.length - 1].kind).toBe('done');
    checkRun(run, g);
  });

  it('有向路径不强连通，并给出与参照点不互相可达的反例', () => {
    const g = mk(true, ['1', '2', '3'], [
      ['1', '2'],
      ['2', '3'],
    ]);
    const run = runStrongConnectivity(g);
    expect(run.result.stronglyConnected).toBe(false);
    expect(names(g, run.result.forward)).toEqual(['1', '2', '3']);
    expect(names(g, run.result.backward)).toEqual(['1']);
    expect(run.result.witness).toBe(idOf(g, '2'));
    expect(isStronglyConnected(g)).toBe(false);
  });

  it('空图按约定视为强连通', () => {
    const g = mk(true, [], []);
    const run = runStrongConnectivity(g);
    expect(run.result.stronglyConnected).toBe(true);
    expect(run.result.forward).toEqual([]);
    expect(run.result.backward).toEqual([]);
    expect(run.result.witness).toBeNull();
    expect(run.steps.length).toBe(1);
    checkRun(run, g);
  });

  it('随机 30 组：正反可达集与独立搜索交叉验证', () => {
    const rnd = makeRng(55213);
    for (let t = 0; t < 30; t++) {
      const n = 2 + Math.floor(rnd() * 6);
      const g = randomDigraph(rnd, n, 0.2 + rnd() * 0.5);
      const root = g.vertices[0].id;
      const fwd = outReach(g, root);
      const bwd = inReach(g, root);
      const run = runStrongConnectivity(g);
      expect(new Set(run.result.forward)).toEqual(fwd);
      expect(new Set(run.result.backward)).toEqual(bwd);
      expect(run.result.stronglyConnected).toBe(fwd.size === n && bwd.size === n);
      if (!run.result.stronglyConnected) {
        expect(run.result.witness).not.toBeNull();
        const w = run.result.witness!;
        expect(fwd.has(w) && bwd.has(w)).toBe(false);
      }
    }
  });
});

describe('弧反转', () => {
  it('全部弧反向：反向图中的可达集等于原图的反向可达集', () => {
    const g = mk(true, ['1', '2', '3', '4', '5'], [
      ['1', '2'],
      ['2', '3'],
      ['3', '4'],
      ['5', '4'],
      ['4', '5'],
    ]);
    const rev = withReversedArcs(g);
    for (const v of g.vertices) {
      const run = runReachability(rev, v.id);
      expect(new Set(run.result.reachable)).toEqual(inReach(g, v.id));
    }
    expect(rev.vertices.map((v) => v.id)).toEqual(g.vertices.map((v) => v.id));
  });

  it('只反转指定弧，其余保持方向，且不修改原图', () => {
    const g = mk(true, ['1', '2', '3'], [
      ['1', '2'],
      ['2', '3'],
      ['3', '1'],
    ]);
    const arcs = (x: Graph) => x.edges.map((e) => `${labelOf(x).get(e.u)}->${labelOf(x).get(e.v)}`);
    const before = arcs(g);
    const rev = withReversedArcs(g, [g.edges[0].id]);
    expect(arcs(rev)).toEqual(['2->1', '2->3', '3->1']);
    expect(arcs(g)).toEqual(before);
    expect(rev.edges[1]).not.toBe(g.edges[1]);
    expect(rev.vertices[0]).not.toBe(g.vertices[0]);
  });
});

describe('7.4 拓扑排序', () => {
  it('DAG：给出拓扑序且每条弧的起点排在终点之前', () => {
    const g = mk(true, ['1', '2', '3', '4', '5'], [
      ['1', '2'],
      ['1', '3'],
      ['2', '3'],
      ['3', '4'],
      ['4', '5'],
    ]);
    const run = runTopologicalSort(g);
    expect(run.result.hasCycle).toBe(false);
    expect(names(g, run.result.order!)).toEqual(['1', '2', '3', '4', '5']);
    expect(validTopoOrder(g, run.result.order!)).toBe(true);
    expect(isValidTopologicalOrder(g, run.result.order!)).toBe(true);
    expect(run.steps[run.steps.length - 1].kind).toBe('done');
    checkRun(run, g);
  });

  it('finishOrder 的逆序就是拓扑序', () => {
    const g = mk(true, ['1', '2', '3', '4'], [
      ['1', '2'],
      ['2', '3'],
      ['1', '4'],
      ['4', '3'],
    ]);
    const run = runTopologicalSort(g);
    expect(run.result.order).toEqual([...run.result.finishOrder].reverse());
    expect(validTopoOrder(g, run.result.order!)).toBe(true);
  });

  it('有圈：不给拓扑序，但给出真正的有向圈', () => {
    const g = mk(true, ['1', '2', '3'], [
      ['1', '2'],
      ['2', '3'],
      ['3', '1'],
    ]);
    const run = runTopologicalSort(g);
    expect(run.result.hasCycle).toBe(true);
    expect(run.result.order).toBeNull();
    expect(names(g, run.result.cycle)).toEqual(['1', '2', '3', '1']);
    expect(run.result.cycleEdges.length).toBe(3);
    const cyc = run.result.cycle;
    for (let i = 0; i + 1 < cyc.length; i++) {
      const e = edgeOf(g, run.result.cycleEdges[i]);
      expect(e.u).toBe(cyc[i]);
      expect(e.v).toBe(cyc[i + 1]);
    }
    expect(run.steps[run.steps.length - 1].kind).toBe('done');
    checkRun(run, g);
  });

  it('自环就是长度为 1 的有向圈', () => {
    const g = mk(true, ['1', '2'], [
      ['1', '1'],
      ['1', '2'],
    ]);
    const run = runTopologicalSort(g);
    expect(run.result.hasCycle).toBe(true);
    expect(run.result.order).toBeNull();
    expect(run.result.cycleEdges.length).toBe(1);
    expect(edgeOf(g, run.result.cycleEdges[0]).u).toBe(edgeOf(g, run.result.cycleEdges[0]).v);
  });

  it('随机 40 组：hasCycle 与独立的 Kahn 判定交叉验证', () => {
    const rnd = makeRng(880011);
    for (let t = 0; t < 40; t++) {
      const n = 2 + Math.floor(rnd() * 6);
      const g = randomDigraph(rnd, n, 0.15 + rnd() * 0.4);
      const expected = hasDirectedCycle(g);
      const run = runTopologicalSort(g);
      expect(run.result.hasCycle).toBe(expected);
      if (!expected) {
        expect(run.result.order).not.toBeNull();
        expect(validTopoOrder(g, run.result.order!)).toBe(true);
        expect(isValidTopologicalOrder(g, run.result.order!)).toBe(true);
      } else {
        expect(run.result.order).toBeNull();
        expect(run.result.cycleEdges.length).toBeGreaterThan(0);
      }
    }
  });
});

describe('7.4 缩点 DAG', () => {
  it('缩点后的图无圈，拓扑序合法', () => {
    const run = runCondensationDag(SCC_GRAPH);
    const dag = run.result.dag;
    expect(dag.vertices.length).toBe(4);
    expect(dag.edges.length).toBe(3);
    expect(hasDirectedCycle(dag)).toBe(false);
    expect(validTopoOrder(dag, run.result.topoOrder)).toBe(true);
    checkRunLoose(run);
  });

  it('arcsOf 覆盖全部跨分量弧，且条数等于缩点弧权值', () => {
    const run = runCondensationDag(SCC_GRAPH);
    const covered = new Set<EdgeId>();
    for (const e of run.result.dag.edges) {
      const list = run.result.arcsOf[e.id];
      expect(list.length).toBe(e.w);
      for (const id of list) {
        expect(covered.has(id)).toBe(false);
        covered.add(id);
        const orig = edgeOf(SCC_GRAPH, id);
        expect(run.result.componentOf[orig.u]).toBe(e.u);
        expect(run.result.componentOf[orig.v]).toBe(e.v);
      }
    }
    let cross = 0;
    for (const e of SCC_GRAPH.edges) {
      if (run.result.componentOf[e.u] !== run.result.componentOf[e.v]) cross++;
    }
    expect(covered.size).toBe(cross);
  });

  it('分量成员与 componentOf 一致，且与暴力枚举相同', () => {
    const run = runCondensationDag(SCC_GRAPH);
    const members = new Set(run.result.components.map((c) => c.slice().sort().join('|')));
    expect(members).toEqual(new Set(bruteForceScc(SCC_GRAPH).map((c) => c.slice().sort().join('|'))));
    for (const comp of run.result.components) {
      for (const id of comp) {
        const cid = run.result.componentOf[id];
        expect(run.result.dag.vertices.find((v) => v.id === cid)!.label).toContain(labelOf(SCC_GRAPH).get(id)!);
      }
    }
  });

  it('sortVerticesByLabel：数字标签按数值排序', () => {
    const g = mk(true, ['10', '9', '2', 'a'], []);
    expect(names(g, sortVerticesByLabel(g, g.vertices.map((v) => v.id)))).toEqual(['2', '9', '10', 'a']);
  });
});
