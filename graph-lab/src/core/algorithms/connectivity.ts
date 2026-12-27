// 第 4 章：块（极大无割点连通子图）、点连通度 κ、边连通度 κ′、最小割与割集校验。
// 所有步骤都由真实算法产生并可重放；每一步都给出「为什么」。
import {
  adjacency,
  componentCount,
  components,
  withoutEdges,
  withoutVertices,
  type EdgeId,
  type Graph,
  type VertexId,
} from '../graph';
import {
  cloneLabels,
  cloneMarks,
  type AlgorithmRun,
  type MarkRole,
  type Pause,
  type Step,
  type StepState,
} from '../steps';

interface StepInput {
  kind: string;
  title: string;
  why: string;
  codeLine: number;
  state: StepState;
  pause?: Pause;
}

class Recorder {
  steps: Step[] = [];
  vMarks: Record<VertexId, MarkRole[]> = {};
  eMarks: Record<EdgeId, MarkRole[]> = {};
  vLabels: Record<VertexId, string> = {};
  eLabels: Record<EdgeId, string> = {};

  addV(id: VertexId, role: MarkRole): void {
    const list = this.vMarks[id] ?? [];
    if (!list.includes(role)) this.vMarks[id] = [...list, role];
  }

  delV(id: VertexId, role: MarkRole): void {
    if (!this.vMarks[id]) return;
    this.vMarks[id] = this.vMarks[id].filter((r) => r !== role);
  }

  addE(id: EdgeId, role: MarkRole): void {
    const list = this.eMarks[id] ?? [];
    if (!list.includes(role)) this.eMarks[id] = [...list, role];
  }

  delE(id: EdgeId, role: MarkRole): void {
    if (!this.eMarks[id]) return;
    this.eMarks[id] = this.eMarks[id].filter((r) => r !== role);
  }

  push(step: StepInput): void {
    this.steps.push({
      kind: step.kind,
      codeLine: step.codeLine,
      title: step.title,
      why: step.why,
      vertexMarks: cloneMarks(this.vMarks),
      edgeMarks: cloneMarks(this.eMarks),
      vertexLabels: cloneLabels(this.vLabels),
      edgeLabels: cloneLabels(this.eLabels),
      state: step.state,
      pause: step.pause,
    });
  }
}

function makeNamer(g: Graph) {
  const labelOf = new Map(g.vertices.map((v) => [v.id, v.label] as const));
  const edgeById = new Map(g.edges.map((e) => [e.id, e] as const));
  const name = (id: VertexId) => labelOf.get(id) ?? id;
  const edgeName = (eid: EdgeId) => {
    const e = edgeById.get(eid);
    return e ? `${name(e.u)}–${name(e.v)}` : eid;
  };
  return { name, edgeName, labelOf, edgeById };
}

function varsOf(pairs: [string, string][]): StepState['vars'] {
  return pairs.map(([name, value]) => ({ name, value }));
}

/** 步骤上限：枚举类算法会产生大量步骤，超过上限后只记录结论。 */
const MAX_STEPS = 400;

// ---------------------------------------------------------------------------
// 最大流（Edmonds–Karp），用于拆点 / 单位容量网络
// ---------------------------------------------------------------------------

interface FlowArc {
  to: number;
  cap: number;
  flow: number;
  rev: number;
  tag: string;
}

export class FlowNetwork {
  readonly arcs: FlowArc[] = [];
  private readonly adj: number[][];

  constructor(nodeCount: number) {
    this.adj = Array.from({ length: nodeCount }, () => []);
  }

  get nodeCount(): number {
    return this.adj.length;
  }

  addArc(u: number, v: number, cap: number, tag = ''): number {
    const fwd: FlowArc = { to: v, cap, flow: 0, rev: this.arcs.length + 1, tag };
    const bwd: FlowArc = { to: u, cap: 0, flow: 0, rev: this.arcs.length, tag };
    this.adj[u].push(this.arcs.length);
    this.arcs.push(fwd);
    this.adj[v].push(this.arcs.length);
    this.arcs.push(bwd);
    return this.arcs.length - 2;
  }

  /** 返回最大流值；调用后可用 reachable() 取出最小割。 */
  maxFlow(s: number, t: number): number {
    let total = 0;
    for (;;) {
      const prevArc = new Array<number>(this.adj.length).fill(-1);
      const seen = new Array<boolean>(this.adj.length).fill(false);
      const queue: number[] = [s];
      seen[s] = true;
      while (queue.length && !seen[t]) {
        const u = queue.shift()!;
        for (const ai of this.adj[u]) {
          const arc = this.arcs[ai];
          if (seen[arc.to] || arc.cap - arc.flow <= 0) continue;
          seen[arc.to] = true;
          prevArc[arc.to] = ai;
          queue.push(arc.to);
        }
      }
      if (!seen[t]) break;
      let aug = Number.POSITIVE_INFINITY;
      for (let v = t; v !== s; ) {
        const arc = this.arcs[prevArc[v]];
        aug = Math.min(aug, arc.cap - arc.flow);
        v = this.arcs[arc.rev].to;
      }
      for (let v = t; v !== s; ) {
        const ai = prevArc[v];
        const arc = this.arcs[ai];
        arc.flow += aug;
        this.arcs[arc.rev].flow -= aug;
        v = this.arcs[arc.rev].to;
      }
      total += aug;
    }
    return total;
  }

  /** 残量网络中从 s 出发能到达的节点集合。 */
  reachable(s: number): boolean[] {
    const seen = new Array<boolean>(this.adj.length).fill(false);
    const queue: number[] = [s];
    seen[s] = true;
    while (queue.length) {
      const u = queue.shift()!;
      for (const ai of this.adj[u]) {
        const arc = this.arcs[ai];
        if (seen[arc.to] || arc.cap - arc.flow <= 0) continue;
        seen[arc.to] = true;
        queue.push(arc.to);
      }
    }
    return seen;
  }
}

function vertexIndex(g: Graph): Map<VertexId, number> {
  return new Map(g.vertices.map((v, i) => [v.id, i] as const));
}

/** 拆点网络：每个顶点拆成 in→out（容量 1，源汇为 ∞），每条边两条 ∞ 弧。 */
function buildSplitNetwork(g: Graph, s: VertexId, t: VertexId) {
  const idx = vertexIndex(g);
  const n = g.vertices.length;
  const INF = n + 1;
  const net = new FlowNetwork(2 * n);
  for (let i = 0; i < n; i++) {
    const id = g.vertices[i].id;
    const cap = id === s || id === t ? INF : 1;
    net.addArc(2 * i, 2 * i + 1, cap, `v:${id}`);
  }
  const seenPairs = new Set<string>();
  for (const e of g.edges) {
    if (e.u === e.v) continue;
    const a = idx.get(e.u)!;
    const b = idx.get(e.v)!;
    const key = a < b ? `${a}-${b}` : `${b}-${a}`;
    if (seenPairs.has(key)) continue;
    seenPairs.add(key);
    net.addArc(2 * a + 1, 2 * b, INF, `e:${e.id}`);
    net.addArc(2 * b + 1, 2 * a, INF, `e:${e.id}`);
  }
  return { net, source: 2 * idx.get(s)! + 1, sink: 2 * idx.get(t)!, idx };
}

/** 单位容量网络：每条无向边变成两条容量 1 的弧（标准约简）。 */
function buildEdgeNetwork(g: Graph) {
  const idx = vertexIndex(g);
  const net = new FlowNetwork(g.vertices.length);
  for (const e of g.edges) {
    if (e.u === e.v) continue;
    const a = idx.get(e.u)!;
    const b = idx.get(e.v)!;
    net.addArc(a, b, 1, e.id);
    net.addArc(b, a, 1, e.id);
  }
  return { net, idx };
}

function adjacentPairs(g: Graph): Set<string> {
  const out = new Set<string>();
  for (const e of g.edges) {
    if (e.u === e.v) continue;
    out.add([e.u, e.v].sort().join('|'));
  }
  return out;
}

/** 枚举所有大小为 k 的组合；visit 返回 true 时提前停止。 */
function forEachCombination<T>(items: T[], k: number, visit: (comb: T[]) => boolean): boolean {
  const comb: T[] = [];
  const go = (start: number): boolean => {
    if (comb.length === k) return visit(comb);
    for (let i = start; i < items.length; i++) {
      comb.push(items[i]);
      const stop = go(i + 1);
      comb.pop();
      if (stop) return true;
    }
    return false;
  };
  return k === 0 ? visit(comb) : go(0);
}

// ---------------------------------------------------------------------------
// 4.1 块（极大无割点连通子图）
// ---------------------------------------------------------------------------

export interface BlockInfo {
  edges: EdgeId[];
  vertices: VertexId[];
  /** 该块与其它块共享的割点 */
  cutVertices: VertexId[];
}

export interface BlocksResult {
  blocks: BlockInfo[];
  cutVertices: VertexId[];
  bridges: EdgeId[];
  blockOfEdge: Record<EdgeId, number>;
  /** 每个顶点所属的块编号（割点会出现在多个块里） */
  vertexBlocks: Record<VertexId, number[]>;
  components: VertexId[][];
  reason: string;
}

export const BLOCKS_PSEUDOCODE = [
  '主过程：对每个未访问顶点 r 调用 DFS(r)，边栈 S 置空',
  'DFS(u):',
  '  d[u] ← ++time; low[u] ← d[u]',
  '  for u 的每个邻点 v（边 e，按邻点标签升序）:',
  '    if e 是 u 的父边: 跳过',
  '    if v 未访问: parent[v] ← u; S.push(e); DFS(v); low[u] ← min(low[u], low[v])',
  '      if low[v] ≥ d[u]: 弹出 S 直至弹出 e 为止，弹出的边构成一个块',
  '    else if d[v] < d[u]: S.push(e); low[u] ← min(low[u], d[v])',
  '  根结束后若 S 非空: 弹出剩余全部边作为一个块',
];

export const BLOCKS_PRECONDITIONS = [
  '无向图中的块是极大无割点连通子图。边栈只列出有边的块，割边自成一块，孤立点在连通分支中单列',
  '自环不进入边栈，也不属于任何块（与标准 Tarjan 实现一致），因此块的边集覆盖所有非自环边',
  '割点由「出现在至少两个块中」判定；割边就是只含一条边的块',
  '边栈 S 的压入与弹出各占一步，每一步都显示当前栈内容',
];

export function runBlocks(g: Graph): AlgorithmRun<BlocksResult> {
  const rec = new Recorder();
  const { name, edgeName } = makeNamer(g);

  if (g.directed) {
    const reason = '这个块分解算法只处理无向图';
    rec.push({ kind: 'unsupported', codeLine: 1, title: '不支持有向图', why: reason, state: { note: reason } });
    return {
      steps: rec.steps,
      result: {
        blocks: [],
        cutVertices: [],
        bridges: [],
        blockOfEdge: {},
        vertexBlocks: {},
        components: components(g),
        reason,
      },
      pseudocode: BLOCKS_PSEUDOCODE,
      preconditions: BLOCKS_PRECONDITIONS,
    };
  }

  const adj = adjacency(g);
  const visited = new Set<VertexId>();
  const d: Record<VertexId, number> = {};
  const low: Record<VertexId, number> = {};
  const parent: Record<VertexId, VertexId | null> = {};
  const parentEdge: Record<VertexId, EdgeId | null> = {};
  const seenEdge = new Set<EdgeId>();
  const edgeStack: EdgeId[] = [];
  const rawBlocks: EdgeId[][] = [];
  const callStack: VertexId[] = [];
  let time = 0;

  const stateOf = (note?: string): StepState => ({
    callStack: callStack.map(name),
    stack: edgeStack.map(edgeName),
    table: {
      headers: ['顶点', 'd', 'low', 'parent'],
      rows: g.vertices.map((v) => ({
        key: v.id,
        cells: [
          { value: v.label },
          { value: d[v.id] === undefined ? '—' : String(d[v.id]) },
          { value: low[v.id] === undefined ? '—' : String(low[v.id]) },
          { value: parent[v.id] ? name(parent[v.id]!) : '—' },
        ],
      })),
    },
    vars: varsOf([['已得块数', String(rawBlocks.length)]]),
    note,
  });

  const refreshLabels = (): void => {
    for (const v of g.vertices) {
      if (d[v.id] === undefined) continue;
      rec.vLabels[v.id] = `d=${d[v.id]} low=${low[v.id]}`;
    }
  };

  rec.push({
    kind: 'init',
    codeLine: 1,
    title: '初始化',
    why: '边栈 S 用来暂存「还没确定属于哪个块」的边；每个顶点先用发现时刻初始化 low。',
    state: stateOf(),
  });

  const popBlock = (until: EdgeId | null, note: string): EdgeId[] => {
    const block: EdgeId[] = [];
    while (edgeStack.length) {
      const top = edgeStack.pop()!;
      block.push(top);
      if (until !== null && top === until) break;
    }
    rawBlocks.push(block);
    for (const eid of block) {
      rec.addE(eid, 'finished');
      rec.delE(eid, 'stack');
    }
    rec.push({
      kind: 'pop',
      codeLine: 7,
      title: `弹栈得到一个块（${block.length} 条边）`,
      why: note,
      state: stateOf(`块：{${block.map(edgeName).join(', ')}}`),
    });
    return block;
  };

  const dfs = (u: VertexId): void => {
    visited.add(u);
    callStack.push(u);
    time += 1;
    d[u] = time;
    low[u] = d[u];
    rec.addV(u, 'current');
    rec.addV(u, 'discovered');
    refreshLabels();
    rec.push({
      kind: 'enter',
      codeLine: 2,
      title: `进入 ${name(u)}`,
      why: `首次发现 ${name(u)}，d[${name(u)}] = ${d[u]}；low[${name(u)}] 先取自身发现时刻。`,
      state: stateOf(),
    });

    for (const entry of adj.get(u) ?? []) {
      const v = entry.to;
      const eid = entry.edge;
      if (parentEdge[u] === eid) {
        seenEdge.add(eid);
        rec.push({
          kind: 'skip-parent',
          codeLine: 5,
          title: `跳过父边 ${edgeName(eid)}`,
          why: '这条边正是我们来到当前顶点的树边，按边 ID 识别后跳过；平行于父边的另一条边不算父边。',
          state: stateOf(),
        });
        continue;
      }
      if (seenEdge.has(eid)) continue;
      seenEdge.add(eid);
      if (v === u) {
        rec.push({
          kind: 'self-loop',
          codeLine: 8,
          title: `自环 ${edgeName(eid)}`,
          why: '自环的另一端是自己，不会让 low 变小，也不进入边栈。',
          state: stateOf(),
        });
        continue;
      }
      if (!visited.has(v)) {
        parent[v] = u;
        parentEdge[v] = eid;
        edgeStack.push(eid);
        rec.addE(eid, 'tree');
        rec.addE(eid, 'stack');
        rec.push({
          kind: 'push',
          codeLine: 6,
          title: `压栈（树边）${edgeName(eid)}`,
          why: `${name(v)} 尚未访问，沿树边递归；这条边先入栈，等确定它属于哪个块时再弹出。`,
          state: stateOf(),
        });
        dfs(v);

        const before = low[u];
        low[u] = Math.min(low[u], low[v]);
        refreshLabels();
        if (low[v] >= d[u]) {
          popBlock(
            eid,
            `low[${name(v)}] = ${low[v]} ≥ d[${name(u)}] = ${d[u]}：${name(v)} 的子树绕不回 ${name(u)} 的祖先，` +
              `从 ${name(v)} 往上的边到 ${edgeName(eid)} 为止构成一个块。`,
          );
        } else {
          rec.push({
            kind: 'return',
            codeLine: 6,
            title: `从 ${name(v)} 回溯到 ${name(u)}`,
            why: `low[${name(v)}] = ${low[v]} < d[${name(u)}] = ${d[u]}，${name(v)} 的子树能绕到 ${name(u)} 的祖先，边 ${edgeName(eid)} 继续留在栈中；low[${name(u)}] ← min(${before}, ${low[v]}) = ${low[u]}。`,
            state: stateOf(),
          });
        }
        continue;
      }
      if (d[v] < d[u]) {
        edgeStack.push(eid);
        const before = low[u];
        low[u] = Math.min(low[u], d[v]);
        refreshLabels();
        rec.addE(eid, 'back');
        rec.addE(eid, 'stack');
        rec.push({
          kind: 'push',
          codeLine: 8,
          title: `压栈（回边）${edgeName(eid)}`,
          why: `${name(v)} 是 ${name(u)} 的祖先，这条回边把 ${name(u)} 的子树和上面的部分连成一个块，先入栈；low[${name(u)}] ← min(${before}, ${d[v]}) = ${low[u]}。`,
          state: stateOf(),
        });
      } else {
        rec.push({
          kind: 'already',
          codeLine: 8,
          title: `边 ${edgeName(eid)} 已在 ${name(v)} 一侧处理过`,
          why: '无向图每条边只处理一次，这条边已由另一端入栈，不重复压栈。',
          state: stateOf(),
        });
      }
    }

    callStack.pop();
    rec.delV(u, 'current');
    rec.addV(u, 'finished');
  };

  for (const v of g.vertices) {
    if (visited.has(v.id)) continue;
    rec.push({
      kind: 'component-start',
      codeLine: 1,
      title: `从 ${name(v.id)} 开始`,
      why: `${name(v.id)} 尚未访问，从它出发运行带边栈的 DFS。`,
      state: stateOf(),
    });
    dfs(v.id);
    if (edgeStack.length) {
      popBlock(null, `该分支 DFS 结束时边栈仍有 ${edgeStack.length} 条边：出发点在块内部（不是割点），它们整体构成一个块。`);
    }
    rec.push({
      kind: 'component-finish',
      codeLine: 9,
      title: '分支结束',
      why: '这个连通分支的所有顶点与边都已归入各自的块，边栈已清空。',
      state: stateOf(),
    });
  }

  // 组装块信息
  const vertexBlocks: Record<VertexId, number[]> = {};
  const blockOfEdge: Record<EdgeId, number> = {};
  const blocks: BlockInfo[] = rawBlocks.map((edges, bi) => {
    const vset = new Set<VertexId>();
    for (const eid of edges) {
      blockOfEdge[eid] = bi;
      const e = g.edges.find((x) => x.id === eid)!;
      vset.add(e.u);
      vset.add(e.v);
    }
    const vertices = g.vertices.filter((v) => vset.has(v.id)).map((v) => v.id);
    for (const id of vertices) vertexBlocks[id] = [...(vertexBlocks[id] ?? []), bi];
    return { edges, vertices, cutVertices: [] };
  });
  const cutVertices = g.vertices.filter((v) => (vertexBlocks[v.id] ?? []).length >= 2).map((v) => v.id);
  for (const b of blocks) b.cutVertices = b.vertices.filter((id) => cutVertices.includes(id));
  const bridges = blocks.filter((b) => b.edges.length === 1).map((b) => b.edges[0]);

  for (const id of cutVertices) rec.addV(id, 'cut');
  for (const eid of bridges) rec.addE(eid, 'bridge');

  const shown = Math.min(blocks.length, 30);
  for (let i = 0; i < shown; i++) {
    const b = blocks[i];
    for (const eid of b.edges) rec.addE(eid, 'path');
    rec.push({
      kind: 'block-summary',
      codeLine: 7,
      title: `块 ${i + 1}：{${b.edges.map(edgeName).join(', ')}}`,
      why:
        `顶点 {${b.vertices.map(name).join(', ')}}；` +
        (b.cutVertices.length
          ? `它与别的块共享的割点是 {${b.cutVertices.map(name).join(', ')}}——割点正是把多个块粘在一起的顶点。`
          : '它不与别的块共享顶点（该分支内部没有割点）。'),
      state: stateOf(),
    });
    for (const eid of b.edges) rec.delE(eid, 'path');
  }

  const reason =
    `共 ${blocks.length} 个块；割点：{${cutVertices.map(name).join(', ') || '无'}}；` +
    `割边：{${bridges.map(edgeName).join(', ') || '无'}}`;
  rec.push({ kind: 'done', codeLine: 7, title: '运行结束', why: reason, state: stateOf(reason) });

  return {
    steps: rec.steps,
    result: {
      blocks,
      cutVertices,
      bridges,
      blockOfEdge,
      vertexBlocks,
      components: components(g),
      reason,
    },
    pseudocode: BLOCKS_PSEUDOCODE,
    preconditions: BLOCKS_PRECONDITIONS,
  };
}

// ---------------------------------------------------------------------------
// 4.2 点连通度 κ(G)
// ---------------------------------------------------------------------------

export interface VertexConnectivityResult {
  kappa: number;
  cut: VertexId[] | null;
  method: 'brute' | 'flow';
  /** 'skipped' 表示没有求解（kappa = -1） */
  status: 'ok' | 'skipped';
  /** 割把图删到只剩 ≤ 1 个顶点的退化情形（完全图等） */
  trivial: boolean;
  reason: string;
}

export const KAPPA_PSEUDOCODE = [
  '若图本身不连通：κ = 0（空集就是割）',
  '按 k = 0, 1, 2, … 递增枚举大小为 k 的顶点集合 S',
  '  删除 S 后，若剩余图为空 / 只剩 1 个顶点，或连通分支数 ≥ 2，则 S 是割，κ = k',
  'n ≤ 12 时用上面的暴力枚举；n > 12 时改用拆点 + 最大流',
  '拆点网络：每个顶点 v 拆成 v_in → v_out（容量 1），源汇为 ∞；每条边两条 ∞ 弧',
  'κ(G) = min over 所有不相邻点对 (s,t) 的最大流；完全图没有不相邻点对，κ = n − 1',
];

export const KAPPA_PRECONDITIONS = [
  '无向图；有向图的点连通度定义不同，这里不处理（status = "skipped"，kappa = -1）',
  '定义：κ(G) = min{|S| : G − S 不连通或只剩 ≤ 1 个顶点}，因此 κ(K_n) = n − 1、κ(K_1) = 0',
  'n ≤ 12 用暴力枚举（最多 2^12 = 4096 个集合）；12 < n ≤ 60 用拆点 + 最大流（多项式）',
  'n > 60 时不求解，返回 status = "skipped"、kappa = -1，不假装给出数值',
  '步骤数超过上限时截断，结论仍由完整枚举 / 完整最大流得出',
];

const FLOW_MAX_N = 60;

export function runVertexConnectivity(
  g: Graph,
  opts: { method?: 'auto' | 'brute' | 'flow' } = {},
): AlgorithmRun<VertexConnectivityResult> {
  const rec = new Recorder();
  const { name } = makeNamer(g);
  const n = g.vertices.length;
  const ids = g.vertices.map((v) => v.id);

  const skip = (reason: string): AlgorithmRun<VertexConnectivityResult> => {
    rec.push({ kind: 'skipped', codeLine: 1, title: '未求解', why: reason, state: { note: reason } });
    return {
      steps: rec.steps,
      result: { kappa: -1, cut: null, method: 'brute', status: 'skipped', trivial: false, reason },
      pseudocode: KAPPA_PSEUDOCODE,
      preconditions: KAPPA_PRECONDITIONS,
    };
  };

  if (g.directed) return skip('点连通度只对无向图定义，这里不处理有向图');
  if (n > FLOW_MAX_N) return skip(`n = ${n} > ${FLOW_MAX_N}，超出本模块的最大流规模上限，未求解`);

  const method: 'brute' | 'flow' = opts.method === 'brute' || opts.method === 'flow' ? opts.method : n <= 12 ? 'brute' : 'flow';

  const stateOf = (note?: string): StepState => ({
    vars: varsOf([
      ['n', String(n)],
      ['方法', method === 'brute' ? '暴力枚举' : '拆点 + 最大流'],
    ]),
    note,
  });

  rec.push({
    kind: 'init',
    codeLine: 1,
    title: `n = ${n}，方法：${method === 'brute' ? '暴力枚举删点集合' : '拆点 + 最大流'}`,
    why: 'κ 是「至少要删掉多少个顶点才能把图切断」，按割的大小从小到大找第一个可行解。',
    state: stateOf(),
  });

  if (n <= 1) {
    const reason = `n = ${n}：图只有一个顶点，无需删除任何顶点即可视为退化断开，κ = 0`;
    rec.push({ kind: 'done', codeLine: 2, title: '结论', why: reason, state: stateOf(reason) });
    return {
      steps: rec.steps,
      result: { kappa: 0, cut: [], method, status: 'ok', trivial: true, reason },
      pseudocode: KAPPA_PSEUDOCODE,
      preconditions: KAPPA_PRECONDITIONS,
    };
  }

  if (method === 'brute') {
    /** 用对象持有，避免闭包内赋值被类型收窄 */
    const best: { kappa: number; cut: VertexId[] | null; trivial: boolean } = {
      kappa: -1,
      cut: null,
      trivial: false,
    };
    let truncated = false;
    for (let k = 0; k <= n - 1 && best.kappa < 0; k++) {
      let foundHere = false;
      forEachCombination(ids, k, (comb) => {
        const h = withoutVertices(g, comb);
        const separates = h.vertices.length <= 1 || componentCount(h) >= 2;
        if (rec.steps.length < MAX_STEPS) {
          rec.push({
            kind: 'try',
            codeLine: 3,
            title: `删去 {${comb.map(name).join(', ') || '∅'}}`,
            why: separates
              ? `删掉后剩余图${h.vertices.length <= 1 ? '只剩 ≤ 1 个顶点' : `分成 ${componentCount(h)} 个分支`}，这就是一个大小为 ${k} 的割。`
              : `删掉后仍然连通（${componentCount(h)} 个分支），大小 ${k} 的集合不够。`,
            state: stateOf(),
          });
        } else {
          truncated = true;
        }
        if (!separates) return false;
        best.kappa = k;
        best.cut = [...comb];
        best.trivial = h.vertices.length <= 1;
        foundHere = true;
        return true;
      });
      if (!foundHere && rec.steps.length < MAX_STEPS) {
        rec.push({
          kind: 'k-fail',
          codeLine: 2,
          title: `大小 ${k} 的集合都不能切断图`,
          why: `枚举完所有大小为 ${k} 的集合都不行，所以 κ > ${k}，继续试 ${k + 1}。`,
          state: stateOf(),
        });
      }
    }
    const { kappa, cut, trivial } = best;
    if (cut) for (const id of cut) rec.addV(id, 'cut');
    const reason = trivial
      ? `κ = ${kappa}：只有删到只剩 ≤ 1 个顶点才断开（完全图式的退化情形）`
      : kappa === 0
        ? 'κ = 0：图本身不连通，空集就是割'
        : `κ = ${kappa}：删去 {${(cut ?? []).map(name).join(', ')}} 后图被切断，而更小的集合做不到`;
    if (truncated) {
      rec.push({
        kind: 'truncated',
        codeLine: 2,
        title: '步骤已截断',
        why: `枚举步数超过 ${MAX_STEPS}，后续枚举不再逐条记录；结论仍由完整枚举得出。`,
        state: stateOf(),
      });
    }
    rec.push({ kind: 'done', codeLine: 3, title: '结论', why: reason, state: stateOf(reason) });
    return {
      steps: rec.steps,
      result: { kappa, cut, method, status: 'ok', trivial, reason },
      pseudocode: KAPPA_PSEUDOCODE,
      preconditions: KAPPA_PRECONDITIONS,
    };
  }

  // 拆点 + 最大流
  if (componentCount(g) >= 2) {
    const reason = 'κ = 0：图本身不连通，空集就是割';
    rec.push({ kind: 'done', codeLine: 1, title: '结论', why: reason, state: stateOf(reason) });
    return {
      steps: rec.steps,
      result: { kappa: 0, cut: [], method, status: 'ok', trivial: false, reason },
      pseudocode: KAPPA_PSEUDOCODE,
      preconditions: KAPPA_PRECONDITIONS,
    };
  }

  const adjPairs = adjacentPairs(g);
  let best = Number.POSITIVE_INFINITY;
  let bestCut: VertexId[] | null = null;
  let bestPair: [VertexId, VertexId] | null = null;
  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) {
      const s = ids[i];
      const t = ids[j];
      if (adjPairs.has([s, t].sort().join('|'))) continue;
      const { net, source, sink } = buildSplitNetwork(g, s, t);
      const value = net.maxFlow(source, sink);
      const reach = net.reachable(source);
      const cutHere: VertexId[] = [];
      for (let k = 0; k < n; k++) {
        const id = ids[k];
        if (id === s || id === t) continue;
        if (reach[2 * k] && !reach[2 * k + 1]) cutHere.push(id);
      }
      if (value < best) {
        best = value;
        bestCut = cutHere;
        bestPair = [s, t];
      }
      if (rec.steps.length < MAX_STEPS) {
        rec.push({
          kind: 'pair',
          codeLine: 6,
          title: `点对 ${name(s)}–${name(t)}：最小点割 = ${value}`,
          why: `把 ${name(s)}、${name(t)} 拆点后求最大流得 ${value}，说明分离它们至少要删 ${value} 个顶点；${cutHere.map(name).join('、') || '∅'} 就是其中一组。`,
          state: stateOf(),
        });
      }
    }
  }

  if (bestPair === null) {
    const cut = ids.slice(0, n - 1);
    for (const id of cut) rec.addV(id, 'cut');
    const reason = `κ = ${n - 1}：图是完全图，没有任何不相邻点对可分，只有删到只剩 1 个顶点才断开`;
    rec.push({ kind: 'done', codeLine: 6, title: '结论', why: reason, state: stateOf(reason) });
    return {
      steps: rec.steps,
      result: { kappa: n - 1, cut, method, status: 'ok', trivial: true, reason },
      pseudocode: KAPPA_PSEUDOCODE,
      preconditions: KAPPA_PRECONDITIONS,
    };
  }

  for (const id of bestCut ?? []) rec.addV(id, 'cut');
  const reason = `κ = ${best}：分离 ${name(bestPair[0])} 与 ${name(bestPair[1])} 至少要删 ${best} 个顶点，割为 {${(bestCut ?? []).map(name).join(', ')}}`;
  rec.push({ kind: 'done', codeLine: 6, title: '结论', why: reason, state: stateOf(reason) });
  return {
    steps: rec.steps,
    result: { kappa: best, cut: bestCut, method, status: 'ok', trivial: false, reason },
    pseudocode: KAPPA_PSEUDOCODE,
    preconditions: KAPPA_PRECONDITIONS,
  };
}

// ---------------------------------------------------------------------------
// 4.3 边连通度 κ′(G)
// ---------------------------------------------------------------------------

export interface EdgeConnectivityResult {
  lambda: number;
  cut: EdgeId[] | null;
  method: 'brute' | 'flow';
  status: 'ok' | 'skipped';
  trivial: boolean;
  reason: string;
}

export const LAMBDA_PSEUDOCODE = [
  '若图本身不连通：κ′ = 0（空集就是割）',
  '方法一（最大流）：固定源点 s0，对每个 t ≠ s0 求单位容量网络的最大流，κ′ = 其最小值',
  '方法二（暴力）：按 k = 0, 1, … 枚举大小为 k 的边集合，删掉后图不连通即为割',
  '最小割的边 = 残量网络中「一端可达、另一端不可达」的边',
];

export const LAMBDA_PRECONDITIONS = [
  '无向图；有向图不处理（status = "skipped"，lambda = -1）',
  '默认用最大流（多项式）：暴力枚举删边集合在 m 大时是指数级的，只在 m ≤ 16 时作为 method = "brute" 提供',
  '自环不影响连通性，不参与割',
  'n > 60 时不求解，返回 status = "skipped"、lambda = -1',
];

const BRUTE_MAX_M = 16;

export function runEdgeConnectivity(
  g: Graph,
  opts: { method?: 'auto' | 'brute' | 'flow' } = {},
): AlgorithmRun<EdgeConnectivityResult> {
  const rec = new Recorder();
  const { name, edgeName } = makeNamer(g);
  const n = g.vertices.length;
  const m = g.edges.length;
  const ids = g.vertices.map((v) => v.id);
  const eids = g.edges.map((e) => e.id);

  const skip = (reason: string): AlgorithmRun<EdgeConnectivityResult> => {
    rec.push({ kind: 'skipped', codeLine: 1, title: '未求解', why: reason, state: { note: reason } });
    return {
      steps: rec.steps,
      result: { lambda: -1, cut: null, method: 'flow', status: 'skipped', trivial: false, reason },
      pseudocode: LAMBDA_PSEUDOCODE,
      preconditions: LAMBDA_PRECONDITIONS,
    };
  };

  if (g.directed) return skip('边连通度只对无向图定义，这里不处理有向图');
  if (n > FLOW_MAX_N) return skip(`n = ${n} > ${FLOW_MAX_N}，超出本模块的最大流规模上限，未求解`);

  const method: 'brute' | 'flow' =
    opts.method === 'brute' ? (m <= BRUTE_MAX_M ? 'brute' : 'flow') : 'flow';

  const stateOf = (note?: string): StepState => ({
    vars: varsOf([
      ['n', String(n)],
      ['m', String(m)],
      ['方法', method === 'brute' ? '暴力枚举删边集合' : '最大流（单位容量）'],
    ]),
    note,
  });

  rec.push({
    kind: 'init',
    codeLine: 1,
    title: `n = ${n}，m = ${m}，方法：${method === 'brute' ? '暴力枚举' : '最大流'}`,
    why: 'κ′ 是「至少要删掉多少条边才能把图切断」；最小割等于最大流，所以可以用单位容量网络求。',
    state: stateOf(),
  });

  if (n <= 1) {
    const reason = `n = ${n}：图至多一个顶点，κ′ = 0`;
    rec.push({ kind: 'done', codeLine: 1, title: '结论', why: reason, state: stateOf(reason) });
    return {
      steps: rec.steps,
      result: { lambda: 0, cut: [], method, status: 'ok', trivial: true, reason },
      pseudocode: LAMBDA_PSEUDOCODE,
      preconditions: LAMBDA_PRECONDITIONS,
    };
  }

  if (method === 'brute') {
    const maxDeg = Math.max(...ids.map((id) => (adjacency(g).get(id) ?? []).length));
    /** 用对象持有，避免闭包内赋值被类型收窄 */
    const best: { lambda: number; cut: EdgeId[] | null } = { lambda: -1, cut: null };
    let truncated = false;
    for (let k = 0; k <= maxDeg && best.lambda < 0; k++) {
      let foundHere = false;
      forEachCombination(eids, k, (comb) => {
        const h = withoutEdges(g, comb);
        const separates = componentCount(h) >= 2;
        if (rec.steps.length < MAX_STEPS) {
          rec.push({
            kind: 'try',
            codeLine: 3,
            title: `删去 {${comb.map(edgeName).join(', ') || '∅'}}`,
            why: separates
              ? `删掉后图分成 ${componentCount(h)} 个分支，这是一个大小为 ${k} 的边割。`
              : `删掉后仍然连通（${componentCount(h)} 个分支），大小 ${k} 的边集不够。`,
            state: stateOf(),
          });
        } else {
          truncated = true;
        }
        if (!separates) return false;
        best.lambda = k;
        best.cut = [...comb];
        foundHere = true;
        return true;
      });
      if (!foundHere && rec.steps.length < MAX_STEPS) {
        rec.push({
          kind: 'k-fail',
          codeLine: 3,
          title: `大小 ${k} 的边集都不能切断图`,
          why: `所有大小为 ${k} 的边集都失败，所以 κ′ > ${k}。`,
          state: stateOf(),
        });
      }
    }
    const { lambda, cut } = best;
    if (cut) for (const eid of cut) rec.addE(eid, 'cut');
    const reason =
      lambda === 0
        ? 'κ′ = 0：图本身不连通，空集就是割'
        : `κ′ = ${lambda}：删去 {${(cut ?? []).map(edgeName).join(', ')}} 后图被切断，更小的边集做不到`;
    if (truncated) {
      rec.push({
        kind: 'truncated',
        codeLine: 3,
        title: '步骤已截断',
        why: `枚举步数超过 ${MAX_STEPS}，后续枚举不再逐条记录；结论仍由完整枚举得出。`,
        state: stateOf(),
      });
    }
    rec.push({ kind: 'done', codeLine: 3, title: '结论', why: reason, state: stateOf(reason) });
    return {
      steps: rec.steps,
      result: { lambda, cut, method, status: 'ok', trivial: false, reason },
      pseudocode: LAMBDA_PSEUDOCODE,
      preconditions: LAMBDA_PRECONDITIONS,
    };
  }

  // 最大流：固定源点 s0，对每个 t 求最小割
  const s0 = ids[0];
  if (componentCount(g) >= 2) {
    const reason = 'κ′ = 0：图本身不连通，空集就是割';
    rec.push({ kind: 'done', codeLine: 1, title: '结论', why: reason, state: stateOf(reason) });
    return {
      steps: rec.steps,
      result: { lambda: 0, cut: [], method, status: 'ok', trivial: false, reason },
      pseudocode: LAMBDA_PSEUDOCODE,
      preconditions: LAMBDA_PRECONDITIONS,
    };
  }

  let best = Number.POSITIVE_INFINITY;
  let bestCut: EdgeId[] | null = null;
  let bestT: VertexId | null = null;
  for (let i = 1; i < n; i++) {
    const t = ids[i];
    const { net, idx } = buildEdgeNetwork(g);
    const a = idx.get(s0)!;
    const b = idx.get(t)!;
    const value = net.maxFlow(a, b);
    const reach = net.reachable(a);
    const cutHere = g.edges
      .filter((e) => e.u !== e.v && reach[idx.get(e.u)!] !== reach[idx.get(e.v)!])
      .map((e) => e.id);
    if (value < best) {
      best = value;
      bestCut = cutHere;
      bestT = t;
    }
    if (rec.steps.length < MAX_STEPS) {
      rec.push({
        kind: 'pair',
        codeLine: 2,
        title: `${name(s0)} → ${name(t)}：最小边割 = ${value}`,
        why: `单位容量网络的最大流是 ${value}，即分离 ${name(s0)} 与 ${name(t)} 至少要删 ${value} 条边；{${cutHere.map(edgeName).join(', ') || '∅'}} 是其中一组。`,
        state: stateOf(),
      });
    }
  }

  for (const eid of bestCut ?? []) rec.addE(eid, 'cut');
  const reason =
    best === 0
      ? 'κ′ = 0：图不连通'
      : `κ′ = ${best}：分离 ${name(s0)} 与 ${name(bestT ?? ids[1])} 至少要删 ${best} 条边，割为 {${(bestCut ?? []).map(edgeName).join(', ')}}`;
  rec.push({ kind: 'done', codeLine: 4, title: '结论', why: reason, state: stateOf(reason) });
  return {
    steps: rec.steps,
    result: { lambda: best, cut: bestCut, method, status: 'ok', trivial: false, reason },
    pseudocode: LAMBDA_PSEUDOCODE,
    preconditions: LAMBDA_PRECONDITIONS,
  };
}

// ---------------------------------------------------------------------------
// 4.4 指定两点的最小点割 / 最小边割
// ---------------------------------------------------------------------------

export interface MinVertexCutResult {
  /** 割的大小；不可分离时为 -1 */
  size: number;
  cut: VertexId[] | null;
  separable: boolean;
  status: 'ok' | 'skipped';
  reason: string;
}

export const MIN_VCUT_PSEUDOCODE = [
  '若 s、t 相邻：不存在只删其它顶点的割（直接相连的边删不掉）',
  '拆点：每个顶点 v 拆成 v_in → v_out（容量 1，s、t 为 ∞），每条边两条 ∞ 弧',
  '源 = out(s)，汇 = in(t)，求最大流 F',
  '最小点割 = { v ∉ {s,t} : v_in 可达而 v_out 不可达 }，大小 = F',
];

export const MIN_VCUT_PRECONDITIONS = [
  '无向图；s ≠ t 且都存在',
  '割中不允许包含 s 或 t 本身',
  's 与 t 相邻时不可分离，返回 separable = false、size = -1',
];

export function runMinVertexCut(g: Graph, s: VertexId, t: VertexId): AlgorithmRun<MinVertexCutResult> {
  const rec = new Recorder();
  const { name } = makeNamer(g);

  const fail = (reason: string, status: 'ok' | 'skipped'): AlgorithmRun<MinVertexCutResult> => ({
    steps: [
      {
        kind: 'skipped',
        codeLine: 1,
        title: '未求解',
        why: reason,
        vertexMarks: {},
        edgeMarks: {},
        vertexLabels: {},
        edgeLabels: {},
        state: { note: reason },
      },
    ],
    result: { size: -1, cut: null, separable: false, status, reason },
    pseudocode: MIN_VCUT_PSEUDOCODE,
    preconditions: MIN_VCUT_PRECONDITIONS,
  });

  if (g.directed) return fail('最小点割只对无向图定义', 'skipped');
  if (!g.vertices.some((v) => v.id === s) || !g.vertices.some((v) => v.id === t)) {
    return fail('起点或终点不在图中', 'skipped');
  }
  if (s === t) return fail('起点与终点相同，不存在把它们分开的割', 'skipped');

  const stateOf = (note?: string): StepState => ({
    vars: varsOf([
      ['s', name(s)],
      ['t', name(t)],
    ]),
    note,
  });

  rec.push({
    kind: 'init',
    codeLine: 2,
    title: `拆点网络：s = ${name(s)}，t = ${name(t)}`,
    why: '把每个中间顶点拆成「入点 → 出点」并限流 1，就能用最大流数出「最多能有多少条点不相交的路」。',
    state: stateOf(),
  });

  if (adjacentPairs(g).has([s, t].sort().join('|'))) {
    const reason = `${name(s)} 与 ${name(t)} 直接相连：删掉任何其它顶点都断不开它们，不存在最小点割`;
    rec.push({ kind: 'inseparable', codeLine: 1, title: '相邻，不可分离', why: reason, state: stateOf(reason) });
    return {
      steps: rec.steps,
      result: { size: -1, cut: null, separable: false, status: 'ok', reason },
      pseudocode: MIN_VCUT_PSEUDOCODE,
      preconditions: MIN_VCUT_PRECONDITIONS,
    };
  }

  const { net, source, sink, idx } = buildSplitNetwork(g, s, t);
  const value = net.maxFlow(source, sink);
  const reach = net.reachable(source);
  const cut: VertexId[] = [];
  for (const v of g.vertices) {
    if (v.id === s || v.id === t) continue;
    const i = idx.get(v.id)!;
    if (reach[2 * i] && !reach[2 * i + 1]) cut.push(v.id);
  }

  rec.push({
    kind: 'flow',
    codeLine: 3,
    title: `最大流 = ${value}`,
    why: `最多有 ${value} 条点不相交的 ${name(s)}–${name(t)} 路；由 Menger 定理，最少要删 ${value} 个顶点才能把它们分开。`,
    state: stateOf(),
  });

  for (const id of cut) rec.addV(id, 'cut');
  const reason = `最小点割大小 ${value}：{${cut.map(name).join(', ') || '∅'}}`;
  rec.push({ kind: 'done', codeLine: 4, title: '结论', why: reason, state: stateOf(reason) });

  return {
    steps: rec.steps,
    result: { size: value, cut, separable: value > 0, status: 'ok', reason },
    pseudocode: MIN_VCUT_PSEUDOCODE,
    preconditions: MIN_VCUT_PRECONDITIONS,
  };
}

export interface MinEdgeCutResult {
  size: number;
  cut: EdgeId[] | null;
  separable: boolean;
  status: 'ok' | 'skipped';
  reason: string;
}

export const MIN_ECUT_PSEUDOCODE = [
  '单位容量网络：每条无向边变成两条容量 1 的弧',
  '源 = s，汇 = t，求最大流 F',
  '最小边割 = 一端可达、另一端不可达的边，大小 = F',
];

export const MIN_ECUT_PRECONDITIONS = [
  '无向图；s ≠ t 且都存在',
  '自环不影响连通性，不参与割',
  's、t 本来就不连通时最小边割为 ∅（size = 0）',
];

export function runMinEdgeCut(g: Graph, s: VertexId, t: VertexId): AlgorithmRun<MinEdgeCutResult> {
  const rec = new Recorder();
  const { name, edgeName } = makeNamer(g);

  const fail = (reason: string, status: 'ok' | 'skipped'): AlgorithmRun<MinEdgeCutResult> => ({
    steps: [
      {
        kind: 'skipped',
        codeLine: 1,
        title: '未求解',
        why: reason,
        vertexMarks: {},
        edgeMarks: {},
        vertexLabels: {},
        edgeLabels: {},
        state: { note: reason },
      },
    ],
    result: { size: -1, cut: null, separable: false, status, reason },
    pseudocode: MIN_ECUT_PSEUDOCODE,
    preconditions: MIN_ECUT_PRECONDITIONS,
  });

  if (g.directed) return fail('最小边割只对无向图定义', 'skipped');
  if (!g.vertices.some((v) => v.id === s) || !g.vertices.some((v) => v.id === t)) {
    return fail('起点或终点不在图中', 'skipped');
  }
  if (s === t) return fail('起点与终点相同，不存在把它们分开的割', 'skipped');

  const stateOf = (note?: string): StepState => ({
    vars: varsOf([
      ['s', name(s)],
      ['t', name(t)],
    ]),
    note,
  });

  rec.push({
    kind: 'init',
    codeLine: 1,
    title: `单位容量网络：s = ${name(s)}，t = ${name(t)}`,
    why: '每条边容量取 1，最大流就是「最多能有多少条边不相交的 s–t 路」。',
    state: stateOf(),
  });

  const { net, idx } = buildEdgeNetwork(g);
  const a = idx.get(s)!;
  const b = idx.get(t)!;
  const value = net.maxFlow(a, b);
  const reach = net.reachable(a);
  const cut = g.edges
    .filter((e) => e.u !== e.v && reach[idx.get(e.u)!] !== reach[idx.get(e.v)!])
    .map((e) => e.id);

  rec.push({
    kind: 'flow',
    codeLine: 2,
    title: `最大流 = ${value}`,
    why: `最多有 ${value} 条边不相交的 ${name(s)}–${name(t)} 路；由 Menger 定理，最少要删 ${value} 条边才能把它们分开。`,
    state: stateOf(),
  });

  for (const eid of cut) rec.addE(eid, 'cut');
  const reason =
    value === 0
      ? `${name(s)} 与 ${name(t)} 本来就不连通，最小边割为空集`
      : `最小边割大小 ${value}：{${cut.map(edgeName).join(', ')}}`;
  rec.push({ kind: 'done', codeLine: 3, title: '结论', why: reason, state: stateOf(reason) });

  return {
    steps: rec.steps,
    result: { size: value, cut, separable: value > 0, status: 'ok', reason },
    pseudocode: MIN_ECUT_PSEUDOCODE,
    preconditions: MIN_ECUT_PRECONDITIONS,
  };
}

// ---------------------------------------------------------------------------
// 4.5 割集校验（互动实验）
// ---------------------------------------------------------------------------

export interface CutSetCheckResult {
  ok: boolean;
  reason: string;
  componentsBefore: number;
  componentsAfter: number;
}

export function runCutSetCheck(
  g: Graph,
  kind: 'vertex' | 'edge',
  ids: string[],
  opts: { s?: VertexId; t?: VertexId } = {},
): CutSetCheckResult {
  const labelOf = new Map(g.vertices.map((v) => [v.id, v.label] as const));
  const name = (id: string) => labelOf.get(id) ?? id;
  const known = new Set(kind === 'vertex' ? g.vertices.map((v) => v.id) : g.edges.map((e) => e.id));
  const unknown = ids.filter((id) => !known.has(id));
  const before = componentCount(g);

  if (unknown.length > 0) {
    return {
      ok: false,
      reason: `${kind === 'vertex' ? '顶点' : '边'} ${unknown.map(name).join('、')} 不在图中`,
      componentsBefore: before,
      componentsAfter: before,
    };
  }

  const h = kind === 'vertex' ? withoutVertices(g, ids) : withoutEdges(g, ids);
  const after = componentCount(h);

  if (opts.s !== undefined || opts.t !== undefined) {
    const s = opts.s!;
    const t = opts.t!;
    if (s === t) {
      return { ok: false, reason: '起点与终点相同，无法讨论「分离」', componentsBefore: before, componentsAfter: after };
    }
    if (kind === 'vertex' && (ids.includes(s) || ids.includes(t))) {
      return {
        ok: false,
        reason: `集合里包含了 ${name(s)} 或 ${name(t)} 本身——割不能靠删掉端点来分离它们`,
        componentsBefore: before,
        componentsAfter: after,
      };
    }
    const hIds = new Set(h.vertices.map((v) => v.id));
    if (!hIds.has(s) || !hIds.has(t)) {
      return {
        ok: false,
        reason: '删掉该集合后端点不存在，无法讨论「分离」',
        componentsBefore: before,
        componentsAfter: after,
      };
    }
    const comp = components(h).find((c) => c.includes(s)) ?? [];
    const separated = !comp.includes(t);
    return {
      ok: separated,
      reason: separated
        ? `删去 {${ids.map(name).join(', ') || '∅'}} 后 ${name(s)} 与 ${name(t)} 不再连通（${after} 个分支），是合法的割`
        : `删去 {${ids.map(name).join(', ') || '∅'}} 后 ${name(s)} 与 ${name(t)} 仍然连通，不是割`,
      componentsBefore: before,
      componentsAfter: after,
    };
  }

  const ok = after >= 2 && after > before;
  let reason: string;
  if (h.vertices.length <= 1) {
    reason = `删去 {${ids.map(name).join(', ')}} 后只剩 ${h.vertices.length} 个顶点：没有「两块以上」可分，不算把图切断`;
  } else if (ok) {
    reason = `删去 {${ids.map(name).join(', ') || '∅'}} 后连通分支数从 ${before} 增加到 ${after}，确实把图切断了`;
  } else if (after < before) {
    reason = `删去 {${ids.map(name).join(', ')}} 后分支数从 ${before} 变成 ${after}（删点把某些分支整个删掉了），但没有把图切成两块以上`;
  } else {
    reason = `删去 {${ids.map(name).join(', ') || '∅'}} 后分支数仍是 ${after}，图没有被切断`;
  }

  return { ok, reason, componentsBefore: before, componentsAfter: after };
}
