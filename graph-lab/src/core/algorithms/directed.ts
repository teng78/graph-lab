// 有向图算法（教材 7.1–7.4）：可达性、有向 BFS、强连通分量（Tarjan）、拓扑排序、弧反转、缩点 DAG。
// 所有步骤都由真实算法产生，可重放；出弧顺序按邻点标签升序，结果可复现。
import {
  compareLabel,
  inAdjacency,
  outAdjacency,
  vertexById,
  type AdjEntry,
  type EdgeId,
  type Graph,
  type VertexId,
} from '../graph';
import {
  cloneLabels,
  cloneMarks,
  type AlgorithmRun,
  type MarkRole,
  type Step,
  type StepState,
} from '../steps';

// ---------- 通用小工具 ----------

function makeNames(g: Graph): (id: VertexId) => string {
  const m = new Map<VertexId, string>();
  for (const v of g.vertices) m.set(v.id, v.label);
  return (id: VertexId) => m.get(id) ?? id;
}

function arcName(g: Graph, eid: EdgeId, name: (id: VertexId) => string): string {
  const e = g.edges.find((x) => x.id === eid);
  return e ? `${name(e.u)}→${name(e.v)}` : eid;
}

/** 步骤记录器：统一负责标记的增删与快照，保证每一步可重放。 */
class Recorder {
  steps: Step[] = [];
  vMarks: Record<VertexId, MarkRole[]> = {};
  eMarks: Record<EdgeId, MarkRole[]> = {};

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

  push(
    step: Omit<Step, 'vertexMarks' | 'edgeMarks'> & {
      vertexLabels?: Record<VertexId, string>;
      edgeLabels?: Record<EdgeId, string>;
      state?: StepState;
    },
  ): void {
    this.steps.push({
      ...step,
      vertexMarks: cloneMarks(this.vMarks),
      edgeMarks: cloneMarks(this.eMarks),
      vertexLabels: cloneLabels(step.vertexLabels),
      edgeLabels: cloneLabels(step.edgeLabels),
      state: step.state,
    });
  }
}

// ---------- 7.1 可达性 ----------

export interface ReachabilityOptions {
  /** 'dfs' 用栈（默认），'bfs' 用队列 */
  mode?: 'dfs' | 'bfs';
}

export interface ReachabilityResult {
  reachable: VertexId[];
  unreachable: VertexId[];
  /** 搜索访问顺序 */
  order: VertexId[];
  parent: Record<VertexId, VertexId | null>;
  tree: EdgeId[];
}

export const REACHABILITY_PSEUDOCODE = [
  'Reach(s):',
  '  visited[s] ← true; S.push(s)        （mode = "bfs" 时把栈 S 换成队列 Q）',
  '  while S 非空:',
  '    u ← S.pop()                        （队列则取队首）',
  '    for u 的每条出弧 (u,v)（按 v 的标签升序）:',
  '      if v 未访问: visited[v] ← true; parent[v] ← u; S.push(v)',
  '输出 visited 中的全部顶点，即 s 的可达集',
];

export const REACHABILITY_PRECONDITIONS = [
  '有向图；沿出弧搜索，弧的方向决定能否到达',
  '若传入无向图，每条边按 u→v 的弧处理（建议先转成有向图）',
  '出弧顺序按邻点标签升序；DFS 用栈时逆序入栈，保证先弹出标签最小者',
  '结果只依赖图结构，无随机性',
];

export function runReachability(
  g: Graph,
  start: VertexId,
  options: ReachabilityOptions = {},
): AlgorithmRun<ReachabilityResult> {
  const name = makeNames(g);
  const mode = options.mode ?? 'dfs';
  const adj = outAdjacency(g);
  const rec = new Recorder();

  const visited = new Set<VertexId>();
  const parent: Record<VertexId, VertexId | null> = {};
  const parentEdge: Record<VertexId, EdgeId | null> = {};
  const order: VertexId[] = [];
  const tree: EdgeId[] = [];
  const frontier: VertexId[] = [];

  const labels = (): Record<VertexId, string> => {
    const out: Record<VertexId, string> = {};
    for (const v of g.vertices) if (visited.has(v.id)) out[v.id] = parent[v.id] ? `←${name(parent[v.id]!)}` : '起点';
    return out;
  };

  const snapshot = (note?: string): StepState => ({
    vars: [
      { name: '搜索方式', value: mode === 'dfs' ? '栈（DFS）' : '队列（BFS）' },
      { name: '已访问', value: String(visited.size) },
    ],
    table: {
      headers: ['顶点', '状态', 'parent'],
      rows: g.vertices.map((v) => ({
        key: v.id,
        cells: [
          { value: v.label },
          {
            value: !visited.has(v.id) ? '未访问' : frontier.includes(v.id) ? (mode === 'dfs' ? '在栈中' : '在队列中') : '已访问',
          },
          { value: parent[v.id] ? name(parent[v.id]!) : visited.has(v.id) ? '—' : '—' },
        ],
      })),
    },
    stack: mode === 'dfs' ? frontier.map(name) : undefined,
    queue: mode === 'bfs' ? frontier.map(name) : undefined,
    note,
  });

  if (!g.vertices.some((v) => v.id === start)) {
    rec.push({
      kind: 'no-start',
      codeLine: 1,
      title: '起点不存在',
      why: `图中没有顶点 ${start}，无法搜索。`,
      state: snapshot(),
    });
    return {
      steps: rec.steps,
      result: { reachable: [], unreachable: g.vertices.map((v) => v.id), order: [], parent: {}, tree: [] },
      pseudocode: REACHABILITY_PSEUDOCODE,
      preconditions: REACHABILITY_PRECONDITIONS,
    };
  }

  rec.push({
    kind: 'init',
    codeLine: 1,
    title: '初始化',
    why: '所有顶点未访问，搜索容器置空。',
    state: snapshot(),
  });

  visited.add(start);
  parent[start] = null;
  parentEdge[start] = null;
  order.push(start);
  frontier.push(start);
  rec.addV(start, 'current');
  rec.addV(start, 'discovered');
  rec.push({
    kind: 'push',
    codeLine: 2,
    title: `放入起点 ${name(start)}`,
    why: `${name(start)} 自身总是可达的，先把它标记为已访问并放进${mode === 'dfs' ? '栈' : '队列'}。`,
    vertexLabels: labels(),
    state: snapshot(),
  });

  while (frontier.length) {
    const u = mode === 'dfs' ? frontier.pop()! : frontier.shift()!;
    rec.addV(u, 'current');
    rec.push({
      kind: 'pop',
      codeLine: 4,
      title: `${mode === 'dfs' ? '弹栈' : '出队'} ${name(u)}`,
      why:
        mode === 'dfs'
          ? `栈顶 ${name(u)} 取出，接下来检查它的全部出弧。`
          : `队首 ${name(u)} 取出，接下来检查它的全部出弧。`,
      vertexLabels: labels(),
      state: snapshot(),
    });

    const list: AdjEntry[] = adj.get(u) ?? [];
    const iter = mode === 'dfs' ? [...list].reverse() : list;
    for (const entry of iter) {
      const v = entry.to;
      const eid = entry.edge;
      if (!visited.has(v)) {
        visited.add(v);
        parent[v] = u;
        parentEdge[v] = eid;
        order.push(v);
        tree.push(eid);
        frontier.push(v);
        rec.addE(eid, 'tree');
        rec.addV(v, 'discovered');
        rec.addV(v, mode === 'dfs' ? 'stack' : 'queue');
        rec.push({
          kind: 'discover',
          codeLine: 6,
          title: `沿弧 ${arcName(g, eid, name)} 发现 ${name(v)}`,
          why: `${name(v)} 尚未访问，而弧 ${name(u)}→${name(v)} 的方向正是从 ${name(u)} 指向它，所以 ${name(v)} 从 ${name(start)} 可达。`,
          vertexLabels: labels(),
          state: snapshot(),
        });
        rec.delE(eid, 'current');
      } else {
        rec.addE(eid, 'cross');
        rec.push({
          kind: 'skip',
          codeLine: 6,
          title: `弧 ${arcName(g, eid, name)} 指向已访问的 ${name(v)}`,
          why: `${name(v)} 已经在可达集里，重复访问不会带来新信息；注意弧方向相反时这条路是走不通的。`,
          vertexLabels: labels(),
          state: snapshot(),
        });
        rec.delE(eid, 'cross');
      }
    }
    rec.delV(u, 'current');
    rec.addV(u, 'finished');
  }

  const reachable = g.vertices.filter((v) => visited.has(v.id)).map((v) => v.id);
  const unreachable = g.vertices.filter((v) => !visited.has(v.id)).map((v) => v.id);

  rec.push({
    kind: 'done',
    codeLine: 7,
    title: '搜索结束',
    why:
      `从 ${name(start)} 出发共可达 ${reachable.length} 个顶点：` +
      `{${reachable.map(name).join(', ') || '无'}}；` +
      `不可达：{${unreachable.map(name).join(', ') || '无'}}。`,
    vertexLabels: labels(),
    state: snapshot(),
  });

  return {
    steps: rec.steps,
    result: { reachable, unreachable, order, parent, tree },
    pseudocode: REACHABILITY_PSEUDOCODE,
    preconditions: REACHABILITY_PRECONDITIONS,
  };
}

// ---------- 7.2 有向 BFS（按弧数计距离） ----------

export interface DirectedBfsResult {
  dist: Record<VertexId, number>;
  parent: Record<VertexId, VertexId | null>;
  parentEdge: Record<VertexId, EdgeId | null>;
  /** BFS 树（生成树）的弧 */
  tree: EdgeId[];
  order: VertexId[];
  layers: VertexId[][];
  unreachable: VertexId[];
}

export const DIRECTED_BFS_PSEUDOCODE = [
  'BFS(s):',
  '  visited[s] ← true; dist[s] ← 0; Q.enqueue(s)',
  '  while Q 非空:',
  '    u ← Q.dequeue()',
  '    for u 的每条出弧 (u,v)（按 v 的标签升序）:',
  '      if v 未访问:',
  '        visited[v] ← true; dist[v] ← dist[u] + 1; parent[v] ← u; Q.enqueue(v)',
  '输出 dist、parent 与 BFS 树',
];

export const DIRECTED_BFS_PRECONDITIONS = [
  '有向图；距离按弧数计（每条弧长度 1），忽略权值',
  '只沿出弧走：从 s 不可达的顶点没有 dist',
  '出弧顺序按邻点标签升序，结果可复现',
];

export function runDirectedBfs(g: Graph, start: VertexId): AlgorithmRun<DirectedBfsResult> {
  const name = makeNames(g);
  const adj = outAdjacency(g);
  const rec = new Recorder();

  const visited = new Set<VertexId>();
  const dist: Record<VertexId, number> = {};
  const parent: Record<VertexId, VertexId | null> = {};
  const parentEdge: Record<VertexId, EdgeId | null> = {};
  const order: VertexId[] = [];
  const tree: EdgeId[] = [];
  const queue: VertexId[] = [];

  const labels = (): Record<VertexId, string> => {
    const out: Record<VertexId, string> = {};
    for (const v of g.vertices) if (dist[v.id] !== undefined) out[v.id] = `dist=${dist[v.id]}`;
    return out;
  };

  const snapshot = (note?: string): StepState => ({
    table: {
      headers: ['顶点', 'dist', 'parent', '状态'],
      rows: g.vertices.map((v) => ({
        key: v.id,
        cells: [
          { value: v.label },
          { value: dist[v.id] === undefined ? '—' : String(dist[v.id]) },
          { value: parent[v.id] ? name(parent[v.id]!) : '—' },
          { value: !visited.has(v.id) ? '未访问' : queue.includes(v.id) ? '在队列中' : '已出队' },
        ],
      })),
    },
    queue: queue.map(name),
    note,
  });

  if (!g.vertices.some((v) => v.id === start)) {
    rec.push({
      kind: 'no-start',
      codeLine: 1,
      title: '起点不存在',
      why: `图中没有顶点 ${start}，无法计算距离。`,
      state: snapshot(),
    });
    return {
      steps: rec.steps,
      result: { dist: {}, parent: {}, parentEdge: {}, tree: [], order: [], layers: [], unreachable: g.vertices.map((v) => v.id) },
      pseudocode: DIRECTED_BFS_PSEUDOCODE,
      preconditions: DIRECTED_BFS_PRECONDITIONS,
    };
  }

  rec.push({
    kind: 'init',
    codeLine: 1,
    title: '初始化',
    why: '所有顶点未访问，队列 Q 置空。',
    state: snapshot(),
  });

  visited.add(start);
  dist[start] = 0;
  parent[start] = null;
  parentEdge[start] = null;
  queue.push(start);
  order.push(start);
  rec.addV(start, 'current');
  rec.addV(start, 'discovered');
  rec.push({
    kind: 'enqueue',
    codeLine: 2,
    title: `入队 ${name(start)}`,
    why: `${name(start)} 到自身的距离是 0，先入队。`,
    vertexLabels: labels(),
    state: snapshot(),
  });

  while (queue.length) {
    const u = queue.shift()!;
    rec.addV(u, 'current');
    rec.push({
      kind: 'dequeue',
      codeLine: 4,
      title: `出队 ${name(u)}`,
      why: `先进先出取出队首 ${name(u)}，检查它的全部出弧。`,
      vertexLabels: labels(),
      state: snapshot(),
    });
    for (const entry of adj.get(u) ?? []) {
      const v = entry.to;
      const eid = entry.edge;
      if (!visited.has(v)) {
        visited.add(v);
        dist[v] = dist[u] + 1;
        parent[v] = u;
        parentEdge[v] = eid;
        queue.push(v);
        order.push(v);
        tree.push(eid);
        rec.addE(eid, 'tree');
        rec.addV(v, 'discovered');
        rec.addV(v, 'queue');
        rec.push({
          kind: 'discover',
          codeLine: 7,
          title: `发现 ${name(v)}（dist = ${dist[v]}）`,
          why: `${name(v)} 首次被发现，dist[${name(v)}] = dist[${name(u)}] + 1 = ${dist[v]}；BFS 按层推进，所以这个值就是按弧数计的最短距离。`,
          vertexLabels: labels(),
          state: snapshot(),
        });
        rec.delE(eid, 'current');
      } else {
        rec.addE(eid, 'cross');
        rec.push({
          kind: 'nontree',
          codeLine: 5,
          title: `非树弧 ${arcName(g, eid, name)}`,
          why: `${name(v)} 已访问过（dist = ${dist[v]}），这条弧不进入 BFS 树；它不会缩短 ${name(v)} 的距离。`,
          vertexLabels: labels(),
          state: snapshot(),
        });
        rec.delE(eid, 'cross');
      }
    }
    rec.delV(u, 'current');
    rec.addV(u, 'finished');
  }

  const layers: VertexId[][] = [];
  for (const v of g.vertices) {
    const dv = dist[v.id];
    if (dv === undefined) continue;
    layers[dv] = layers[dv] ?? [];
    layers[dv].push(v.id);
  }
  const unreachable = g.vertices.filter((v) => dist[v.id] === undefined).map((v) => v.id);

  rec.push({
    kind: 'done',
    codeLine: 8,
    title: '运行结束',
    why: `共 ${layers.length} 层；不可达顶点：{${unreachable.map(name).join(', ') || '无'}}。`,
    vertexLabels: labels(),
    state: snapshot(),
  });

  return {
    steps: rec.steps,
    result: {
      dist,
      parent,
      parentEdge,
      tree,
      order,
      layers: layers.map((l) => l ?? []),
      unreachable,
    },
    pseudocode: DIRECTED_BFS_PSEUDOCODE,
    preconditions: DIRECTED_BFS_PRECONDITIONS,
  };
}

// ---------- 7.3 强连通分量（Tarjan） ----------

export interface SccResult {
  /** 每个强连通分量的顶点（分量内部按 DFS 发现序） */
  components: VertexId[][];
  /** DFS 发现序 */
  order: VertexId[];
  d: Record<VertexId, number>;
  low: Record<VertexId, number>;
  /** 缩点 DAG：vertices 为分量顶点（id = c1, c2, …），edges 为分量间的弧 */
  condensation: Graph;
  /** 原顶点 → 缩点 DAG 中的顶点 id */
  componentOf: Record<VertexId, VertexId>;
  /** 缩点 DAG 的拓扑序（分量顶点 id） */
  topoOrder: VertexId[];
}

export const SCC_PSEUDOCODE = [
  'time ← 0; Stack ← ∅; comps ← ∅',
  'SCC(u):',
  '  time ← time + 1; d[u] ← time; low[u] ← d[u]; Stack.push(u); onStack[u] ← true',
  '  for u 的每条出弧 (u,v)（按 v 的标签升序）:',
  '    if v 未访问: SCC(v); low[u] ← min(low[u], low[v])',
  '    else if onStack[v]: low[u] ← min(low[u], d[v])',
  '    else: 忽略（v 已归入某个分量）',
  '  if low[u] = d[u]:',
  '    反复弹出 Stack 顶 w 直到 w = u；这些顶点构成一个强连通分量',
  '主过程: 依次对每个未访问顶点调用 SCC',
  '把每个分量缩成一个点、跨分量的弧保留，得到缩点 DAG',
];

export const SCC_PRECONDITIONS = [
  '有向图；允许自环与重边',
  '若传入无向图，每条边按 u→v 的弧处理',
  '出弧顺序按邻点标签升序，结果可复现',
  'Tarjan 只需一次 DFS：low[u] = d[u] 时栈中 u 及其上方顶点恰好是一个强连通分量',
];

function buildCondensation(
  g: Graph,
  components: VertexId[][],
  componentOf: Record<VertexId, VertexId>,
  name: (id: VertexId) => string,
): Graph {
  const vertices = components.map((comp, i) => {
    const members = comp.map((id) => vertexById(g, id));
    const xs = members.map((m) => m?.x ?? 0);
    const ys = members.map((m) => m?.y ?? 0);
    const n = Math.max(1, comp.length);
    return {
      id: `c${i + 1}`,
      label: comp.map(name).join(','),
      x: xs.reduce((a, b) => a + b, 0) / n,
      y: ys.reduce((a, b) => a + b, 0) / n,
    };
  });
  const acc = new Map<string, { u: VertexId; v: VertexId; count: number }>();
  for (const e of g.edges) {
    const a = componentOf[e.u];
    const b = componentOf[e.v];
    if (!a || !b || a === b) continue;
    const key = `${a}->${b}`;
    const cur = acc.get(key);
    if (cur) cur.count += 1;
    else acc.set(key, { u: a, v: b, count: 1 });
  }
  const edges = [...acc.values()].map((item, i) => ({ id: `ce${i + 1}`, u: item.u, v: item.v, w: item.count }));
  return { directed: true, vertices, edges };
}

export function runScc(g: Graph): AlgorithmRun<SccResult> {
  const name = makeNames(g);
  const adj = outAdjacency(g);
  const rec = new Recorder();

  const d: Record<VertexId, number> = {};
  const low: Record<VertexId, number> = {};
  const onStack = new Set<VertexId>();
  const tarjanStack: VertexId[] = [];
  const callStack: VertexId[] = [];
  const order: VertexId[] = [];
  const components: VertexId[][] = [];
  const componentOf: Record<VertexId, VertexId> = {};
  let time = 0;

  const labels = (): Record<VertexId, string> => {
    const out: Record<VertexId, string> = {};
    for (const v of g.vertices) {
      if (d[v.id] === undefined) continue;
      out[v.id] = `d=${d[v.id]} low=${low[v.id]}`;
    }
    return out;
  };

  const snapshot = (note?: string): StepState => ({
    vars: [{ name: 'time', value: String(time) }],
    table: {
      headers: ['顶点', 'd', 'low', '状态', '分量'],
      rows: g.vertices.map((v) => ({
        key: v.id,
        cells: [
          { value: v.label },
          { value: d[v.id] === undefined ? '—' : String(d[v.id]) },
          { value: low[v.id] === undefined ? '—' : String(low[v.id]) },
          {
            value:
              d[v.id] === undefined ? '未访问' : onStack.has(v.id) ? '在栈中' : '已归入分量',
          },
          { value: componentOf[v.id] ?? '—' },
        ],
      })),
    },
    stack: tarjanStack.map(name),
    callStack: callStack.map(name),
    note,
  });

  rec.push({
    kind: 'init',
    codeLine: 1,
    title: '初始化',
    why: '所有顶点未访问，时间从 0 开始，Tarjan 栈置空。',
    state: snapshot(),
  });

  const dfs = (u: VertexId) => {
    time += 1;
    d[u] = time;
    low[u] = d[u];
    order.push(u);
    tarjanStack.push(u);
    onStack.add(u);
    callStack.push(u);
    rec.addV(u, 'current');
    rec.addV(u, 'discovered');
    rec.addV(u, 'stack');
    rec.push({
      kind: 'enter',
      codeLine: 3,
      title: `进入 ${name(u)}`,
      why: `首次发现 ${name(u)}，d[${name(u)}] = ${d[u]}，low 先取自身发现时刻，并压入 Tarjan 栈。`,
      vertexLabels: labels(),
      state: snapshot(),
    });

    for (const entry of adj.get(u) ?? []) {
      const v = entry.to;
      const eid = entry.edge;
      if (d[v] === undefined) {
        rec.addE(eid, 'tree');
        rec.push({
          kind: 'tree-arc',
          codeLine: 5,
          title: `树弧 ${arcName(g, eid, name)}`,
          why: `${name(v)} 尚未访问，沿树弧递归下去。`,
          vertexLabels: labels(),
          state: snapshot(),
        });
        dfs(v);
        const before = low[u];
        low[u] = Math.min(low[u], low[v]);
        rec.push({
          kind: 'return',
          codeLine: 5,
          title: `从 ${name(v)} 回溯到 ${name(u)}`,
          why:
            `回溯时 low[${name(v)}] = ${low[v]} 已是最终值，` +
            `low[${name(u)}] ← min(${before}, ${low[v]}) = ${low[u]}。`,
          vertexLabels: labels(),
          state: snapshot(),
        });
      } else if (onStack.has(v)) {
        const before = low[u];
        low[u] = Math.min(low[u], d[v]);
        rec.addE(eid, 'back');
        rec.push({
          kind: 'back-arc',
          codeLine: 6,
          title: `弧 ${arcName(g, eid, name)} 指向栈中的 ${name(v)}`,
          why:
            `${name(v)} 还在 Tarjan 栈里，说明它与 ${name(u)} 同属一个（尚未封闭的）强连通分量，` +
            `low[${name(u)}] ← min(${before}, d[${name(v)}] = ${d[v]}) = ${low[u]}。`,
          vertexLabels: labels(),
          state: snapshot(),
        });
      } else {
        rec.addE(eid, 'cross');
        rec.push({
          kind: 'cross-arc',
          codeLine: 7,
          title: `弧 ${arcName(g, eid, name)} 指向已出栈的 ${name(v)}`,
          why: `${name(v)} 已经归入某个分量，它不可能与 ${name(u)} 互相可达，因此这条弧不影响 low。`,
          vertexLabels: labels(),
          state: snapshot(),
        });
      }
    }

    if (low[u] === d[u]) {
      const comp: VertexId[] = [];
      while (tarjanStack.length) {
        const w = tarjanStack.pop()!;
        onStack.delete(w);
        comp.push(w);
        if (w === u) break;
      }
      comp.reverse();
      const cid = `c${components.length + 1}`;
      for (const w of comp) {
        componentOf[w] = cid;
        rec.delV(w, 'stack');
        rec.addV(w, 'finished');
      }
      components.push(comp);
      rec.push({
        kind: 'component',
        codeLine: 9,
        title: `得到强连通分量 ${cid} = {${comp.map(name).join(', ')}}`,
        why:
          `low[${name(u)}] = d[${name(u)}] = ${d[u]}，说明 ${name(u)} 的子树没有任何弧能回到它的真祖先，` +
          `栈中 ${name(u)} 及其上方顶点互相可达且不再与外界构成圈，恰好是一个强连通分量。`,
        vertexLabels: labels(),
        state: snapshot(),
      });
    }

    callStack.pop();
    rec.delV(u, 'current');
  };

  for (const v of g.vertices) {
    if (d[v.id] !== undefined) continue;
    rec.push({
      kind: 'root',
      codeLine: 10,
      title: `从 ${name(v.id)} 开始新的 DFS`,
      why: `${name(v.id)} 尚未访问，从它出发运行 SCC。`,
      vertexLabels: labels(),
      state: snapshot(),
    });
    dfs(v.id);
  }

  const condensation = buildCondensation(g, components, componentOf, name);
  // Tarjan 先输出汇分量，所以分量编号的逆序就是缩点 DAG 的拓扑序
  const topoOrder = components.map((_, i) => `c${i + 1}`).reverse();

  rec.push({
    kind: 'done',
    codeLine: 11,
    title: '运行结束',
    why:
      `共 ${components.length} 个强连通分量：` +
      components.map((c, i) => `c${i + 1}={${c.map(name).join(', ')}}`).join('；') +
      `。缩点后得到 ${condensation.vertices.length} 个点、${condensation.edges.length} 条弧的 DAG。`,
    vertexLabels: labels(),
    state: snapshot(),
  });

  return {
    steps: rec.steps,
    result: { components, order, d, low, condensation, componentOf, topoOrder },
    pseudocode: SCC_PSEUDOCODE,
    preconditions: SCC_PRECONDITIONS,
  };
}

// ---------- 7.3 强连通判定 ----------

export interface StrongConnectivityResult {
  stronglyConnected: boolean;
  /** 正向可达集（从第一个顶点沿出弧） */
  forward: VertexId[];
  /** 反向可达集（沿入弧） */
  backward: VertexId[];
  witness: VertexId | null;
}

export const STRONG_CONNECTIVITY_PSEUDOCODE = [
  '取任一顶点 r',
  '沿出弧从 r 搜索，得到正向可达集 R⁺',
  '沿入弧从 r 搜索，得到反向可达集 R⁻',
  '若 R⁺ = R⁻ = V 则图强连通，否则不强连通',
];

export const STRONG_CONNECTIVITY_PRECONDITIONS = [
  '有向图；空图按「平凡强连通」处理',
  '强连通 ⇔ 任取一点 r，V 中每个顶点都能到 r 且 r 都能到它',
];

export function runStrongConnectivity(g: Graph): AlgorithmRun<StrongConnectivityResult> {
  const name = makeNames(g);
  const rec = new Recorder();
  const out = outAdjacency(g);
  const inn = inAdjacency(g);

  const search = (start: VertexId, adj: Map<VertexId, AdjEntry[]>): VertexId[] => {
    const seen = new Set<VertexId>([start]);
    const queue = [start];
    while (queue.length) {
      const u = queue.shift()!;
      for (const e of adj.get(u) ?? []) {
        if (!seen.has(e.to)) {
          seen.add(e.to);
          queue.push(e.to);
        }
      }
    }
    return g.vertices.filter((v) => seen.has(v.id)).map((v) => v.id);
  };

  const empty: StrongConnectivityResult = { stronglyConnected: true, forward: [], backward: [], witness: null };
  if (g.vertices.length === 0) {
    rec.push({
      kind: 'done',
      codeLine: 4,
      title: '空图',
      why: '没有顶点，按约定视为强连通。',
      state: { note: '空图' },
    });
    return { steps: rec.steps, result: empty, pseudocode: STRONG_CONNECTIVITY_PSEUDOCODE, preconditions: STRONG_CONNECTIVITY_PRECONDITIONS };
  }

  const root = g.vertices[0].id;
  rec.push({
    kind: 'init',
    codeLine: 1,
    title: `取 ${name(root)} 作为参照点`,
    why: '强连通性是全局性质，但只要任取一点检查「它能到所有点、所有点能到它」就够了。',
    state: { note: `r = ${name(root)}` },
  });

  const forward = search(root, out);
  for (const id of forward) rec.addV(id, 'discovered');
  rec.push({
    kind: 'forward',
    codeLine: 2,
    title: `沿出弧搜索得到 ${forward.length} 个顶点`,
    why: `从 ${name(root)} 出发沿出弧能到达的顶点共 ${forward.length} 个。`,
    state: {
      table: {
        headers: ['顶点', '从 r 可达'],
        rows: g.vertices.map((v) => ({ key: v.id, cells: [{ value: v.label }, { value: forward.includes(v.id) ? '是' : '否' }] })),
      },
    },
  });

  const backward = search(root, inn);
  for (const id of backward) rec.addV(id, 'visited');
  rec.push({
    kind: 'backward',
    codeLine: 3,
    title: `沿入弧搜索得到 ${backward.length} 个顶点`,
    why: `沿入弧搜索等价于在反向图中从 ${name(root)} 出发，能到达的顶点就是「能走到 ${name(root)}」的顶点。`,
    state: {
      table: {
        headers: ['顶点', '能到达 r'],
        rows: g.vertices.map((v) => ({ key: v.id, cells: [{ value: v.label }, { value: backward.includes(v.id) ? '是' : '否' }] })),
      },
    },
  });

  const stronglyConnected = forward.length === g.vertices.length && backward.length === g.vertices.length;
  const witness = stronglyConnected
    ? null
    : (g.vertices.find((v) => !forward.includes(v.id))?.id ?? g.vertices.find((v) => !backward.includes(v.id))?.id ?? null);
  if (witness) rec.addV(witness, 'conflict');

  rec.push({
    kind: 'done',
    codeLine: 4,
    title: stronglyConnected ? '图强连通' : '图不强连通',
    why: stronglyConnected
      ? `每个顶点都能从 ${name(root)} 到达，也都能到达 ${name(root)}，所以任意两点互相可达。`
      : `${name(witness ?? root)} 不满足「与 ${name(root)} 互相可达」，所以图不强连通。`,
    state: {
      table: {
        headers: ['顶点', '从 r 可达', '能到达 r'],
        rows: g.vertices.map((v) => ({
          key: v.id,
          cells: [
            { value: v.label },
            { value: forward.includes(v.id) ? '是' : '否' },
            { value: backward.includes(v.id) ? '是' : '否' },
          ],
        })),
      },
    },
  });

  return {
    steps: rec.steps,
    result: { stronglyConnected, forward, backward, witness },
    pseudocode: STRONG_CONNECTIVITY_PSEUDOCODE,
    preconditions: STRONG_CONNECTIVITY_PRECONDITIONS,
  };
}

/** 强连通判定（布尔包装，内部走 runStrongConnectivity）。 */
export function isStronglyConnected(g: Graph): boolean {
  return runStrongConnectivity(g).result.stronglyConnected;
}

// ---------- 弧反转 ----------

/**
 * 返回把指定弧（缺省为全部弧）反向后的新图。
 * 不修改原图，也不与原图共享任何可变对象。
 */
export function withReversedArcs(g: Graph, edgeIds?: EdgeId[]): Graph {
  const set = edgeIds ? new Set(edgeIds) : null;
  return {
    directed: g.directed,
    vertices: g.vertices.map((v) => ({ ...v })),
    edges: g.edges.map((e) => {
      const reverse = set ? set.has(e.id) : true;
      return reverse ? { ...e, u: e.v, v: e.u } : { ...e };
    }),
  };
}

// ---------- 7.4 拓扑排序 ----------

export interface TopologicalSortResult {
  /** 拓扑序；有圈时为 null */
  order: VertexId[] | null;
  hasCycle: boolean;
  /** 圈上的顶点（首尾相同，例如 v, …, u, v） */
  cycle: VertexId[];
  cycleEdges: EdgeId[];
  /** 结束时刻序（拓扑序是它的逆序） */
  finishOrder: VertexId[];
}

export const TOPO_PSEUDOCODE = [
  'color[v] ← 白（未访问），对每个顶点 v',
  'DFS(u):',
  '  color[u] ← 灰（进入递归栈）',
  '  for u 的每条出弧 (u,v)（按 v 的标签升序）:',
  '    if color[v] = 白: DFS(v)',
  '    else if color[v] = 灰: 发现有向圈，无法拓扑排序',
  '    else: 忽略（v 已结束）',
  '  color[u] ← 黑; finish.push(u)',
  '主过程: 依次对每个白色顶点调用 DFS',
  '输出 finish 的逆序，即拓扑序',
];

export const TOPO_PRECONDITIONS = [
  '有向图；只有 DAG 才有拓扑序',
  '出弧顺序按邻点标签升序，结果可复现',
  '发现回边（指向灰色顶点）即说明存在有向圈，此时不存在拓扑序',
];

export function runTopologicalSort(g: Graph): AlgorithmRun<TopologicalSortResult> {
  const name = makeNames(g);
  const adj = outAdjacency(g);
  const rec = new Recorder();

  const color = new Map<VertexId, 'white' | 'gray' | 'black'>();
  for (const v of g.vertices) color.set(v.id, 'white');
  const pathStack: VertexId[] = [];
  const pathEdge: EdgeId[] = [];
  const finish: VertexId[] = [];
  let cycle: VertexId[] = [];
  let cycleEdges: EdgeId[] = [];

  const labels = (): Record<VertexId, string> => {
    const out: Record<VertexId, string> = {};
    for (const v of g.vertices) {
      const c = color.get(v.id);
      if (c === 'gray') out[v.id] = '在栈中';
      else if (c === 'black') out[v.id] = '已结束';
    }
    return out;
  };

  const snapshot = (note?: string): StepState => ({
    table: {
      headers: ['顶点', '颜色', '状态'],
      rows: g.vertices.map((v) => ({
        key: v.id,
        cells: [
          { value: v.label },
          { value: color.get(v.id) === 'white' ? '白' : color.get(v.id) === 'gray' ? '灰' : '黑' },
          { value: color.get(v.id) === 'gray' ? '在递归栈中' : color.get(v.id) === 'black' ? '已结束' : '未访问' },
        ],
      })),
    },
    stack: pathStack.map(name),
    callStack: pathStack.map(name),
    note,
  });

  rec.push({
    kind: 'init',
    codeLine: 1,
    title: '初始化',
    why: '所有顶点为白色（未访问），递归栈置空。',
    state: snapshot(),
  });

  const dfs = (u: VertexId) => {
    color.set(u, 'gray');
    pathStack.push(u);
    rec.addV(u, 'current');
    rec.addV(u, 'stack');
    rec.push({
      kind: 'enter',
      codeLine: 3,
      title: `进入 ${name(u)}`,
      why: `${name(u)} 变灰，表示它还在递归栈上——任何指向它的弧都会形成一个圈。`,
      vertexLabels: labels(),
      state: snapshot(),
    });

    for (const entry of adj.get(u) ?? []) {
      const v = entry.to;
      const eid = entry.edge;
      const c = color.get(v);
      if (c === 'white') {
        pathEdge.push(eid);
        rec.addE(eid, 'tree');
        rec.push({
          kind: 'tree-arc',
          codeLine: 5,
          title: `树弧 ${arcName(g, eid, name)}`,
          why: `${name(v)} 尚未访问，沿树弧递归下去。`,
          vertexLabels: labels(),
          state: snapshot(),
        });
        dfs(v);
        pathEdge.pop();
      } else if (c === 'gray') {
        if (cycle.length === 0) {
          const idx = pathStack.indexOf(v);
          cycle = [...pathStack.slice(idx), v];
          cycleEdges = [...pathEdge.slice(idx), eid];
          for (const w of pathStack.slice(idx)) rec.addV(w, 'conflict');
          for (const e2 of [...pathEdge.slice(idx), eid]) rec.addE(e2, 'conflict');
        }
        rec.push({
          kind: 'back-arc',
          codeLine: 6,
          title: `弧 ${arcName(g, eid, name)} 指向灰色顶点 ${name(v)}`,
          why:
            `${name(v)} 还在递归栈上，从 ${name(u)} 走到 ${name(v)} 再沿递归栈回到 ${name(u)} 就闭合成圈，` +
            `所以这张图不是 DAG，无法拓扑排序。`,
          vertexLabels: labels(),
          state: snapshot(),
        });
      } else {
        rec.addE(eid, 'cross');
        rec.push({
          kind: 'forward-arc',
          codeLine: 7,
          title: `弧 ${arcName(g, eid, name)} 指向已结束的 ${name(v)}`,
          why: `${name(v)} 已经结束，它不可能再回到 ${name(u)}，这条弧不构成圈。`,
          vertexLabels: labels(),
          state: snapshot(),
        });
      }
    }

    color.set(u, 'black');
    pathStack.pop();
    finish.push(u);
    rec.delV(u, 'current');
    rec.delV(u, 'stack');
    rec.addV(u, 'finished');
    rec.push({
      kind: 'finish',
      codeLine: 8,
      title: `${name(u)} 结束`,
      why: `${name(u)} 的所有出弧都处理完，它变黑并记入 finish；拓扑序是 finish 的逆序。`,
      vertexLabels: labels(),
      state: snapshot(),
    });
  };

  for (const v of g.vertices) {
    if (color.get(v.id) !== 'white') continue;
    rec.push({
      kind: 'root',
      codeLine: 9,
      title: `从 ${name(v.id)} 开始新的 DFS`,
      why: `${name(v.id)} 尚未访问，从它出发运行 DFS。`,
      vertexLabels: labels(),
      state: snapshot(),
    });
    dfs(v.id);
  }

  const hasCycle = cycle.length > 0;
  const order = hasCycle ? null : [...finish].reverse();

  rec.push({
    kind: 'done',
    codeLine: 10,
    title: hasCycle ? '存在有向圈，无法拓扑排序' : '拓扑排序完成',
    why: hasCycle
      ? `圈：${cycle.map(name).join(' → ')}。有向圈上任何一个顶点都必须排在自己的前面，所以不存在拓扑序。`
      : `拓扑序：${(order ?? []).map(name).join(' → ')}；每条弧的起点都排在终点之前。`,
    vertexLabels: labels(),
    state: snapshot(),
  });

  return {
    steps: rec.steps,
    result: { order, hasCycle, cycle, cycleEdges, finishOrder: finish },
    pseudocode: TOPO_PSEUDOCODE,
    preconditions: TOPO_PRECONDITIONS,
  };
}

// ---------- 7.4 缩点 DAG ----------

export interface CondensationResult {
  dag: Graph;
  components: VertexId[][];
  componentOf: Record<VertexId, VertexId>;
  topoOrder: VertexId[];
  /** 缩点 DAG 的每条弧对应原图中的哪些弧 */
  arcsOf: Record<EdgeId, EdgeId[]>;
}

export const CONDENSATION_PSEUDOCODE = [
  '用 Tarjan 求出全部强连通分量 C1, …, Ck',
  '每个分量 Ci 缩成一个点',
  '对原图每条弧 (u,v)：若 u、v 属于不同分量，就在缩点图中连一条弧 Ci → Cj',
  '同一个点对之间的多条弧合并为一条（权值记为弧的条数）',
  '输出缩点 DAG 及其拓扑序',
];

export const CONDENSATION_PRECONDITIONS = [
  '有向图；缩点后的图必然无圈（DAG）',
  '分量编号按 Tarjan 输出顺序，先输出的是汇分量',
];

export function runCondensationDag(g: Graph): AlgorithmRun<CondensationResult> {
  const name = makeNames(g);
  const scc = runScc(g);
  const components = scc.result.components;
  const componentOf = scc.result.componentOf;
  const dag = scc.result.condensation;
  const rec = new Recorder();

  const arcsOf: Record<EdgeId, EdgeId[]> = {};
  for (const e of dag.edges) arcsOf[e.id] = [];
  for (const e of g.edges) {
    const a = componentOf[e.u];
    const b = componentOf[e.v];
    if (!a || !b || a === b) continue;
    const de = dag.edges.find((x) => x.u === a && x.v === b);
    if (de) arcsOf[de.id].push(e.id);
  }

  rec.push({
    kind: 'init',
    codeLine: 1,
    title: '先求强连通分量',
    why: `Tarjan 已给出 ${components.length} 个分量，缩点就是把每个分量捏成一个点。`,
    state: { note: `分量数 ${components.length}` },
  });

  components.forEach((comp, i) => {
    for (const w of comp) rec.addV(w, 'finished');
    rec.push({
      kind: 'shrink',
      codeLine: 2,
      title: `分量 c${i + 1} = {${comp.map(name).join(', ')}} 缩成一点`,
      why: '同一分量内任意两点互相可达，缩成一个点不会丢失任何可达性信息。',
      state: {
        table: {
          headers: ['缩点顶点', '成员'],
          rows: components.map((c, j) => ({ key: `c${j + 1}`, cells: [{ value: `c${j + 1}` }, { value: c.map(name).join(', ') }] })),
        },
      },
    });
  });

  for (const e of dag.edges) {
    // 渲染用的是原图，所以高亮缩点弧对应的原图弧，而不是缩点图里的弧 ID。
    for (const id of arcsOf[e.id] ?? []) rec.addE(id, 'tree');
    rec.push({
      kind: 'dag-arc',
      codeLine: 3,
      title: `缩点弧 ${e.u} → ${e.v}`,
      why: `原图中存在从 ${e.u} 的成员指向 ${e.v} 的成员的弧（${(arcsOf[e.id] ?? []).map((id) => arcName(g, id, name)).join('、')}），跨分量的可达关系必须保留。`,
      state: {
        table: {
          headers: ['缩点弧', '原图弧', '条数'],
          rows: dag.edges.map((x) => ({
            key: x.id,
            cells: [
              { value: `${x.u}→${x.v}` },
              { value: (arcsOf[x.id] ?? []).map((id) => arcName(g, id, name)).join('、') },
              { value: String(x.w) },
            ],
          })),
        },
      },
    });
  }

  const topoOrder = scc.result.topoOrder;
  rec.push({
    kind: 'done',
    codeLine: 5,
    title: '缩点 DAG 完成',
    why:
      `缩点图有 ${dag.vertices.length} 个点、${dag.edges.length} 条弧，` +
      `拓扑序：${topoOrder.join(' → ')}；分量之间不可能再成圈，否则它们本该是同一个分量。`,
    state: {
      table: {
        headers: ['缩点顶点', '成员'],
        rows: dag.vertices.map((v) => ({ key: v.id, cells: [{ value: v.id }, { value: v.label }] })),
      },
    },
  });

  return {
    steps: [...scc.steps, ...rec.steps],
    result: { dag, components, componentOf, topoOrder, arcsOf },
    pseudocode: [...SCC_PSEUDOCODE, ...CONDENSATION_PSEUDOCODE],
    preconditions: [...SCC_PRECONDITIONS, ...CONDENSATION_PRECONDITIONS],
  };
}

/** 独立于 Tarjan 的暴力强连通分量：按「互相可达」关系做并查集。用于交叉验证。 */
export function bruteForceScc(g: Graph): VertexId[][] {
  const reach = new Map<VertexId, Set<VertexId>>();
  for (const v of g.vertices) {
    const seen = new Set<VertexId>([v.id]);
    const stack = [v.id];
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
    reach.set(v.id, seen);
  }
  const groups = new Map<string, VertexId[]>();
  for (const v of g.vertices) {
    const key = g.vertices
      .filter((w) => reach.get(v.id)!.has(w.id) && reach.get(w.id)!.has(v.id))
      .map((w) => w.id)
      .sort()
      .join('|');
    const list = groups.get(key) ?? [];
    list.push(v.id);
    groups.set(key, list);
  }
  return [...groups.values()];
}

/** 拓扑序的暴力校验：每条弧的起点必须排在终点之前。 */
export function isValidTopologicalOrder(g: Graph, order: VertexId[]): boolean {
  const pos = new Map<VertexId, number>();
  order.forEach((id, i) => pos.set(id, i));
  if (pos.size !== g.vertices.length) return false;
  for (const e of g.edges) {
    const a = pos.get(e.u);
    const b = pos.get(e.v);
    if (a === undefined || b === undefined) return false;
    if (a >= b) return false;
  }
  return true;
}

/** 供 UI 排序展示用：按标签给顶点排序。 */
export function sortVerticesByLabel(g: Graph, ids: VertexId[]): VertexId[] {
  const name = makeNames(g);
  return [...ids].sort((a, b) => {
    const c = compareLabel(name(a), name(b));
    return c !== 0 ? c : a < b ? -1 : a > b ? 1 : 0;
  });
}
