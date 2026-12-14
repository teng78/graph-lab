// Steiner 树：卷五的「最近终端贪心」近似（严格照伪代码）+ 小图精确枚举。
import { adjacency, compareLabel, type EdgeId, type Graph, type VertexId } from '../graph';
import {
  cloneLabels,
  cloneMarks,
  mark,
  type AlgorithmRun,
  type MarkRole,
  type Step,
  type TableRow,
} from '../steps';

export interface SteinerRound {
  i: number;
  chosen: VertexId;
  dist: number;
  pathVertices: VertexId[];
  pathEdges: EdgeId[];
  V: VertexId[];
  E: EdgeId[];
  cost: number;
}

export interface SteinerApproxResult {
  rounds: SteinerRound[];
  vertices: VertexId[];
  edges: EdgeId[];
  cost: number;
  note?: string;
}

export interface SteinerExactResult {
  available: boolean;
  reason?: string;
  vertices: VertexId[];
  edges: EdgeId[];
  cost: number;
}

export const STEINER_APPROX_PSEUDOCODE = [
  '任取 G 中一点 v₁，初始化 V₁ ← {v₁}，E₁ ← ∅',
  'for i = 2, 3, …, k:',
  '  vᵢ = 在 S ∖ V_{i−1} 中，使得 dist(V_{i−1}, vᵢ) 最小的结点',
  '  Vᵢ = V_{i−1} ∪ {SP(V_{i−1}, vᵢ) 中的结点}',
  '  Eᵢ = E_{i−1} ∪ {SP(V_{i−1}, vᵢ) 中的边}',
  'return (V_k, E_k)',
];

export const STEINER_APPROX_PRECONDITIONS = [
  '无向图，边权非负（多源 Dijkstra 的前提）',
  'dist(W, v) = min_{w∈W} dist(w, v)，SP(W, v) 是取到该最小值的一条最短路',
  'V_{i−1} 是已经并入的点集（含路上的非终端点），不是终端集合；v₁ 可以不在 S 中',
  '距离并列时取标签最小的候选终端，保证结果可复现',
];

interface Search {
  dist: Map<VertexId, number>;
  prev: Map<VertexId, { v: VertexId; e: EdgeId }>;
}

function multiSourceDijkstra(g: Graph, sources: VertexId[]): Search {
  const adj = adjacency(g);
  const labelOf = new Map(g.vertices.map((v) => [v.id, v.label] as const));
  const dist = new Map<VertexId, number>();
  const prev = new Map<VertexId, { v: VertexId; e: EdgeId }>();
  for (const v of g.vertices) dist.set(v.id, Infinity);
  for (const s of sources) dist.set(s, 0);
  const remaining = g.vertices.map((v) => v.id);
  while (remaining.length) {
    let bi = 0;
    for (let i = 1; i < remaining.length; i++) {
      const d = dist.get(remaining[i])!;
      const bd = dist.get(remaining[bi])!;
      if (d < bd || (d === bd && compareLabel(labelOf.get(remaining[i]) ?? '', labelOf.get(remaining[bi]) ?? '') < 0)) {
        bi = i;
      }
    }
    const u = remaining[bi];
    remaining.splice(bi, 1);
    const du = dist.get(u)!;
    if (du === Infinity) break;
    for (const a of adj.get(u) ?? []) {
      if (a.w < 0) throw new Error('Steiner 近似要求边权非负');
      const nd = du + a.w;
      if (nd < dist.get(a.to)!) {
        dist.set(a.to, nd);
        prev.set(a.to, { v: u, e: a.edge });
      }
    }
  }
  return { dist, prev };
}

function pathTo(search: Search, target: VertexId): { vertices: VertexId[]; edges: EdgeId[] } {
  const vertices = [target];
  const edges: EdgeId[] = [];
  let cur = target;
  while (search.prev.has(cur)) {
    const p = search.prev.get(cur)!;
    edges.push(p.e);
    vertices.push(p.v);
    cur = p.v;
  }
  vertices.reverse();
  edges.reverse();
  return { vertices, edges };
}

function edgeCost(g: Graph, ids: EdgeId[]): number {
  const byId = new Map(g.edges.map((e) => [e.id, e] as const));
  let sum = 0;
  for (const id of ids) sum += byId.get(id)?.w ?? 0;
  return sum;
}

/** 严格按卷五伪代码：每轮把离已有点集 V 最近的终端沿最短路并入。 */
export function runSteinerApprox(
  g: Graph,
  terminals: VertexId[],
  start: VertexId,
): AlgorithmRun<SteinerApproxResult> {
  const ids = new Set(g.vertices.map((v) => v.id));
  if (!ids.has(start)) throw new Error('起点不在图中');
  const S: VertexId[] = [];
  for (const t of terminals) {
    if (!ids.has(t)) throw new Error('终端不在图中');
    if (!S.includes(t)) S.push(t);
  }
  const labelOf = new Map(g.vertices.map((v) => [v.id, v.label] as const));
  const nm = (id: VertexId) => labelOf.get(id) ?? id;
  const nameList = (list: VertexId[]) => list.map(nm).join('、') || '∅';
  const edgeById = new Map(g.edges.map((e) => [e.id, e] as const));
  const edgeName = (id: EdgeId) => {
    const e = edgeById.get(id);
    return e ? `${nm(e.u)}–${nm(e.v)}` : id;
  };
  const edgeList = (list: EdgeId[]) => list.map(edgeName).join('、') || '∅';

  const steps: Step[] = [];
  let vertexMarks: Record<string, MarkRole[]> = {};
  let edgeMarks: Record<string, MarkRole[]> = {};
  const push = (step: Omit<Step, 'vertexMarks' | 'edgeMarks' | 'vertexLabels' | 'edgeLabels'>) => {
    steps.push({
      ...step,
      vertexMarks: cloneMarks(vertexMarks),
      edgeMarks: cloneMarks(edgeMarks),
      vertexLabels: cloneLabels(undefined),
      edgeLabels: cloneLabels(undefined),
      state: step.state ?? {},
    });
  };

  for (const t of S) vertexMarks = mark(vertexMarks, t, 'highlight');

  let V: VertexId[] = [start];
  let E: EdgeId[] = [];
  const rounds: SteinerRound[] = [];
  let note: string | undefined;

  vertexMarks = mark(vertexMarks, start, 'current');
  push({
    kind: 'init',
    codeLine: 1,
    title: `初始化：$V_1 \\leftarrow \\{${nm(start)}\\}$，$E_1 \\leftarrow \\varnothing$`,
    why: '任取一点作 $v_1$（可以是终端，也可以不是）；之后每轮只把离已有点集最近的终端接进来。',
    state: {
      vars: [
        { name: 'V₁', value: nameList(V) },
        { name: 'E₁', value: '∅' },
        { name: 'S', value: nameList(S) },
      ],
      note: '终端用高亮标出；V 中的点记为已访问，E 中的边记为树边。',
    },
  });
  rounds.push({ i: 1, chosen: start, dist: 0, pathVertices: [start], pathEdges: [], V: [...V], E: [...E], cost: 0 });

  let i = 2;
  while (true) {
    const candidates = S.filter((t) => !V.includes(t));
    if (candidates.length === 0) break;
    // v₁ 可以不在 S 中，所以轮数上界是 |S| + 1 而不是 |S|
    if (i > S.length + 1) break;
    const search = multiSourceDijkstra(g, V);

    let chosen = candidates[0];
    for (const c of candidates) {
      const d = search.dist.get(c)!;
      const bd = search.dist.get(chosen)!;
      if (d < bd || (d === bd && compareLabel(nm(c), nm(chosen)) < 0)) chosen = c;
    }
    const chosenDist = search.dist.get(chosen)!;

    const rows: TableRow[] = candidates.map((c) => {
      const d = search.dist.get(c)!;
      return {
        key: c,
        cells: [
          { value: nm(c) },
          { value: d === Infinity ? '∞' : String(d), changed: c === chosen },
        ],
      };
    });
    const candMarks = cloneMarks(vertexMarks);
    let tableMarks = candMarks;
    for (const c of candidates) tableMarks = mark(tableMarks, c, 'highlight');
    const prevVertex = vertexMarks;
    vertexMarks = tableMarks;
    push({
      kind: 'candidates',
      codeLine: 3,
      title: `第 $${i}$ 轮：候选终端到 $V_{${i - 1}}$ 的距离`,
      why: '$\\operatorname{dist}(W,v)=\\min_{w\\in W}\\operatorname{dist}(w,v)$：以 $V_{i-1}$ 为多源做一次 Dijkstra 即可。',
      state: {
        vars: [{ name: `V_${i - 1}`, value: nameList(V) }],
        table: { headers: ['候选终端', `dist(V_${i - 1}, v)`], rows },
      },
    });
    vertexMarks = prevVertex;

    vertexMarks = mark(vertexMarks, chosen, 'selected');
    push({
      kind: 'choose',
      codeLine: 3,
      title: `选中 $v_{${i}} = ${nm(chosen)}$，距离 ${chosenDist === Infinity ? '∞' : chosenDist}`,
      why: '距离最小的候选终端；并列时取标签最小者，保证可复现。',
      state: {
        vars: [
          { name: `v_${i}`, value: nm(chosen), changed: true },
          { name: 'dist', value: chosenDist === Infinity ? '∞' : String(chosenDist) },
        ],
      },
    });

    if (chosenDist === Infinity) {
      note = `终端 ${nm(chosen)} 与已有点集不连通，算法中止`;
      break;
    }

    const path = pathTo(search, chosen);
    for (const v of path.vertices) vertexMarks = mark(vertexMarks, v, 'path');
    for (const e of path.edges) edgeMarks = mark(edgeMarks, e, 'path');
    push({
      kind: 'path',
      codeLine: 4,
      title: `最短路 $SP(V_{${i - 1}}, ${nm(chosen)})$：${path.vertices.map(nm).join(' → ')}`,
      why: '沿这条最短路把新终端接到已有点集上，路上经过的非终端点一并成为 Steiner 点。',
      state: {
        vars: [{ name: '路径长度', value: String(chosenDist) }],
        note: `新增边：${path.edges.length ? edgeList(path.edges) : '无'}`,
      },
    });

    const newV = path.vertices.filter((v) => !V.includes(v));
    const newE = path.edges.filter((e) => !E.includes(e));
    V = [...V, ...newV];
    E = [...E, ...newE];
    const cost = edgeCost(g, E);
    for (const v of V) vertexMarks = mark(vertexMarks, v, 'visited');
    for (const e of E) edgeMarks = mark(edgeMarks, e, 'tree');
    push({
      kind: 'merge',
      codeLine: 5,
      title: `并入：$V_{${i}}$ 增加 ${newV.length ? newV.map(nm).join('、') : '无'}，$E_{${i}}$ 增加 ${newE.length ? edgeList(newE) : '无'}`,
      why: '集合只增不减；累计代价按 $E_i$ 中每条边只计一次。',
      state: {
        vars: [
          { name: `V_${i}`, value: nameList(V), changed: true },
          { name: `E_${i}`, value: edgeList(E), changed: true },
          { name: '累计代价', value: String(cost), changed: true },
        ],
      },
    });
    rounds.push({
      i,
      chosen,
      dist: chosenDist,
      pathVertices: path.vertices,
      pathEdges: path.edges,
      V: [...V],
      E: [...E],
      cost,
    });
    i++;
  }

  const cost = edgeCost(g, E);
  push({
    kind: 'done',
    codeLine: 6,
    title: `返回 $(V_k, E_k)$，总代价 ${cost}`,
    why: '所有终端都已落在 $V_k$ 中；$E_k$ 连通且覆盖全部终端，是一棵 Steiner 树。',
    state: {
      vars: [
        { name: 'V_k', value: nameList(V) },
        { name: 'E_k', value: edgeList(E) },
        { name: '代价', value: String(cost) },
      ],
    },
  });

  const result: SteinerApproxResult = { rounds, vertices: V, edges: E, cost };
  if (note) result.note = note;
  return {
    steps,
    result,
    pseudocode: STEINER_APPROX_PSEUDOCODE,
    preconditions: STEINER_APPROX_PRECONDITIONS,
  };
}

/** 小图精确解：枚举边子集（n ≤ 12 且 m ≤ 20），返回真实最优 Steiner 树。 */
export function steinerExact(g: Graph, terminals: VertexId[]): SteinerExactResult {
  const n = g.vertices.length;
  const m = g.edges.length;
  if (n > 12 || m > 20) {
    return {
      available: false,
      reason: `图过大（n = ${n}，m = ${m}），未做精确对照`,
      vertices: [],
      edges: [],
      cost: Infinity,
    };
  }
  const ids = g.vertices.map((v) => v.id);
  const idx = new Map(ids.map((id, i) => [id, i] as const));
  const ts = [...new Set(terminals)].filter((t) => idx.has(t)).map((t) => idx.get(t)!);
  if (ts.length === 0) return { available: true, vertices: [], edges: [], cost: 0 };
  if (ts.length === 1) return { available: true, vertices: [ids[ts[0]]], edges: [], cost: 0 };

  const eu = g.edges.map((e) => idx.get(e.u)!);
  const ev = g.edges.map((e) => idx.get(e.v)!);
  const ew = g.edges.map((e) => e.w);
  const parent = new Int32Array(n);
  const find = (x: number): number => {
    while (parent[x] !== x) {
      parent[x] = parent[parent[x]];
      x = parent[x];
    }
    return x;
  };

  let best = Infinity;
  let bestMask = -1;
  const total = 1 << m;
  for (let mask = 0; mask < total; mask++) {
    let cost = 0;
    for (let i = 0; i < m; i++) if (mask & (1 << i)) cost += ew[i];
    if (cost >= best) continue;
    for (let i = 0; i < n; i++) parent[i] = i;
    for (let i = 0; i < m; i++) {
      if (!(mask & (1 << i))) continue;
      const a = find(eu[i]);
      const b = find(ev[i]);
      if (a !== b) parent[a] = b;
    }
    const root = find(ts[0]);
    let ok = true;
    for (let j = 1; j < ts.length; j++) {
      if (find(ts[j]) !== root) {
        ok = false;
        break;
      }
    }
    if (!ok) continue;
    best = cost;
    bestMask = mask;
  }

  if (bestMask < 0) {
    return { available: true, reason: '终端之间不连通', vertices: [], edges: [], cost: Infinity };
  }
  const edges: EdgeId[] = [];
  const vertexSet = new Set<VertexId>();
  for (let i = 0; i < m; i++) {
    if (!(bestMask & (1 << i))) continue;
    edges.push(g.edges[i].id);
    vertexSet.add(g.edges[i].u);
    vertexSet.add(g.edges[i].v);
  }
  const labelOf = new Map(g.vertices.map((v) => [v.id, v.label] as const));
  const vertices = [...vertexSet].sort((a, b) => compareLabel(labelOf.get(a) ?? '', labelOf.get(b) ?? ''));
  return { available: true, vertices, edges, cost: best };
}
