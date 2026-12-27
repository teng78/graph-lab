import { describe, expect, it } from 'vitest';
import { specToGraph } from '../src/content/spec';
import type { EdgeId, Graph, VertexId } from '../src/core/graph';
import type { AlgorithmRun } from '../src/core/steps';
import { FlowNetwork } from '../src/core/algorithms/connectivity';
import {
  buildFlowArcs,
  isFlow,
  maxFlowValue,
  minCutOf,
  runMaxFlow,
  type MaxFlowResult,
} from '../src/core/algorithms/flow';

const idOf = (g: Graph, label: string): VertexId => g.vertices.find((v) => v.label === label)!.id;
const edgeOf = (g: Graph, a: string, b: string): EdgeId =>
  g.edges.find((e) => {
    const la = g.vertices.find((v) => v.id === e.u)!.label;
    const lb = g.vertices.find((v) => v.id === e.v)!.label;
    return (la === a && lb === b) || (la === b && lb === a);
  })!.id;

function makeGraph(vertices: string[], edges: [string, string, number][], directed: boolean): Graph {
  return specToGraph({
    directed,
    vertices: vertices.map((label) => ({ label })),
    edges: edges.map(([u, v, w]) => ({ u, v, w })),
  });
}

/** 经典 6 顶点网络（源 s、汇 t），最大流 23。 */
function classicNet(): Graph {
  return makeGraph(
    ['s', 'v1', 'v2', 'v3', 'v4', 't'],
    [
      ['s', 'v1', 16],
      ['s', 'v2', 13],
      ['v1', 'v2', 10],
      ['v2', 'v1', 4],
      ['v1', 'v3', 12],
      ['v3', 'v2', 9],
      ['v2', 'v4', 14],
      ['v4', 'v3', 7],
      ['v3', 't', 20],
      ['v4', 't', 4],
    ],
    true,
  );
}

/** 教材图 7.6(b) 的流网络（印刷页 105），最大流 5。 */
function textbookNet(): Graph {
  return makeGraph(
    ['s', 'v1', 'v2', 'v3', 'v4', 't'],
    [
      ['s', 'v1', 2],
      ['s', 'v3', 4],
      ['v1', 'v3', 3],
      ['v3', 'v1', 3],
      ['v2', 'v1', 3],
      ['v1', 'v2', 3],
      ['v3', 'v4', 2],
      ['v4', 'v2', 4],
      ['v2', 't', 4],
      ['v4', 't', 6],
    ],
    true,
  );
}

function chainNet(): Graph {
  return makeGraph(
    ['s', 'a', 'b', 't'],
    [
      ['s', 'a', 3],
      ['a', 'b', 2],
      ['b', 't', 5],
    ],
    true,
  );
}

function assertCutValid(g: Graph, run: AlgorithmRun<MaxFlowResult>): void {
  const { S, T, cutEdges, capacity } = run.result.minCut;
  const inS = new Set(S);
  const inT = new Set(T);
  expect(S.length + T.length).toBe(g.vertices.length);
  expect(new Set([...S, ...T]).size).toBe(g.vertices.length);
  for (const v of S) expect(inT.has(v)).toBe(false);
  for (const v of T) expect(inS.has(v)).toBe(false);
  expect(inS.has(run.result.source)).toBe(true);
  expect(inT.has(run.result.sink)).toBe(true);

  let sum = 0;
  const expected: EdgeId[] = [];
  for (const e of g.edges) {
    if (e.u === e.v) continue;
    const crosses = g.directed ? inS.has(e.u) && inT.has(e.v) : inS.has(e.u) !== inS.has(e.v);
    if (crosses) {
      sum += e.w;
      expected.push(e.id);
    }
  }
  expect([...cutEdges].sort()).toEqual(expected.sort());
  expect(capacity).toBe(sum);
  expect(capacity).toBe(run.result.maxFlow);
}

describe('最大流 / 最小割验收数据', () => {
  it('经典 6 顶点网络：最大流 = 23，最小割容量 = 23', () => {
    const g = classicNet();
    const run = runMaxFlow(g, idOf(g, 's'), idOf(g, 't'));
    expect(run.result.maxFlow).toBe(23);
    expect(run.result.minCut.capacity).toBe(23);
    expect(maxFlowValue(g, idOf(g, 's'), idOf(g, 't'))).toBe(23);
    expect(minCutOf(g, idOf(g, 's'), idOf(g, 't')).capacity).toBe(23);
    assertCutValid(g, run);

    const total = run.result.augmentations.reduce((acc, a) => acc + a.bottleneck, 0);
    expect(total).toBe(23);
    expect(run.result.augmentations[run.result.augmentations.length - 1].flowAfter).toBe(23);
    expect(isFlow(g, idOf(g, 's'), idOf(g, 't'), run.result.flow).ok).toBe(true);
  });

  it('教材图 7.6(b)：最大流 = 5', () => {
    const g = textbookNet();
    const run = runMaxFlow(g, idOf(g, 's'), idOf(g, 't'));
    expect(run.result.maxFlow).toBe(5);
    expect(run.result.minCut.capacity).toBe(5);
    assertCutValid(g, run);
  });

  it('两条不相交路径的并联图：最大流 = 2', () => {
    const g = makeGraph(
      ['s', 'a', 'b', 't'],
      [
        ['s', 'a', 1],
        ['a', 't', 1],
        ['s', 'b', 1],
        ['b', 't', 1],
      ],
      true,
    );
    const run = runMaxFlow(g, idOf(g, 's'), idOf(g, 't'));
    expect(run.result.maxFlow).toBe(2);
    expect(run.result.augmentations.length).toBe(2);
    expect(run.result.augmentations.map((a) => a.bottleneck)).toEqual([1, 1]);
    expect(run.result.minCut.capacity).toBe(2);
    assertCutValid(g, run);
  });

  it('链状图 s–a–b–t（容量 3,2,5）：最大流 = 2，瓶颈边 a–b', () => {
    const g = chainNet();
    const run = runMaxFlow(g, idOf(g, 's'), idOf(g, 't'));
    expect(run.result.maxFlow).toBe(2);
    expect(run.result.augmentations.length).toBe(1);
    expect(run.result.augmentations[0].bottleneck).toBe(2);
    expect(run.result.augmentations[0].path.map((id) => g.vertices.find((v) => v.id === id)!.label)).toEqual([
      's',
      'a',
      'b',
      't',
    ]);
    const ab = edgeOf(g, 'a', 'b');
    expect(run.result.minCut.cutEdges).toEqual([ab]);
    expect(run.result.minCut.capacity).toBe(2);
    expect(run.result.flow[ab]).toBe(2);
    expect(run.result.residual[`${ab}:fwd`]).toBe(0);
    assertCutValid(g, run);
  });
});

describe('无向图：每条边视为一对反向弧', () => {
  it('s–a(3) a–t(2) s–b(2) b–t(3)：最大流 = 4', () => {
    const g = makeGraph(
      ['s', 'a', 'b', 't'],
      [
        ['s', 'a', 3],
        ['a', 't', 2],
        ['s', 'b', 2],
        ['b', 't', 3],
      ],
      false,
    );
    const run = runMaxFlow(g, idOf(g, 's'), idOf(g, 't'));
    expect(run.result.maxFlow).toBe(4);
    expect(run.result.minCut.capacity).toBe(4);
    assertCutValid(g, run);
    expect(isFlow(g, idOf(g, 's'), idOf(g, 't'), run.result.flow).ok).toBe(true);
  });

  it('净流量可以与边的存储方向相反：流量仍记正值，方向由剩余容量判断', () => {
    const g = makeGraph(
      ['s', 'a', 't'],
      [
        ['a', 's', 5],
        ['a', 't', 5],
      ],
      false,
    );
    const run = runMaxFlow(g, idOf(g, 's'), idOf(g, 't'));
    expect(run.result.maxFlow).toBe(5);
    const as = edgeOf(g, 'a', 's');
    expect(run.result.flow[as]).toBe(5);
    // 净流量沿 s→a（边的存储方向是 a→s）：正向剩余容量 = c − x = 10，反向 = 0
    expect(run.result.residual[`${as}:fwd`]).toBe(10);
    expect(run.result.residual[`${as}:bwd`]).toBe(0);
    expect(run.result.minCut.capacity).toBe(5);
    assertCutValid(g, run);

    const arcs = buildFlowArcs(g, run.result);
    const forward = arcs.find((a) => a.edgeId === as && !a.reverse)!;
    const reverse = arcs.find((a) => a.edgeId === as && a.reverse)!;
    expect(forward.flow).toBe(0);
    expect(reverse.flow).toBe(5);
    expect(reverse.u).toBe(idOf(g, 's'));
    expect(reverse.v).toBe(idOf(g, 'a'));
  });

  it('无向链 s–a–b–t（3,2,5）：最大流 = 2', () => {
    const g = makeGraph(
      ['s', 'a', 'b', 't'],
      [
        ['s', 'a', 3],
        ['a', 'b', 2],
        ['b', 't', 5],
      ],
      false,
    );
    const run = runMaxFlow(g, idOf(g, 's'), idOf(g, 't'));
    expect(run.result.maxFlow).toBe(2);
    expect(run.result.minCut.cutEdges).toEqual([edgeOf(g, 'a', 'b')]);
    assertCutValid(g, run);
  });
});

describe('最小割划分的合法性', () => {
  const cases: [string, () => Graph][] = [
    ['经典网络', classicNet],
    ['教材网络', textbookNet],
    ['链', chainNet],
    [
      '含重边与自环',
      () =>
        makeGraph(
          ['s', 'a', 'b', 't'],
          [
            ['s', 'a', 4],
            ['s', 'a', 4],
            ['a', 'b', 5],
            ['b', 'b', 9],
            ['b', 't', 6],
          ],
          true,
        ),
    ],
    [
      '无向圈',
      () =>
        makeGraph(
          ['s', 'a', 'b', 't'],
          [
            ['s', 'a', 3],
            ['a', 'b', 2],
            ['b', 't', 4],
            ['s', 'b', 1],
          ],
          false,
        ),
    ],
  ];

  for (const [label, build] of cases) {
    it(`${label}：S∪T = 全部顶点、S∩T = ∅、s∈S、t∈T，割容量 = 最大流`, () => {
      const g = build();
      const run = runMaxFlow(g, idOf(g, 's'), idOf(g, 't'));
      assertCutValid(g, run);
      expect(maxFlowValue(g, idOf(g, 's'), idOf(g, 't'))).toBe(run.result.maxFlow);
    });
  }
});

describe('isFlow', () => {
  it('接受合法流', () => {
    const g = chainNet();
    const check = isFlow(g, idOf(g, 's'), idOf(g, 't'), {
      [edgeOf(g, 's', 'a')]: 2,
      [edgeOf(g, 'a', 'b')]: 2,
      [edgeOf(g, 'b', 't')]: 2,
    });
    expect(check.ok).toBe(true);
    expect(check.reason).toContain('val(f) = 2');
  });

  it('拒绝不满足守恒约束的流', () => {
    const g = chainNet();
    const check = isFlow(g, idOf(g, 's'), idOf(g, 't'), {
      [edgeOf(g, 's', 'a')]: 3,
      [edgeOf(g, 'a', 'b')]: 2,
      [edgeOf(g, 'b', 't')]: 2,
    });
    expect(check.ok).toBe(false);
    expect(check.reason).toContain('守恒约束');
  });

  it('拒绝超容量的流', () => {
    const g = chainNet();
    const check = isFlow(g, idOf(g, 's'), idOf(g, 't'), {
      [edgeOf(g, 's', 'a')]: 2,
      [edgeOf(g, 'a', 'b')]: 2,
      [edgeOf(g, 'b', 't')]: 9,
    });
    expect(check.ok).toBe(false);
    expect(check.reason).toContain('容量约束');
  });

  it('拒绝负流量与不存在的边', () => {
    const g = chainNet();
    expect(
      isFlow(g, idOf(g, 's'), idOf(g, 't'), { [edgeOf(g, 's', 'a')]: -1 }).ok,
    ).toBe(false);
    expect(isFlow(g, idOf(g, 's'), idOf(g, 't'), { e999: 1 }).ok).toBe(false);
  });

  it('零流总是可行流', () => {
    const g = classicNet();
    expect(isFlow(g, idOf(g, 's'), idOf(g, 't'), {}).ok).toBe(true);
  });

  it('无向图：各边流量大小无法在守恒上配平时被拒绝', () => {
    const g = makeGraph(
      ['s', 'a', 'b', 't'],
      [
        ['s', 'a', 3],
        ['a', 'b', 2],
        ['b', 't', 5],
      ],
      false,
    );
    expect(
      isFlow(g, idOf(g, 's'), idOf(g, 't'), {
        [edgeOf(g, 's', 'a')]: 3,
        [edgeOf(g, 'a', 'b')]: 2,
        [edgeOf(g, 'b', 't')]: 2,
      }).ok,
    ).toBe(false);
    expect(
      isFlow(g, idOf(g, 's'), idOf(g, 't'), {
        [edgeOf(g, 's', 'a')]: 2,
        [edgeOf(g, 'a', 'b')]: 2,
        [edgeOf(g, 'b', 't')]: 2,
      }).ok,
    ).toBe(true);
  });
});

describe('步骤完整性', () => {
  it('每一步都有 kind/title/why，最后一步给出最大流值与最小割容量', () => {
    const g = classicNet();
    const run = runMaxFlow(g, idOf(g, 's'), idOf(g, 't'));
    expect(run.steps.length).toBeGreaterThan(0);
    for (const step of run.steps) {
      expect(typeof step.kind).toBe('string');
      expect(step.kind.length).toBeGreaterThan(0);
      expect(typeof step.title).toBe('string');
      expect(step.title.length).toBeGreaterThan(0);
      expect(typeof step.why).toBe('string');
      expect(step.why.length).toBeGreaterThan(0);
      expect(step.state?.table?.rows.length).toBe(g.edges.length);
    }

    const last = run.steps[run.steps.length - 1];
    expect(last.kind).toBe('done');
    expect(last.title).toContain(String(run.result.maxFlow));
    expect(last.title).toContain(String(run.result.minCut.capacity));
    const val = last.state?.vars?.find((v) => v.name === 'val(f)');
    expect(val?.value).toBe(String(run.result.maxFlow));

    // 步骤里出现的 val(f) 随增广单调不减，最后等于最大流
    const values = run.steps
      .map((s) => s.state?.vars?.find((v) => v.name === 'val(f)')?.value)
      .filter((v): v is string => v !== undefined)
      .map(Number);
    for (let i = 1; i < values.length; i++) expect(values[i]).toBeGreaterThanOrEqual(values[i - 1]);
    expect(values[values.length - 1]).toBe(run.result.maxFlow);

    // 增广路那一步把路上的边标成 path
    const pathStep = run.steps.find((s) => s.kind === 'path')!;
    const marked = Object.keys(pathStep.edgeMarks ?? {}).filter((id) =>
      (pathStep.edgeMarks?.[id] ?? []).includes('path'),
    );
    expect(marked.length).toBe(pathStep.title.split(' → ').length - 1);

    // 最小割那一步把割边标成 cut
    const cutStep = run.steps.find((s) => s.kind === 'cut')!;
    for (const eid of run.result.minCut.cutEdges) {
      expect(cutStep.edgeMarks?.[eid]).toContain('cut');
    }

    expect(run.pseudocode).toHaveLength(11);
    expect(run.pseudocode[3].trim()).toBe('r′′ ← r');
    expect(run.pseudocode[7].trim()).toBe('r′′ ← r − r′');
    expect(run.pseudocode[9]).toContain('+ r′′');
    expect(last.codeLine).toBe(11);
    expect(run.preconditions.length).toBeGreaterThan(0);
  });

  it('队列与已标号顶点在 BFS 步骤里可见', () => {
    const g = chainNet();
    const run = runMaxFlow(g, idOf(g, 's'), idOf(g, 't'));
    const dequeue = run.steps.find((s) => s.kind === 'dequeue')!;
    expect(dequeue.title).toContain('s');
    // 出队后的队列可能为空，标号后才有内容
    const withQueue = run.steps.filter((s) => (s.state?.queue?.length ?? 0) > 0);
    expect(withQueue.length).toBeGreaterThan(0);
    const label = run.steps.find((s) => s.kind === 'label')!;
    const discovered = Object.keys(label.vertexMarks ?? {}).filter((id) =>
      (label.vertexMarks?.[id] ?? []).includes('discovered'),
    );
    expect(discovered.length).toBeGreaterThan(0);
  });
});

describe('与独立实现交叉验证', () => {
  it('随机图（固定种子）：最大流与 connectivity.ts 的 FlowNetwork 一致，且等于最小割容量', () => {
    let seed = 20241207;
    const rnd = () => {
      seed = (seed * 1103515245 + 12345) % 2147483648;
      return seed / 2147483648;
    };
    let checked = 0;
    for (let t = 0; t < 60; t++) {
      const n = 3 + Math.floor(rnd() * 5);
      const labels = Array.from({ length: n }, (_, i) => String(i + 1));
      const edges: [string, string, number][] = [];
      for (let i = 0; i < n; i++) {
        for (let j = 0; j < n; j++) {
          if (i === j) continue;
          if (rnd() < 0.35) edges.push([labels[i], labels[j], 1 + Math.floor(rnd() * 6)]);
        }
      }
      if (edges.length === 0) continue;
      const directed = t % 2 === 0;
      const g = makeGraph(labels, edges, directed);
      const s = idOf(g, labels[0]);
      const sink = idOf(g, labels[n - 1]);

      const run = runMaxFlow(g, s, sink);
      const idx = new Map(g.vertices.map((v, i) => [v.id, i] as const));
      const net = new FlowNetwork(g.vertices.length);
      for (const e of g.edges) {
        net.addArc(idx.get(e.u)!, idx.get(e.v)!, e.w);
        if (!directed) net.addArc(idx.get(e.v)!, idx.get(e.u)!, e.w);
      }
      const expected = net.maxFlow(idx.get(s)!, idx.get(sink)!);

      expect(run.result.maxFlow).toBe(expected);
      expect(run.result.minCut.capacity).toBe(expected);
      assertCutValid(g, run);
      expect(isFlow(g, s, sink, run.result.flow).ok).toBe(true);
      checked += 1;
    }
    expect(checked).toBeGreaterThan(20);
  });
});

describe('不可达与非法输入', () => {
  it('源汇不连通：最大流为 0，S 是源所在分支', () => {
    const g = makeGraph(
      ['s', 'a', 'b', 't'],
      [
        ['s', 'a', 3],
        ['b', 't', 2],
      ],
      true,
    );
    const run = runMaxFlow(g, idOf(g, 's'), idOf(g, 't'));
    expect(run.result.maxFlow).toBe(0);
    expect(run.result.augmentations.length).toBe(0);
    expect(run.result.minCut.S.map((id) => g.vertices.find((v) => v.id === id)!.label).sort()).toEqual(['a', 's']);
    expect(run.result.minCut.T.map((id) => g.vertices.find((v) => v.id === id)!.label).sort()).toEqual(['b', 't']);
    expect(run.result.minCut.cutEdges).toEqual([]);
    expect(run.result.minCut.capacity).toBe(0);
    assertCutValid(g, run);
  });

  it('源或汇不存在、源汇相同、容量为负时抛错', () => {
    const g = chainNet();
    expect(() => runMaxFlow(g, 'nope', idOf(g, 't'))).toThrow();
    expect(() => runMaxFlow(g, idOf(g, 's'), 'nope')).toThrow();
    expect(() => runMaxFlow(g, idOf(g, 's'), idOf(g, 's'))).toThrow();
    expect(() => maxFlowValue(g, idOf(g, 's'), idOf(g, 's'))).toThrow();
    const bad = makeGraph(
      ['s', 't'],
      [['s', 't', -1]],
      true,
    );
    expect(() => runMaxFlow(bad, idOf(bad, 's'), idOf(bad, 't'))).toThrow();
  });
});
