// 赋权图算法（第 6 章）：Dijkstra、Bellman-Ford、Floyd-Warshall、Kruskal、Prim、
// 中国邮递员（赋权欧拉图）、Held-Karp 精确 TSP、基于最小生成树的 2-近似 TSP。
// 所有步骤都由真实算法产生：每一步都带完整的顶点/边标记与变量表，任意一步都可独立渲染与重放。
import { adjacency, components, type EdgeId, type Graph, type VertexId } from '../graph';
import type { AlgorithmRun, MarkRole, Step, StepState } from '../steps';

// ---------------------------------------------------------------------------
// 通用工具
// ---------------------------------------------------------------------------

interface Indexed {
  ids: VertexId[];
  idx: Map<VertexId, number>;
  labelOf: Map<VertexId, string>;
}

function indexGraph(g: Graph): Indexed {
  const ids = g.vertices.map((v) => v.id);
  const idx = new Map<VertexId, number>();
  const labelOf = new Map<VertexId, string>();
  g.vertices.forEach((v, i) => {
    idx.set(v.id, i);
    labelOf.set(v.id, v.label);
  });
  return { ids, idx, labelOf };
}

const EPS = 1e-9;

function fmt(x: number): string {
  if (x === Infinity) return '∞';
  if (x === -Infinity) return '-∞';
  if (Number.isInteger(x)) return String(x);
  return String(Math.round(x * 1000) / 1000);
}

interface HeapNode<T> {
  key: number;
  seq: number;
  value: T;
}

/** 最小堆：键相同时按插入顺序，保证结果可复现。 */
class MinHeap<T> {
  private data: HeapNode<T>[] = [];
  private counter = 0;

  get size(): number {
    return this.data.length;
  }

  private less(a: HeapNode<T>, b: HeapNode<T>): boolean {
    return a.key < b.key || (a.key === b.key && a.seq < b.seq);
  }

  push(value: T, key: number): void {
    const node: HeapNode<T> = { key, seq: this.counter++, value };
    this.data.push(node);
    let i = this.data.length - 1;
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (this.less(this.data[i], this.data[p])) {
        const t = this.data[i];
        this.data[i] = this.data[p];
        this.data[p] = t;
        i = p;
      } else break;
    }
  }

  pop(): HeapNode<T> | undefined {
    if (this.data.length === 0) return undefined;
    const top = this.data[0];
    const last = this.data.pop()!;
    if (this.data.length > 0) {
      this.data[0] = last;
      let i = 0;
      for (;;) {
        const l = 2 * i + 1;
        const r = 2 * i + 2;
        let best = i;
        if (l < this.data.length && this.less(this.data[l], this.data[best])) best = l;
        if (r < this.data.length && this.less(this.data[r], this.data[best])) best = r;
        if (best === i) break;
        const t = this.data[i];
        this.data[i] = this.data[best];
        this.data[best] = t;
        i = best;
      }
    }
    return top;
  }

  /** 按（键, 插入顺序）升序的快照，用于在步骤里展示优先队列。 */
  snapshot(): HeapNode<T>[] {
    return [...this.data].sort((a, b) => (this.less(a, b) ? -1 : this.less(b, a) ? 1 : 0));
  }
}

interface Arc {
  to: number;
  edge: EdgeId;
  w: number;
}

/** 邻接表（按 graph.ts 的稳定顺序）；有向图只有出弧。 */
function arcList(g: Graph, ix: Indexed): Arc[][] {
  const out: Arc[][] = ix.ids.map(() => []);
  const adj = adjacency(g);
  for (let i = 0; i < ix.ids.length; i++) {
    for (const a of adj.get(ix.ids[i]) ?? []) {
      const j = ix.idx.get(a.to);
      if (j === undefined) continue;
      out[i].push({ to: j, edge: a.edge, w: a.w });
    }
  }
  return out;
}

function edgeName(g: Graph, ix: Indexed, eid: EdgeId): string {
  const e = g.edges.find((x) => x.id === eid);
  if (!e) return eid;
  const an = ix.labelOf.get(e.u) ?? e.u;
  const bn = ix.labelOf.get(e.v) ?? e.v;
  return `${an}–${bn}`;
}

// ---------------------------------------------------------------------------
// 结果类型
// ---------------------------------------------------------------------------

export interface DijkstraResult {
  /** 存在负权边时为 true：算法没有运行 */
  violated: boolean;
  reason?: string;
  negativeEdges: EdgeId[];
  dist: Record<VertexId, number>;
  parent: Record<VertexId, VertexId | null>;
  parentEdge: Record<VertexId, EdgeId | null>;
  /** 顶点被确定的顺序 */
  order: VertexId[];
  unreachable: VertexId[];
}

export interface BellmanFordResult {
  reason?: string;
  dist: Record<VertexId, number>;
  parent: Record<VertexId, VertexId | null>;
  parentEdge: Record<VertexId, EdgeId | null>;
  hasNegativeCycle: boolean;
  /** 一条负圈上的边（按圈上顺序；无向图的 2-圈会出现同一个边 ID 两次） */
  negativeCycle: EdgeId[];
  negativeCycleVertices: VertexId[];
  negativeCycleWeight: number | null;
  rounds: number;
}

export interface FloydWarshallResult {
  /** n > 40 时为 true：算法没有运行 */
  violated: boolean;
  reason?: string;
  ids: VertexId[];
  dist: number[][];
  /** next[i][j] 是 i→j 最短路上 i 的下一跳顶点下标；不可达为 -1 */
  next: number[][];
  hasNegativeCycle: boolean;
}

export interface MstResult {
  available: boolean;
  reason?: string;
  tree: EdgeId[];
  weight: number;
  /** 图不连通时得到的是最小生成森林 */
  forest: boolean;
  componentCount: number;
  considered: EdgeId[];
  rejected: EdgeId[];
}

export interface ChinesePostmanResult {
  available: boolean;
  reason?: string;
  totalWeight: number;
  /** 被复制（走两遍）的边，可重复出现 */
  duplicated: EdgeId[];
  /** 欧拉回路上的边序列（首尾相接） */
  circuit: EdgeId[];
  circuitVertices: VertexId[];
  oddVertices: VertexId[];
  /** 奇度顶点上的最小权完美匹配 */
  pairing: [VertexId, VertexId][];
  /** 原图所有边权之和 */
  baseWeight: number;
  /** 配对代价之和 */
  matchingCost: number;
}

export interface TspExactResult {
  available: boolean;
  reason?: string;
  /** 闭合周游：tour[0] = tour[tour.length-1] = 起点 */
  tour: VertexId[];
  /** 不含回到起点的顶点序列 */
  order: VertexId[];
  cost: number;
}

export interface TspApproxResult {
  available: boolean;
  reason?: string;
  tour: VertexId[];
  order: VertexId[];
  cost: number;
  mst: EdgeId[];
  mstWeight: number;
  /** 2 倍近似保证的上界：2·w(MST) */
  bound: number;
}

// ---------------------------------------------------------------------------
// 伪代码与前提
// ---------------------------------------------------------------------------

export const DIJKSTRA_PSEUDOCODE = [
  '检查前提：所有边权 ≥ 0，否则终止并指出违规边',
  'dist[s] ← 0，其余 dist ← ∞；把 s 放入优先队列 Q',
  'while Q 非空:',
  '  u ← Q 中 dist 最小的顶点（确定 u，之后 dist[u] 不再改变）',
  '  for u 的每条出弧 (u,v,w):',
  '    if dist[u] + w < dist[v]: dist[v] ← dist[u] + w; parent[v] ← u; 把 v 放入 Q',
  '返回 dist 与最短路树',
];

export const DIJKSTRA_PRECONDITIONS = [
  '所有边权必须非负：出现负权边时本算法不会静默运行，而是直接报告违反前提',
  '有向图与无向图均可（有向图只沿出弧走）',
  '不要求连通：不可达顶点的 dist 为 ∞',
  '邻接顺序按邻点标签升序，保证结果可复现',
];

export const BELLMAN_FORD_PSEUDOCODE = [
  'dist[s] ← 0，其余 dist ← ∞',
  'repeat 至多 n-1 次:',
  '  for 每条弧 (u,v,w): if dist[u] + w < dist[v]: 松弛，更新 dist[v] 与 parent[v]',
  '  if 本轮没有任何松弛: 提前结束（已收敛）',
  '第 n 轮再检查：若仍有弧可以松弛，则存在从 s 可达的负圈',
  '沿 parent 指针回退 n 步进入负圈，再沿 parent 走一圈得到这条负圈',
];

export const BELLMAN_FORD_PRECONDITIONS = [
  '允许负权边；但要求从起点可达的部分没有负圈，否则最短路无定义',
  '有向图与无向图均可',
  '无向图中一条负权边本身就构成 2-圈（走一个来回），因此无向图必须全是非负权',
  '复杂度 O(V·E)：每轮松弛一遍所有弧',
];

export const FLOYD_PSEUDOCODE = [
  'D[i][j] ← w(i,j)（没有边为 ∞），D[i][i] ← 0，next[i][j] ← j',
  'for k = 1..n:',
  '  for i = 1..n:',
  '    for j = 1..n:',
  '      if D[i][k] + D[k][j] < D[i][j]: D[i][j] ← D[i][k] + D[k][j]; next[i][j] ← next[i][k]',
  '若存在 D[i][i] < 0: 存在负圈',
];

export const FLOYD_PRECONDITIONS = [
  'n ≤ 40：复杂度 O(n³)，n = 40 时约 64000 次松弛；超过规模限制时直接报告而不运行',
  '允许负权边；出现负圈时结果无意义，会在结果里标记',
  '有向图与无向图均可',
];

export const KRUSKAL_PSEUDOCODE = [
  '把所有边按权值升序排序（权值相同按图中的顺序）',
  '并查集初始化：每个顶点自成一个连通分支',
  'for 排序后的每条边 e = (u,v):',
  '  if find(u) ≠ find(v): 把 e 加入生成树，合并两个分支',
  '  else: 丢弃 e（加入会形成圈）',
  '返回生成树（不连通时得到最小生成森林）',
];

export const KRUSKAL_PRECONDITIONS = [
  '无向图；有向图不适用（返回不可用）',
  '允许负权边、允许重边与自环（自环永远不会被选中）',
  '图不连通时得到最小生成森林，并在结果里标记 forest',
  '排序稳定：权值相同的边按图中顺序处理，保证结果可复现',
];

export const PRIM_PSEUDOCODE = [
  'T ← ∅；把起点 s 加入树；把 s 的所有边放入优先队列 Q',
  'while Q 非空:',
  '  e = (u,v) ← Q 中权值最小的边',
  '  if u 与 v 都已在树中: 丢弃 e（加入会形成圈），继续',
  '  把 e 加入 T；把新顶点加入树；把新顶点的边放入 Q',
  '返回 T',
];

export const PRIM_PRECONDITIONS = [
  '无向图；有向图不适用（返回不可用）',
  '允许负权边；优先队列按（权值, 入队顺序）排序，保证结果可复现',
  '只能覆盖起点所在的连通分支：图不连通时结果里标记 forest',
];

export const CHINESE_POSTMAN_PSEUDOCODE = [
  '检查图连通；计算所有边权之和 W',
  '找出所有奇度顶点 O（度数为奇数的顶点）',
  'if O 为空: 原图已有欧拉回路，总权 = W',
  'else: 用全源最短路求出 O 中任意两点间的最短距离',
  '  在 O 上做最小权完美匹配（子集 DP，|O| ≤ 14）',
  '  把每对匹配顶点之间最短路上的边复制一份',
  '在「原边 + 复制边」上用 Hierholzer 算法求欧拉回路',
  '总权 = W + 匹配代价',
];

export const CHINESE_POSTMAN_PRECONDITIONS = [
  '无向图且必须连通；不连通时直接报告原因而不运行',
  '边权必须非负：一条负权边在无向图里本身就构成负圈，最短路无定义',
  '奇度顶点个数 ≤ 14，因为最小权完美匹配用子集 DP，复杂度 O(2^|O|·|O|²)',
  '自环不影响度数奇偶性；重边按不同边处理',
];

export const TSP_EXACT_PSEUDOCODE = [
  'D ← 全源最短路距离（度量闭包，保证三角不等式）',
  'dp[{s}][s] ← 0，其余 dp[mask][i] ← ∞',
  'for mask 递增: for mask 中的 i: for 不在 mask 中的 j:',
  '  dp[mask ∪ {j}][j] ← min(dp[mask][i] + D[i][j])',
  '答案 = min over i of dp[全体][i] + D[i][s]',
  '沿记录的前驱回溯得到周游',
];

export const TSP_EXACT_PRECONDITIONS = [
  'n ≤ 12，因为 Held-Karp 的状态数是 2^n·n，n = 12 时约 49000 个状态',
  '代价取全源最短路距离（度量闭包）：图不是完全图时也能定义周游，且自动满足三角不等式',
  '要求图连通且没有负圈，否则不存在周游',
  '起点必须在图中；tour 为闭合周游，首尾都是起点',
];

export const TSP_APPROX_PSEUDOCODE = [
  ...KRUSKAL_PSEUDOCODE,
  '在最小生成树上从起点 s 做先序遍历，得到顶点序列 P',
  '按 P 的顺序依次访问顶点（相邻顶点之间走最短路），最后回到 s',
  '结论：周游代价 ≤ 2·w(MST) ≤ 2·OPT',
];

export const TSP_APPROX_PRECONDITIONS = [
  '边权必须满足三角不等式（本站用全源最短路距离作代价，它自动满足三角不等式）',
  '要求图连通且没有负圈',
  '近似比 2 的来源：最优周游删掉一条边就是生成树，所以 w(MST) ≤ OPT；把树边走两遍得到欧拉回路，代价 2·w(MST)；按先序抄近路不会变贵',
  'n ≤ 40（复用 Floyd-Warshall 求度量闭包）',
];

// ---------------------------------------------------------------------------
// Dijkstra
// ---------------------------------------------------------------------------

export function runDijkstra(g: Graph, start: VertexId): AlgorithmRun<DijkstraResult> {
  const ix = indexGraph(g);
  const n = ix.ids.length;
  const nm = (i: number) => ix.labelOf.get(ix.ids[i]) ?? ix.ids[i];
  const en = (eid: EdgeId) => edgeName(g, ix, eid);
  const steps: Step[] = [];
  const arcs = arcList(g, ix);

  const emptyResult = (reason: string, violated: boolean, negativeEdges: EdgeId[]): DijkstraResult => ({
    violated,
    reason,
    negativeEdges,
    dist: {},
    parent: {},
    parentEdge: {},
    order: [],
    unreachable: [],
  });

  const snapshot = (
    dist: number[],
    parent: number[],
    parentEdge: (EdgeId | null)[],
    settled: boolean[],
    opts: { current?: number; edge?: EdgeId; queue?: string[]; changed?: number[] } = {},
  ) => {
    const vertexMarks: Record<VertexId, MarkRole[]> = {};
    const vertexLabels: Record<VertexId, string> = {};
    for (let i = 0; i < n; i++) {
      const roles: MarkRole[] = [];
      if (settled[i]) roles.push('finished');
      else if (dist[i] < Infinity) roles.push('discovered');
      if (opts.current === i) roles.push('current');
      vertexMarks[ix.ids[i]] = roles;
      vertexLabels[ix.ids[i]] = dist[i] === Infinity ? '∞' : fmt(dist[i]);
    }
    const edgeMarks: Record<EdgeId, MarkRole[]> = {};
    for (const e of g.edges) edgeMarks[e.id] = [];
    for (let i = 0; i < n; i++) {
      const pe = parentEdge[i];
      if (pe && settled[i]) edgeMarks[pe] = [...(edgeMarks[pe] ?? []), 'tree'];
    }
    if (opts.edge) edgeMarks[opts.edge] = [...(edgeMarks[opts.edge] ?? []), 'current'];
    const rows = ix.ids.map((id, i) => ({
      key: id,
      cells: [
        { value: nm(i) },
        { value: dist[i] === Infinity ? '∞' : fmt(dist[i]), changed: opts.changed?.includes(i) ?? false },
        { value: parent[i] >= 0 ? nm(parent[i]) : '—' },
        { value: settled[i] ? '已确定' : dist[i] === Infinity ? '未到达' : '在队列中' },
      ],
    }));
    const state: StepState = {
      vars: [{ name: '优先队列 Q', value: (opts.queue ?? []).join(' , ') || '∅' }],
      table: { headers: ['顶点', 'dist', 'parent', '状态'], rows },
      queue: opts.queue,
    };
    return { vertexMarks, edgeMarks, vertexLabels, edgeLabels: {}, state };
  };

  const push = (
    step: Omit<Step, 'vertexMarks' | 'edgeMarks' | 'vertexLabels' | 'edgeLabels' | 'state'>,
    snap: ReturnType<typeof snapshot>,
  ) => {
    steps.push({ ...step, ...snap });
  };

  const s = ix.idx.get(start);
  if (s === undefined) {
    const reason = `起点 ${start} 不在图中，无法运行 Dijkstra。`;
    push(
      { kind: 'error', codeLine: 1, title: '起点不存在', why: reason },
      snapshot(
        new Array<number>(n).fill(Infinity),
        new Array<number>(n).fill(-1),
        new Array<EdgeId | null>(n).fill(null),
        new Array<boolean>(n).fill(false),
      ),
    );
    return { steps, result: emptyResult(reason, false, []), pseudocode: DIJKSTRA_PSEUDOCODE, preconditions: DIJKSTRA_PRECONDITIONS };
  }

  const negative = g.edges.filter((e) => e.w < 0);
  if (negative.length > 0) {
    const list = negative.map((e) => `${en(e.id)}（权值 ${fmt(e.w)}）`).join('、');
    const reason = `图中存在负权边：${list}。Dijkstra 依赖「所有边权非负」，否则「取出 dist 最小的顶点后它的 dist 不再改变」不成立。`;
    const snap = snapshot(
      new Array<number>(n).fill(Infinity),
      new Array<number>(n).fill(-1),
      new Array<EdgeId | null>(n).fill(null),
      new Array<boolean>(n).fill(false),
    );
    for (const e of negative) snap.edgeMarks[e.id] = [...(snap.edgeMarks[e.id] ?? []), 'conflict'];
    push(
      {
        kind: 'precondition-violated',
        codeLine: 1,
        title: '违反前提：存在负权边，算法不运行',
        why:
          `${reason}` +
          `请改用 Bellman-Ford（允许负权）或先把负权边改成非负。`,
      },
      snap,
    );
    return {
      steps,
      result: emptyResult(reason, true, negative.map((e) => e.id)),
      pseudocode: DIJKSTRA_PSEUDOCODE,
      preconditions: DIJKSTRA_PRECONDITIONS,
    };
  }

  const dist = new Array<number>(n).fill(Infinity);
  const parent = new Array<number>(n).fill(-1);
  const parentEdge = new Array<EdgeId | null>(n).fill(null);
  const settled = new Array<boolean>(n).fill(false);
  const order: number[] = [];
  dist[s] = 0;
  const heap = new MinHeap<number>();
  heap.push(s, 0);

  push(
    {
      kind: 'init',
      codeLine: 2,
      title: '初始化',
      why: `dist[${nm(s)}] ← 0，其余顶点为 ∞。所有边权非负，所以「当前 dist 最小的顶点」一旦出队就已确定。`,
    },
    snapshot(dist, parent, parentEdge, settled, { queue: [nm(s)] }),
  );

  while (heap.size > 0) {
    const top = heap.pop()!;
    const u = top.value;
    if (settled[u]) continue;
    settled[u] = true;
    order.push(u);
    push(
      {
        kind: 'settle',
        codeLine: 4,
        title: `确定 ${nm(u)}（dist = ${fmt(dist[u])}）`,
        why:
          `从优先队列取出 dist 最小的顶点 ${nm(u)}。` +
          `因为所有边权非负，任何绕路都要先经过 dist 更大的顶点，所以 dist[${nm(u)}] 不可能再变小。`,
      },
      snapshot(dist, parent, parentEdge, settled, { current: u, queue: heap.snapshot().map((x) => `${nm(x.value)}(${fmt(x.key)})`) }),
    );

    for (const { to: v, edge, w } of arcs[u]) {
      if (settled[v]) continue;
      const nd = dist[u] + w;
      if (nd < dist[v] - EPS) {
        const old = dist[v];
        dist[v] = nd;
        parent[v] = u;
        parentEdge[v] = edge;
        heap.push(v, nd);
        push(
          {
            kind: 'relax',
            codeLine: 6,
            title: `松弛 ${en(edge)}`,
            why: `经过 ${nm(u)} 到 ${nm(v)} 的长度是 ${fmt(dist[u])} + ${fmt(w)} = ${fmt(nd)}，比原来的 ${old === Infinity ? '∞' : fmt(old)} 更短，更新并把 ${nm(v)} 放回队列。`,
          },
          snapshot(dist, parent, parentEdge, settled, {
            current: u,
            edge,
            changed: [v],
            queue: heap.snapshot().map((x) => `${nm(x.value)}(${fmt(x.key)})`),
          }),
        );
      }
    }
  }

  const distRec: Record<VertexId, number> = {};
  const parentRec: Record<VertexId, VertexId | null> = {};
  const parentEdgeRec: Record<VertexId, EdgeId | null> = {};
  const unreachable: VertexId[] = [];
  for (let i = 0; i < n; i++) {
    distRec[ix.ids[i]] = dist[i];
    parentRec[ix.ids[i]] = parent[i] >= 0 ? ix.ids[parent[i]] : null;
    parentEdgeRec[ix.ids[i]] = parentEdge[i];
    if (dist[i] === Infinity) unreachable.push(ix.ids[i]);
  }

  const result: DijkstraResult = {
    violated: false,
    negativeEdges: [],
    dist: distRec,
    parent: parentRec,
    parentEdge: parentEdgeRec,
    order: order.map((i) => ix.ids[i]),
    unreachable,
  };

  push(
    {
      kind: 'done',
      codeLine: 7,
      title: '运行结束',
      why:
        `队列已空，共确定 ${order.length} 个顶点` +
        (unreachable.length > 0 ? `；${unreachable.map((id) => ix.labelOf.get(id) ?? id).join('、')} 不可达，dist 保持 ∞。` : '，所有顶点都可达。'),
    },
    snapshot(dist, parent, parentEdge, settled),
  );

  return { steps, result, pseudocode: DIJKSTRA_PSEUDOCODE, preconditions: DIJKSTRA_PRECONDITIONS };
}

// ---------------------------------------------------------------------------
// Bellman-Ford
// ---------------------------------------------------------------------------

export function runBellmanFord(g: Graph, start: VertexId): AlgorithmRun<BellmanFordResult> {
  const ix = indexGraph(g);
  const n = ix.ids.length;
  const nm = (i: number) => ix.labelOf.get(ix.ids[i]) ?? ix.ids[i];
  const en = (eid: EdgeId) => edgeName(g, ix, eid);
  const steps: Step[] = [];
  const arcs = arcList(g, ix);

  const snapshot = (
    dist: number[],
    parent: number[],
    parentEdge: (EdgeId | null)[],
    opts: { changed?: number[]; conflict?: EdgeId[]; current?: number } = {},
  ) => {
    const vertexMarks: Record<VertexId, MarkRole[]> = {};
    const vertexLabels: Record<VertexId, string> = {};
    for (let i = 0; i < n; i++) {
      const roles: MarkRole[] = [];
      if (dist[i] < Infinity) roles.push('discovered');
      if (opts.current === i) roles.push('current');
      vertexMarks[ix.ids[i]] = roles;
      vertexLabels[ix.ids[i]] = dist[i] === Infinity ? '∞' : fmt(dist[i]);
    }
    const edgeMarks: Record<EdgeId, MarkRole[]> = {};
    for (const e of g.edges) edgeMarks[e.id] = [];
    for (let i = 0; i < n; i++) {
      const pe = parentEdge[i];
      if (pe) edgeMarks[pe] = [...(edgeMarks[pe] ?? []), 'tree'];
    }
    for (const eid of opts.conflict ?? []) edgeMarks[eid] = [...(edgeMarks[eid] ?? []), 'conflict'];
    const rows = ix.ids.map((id, i) => ({
      key: id,
      cells: [
        { value: nm(i) },
        { value: dist[i] === Infinity ? '∞' : fmt(dist[i]), changed: opts.changed?.includes(i) ?? false },
        { value: parent[i] >= 0 ? nm(parent[i]) : '—' },
      ],
    }));
    const state: StepState = {
      vars: [{ name: '本轮松弛次数', value: String((opts.changed ?? []).length) }],
      table: { headers: ['顶点', 'dist', 'parent'], rows },
    };
    return { vertexMarks, edgeMarks, vertexLabels, edgeLabels: {}, state };
  };

  const push = (
    step: Omit<Step, 'vertexMarks' | 'edgeMarks' | 'vertexLabels' | 'edgeLabels' | 'state'>,
    snap: ReturnType<typeof snapshot>,
  ) => {
    steps.push({ ...step, ...snap });
  };

  const s = ix.idx.get(start);
  if (s === undefined) {
    const reason = `起点 ${start} 不在图中，无法运行 Bellman-Ford。`;
    push(
      { kind: 'error', codeLine: 1, title: '起点不存在', why: reason },
      snapshot(new Array<number>(n).fill(Infinity), new Array<number>(n).fill(-1), new Array<EdgeId | null>(n).fill(null)),
    );
    return {
      steps,
      result: {
        reason,
        dist: {},
        parent: {},
        parentEdge: {},
        hasNegativeCycle: false,
        negativeCycle: [],
        negativeCycleVertices: [],
        negativeCycleWeight: null,
        rounds: 0,
      },
      pseudocode: BELLMAN_FORD_PSEUDOCODE,
      preconditions: BELLMAN_FORD_PRECONDITIONS,
    };
  }

  const dist = new Array<number>(n).fill(Infinity);
  const parent = new Array<number>(n).fill(-1);
  const parentEdge = new Array<EdgeId | null>(n).fill(null);
  dist[s] = 0;

  push(
    {
      kind: 'init',
      codeLine: 1,
      title: '初始化',
      why: `dist[${nm(s)}] ← 0，其余为 ∞。Bellman-Ford 允许负权：每松弛一轮，最短路上至多多用一条边。`,
    },
    snapshot(dist, parent, parentEdge),
  );

  const IMPROVE_BUDGET = 400;
  let improveSteps = 0;
  let rounds = 0;

  for (let round = 1; round <= Math.max(0, n - 1); round++) {
    rounds = round;
    const changed: number[] = [];
    for (let u = 0; u < n; u++) {
      if (dist[u] === Infinity) continue;
      for (const { to: v, edge, w } of arcs[u]) {
        const nd = dist[u] + w;
        if (nd < dist[v] - EPS) {
          dist[v] = nd;
          parent[v] = u;
          parentEdge[v] = edge;
          changed.push(v);
          if (improveSteps < IMPROVE_BUDGET) {
            improveSteps++;
            push(
              {
                kind: 'relax',
                codeLine: 3,
                title: `第 ${round} 轮：松弛 ${en(edge)}`,
                why: `dist[${nm(u)}] + ${fmt(w)} = ${fmt(nd)} < 原值，更新 dist[${nm(v)}]。第 ${round} 轮结束后，dist 至多是「至多 ${round} 条边」的最短路长度。`,
              },
              snapshot(dist, parent, parentEdge, { changed: [v], current: u }),
            );
          }
        }
      }
    }
    if (changed.length === 0) {
      push(
        {
          kind: 'converged',
          codeLine: 4,
          title: `第 ${round} 轮没有任何松弛，提前结束`,
          why: '所有弧都已满足 dist[u] + w ≥ dist[v]，说明距离已经收敛，后面再松弛也不会变。',
        },
        snapshot(dist, parent, parentEdge),
      );
      break;
    }
    push(
      {
        kind: 'round',
        codeLine: 2,
        title: `第 ${round} 轮结束（${changed.length} 次松弛）`,
        why: `本轮共改进 ${changed.length} 个顶点的 dist；继续下一轮，直到 n-1 轮或提前收敛。`,
      },
      snapshot(dist, parent, parentEdge, { changed }),
    );
  }

  // 第 n 轮检查：仍有弧可松弛 ⇒ 存在可达负圈
  let witness = -1;
  for (let u = 0; u < n && witness < 0; u++) {
    if (dist[u] === Infinity) continue;
    for (const { to: v, w } of arcs[u]) {
      if (dist[u] + w < dist[v] - EPS) {
        witness = v;
        break;
      }
    }
  }

  let negativeCycle: EdgeId[] = [];
  let negativeCycleVertices: VertexId[] = [];
  let negativeCycleWeight: number | null = null;

  if (witness >= 0) {
    let x = witness;
    for (let i = 0; i < n; i++) x = parent[x];
    const cycleVerts: number[] = [];
    let cur = x;
    let guard = 0;
    do {
      cycleVerts.push(cur);
      cur = parent[cur];
      guard++;
    } while (cur !== x && cur >= 0 && guard <= n + 1);
    const cycleEdges: EdgeId[] = [];
    for (const v of cycleVerts) {
      const pe = parentEdge[v];
      if (pe) cycleEdges.push(pe);
    }
    negativeCycle = cycleEdges.reverse();
    negativeCycleVertices = cycleVerts.map((i) => ix.ids[i]).reverse();
    let wsum = 0;
    for (const eid of negativeCycle) {
      const e = g.edges.find((x2) => x2.id === eid);
      if (e) wsum += e.w;
    }
    negativeCycleWeight = wsum;

    push(
      {
        kind: 'negative-cycle',
        codeLine: 5,
        title: '检测到负圈',
        why:
          `第 n 轮仍有弧可以松弛，说明从 ${nm(s)} 出发能走到一个总权为负的圈：${negativeCycleVertices.map((id) => ix.labelOf.get(id) ?? id).join(' → ')}。` +
          `沿圈每走一圈 dist 都能再减小，最短路无定义（趋于 -∞）。`,
      },
      snapshot(dist, parent, parentEdge, { conflict: negativeCycle }),
    );
  }

  const distRec: Record<VertexId, number> = {};
  const parentRec: Record<VertexId, VertexId | null> = {};
  const parentEdgeRec: Record<VertexId, EdgeId | null> = {};
  for (let i = 0; i < n; i++) {
    distRec[ix.ids[i]] = dist[i];
    parentRec[ix.ids[i]] = parent[i] >= 0 ? ix.ids[parent[i]] : null;
    parentEdgeRec[ix.ids[i]] = parentEdge[i];
  }

  const result: BellmanFordResult = {
    dist: distRec,
    parent: parentRec,
    parentEdge: parentEdgeRec,
    hasNegativeCycle: witness >= 0,
    negativeCycle,
    negativeCycleVertices,
    negativeCycleWeight,
    rounds,
  };

  push(
    {
      kind: 'done',
      codeLine: 6,
      title: '运行结束',
      why:
        witness >= 0
          ? `存在负圈（权和 ${fmt(negativeCycleWeight ?? 0)}），最短路无定义。`
          : `共松弛 ${rounds} 轮，没有负圈，dist 即为最短路长度。`,
    },
    snapshot(dist, parent, parentEdge, { conflict: negativeCycle }),
  );

  return { steps, result, pseudocode: BELLMAN_FORD_PSEUDOCODE, preconditions: BELLMAN_FORD_PRECONDITIONS };
}

// ---------------------------------------------------------------------------
// Floyd-Warshall
// ---------------------------------------------------------------------------

interface FloydCore {
  dist: number[][];
  next: number[][];
  hasNegativeCycle: boolean;
}

function floydCore(n: number, arcs: Arc[][]): FloydCore {
  const dist: number[][] = Array.from({ length: n }, () => new Array<number>(n).fill(Infinity));
  const next: number[][] = Array.from({ length: n }, () => new Array<number>(n).fill(-1));
  for (let i = 0; i < n; i++) {
    dist[i][i] = 0;
    next[i][i] = i;
  }
  for (let i = 0; i < n; i++) {
    for (const { to: j, w } of arcs[i]) {
      if (w < dist[i][j]) {
        dist[i][j] = w;
        next[i][j] = j;
      }
    }
  }
  for (let k = 0; k < n; k++) {
    for (let i = 0; i < n; i++) {
      if (dist[i][k] === Infinity) continue;
      for (let j = 0; j < n; j++) {
        if (dist[k][j] === Infinity) continue;
        const cand = dist[i][k] + dist[k][j];
        if (cand < dist[i][j] - EPS) {
          dist[i][j] = cand;
          next[i][j] = next[i][k];
        }
      }
    }
  }
  let hasNegativeCycle = false;
  for (let i = 0; i < n; i++) if (dist[i][i] < -EPS) hasNegativeCycle = true;
  return { dist, next, hasNegativeCycle };
}

export function runFloydWarshall(g: Graph): AlgorithmRun<FloydWarshallResult> {
  const ix = indexGraph(g);
  const n = ix.ids.length;
  const nm = (i: number) => ix.labelOf.get(ix.ids[i]) ?? ix.ids[i];
  const arcs = arcList(g, ix);
  const steps: Step[] = [];

  const snapshot = (dist: number[][], changed: { i: number; j: number }[] = [], k = -1) => {
    const vertexMarks: Record<VertexId, MarkRole[]> = {};
    for (let i = 0; i < n; i++) vertexMarks[ix.ids[i]] = i === k ? ['current'] : [];
    const changedSet = new Set(changed.map((c) => `${c.i},${c.j}`));
    const rows = ix.ids.map((id, i) => ({
      key: id,
      cells: [
        { value: nm(i) },
        ...ix.ids.map((_, j) => ({
          value: dist[i][j] === Infinity ? '∞' : fmt(dist[i][j]),
          changed: changedSet.has(`${i},${j}`),
        })),
      ],
    }));
    const state: StepState = {
      vars: [
        { name: '当前中间点 k', value: k >= 0 ? nm(k) : '—' },
        { name: '本轮改进次数', value: String(changed.length) },
      ],
      table: { headers: ['顶点', ...ix.ids.map((_, j) => nm(j))], rows },
    };
    return { vertexMarks, edgeMarks: {}, vertexLabels: {}, edgeLabels: {}, state };
  };

  if (n > 40) {
    const reason = `顶点数 n = ${n} > 40，复杂度 O(n³) 约 ${n * n * n} 次松弛，超出规模限制，算法不运行。`;
    steps.push({
      kind: 'precondition-violated',
      codeLine: 1,
      title: '违反前提：规模超限',
      why: reason,
      ...snapshot(Array.from({ length: n }, () => new Array<number>(n).fill(Infinity))),
    });
    return {
      steps,
      result: { violated: true, reason, ids: ix.ids, dist: [], next: [], hasNegativeCycle: false },
      pseudocode: FLOYD_PSEUDOCODE,
      preconditions: FLOYD_PRECONDITIONS,
    };
  }

  const dist: number[][] = Array.from({ length: n }, () => new Array<number>(n).fill(Infinity));
  const next: number[][] = Array.from({ length: n }, () => new Array<number>(n).fill(-1));
  for (let i = 0; i < n; i++) {
    dist[i][i] = 0;
    next[i][i] = i;
  }
  for (let i = 0; i < n; i++) {
    for (const { to: j, w } of arcs[i]) {
      if (w < dist[i][j]) {
        dist[i][j] = w;
        next[i][j] = j;
      }
    }
  }

  steps.push({
    kind: 'init',
    codeLine: 1,
    title: '初始化距离矩阵',
    why: 'D[i][j] 先取直接边权，没有边记为 ∞，自己到自己为 0。此时 D[i][j] 是「只允许走一条边」的最短路。',
    ...snapshot(dist),
  });

  const IMPROVE_BUDGET = 300;
  let improveSteps = 0;

  for (let k = 0; k < n; k++) {
    const changed: { i: number; j: number }[] = [];
    for (let i = 0; i < n; i++) {
      if (dist[i][k] === Infinity) continue;
      for (let j = 0; j < n; j++) {
        if (dist[k][j] === Infinity) continue;
        const cand = dist[i][k] + dist[k][j];
        if (cand < dist[i][j] - EPS) {
          dist[i][j] = cand;
          next[i][j] = next[i][k];
          changed.push({ i, j });
        }
      }
    }
    for (const c of changed) {
      if (improveSteps >= IMPROVE_BUDGET) break;
      improveSteps++;
      steps.push({
        kind: 'improve',
        codeLine: 5,
        title: `经 ${nm(k)} 改进 ${nm(c.i)} → ${nm(c.j)}`,
        why: `允许把 ${nm(k)} 当中间点后，D[${nm(c.i)}][${nm(c.j)}] = D[${nm(c.i)}][${nm(k)}] + D[${nm(k)}][${nm(c.j)}] = ${fmt(dist[c.i][c.j])}，比原值更短。`,
        ...snapshot(dist, [c], k),
      });
    }
    steps.push({
      kind: 'round',
      codeLine: 2,
      title: `中间点 k = ${nm(k)} 处理完毕`,
      why:
        `第 k 轮结束后，D[i][j] 是「只允许经过前 ${k + 1} 个顶点作中间点」的最短路长度` +
        (changed.length > 0 ? `，本轮改进了 ${changed.length} 项。` : '，本轮没有改进。'),
      ...snapshot(dist, changed, k),
    });
  }

  let hasNegativeCycle = false;
  for (let i = 0; i < n; i++) if (dist[i][i] < -EPS) hasNegativeCycle = true;

  const result: FloydWarshallResult = {
    violated: false,
    ids: ix.ids,
    dist,
    next,
    hasNegativeCycle,
  };

  steps.push({
    kind: 'done',
    codeLine: 6,
    title: '运行结束',
    why: hasNegativeCycle
      ? '存在 D[i][i] < 0：图中含负圈，最短路无定义。'
      : `全部 ${n} 个中间点处理完毕，D[i][j] 即为 i 到 j 的最短路长度。`,
    ...snapshot(dist),
  });

  return { steps, result, pseudocode: FLOYD_PSEUDOCODE, preconditions: FLOYD_PRECONDITIONS };
}

/** 由 Floyd-Warshall 的 next 矩阵还原一条最短路（顶点 ID 序列）；不可达返回 null。 */
export function floydPath(res: FloydWarshallResult, from: VertexId, to: VertexId): VertexId[] | null {
  if (res.violated) return null;
  const a = res.ids.indexOf(from);
  const b = res.ids.indexOf(to);
  if (a < 0 || b < 0) return null;
  if (!Number.isFinite(res.dist[a][b])) return null;
  const out: VertexId[] = [res.ids[a]];
  let cur = a;
  let guard = 0;
  while (cur !== b && guard++ <= res.ids.length + 1) {
    const nx = res.next[cur][b];
    if (nx < 0) return null;
    out.push(res.ids[nx]);
    cur = nx;
  }
  return out;
}

// ---------------------------------------------------------------------------
// 最小生成树
// ---------------------------------------------------------------------------

class UnionFind {
  parent: number[];
  constructor(n: number) {
    this.parent = Array.from({ length: n }, (_, i) => i);
  }
  find(x: number): number {
    while (this.parent[x] !== x) {
      this.parent[x] = this.parent[this.parent[x]];
      x = this.parent[x];
    }
    return x;
  }
  union(a: number, b: number): boolean {
    const ra = this.find(a);
    const rb = this.find(b);
    if (ra === rb) return false;
    this.parent[rb] = ra;
    return true;
  }
}

interface KruskalCore {
  available: boolean;
  reason?: string;
  tree: EdgeId[];
  weight: number;
  forest: boolean;
  componentCount: number;
  considered: EdgeId[];
  rejected: EdgeId[];
  steps: Step[];
}

function kruskalCore(g: Graph, ix: Indexed): KruskalCore {
  const n = ix.ids.length;
  const nm = (i: number) => ix.labelOf.get(ix.ids[i]) ?? ix.ids[i];
  const en = (eid: EdgeId) => edgeName(g, ix, eid);
  const steps: Step[] = [];

  if (g.directed) {
    const reason = 'Kruskal 只能用于无向图：最小生成树要求边可以双向通行。';
    steps.push({
      kind: 'unavailable',
      codeLine: 1,
      title: '有向图不适用',
      why: reason,
      vertexMarks: {},
      edgeMarks: {},
      state: {},
    });
    return { available: false, reason, tree: [], weight: 0, forest: false, componentCount: 0, considered: [], rejected: [], steps };
  }

  const order = g.edges
    .map((e, i) => ({ e, i }))
    .sort((a, b) => (a.e.w !== b.e.w ? a.e.w - b.e.w : a.i - b.i))
    .map((x) => x.e);

  const uf = new UnionFind(n);
  const inTree = new Set<EdgeId>();
  const status = new Map<EdgeId, string>();
  const tree: EdgeId[] = [];
  const rejected: EdgeId[] = [];
  let weight = 0;

  const partition = () => {
    const groups = new Map<number, string[]>();
    for (let i = 0; i < n; i++) {
      const r = uf.find(i);
      const list = groups.get(r) ?? [];
      list.push(nm(i));
      groups.set(r, list);
    }
    return [...groups.values()].map((list) => `{${list.join(',')}}`).join(' | ');
  };

  const snapshot = (current?: EdgeId) => {
    const edgeMarks: Record<EdgeId, MarkRole[]> = {};
    for (const e of g.edges) {
      const roles: MarkRole[] = [];
      if (inTree.has(e.id)) roles.push('tree');
      if (current === e.id) roles.push('current');
      if (status.get(e.id) === '丢弃') roles.push('conflict');
      edgeMarks[e.id] = roles;
    }
    const vertexMarks: Record<VertexId, MarkRole[]> = {};
    for (let i = 0; i < n; i++) vertexMarks[ix.ids[i]] = [];
    const rows = order.map((e) => ({
      key: e.id,
      cells: [
        { value: en(e.id) },
        { value: fmt(e.w) },
        { value: status.get(e.id) ?? '待考察', changed: current === e.id },
      ],
    }));
    const state: StepState = {
      vars: [
        { name: '树权值', value: fmt(weight) },
        { name: '已选边数', value: String(tree.length) },
        { name: '连通分支', value: partition() || '∅' },
      ],
      table: { headers: ['候选边（按权值升序）', '权值', '状态'], rows },
      note: current ? `当前考察 ${en(current)}` : undefined,
    };
    return { vertexMarks, edgeMarks, vertexLabels: {}, edgeLabels: {}, state };
  };

  steps.push({
    kind: 'init',
    codeLine: 1,
    title: `候选边排序（共 ${order.length} 条）`,
    why: '按权值升序排列，权值相同按图中的顺序。Kruskal 的依据是割性质：某条割上最轻的边一定属于某棵最小生成树。',
    ...snapshot(),
  });
  steps.push({
    kind: 'init-uf',
    codeLine: 2,
    title: '并查集初始化',
    why: '每个顶点自成一个连通分支；用并查集判断「加入这条边会不会成圈」。',
    ...snapshot(),
  });

  for (const e of order) {
    const a = ix.idx.get(e.u);
    const b = ix.idx.get(e.v);
    if (a === undefined || b === undefined) continue;
    if (a === b) {
      status.set(e.id, '丢弃');
      rejected.push(e.id);
      steps.push({
        kind: 'reject',
        codeLine: 5,
        title: `丢弃自环 ${en(e.id)}`,
        why: '自环不连接两个不同顶点，加入不会让生成树变大，只会造成圈。',
        ...snapshot(e.id),
      });
      continue;
    }
    if (uf.find(a) !== uf.find(b)) {
      uf.union(a, b);
      inTree.add(e.id);
      tree.push(e.id);
      weight += e.w;
      status.set(e.id, '选入');
      steps.push({
        kind: 'accept',
        codeLine: 4,
        title: `选入 ${en(e.id)}（权值 ${fmt(e.w)}）`,
        why: `${nm(a)} 与 ${nm(b)} 属于不同连通分支，加入 ${en(e.id)} 不会成圈，而且它是这条割上最轻的候选边，割性质保证它可以出现在最小生成树里。`,
        ...snapshot(e.id),
      });
    } else {
      status.set(e.id, '丢弃');
      rejected.push(e.id);
      steps.push({
        kind: 'reject',
        codeLine: 5,
        title: `丢弃 ${en(e.id)}`,
        why: `${nm(a)} 与 ${nm(b)} 已经在同一连通分支里，再加这条边会形成圈；生成树不能有圈。`,
        ...snapshot(e.id),
      });
    }
  }

  const comps = components(g);
  const forest = tree.length !== Math.max(0, n - 1);
  steps.push({
    kind: 'done',
    codeLine: 6,
    title: forest ? '运行结束：最小生成森林' : '运行结束：最小生成树',
    why: forest
      ? `图有 ${comps.length} 个连通分支，生成树无法覆盖全部顶点，得到的是最小生成森林，权值 ${fmt(weight)}。`
      : `共选入 ${tree.length} 条边，权值合计 ${fmt(weight)}。`,
    ...snapshot(),
  });

  return {
    available: true,
    tree,
    weight,
    forest,
    componentCount: comps.length,
    considered: order.map((e) => e.id),
    rejected,
    steps,
  };
}

export function runKruskal(g: Graph): AlgorithmRun<MstResult> {
  const ix = indexGraph(g);
  const core = kruskalCore(g, ix);
  const result: MstResult = {
    available: core.available,
    reason: core.reason,
    tree: core.tree,
    weight: core.weight,
    forest: core.forest,
    componentCount: core.componentCount,
    considered: core.considered,
    rejected: core.rejected,
  };
  return { steps: core.steps, result, pseudocode: KRUSKAL_PSEUDOCODE, preconditions: KRUSKAL_PRECONDITIONS };
}

export function runPrim(g: Graph, start: VertexId): AlgorithmRun<MstResult> {
  const ix = indexGraph(g);
  const n = ix.ids.length;
  const nm = (i: number) => ix.labelOf.get(ix.ids[i]) ?? ix.ids[i];
  const en = (eid: EdgeId) => edgeName(g, ix, eid);
  const steps: Step[] = [];

  if (g.directed) {
    const reason = 'Prim 只能用于无向图：最小生成树要求边可以双向通行。';
    steps.push({
      kind: 'unavailable',
      codeLine: 1,
      title: '有向图不适用',
      why: reason,
      vertexMarks: {},
      edgeMarks: {},
      state: {},
    });
    return {
      steps,
      result: { available: false, reason, tree: [], weight: 0, forest: false, componentCount: 0, considered: [], rejected: [] },
      pseudocode: PRIM_PSEUDOCODE,
      preconditions: PRIM_PRECONDITIONS,
    };
  }

  const s = ix.idx.get(start);
  if (s === undefined) {
    const reason = `起点 ${start} 不在图中，无法运行 Prim。`;
    steps.push({
      kind: 'error',
      codeLine: 1,
      title: '起点不存在',
      why: reason,
      vertexMarks: {},
      edgeMarks: {},
      state: {},
    });
    return {
      steps,
      result: { available: false, reason, tree: [], weight: 0, forest: false, componentCount: 0, considered: [], rejected: [] },
      pseudocode: PRIM_PSEUDOCODE,
      preconditions: PRIM_PRECONDITIONS,
    };
  }

  const inTree = new Array<boolean>(n).fill(false);
  const tree: EdgeId[] = [];
  const rejected: EdgeId[] = [];
  const considered: EdgeId[] = [];
  const viaEdge = new Array<EdgeId | null>(n).fill(null);
  let weight = 0;
  const heap = new MinHeap<EdgeId>();

  const snapshot = (current?: EdgeId, popped?: EdgeId) => {
    const edgeMarks: Record<EdgeId, MarkRole[]> = {};
    for (const e of g.edges) {
      const roles: MarkRole[] = [];
      if (tree.includes(e.id)) roles.push('tree');
      if (current === e.id || popped === e.id) roles.push('current');
      edgeMarks[e.id] = roles;
    }
    const vertexMarks: Record<VertexId, MarkRole[]> = {};
    for (let i = 0; i < n; i++) vertexMarks[ix.ids[i]] = inTree[i] ? ['finished'] : [];
    const rows = ix.ids.map((id, i) => ({
      key: id,
      cells: [
        { value: nm(i) },
        { value: inTree[i] ? '在树中' : '未加入' },
        { value: viaEdge[i] ? en(viaEdge[i]!) : '—' },
      ],
    }));
    const queue = heap.snapshot().map((x) => `${en(x.value)}(${fmt(x.key)})`);
    const state: StepState = {
      vars: [
        { name: '树权值', value: fmt(weight) },
        { name: '已选边数', value: String(tree.length) },
      ],
      table: { headers: ['顶点', '状态', '加入树所用边'], rows },
      queue,
      note: current ? `当前边 ${en(current)}` : undefined,
    };
    return { vertexMarks, edgeMarks, vertexLabels: {}, edgeLabels: {}, state };
  };

  const pushEdge = (u: number) => {
    for (const { to: v, edge, w } of arcListOf(g, ix, u)) {
      if (inTree[v]) continue;
      heap.push(edge, w);
    }
  };

  inTree[s] = true;
  pushEdge(s);

  steps.push({
    kind: 'init',
    codeLine: 1,
    title: `把 ${nm(s)} 加入树`,
    why: `树从单个顶点 ${nm(s)} 开始，把它的所有边放进优先队列：它们都是「一端在树内、一端在树外」的候选边。`,
    ...snapshot(),
  });

  while (heap.size > 0) {
    const top = heap.pop()!;
    const eid = top.value;
    const e = g.edges.find((x) => x.id === eid);
    if (!e) continue;
    considered.push(eid);
    const a = ix.idx.get(e.u)!;
    const b = ix.idx.get(e.v)!;
    if (inTree[a] && inTree[b]) {
      rejected.push(eid);
      steps.push({
        kind: 'reject',
        codeLine: 4,
        title: `丢弃 ${en(eid)}`,
        why: `${nm(a)} 与 ${nm(b)} 都已在树中，加入 ${en(eid)} 只会形成圈。`,
        ...snapshot(undefined, eid),
      });
      continue;
    }
    const fresh = inTree[a] ? b : a;
    inTree[fresh] = true;
    tree.push(eid);
    viaEdge[fresh] = eid;
    weight += e.w;
    pushEdge(fresh);
    steps.push({
      kind: 'accept',
      codeLine: 5,
      title: `选入 ${en(eid)}（权值 ${fmt(e.w)}）`,
      why:
        `它是队列里最轻的「一端在树内、一端在树外」的边，把新顶点 ${nm(fresh)} 接入树。` +
        `割性质保证：树内与树外之间的最轻边可以出现在最小生成树里。`,
      ...snapshot(eid),
    });
  }

  const comps = components(g);
  const forest = tree.length !== Math.max(0, n - 1);
  const result: MstResult = {
    available: true,
    tree,
    weight,
    forest,
    componentCount: comps.length,
    considered,
    rejected,
  };
  steps.push({
    kind: 'done',
    codeLine: 6,
    title: forest ? '运行结束：只覆盖了起点所在的分支' : '运行结束：最小生成树',
    why: forest
      ? `图有 ${comps.length} 个连通分支，Prim 只能覆盖 ${nm(s)} 所在的分支，权值 ${fmt(weight)}。`
      : `共选入 ${tree.length} 条边，权值合计 ${fmt(weight)}。`,
    ...snapshot(),
  });

  return { steps, result, pseudocode: PRIM_PSEUDOCODE, preconditions: PRIM_PRECONDITIONS };
}

function arcListOf(g: Graph, ix: Indexed, u: number): Arc[] {
  const adj = adjacency(g);
  const out: Arc[] = [];
  for (const a of adj.get(ix.ids[u]) ?? []) {
    const j = ix.idx.get(a.to);
    if (j === undefined) continue;
    out.push({ to: j, edge: a.edge, w: a.w });
  }
  return out;
}

// ---------------------------------------------------------------------------
// 中国邮递员
// ---------------------------------------------------------------------------

interface Inst {
  edge: EdgeId;
  a: number;
  b: number;
  used: boolean;
}

function hierholzer(n: number, insts: Inst[], start: number): { edges: EdgeId[]; vertices: number[] } {
  const adj: number[][] = Array.from({ length: n }, () => []);
  insts.forEach((ins, i) => {
    adj[ins.a].push(i);
    if (ins.b !== ins.a) adj[ins.b].push(i);
  });
  const ptr = new Array<number>(n).fill(0);
  const vstack = [start];
  const estack: number[] = [];
  const out: number[] = [];
  while (vstack.length) {
    const v = vstack[vstack.length - 1];
    let found = -1;
    while (ptr[v] < adj[v].length) {
      const i = adj[v][ptr[v]];
      if (!insts[i].used) {
        found = i;
        break;
      }
      ptr[v]++;
    }
    if (found >= 0) {
      insts[found].used = true;
      ptr[v]++;
      const ins = insts[found];
      const other = ins.a === v ? ins.b : ins.a;
      estack.push(found);
      vstack.push(other);
    } else {
      vstack.pop();
      if (estack.length) out.push(estack.pop()!);
    }
  }
  const order = out.reverse();
  const edges = order.map((i) => insts[i].edge);
  const vertices: number[] = [start];
  for (const i of order) {
    const ins = insts[i];
    const prev = vertices[vertices.length - 1];
    vertices.push(ins.a === prev ? ins.b : ins.a);
  }
  return { edges, vertices };
}

function minWeightPerfectMatching(cost: number[][]): { cost: number; pairs: [number, number][] } | null {
  const k = cost.length;
  const full = (1 << k) - 1;
  const dp = new Array<number>(1 << k).fill(Infinity);
  const pi = new Array<number>(1 << k).fill(-1);
  const pj = new Array<number>(1 << k).fill(-1);
  dp[0] = 0;
  for (let mask = 0; mask <= full; mask++) {
    if (dp[mask] === Infinity) continue;
    let i = 0;
    while (i < k && mask & (1 << i)) i++;
    if (i === k) continue;
    for (let j = i + 1; j < k; j++) {
      if (mask & (1 << j)) continue;
      const c = cost[i][j];
      if (!Number.isFinite(c)) continue;
      const nm = mask | (1 << i) | (1 << j);
      const cand = dp[mask] + c;
      if (cand < dp[nm] - EPS) {
        dp[nm] = cand;
        pi[nm] = i;
        pj[nm] = j;
      }
    }
  }
  if (!Number.isFinite(dp[full])) return null;
  const pairs: [number, number][] = [];
  let cur = full;
  let guard = 0;
  while (cur > 0 && guard++ <= k + 1) {
    const i = pi[cur];
    const j = pj[cur];
    if (i < 0 || j < 0) break;
    pairs.push([i, j]);
    cur = cur & ~(1 << i) & ~(1 << j);
  }
  return { cost: dp[full], pairs };
}

export function runChinesePostman(g: Graph): AlgorithmRun<ChinesePostmanResult> {
  const ix = indexGraph(g);
  const n = ix.ids.length;
  const nm = (i: number) => ix.labelOf.get(ix.ids[i]) ?? ix.ids[i];
  const en = (eid: EdgeId) => edgeName(g, ix, eid);
  const steps: Step[] = [];

  const fail = (reason: string, title: string): AlgorithmRun<ChinesePostmanResult> => {
    steps.push({
      kind: 'unavailable',
      codeLine: 1,
      title,
      why: reason,
      vertexMarks: {},
      edgeMarks: {},
      state: { note: reason },
    });
    return {
      steps,
      result: {
        available: false,
        reason,
        totalWeight: 0,
        duplicated: [],
        circuit: [],
        circuitVertices: [],
        oddVertices: [],
        pairing: [],
        baseWeight: 0,
        matchingCost: 0,
      },
      pseudocode: CHINESE_POSTMAN_PSEUDOCODE,
      preconditions: CHINESE_POSTMAN_PRECONDITIONS,
    };
  };

  if (g.directed) {
    return fail('中国邮递员问题（无向版本）要求无向图：有向图需要改用有向版本（要求每个顶点入度 = 出度）。', '有向图不适用');
  }

  const comps = components(g);
  if (comps.length > 1) {
    const reason =
      `图不连通：共有 ${comps.length} 个连通分支（${comps.map((c) => `{${c.map((id) => ix.labelOf.get(id) ?? id).join(',')}}`).join('、')}）。` +
      `邮递员必须走遍每条边，不连通就根本走不到另一个分支里的边。`;
    return fail(reason, '违反前提：图不连通');
  }

  const deg = new Array<number>(n).fill(0);
  let baseWeight = 0;
  for (const e of g.edges) {
    const a = ix.idx.get(e.u);
    const b = ix.idx.get(e.v);
    if (a === undefined || b === undefined) continue;
    deg[a]++;
    deg[b]++;
    baseWeight += e.w;
  }
  if (g.edges.some((e) => e.w < 0)) {
    return fail('存在负权边：无向图中一条负权边走一个来回就是负圈，最短路无定义，配对代价也不可比。', '违反前提：存在负权边');
  }

  const odd: number[] = [];
  for (let i = 0; i < n; i++) if (deg[i] % 2 === 1) odd.push(i);

  const snapshot = (
    opts: { duplicated?: EdgeId[]; pathEdges?: EdgeId[]; conflict?: EdgeId[]; note?: string; table?: StepState['table'] } = {},
  ) => {
    const edgeMarks: Record<EdgeId, MarkRole[]> = {};
    for (const e of g.edges) edgeMarks[e.id] = [];
    for (const eid of opts.duplicated ?? []) edgeMarks[eid] = [...(edgeMarks[eid] ?? []), 'path'];
    for (const eid of opts.conflict ?? []) edgeMarks[eid] = [...(edgeMarks[eid] ?? []), 'conflict'];
    const vertexMarks: Record<VertexId, MarkRole[]> = {};
    for (let i = 0; i < n; i++) vertexMarks[ix.ids[i]] = odd.includes(i) ? ['odd'] : ['even'];
    const state: StepState = {
      vars: [
        { name: '所有边权之和 W', value: fmt(baseWeight) },
        { name: '奇度顶点', value: odd.map(nm).join('、') || '无' },
      ],
      table: opts.table,
      note: opts.note,
    };
    return { vertexMarks, edgeMarks, vertexLabels: {}, edgeLabels: {}, state };
  };

  steps.push({
    kind: 'init',
    codeLine: 1,
    title: '检查连通性并统计边权',
    why: `图连通，可以走遍所有边；所有边权之和 W = ${fmt(baseWeight)}。若每个顶点度数都是偶数，原图本身就有欧拉回路。`,
    ...snapshot(),
  });

  const arcs = arcList(g, ix);
  const core = floydCore(n, arcs);
  if (core.hasNegativeCycle) {
    return fail('图中存在负圈，最短路无定义，无法计算配对代价。', '违反前提：存在负圈');
  }

  const insts: Inst[] = g.edges.map((e) => ({
    edge: e.id,
    a: ix.idx.get(e.u)!,
    b: ix.idx.get(e.v)!,
    used: false,
  }));
  const duplicated: EdgeId[] = [];
  let matchingCost = 0;
  const pairing: [VertexId, VertexId][] = [];

  if (odd.length === 0) {
    steps.push({
      kind: 'euler-ready',
      codeLine: 3,
      title: '没有奇度顶点：原图已有欧拉回路',
      why: '所有顶点度数都是偶数，Hierholzer 算法可以直接给出走遍每条边恰好一次的回路，总权就是 W。',
      ...snapshot(),
    });
  } else {
    if (odd.length > 14) {
      return fail(
        `奇度顶点有 ${odd.length} 个 > 14：最小权完美匹配用子集 DP，复杂度 O(2^|O|·|O|²)，规模超限。`,
        '违反前提：奇度顶点过多',
      );
    }

    const cost: number[][] = odd.map((a) => odd.map((b) => core.dist[a][b]));
    const oddTable = {
      headers: ['奇度顶点', ...odd.map(nm)],
      rows: odd.map((a, i) => ({
        key: ix.ids[a],
        cells: [{ value: nm(a) }, ...odd.map((b, j) => ({ value: fmt(cost[i][j]) }))],
      })),
    };

    steps.push({
      kind: 'dist',
      codeLine: 4,
      title: `奇度顶点共 ${odd.length} 个，求它们之间的最短距离`,
      why:
        `欧拉回路要求每个顶点度数都是偶数，所以必须让每个奇度顶点多走奇数条边。` +
        `最省的办法是把奇度顶点两两配对，并在每对之间重复走一条最短路。`,
      ...snapshot({ table: oddTable }),
    });

    const match = minWeightPerfectMatching(cost);
    if (!match) {
      return fail('奇度顶点之间不存在完美匹配（最短路不可达），无法构造欧拉回路。', '无法配对');
    }
    matchingCost = match.cost;

    // 子集 DP 的阶段展示（按已配对的对数）
    const k = odd.length;
    const dpPhases = Math.ceil(k / 2);
    for (let p = 1; p <= dpPhases; p++) {
      const popcount = p * 2;
      const rows: { key: string; cells: { value: string; changed?: boolean }[] }[] = [];
      for (let mask = 0; mask < 1 << k && rows.length < 30; mask++) {
        let bits = 0;
        for (let i = 0; i < k; i++) if (mask & (1 << i)) bits++;
        if (bits !== popcount) continue;
        const names: string[] = [];
        for (let i = 0; i < k; i++) if (mask & (1 << i)) names.push(nm(odd[i]));
        rows.push({
          key: `m${mask}`,
          cells: [{ value: `{${names.join(',')}}` }, { value: fmt(match.cost) }],
        });
      }
      steps.push({
        kind: 'dp-phase',
        codeLine: 5,
        title: `子集 DP：已配对 ${p} 对`,
        why: `状态用「还有哪些奇度顶点没配对」表示；每次取编号最小的未配对顶点，枚举它的搭档，取总代价最小者。规模 2^${k} = ${1 << k} 个状态。`,
        ...snapshot({
          table: { headers: ['状态（未配对的奇度顶点）', '当前最优总代价'], rows },
          note: `共有 ${1 << k} 个状态；上表只列出本阶段的前 ${rows.length} 个`,
        }),
      });
    }

    for (const [i, j] of match.pairs) {
      const a = odd[i];
      const b = odd[j];
      pairing.push([ix.ids[a], ix.ids[b]]);
      // 还原 a → b 的最短路，把路上的边各复制一份
      const pathVerts: number[] = [a];
      let cur = a;
      let guard = 0;
      while (cur !== b && guard++ <= n + 1) {
        const nx = core.next[cur][b];
        if (nx < 0) break;
        pathVerts.push(nx);
        cur = nx;
      }
      const added: EdgeId[] = [];
      for (let t = 0; t + 1 < pathVerts.length; t++) {
        const u = pathVerts[t];
        const v = pathVerts[t + 1];
        // 取 u、v 之间权值最小的边（等于 dist[u][v]）
        let best: Arc | null = null;
        for (const arc of arcs[u]) {
          if (arc.to !== v) continue;
          if (!best || arc.w < best.w) best = arc;
        }
        if (!best) continue;
        duplicated.push(best.edge);
        added.push(best.edge);
        insts.push({ edge: best.edge, a: u, b: v, used: false });
      }
      steps.push({
        kind: 'duplicate',
        codeLine: 6,
        title: `复制 ${nm(a)} 与 ${nm(b)} 之间最短路上的边`,
        why:
          `把 ${nm(a)} 与 ${nm(b)} 配成一对，代价 ${fmt(core.dist[a][b])}。` +
          `重复走这条最短路会让两端各多出 1 度，度数由奇变偶，其余顶点度数不变。`,
        ...snapshot({ duplicated: added }),
      });
    }
  }

  const startVertex = n > 0 ? 0 : 0;
  const circuit = n > 0 ? hierholzer(n, insts, startVertex) : { edges: [], vertices: [] };
  const totalWeight = baseWeight + matchingCost;

  steps.push({
    kind: 'circuit',
    codeLine: 7,
    title: 'Hierholzer 求欧拉回路',
    why:
      `现在每条边（含复制边）都恰好在一个偶度多重图里，从任一顶点出发沿未走过的边走，走不通就回退，` +
      `最后得到一条走遍每条边恰好一次的回路，共 ${circuit.edges.length} 条边。`,
    ...snapshot({ duplicated }),
  });

  const result: ChinesePostmanResult = {
    available: true,
    totalWeight,
    duplicated,
    circuit: circuit.edges,
    circuitVertices: circuit.vertices.map((i) => ix.ids[i]),
    oddVertices: odd.map((i) => ix.ids[i]),
    pairing,
    baseWeight,
    matchingCost,
  };

  steps.push({
    kind: 'done',
    codeLine: 8,
    title: '运行结束',
    why:
      `总权 = W + 配对代价 = ${fmt(baseWeight)} + ${fmt(matchingCost)} = ${fmt(totalWeight)}。` +
      `任何走遍所有边的回路都必须让每个奇度顶点多走奇数条边，因此配对代价是理论下界，这个回路已经最优。`,
    ...snapshot({ duplicated }),
  });

  return { steps, result, pseudocode: CHINESE_POSTMAN_PSEUDOCODE, preconditions: CHINESE_POSTMAN_PRECONDITIONS };
}

// ---------------------------------------------------------------------------
// TSP
// ---------------------------------------------------------------------------

function tspMetric(g: Graph, ix: Indexed): { dist: number[][]; ok: boolean; reason?: string } {
  if (g.directed) {
    return { dist: [], ok: false, reason: 'TSP 的周游要求可以原路返回，因此只支持无向图。' };
  }
  const comps = components(g);
  if (comps.length > 1) {
    return {
      dist: [],
      ok: false,
      reason: `图不连通：共有 ${comps.length} 个连通分支，不存在走遍所有顶点的周游。`,
    };
  }
  const arcs = arcList(g, ix);
  const core = floydCore(ix.ids.length, arcs);
  if (core.hasNegativeCycle) {
    return { dist: [], ok: false, reason: '图中存在负圈，最短路无定义，无法构造代价矩阵。' };
  }
  return { dist: core.dist, ok: true };
}

export function runTspExact(g: Graph, start: VertexId): AlgorithmRun<TspExactResult> {
  const ix = indexGraph(g);
  const n = ix.ids.length;
  const nm = (i: number) => ix.labelOf.get(ix.ids[i]) ?? ix.ids[i];
  const steps: Step[] = [];

  const fail = (reason: string, title: string): AlgorithmRun<TspExactResult> => ({
    steps: [
      {
        kind: 'unavailable',
        codeLine: 1,
        title,
        why: reason,
        vertexMarks: {},
        edgeMarks: {},
        state: { note: reason },
      },
    ],
    result: { available: false, reason, tour: [], order: [], cost: 0 },
    pseudocode: TSP_EXACT_PSEUDOCODE,
    preconditions: TSP_EXACT_PRECONDITIONS,
  });

  if (n > 12) {
    return fail(
      `顶点数 n = ${n} > 12：Held-Karp 的状态数是 2^n·n = ${Math.pow(2, n) * n}，超出规模限制，算法不运行。`,
      '违反前提：规模超限',
    );
  }
  const s = ix.idx.get(start);
  if (s === undefined) return fail(`起点 ${start} 不在图中。`, '起点不存在');

  const metric = tspMetric(g, ix);
  if (!metric.ok) return fail(metric.reason!, '无法构造代价矩阵');
  const D = metric.dist;

  const snapshot = (opts: { table?: StepState['table']; note?: string; pathEdges?: EdgeId[]; current?: number } = {}) => {
    const vertexMarks: Record<VertexId, MarkRole[]> = {};
    for (let i = 0; i < n; i++) vertexMarks[ix.ids[i]] = i === s ? ['source'] : [];
    if (opts.current !== undefined) vertexMarks[ix.ids[opts.current]] = [...vertexMarks[ix.ids[opts.current]], 'current'];
    const edgeMarks: Record<EdgeId, MarkRole[]> = {};
    for (const e of g.edges) edgeMarks[e.id] = [];
    for (const eid of opts.pathEdges ?? []) edgeMarks[eid] = [...(edgeMarks[eid] ?? []), 'path'];
    const state: StepState = {
      vars: [{ name: '状态数', value: `${1 << n} × ${n} = ${(1 << n) * n}` }],
      table: opts.table,
      note: opts.note,
    };
    return { vertexMarks, edgeMarks, vertexLabels: {}, edgeLabels: {}, state };
  };

  const costTable = {
    headers: ['顶点', ...ix.ids.map((_, j) => nm(j))],
    rows: ix.ids.map((id, i) => ({
      key: id,
      cells: [{ value: nm(i) }, ...ix.ids.map((_, j) => ({ value: fmt(D[i][j]) }))],
    })),
  };

  steps.push({
    kind: 'init',
    codeLine: 1,
    title: '构造代价矩阵（度量闭包）',
    why: '顶点间代价取全源最短路距离：图不是完全图时也能定义周游，而且最短路距离自动满足三角不等式。',
    ...snapshot({ table: costTable }),
  });

  const full = (1 << n) - 1;
  const dp = new Float64Array((1 << n) * n).fill(Infinity);
  const prev = new Int32Array((1 << n) * n).fill(-1);
  dp[(1 << s) * n + s] = 0;

  steps.push({
    kind: 'dp-init',
    codeLine: 2,
    title: '初始化 dp',
    why: `dp[mask][i] 表示「从 ${nm(s)} 出发，恰好访问 mask 中的顶点并停在 i」的最小代价；初始只有 dp[{${nm(s)}}][${nm(s)}] = 0。`,
    ...snapshot({
      table: {
        headers: ['状态', '终点', 'dp'],
        rows: [{ key: 'init', cells: [{ value: `{${nm(s)}}` }, { value: nm(s) }, { value: '0' }] }],
      },
    }),
  });

  for (let mask = 1; mask <= full; mask++) {
    if (!(mask & (1 << s))) continue;
    for (let last = 0; last < n; last++) {
      if (!(mask & (1 << last))) continue;
      const cur = dp[mask * n + last];
      if (cur === Infinity) continue;
      for (let nx = 0; nx < n; nx++) {
        if (mask & (1 << nx)) continue;
        if (D[last][nx] === Infinity) continue;
        const nmask = mask | (1 << nx);
        const cand = cur + D[last][nx];
        if (cand < dp[nmask * n + nx] - EPS) {
          dp[nmask * n + nx] = cand;
          prev[nmask * n + nx] = last;
        }
      }
    }
  }

  let best = Infinity;
  let bestLast = -1;
  for (let last = 0; last < n; last++) {
    if (!(full & (1 << last))) continue;
    const v = dp[full * n + last] + D[last][s];
    if (v < best - EPS) {
      best = v;
      bestLast = last;
    }
  }

  for (let p = 2; p <= n; p++) {
    const rows: { key: string; cells: { value: string; changed?: boolean }[] }[] = [];
    for (let mask = 1; mask <= full && rows.length < 30; mask++) {
      let bits = 0;
      for (let i = 0; i < n; i++) if (mask & (1 << i)) bits++;
      if (bits !== p || !(mask & (1 << s))) continue;
      for (let last = 0; last < n; last++) {
        if (!(mask & (1 << last))) continue;
        if (dp[mask * n + last] === Infinity) continue;
        const names: string[] = [];
        for (let i = 0; i < n; i++) if (mask & (1 << i)) names.push(nm(i));
        rows.push({
          key: `${mask}-${last}`,
          cells: [
            { value: `{${names.join(',')}}` },
            { value: nm(last) },
            { value: fmt(dp[mask * n + last]) },
            { value: prev[mask * n + last] >= 0 ? nm(prev[mask * n + last]) : '—' },
          ],
        });
        if (rows.length >= 30) break;
      }
    }
    steps.push({
      kind: 'dp-phase',
      codeLine: 3,
      title: `状态规模：已访问 ${p} 个顶点`,
      why: `把「访问 p 个顶点」的状态扩展到「访问 p+1 个顶点」：枚举状态里的终点 i 与状态外的 j，用 dp[mask][i] + D[i][j] 更新。`,
      ...snapshot({
        table: { headers: ['状态（已访问顶点）', '终点', 'dp', '前驱'], rows },
        note: rows.length >= 30 ? '只列出前 30 行' : undefined,
      }),
    });
  }

  if (bestLast < 0 || best === Infinity) {
    return fail('不存在走遍所有顶点并回到起点的周游。', '无可行周游');
  }

  const orderIdx: number[] = [];
  let mask = full;
  let cur = bestLast;
  let guard = 0;
  while (cur >= 0 && guard++ <= n + 1) {
    orderIdx.push(cur);
    const p = prev[mask * n + cur];
    mask &= ~(1 << cur);
    if (p < 0) break;
    cur = p;
  }
  // 回溯结束时 cur 已经是起点；只有当起点还没被压入时才补一次，避免重复。
  if (orderIdx[orderIdx.length - 1] !== s) orderIdx.push(s);
  orderIdx.reverse();
  const order = orderIdx.map((i) => ix.ids[i]);
  const tour = [...order, ix.ids[s]];

  const result: TspExactResult = { available: true, tour, order, cost: best };

  steps.push({
    kind: 'done',
    codeLine: 5,
    title: '运行结束：最优周游',
    why:
      `最优值 = min over i (dp[全体][i] + D[i][${nm(s)}]) = ${fmt(best)}；` +
      `沿前驱回溯得到周游 ${order.map((id) => ix.labelOf.get(id) ?? id).join(' → ')} → ${nm(s)}。这就是 Held-Karp 的精确最优解。`,
    ...snapshot({ note: `最优代价 ${fmt(best)}` }),
  });

  return { steps, result, pseudocode: TSP_EXACT_PSEUDOCODE, preconditions: TSP_EXACT_PRECONDITIONS };
}

export function runTspApprox(g: Graph, start: VertexId): AlgorithmRun<TspApproxResult> {
  const ix = indexGraph(g);
  const n = ix.ids.length;
  const nm = (i: number) => ix.labelOf.get(ix.ids[i]) ?? ix.ids[i];
  const steps: Step[] = [];

  const fail = (reason: string, title: string): AlgorithmRun<TspApproxResult> => ({
    steps: [
      {
        kind: 'unavailable',
        codeLine: 1,
        title,
        why: reason,
        vertexMarks: {},
        edgeMarks: {},
        state: { note: reason },
      },
    ],
    result: { available: false, reason, tour: [], order: [], cost: 0, mst: [], mstWeight: 0, bound: 0 },
    pseudocode: TSP_APPROX_PSEUDOCODE,
    preconditions: TSP_APPROX_PRECONDITIONS,
  });

  const s = ix.idx.get(start);
  if (s === undefined) return fail(`起点 ${start} 不在图中。`, '起点不存在');
  if (n > 40) return fail(`顶点数 n = ${n} > 40，超出规模限制。`, '违反前提：规模超限');

  const metric = tspMetric(g, ix);
  if (!metric.ok) return fail(metric.reason!, '无法构造代价矩阵');
  const D = metric.dist;

  const core = kruskalCore(g, ix);
  if (!core.available) return fail(core.reason!, '无法构造最小生成树');

  const offset = KRUSKAL_PSEUDOCODE.length;
  for (const st of core.steps) steps.push(st);

  // 在 MST 上做先序遍历
  const treeAdj: number[][] = Array.from({ length: n }, () => []);
  for (const eid of core.tree) {
    const e = g.edges.find((x) => x.id === eid);
    if (!e) continue;
    const a = ix.idx.get(e.u)!;
    const b = ix.idx.get(e.v)!;
    treeAdj[a].push(b);
    treeAdj[b].push(a);
  }
  const seen = new Array<boolean>(n).fill(false);
  const preorder: number[] = [];
  const walk = (u: number) => {
    seen[u] = true;
    preorder.push(u);
    for (const v of treeAdj[u]) if (!seen[v]) walk(v);
  };
  walk(s);

  const snapshot = (opts: { pathEdges?: EdgeId[]; note?: string; current?: number } = {}) => {
    const vertexMarks: Record<VertexId, MarkRole[]> = {};
    for (let i = 0; i < n; i++) vertexMarks[ix.ids[i]] = i === s ? ['source'] : [];
    if (opts.current !== undefined) vertexMarks[ix.ids[opts.current]] = [...vertexMarks[ix.ids[opts.current]], 'current'];
    const edgeMarks: Record<EdgeId, MarkRole[]> = {};
    for (const e of g.edges) edgeMarks[e.id] = core.tree.includes(e.id) ? ['tree'] : [];
    for (const eid of opts.pathEdges ?? []) edgeMarks[eid] = [...(edgeMarks[eid] ?? []), 'path'];
    const state: StepState = {
      vars: [
        { name: 'w(MST)', value: fmt(core.weight) },
        { name: '上界 2·w(MST)', value: fmt(2 * core.weight) },
      ],
      note: opts.note,
    };
    return { vertexMarks, edgeMarks, vertexLabels: {}, edgeLabels: {}, state };
  };

  steps.push({
    kind: 'preorder',
    codeLine: offset + 1,
    title: `在最小生成树上先序遍历：${preorder.map(nm).join(' → ')}`,
    why:
      '把树边各走两遍会得到一条走遍所有顶点的欧拉回路，代价 2·w(MST)。' +
      '先序遍历就是这条回路「跳过重复顶点」后的访问顺序。',
    ...snapshot({ current: s }),
  });

  let cost = 0;
  for (let i = 0; i + 1 < preorder.length; i++) cost += D[preorder[i]][preorder[i + 1]];
  if (preorder.length > 0) cost += D[preorder[preorder.length - 1]][s];

  const order = preorder.map((i) => ix.ids[i]);
  const tour = [...order, ix.ids[s]];

  steps.push({
    kind: 'shortcut',
    codeLine: offset + 2,
    title: '按先序顺序抄近路回到起点',
    why:
      `相邻顶点之间直接走最短路（而不是沿树绕路）。` +
      `三角不等式保证抄近路不会更贵，所以总代价 ≤ 2·w(MST) = ${fmt(2 * core.weight)}。`,
    ...snapshot({ note: `周游代价 ${fmt(cost)}` }),
  });

  const result: TspApproxResult = {
    available: true,
    tour,
    order,
    cost,
    mst: core.tree,
    mstWeight: core.weight,
    bound: 2 * core.weight,
  };

  steps.push({
    kind: 'done',
    codeLine: offset + 3,
    title: '运行结束：2-近似周游',
    why:
      `为什么保证在 2 倍以内：最优周游删掉任意一条边后是一棵生成树，所以 w(MST) ≤ OPT；` +
      `把树边走两遍得到代价 2·w(MST) ≤ 2·OPT 的欧拉回路；再按先序抄近路，三角不等式保证代价不增加。` +
      `本例 w(MST) = ${fmt(core.weight)}，得到周游代价 ${fmt(cost)}，上界 ${fmt(2 * core.weight)}。`,
    ...snapshot({ note: `周游 ${order.map((id) => ix.labelOf.get(id) ?? id).join(' → ')} → ${nm(s)}` }),
  });

  return { steps, result, pseudocode: TSP_APPROX_PSEUDOCODE, preconditions: TSP_APPROX_PRECONDITIONS };
}
