import { describe, expect, it } from 'vitest';
import { addEdge, componentCount, parseEdgeList, type Graph } from '../src/core/graph';
import { bruteForceBridges, bruteForceCutVertices, runDfs } from '../src/core/algorithms/dfs';
import { runBfs } from '../src/core/algorithms/bfs';

const byLabel = (g: Graph) => new Map(g.vertices.map((v) => [v.id, v.label] as const));
const idOfLabel = (g: Graph, label: string) => g.vertices.find((v) => v.label === label)!.id;

function sampleGraph(): Graph {
  const { graph, issues } = parseEdgeList('12 23 31 34 45 53 56');
  expect(issues).toEqual([]);
  return graph;
}

describe('2.2 验收数据（必须由算法算出）', () => {
  it('原图：d、low、割点、割边', () => {
    const g = sampleGraph();
    const run = runDfs(g, { start: idOfLabel(g, '1') });
    const lab = byLabel(g);
    const d = g.vertices.map((v) => run.result.d[v.id]);
    const low = g.vertices.map((v) => run.result.low[v.id]);
    expect(d).toEqual([1, 2, 3, 4, 5, 6]);
    expect(low).toEqual([1, 1, 1, 3, 3, 6]);
    expect(run.result.cutVertices.map((id) => lab.get(id)).sort()).toEqual(['3', '5']);
    const bridgeLabels = run.result.bridges.map((eid) => {
      const e = g.edges.find((x) => x.id === eid)!;
      return [lab.get(e.u), lab.get(e.v)].sort().join('-');
    });
    expect(bridgeLabels).toEqual(['5-6']);
    // 访问顺序 1,2,3,4,5,6
    expect(run.result.order.map((id) => lab.get(id))).toEqual(['1', '2', '3', '4', '5', '6']);
  });

  it('加边 2–6 后没有割点也没有割边', () => {
    const g0 = sampleGraph();
    const { graph: g } = addEdge(g0, idOfLabel(g0, '2'), idOfLabel(g0, '6'));
    const run = runDfs(g, { start: idOfLabel(g, '1') });
    expect(run.result.cutVertices).toEqual([]);
    expect(run.result.bridges).toEqual([]);
  });

  it('起点改为 3：根按 DFS 树孩子数判断', () => {
    const g = sampleGraph();
    const run = runDfs(g, { start: idOfLabel(g, '3') });
    const lab = byLabel(g);
    expect(run.result.rootChildCount[idOfLabel(g, '3')]).toBeGreaterThanOrEqual(2);
    expect(run.result.cutVertices.map((id) => lab.get(id))).toContain('3');
  });

  it('回溯时才得到孩子的最终 low（4 返回 3 时 low[4]=3=d[3]）', () => {
    const g = sampleGraph();
    let seen = false;
    runDfs(g, {
      start: idOfLabel(g, '1'),
      pause: (ev) => {
        if (ev.type === 'return' && ev.u && ev.v) {
          const lab = byLabel(g);
          if (lab.get(ev.u) === '3' && lab.get(ev.v) === '4') {
            seen = true;
            expect(ev.low[ev.v]).toBe(3);
            expect(ev.d[ev.u]).toBe(3);
          }
        }
        return undefined;
      },
    });
    expect(seen).toBe(true);
  });
});

describe('与暴力判定交叉验证', () => {
  const cases: [string, string][] = [
    ['路径', '12 23 34 45'],
    ['圈', '12 23 34 41'],
    ['孤立点', '12 23 45 56'],
    ['双三角形共点', '12 23 31 34 45 53'],
    ['星', '12 13 14 15'],
    ['完全图 K4', '12 13 14 23 24 34'],
    ['非连通两块', '12 23 31 45 56 64'],
    ['重边', '12 12 23'],
    ['自环', '11 12 23'],
    ['单点', '12'],
  ];

  for (const [name, spec] of cases) {
    it(name, () => {
      const { graph } = parseEdgeList(spec);
      const run = runDfs(graph);
      expect(new Set(run.result.cutVertices)).toEqual(new Set(bruteForceCutVertices(graph)));
      expect(new Set(run.result.bridges)).toEqual(new Set(bruteForceBridges(graph)));
    });
  }

  it('随机图交叉验证（固定种子）', () => {
    let seed = 20241201;
    const rnd = () => {
      seed = (seed * 1103515245 + 12345) % 2147483648;
      return seed / 2147483648;
    };
    for (let t = 0; t < 200; t++) {
      const n = 2 + Math.floor(rnd() * 6);
      const toks: string[] = [];
      for (let i = 1; i <= n; i++) {
        for (let j = i; j <= n; j++) {
          if (i === j) continue;
          if (rnd() < 0.35) toks.push(`${i}${j}`);
        }
      }
      const { graph } = parseEdgeList(toks.join(' '));
      if (graph.edges.length === 0) continue;
      const run = runDfs(graph);
      expect(new Set(run.result.cutVertices)).toEqual(new Set(bruteForceCutVertices(graph)));
      expect(new Set(run.result.bridges)).toEqual(new Set(bruteForceBridges(graph)));
    }
  });

  it('DFS 森林覆盖所有连通分支', () => {
    const { graph } = parseEdgeList('12 23 31 45 56 64');
    const run = runDfs(graph);
    expect(run.result.roots.length).toBe(componentCount(graph));
    expect(run.result.order.length).toBe(graph.vertices.length);
  });

  it('块：每个块是边集，双三角形共点得两个块', () => {
    const { graph } = parseEdgeList('12 23 31 34 45 53');
    const run = runDfs(graph, { withBlocks: true, start: idOfLabel(graph, '1') });
    expect(run.result.blocks.length).toBe(2);
    const sizes = run.result.blocks.map((b) => b.length).sort();
    expect(sizes).toEqual([3, 3]);
  });

  it('块：DFS 结束时 S 不为空要额外输出（出发点非割点）', () => {
    const { graph } = parseEdgeList('12 23 31');
    const run = runDfs(graph, { withBlocks: true, start: idOfLabel(graph, '1') });
    expect(run.result.blocks.length).toBe(1);
    expect(run.result.blocks[0].length).toBe(3);
  });
});

describe('BFS', () => {
  it('距离与最短路树', () => {
    const g = sampleGraph();
    const run = runBfs(g, idOfLabel(g, '1'));
    const lab = byLabel(g);
    expect(g.vertices.map((v) => run.result.dist[v.id])).toEqual([0, 1, 1, 2, 2, 3]);
    expect(run.result.treeEdges.length).toBe(5);
    expect(lab.get(run.result.parent[idOfLabel(g, '6')]!)).toBe('5');
  });

  it('非连通图得到森林', () => {
    const { graph } = parseEdgeList('12 23 31 45 56 64');
    const run = runBfs(graph);
    expect(run.result.roots.length).toBe(2);
  });
});
