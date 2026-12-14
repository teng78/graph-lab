// 第 9 章：边的染色、顶点的染色。贪心（顺序）着色、精确点色数回溯、多种顺序的用色数对照。
import { compareLabel, type EdgeId, type Graph, type VertexId } from '../graph';
import { cloneLabels, cloneMarks, type AlgorithmRun, type MarkRole, type Step, type StepState } from '../steps';

export interface ColoringCheck {
  ok: boolean;
  reason: string;
  conflictEdges?: EdgeId[];
  conflictVertices?: VertexId[];
}

/** 精确点色数的顶点数上限：回溯是指数级的，超过规模直接报错。 */
export const CHROMATIC_LIMIT = 14;

// ---------------------------------------------------------------------------
// 内部：把图看成无向图（有向图的弧按无向边处理），并给出稳定的邻接顺序
// ---------------------------------------------------------------------------

interface UndirectedView {
  /** 顶点 → 邻点与连接边（自环只出现一次） */
  adj: Map<VertexId, { to: VertexId; edge: EdgeId }[]>;
  /** 顶点 → 关联边 ID（自环只出现一次） */
  inc: Map<VertexId, EdgeId[]>;
  edgeById: Map<EdgeId, { u: VertexId; v: VertexId }>;
  labelOf: Map<VertexId, string>;
}

function undirectedView(g: Graph): UndirectedView {
  const adj = new Map<VertexId, { to: VertexId; edge: EdgeId }[]>();
  const inc = new Map<VertexId, EdgeId[]>();
  const labelOf = new Map<VertexId, string>();
  for (const v of g.vertices) {
    adj.set(v.id, []);
    inc.set(v.id, []);
    labelOf.set(v.id, v.label);
  }
  const edgeById = new Map<EdgeId, { u: VertexId; v: VertexId }>();
  for (const e of g.edges) {
    if (!adj.has(e.u) || !adj.has(e.v)) continue;
    edgeById.set(e.id, { u: e.u, v: e.v });
    adj.get(e.u)!.push({ to: e.v, edge: e.id });
    inc.get(e.u)!.push(e.id);
    if (e.u !== e.v) {
      adj.get(e.v)!.push({ to: e.u, edge: e.id });
      inc.get(e.v)!.push(e.id);
    }
  }
  for (const [, list] of adj) {
    list.sort((a, b) => {
      const c = compareLabel(labelOf.get(a.to) ?? '', labelOf.get(b.to) ?? '');
      return c !== 0 ? c : a.edge < b.edge ? -1 : a.edge > b.edge ? 1 : 0;
    });
  }
  return { adj, inc, edgeById, labelOf };
}

function loopsOf(g: Graph): EdgeId[] {
  return g.edges.filter((e) => e.u === e.v).map((e) => e.id);
}

function isColorNumber(c: unknown): boolean {
  return typeof c === 'number' && Number.isInteger(c) && c >= 1;
}

// ---------------------------------------------------------------------------
// 合法性检查
// ---------------------------------------------------------------------------

export function isProperVertexColoring(g: Graph, colors: Record<VertexId, number>): ColoringCheck {
  const view = undirectedView(g);
  const name = (id: VertexId) => view.labelOf.get(id) ?? id;
  const problems: string[] = [];
  const conflictVertices = new Set<VertexId>();
  const conflictEdges = new Set<EdgeId>();

  const missing: string[] = [];
  const invalid: string[] = [];
  for (const v of g.vertices) {
    const c = colors[v.id];
    if (c === undefined) missing.push(name(v.id));
    else if (!isColorNumber(c)) invalid.push(`${name(v.id)}（${String(c)}）`);
  }
  if (missing.length) problems.push(`顶点 ${missing.join('、')} 未着色`);
  if (invalid.length) problems.push(`顶点 ${invalid.join('、')} 的颜色不是从 1 开始的整数`);

  const clash: string[] = [];
  for (const e of g.edges) {
    if (!view.edgeById.has(e.id)) continue;
    const cu = colors[e.u];
    const cv = colors[e.v];
    if (cu === undefined || cv === undefined) continue;
    if (e.u === e.v) {
      // 自环：顶点与自身相邻，任何颜色都不合法
      conflictEdges.add(e.id);
      conflictVertices.add(e.u);
      clash.push(`${name(e.u)} 上有自环，顶点与自身相邻`);
      continue;
    }
    if (cu === cv) {
      conflictEdges.add(e.id);
      conflictVertices.add(e.u);
      conflictVertices.add(e.v);
      clash.push(`相邻顶点 ${name(e.u)} 与 ${name(e.v)} 同为颜色 ${cu}`);
    }
  }
  if (clash.length) problems.push(clash.join('；'));

  if (problems.length) {
    return {
      ok: false,
      reason: problems.join('；'),
      conflictEdges: g.edges.filter((e) => conflictEdges.has(e.id)).map((e) => e.id),
      conflictVertices: g.vertices.filter((v) => conflictVertices.has(v.id)).map((v) => v.id),
    };
  }
  const uses = new Set(g.vertices.map((v) => colors[v.id])).size;
  return { ok: true, reason: `相邻顶点颜色都不同，是正常顶点染色（共用 ${uses} 种颜色）` };
}

export function isProperEdgeColoring(g: Graph, colors: Record<EdgeId, number>): ColoringCheck {
  const view = undirectedView(g);
  const name = (id: VertexId) => view.labelOf.get(id) ?? id;
  const edgeName = (id: EdgeId) => {
    const e = view.edgeById.get(id);
    return e ? `${name(e.u)}–${name(e.v)}` : id;
  };
  const problems: string[] = [];
  const conflictVertices = new Set<VertexId>();
  const conflictEdges = new Set<EdgeId>();

  const missing: string[] = [];
  const invalid: string[] = [];
  for (const e of g.edges) {
    if (!view.edgeById.has(e.id)) continue;
    const c = colors[e.id];
    if (c === undefined) missing.push(edgeName(e.id));
    else if (!isColorNumber(c)) invalid.push(`${edgeName(e.id)}（${String(c)}）`);
  }
  if (missing.length) problems.push(`边 ${missing.join('、')} 未着色`);
  if (invalid.length) problems.push(`边 ${invalid.join('、')} 的颜色不是从 1 开始的整数`);

  const clash: string[] = [];
  for (const v of g.vertices) {
    const list = view.inc.get(v.id) ?? [];
    for (const eid of list) {
      const e = view.edgeById.get(eid);
      if (!e || e.u !== e.v) continue;
      if (colors[eid] === undefined) continue;
      // 自环：边与自身相邻，任何颜色都不合法
      conflictEdges.add(eid);
      conflictVertices.add(v.id);
      clash.push(`自环 ${edgeName(eid)} 与自身相邻`);
    }
    for (let i = 0; i < list.length; i++) {
      for (let j = i + 1; j < list.length; j++) {
        const a = list[i];
        const b = list[j];
        const ca = colors[a];
        const cb = colors[b];
        if (ca === undefined || cb === undefined) continue;
        if (ca !== cb) continue;
        conflictEdges.add(a);
        conflictEdges.add(b);
        conflictVertices.add(v.id);
        clash.push(`在顶点 ${name(v.id)} 处相邻的边 ${edgeName(a)} 与 ${edgeName(b)} 同为颜色 ${ca}`);
      }
    }
  }
  if (clash.length) problems.push(clash.join('；'));

  if (problems.length) {
    return {
      ok: false,
      reason: problems.join('；'),
      conflictEdges: g.edges.filter((e) => conflictEdges.has(e.id)).map((e) => e.id),
      conflictVertices: g.vertices.filter((v) => conflictVertices.has(v.id)).map((v) => v.id),
    };
  }
  const uses = new Set(g.edges.filter((e) => view.edgeById.has(e.id)).map((e) => colors[e.id])).size;
  return { ok: true, reason: `相邻边颜色都不同，是正常边染色（共用 ${uses} 种颜色）` };
}

// ---------------------------------------------------------------------------
// 贪心（顺序）着色
// ---------------------------------------------------------------------------

export interface GreedyColoring {
  colors: Record<VertexId, number>;
  uses: number;
  order: VertexId[];
}

function effectiveVertexOrder(g: Graph, order?: VertexId[]): VertexId[] {
  const valid = new Set(g.vertices.map((v) => v.id));
  const out: VertexId[] = [];
  const seen = new Set<VertexId>();
  for (const id of order ?? []) {
    if (valid.has(id) && !seen.has(id)) {
      seen.add(id);
      out.push(id);
    }
  }
  for (const v of g.vertices) {
    if (!seen.has(v.id)) {
      seen.add(v.id);
      out.push(v.id);
    }
  }
  return out;
}

function effectiveEdgeOrder(g: Graph, order?: EdgeId[]): EdgeId[] {
  const valid = new Set(g.edges.map((e) => e.id));
  const out: EdgeId[] = [];
  const seen = new Set<EdgeId>();
  for (const id of order ?? []) {
    if (valid.has(id) && !seen.has(id)) {
      seen.add(id);
      out.push(id);
    }
  }
  for (const e of g.edges) {
    if (!seen.has(e.id)) {
      seen.add(e.id);
      out.push(e.id);
    }
  }
  return out;
}

function forbiddenVertexColors(view: UndirectedView, colors: Record<VertexId, number>, v: VertexId): number[] {
  const set = new Set<number>();
  for (const { to } of view.adj.get(v) ?? []) {
    if (to === v) continue;
    const c = colors[to];
    if (c !== undefined) set.add(c);
  }
  return [...set].sort((a, b) => a - b);
}

function forbiddenEdgeColors(view: UndirectedView, colors: Record<EdgeId, number>, eid: EdgeId): number[] {
  const e = view.edgeById.get(eid);
  if (!e) return [];
  const set = new Set<number>();
  for (const x of view.inc.get(e.u) ?? []) {
    if (x !== eid && colors[x] !== undefined) set.add(colors[x]);
  }
  if (e.v !== e.u) {
    for (const x of view.inc.get(e.v) ?? []) {
      if (x !== eid && colors[x] !== undefined) set.add(colors[x]);
    }
  }
  return [...set].sort((a, b) => a - b);
}

function smallestFree(forbidden: number[]): number {
  let c = 1;
  while (forbidden.includes(c)) c++;
  return c;
}

export function greedyColoring(g: Graph, order: VertexId[]): GreedyColoring {
  const view = undirectedView(g);
  const seq = effectiveVertexOrder(g, order);
  const colors: Record<VertexId, number> = {};
  let uses = 0;
  for (const v of seq) {
    const c = smallestFree(forbiddenVertexColors(view, colors, v));
    colors[v] = c;
    if (c > uses) uses = c;
  }
  return { colors, uses, order: seq };
}

export function greedyEdgeColoring(g: Graph, order: EdgeId[]): { colors: Record<EdgeId, number>; uses: number } {
  const view = undirectedView(g);
  const seq = effectiveEdgeOrder(g, order);
  const colors: Record<EdgeId, number> = {};
  let uses = 0;
  for (const eid of seq) {
    const c = smallestFree(forbiddenEdgeColors(view, colors, eid));
    colors[eid] = c;
    if (c > uses) uses = c;
  }
  return { colors, uses };
}

// ---------------------------------------------------------------------------
// 精确点色数：回溯（DSATUR 选点 + 颜色对称性破缺 + 最大团下界）
// ---------------------------------------------------------------------------

function popcount(x: number): number {
  let c = 0;
  let v = x;
  while (v) {
    v &= v - 1;
    c++;
  }
  return c;
}

function maxCliqueSize(n: number, adjMask: number[]): number {
  let best = 0;
  const total = 1 << n;
  for (let s = 1; s < total; s++) {
    let ok = true;
    let m = s;
    while (m) {
      const v = 31 - Math.clz32(m & -m);
      m &= m - 1;
      if ((adjMask[v] & s) !== (s & ~(1 << v))) {
        ok = false;
        break;
      }
    }
    if (ok) {
      const size = popcount(s);
      if (size > best) best = size;
    }
  }
  return best;
}

function tryColorWithK(n: number, adjMask: number[], deg: number[], k: number): number[] | null {
  const color = new Array<number>(n).fill(0);
  const sat = new Array<number>(n).fill(0);
  let maxUsed = 0;
  let budget = 5_000_000;
  const rec = (done: number): boolean => {
    if (done === n) return true;
    if (--budget < 0) throw new Error('顶点染色回溯超出预算，请减小图的规模');
    let best = -1;
    let bestSat = -1;
    let bestDeg = -1;
    for (let v = 0; v < n; v++) {
      if (color[v] !== 0) continue;
      const s = popcount(sat[v]);
      if (s > bestSat || (s === bestSat && deg[v] > bestDeg)) {
        best = v;
        bestSat = s;
        bestDeg = deg[v];
      }
    }
    const v = best;
    const forbidden = sat[v];
    // 只允许「已用颜色 + 1」以内的新颜色：任何染色都可按首次出现顺序重新编号
    const limit = Math.min(k, maxUsed + 1);
    const prevMax = maxUsed;
    for (let c = 1; c <= limit; c++) {
      if (forbidden & (1 << c)) continue;
      color[v] = c;
      if (c > maxUsed) maxUsed = c;
      // 只记录「本次新置位」的邻点，回溯时才能精确撤销
      const added: number[] = [];
      let m = adjMask[v];
      while (m) {
        const u = 31 - Math.clz32(m & -m);
        m &= m - 1;
        if (!(sat[u] & (1 << c))) {
          sat[u] |= 1 << c;
          added.push(u);
        }
      }
      if (rec(done + 1)) return true;
      for (const u of added) sat[u] &= ~(1 << c);
      color[v] = 0;
      maxUsed = prevMax;
    }
    return false;
  };
  return rec(0) ? color : null;
}

interface ExactSolution {
  chi: number;
  colors: Record<VertexId, number>;
}

function solveExact(g: Graph): ExactSolution {
  const n = g.vertices.length;
  if (n > CHROMATIC_LIMIT) {
    throw new Error(`精确着色限制顶点数 ≤ ${CHROMATIC_LIMIT}（回溯是指数级的），当前顶点数 = ${n}`);
  }
  const loops = loopsOf(g);
  if (loops.length) {
    const label = g.vertices.find((v) => v.id === g.edges.find((e) => e.id === loops[0])!.u)?.label ?? loops[0];
    throw new Error(`顶点 ${label} 上有自环：顶点与自身相邻，不存在正常顶点染色`);
  }
  if (n === 0) return { chi: 0, colors: {} };

  const ids = g.vertices.map((v) => v.id);
  const index = new Map<VertexId, number>(ids.map((id, i) => [id, i] as const));
  const adjMask = new Array<number>(n).fill(0);
  for (const e of g.edges) {
    const a = index.get(e.u);
    const b = index.get(e.v);
    if (a === undefined || b === undefined || a === b) continue;
    adjMask[a] |= 1 << b;
    adjMask[b] |= 1 << a;
  }
  const deg = adjMask.map((m) => popcount(m));
  const lower = Math.max(1, maxCliqueSize(n, adjMask));
  const upper = Math.max(lower, greedyColoring(g, colorOrderings(g)[1].order).uses);

  for (let k = lower; k <= upper; k++) {
    const col = tryColorWithK(n, adjMask, deg, k);
    if (!col) continue;
    const colors: Record<VertexId, number> = {};
    ids.forEach((id, i) => {
      colors[id] = col[i];
    });
    return { chi: new Set(col).size, colors };
  }
  throw new Error('精确着色未能在上界内找到合法染色（实现有误）');
}

export function exactColoring(g: Graph): { chi: number; colors: Record<VertexId, number> } {
  const sol = solveExact(g);
  const check = isProperVertexColoring(g, sol.colors);
  if (!check.ok) throw new Error(`精确着色自检失败：${check.reason}`);
  return sol;
}

export function chromaticNumber(g: Graph): number {
  return exactColoring(g).chi;
}

export function maxDegree(g: Graph): number {
  const deg = new Map<VertexId, number>();
  for (const v of g.vertices) deg.set(v.id, 0);
  for (const e of g.edges) {
    if (!deg.has(e.u) || !deg.has(e.v)) continue;
    if (e.u === e.v) {
      // 自环对度贡献 2，与 graph.ts 的 degree 一致
      deg.set(e.u, deg.get(e.u)! + 2);
      continue;
    }
    deg.set(e.u, deg.get(e.u)! + 1);
    deg.set(e.v, deg.get(e.v)! + 1);
  }
  let best = 0;
  for (const v of g.vertices) best = Math.max(best, deg.get(v.id)!);
  return best;
}

// ---------------------------------------------------------------------------
// 顺序：贪心的结果依赖顶点顺序，这里给出几种常见顺序
// ---------------------------------------------------------------------------

export type OrderName = 'natural' | 'degree-desc' | 'degree-asc' | 'largest-first' | 'smallest-last';

function remainingDegrees(g: Graph, remaining: Set<VertexId>): Map<VertexId, number> {
  const d = new Map<VertexId, number>();
  for (const id of remaining) d.set(id, 0);
  for (const e of g.edges) {
    if (!remaining.has(e.u) || !remaining.has(e.v)) continue;
    if (e.u === e.v) {
      d.set(e.u, d.get(e.u)! + 2);
      continue;
    }
    d.set(e.u, d.get(e.u)! + 1);
    d.set(e.v, d.get(e.v)! + 1);
  }
  return d;
}

export function colorOrderings(g: Graph): { name: OrderName; label: string; order: VertexId[] }[] {
  const ids = g.vertices.map((v) => v.id);
  const labelOf = new Map(g.vertices.map((v) => [v.id, v.label] as const));
  const tie = (a: VertexId, b: VertexId) => {
    const c = compareLabel(labelOf.get(a) ?? '', labelOf.get(b) ?? '');
    return c !== 0 ? c : a < b ? -1 : a > b ? 1 : 0;
  };
  const base = remainingDegrees(g, new Set(ids));

  const natural = ids.slice();
  const degreeDesc = [...ids].sort((a, b) => base.get(b)! - base.get(a)! || tie(a, b));
  const degreeAsc = [...ids].sort((a, b) => base.get(a)! - base.get(b)! || tie(a, b));

  // 最大度优先：每次在「剩余子图」里取度最大的顶点
  const largestFirst: VertexId[] = [];
  {
    const rem = new Set(ids);
    while (rem.size) {
      const d = remainingDegrees(g, rem);
      const rest = [...rem].sort((a, b) => d.get(b)! - d.get(a)! || tie(a, b));
      largestFirst.push(rest[0]);
      rem.delete(rest[0]);
    }
  }

  // 最小度最后：反复删去剩余子图里度最小的顶点，再把删除顺序反过来
  const smallestLast: VertexId[] = [];
  {
    const rem = new Set(ids);
    while (rem.size) {
      const d = remainingDegrees(g, rem);
      const rest = [...rem].sort((a, b) => d.get(a)! - d.get(b)! || tie(a, b));
      smallestLast.push(rest[0]);
      rem.delete(rest[0]);
    }
    smallestLast.reverse();
  }

  return [
    { name: 'natural', label: '图中顺序', order: natural },
    { name: 'degree-desc', label: '度降序', order: degreeDesc },
    { name: 'degree-asc', label: '度升序', order: degreeAsc },
    { name: 'largest-first', label: '最大度优先', order: largestFirst },
    { name: 'smallest-last', label: '最小度最后', order: smallestLast },
  ];
}

export function compareColorings(g: Graph): { name: OrderName; label: string; order: VertexId[]; uses: number }[] {
  return colorOrderings(g).map((o) => ({ ...o, uses: greedyColoring(g, o.order).uses }));
}

// ---------------------------------------------------------------------------
// 步骤：贪心顶点着色
// ---------------------------------------------------------------------------

export const GREEDY_COLORING_PSEUDOCODE = [
  'order ← 给定的顶点顺序（缺省为图中顺序）；colors[v] ← 未着色',
  'for order 中的每个顶点 v:',
  '  forbidden ← { colors[u] : u 是 v 的已着色邻点 }',
  '  colors[v] ← 最小的 c ≥ 1 且 c ∉ forbidden',
  '输出 colors；用色数 uses = max colors[v]',
  '对照：精确点色数 χ(G)（回溯，n ≤ 14）判断这次贪心是否最优',
];

export const GREEDY_COLORING_PRECONDITIONS = [
  '颜色编号从 1 开始；相邻顶点必须异色（正常顶点染色）',
  '贪心逐点取「已着色邻点没用过的最小颜色」，结果依赖顺序：换顺序用色数可能不同',
  '本章默认讨论简单图：自环使顶点与自身相邻，此时不存在正常顶点染色（贪心仍会给出颜色，但自检会判定不合法）',
  '有向图的弧按无向边处理（本章只讨论无向图）',
  `精确点色数只在 n ≤ ${CHROMATIC_LIMIT} 时回溯计算；超过规模时 optimal 置 false 并注明未做精确比较`,
];

export function runGreedyColoring(
  g: Graph,
  order?: VertexId[],
): AlgorithmRun<GreedyColoring & { optimal: boolean; chi: number }> {
  const view = undirectedView(g);
  const name = (id: VertexId) => view.labelOf.get(id) ?? id;
  const seq = effectiveVertexOrder(g, order);
  const loops = loopsOf(g);

  const colors: Record<VertexId, number> = {};
  const steps: Step[] = [];
  let vMarks: Record<VertexId, MarkRole[]> = {};
  let eMarks: Record<EdgeId, MarkRole[]> = {};
  let vLabels: Record<VertexId, string> = {};
  let uses = 0;
  let current: VertexId | null = null;

  const setRole = (map: Record<string, MarkRole[]>, id: string, role: MarkRole) => {
    const list = map[id] ?? [];
    if (!list.includes(role)) map[id] = [...list, role];
  };
  const dropRole = (map: Record<string, MarkRole[]>, id: string, role: MarkRole) => {
    if (!map[id]) return;
    map[id] = map[id].filter((r) => r !== role);
  };
  const clearRole = (map: Record<string, MarkRole[]>, role: MarkRole) => {
    for (const k of Object.keys(map)) dropRole(map, k, role);
  };

  const snapshot = (changed?: VertexId, note?: string): StepState => ({
    vars: [
      { name: '当前顶点', value: current ? name(current) : '—', changed: !!changed },
      { name: '用色数', value: String(uses) },
      { name: '已着色', value: `${Object.keys(colors).length}/${g.vertices.length}` },
    ],
    table: {
      headers: ['顶点', '颜色', '禁用色集合'],
      rows: seq.map((id) => {
        const forbidden = forbiddenVertexColors(view, colors, id);
        return {
          key: id,
          cells: [
            { value: name(id) },
            { value: colors[id] === undefined ? '未着色' : String(colors[id]), changed: id === changed },
            { value: forbidden.length ? `{${forbidden.join(', ')}}` : '∅' },
          ],
        };
      }),
    },
    note,
  });

  const push = (kind: string, codeLine: number, title: string, why: string, changed?: VertexId, note?: string) => {
    steps.push({
      kind,
      codeLine,
      title,
      why,
      vertexMarks: cloneMarks(vMarks),
      edgeMarks: cloneMarks(eMarks),
      vertexLabels: cloneLabels(vLabels),
      edgeLabels: {},
      state: snapshot(changed, note),
    });
  };

  push(
    'init',
    1,
    '初始化',
    seq.length
      ? `按顺序 ${seq.map(name).join(' → ')} 逐点着色；所有顶点初始未着色，颜色编号从 1 开始。`
      : '空图：没有顶点需要着色。',
  );

  for (const v of seq) {
    const forbidden = forbiddenVertexColors(view, colors, v);
    const colored: { to: VertexId; c: number }[] = [];
    for (const { to } of view.adj.get(v) ?? []) {
      if (to === v) continue;
      if (colors[to] !== undefined) colored.push({ to, c: colors[to] });
    }
    const c = smallestFree(forbidden);
    const prevUses = uses;
    colors[v] = c;
    if (c > uses) uses = c;
    current = v;

    clearRole(vMarks, 'current');
    clearRole(vMarks, 'conflict');
    clearRole(eMarks, 'current');
    setRole(vMarks, v, 'current');
    setRole(vMarks, v, 'visited');
    vLabels[v] = String(c);
    for (const { to, edge } of view.adj.get(v) ?? []) {
      if (to === v) {
        setRole(eMarks, edge, 'current');
        continue;
      }
      if (colors[to] !== undefined) setRole(vMarks, to, 'conflict');
      setRole(eMarks, edge, 'current');
    }

    const loopNote = view.inc.get(v)?.some((eid) => {
      const e = view.edgeById.get(eid);
      return !!e && e.u === e.v;
    });
    const why =
      (colored.length === 0
        ? `${name(v)} 还没有已着色的邻点，禁用色集合为空，最小可用色是 ${c}。`
        : `已着色邻点 ${colored.map((x) => `${name(x.to)}（${x.c}）`).join('、')} 用过颜色 {${forbidden.join(', ')}}，` +
          `最小可用色是 ${c}。`) +
      (c > prevUses ? ` 这是新开的一种颜色，用色数升到 ${c}。` : ` 没有新开颜色，用色数仍是 ${uses}。`) +
      (loopNote ? ` 注意：${name(v)} 上有自环，顶点与自身相邻，不存在正常顶点染色。` : '');
    push('color', 4, `给 ${name(v)} 着色 ${c}`, why, v);
  }

  let chi = -1;
  let optimal = false;
  let compareText: string;
  try {
    chi = chromaticNumber(g);
    optimal = uses === chi;
    compareText = optimal
      ? `精确点色数 χ = ${chi}，贪心恰好用了 ${uses} 种颜色，达到最优。`
      : `精确点色数 χ = ${chi}，而这次贪心用了 ${uses} 种颜色，没有达到最优——换一种顺序可能更好。`;
  } catch (err) {
    chi = -1;
    optimal = false;
    compareText =
      g.vertices.length > CHROMATIC_LIMIT
        ? `顶点数 ${g.vertices.length} > ${CHROMATIC_LIMIT}，未做精确比较（optimal 置 false，chi 记为 −1）。`
        : `未做精确比较：${err instanceof Error ? err.message : String(err)}`;
  }

  clearRole(vMarks, 'current');
  clearRole(vMarks, 'conflict');
  clearRole(eMarks, 'current');
  current = null;
  push('done', 5, `着色完成：用了 ${uses} 种颜色`, `${compareText}${loops.length ? '（图含自环，不存在正常顶点染色。）' : ''}`);

  const preconditions = [...GREEDY_COLORING_PRECONDITIONS];
  if (chi < 0) preconditions.push('本次未做精确比较：optimal 置 false，chi 记为 −1');

  return {
    steps,
    result: { colors, uses, order: seq, optimal, chi },
    pseudocode: GREEDY_COLORING_PSEUDOCODE,
    preconditions,
  };
}

// ---------------------------------------------------------------------------
// 步骤：贪心边着色
// ---------------------------------------------------------------------------

export const GREEDY_EDGE_COLORING_PSEUDOCODE = [
  'order ← 给定的边顺序（缺省为图中顺序）；colors[e] ← 未着色',
  'for order 中的每条边 e = (u,v):',
  '  forbidden ← { colors[f] : f 与 e 共享端点且已着色 }',
  '  colors[e] ← 最小的 c ≥ 1 且 c ∉ forbidden',
  '输出 colors；用色数 uses = max colors[e]',
  '对照：最大度 Δ；Vizing 定理 χ′(G) ∈ {Δ, Δ+1}（定理编号未核实）',
];

export const GREEDY_EDGE_COLORING_PRECONDITIONS = [
  '颜色编号从 1 开始；共享端点的边必须异色（正常边染色）',
  '贪心逐边取「已着色邻边没用过的最小颜色」，结果依赖边的顺序',
  '最大度 Δ 是边色数的下界：χ′(G) ≥ Δ；二部图一定能用 Δ 种颜色',
  'Vizing 定理：χ′(G) ∈ {Δ, Δ+1}（定理编号未核实）',
  '本章默认讨论简单图：自环与自身相邻，此时不存在正常边染色；有向图的弧按无向边处理',
];

export function runGreedyEdgeColoring(
  g: Graph,
  order?: EdgeId[],
): AlgorithmRun<{ colors: Record<EdgeId, number>; uses: number; delta: number; optimal: boolean }> {
  const view = undirectedView(g);
  const name = (id: VertexId) => view.labelOf.get(id) ?? id;
  const edgeName = (id: EdgeId) => {
    const e = view.edgeById.get(id);
    return e ? `${name(e.u)}–${name(e.v)}` : id;
  };
  const seq = effectiveEdgeOrder(g, order);
  const delta = maxDegree(g);
  const loops = loopsOf(g);

  const colors: Record<EdgeId, number> = {};
  const steps: Step[] = [];
  let vMarks: Record<VertexId, MarkRole[]> = {};
  let eMarks: Record<EdgeId, MarkRole[]> = {};
  let eLabels: Record<EdgeId, string> = {};
  let uses = 0;
  let current: EdgeId | null = null;

  const setRole = (map: Record<string, MarkRole[]>, id: string, role: MarkRole) => {
    const list = map[id] ?? [];
    if (!list.includes(role)) map[id] = [...list, role];
  };
  const dropRole = (map: Record<string, MarkRole[]>, id: string, role: MarkRole) => {
    if (!map[id]) return;
    map[id] = map[id].filter((r) => r !== role);
  };
  const clearRole = (map: Record<string, MarkRole[]>, role: MarkRole) => {
    for (const k of Object.keys(map)) dropRole(map, k, role);
  };

  const snapshot = (changed?: EdgeId, note?: string): StepState => ({
    vars: [
      { name: '当前边', value: current ? edgeName(current) : '—', changed: !!changed },
      { name: '用色数', value: String(uses) },
      { name: '已着色', value: `${Object.keys(colors).length}/${seq.length}` },
    ],
    table: {
      headers: ['边', '颜色', '禁用色集合'],
      rows: seq.map((eid) => {
        const forbidden = forbiddenEdgeColors(view, colors, eid);
        return {
          key: eid,
          cells: [
            { value: edgeName(eid) },
            { value: colors[eid] === undefined ? '未着色' : String(colors[eid]), changed: eid === changed },
            { value: forbidden.length ? `{${forbidden.join(', ')}}` : '∅' },
          ],
        };
      }),
    },
    note,
  });

  const push = (kind: string, codeLine: number, title: string, why: string, changed?: EdgeId, note?: string) => {
    steps.push({
      kind,
      codeLine,
      title,
      why,
      vertexMarks: cloneMarks(vMarks),
      edgeMarks: cloneMarks(eMarks),
      vertexLabels: {},
      edgeLabels: cloneLabels(eLabels),
      state: snapshot(changed, note),
    });
  };

  push(
    'init',
    1,
    '初始化',
    seq.length
      ? `按顺序 ${seq.map(edgeName).join(' → ')} 逐边着色；所有边初始未着色，颜色编号从 1 开始。`
      : '图里没有边：不需要边染色。',
  );

  for (const eid of seq) {
    const e = view.edgeById.get(eid);
    if (!e) continue;
    const forbidden = forbiddenEdgeColors(view, colors, eid);
    const colored: { id: EdgeId; c: number }[] = [];
    const seen = new Set<EdgeId>();
    for (const x of [...(view.inc.get(e.u) ?? []), ...(view.inc.get(e.v) ?? [])]) {
      if (x === eid || seen.has(x)) continue;
      seen.add(x);
      if (colors[x] !== undefined) colored.push({ id: x, c: colors[x] });
    }
    const c = smallestFree(forbidden);
    const prevUses = uses;
    colors[eid] = c;
    if (c > uses) uses = c;
    current = eid;

    clearRole(vMarks, 'current');
    clearRole(eMarks, 'current');
    setRole(eMarks, eid, 'current');
    setRole(eMarks, eid, 'visited');
    eLabels[eid] = String(c);
    setRole(vMarks, e.u, 'current');
    if (e.v !== e.u) setRole(vMarks, e.v, 'current');

    const why =
      (colored.length === 0
        ? `边 ${edgeName(eid)} 还没有已着色的邻边，禁用色集合为空，最小可用色是 ${c}。`
        : `与 ${edgeName(eid)} 共享端点的已着色边 ${colored.map((x) => `${edgeName(x.id)}（${x.c}）`).join('、')} 用过颜色 {${forbidden.join(', ')}}，` +
          `最小可用色是 ${c}。`) +
      (c > prevUses ? ` 这是新开的一种颜色，用色数升到 ${c}。` : ` 没有新开颜色，用色数仍是 ${uses}。`) +
      (e.u === e.v ? ' 注意：这是自环，自环与自身相邻，不存在正常边染色。' : '');
    push('color', 4, `给边 ${edgeName(eid)} 着色 ${c}`, why, eid);
  }

  const optimal = uses === delta;
  const compareText = optimal
    ? `用色数等于最大度 Δ = ${delta}，达到下界（二部图一定能用 Δ 种颜色）。`
    : `用色数 ${uses} 大于最大度 Δ = ${delta}；按 Vizing 定理 χ′ ∈ {Δ, Δ+1} = {${delta}, ${delta + 1}}，` +
      (uses <= delta + 1 ? '这个结果仍在 Vizing 界内。' : '这个结果超出了 Vizing 界，说明边的顺序不理想。');

  clearRole(vMarks, 'current');
  clearRole(eMarks, 'current');
  current = null;
  push('done', 5, `着色完成：用了 ${uses} 种颜色`, `${compareText}${loops.length ? '（图含自环，不存在正常边染色。）' : ''}`);

  return {
    steps,
    result: { colors, uses, delta, optimal },
    pseudocode: GREEDY_EDGE_COLORING_PSEUDOCODE,
    preconditions: GREEDY_EDGE_COLORING_PRECONDITIONS,
  };
}
