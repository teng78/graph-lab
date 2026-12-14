import { describe, expect, it } from 'vitest';
import type { Graph } from '../src/core/graph';
import {
  cartesianProduct,
  complementGraph,
  differenceGraph,
  intersectionGraph,
  joinGraph,
  lineGraph,
  unionGraph,
} from '../src/core/graphOps';

// ---------- 独立工具（不复用被测模块的逻辑） ----------

function mk(vertices: string[], edges: [string, string][], directed = false): Graph {
  const idOf = new Map(vertices.map((l, i) => [l, `v${i + 1}`] as const));
  return {
    directed,
    vertices: vertices.map((label, i) => ({ id: `v${i + 1}`, label, x: 10 * i, y: 20 + i })),
    edges: edges.map(([a, b], i) => ({ id: `e${i + 1}`, u: idOf.get(a)!, v: idOf.get(b)!, w: 1 })),
  };
}

function labelOfId(g: Graph, id: string): string {
  const v = g.vertices.find((x) => x.id === id);
  if (!v) throw new Error(`结果图引用了不存在的顶点 ${id}`);
  return v.label;
}

/** 无向图的边多重集：规范化的 "a-b" → 条数。 */
function edgeCounts(g: Graph): Record<string, number> {
  const out: Record<string, number> = {};
  for (const e of g.edges) {
    const a = labelOfId(g, e.u);
    const b = labelOfId(g, e.v);
    const key = a <= b ? `${a}-${b}` : `${b}-${a}`;
    out[key] = (out[key] ?? 0) + 1;
  }
  return out;
}

/** 有向图的弧多重集：a>b → 条数。 */
function arcCounts(g: Graph): Record<string, number> {
  const out: Record<string, number> = {};
  for (const e of g.edges) {
    const key = `${labelOfId(g, e.u)}>${labelOfId(g, e.v)}`;
    out[key] = (out[key] ?? 0) + 1;
  }
  return out;
}

function labelsInOrder(g: Graph): string[] {
  return g.vertices.map((v) => v.label);
}

/** 独立实现的标签排序：纯数字按数值，其余按字典序。 */
function sortedLabels(g: Graph): string[] {
  const num = (s: string) => (s.trim() !== '' && Number.isFinite(Number(s)) ? Number(s) : null);
  return labelsInOrder(g)
    .slice()
    .sort((a, b) => {
      const na = num(a);
      const nb = num(b);
      if (na !== null && nb !== null) return na - nb;
      if (na !== null) return -1;
      if (nb !== null) return 1;
      return a < b ? -1 : a > b ? 1 : 0;
    });
}

function degreeOf(g: Graph, label: string): number {
  const v = g.vertices.find((x) => x.label === label);
  if (!v) throw new Error(`没有标签为 ${label} 的顶点`);
  let d = 0;
  for (const e of g.edges) {
    if (e.u === v.id) d++;
    if (e.v === v.id) d++;
  }
  return d;
}

/** 结果图的基本健康检查：ID 唯一、标签唯一、边引用存在的顶点。 */
function expectWellFormed(g: Graph): void {
  expect(new Set(g.vertices.map((v) => v.id)).size).toBe(g.vertices.length);
  expect(new Set(g.vertices.map((v) => v.label)).size).toBe(g.vertices.length);
  expect(new Set(g.edges.map((e) => e.id)).size).toBe(g.edges.length);
  const ids = new Set(g.vertices.map((v) => v.id));
  for (const e of g.edges) {
    expect(ids.has(e.u)).toBe(true);
    expect(ids.has(e.v)).toBe(true);
  }
  expect(labelsInOrder(g)).toEqual(sortedLabels(g));
}

// ---------- 验收用图 ----------

const P3 = mk(['1', '2', '3'], [['1', '2'], ['2', '3']]);
const TRI = mk(['1', '2', '3'], [['1', '2'], ['2', '3'], ['1', '3']]);
const PATH_1_2_4 = mk(['1', '2', '4'], [['1', '2'], ['2', '4']]);
const C5 = mk(['1', '2', '3', '4', '5'], [
  ['1', '2'],
  ['2', '3'],
  ['3', '4'],
  ['4', '5'],
  ['5', '1'],
]);
const STAR_K13 = mk(['1', '2', '3', '4'], [
  ['1', '2'],
  ['1', '3'],
  ['1', '4'],
]);
const EMPTY4 = mk(['1', '2', '3', '4'], []);

// ---------- 并 ----------

describe('unionGraph', () => {
  it('顶点集取标签并集，边集取并集', () => {
    const b = mk(['3', '4', '5'], [['3', '4'], ['4', '5']]);
    const r = unionGraph(P3, b);
    expectWellFormed(r);
    expect(r.directed).toBe(false);
    expect(sortedLabels(r)).toEqual(['1', '2', '3', '4', '5']);
    expect(edgeCounts(r)).toEqual({ '1-2': 1, '2-3': 1, '3-4': 1, '4-5': 1 });
  });

  it('按标签对齐：标签相同的顶点视为同一个顶点', () => {
    const a = mk(['1', '2'], [['1', '2']]);
    const b = mk(['2', '3'], [['2', '3']]);
    const r = unionGraph(a, b);
    expectWellFormed(r);
    expect(sortedLabels(r)).toEqual(['1', '2', '3']);
    expect(edgeCounts(r)).toEqual({ '1-2': 1, '2-3': 1 });
  });

  it('两张图都有的边只保留一条（集合并，不是多重集并）', () => {
    const r = unionGraph(TRI, mk(['1', '2', '3'], [['1', '2'], ['2', '3'], ['1', '3']]));
    expect(r.edges.length).toBe(3);
    expect(edgeCounts(r)).toEqual({ '1-2': 1, '1-3': 1, '2-3': 1 });
  });

  it('重边取较大重数', () => {
    const a = mk(['1', '2'], [['1', '2'], ['1', '2']]);
    const b = mk(['1', '2'], [['1', '2']]);
    expect(edgeCounts(unionGraph(a, b))).toEqual({ '1-2': 2 });
  });

  it('与空图求并不改变结构', () => {
    const r = unionGraph(TRI, mk([], []));
    expect(sortedLabels(r)).toEqual(['1', '2', '3']);
    expect(edgeCounts(r)).toEqual({ '1-2': 1, '1-3': 1, '2-3': 1 });
  });

  it('两个有向图求并：方向不同的弧各自保留', () => {
    const a = mk(['1', '2'], [['1', '2']], true);
    const b = mk(['1', '2'], [['2', '1']], true);
    const r = unionGraph(a, b);
    expect(r.directed).toBe(true);
    expect(arcCounts(r)).toEqual({ '1>2': 1, '2>1': 1 });
  });

  it('一张有向一张无向时按无向图处理', () => {
    const a = mk(['1', '2'], [['1', '2']], true);
    const b = mk(['1', '2'], [['2', '1']], false);
    const r = unionGraph(a, b);
    expect(r.directed).toBe(false);
    expect(edgeCounts(r)).toEqual({ '1-2': 1 });
  });
});

// ---------- 交 ----------

describe('intersectionGraph', () => {
  it('只保留两张图都有的顶点与边', () => {
    const r = intersectionGraph(TRI, PATH_1_2_4);
    expectWellFormed(r);
    expect(sortedLabels(r)).toEqual(['1', '2']);
    expect(edgeCounts(r)).toEqual({ '1-2': 1 });
  });

  it('标签集合不相交时得到空图', () => {
    const r = intersectionGraph(P3, mk(['7', '8'], [['7', '8']]));
    expect(r.vertices.length).toBe(0);
    expect(r.edges.length).toBe(0);
  });

  it('重边取较小重数', () => {
    const a = mk(['1', '2'], [['1', '2'], ['1', '2'], ['1', '2']]);
    const b = mk(['1', '2'], [['1', '2'], ['1', '2']]);
    expect(edgeCounts(intersectionGraph(a, b))).toEqual({ '1-2': 2 });
  });

  it('自环按重数取较小', () => {
    const a = mk(['1'], [['1', '1'], ['1', '1']]);
    const b = mk(['1'], [['1', '1']]);
    expect(edgeCounts(intersectionGraph(a, b))).toEqual({ '1-1': 1 });
  });

  it('有向图按弧方向求交', () => {
    const a = mk(['1', '2'], [['1', '2'], ['2', '1']], true);
    const b = mk(['1', '2'], [['1', '2']], true);
    const r = intersectionGraph(a, b);
    expect(r.directed).toBe(true);
    expect(arcCounts(r)).toEqual({ '1>2': 1 });
  });
});

// ---------- 差 ----------

describe('differenceGraph', () => {
  it('顶点集取 A 的全部顶点，边只保留 A 有而 B 没有的', () => {
    const r = differenceGraph(TRI, mk(['1', '2'], [['1', '2']]));
    expectWellFormed(r);
    expect(sortedLabels(r)).toEqual(['1', '2', '3']);
    expect(edgeCounts(r)).toEqual({ '1-3': 1, '2-3': 1 });
  });

  it('B 中独有的顶点不会进入结果', () => {
    const r = differenceGraph(P3, PATH_1_2_4);
    expect(sortedLabels(r)).toEqual(['1', '2', '3']);
    expect(edgeCounts(r)).toEqual({ '2-3': 1 });
  });

  it('重边按 max(0, a−b) 相减', () => {
    const a = mk(['1', '2'], [['1', '2'], ['1', '2'], ['1', '2']]);
    const b = mk(['1', '2'], [['1', '2']]);
    expect(edgeCounts(differenceGraph(a, b))).toEqual({ '1-2': 2 });
    expect(differenceGraph(b, a).edges.length).toBe(0);
  });

  it('A 与自身相减得到无边图（顶点保留）', () => {
    const r = differenceGraph(TRI, TRI);
    expect(sortedLabels(r)).toEqual(['1', '2', '3']);
    expect(r.edges.length).toBe(0);
  });
});

// ---------- 补 ----------

describe('complementGraph', () => {
  it('P3 的补只有边 1–3', () => {
    const r = complementGraph(P3);
    expectWellFormed(r);
    expect(sortedLabels(r)).toEqual(['1', '2', '3']);
    expect(edgeCounts(r)).toEqual({ '1-3': 1 });
  });

  it('完全图的补没有边；无边图的补是完全图', () => {
    expect(complementGraph(TRI).edges.length).toBe(0);
    const k4 = complementGraph(EMPTY4);
    expect(k4.vertices.length).toBe(4);
    expect(k4.edges.length).toBe(6);
  });

  it('C5 的补仍是 C5（每个顶点度为 2，共 5 条边）', () => {
    const r = complementGraph(C5);
    expect(r.edges.length).toBe(5);
    for (const v of r.vertices) expect(degreeOf(r, v.label)).toBe(2);
  });

  it('补图不含自环，也不含原图已有的边', () => {
    const r = complementGraph(C5);
    expect(r.edges.every((e) => e.u !== e.v)).toBe(true);
    const before = edgeCounts(C5);
    for (const e of r.edges) {
      const a = labelOfId(r, e.u);
      const b = labelOfId(r, e.v);
      const key = a <= b ? `${a}-${b}` : `${b}-${a}`;
      expect(before[key]).toBeUndefined();
    }
  });

  it('保留原图的顶点坐标', () => {
    const r = complementGraph(C5);
    for (const v of C5.vertices) {
      const w = r.vertices.find((x) => x.label === v.label)!;
      expect(w.x).toBe(v.x);
      expect(w.y).toBe(v.y);
    }
  });

  it('两次取补回到原图', () => {
    const r = complementGraph(complementGraph(C5));
    expect(edgeCounts(r)).toEqual(edgeCounts(C5));
  });

  it('有向图的补：所有未出现的弧，方向保留', () => {
    const a = mk(['1', '2'], [['1', '2']], true);
    const r = complementGraph(a);
    expect(r.directed).toBe(true);
    expect(arcCounts(r)).toEqual({ '2>1': 1 });
  });
});

// ---------- 线图 ----------

describe('lineGraph', () => {
  it('三角形 K3 的线图仍是 K3，顶点标签是原边名', () => {
    const r = lineGraph(TRI);
    expectWellFormed(r);
    expect(sortedLabels(r)).toEqual(['12', '13', '23']);
    expect(r.edges.length).toBe(3);
  });

  it('路径 P3 的线图是一条边', () => {
    const r = lineGraph(P3);
    expect(sortedLabels(r)).toEqual(['12', '23']);
    expect(edgeCounts(r)).toEqual({ '12-23': 1 });
  });

  it('星 K1,3 的线图是三角形', () => {
    const r = lineGraph(STAR_K13);
    expect(r.vertices.length).toBe(3);
    expect(r.edges.length).toBe(3);
    expect(sortedLabels(r)).toEqual(['12', '13', '14']);
  });

  it('线图没有自环，也没有重边', () => {
    const r = lineGraph(STAR_K13);
    expect(r.edges.every((e) => e.u !== e.v)).toBe(true);
    expect(new Set(r.edges.map((e) => [e.u, e.v].sort().join('|'))).size).toBe(r.edges.length);
  });

  it('平行边：标签去重后仍相邻', () => {
    const a = mk(['1', '2'], [['1', '2'], ['1', '2']]);
    const r = lineGraph(a);
    expect(r.vertices.length).toBe(2);
    expect(new Set(labelsInOrder(r)).size).toBe(2);
    expect(r.edges.length).toBe(1);
  });

  it('自环与同顶点的边相邻', () => {
    const a = mk(['1', '2'], [['1', '1'], ['1', '2']]);
    const r = lineGraph(a);
    expect(r.vertices.length).toBe(2);
    expect(r.edges.length).toBe(1);
  });

  it('没有边的图，线图是空图', () => {
    const r = lineGraph(EMPTY4);
    expect(r.vertices.length).toBe(0);
    expect(r.edges.length).toBe(0);
  });

  it('线图的顶点数 = 原图边数，边数 = 共享端点的边对数', () => {
    const g = mk(['1', '2', '3', '4'], [
      ['1', '2'],
      ['1', '3'],
      ['1', '4'],
      ['2', '3'],
      ['3', '4'],
    ]);
    const r = lineGraph(g);
    expect(r.vertices.length).toBe(g.edges.length);
    // 手工数：与 e(1-2) 相邻：1-3、1-4、2-3 → 3；与 1-3 相邻：1-4、2-3、3-4 → 3；与 1-4 相邻：3-4 → 1；2-3 与 3-4 → 1
    expect(r.edges.length).toBe(3 + 3 + 1 + 1);
  });
});

// ---------- 联 ----------

describe('joinGraph', () => {
  it('K2 与 K2 的联是 K4（6 条边）', () => {
    const a = mk(['1', '2'], [['1', '2']]);
    const b = mk(['3', '4'], [['3', '4']]);
    const r = joinGraph(a, b);
    expectWellFormed(r);
    expect(r.vertices.length).toBe(4);
    expect(r.edges.length).toBe(6);
    for (const v of r.vertices) expect(degreeOf(r, v.label)).toBe(3);
  });

  it('标签冲突时两边分别加前缀 a / b，且结果标签唯一', () => {
    const a = mk(['1', '2'], [['1', '2']]);
    const b = mk(['1', '2'], [['1', '2']]);
    const r = joinGraph(a, b);
    expectWellFormed(r);
    expect(r.vertices.length).toBe(4);
    expect(r.edges.length).toBe(6);
    expect(labelsInOrder(r).slice().sort()).toEqual(['a1', 'a2', 'b1', 'b2']);
  });

  it('标签不冲突时保持原标签', () => {
    const r = joinGraph(P3, mk(['7'], []));
    expect(sortedLabels(r)).toEqual(['1', '2', '3', '7']);
    // P3 的 2 条边 + 7 与 1、2、3 的 3 条边
    expect(r.edges.length).toBe(5);
  });

  it('联保留两侧原有的边与自环', () => {
    const a = mk(['1', '2'], [['1', '2'], ['1', '1']]);
    const b = mk(['3'], []);
    const r = joinGraph(a, b);
    expect(edgeCounts(r)).toEqual({ '1-1': 1, '1-2': 1, '1-3': 1, '2-3': 1 });
  });
});

// ---------- 笛卡尔积 ----------

describe('cartesianProduct', () => {
  it('K2 □ K2 是四边形 C4', () => {
    const k2 = mk(['1', '2'], [['1', '2']]);
    const r = cartesianProduct(k2, k2);
    expectWellFormed(r);
    expect(r.vertices.length).toBe(4);
    expect(r.edges.length).toBe(4);
    expect(labelsInOrder(r)).toContain('(1,1)');
    for (const v of r.vertices) expect(degreeOf(r, v.label)).toBe(2);
  });

  it('P2 □ P3 是梯子：6 个顶点、7 条边', () => {
    const p2 = mk(['1', '2'], [['1', '2']]);
    const p3 = mk(['a', 'b', 'c'], [['a', 'b'], ['b', 'c']]);
    const r = cartesianProduct(p2, p3);
    expect(r.vertices.length).toBe(6);
    expect(r.edges.length).toBe(7);
    expectWellFormed(r);
  });

  it('顶点标签是有序对 (u,v)', () => {
    const r = cartesianProduct(mk(['1'], []), mk(['x', 'y'], [['x', 'y']]));
    expect(labelsInOrder(r)).toEqual(['(1,x)', '(1,y)']);
    expect(r.edges.length).toBe(1);
  });

  it('边只来自「同一坐标不同」的两类，跨类不相邻', () => {
    const k2 = mk(['1', '2'], [['1', '2']]);
    const r = cartesianProduct(k2, k2);
    for (const e of r.edges) {
      const a = labelOfId(r, e.u);
      const b = labelOfId(r, e.v);
      const [a1, a2] = a.slice(1, -1).split(',');
      const [b1, b2] = b.slice(1, -1).split(',');
      const sameFirst = a1 === b1;
      const sameSecond = a2 === b2;
      expect(sameFirst !== sameSecond).toBe(true);
    }
  });

  it('与单点图作积：边数与另一侧相同', () => {
    const r = cartesianProduct(mk(['1'], []), C5);
    expect(r.vertices.length).toBe(5);
    expect(r.edges.length).toBe(5);
  });

  it('两侧都有自环时同一顶点上的重数相加', () => {
    const a = mk(['1'], [['1', '1']]);
    const b = mk(['x'], [['x', 'x']]);
    const r = cartesianProduct(a, b);
    expect(edgeCounts(r)).toEqual({ '(1,x)-(1,x)': 2 });
  });
});

// ---------- 纯函数性 ----------

describe('纯函数：不修改输入图', () => {
  const cases: [string, (a: Graph, b: Graph) => Graph][] = [
    ['union', unionGraph],
    ['intersection', intersectionGraph],
    ['difference', differenceGraph],
    ['complement', (a) => complementGraph(a)],
    ['line-graph', (a) => lineGraph(a)],
    ['join', joinGraph],
    ['cartesian', cartesianProduct],
  ];

  it.each(cases)('%s 不修改输入', (_name, fn) => {
    const a = mk(['1', '2', '3'], [['1', '2'], ['2', '3'], ['1', '1']]);
    const b = mk(['2', '3', '4'], [['2', '3'], ['3', '4']]);
    const beforeA = JSON.stringify(a);
    const beforeB = JSON.stringify(b);
    const r = fn(a, b);
    expect(JSON.stringify(a)).toBe(beforeA);
    expect(JSON.stringify(b)).toBe(beforeB);
    expect(r).not.toBe(a);
    expect(r).not.toBe(b);
    expect(r.vertices).not.toBe(a.vertices);
    expect(r.edges).not.toBe(a.edges);
  });

  it('忽略引用了不存在顶点的边', () => {
    const broken: Graph = {
      directed: false,
      vertices: [{ id: 'v1', label: '1', x: 0, y: 0 }],
      edges: [{ id: 'e1', u: 'v1', v: 'nope', w: 1 }],
    };
    const r = unionGraph(broken, mk([], []));
    expect(r.vertices.length).toBe(1);
    expect(r.edges.length).toBe(0);
  });
});
