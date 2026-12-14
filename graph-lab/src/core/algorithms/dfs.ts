// DFS：发现/结束时刻、d/low、割点、割边、块。全部由真实算法产生可重放步骤。
import { adjacency, componentCount, components, type EdgeId, type Graph, type VertexId } from '../graph';
import {
  cloneLabels,
  cloneMarks,
  type AlgorithmRun,
  type MarkRole,
  type Pause,
  type Step,
  type StepState,
} from '../steps';

export interface DfsEvent {
  type:
    | 'init'
    | 'component-start'
    | 'enter'
    | 'skip-parent'
    | 'tree-edge'
    | 'back-edge'
    | 'already-visited'
    | 'return'
    | 'block'
    | 'root-finish'
    | 'component-finish'
    | 'done';
  u?: VertexId;
  v?: VertexId;
  edge?: EdgeId;
  d: Record<VertexId, number>;
  low: Record<VertexId, number>;
  parent: Record<VertexId, VertexId | null>;
  parentEdge: Record<VertexId, EdgeId | null>;
  rootChildCount: Record<VertexId, number>;
  isRoot?: boolean;
}

export interface DfsOptions {
  /** 起点；不给则按顶点顺序遍历全图形成森林 */
  start?: VertexId;
  pause?: (ev: DfsEvent) => Pause | undefined;
  /** 是否记录块（4.1 节需要） */
  withBlocks?: boolean;
}

export interface DfsResult {
  order: VertexId[];
  d: Record<VertexId, number>;
  f: Record<VertexId, number>;
  low: Record<VertexId, number>;
  parent: Record<VertexId, VertexId | null>;
  parentEdge: Record<VertexId, EdgeId | null>;
  treeEdges: EdgeId[];
  backEdges: EdgeId[];
  cutVertices: VertexId[];
  bridges: EdgeId[];
  blocks: EdgeId[][];
  roots: VertexId[];
  rootChildCount: Record<VertexId, number>;
  components: VertexId[][];
}

export const DFS_PSEUDOCODE = [
  'DFS(u):',
  '  visited[u] ← true; time ← time + 1; d[u] ← time; low[u] ← d[u]',
  '  for u 的每个邻点 v（按邻点标签升序）:',
  '    if 边 (u,v) 是 u 的父边: continue',
  '    if v 未访问:',
  '      parent[v] ← u; parentEdge[v] ← (u,v); S.push((u,v))',
  '      DFS(v)',
  '      low[u] ← min(low[u], low[v])',
  '      if low[v] ≥ d[u] 且 u 不是根: 标记 u 为割点',
  '      if low[v] > d[u]: 标记 (u,v) 为割边',
  '      if low[v] ≥ d[u]: 输出 S 中自 (u,v) 起的边作为一个块',
  '    else if d[v] < d[u]:',
  '      S.push((u,v)); low[u] ← min(low[u], d[v])',
  '主过程: 依次对每个未访问顶点调用 DFS；根的孩子数 ≥ 2 时为割点',
  '全部结束后若 S 不为空: 输出 S 中剩余的边作为出发点所在的一个块',
];

export const DFS_PRECONDITIONS = [
  '无向图；允许非连通（会得到 DFS 森林）',
  '允许重边：跳过父边按「边 ID」判断，平行于父边的边仍是一条回边',
  '自环按回边处理，不影响 low',
  '邻接顺序按邻点标签升序，保证结果可复现',
];

export function runDfs(g: Graph, options: DfsOptions = {}): AlgorithmRun<DfsResult> {
  const adj = adjacency(g);
  const labelOf = new Map(g.vertices.map((v) => [v.id, v.label] as const));
  const name = (id: VertexId) => labelOf.get(id) ?? id;

  const visited = new Set<VertexId>();
  const d: Record<VertexId, number> = {};
  const f: Record<VertexId, number> = {};
  const low: Record<VertexId, number> = {};
  const parent: Record<VertexId, VertexId | null> = {};
  const parentEdge: Record<VertexId, EdgeId | null> = {};
  const rootChildCount: Record<VertexId, number> = {};
  const order: VertexId[] = [];
  const treeEdges: EdgeId[] = [];
  const backEdges: EdgeId[] = [];
  const cut = new Set<VertexId>();
  const bridges = new Set<EdgeId>();
  const blocks: EdgeId[][] = [];
  const roots: VertexId[] = [];
  const edgeStack: EdgeId[] = [];
  const seenEdge = new Set<EdgeId>();

  let time = 0;
  const steps: Step[] = [];
  let vMarks: Record<VertexId, MarkRole[]> = {};
  let eMarks: Record<EdgeId, MarkRole[]> = {};
  let vLabels: Record<VertexId, string> = {};
  let callStack: VertexId[] = [];
  let changed: Record<VertexId, string> = {};

  const snapshotState = (note?: string): StepState => {
    const rows = g.vertices.map((v) => ({
      key: v.id,
      cells: [
        { value: v.label },
        { value: d[v.id] === undefined ? '—' : String(d[v.id]), changed: changed[v.id] === 'd' },
        { value: low[v.id] === undefined ? '—' : String(low[v.id]), changed: changed[v.id] === 'low' },
        { value: parent[v.id] ? name(parent[v.id]!) : '—' },
        {
          value: !visited.has(v.id) ? '未访问' : f[v.id] !== undefined ? '已结束' : '在栈中',
        },
      ],
    }));
    return {
      table: { headers: ['顶点', 'd', 'low', 'parent', '状态'], rows },
      callStack: callStack.map(name),
      stack: options.withBlocks ? edgeStack.map((eid) => edgeName(eid)) : undefined,
      note,
    };
  };

  const edgeName = (eid: EdgeId) => {
    const e = g.edges.find((x) => x.id === eid);
    return e ? `${name(e.u)}–${name(e.v)}` : eid;
  };

  const refreshLabels = () => {
    vLabels = {};
    for (const v of g.vertices) {
      if (d[v.id] === undefined) continue;
      vLabels[v.id] = `d=${d[v.id]} low=${low[v.id]}`;
    }
  };

  const push = (step: Omit<Step, 'vertexMarks' | 'edgeMarks' | 'vertexLabels' | 'state'>, ev: DfsEvent) => {
    const pause = options.pause?.(ev);
    steps.push({
      ...step,
      vertexMarks: cloneMarks(vMarks),
      edgeMarks: cloneMarks(eMarks),
      vertexLabels: cloneLabels(vLabels),
      edgeLabels: {},
      state: snapshotState(),
      pause,
    });
    changed = {};
  };

  const addV = (id: VertexId, role: MarkRole) => {
    const list = vMarks[id] ?? [];
    if (!list.includes(role)) vMarks[id] = [...list, role];
  };
  const delV = (id: VertexId, role: MarkRole) => {
    if (!vMarks[id]) return;
    vMarks[id] = vMarks[id].filter((r) => r !== role);
  };
  const addE = (id: EdgeId, role: MarkRole) => {
    const list = eMarks[id] ?? [];
    if (!list.includes(role)) eMarks[id] = [...list, role];
  };

  const emit = (type: DfsEvent['type'], extra: Partial<DfsEvent> = {}) => {
    const ev: DfsEvent = {
      type,
      d: { ...d },
      low: { ...low },
      parent: { ...parent },
      parentEdge: { ...parentEdge },
      rootChildCount: { ...rootChildCount },
      ...extra,
    };
    return ev;
  };

  push(
    {
      kind: 'init',
      codeLine: 13,
      title: '初始化',
      why: '所有顶点未访问，时间从 0 开始，栈 S 置空。',
    },
    emit('init'),
  );

  const dfs = (u: VertexId, isRoot: boolean) => {
    visited.add(u);
    time += 1;
    d[u] = time;
    low[u] = d[u];
    order.push(u);
    callStack.push(u);
    addV(u, 'current');
    addV(u, 'discovered');
    changed[u] = 'd';
    refreshLabels();
    push(
      {
        kind: 'enter',
        codeLine: 2,
        title: `进入 ${name(u)}`,
        why: `首次发现 ${name(u)}，d[${name(u)}] = ${d[u]}；low 先取自身发现时刻。`,
      },
      emit('enter', { u, isRoot }),
    );

    const list = adj.get(u) ?? [];
    for (const entry of list) {
      const v = entry.to;
      const eid = entry.edge;
      if (seenEdge.has(eid)) continue; // 无向图每条边只处理一次
      if (parentEdge[u] === eid) {
        seenEdge.add(eid);
        push(
          {
            kind: 'skip-parent',
            codeLine: 4,
            title: `跳过父边 ${name(u)}–${name(v)}`,
            why: '这条边正是我们来到当前顶点的树边，按边 ID 识别后跳过，避免把它误当成回边。',
          },
          emit('skip-parent', { u, v, edge: eid }),
        );
        continue;
      }
      if (v === u) {
        seenEdge.add(eid);
        addE(eid, 'back');
        backEdges.push(eid);
        push(
          {
            kind: 'back-edge',
            codeLine: 12,
            title: `自环 ${name(u)}–${name(u)}`,
            why: '自环的另一端是自己，low 不会变小，按回边记录。',
          },
          emit('back-edge', { u, v, edge: eid }),
        );
        continue;
      }
      if (!visited.has(v)) {
        seenEdge.add(eid);
        parent[v] = u;
        parentEdge[v] = eid;
        if (isRoot) rootChildCount[u] = (rootChildCount[u] ?? 0) + 1;
        treeEdges.push(eid);
        if (options.withBlocks) edgeStack.push(eid);
        addE(eid, 'tree');
        addE(eid, 'current');
        push(
          {
            kind: 'tree-edge',
            codeLine: 6,
            title: `树边 ${name(u)}–${name(v)}`,
            why: `${name(v)} 尚未访问，沿树边递归下去。`,
          },
          emit('tree-edge', { u, v, edge: eid }),
        );
        delE(eid, 'current');
        dfs(v, false);

        // 回溯：此时 low[v] 已是最终值
        const before = low[u];
        low[u] = Math.min(low[u], low[v]);
        if (low[u] !== before) changed[u] = 'low';
        refreshLabels();
        const isCut = !isRoot && low[v] >= d[u];
        const isBridge = low[v] > d[u];
        if (isCut) {
          cut.add(u);
          addV(u, 'cut');
        }
        if (isBridge) {
          bridges.add(eid);
          addE(eid, 'bridge');
        }
        let blockNote: string | undefined;
        if (options.withBlocks && low[v] >= d[u]) {
          const block: EdgeId[] = [];
          while (edgeStack.length) {
            const top = edgeStack.pop()!;
            block.push(top);
            if (top === eid) break;
          }
          blocks.push(block);
          blockNote = `弹栈得到一个块：{${block.map(edgeName).join(', ')}}`;
        }
        push(
          {
            kind: 'return',
            codeLine: 8,
            title: `从 ${name(v)} 回溯到 ${name(u)}`,
            why:
              `回溯时才得到 ${name(v)} 的最终 low[${name(v)}] = ${low[v]}。` +
              `low[${name(u)}] ← min(${before}, ${low[v]}) = ${low[u]}。` +
              (isCut ? ` 因为 low[${name(v)}] = ${low[v]} ≥ d[${name(u)}] = ${d[u]}，${name(u)} 是割点。` : '') +
              (isBridge ? ` 因为 low[${name(v)}] = ${low[v]} > d[${name(u)}] = ${d[u]}，${name(u)}–${name(v)} 是割边。` : '') +
              (!isCut && !isBridge
                ? ` low[${name(v)}] = ${low[v]} < d[${name(u)}] = ${d[u]}，${name(v)} 的子树能绕到 ${name(u)} 的真祖先，${name(u)} 不是割点，${name(u)}–${name(v)} 也不是割边。`
                : ''),
          },
          emit('return', { u, v, edge: eid }),
        );
        if (blockNote) {
          const last = steps[steps.length - 1];
          last.state = snapshotState(blockNote);
        }
        delV(v, 'current');
        addV(v, 'finished');
        continue;
      }
      // v 已访问
      seenEdge.add(eid);
      if (d[v] < d[u]) {
        backEdges.push(eid);
        addE(eid, 'back');
        const before = low[u];
        low[u] = Math.min(low[u], d[v]);
        if (low[u] !== before) changed[u] = 'low';
        if (options.withBlocks) edgeStack.push(eid);
        refreshLabels();
        push(
          {
            kind: 'back-edge',
            codeLine: 12,
            title: `回边 ${name(u)}–${name(v)}`,
            why: `${name(v)} 是 ${name(u)} 的祖先，low[${name(u)}] ← min(${before}, d[${name(v)}] = ${d[v]}) = ${low[u]}。`,
          },
          emit('back-edge', { u, v, edge: eid }),
        );
      } else {
        push(
          {
            kind: 'already-visited',
            codeLine: 11,
            title: `边 ${name(u)}–${name(v)} 已在 ${name(v)} 一侧处理过`,
            why: `无向图每条边只处理一次；这条边在 ${name(v)} 处已被归类，不重复计入 low。`,
          },
          emit('already-visited', { u, v, edge: eid }),
        );
      }
    }

    delV(u, 'current');
    addV(u, 'finished');
    time += 1;
    f[u] = time;
    callStack.pop();
    if (isRoot) {
      if ((rootChildCount[u] ?? 0) >= 2) {
        cut.add(u);
        addV(u, 'cut');
      }
      refreshLabels();
      push(
        {
          kind: 'root-finish',
          codeLine: 13,
          title: `根 ${name(u)} 结束`,
          why:
            `根 ${name(u)} 在 DFS 树中有 ${rootChildCount[u] ?? 0} 个孩子。` +
            ((rootChildCount[u] ?? 0) >= 2
              ? '孩子数 ≥ 2，所以它是割点——注意只能数 DFS 树的孩子，不能数原图邻点。'
              : '孩子数 < 2，所以它不是割点。'),
        },
        emit('root-finish', { u, isRoot: true }),
      );
    } else {
      push(
        {
          kind: 'finish',
          codeLine: 1,
          title: `${name(u)} 结束`,
          why: `${name(u)} 的所有邻点都处理完毕，递归返回。`,
        },
        emit('return', { u }),
      );
    }
  };

  function delE(id: EdgeId, role: MarkRole) {
    if (!eMarks[id]) return;
    eMarks[id] = eMarks[id].filter((r) => r !== role);
  }

  const startOrder: VertexId[] = [];
  if (options.start && g.vertices.some((v) => v.id === options.start)) startOrder.push(options.start);
  for (const v of g.vertices) if (!startOrder.includes(v.id)) startOrder.push(v.id);

  for (const start of startOrder) {
    if (visited.has(start)) continue;
    roots.push(start);
    rootChildCount[start] = 0;
    push(
      {
        kind: 'component-start',
        codeLine: 13,
        title: `开始新连通分支（根 ${name(start)}）`,
        why: `${name(start)} 尚未访问，从它出发运行 DFS。`,
      },
      emit('component-start', { u: start, isRoot: true }),
    );
    dfs(start, true);
    if (options.withBlocks && edgeStack.length) {
      const block = edgeStack.splice(0, edgeStack.length);
      blocks.push(block);
      const last = steps[steps.length - 1];
      last.state = snapshotState(`DFS 结束时 S 不为空，输出出发点所在的一个块：{${block.map(edgeName).join(', ')}}`);
    }
    push(
      {
        kind: 'component-finish',
        codeLine: 13,
        title: `连通分支结束`,
        why: `该分支全部顶点已访问。`,
      },
      emit('component-finish', { u: start, isRoot: true }),
    );
  }

  const result: DfsResult = {
    order,
    d,
    f,
    low,
    parent,
    parentEdge,
    treeEdges,
    backEdges,
    cutVertices: g.vertices.filter((v) => cut.has(v.id)).map((v) => v.id),
    bridges: g.edges.filter((e) => bridges.has(e.id)).map((e) => e.id),
    blocks,
    roots,
    rootChildCount,
    components: components(g),
  };

  push(
    {
      kind: 'done',
      title: '运行结束',
      why:
        `割点：{${result.cutVertices.map(name).join(', ') || '无'}}；` +
        `割边：{${result.bridges.map(edgeName).join(', ') || '无'}}。`,
    },
    emit('done'),
  );

  return { steps, result, pseudocode: DFS_PSEUDOCODE, preconditions: DFS_PRECONDITIONS };
}

/** 独立于 DFS 的暴力判定：删点/删边后连通分支数是否增加。用于交叉验证。 */
export function bruteForceCutVertices(g: Graph): VertexId[] {
  const base = componentCount(g);
  return g.vertices
    .filter((v) => {
      const rest = g.vertices.filter((x) => x.id !== v.id);
      if (rest.length === 0) return false;
      const sub = { ...g, vertices: rest, edges: g.edges.filter((e) => e.u !== v.id && e.v !== v.id) };
      return componentCount(sub) > base;
    })
    .map((v) => v.id);
}

export function bruteForceBridges(g: Graph): EdgeId[] {
  const base = componentCount(g);
  return g.edges
    .filter((e) => {
      const sub = { ...g, edges: g.edges.filter((x) => x.id !== e.id) };
      return componentCount(sub) > base;
    })
    .map((e) => e.id);
}
