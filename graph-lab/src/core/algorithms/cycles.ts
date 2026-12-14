// 第 3 章：圈、树、二分图、欧拉回路/欧拉迹、哈密尔顿、充分条件、手绘路线校验。
// 所有步骤都由真实算法产生并可重放；每一步都给出「为什么」。
import { adjacency, components, outAdjacency, type EdgeId, type Graph, type VertexId } from '../graph';
import {
  cloneLabels,
  cloneMarks,
  type AlgorithmRun,
  type MarkRole,
  type Pause,
  type Step,
  type StepState,
} from '../steps';

/** 步骤输入：与 Step 相比，标记与标签由记录器统一克隆。 */
interface StepInput {
  kind: string;
  title: string;
  why: string;
  codeLine: number;
  state: StepState;
  pause?: Pause;
}

/** 步骤记录器：每次 push 都深拷贝当前标记，保证任意一步都能单独渲染。 */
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

// ---------------------------------------------------------------------------
// 3.1 找圈
// ---------------------------------------------------------------------------

/**
 * 闭路的表示约定：vertices = [v0, v1, …, v_{k−1}]（不重复写出起点），
 * edges = [e0, …, e_{k−1}]，其中 e_i 连接 v_i 与 v_{(i+1) mod k}。
 * 有向图要求 e_i 的方向恰好是 v_i → v_{(i+1) mod k}。
 */
export interface CycleInfo {
  vertices: VertexId[];
  edges: EdgeId[];
}

export interface CycleCheckResult {
  hasCycle: boolean;
  cycle: CycleInfo | null;
  reason: string;
}

export const CYCLE_PSEUDOCODE = [
  '主过程：对每个未访问顶点 s 调用 DFS(s)',
  'DFS(u):',
  '  visited[u] ← true; onStack[u] ← true',
  '  for u 的每个邻点 v（按邻点标签升序）:',
  '    if 边 e 是 u 的父边: 跳过',
  '    if v 未访问: parent[v] ← u; parentEdge[v] ← e; DFS(v)',
  '    else if onStack[v]: 圈 = 树上 v→u 的路径 + 边 e',
  '    else: 该边另一端已结束，不构成圈',
  '  onStack[u] ← false',
];

export const CYCLE_PRECONDITIONS = [
  '无向图与有向图都支持：无向图找无向圈，有向图找有向圈（弧的方向必须一致）',
  '自环是长度为 1 的圈；无向图的一对平行边是长度为 2 的圈',
  '找到第一个圈就停止，演示只需要一个反例',
  '邻接顺序按邻点标签升序，结果可复现',
];

/** 找一个圈（DFS 遇到仍在栈上的祖先即得到回边）。 */
export function runCycleCheck(g: Graph): AlgorithmRun<CycleCheckResult> {
  const rec = new Recorder();
  const { name, edgeName } = makeNamer(g);
  const adj = g.directed ? outAdjacency(g) : adjacency(g);

  const visited = new Set<VertexId>();
  const onStack = new Set<VertexId>();
  const parent: Record<VertexId, VertexId | null> = {};
  const parentEdge: Record<VertexId, EdgeId | null> = {};
  const seenEdge = new Set<EdgeId>();
  const callStack: VertexId[] = [];
  /** 用对象持有，避免闭包内赋值被类型收窄成 never */
  const hit: { cycle: CycleInfo | null } = { cycle: null };
  let stopped = false;

  const stateOf = (note?: string): StepState => ({
    callStack: callStack.map(name),
    table: {
      headers: ['顶点', 'parent', '状态'],
      rows: g.vertices.map((v) => ({
        key: v.id,
        cells: [
          { value: v.label },
          { value: parent[v.id] ? name(parent[v.id]!) : '—' },
          { value: !visited.has(v.id) ? '未访问' : onStack.has(v.id) ? '在栈中' : '已结束' },
        ],
      })),
    },
    note,
  });

  rec.push({
    kind: 'init',
    codeLine: 1,
    title: '初始化',
    why: '所有顶点未访问；圈只可能由「指向仍在递归栈上的祖先」的边产生，所以要同时记录栈。',
    state: stateOf(),
  });

  const buildCycle = (u: VertexId, v: VertexId, eid: EdgeId): CycleInfo => {
    const upV: VertexId[] = [u];
    const upE: EdgeId[] = [];
    let x = u;
    while (x !== v) {
      upE.push(parentEdge[x]!);
      x = parent[x]!;
      upV.push(x);
    }
    return { vertices: [...upV].reverse(), edges: [...upE].reverse().concat([eid]) };
  };

  const dfs = (u: VertexId): void => {
    visited.add(u);
    onStack.add(u);
    callStack.push(u);
    rec.addV(u, 'current');
    rec.addV(u, 'discovered');
    rec.push({
      kind: 'enter',
      codeLine: 2,
      title: `进入 ${name(u)}`,
      why: `${name(u)} 首次被发现并压入递归栈；只有栈上的顶点才可能成为回边的终点。`,
      state: stateOf(),
    });

    for (const entry of adj.get(u) ?? []) {
      if (stopped) break;
      const v = entry.to;
      const eid = entry.edge;
      if (!g.directed && parentEdge[u] === eid) {
        seenEdge.add(eid);
        rec.push({
          kind: 'skip-parent',
          codeLine: 5,
          title: `跳过父边 ${edgeName(eid)}`,
          why: '这条边正是我们来到当前顶点的树边，按边 ID 识别后跳过，否则会把树边误当成回边。',
          state: stateOf(),
        });
        continue;
      }
      if (seenEdge.has(eid)) continue;
      if (!visited.has(v)) {
        seenEdge.add(eid);
        parent[v] = u;
        parentEdge[v] = eid;
        rec.addE(eid, 'tree');
        rec.addE(eid, 'current');
        rec.push({
          kind: 'tree-edge',
          codeLine: 6,
          title: `树边 ${edgeName(eid)}`,
          why: `${name(v)} 尚未访问，沿树边递归下去；树边本身不会闭合成圈。`,
          state: stateOf(),
        });
        rec.delE(eid, 'current');
        dfs(v);
        if (stopped) return;
        rec.push({
          kind: 'return',
          codeLine: 6,
          title: `从 ${name(v)} 回溯到 ${name(u)}`,
          why: `${name(v)} 的邻点已处理完且没有发现圈，返回继续检查 ${name(u)} 剩下的邻点。`,
          state: stateOf(),
        });
        continue;
      }
      seenEdge.add(eid);
      if (onStack.has(v)) {
        rec.addE(eid, 'back');
        rec.addE(eid, 'conflict');
        const cycle = buildCycle(u, v, eid);
        hit.cycle = cycle;
        stopped = true;
        for (const x of cycle.vertices) rec.addV(x, 'path');
        rec.push({
          kind: 'cycle',
          codeLine: 7,
          title: `回边 ${edgeName(eid)} 闭合成圈`,
          why:
            `${name(v)} 仍在递归栈上，说明它是 ${name(u)} 的祖先；` +
            `树上从 ${name(v)} 到 ${name(u)} 的路径加上边 ${edgeName(eid)} 就是一个长度为 ${cycle.edges.length} 的圈。`,
          state: stateOf(`圈：${cycle.vertices.map(name).join(' → ')} → ${name(cycle.vertices[0])}`),
        });
        return;
      }
      rec.push({
        kind: 'cross',
        codeLine: 8,
        title: `边 ${edgeName(eid)} 指向已结束的 ${name(v)}`,
        why: `${name(v)} 已不在栈上，这条边不闭合任何圈（无向图中它已在 ${name(v)} 一侧被处理过）。`,
        state: stateOf(),
      });
    }

    onStack.delete(u);
    callStack.pop();
    rec.delV(u, 'current');
    rec.addV(u, 'finished');
    if (!stopped) {
      rec.push({
        kind: 'finish',
        codeLine: 9,
        title: `${name(u)} 结束`,
        why: `${name(u)} 的所有邻点都检查过，没有发现圈，退出递归栈。`,
        state: stateOf(),
      });
    }
  };

  for (const v of g.vertices) {
    if (stopped) break;
    if (visited.has(v.id)) continue;
    rec.push({
      kind: 'component-start',
      codeLine: 1,
      title: `从 ${name(v.id)} 开始`,
      why: `${name(v.id)} 尚未访问，从它出发搜索圈。`,
      state: stateOf(),
    });
    dfs(v.id);
  }

  const found = hit.cycle;
  const reason = found
    ? `找到长度为 ${found.edges.length} 的圈：${found.vertices.map(name).join(' → ')} → ${name(found.vertices[0])}`
    : g.vertices.length === 0
      ? '空图没有圈'
      : 'DFS 全程没有出现指向栈上祖先的边，因此图中无圈';

  rec.push({
    kind: 'done',
    codeLine: 1,
    title: '运行结束',
    why: reason,
    state: stateOf(reason),
  });

  return {
    steps: rec.steps,
    result: { hasCycle: !!found, cycle: found, reason },
    pseudocode: CYCLE_PSEUDOCODE,
    preconditions: CYCLE_PRECONDITIONS,
  };
}

// ---------------------------------------------------------------------------
// 3.2 树的判定
// ---------------------------------------------------------------------------

export interface TreeCheckResult {
  isTree: boolean;
  n: number;
  m: number;
  componentCount: number;
  components: VertexId[][];
  /** 连通时给出的一棵生成树（DFS 树边）；非连通时为 null */
  spanningTree: EdgeId[] | null;
  /** DFS 森林的树边；连通时它就是生成树 */
  forest: EdgeId[];
  reason: string;
}

export const TREE_PSEUDOCODE = [
  '统计 n = |V|，m = |E|',
  '对每个未访问顶点做 DFS，得到森林树边 F 与连通分支数 c',
  '若 c > 1：不是树（不连通）',
  '若 m ≠ n − 1：不是树（m > n − 1 有圈；m < n − 1 必不连通）',
  '否则 G 是树，F 就是它唯一的生成树',
];

export const TREE_PRECONDITIONS = [
  '无向图；树按「连通且 m = n − 1」判定，重边与自环都会被 m ≠ n − 1 排除',
  '空图（n = 0）不算树；单个孤立点（n = 1, m = 0）是树',
  '非连通时 spanningTree 为 null，但仍给出 DFS 森林 forest',
];

export function runTreeCheck(g: Graph): AlgorithmRun<TreeCheckResult> {
  const rec = new Recorder();
  const { name, edgeName } = makeNamer(g);
  const adj = adjacency(g);
  const n = g.vertices.length;
  const m = g.edges.length;

  const visited = new Set<VertexId>();
  const forest: EdgeId[] = [];
  const comps: VertexId[][] = [];
  const callStack: VertexId[] = [];

  const stateOf = (note?: string): StepState => ({
    callStack: callStack.map(name),
    table: {
      headers: ['顶点', '状态'],
      rows: g.vertices.map((v) => ({
        key: v.id,
        cells: [{ value: v.label }, { value: visited.has(v.id) ? '已访问' : '未访问' }],
      })),
    },
    vars: varsOf([
      ['n', String(n)],
      ['m', String(m)],
      ['分支数 c', String(comps.length)],
    ]),
    note,
  });

  rec.push({
    kind: 'init',
    codeLine: 1,
    title: `统计：n = ${n}，m = ${m}`,
    why: '树的两个必要条件（连通、m = n − 1）都只看顶点数与边数，先把它们数出来。',
    state: stateOf(),
  });

  const dfs = (u: VertexId, comp: VertexId[]): void => {
    visited.add(u);
    comp.push(u);
    callStack.push(u);
    rec.addV(u, 'current');
    rec.addV(u, 'discovered');
    for (const entry of adj.get(u) ?? []) {
      if (visited.has(entry.to)) continue;
      forest.push(entry.edge);
      rec.addE(entry.edge, 'tree');
      dfs(entry.to, comp);
    }
    callStack.pop();
    rec.delV(u, 'current');
    rec.addV(u, 'finished');
  };

  for (const v of g.vertices) {
    if (visited.has(v.id)) continue;
    const comp: VertexId[] = [];
    rec.push({
      kind: 'component-start',
      codeLine: 2,
      title: `新连通分支（从 ${name(v.id)} 出发）`,
      why: `${name(v.id)} 尚未访问，它所在分支的所有顶点将由这次 DFS 全部覆盖。`,
      state: stateOf(),
    });
    dfs(v.id, comp);
    comps.push(comp);
    rec.push({
      kind: 'component-finish',
      codeLine: 2,
      title: `分支结束：{${comp.map(name).join(', ')}}`,
      why: `这一支 DFS 走完了 ${comp.length} 个顶点，它们构成一个连通分支。`,
      state: stateOf(),
    });
  }

  const c = comps.length;
  const connected = c <= 1 && n > 0;
  const isTree = connected && m === n - 1;

  rec.push({
    kind: 'check-connected',
    codeLine: 3,
    title: `连通性检查：c = ${c}`,
    why:
      c <= 1
        ? '全图只有一个连通分支（n = 0 时视为不连通），连通性条件满足。'
        : `图被分成 ${c} 个连通分支，树的定义要求连通，所以它不是树。`,
    state: stateOf(),
  });

  rec.push({
    kind: 'check-edges',
    codeLine: 4,
    title: `边数检查：m = ${m}，n − 1 = ${n - 1}`,
    why:
      m === n - 1
        ? '边数恰好是 n − 1，没有多余的边。'
        : m > n - 1
          ? `连通图每多一条边就多出一个圈：这里多出 ${m - (n - 1)} 条边，必有圈，不是树。`
          : `边数比 n − 1 还少 ${n - 1 - m} 条，连通都不可能，更不是树。`,
    state: stateOf(),
  });

  let reason: string;
  if (n === 0) reason = '空图（n = 0）不是树';
  else if (c > 1) reason = `不是树：图不连通，共 ${c} 个连通分支`;
  else if (m > n - 1) reason = `不是树：连通但 m = ${m} > n − 1 = ${n - 1}，多出的 ${m - (n - 1)} 条边说明存在圈`;
  else if (m < n - 1) reason = `不是树：m = ${m} < n − 1 = ${n - 1}`;
  else reason = `是树：连通且 m = n − 1 = ${m}，DFS 树边就是它唯一的生成树`;

  for (const eid of forest) rec.addE(eid, 'path');
  rec.push({
    kind: 'done',
    codeLine: 5,
    title: '结论',
    why: reason,
    state: stateOf(reason),
  });

  return {
    steps: rec.steps,
    result: {
      isTree,
      n,
      m,
      componentCount: c,
      components: comps,
      spanningTree: c <= 1 && n > 0 ? [...forest] : null,
      forest: [...forest],
      reason,
    },
    pseudocode: TREE_PSEUDOCODE,
    preconditions: TREE_PRECONDITIONS,
  };
}

// ---------------------------------------------------------------------------
// 3.3 二分图（BFS 二染色）
// ---------------------------------------------------------------------------

export interface OddCycle {
  vertices: VertexId[];
  edges: EdgeId[];
}

export interface BipartiteResult {
  bipartite: boolean;
  colors: Record<VertexId, 0 | 1>;
  oddCycle?: OddCycle;
  reason: string;
}

export const BIPARTITE_PSEUDOCODE = [
  '对每个未染色顶点 s：color[s] ← 0，入队',
  'while 队列非空:',
  '  u ← 出队',
  '  for u 的每个邻点 v（边 e）:',
  '    if v 未染色: color[v] ← 1 − color[u]; parent[v] ← u; 入队',
  '    else if color[v] = color[u]: 冲突，e 与 BFS 树上 u、v 的路径构成奇圈',
  '    else: 这条边两端异色，符合二分要求',
  '全部处理完且无冲突 ⇒ 二分图',
];

export const BIPARTITE_PRECONDITIONS = [
  '无向图；允许非连通（每个连通分支各自染色）',
  '冲突时给出的奇圈是真实存在的反例：顶点序列 + 边序列，隐含首尾相接',
  '自环是一条长度为 1 的奇圈，会立即判定为非二分图',
  '找到第一个冲突后仍继续把全图染完，colors 对所有顶点都有值',
];

export function runBipartite(g: Graph): AlgorithmRun<BipartiteResult> {
  const rec = new Recorder();
  const { name, edgeName } = makeNamer(g);
  const adj = adjacency(g);

  const color: Record<VertexId, 0 | 1> = {};
  const colored = new Set<VertexId>();
  const parent: Record<VertexId, VertexId | null> = {};
  const parentEdge: Record<VertexId, EdgeId | null> = {};
  const dist: Record<VertexId, number> = {};
  const seenEdge = new Set<EdgeId>();
  const queue: VertexId[] = [];
  let odd: OddCycle | undefined;

  const stateOf = (note?: string): StepState => ({
    queue: queue.map(name),
    table: {
      headers: ['顶点', '颜色', 'dist', 'parent'],
      rows: g.vertices.map((v) => ({
        key: v.id,
        cells: [
          { value: v.label },
          { value: colored.has(v.id) ? String(color[v.id]) : '—' },
          { value: dist[v.id] === undefined ? '—' : String(dist[v.id]) },
          { value: parent[v.id] ? name(parent[v.id]!) : '—' },
        ],
      })),
    },
    note,
  });

  const buildOddCycle = (u: VertexId, v: VertexId, eid: EdgeId): OddCycle => {
    let a = u;
    let b = v;
    while (dist[a] > dist[b]) a = parent[a]!;
    while (dist[b] > dist[a]) b = parent[b]!;
    while (a !== b) {
      a = parent[a]!;
      b = parent[b]!;
    }
    const lca = a;
    const verts: VertexId[] = [u];
    const edges: EdgeId[] = [];
    let x = u;
    while (x !== lca) {
      edges.push(parentEdge[x]!);
      x = parent[x]!;
      verts.push(x);
    }
    const tail: { v: VertexId; e: EdgeId }[] = [];
    let y = v;
    while (y !== lca) {
      tail.push({ v: y, e: parentEdge[y]! });
      y = parent[y]!;
    }
    for (let i = tail.length - 1; i >= 0; i--) {
      verts.push(tail[i].v);
      edges.push(tail[i].e);
    }
    edges.push(eid);
    return { vertices: verts, edges };
  };

  rec.push({
    kind: 'init',
    codeLine: 1,
    title: '初始化',
    why: '所有顶点未染色；沿 BFS 树交替染色即可检验「每条边两端异色」。',
    state: stateOf(),
  });

  for (const root of g.vertices) {
    if (colored.has(root.id)) continue;
    color[root.id] = 0;
    colored.add(root.id);
    parent[root.id] = null;
    parentEdge[root.id] = null;
    dist[root.id] = 0;
    queue.push(root.id);
    rec.addV(root.id, 'current');
    rec.push({
      kind: 'enqueue',
      codeLine: 1,
      title: `染 ${name(root.id)} 为 0 并入队`,
      why: `${name(root.id)} 是新连通分支的根，任意指定一种颜色都不影响二分性。`,
      state: stateOf(),
    });
    rec.delV(root.id, 'current');

    while (queue.length) {
      const u = queue.shift()!;
      rec.addV(u, 'current');
      rec.push({
        kind: 'dequeue',
        codeLine: 3,
        title: `出队 ${name(u)}`,
        why: `按先进先出取出 ${name(u)}（颜色 ${color[u]}），检查它所有邻点的颜色。`,
        state: stateOf(),
      });
      for (const entry of adj.get(u) ?? []) {
        const v = entry.to;
        const eid = entry.edge;
        if (seenEdge.has(eid)) continue;
        seenEdge.add(eid);
        if (!colored.has(v)) {
          color[v] = (1 - color[u]) as 0 | 1;
          colored.add(v);
          parent[v] = u;
          parentEdge[v] = eid;
          dist[v] = dist[u] + 1;
          queue.push(v);
          rec.addE(eid, 'tree');
          rec.addV(v, 'queue');
          rec.push({
            kind: 'color',
            codeLine: 5,
            title: `染 ${name(v)} 为 ${color[v]}`,
            why: `${name(v)} 首次到达，必须与 ${name(u)} 异色才能让边 ${edgeName(eid)} 合法。`,
            state: stateOf(),
          });
        } else if (color[v] === color[u]) {
          rec.addE(eid, 'conflict');
          const cycle = buildOddCycle(u, v, eid);
          if (!odd) odd = cycle;
          rec.push({
            kind: 'conflict',
            codeLine: 6,
            title: `冲突：${edgeName(eid)} 两端同为颜色 ${color[u]}`,
            why:
              `${name(u)} 与 ${name(v)} 已染成同色；BFS 树上 ${name(u)} 到 ${name(v)} 的路径加上边 ` +
              `${edgeName(eid)} 构成长度 ${cycle.edges.length} 的奇圈，二分图必须没有奇圈。`,
            state: stateOf(`奇圈：${cycle.vertices.map(name).join(' → ')} → ${name(cycle.vertices[0])}`),
          });
        } else {
          rec.addE(eid, 'cross');
          rec.push({
            kind: 'ok-edge',
            codeLine: 7,
            title: `边 ${edgeName(eid)} 两端异色`,
            why: `颜色 ${color[u]} 与 ${color[v]} 不同，这条边符合二分要求。`,
            state: stateOf(),
          });
        }
      }
      rec.delV(u, 'current');
      rec.addV(u, 'finished');
    }
  }

  for (const v of g.vertices) rec.vLabels[v.id] = `色${color[v.id]}`;

  const reason = odd
    ? `不是二分图：存在长度为 ${odd.edges.length} 的奇圈 ${odd.vertices.map(name).join(' → ')} → ${name(odd.vertices[0])}`
    : g.vertices.length === 0
      ? '空图平凡地是二分图'
      : '是二分图：所有边两端异色，染色给出一个二分划分';

  if (odd) {
    for (const x of odd.vertices) rec.addV(x, 'odd');
    for (const eid of odd.edges) rec.addE(eid, 'conflict');
    rec.push({
      kind: 'odd-cycle',
      codeLine: 6,
      title: `反例：长度为 ${odd.edges.length} 的奇圈`,
      why: `${reason}。奇圈上的顶点交替染色必然回到同色，所以二分图不能含奇圈。`,
      state: stateOf(reason),
    });
  }

  rec.push({
    kind: 'done',
    codeLine: 8,
    title: '运行结束',
    why: reason,
    state: stateOf(reason),
  });

  const result: BipartiteResult = { bipartite: !odd, colors: color, reason };
  if (odd) result.oddCycle = odd;
  return { steps: rec.steps, result, pseudocode: BIPARTITE_PSEUDOCODE, preconditions: BIPARTITE_PRECONDITIONS };
}

// ---------------------------------------------------------------------------
// 3.4 欧拉回路 / 欧拉迹（Hierholzer）
// ---------------------------------------------------------------------------

export type EulerType = 'circuit' | 'trail' | 'none';

export interface EulerResult {
  type: EulerType;
  /** 依次使用的边，每条边恰好出现一次 */
  sequence: EdgeId[];
  /** 对应的顶点序列，长度 = sequence.length + 1 */
  vertexSequence: VertexId[];
  oddVertices: VertexId[];
  reason: string;
}

export const EULER_PSEUDOCODE = [
  '统计每个顶点的度数 d(v)（自环计 2）',
  '若奇度顶点个数 ∉ {0, 2}，或「有边的部分」不连通，则不存在欧拉通路',
  '起点：奇度顶点恰有 2 个时取其中一个，否则取任一非孤立顶点',
  'Hierholzer：栈 S ← [起点]，回路表 C ← 空',
  'while S 非空:',
  '  v ← S 的栈顶',
  '  if v 还有未使用的边 e=(v,w): 标记 e 已用; S.push(w)',
  '  else: v ← S.pop(); 把 v 接到 C 的末尾（连同进入 v 的那条边）',
  'C 逆序即为欧拉回路/欧拉迹，每条边恰好出现一次',
];

export const EULER_PRECONDITIONS = [
  '无向图；有向图的欧拉条件不同，本模块不处理（返回 type = "none" 并说明原因）',
  '度数按重数计：重边各计一次，自环计 2',
  '孤立顶点不影响判定：「有边的部分」连通即可',
  'm = 0 时认为空的闭迹平凡成立（type = "circuit"，sequence 为空）',
];

/** 欧拉回路 / 欧拉迹判定与构造。 */
export function runEuler(g: Graph): AlgorithmRun<EulerResult> {
  const rec = new Recorder();
  const { name, edgeName } = makeNamer(g);
  const adj = adjacency(g);
  const degOf = (id: VertexId) => (adj.get(id) ?? []).length;

  const degRows = g.vertices.map((v) => {
    const d = degOf(v.id);
    return {
      key: v.id,
      cells: [{ value: v.label }, { value: String(d) }, { value: d % 2 === 0 ? '偶' : '奇' }],
    };
  });

  const baseState = (note?: string): StepState => ({
    table: { headers: ['顶点', '度数', '奇偶'], rows: degRows },
    note,
  });

  rec.push({
    kind: 'init',
    codeLine: 1,
    title: '统计度数',
    why: '一笔画的可行性完全由奇度顶点的个数决定，所以先看每个顶点的度数。',
    state: baseState(),
  });

  if (g.directed) {
    const reason = '本模块只处理无向图：有向图的欧拉条件是「入度 = 出度」，这里不做判定';
    rec.push({ kind: 'unsupported', codeLine: 2, title: '不支持有向图', why: reason, state: baseState(reason) });
    return {
      steps: rec.steps,
      result: { type: 'none', sequence: [], vertexSequence: [], oddVertices: [], reason },
      pseudocode: EULER_PSEUDOCODE,
      preconditions: EULER_PRECONDITIONS,
    };
  }

  const oddVertices = g.vertices.filter((v) => degOf(v.id) % 2 === 1).map((v) => v.id);
  const m = g.edges.length;

  rec.push({
    kind: 'degrees',
    codeLine: 2,
    title: `奇度顶点：{${oddVertices.map(name).join(', ') || '无'}}`,
    why:
      oddVertices.length === 0
        ? '没有奇度顶点，度数条件满足（欧拉回路的情形）。'
        : oddVertices.length === 2
          ? `恰有两个奇度顶点 ${oddVertices.map(name).join(' 与 ')}，欧拉迹必须以它们为端点。`
          : `有 ${oddVertices.length} 个奇度顶点，超过 2 个：一笔画每经过一个顶点一次都会消耗偶数条边，奇度顶点只能是端点，所以无解。`,
    state: baseState(),
  });

  if (m === 0) {
    const reason =
      g.vertices.length === 0 ? '空图：没有顶点，不构成欧拉回路' : '图中没有边：空的闭迹平凡地经过了「所有边」，记为欧拉回路';
    rec.push({ kind: 'trivial', codeLine: 2, title: '没有边', why: reason, state: baseState(reason) });
    return {
      steps: rec.steps,
      result: {
        type: g.vertices.length === 0 ? 'none' : 'circuit',
        sequence: [],
        vertexSequence: [],
        oddVertices,
        reason,
      },
      pseudocode: EULER_PSEUDOCODE,
      preconditions: EULER_PRECONDITIONS,
    };
  }

  const comps = components(g);
  const touching = comps.filter((c) => c.some((id) => degOf(id) > 0));
  if (touching.length > 1) {
    const reason =
      `有边的部分不连通：它被分成 ${touching.length} 块，` +
      `一块画完无法走到另一块，所以没有欧拉通路`;
    rec.push({ kind: 'disconnected', codeLine: 2, title: '有边的部分不连通', why: reason, state: baseState(reason) });
    return {
      steps: rec.steps,
      result: { type: 'none', sequence: [], vertexSequence: [], oddVertices, reason },
      pseudocode: EULER_PSEUDOCODE,
      preconditions: EULER_PRECONDITIONS,
    };
  }

  if (oddVertices.length > 2) {
    const reason = `奇度顶点有 ${oddVertices.length} 个（${oddVertices.map(name).join('、')}），欧拉通路要求恰有 0 个或 2 个`;
    for (const id of oddVertices) rec.addV(id, 'odd');
    rec.push({ kind: 'reject', codeLine: 2, title: '度数条件不满足', why: reason, state: baseState(reason) });
    return {
      steps: rec.steps,
      result: { type: 'none', sequence: [], vertexSequence: [], oddVertices, reason },
      pseudocode: EULER_PSEUDOCODE,
      preconditions: EULER_PRECONDITIONS,
    };
  }

  const type: EulerType = oddVertices.length === 0 ? 'circuit' : 'trail';
  const start = type === 'trail' ? oddVertices[0] : g.vertices.find((v) => degOf(v.id) > 0)!.id;

  rec.push({
    kind: 'start',
    codeLine: 3,
    title: `起点 ${name(start)}`,
    why:
      type === 'circuit'
        ? `所有顶点度数为偶，从任一非孤立顶点出发都能回到起点。`
        : `${name(start)} 是奇度顶点，欧拉迹必须从奇度顶点出发、在另一个奇度顶点结束。`,
    state: baseState(),
  });

  // Hierholzer
  const usedEdge = new Set<EdgeId>();
  const ptr = new Map<VertexId, number>();
  const stack: VertexId[] = [start];
  const arrive: (EdgeId | null)[] = [null];
  const out: { v: VertexId; e: EdgeId | null }[] = [];

  const nextUnused = (v: VertexId) => {
    const list = adj.get(v) ?? [];
    let i = ptr.get(v) ?? 0;
    while (i < list.length && usedEdge.has(list[i].edge)) i++;
    ptr.set(v, i);
    return i < list.length ? list[i] : null;
  };

  const state = (note?: string): StepState => ({
    table: { headers: ['顶点', '度数', '奇偶'], rows: degRows },
    stack: stack.map(name),
    vars: varsOf([
      ['已用边', `${usedEdge.size} / ${m}`],
      ['回路表 C（逆序）', out.map((o) => name(o.v)).reverse().join(' → ') || '—'],
    ]),
    note,
  });

  rec.addV(start, 'current');
  while (stack.length) {
    const v = stack[stack.length - 1];
    const entry = nextUnused(v);
    if (entry) {
      usedEdge.add(entry.edge);
      rec.addE(entry.edge, 'path');
      stack.push(entry.to);
      arrive.push(entry.edge);
      rec.delV(v, 'current');
      rec.addV(entry.to, 'current');
      rec.push({
        kind: 'use-edge',
        codeLine: 7,
        title: `走边 ${edgeName(entry.edge)}`,
        why: `${name(v)} 还有未使用的边，沿它走到 ${name(entry.to)}；每条边只走一次。`,
        state: state(),
      });
    } else {
      const popped = stack.pop()!;
      const viaEdge = arrive.pop()!;
      out.push({ v: popped, e: viaEdge });
      rec.delV(popped, 'current');
      if (viaEdge) rec.addE(viaEdge, 'finished');
      if (stack.length) rec.addV(stack[stack.length - 1], 'current');
      rec.push({
        kind: 'splice',
        codeLine: 8,
        title: `${name(popped)} 无边可走，接入回路`,
        why: `${name(popped)} 的边都已用过，说明它所在的那段闭迹已经走完，把它追加到回路表，再回到栈中上一个顶点继续。`,
        state: state(),
      });
    }
  }

  const reversed = [...out].reverse();
  const vertexSequence = reversed.map((o) => o.v);
  const sequence = reversed.slice(1).map((o) => o.e!);

  const reason =
    type === 'circuit'
      ? `存在欧拉回路：所有顶点度数为偶，Hierholzer 得到 ${sequence.length} 条边各用一次的闭迹`
      : `存在欧拉迹：从 ${name(vertexSequence[0])} 到 ${name(vertexSequence[vertexSequence.length - 1])}，${sequence.length} 条边各用一次`;

  rec.push({
    kind: 'done',
    codeLine: 9,
    title: type === 'circuit' ? '欧拉回路' : '欧拉迹',
    why: reason,
    state: state(reason),
  });

  return {
    steps: rec.steps,
    result: { type, sequence, vertexSequence, oddVertices, reason },
    pseudocode: EULER_PSEUDOCODE,
    preconditions: EULER_PRECONDITIONS,
  };
}

// ---------------------------------------------------------------------------
// 3.5 哈密尔顿（回溯 + 记忆化，n ≤ 12）
// ---------------------------------------------------------------------------

export interface HamiltonianResult {
  exists: boolean;
  /** 顶点序列；圈的情形不重复写出起点 */
  sequence: VertexId[];
  edgeSequence: EdgeId[];
  reason: string;
  /** false 表示规模超限没有求解，此时 exists 无意义 */
  solved: boolean;
  /** 回溯访问过的状态数 */
  states: number;
}

export const HAMILTONIAN_PSEUDOCODE = [
  '若 n > 12：拒绝求解（状态数是指数级的）',
  '剪枝：圈要求每个顶点度数 ≥ 2；路要求每个顶点度数 ≥ 1',
  'DFS(当前顶点 last, 已访问集合 mask):',
  '  if mask 覆盖全部顶点: 若是圈，还需 last 与起点相邻',
  '  if (mask, last) 曾经失败过: 直接返回失败（记忆化）',
  '  for last 的每个未访问邻点 v: 递归 DFS(v, mask ∪ {v})',
  '  全部失败: 记下 (mask, last) 失败并回溯',
  '圈只需固定一个起点；路从每个顶点各试一次',
];

export const HAMILTONIAN_PRECONDITIONS = [
  '精确算法，复杂度是指数级的：只在 n ≤ 12 时运行，n > 12 直接拒绝（solved = false）',
  '哈密尔顿圈按严格定义：需要 n 条边回到起点，所以 n = 1 需要自环、n = 2 需要一对平行边',
  '哈密顿路允许 n = 1（单个顶点自身就是一条哈密顿路）',
  '回溯对 (已访问集合, 当前顶点) 做记忆化，结果与朴素回溯完全一致但不会重复搜索',
  '步骤数超过上限时截断（结论仍由完整搜索得出），steps 末尾会给出截断说明',
];

const HAMILTON_MAX_STEPS = 2000;

export function runHamiltonian(g: Graph, opts: { cycle?: boolean } = {}): AlgorithmRun<HamiltonianResult> {
  const rec = new Recorder();
  const { name, edgeName } = makeNamer(g);
  const wantCycle = opts.cycle ?? true;
  const n = g.vertices.length;

  const fail = (reason: string, solved: boolean): AlgorithmRun<HamiltonianResult> => {
    rec.push({
      kind: 'reject',
      codeLine: 1,
      title: '规模超限',
      why: reason,
      state: { vars: varsOf([['n', String(n)]]) , note: reason },
    });
    return {
      steps: rec.steps,
      result: { exists: false, sequence: [], edgeSequence: [], reason, solved, states: 0 },
      pseudocode: HAMILTONIAN_PSEUDOCODE,
      preconditions: HAMILTONIAN_PRECONDITIONS,
    };
  };

  if (n > 12) {
    return fail(`n = ${n} > 12：哈密尔顿问题是 NP 完全的，回溯的状态数是指数级的，这里拒绝求解`, false);
  }

  const ids = g.vertices.map((v) => v.id);
  const idx = new Map(ids.map((id, i) => [id, i] as const));
  const adj = g.directed ? outAdjacency(g) : adjacency(g);
  const nbrs: { to: number; edge: EdgeId }[][] = ids.map((id) =>
    (adj.get(id) ?? []).map((a) => ({ to: idx.get(a.to)!, edge: a.edge })),
  );
  const degOf = (i: number) => nbrs[i].length;

  const stateOf = (note?: string): StepState => ({
    callStack: path.map((i) => name(ids[i])),
    vars: varsOf([
      ['已访问状态数', String(states)],
      ['路径', path.map((i) => name(ids[i])).join(' → ') || '—'],
    ]),
    note,
  });

  const path: number[] = [];
  const pathEdges: EdgeId[] = [];
  const used: boolean[] = new Array<boolean>(n).fill(false);
  const failed = new Set<number>();
  const full = (1 << n) - 1;
  let states = 0;
  let truncated = false;
  const extra: { closingEdge: EdgeId | null } = { closingEdge: null };
  const started = g.vertices.length > 0;

  const maybePush = (input: StepInput): void => {
    if (rec.steps.length >= HAMILTON_MAX_STEPS) {
      truncated = true;
      return;
    }
    rec.push(input);
  };

  rec.push({
    kind: 'init',
    codeLine: 1,
    title: `n = ${n}，求哈密尔顿${wantCycle ? '圈' : '路'}`,
    why: `规模在上限 12 以内，可以做精确回溯；${wantCycle ? '圈' : '路'}的搜索状态是「已访问集合 + 当前顶点」。`,
    state: stateOf(),
  });

  if (!started) {
    const reason = '图中没有顶点，不存在哈密尔顿圈或路';
    rec.push({ kind: 'done', codeLine: 2, title: '结论', why: reason, state: stateOf(reason) });
    return {
      steps: rec.steps,
      result: { exists: false, sequence: [], edgeSequence: [], reason, solved: true, states: 0 },
      pseudocode: HAMILTONIAN_PSEUDOCODE,
      preconditions: HAMILTONIAN_PRECONDITIONS,
    };
  }

  // 必要条件剪枝
  if (!g.directed) {
    const need = wantCycle ? 2 : 1;
    const bad = ids.map((_, i) => i).filter((i) => degOf(i) < need && !(n === 1 && !wantCycle));
    if (bad.length > 0) {
      const reason =
        `不存在哈密尔顿${wantCycle ? '圈' : '路'}：` +
        `顶点 ${bad.map((i) => name(ids[i])).join('、')} 的度数 ${bad.map((i) => degOf(i)).join('、')} ` +
        `小于必要条件 ${need}`;
      for (const i of bad) rec.addV(ids[i], 'conflict');
      rec.push({ kind: 'prune', codeLine: 2, title: '必要条件剪枝', why: reason, state: stateOf(reason) });
      return {
        steps: rec.steps,
        result: { exists: false, sequence: [], edgeSequence: [], reason, solved: true, states: 0 },
        pseudocode: HAMILTONIAN_PSEUDOCODE,
        preconditions: HAMILTONIAN_PRECONDITIONS,
      };
    }
  }

  const search = (mask: number, last: number, start: number): boolean => {
    states++;
    if (mask === full) {
      if (!wantCycle) return true;
      const back = nbrs[last].find((x) => x.to === start && !pathEdges.includes(x.edge));
      if (!back) return false;
      extra.closingEdge = back.edge;
      return true;
    }
    const key = mask * n + last;
    if (failed.has(key)) return false;
    for (const { to, edge } of nbrs[last]) {
      if (used[to]) continue;
      used[to] = true;
      path.push(to);
      pathEdges.push(edge);
      rec.addV(ids[to], 'current');
      rec.addE(edge, 'path');
      maybePush({
        kind: 'extend',
        codeLine: 6,
        title: `走到 ${name(ids[to])}`,
        why: `${name(ids[to])} 尚未访问，把它接到路径末尾继续搜索。`,
        state: stateOf(),
      });
      if (search(mask | (1 << to), to, start)) return true;
      path.pop();
      pathEdges.pop();
      used[to] = false;
      rec.delV(ids[to], 'current');
      rec.delE(edge, 'path');
      maybePush({
        kind: 'backtrack',
        codeLine: 7,
        title: `从 ${name(ids[to])} 回溯`,
        why: `从 ${name(ids[to])} 出发无法覆盖剩余顶点，撤销这一步换一个邻点再试。`,
        state: stateOf(),
      });
    }
    failed.add(key);
    return false;
  };

  let exists = false;
  const starts = wantCycle ? [0] : ids.map((_, i) => i);
  for (const s of starts) {
    used[s] = true;
    path.push(s);
    rec.addV(ids[s], 'current');
    maybePush({
      kind: 'start',
      codeLine: 8,
      title: `从 ${name(ids[s])} 出发`,
      why: wantCycle
        ? '任何哈密尔顿圈都经过所有顶点，固定一个起点不会漏解。'
        : '哈密顿路的端点可以是任意顶点，所以逐个尝试起点。',
      state: stateOf(),
    });
    if (search(1 << s, s, s)) {
      exists = true;
      break;
    }
    path.pop();
    used[s] = false;
    rec.delV(ids[s], 'current');
  }

  const sequence = path.map((i) => ids[i]);
  const edgeSequence = exists ? [...pathEdges] : [];
  if (exists && wantCycle && extra.closingEdge) edgeSequence.push(extra.closingEdge);

  let reason: string;
  if (exists) {
    reason = wantCycle
      ? `存在哈密尔顿圈：${sequence.map(name).join(' → ')} → ${name(sequence[0])}`
      : `存在哈密顿路：${sequence.map(name).join(' → ')}`;
  } else {
    reason = `不存在哈密尔顿${wantCycle ? '圈' : '路'}（回溯了 ${states} 个状态，全部失败）`;
  }

  if (exists) {
    for (const id of sequence) rec.addV(id, 'path');
    for (const eid of edgeSequence) rec.addE(eid, 'path');
  }
  if (truncated) {
    maybePush({
      kind: 'truncated',
      codeLine: 5,
      title: '步骤已截断',
      why: `回溯步数超过 ${HAMILTON_MAX_STEPS}，后续步骤不再逐条记录；结论仍由完整搜索得出（访问 ${states} 个状态）。`,
      state: stateOf(),
    });
  }
  rec.push({ kind: 'done', codeLine: 3, title: '结论', why: reason, state: stateOf(reason) });

  return {
    steps: rec.steps,
    result: { exists, sequence: exists ? sequence : [], edgeSequence, reason, solved: true, states },
    pseudocode: HAMILTONIAN_PSEUDOCODE,
    preconditions: HAMILTONIAN_PRECONDITIONS,
  };
}

// ---------------------------------------------------------------------------
// 3.6 充分条件（狄拉克 / 奥雷）
// ---------------------------------------------------------------------------

export interface SufficientConditionResult {
  holds: boolean;
  n: number;
  minDegree: number;
  /** 违反条件的顶点或点对（人类可读） */
  violations: string[];
  reason: string;
  /** 输入是否为简单无向图（重边、自环会使度数虚高） */
  simple: boolean;
}

export const DIRAC_PSEUDOCODE = [
  '若 n < 3：条件不成立（定理要求 n ≥ 3）',
  '对每个顶点 v：若 2·d(v) < n，则条件不成立',
  '全部顶点满足 d(v) ≥ n/2 ⇒ 存在哈密尔顿圈（充分条件，不是必要条件）',
];

export const DIRAC_PRECONDITIONS = [
  '无向图，n ≥ 3；度数按重数计，重边与自环会让度数虚高，此时定理的结论不一定成立',
  '这是充分条件：不满足时图仍可能有哈密尔顿圈',
];

export function diracCondition(g: Graph): AlgorithmRun<SufficientConditionResult> {
  const rec = new Recorder();
  const { name } = makeNamer(g);
  const adj = adjacency(g);
  const n = g.vertices.length;
  const degs = g.vertices.map((v) => (adj.get(v.id) ?? []).length);
  const minDegree = n === 0 ? 0 : Math.min(...degs);
  const violations: string[] = [];

  const table = {
    headers: ['顶点', '度数 d(v)', 'n/2', '是否满足'],
    rows: g.vertices.map((v, i) => ({
      key: v.id,
      cells: [
        { value: v.label },
        { value: String(degs[i]) },
        { value: String(n / 2) },
        { value: 2 * degs[i] >= n ? '✓' : '✗' },
      ],
    })),
  };

  rec.push({
    kind: 'init',
    codeLine: 1,
    title: `n = ${n}，最小度 δ = ${minDegree}`,
    why: '狄拉克条件要求 n ≥ 3 且每个顶点的度数都不小于 n/2。',
    state: { table, vars: varsOf([['n', String(n)], ['δ', String(minDegree)]]) },
  });

  for (let i = 0; i < n; i++) {
    if (2 * degs[i] >= n) continue;
    violations.push(`d(${name(g.vertices[i].id)}) = ${degs[i]} < n/2 = ${n / 2}`);
    rec.addV(g.vertices[i].id, 'conflict');
    rec.push({
      kind: 'violate',
      codeLine: 2,
      title: `顶点 ${name(g.vertices[i].id)} 不满足`,
      why: `2·d(${name(g.vertices[i].id)}) = ${2 * degs[i]} < n = ${n}，度数太小，条件被破坏。`,
      state: { table },
    });
  }

  const simple = g.edges.every((e) => e.u !== e.v) && new Set(g.edges.map((e) => [e.u, e.v].sort().join('|'))).size === g.edges.length;
  const holds = n >= 3 && violations.length === 0;
  const reason =
    n < 3
      ? `n = ${n} < 3，狄拉克条件的前提不成立`
      : holds
        ? `满足狄拉克条件：δ = ${minDegree} ≥ n/2 = ${n / 2}，所以图一定有哈密尔顿圈`
        : `不满足狄拉克条件：${violations.join('；')}（注意这只是充分条件，图仍可能有哈密尔顿圈）`;

  rec.push({
    kind: 'done',
    codeLine: 3,
    title: '结论',
    why: reason + (simple ? '' : '（输入含重边或自环，度数按重数计，结论仅供对照）'),
    state: { table, note: reason },
  });

  return {
    steps: rec.steps,
    result: { holds, n, minDegree, violations, reason, simple },
    pseudocode: DIRAC_PSEUDOCODE,
    preconditions: DIRAC_PRECONDITIONS,
  };
}

export const ORE_PSEUDOCODE = [
  '若 n < 3：条件不成立（定理要求 n ≥ 3）',
  '对每一对不相邻的不同顶点 u, v：若 d(u) + d(v) < n，则条件不成立',
  '所有不相邻点对满足 d(u) + d(v) ≥ n ⇒ 存在哈密尔顿圈（充分条件）',
];

export const ORE_PRECONDITIONS = [
  '无向图，n ≥ 3；只检查「不相邻」的点对，相邻点对不参与判定',
  '度数按重数计，重边与自环会让度数虚高，此时定理的结论不一定成立',
  '这是充分条件：不满足时图仍可能有哈密尔顿圈',
];

export function oreCondition(g: Graph): AlgorithmRun<SufficientConditionResult> {
  const rec = new Recorder();
  const { name } = makeNamer(g);
  const adj = adjacency(g);
  const n = g.vertices.length;
  const degs = g.vertices.map((v) => (adj.get(v.id) ?? []).length);
  const minDegree = n === 0 ? 0 : Math.min(...degs);
  const adjacent = new Set<string>();
  for (const e of g.edges) {
    if (e.u === e.v) continue;
    adjacent.add([e.u, e.v].sort().join('|'));
  }
  const violations: string[] = [];
  const rows: { key: string; cells: { value: string }[] }[] = [];

  rec.push({
    kind: 'init',
    codeLine: 1,
    title: `n = ${n}，检查所有不相邻点对`,
    why: '奥雷条件只对「不相邻」的点对提要求：它们的度数之和不能小于 n。',
    state: { vars: varsOf([['n', String(n)], ['δ', String(minDegree)]]) },
  });

  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) {
      const u = g.vertices[i].id;
      const v = g.vertices[j].id;
      if (adjacent.has([u, v].sort().join('|'))) continue;
      const sum = degs[i] + degs[j];
      rows.push({
        key: `${u}|${v}`,
        cells: [
          { value: `${name(u)}–${name(v)}` },
          { value: `${degs[i]} + ${degs[j]} = ${sum}` },
          { value: sum >= n ? '✓' : '✗' },
        ],
      });
      if (sum < n) {
        violations.push(`d(${name(u)}) + d(${name(v)}) = ${sum} < n = ${n}`);
        rec.addV(u, 'conflict');
        rec.addV(v, 'conflict');
        rec.push({
          kind: 'violate',
          codeLine: 2,
          title: `点对 ${name(u)}–${name(v)} 不满足`,
          why: `它们不相邻但度数之和 ${sum} < n = ${n}，奥雷条件被破坏。`,
          state: { table: { headers: ['不相邻点对', '度数和', '是否满足'], rows: [...rows] } },
        });
      }
    }
  }

  const simple = g.edges.every((e) => e.u !== e.v) && new Set(g.edges.map((e) => [e.u, e.v].sort().join('|'))).size === g.edges.length;
  const holds = n >= 3 && violations.length === 0;
  const reason =
    n < 3
      ? `n = ${n} < 3，奥雷条件的前提不成立`
      : holds
        ? `满足奥雷条件：所有不相邻点对的度数和都 ≥ n = ${n}，所以图一定有哈密尔顿圈`
        : `不满足奥雷条件：${violations.join('；')}（注意这只是充分条件，图仍可能有哈密尔顿圈）`;

  rec.push({
    kind: 'done',
    codeLine: 3,
    title: '结论',
    why: reason + (simple ? '' : '（输入含重边或自环，度数按重数计，结论仅供对照）'),
    state: { table: { headers: ['不相邻点对', '度数和', '是否满足'], rows }, note: reason },
  });

  return {
    steps: rec.steps,
    result: { holds, n, minDegree, violations, reason, simple },
    pseudocode: ORE_PSEUDOCODE,
    preconditions: ORE_PRECONDITIONS,
  };
}

// ---------------------------------------------------------------------------
// 3.7 手绘路线校验
// ---------------------------------------------------------------------------

export interface WalkValidation {
  /** 序列是否构成一条合法的走法（相邻顶点确实相邻、边确实连接它们） */
  ok: boolean;
  reason: string;
  /** 重复使用的边数 = 总使用次数 − 不同边的条数 */
  repeatedEdges: number;
  /** 重复访问的顶点数 = 总出现次数 − 不同顶点的个数（闭迹回到起点也计一次重复） */
  repeatedVertices: number;
  edgeUseCount: Record<EdgeId, number>;
  vertexVisitCount: Record<VertexId, number>;
  /** 起点与终点是否相同 */
  closed: boolean;
  /** 是否每条边至多用一次（迹） */
  trail: boolean;
  problems: string[];
}

/** 手绘路线校验的适用说明（供互动实验直接展示）。 */
export const WALK_PRECONDITIONS = [
  'ok 只表示「相邻顶点确实相邻、每条边确实连接这两个顶点」，与是否重复无关',
  '重复统计口径：repeatedEdges = 使用次数之和 − 不同边的条数；repeatedVertices 同理',
  '有向图要求弧的方向与前进方向一致',
];

export function validateWalk(g: Graph, vertexSeq: VertexId[], edgeSeq: EdgeId[]): WalkValidation {
  const labelOf = new Map(g.vertices.map((v) => [v.id, v.label] as const));
  const name = (id: VertexId) => labelOf.get(id) ?? id;
  const edgeById = new Map(g.edges.map((e) => [e.id, e] as const));
  const problems: string[] = [];

  const edgeUseCount: Record<EdgeId, number> = {};
  const vertexVisitCount: Record<VertexId, number> = {};
  for (const id of vertexSeq) vertexVisitCount[id] = (vertexVisitCount[id] ?? 0) + 1;
  for (const id of edgeSeq) edgeUseCount[id] = (edgeUseCount[id] ?? 0) + 1;

  const repeatedVertices = Object.values(vertexVisitCount).reduce((acc, c) => acc + (c - 1), 0);
  const repeatedEdges = Object.values(edgeUseCount).reduce((acc, c) => acc + (c - 1), 0);

  if (vertexSeq.length !== edgeSeq.length + 1) {
    problems.push(
      `顶点序列有 ${vertexSeq.length} 个顶点、边序列有 ${edgeSeq.length} 条边，长度必须满足「顶点数 = 边数 + 1」`,
    );
  }

  for (const id of vertexSeq) {
    if (!labelOf.has(id)) problems.push(`顶点 ${id} 不在图中`);
  }
  for (const id of edgeSeq) {
    if (!edgeById.has(id)) problems.push(`边 ${id} 不在图中`);
  }

  const steps = Math.min(edgeSeq.length, vertexSeq.length - 1);
  for (let i = 0; i < steps; i++) {
    const a = vertexSeq[i];
    const b = vertexSeq[i + 1];
    const e = edgeById.get(edgeSeq[i]);
    if (!e || !labelOf.has(a) || !labelOf.has(b)) continue;
    const okUndirected = (e.u === a && e.v === b) || (e.u === b && e.v === a);
    const okDirected = e.u === a && e.v === b;
    if (g.directed ? !okDirected : !okUndirected) {
      problems.push(
        g.directed
          ? `第 ${i + 1} 步：弧 ${name(e.u)}→${name(e.v)} 的方向与前进方向 ${name(a)}→${name(b)} 不符`
          : `第 ${i + 1} 步：边 ${name(e.u)}–${name(e.v)} 并不连接 ${name(a)} 与 ${name(b)}`,
      );
    }
  }

  const closed = vertexSeq.length > 0 && vertexSeq[0] === vertexSeq[vertexSeq.length - 1];
  const trail = repeatedEdges === 0;
  const ok = problems.length === 0;
  const reason = ok
    ? `合法走法：共 ${edgeSeq.length} 步，${closed ? '闭迹' : '开迹'}；` +
      `重复使用边 ${repeatedEdges} 次，重复访问顶点 ${repeatedVertices} 次`
    : problems[0];

  return {
    ok,
    reason,
    repeatedEdges,
    repeatedVertices,
    edgeUseCount,
    vertexVisitCount,
    closed,
    trail,
    problems,
  };
}
