// 匹配（第 5 章）：极大匹配、一般图最大匹配（Edmonds 开花算法）、二分图最大匹配（Kuhn 增广路），
// 以及互动实验用的增广路查找与严格校验。
// 所有步骤都由真实算法产生：每一步都带完整的顶点/边标记与变量表，任意一步都可独立渲染与重放。
import { compareLabel, type EdgeId, type Graph, type VertexId } from '../graph';
import type { AlgorithmRun, MarkRole, Step, StepState } from '../steps';

// ---------------------------------------------------------------------------
// 结果类型
// ---------------------------------------------------------------------------

export interface Augmentation {
  /** 翻转前的匹配（按图中边的顺序） */
  before: EdgeId[];
  /** 增广路：从一个未匹配端点到另一个未匹配端点的边序列 */
  path: EdgeId[];
  /** 增广路经过的顶点序列（与 path 首尾相接） */
  vertices: VertexId[];
  /** 翻转后的匹配 */
  after: EdgeId[];
}

export interface BlossomInfo {
  /** 花的基点（缩点后代表的顶点） */
  base: VertexId;
  /** 花内顶点 */
  vertices: VertexId[];
}

export interface MaximalMatchingResult {
  matching: EdgeId[];
  matched: VertexId[];
  size: number;
  /** 按稳定边序考察过的边 */
  considered: EdgeId[];
  /** 被拒绝的边及原因 */
  rejected: { edge: EdgeId; reason: string }[];
}

export interface MaxMatchingResult {
  matching: EdgeId[];
  matched: VertexId[];
  size: number;
  /** 每次增广用到的增广路（对应 augmentations[i].before 下的匹配） */
  augmentingPaths: EdgeId[][];
  augmentations: Augmentation[];
  /** 搜索过程中缩掉的奇圈（花） */
  blossoms: BlossomInfo[];
}

export interface BipartiteMatchingResult {
  /** 图不是二分图时为 false：此时 matching 无意义 */
  available: boolean;
  bipartite: boolean;
  reason?: string;
  coloring: Record<VertexId, number>;
  /** 非二分图时给出的一个奇圈（顶点序列） */
  oddCycle: VertexId[];
  oddCycleEdges: EdgeId[];
  matching: EdgeId[];
  matched: VertexId[];
  size: number;
  augmentingPaths: EdgeId[][];
  augmentations: Augmentation[];
}

export interface AugmentingPathResult {
  found: boolean;
  edges: EdgeId[];
  vertices: VertexId[];
  matchingSize: number;
  reason?: string;
}

export interface AugmentingPathValidation {
  ok: boolean;
  reason: string;
  /** 路径成功定向时的顶点序列（顶点 ID）；失败时为空 */
  vertices: VertexId[];
}

// ---------------------------------------------------------------------------
// 伪代码与前提
// ---------------------------------------------------------------------------

export const MAXIMAL_MATCHING_PSEUDOCODE = [
  'M ← ∅（空匹配）',
  'for 图中的每条边 e = (u,v)（按稳定边序）:',
  '  if e 是自环: 跳过（自环无法与任何边配对）',
  '  if u 与 v 都未匹配:',
  '    把 e 加入 M',
  '  else: 丢弃 e（它的某个端点已被占用）',
  '返回 M：所有边都检查过，没有任何边还能加入，所以 M 是极大匹配',
];

export const MAXIMAL_MATCHING_PRECONDITIONS = [
  '无向图；若有向图会忽略弧的方向，按无向图处理',
  '稳定边序 = 图中边的存储顺序（新增的边排在最后），保证结果可复现',
  '自环不会进入匹配：一条边不能把同一个顶点占用两次',
  '重边可以出现：同一对顶点之间的多条边最多只有一条进入匹配',
  '贪心只保证「极大」（不能再加边），不保证「最大」（边数最多）',
];

export const MAX_MATCHING_PSEUDOCODE = [
  'M ← ∅',
  'repeat:',
  '  for 每个未匹配顶点 r（按顶点顺序）:',
  '    从 r 出发做交错树 BFS：队列 Q ← {r}',
  '    while Q 非空:',
  '      取出队首 v，对 v 的每个邻点 to:',
  '        if v 与 to 在同一朵花里 或 (v,to) 是匹配边: 跳过',
  '        if to 是偶层顶点（to = r，或 to 的配偶已在树中）:',
  '          找到奇圈（花）：求 v 与 to 的最近公共花根 b，把花缩成一个超顶点',
  '        else: p[to] ← v',
  '          if to 未匹配: 找到增广路，结束本次搜索',
  '          else: 把 to 的配偶加入队列 Q',
  '    if 找到增广路: 沿路翻转（路上的匹配边移出、非匹配边加入）',
  '  if 本轮没有任何顶点找到增广路: 结束（M 已是最大匹配，Berge 定理）',
];

export const MAX_MATCHING_PRECONDITIONS = [
  '无向图；若有向图会忽略弧的方向，按无向图处理',
  '自环不会进入匹配；重边可以出现（同一对顶点最多一条进入匹配）',
  '邻接顺序按邻点标签升序（同标签按边 ID），保证结果可复现',
  '一般图需要开花算法：奇圈会让朴素的交错树搜索漏掉增广路',
  '复杂度 O(V·E) 量级（每次搜索 O(E)，每个顶点至多参与一次成功增广）',
];

export const BIPARTITE_MATCHING_PSEUDOCODE = [
  '二染色检查：用 BFS 给每个连通分支染色',
  '  取出队首 u，对 u 的每个邻点 v:',
  '    if v 是自环端点 或 color[v] = color[u]: 找到奇圈，不是二分图，终止',
  '    if v 未染色: color[v] ← 1 - color[u]; parent[v] ← u; 入队',
  'Kuhn 增广：对左部（color = 0）每个未匹配顶点 u:',
  '  try(u): 对 u 的每个右部邻点 v:',
  '    if v 本次已访问: 跳过',
  '    if v 未匹配 或 try(match[v]) 成功:',
  '      匹配 (u,v)，返回成功',
  '    返回失败',
  '全部结束后得到最大匹配（与一般图最大匹配等大）',
];

export const BIPARTITE_MATCHING_PRECONDITIONS = [
  '要求图是二分图：先做二染色检查，不是二分图时直接报告奇圈',
  '自环是长度为 1 的奇圈，因此含自环的图不是二分图',
  '无向图；若有向图会忽略弧的方向，按无向图处理',
  '邻接顺序按邻点标签升序，保证结果可复现',
];

export const FIND_AUGMENTING_PATH_PSEUDOCODE = [
  'M ← 给定匹配；把所有未匹配顶点依次作为根',
  '从根 r 出发做交错树搜索（一般图用开花算法处理奇圈）',
  '若搜索到另一个未匹配顶点: 沿 p[] 回溯得到一条 M 增广路，返回',
  '若该根搜索失败: 换下一个未匹配顶点重试',
  '所有未匹配顶点都失败: 不存在 M 增广路',
];

export const FIND_AUGMENTING_PATH_PRECONDITIONS = [
  '给定匹配必须合法：边存在、每个顶点至多属于一条匹配边、无自环',
  '无向图；若有向图会忽略弧的方向，按无向图处理',
  '一般图用开花算法找增广路，因此结果对任意图都正确',
  '找到的路径只是「一条」增广路，不一定唯一',
];

// ---------------------------------------------------------------------------
// 索引与邻接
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

interface Nb {
  to: number;
  edge: EdgeId;
}

/**
 * 无向邻接表：忽略弧的方向；自环只在自身邻接表里出现一次。
 * 顺序与 graph.ts 的 adjacency() 一致（邻点标签升序，同标签按边 ID）。
 */
function buildAdjacency(g: Graph, ix: Indexed): Nb[][] {
  const adj: Nb[][] = ix.ids.map(() => []);
  for (const e of g.edges) {
    const a = ix.idx.get(e.u);
    const b = ix.idx.get(e.v);
    if (a === undefined || b === undefined) continue;
    adj[a].push({ to: b, edge: e.id });
    if (a !== b) adj[b].push({ to: a, edge: e.id });
  }
  const label = (i: number) => ix.labelOf.get(ix.ids[i]) ?? ix.ids[i];
  for (const list of adj) {
    list.sort((x, y) => {
      const c = compareLabel(label(x.to), label(y.to));
      return c !== 0 ? c : x.edge < y.edge ? -1 : x.edge > y.edge ? 1 : 0;
    });
  }
  return adj;
}

function edgeLabel(g: Graph, ix: Indexed, eid: EdgeId): string {
  const e = g.edges.find((x) => x.id === eid);
  if (!e) return eid;
  const a = ix.idx.get(e.u);
  const b = ix.idx.get(e.v);
  const an = a === undefined ? e.u : ix.labelOf.get(e.u) ?? e.u;
  const bn = b === undefined ? e.v : ix.labelOf.get(e.v) ?? e.v;
  return `${an}–${bn}`;
}

// ---------------------------------------------------------------------------
// 匹配状态
// ---------------------------------------------------------------------------

interface MatchState {
  /** 顶点下标 → 配偶顶点下标，-1 表示未匹配 */
  match: number[];
  mateEdge: (EdgeId | null)[];
  edgeSet: Set<EdgeId>;
}

function emptyMatchState(n: number): MatchState {
  return {
    match: new Array<number>(n).fill(-1),
    mateEdge: new Array<EdgeId | null>(n).fill(null),
    edgeSet: new Set<EdgeId>(),
  };
}

function matchingToState(
  g: Graph,
  ix: Indexed,
  matching: EdgeId[],
): { state: MatchState; error?: string } {
  const state = emptyMatchState(ix.ids.length);
  const edgeMap = new Map(g.edges.map((e) => [e.id, e] as const));
  const seen = new Set<EdgeId>();
  for (const eid of matching) {
    if (seen.has(eid)) return { state, error: `边 ${eid} 在匹配中重复出现` };
    seen.add(eid);
    const e = edgeMap.get(eid);
    if (!e) return { state, error: `边 ${eid} 不存在于图中` };
    const a = ix.idx.get(e.u);
    const b = ix.idx.get(e.v);
    if (a === undefined || b === undefined) return { state, error: `边 ${eid} 引用了不存在的顶点` };
    if (a === b) return { state, error: `自环 ${eid} 不能进入匹配` };
    if (state.match[a] !== -1 || state.match[b] !== -1) {
      return { state, error: `边 ${eid} 与已有匹配边共用端点` };
    }
    state.match[a] = b;
    state.match[b] = a;
    state.mateEdge[a] = eid;
    state.mateEdge[b] = eid;
    state.edgeSet.add(eid);
  }
  return { state };
}

function matchingInOrder(g: Graph, state: MatchState): EdgeId[] {
  return g.edges.filter((e) => state.edgeSet.has(e.id)).map((e) => e.id);
}

function matchedVertices(ix: Indexed, state: MatchState): VertexId[] {
  return ix.ids.filter((_, i) => state.match[i] !== -1);
}

/** 沿增广路翻转：先移出路径上的匹配边，再加入路径上的非匹配边（顺序很关键）。 */
function flipAlong(g: Graph, ix: Indexed, state: MatchState, pathEdges: EdgeId[]): void {
  const edgeMap = new Map(g.edges.map((e) => [e.id, e] as const));
  const remove = (eid: EdgeId) => {
    const e = edgeMap.get(eid);
    if (!e) return;
    const a = ix.idx.get(e.u)!;
    const b = ix.idx.get(e.v)!;
    state.edgeSet.delete(eid);
    state.match[a] = -1;
    state.match[b] = -1;
    state.mateEdge[a] = null;
    state.mateEdge[b] = null;
  };
  const add = (eid: EdgeId) => {
    const e = edgeMap.get(eid);
    if (!e) return;
    const a = ix.idx.get(e.u)!;
    const b = ix.idx.get(e.v)!;
    state.edgeSet.add(eid);
    state.match[a] = b;
    state.match[b] = a;
    state.mateEdge[a] = eid;
    state.mateEdge[b] = eid;
  };
  // 先记录哪些边要移出、哪些要加入，再统一执行：
  // 若边移出后再判断「是否在匹配中」，刚移出的边会被错误地重新加入。
  const toRemove = pathEdges.filter((eid) => state.edgeSet.has(eid));
  const toAdd = pathEdges.filter((eid) => !state.edgeSet.has(eid));
  for (const eid of toRemove) remove(eid);
  for (const eid of toAdd) add(eid);
}

// ---------------------------------------------------------------------------
// 步骤快照
// ---------------------------------------------------------------------------

interface Overlay {
  pathEdges?: EdgeId[];
  pathVertices?: VertexId[];
  root?: number;
  blossom?: number[];
  queue?: number[];
  rejected?: EdgeId[];
}

type Snapshot = {
  vertexMarks: Record<VertexId, MarkRole[]>;
  edgeMarks: Record<EdgeId, MarkRole[]>;
  vertexLabels: Record<VertexId, string>;
  edgeLabels: Record<EdgeId, string>;
  state: StepState;
};

type PushFn = (
  step: Omit<Step, 'vertexMarks' | 'edgeMarks' | 'vertexLabels' | 'edgeLabels' | 'state'>,
  overlay?: Overlay,
  note?: string,
) => void;

function makeSnapshotter(g: Graph, ix: Indexed, state: MatchState): (o?: Overlay) => Snapshot {
  const n = ix.ids.length;
  const nm = (i: number) => ix.labelOf.get(ix.ids[i]) ?? ix.ids[i];
  const en = (eid: EdgeId) => edgeLabel(g, ix, eid);

  return (o: Overlay = {}) => {
    const edgeMarks: Record<EdgeId, MarkRole[]> = {};
    for (const e of g.edges) edgeMarks[e.id] = [state.edgeSet.has(e.id) ? 'matched' : 'unmatched'];
    for (const eid of o.pathEdges ?? []) {
      const list = edgeMarks[eid] ?? [];
      if (!list.includes('path')) edgeMarks[eid] = [...list, 'path'];
    }
    for (const eid of o.rejected ?? []) {
      const list = edgeMarks[eid] ?? [];
      if (!list.includes('conflict')) edgeMarks[eid] = [...list, 'conflict'];
    }

    const vertexMarks: Record<VertexId, MarkRole[]> = {};
    const vertexLabels: Record<VertexId, string> = {};
    for (let i = 0; i < n; i++) {
      const id = ix.ids[i];
      const roles: MarkRole[] = [state.match[i] === -1 ? 'unmatched' : 'matched'];
      if (o.root === i) roles.push('current');
      if (o.blossom?.includes(i)) roles.push('highlight');
      if (o.pathVertices?.includes(id)) roles.push('path');
      vertexMarks[id] = roles;
      vertexLabels[id] = state.match[i] === -1 ? '未匹配' : `配 ${nm(state.match[i])}`;
    }

    const rows = ix.ids.map((id, i) => ({
      key: id,
      cells: [
        { value: nm(i) },
        { value: state.match[i] === -1 ? '—' : nm(state.match[i]) },
        { value: state.mateEdge[i] ? en(state.mateEdge[i]!) : '—' },
        { value: state.match[i] === -1 ? '未匹配' : '已匹配', changed: o.root === i },
      ],
    }));

    const st: StepState = {
      vars: [
        { name: '匹配数 |M|', value: String(state.edgeSet.size) },
        {
          name: '当前匹配',
          value: matchingInOrder(g, state)
            .map(en)
            .join(', ') || '∅',
        },
      ],
      table: { headers: ['顶点', '配偶', '匹配边', '状态'], rows },
      queue: o.queue ? o.queue.map(nm) : undefined,
    };
    return { vertexMarks, edgeMarks, vertexLabels, edgeLabels: {}, state: st };
  };
}

// ---------------------------------------------------------------------------
// Edmonds 开花搜索
// ---------------------------------------------------------------------------

interface SearchEvent {
  type: 'start' | 'tree-edge' | 'blossom' | 'found' | 'fail';
  root: number;
  queue: number[];
  v?: number;
  to?: number;
  edge?: EdgeId;
  mate?: number;
  curbase?: number;
  members?: number[];
}

interface SearchOutcome {
  found: boolean;
  end: number;
  p: number[];
  events: SearchEvent[];
}

/**
 * 从未匹配顶点 root 出发做交错树 BFS（开花算法）。
 * 找到增广路时返回终点 end 与父指针数组 p；否则 found = false。
 */
function searchAugmentingPath(root: number, n: number, adj: Nb[][], match: number[]): SearchOutcome {
  const p = new Array<number>(n).fill(-1);
  const base = new Array<number>(n);
  for (let i = 0; i < n; i++) base[i] = i;
  const used = new Array<boolean>(n).fill(false);
  const inBlossom = new Array<boolean>(n).fill(false);
  const events: SearchEvent[] = [];
  const queue: number[] = [root];
  used[root] = true;
  events.push({ type: 'start', root, queue: [...queue] });

  const lca = (a: number, b: number): number => {
    const seen = new Array<boolean>(n).fill(false);
    let x = a;
    for (;;) {
      x = base[x];
      seen[x] = true;
      if (match[x] === -1) break;
      x = p[match[x]];
    }
    let y = b;
    for (;;) {
      y = base[y];
      if (seen[y]) return y;
      y = p[match[y]];
    }
  };

  const markPath = (v: number, b: number, child: number) => {
    while (base[v] !== b) {
      inBlossom[base[v]] = true;
      inBlossom[base[match[v]]] = true;
      p[v] = child;
      child = match[v];
      v = p[match[v]];
    }
  };

  while (queue.length) {
    const v = queue.shift()!;
    for (const { to, edge } of adj[v]) {
      if (base[v] === base[to] || match[v] === to) continue;
      if (to === root || (match[to] !== -1 && p[match[to]] !== -1)) {
        const curbase = lca(v, to);
        inBlossom.fill(false);
        markPath(v, curbase, to);
        markPath(to, curbase, v);
        const members: number[] = [];
        for (let i = 0; i < n; i++) {
          if (inBlossom[base[i]]) {
            base[i] = curbase;
            members.push(i);
            if (!used[i]) {
              used[i] = true;
              queue.push(i);
            }
          }
        }
        events.push({ type: 'blossom', root, queue: [...queue], v, to, edge, curbase, members });
      } else if (p[to] === -1) {
        p[to] = v;
        if (match[to] === -1) {
          events.push({ type: 'found', root, queue: [...queue], v, to, edge });
          return { found: true, end: to, p: [...p], events };
        }
        const m = match[to];
        used[m] = true;
        queue.push(m);
        events.push({ type: 'tree-edge', root, queue: [...queue], v, to, edge, mate: m });
      }
    }
  }
  events.push({ type: 'fail', root, queue: [] });
  return { found: false, end: -1, p: [...p], events };
}

/**
 * 由父指针数组还原增广路的顶点序列（从根到终点）。
 * 交错树里的路径是「根 →(非匹配边)→ 奇层顶点 →(匹配边)→ 偶层顶点 →(非匹配边)→ …」，
 * 所以每一步既要取 p[v]，也要取 p[v] 的配偶，缺一不可。
 */
function reconstructPath(end: number, p: number[], match: number[]): number[] {
  const path: number[] = [end];
  let v = end;
  for (let guard = 0; guard <= 2 * p.length + 2; guard++) {
    const pv = p[v];
    if (pv === undefined || pv < 0) break;
    path.push(pv);
    const nv = match[pv];
    if (nv === undefined || nv < 0) break;
    path.push(nv);
    v = nv;
  }
  return path.reverse();
}

/** 把顶点序列变成边序列：匹配边取当前匹配边，非匹配边取一条不在匹配中的边。 */
function pathEdgesOf(path: number[], state: MatchState, adj: Nb[][]): EdgeId[] | null {
  const out: EdgeId[] = [];
  for (let i = 0; i + 1 < path.length; i++) {
    const a = path[i];
    const b = path[i + 1];
    if (state.match[a] === b && state.mateEdge[a]) {
      out.push(state.mateEdge[a]!);
      continue;
    }
    const cand = adj[a].find((x) => x.to === b && !state.edgeSet.has(x.edge));
    if (cand) {
      out.push(cand.edge);
      continue;
    }
    const any = adj[a].find((x) => x.to === b);
    if (!any) return null;
    out.push(any.edge);
  }
  return out;
}

interface SearchLines {
  start: number;
  tree: number;
  blossom: number;
  found: number;
  fail: number;
}

interface BlossomRecord {
  baseIndex: number;
  memberIndices: number[];
}

function pushSearchSteps(
  push: PushFn,
  outcome: SearchOutcome,
  root: number,
  lines: SearchLines,
  nm: (i: number) => string,
  en: (eid: EdgeId) => string,
  opts: { skipFail?: boolean } = {},
): BlossomRecord[] {
  const blossoms: BlossomRecord[] = [];
  for (const ev of outcome.events) {
    if (ev.type === 'start') {
      push(
        {
          kind: 'search-start',
          codeLine: lines.start,
          title: `从未匹配顶点 ${nm(root)} 出发搜索增广路`,
          why: `以 ${nm(root)} 为根建立交错树：树根是未匹配顶点，往后「非匹配边」与「匹配边」严格交替。`,
        },
        { root, queue: ev.queue },
      );
    } else if (ev.type === 'tree-edge') {
      push(
        {
          kind: 'search-tree',
          codeLine: lines.tree,
          title: `沿非匹配边到达 ${nm(ev.to!)}`,
          why: `${nm(ev.to!)} 还没进入交错树，把它的配偶 ${nm(ev.mate!)} 放进队列——树上一层是匹配边，下一层又是未匹配边。`,
        },
        { root, queue: ev.queue },
      );
    } else if (ev.type === 'blossom') {
      const members = ev.members ?? [];
      push(
        {
          kind: 'blossom',
          codeLine: lines.blossom,
          title: `发现奇圈（花），基点 ${nm(ev.curbase!)}`,
          why:
            `边 ${en(ev.edge!)} 连接了交错树里的两个偶层顶点，闭合成一个奇圈。` +
            `圈内任一点到基点 ${nm(ev.curbase!)} 都有交替路，所以可以把整朵花缩成一个超顶点而不丢失任何增广路。`,
        },
        { root, blossom: members, queue: ev.queue },
      );
      blossoms.push({ baseIndex: ev.curbase ?? root, memberIndices: members });
    } else if (ev.type === 'found') {
      push(
        {
          kind: 'search-found',
          codeLine: lines.found,
          title: `搜索到未匹配顶点 ${nm(ev.to!)}`,
          why: `从 ${nm(root)} 出发交替走到未匹配顶点 ${nm(ev.to!)}，沿父指针回溯就得到一条增广路。`,
        },
        { root, queue: ev.queue },
      );
    } else if (ev.type === 'fail') {
      if (opts.skipFail) continue;
      push(
        {
          kind: 'search-fail',
          codeLine: lines.fail,
          title: `从 ${nm(root)} 出发没有增广路`,
          why: `交错树已经穷尽了 ${nm(root)} 所在的交错结构，仍然没有到达另一个未匹配顶点，所以不存在以 ${nm(root)} 为端点的增广路。`,
        },
        { root },
      );
    }
  }
  return blossoms;
}

// ---------------------------------------------------------------------------
// 极大匹配
// ---------------------------------------------------------------------------

export function runMaximalMatching(g: Graph): AlgorithmRun<MaximalMatchingResult> {
  const ix = indexGraph(g);
  const n = ix.ids.length;
  const state = emptyMatchState(n);
  const snap = makeSnapshotter(g, ix, state);
  const steps: Step[] = [];
  const nm = (i: number) => ix.labelOf.get(ix.ids[i]) ?? ix.ids[i];
  const en = (eid: EdgeId) => edgeLabel(g, ix, eid);
  const push: PushFn = (step, overlay, note) => {
    const s = snap(overlay);
    if (note) s.state.note = note;
    steps.push({ ...step, ...s });
  };

  const considered: EdgeId[] = [];
  const rejected: { edge: EdgeId; reason: string }[] = [];

  push({
    kind: 'init',
    codeLine: 1,
    title: '初始化',
    why: '匹配 M 为空：每条边都未匹配，每个顶点都未匹配。',
  });

  if (g.directed) {
    push({
      kind: 'note',
      codeLine: 1,
      title: '有向图按无向图处理',
      why: '匹配是无向概念：这里忽略弧的方向，把每条弧当作一条无向边。',
    });
  }

  for (const e of g.edges) {
    considered.push(e.id);
    const a = ix.idx.get(e.u);
    const b = ix.idx.get(e.v);
    if (a === undefined || b === undefined) continue;
    if (a === b) {
      const reason = `自环 ${en(e.id)} 的两个端点是同一个顶点，无法与任何边配对`;
      rejected.push({ edge: e.id, reason });
      push(
        {
          kind: 'reject',
          codeLine: 3,
          title: `跳过自环 ${en(e.id)}`,
          why: `${reason}，所以它永远不能进入匹配。`,
        },
        { rejected: [e.id] },
      );
      continue;
    }
    if (state.match[a] === -1 && state.match[b] === -1) {
      state.match[a] = b;
      state.match[b] = a;
      state.mateEdge[a] = e.id;
      state.mateEdge[b] = e.id;
      state.edgeSet.add(e.id);
      push(
        {
          kind: 'accept',
          codeLine: 5,
          title: `把边 ${en(e.id)} 加入匹配`,
          why: `${nm(a)} 与 ${nm(b)} 都还没被占用，加入 ${en(e.id)} 不会违反「每个顶点至多属于一条匹配边」。`,
        },
        {},
      );
    } else {
      const blocked = state.match[a] !== -1 ? a : b;
      const reason = `端点 ${nm(blocked)} 已被匹配边占用`;
      rejected.push({ edge: e.id, reason });
      push(
        {
          kind: 'reject',
          codeLine: 6,
          title: `丢弃边 ${en(e.id)}`,
          why: `${reason}；若再加入 ${en(e.id)}，${nm(blocked)} 会同时属于两条匹配边，匹配就不合法了。`,
        },
        { rejected: [e.id] },
      );
    }
  }

  const result: MaximalMatchingResult = {
    matching: matchingInOrder(g, state),
    matched: matchedVertices(ix, state),
    size: state.edgeSet.size,
    considered,
    rejected,
  };

  push({
    kind: 'done',
    codeLine: 7,
    title: '运行结束：得到极大匹配',
    why:
      `共考察 ${considered.length} 条边，选入 ${result.size} 条。` +
      `所有边都检查过，没有任何一条边的两个端点都未匹配，所以再也无法加入新边——这就是「极大」。` +
      `注意极大不等于最大：边数最多的匹配可能需要先撤销某条已选边。`,
  });

  return {
    steps,
    result,
    pseudocode: MAXIMAL_MATCHING_PSEUDOCODE,
    preconditions: MAXIMAL_MATCHING_PRECONDITIONS,
  };
}

// ---------------------------------------------------------------------------
// 一般图最大匹配（Edmonds 开花算法）
// ---------------------------------------------------------------------------

export function runMaxMatching(g: Graph): AlgorithmRun<MaxMatchingResult> {
  const ix = indexGraph(g);
  const n = ix.ids.length;
  const adj = buildAdjacency(g, ix);
  const state = emptyMatchState(n);
  const snap = makeSnapshotter(g, ix, state);
  const steps: Step[] = [];
  const nm = (i: number) => ix.labelOf.get(ix.ids[i]) ?? ix.ids[i];
  const en = (eid: EdgeId) => edgeLabel(g, ix, eid);
  const push: PushFn = (step, overlay, note) => {
    const s = snap(overlay);
    if (note) s.state.note = note;
    steps.push({ ...step, ...s });
  };

  const augmentations: Augmentation[] = [];
  const blossoms: BlossomInfo[] = [];
  const failedOnce = new Set<number>();

  push({
    kind: 'init',
    codeLine: 1,
    title: '初始化',
    why: '匹配 M 为空。按顶点顺序逐个从未匹配顶点出发找增广路，每找到一条就翻转一次，匹配数 +1。',
  });

  if (g.directed) {
    push({
      kind: 'note',
      codeLine: 1,
      title: '有向图按无向图处理',
      why: '匹配是无向概念：这里忽略弧的方向，把每条弧当作一条无向边。',
    });
  }

  const lines: SearchLines = { start: 4, tree: 12, blossom: 9, found: 11, fail: 14 };

  for (;;) {
    let augmentedInPass = false;
    for (let r = 0; r < n; r++) {
      if (state.match[r] !== -1) continue;
      const outcome = searchAugmentingPath(r, n, adj, state.match);
      const foundBlossoms = pushSearchSteps(push, outcome, r, lines, nm, en, {
        skipFail: failedOnce.has(r),
      });
      for (const b of foundBlossoms) {
        blossoms.push({
          base: ix.ids[b.baseIndex],
          vertices: b.memberIndices.map((i) => ix.ids[i]),
        });
      }
      if (!outcome.found) {
        failedOnce.add(r);
        continue;
      }
      const path = reconstructPath(outcome.end, outcome.p, state.match);
      const pe = pathEdgesOf(path, state, adj);
      if (!pe) {
        push({
          kind: 'search-fail',
          codeLine: 14,
          title: `从 ${nm(r)} 出发的搜索结果无法还原成路径`,
          why: '内部父指针与邻接表不一致（不应发生），本轮放弃该增广。',
        });
        failedOnce.add(r);
        continue;
      }
      const pathVertices = path.map((i) => ix.ids[i]);
      const before = matchingInOrder(g, state);
      const matchedCount = pe.filter((eid) => state.edgeSet.has(eid)).length;
      const freeCount = pe.length - matchedCount;

      push(
        {
          kind: 'augment-found',
          codeLine: 11,
          title: `找到增广路：${pe.map(en).join(' → ')}`,
          why:
            `路径长 ${pe.length}（奇数），${freeCount} 条非匹配边与 ${matchedCount} 条匹配边严格交替，` +
            `两个端点 ${nm(path[0])} 与 ${nm(path[path.length - 1])} 都未匹配——这正是 M 增广路的定义。`,
        },
        { pathEdges: pe, pathVertices, root: r },
      );

      flipAlong(g, ix, state, pe);
      const after = matchingInOrder(g, state);

      push(
        {
          kind: 'augment-flip',
          codeLine: 13,
          title: '沿增广路翻转匹配',
          why:
            `把路径上的 ${matchedCount} 条匹配边移出、把 ${freeCount} 条非匹配边加入。` +
            `翻转后路径上的每个顶点仍然只属于一条匹配边（端点各自换了一条新边），所以新集合仍是合法匹配。`,
        },
        { pathEdges: pe, pathVertices },
      );

      push(
        {
          kind: 'augment-done',
          codeLine: 13,
          title: `匹配数 ${before.length} → ${after.length}`,
          why:
            `路径上移出 ${matchedCount} 条、加入 ${freeCount} 条，净增 ${freeCount - matchedCount} = 1 条。` +
            `这就是增广路的作用：每找到一条，匹配数恰好 +1。`,
        },
        { pathEdges: pe, pathVertices },
      );

      augmentations.push({ before, path: pe, vertices: pathVertices, after });
      augmentedInPass = true;
    }
    if (!augmentedInPass) break;
  }

  const result: MaxMatchingResult = {
    matching: matchingInOrder(g, state),
    matched: matchedVertices(ix, state),
    size: state.edgeSet.size,
    augmentingPaths: augmentations.map((a) => a.path),
    augmentations,
    blossoms,
  };

  push({
    kind: 'done',
    codeLine: 14,
    title: '运行结束：得到最大匹配',
    why:
      `所有未匹配顶点都出发搜索过，没有任何一个还能找到增广路。` +
      `根据 Berge 定理，「不存在 M 增广路」等价于「M 是最大匹配」，所以 |M| = ${result.size} 已是最大值。`,
  });

  return {
    steps,
    result,
    pseudocode: MAX_MATCHING_PSEUDOCODE,
    preconditions: MAX_MATCHING_PRECONDITIONS,
  };
}

// ---------------------------------------------------------------------------
// 二分图最大匹配
// ---------------------------------------------------------------------------

interface ColorEvent {
  type: 'start' | 'color';
  u: number;
  v: number;
  edge?: EdgeId;
}

interface OddCycle {
  vertices: number[];
  edges: EdgeId[];
}

function buildOddCycle(
  u: number,
  v: number,
  closing: EdgeId,
  parentV: number[],
  parentE: (EdgeId | null)[],
): OddCycle {
  const ancU: number[] = [u];
  const edgeU: EdgeId[] = [];
  let a = u;
  while (parentV[a] !== -1) {
    edgeU.push(parentE[a]!);
    a = parentV[a];
    ancU.push(a);
  }
  const ancV: number[] = [v];
  const edgeV: EdgeId[] = [];
  let b = v;
  while (parentV[b] !== -1) {
    edgeV.push(parentE[b]!);
    b = parentV[b];
    ancV.push(b);
  }
  let i = ancU.length - 1;
  let j = ancV.length - 1;
  while (i >= 0 && j >= 0 && ancU[i] === ancV[j]) {
    i--;
    j--;
  }
  const lcaU = i + 1;
  const lcaV = j + 1;
  const vertices = [...ancU.slice(0, lcaU + 1), ...ancV.slice(0, lcaV).reverse()];
  const edges = [...edgeU.slice(0, lcaU), ...edgeV.slice(0, lcaV).reverse(), closing];
  return { vertices, edges };
}

function twoColor(g: Graph, ix: Indexed, adj: Nb[][]): {
  bipartite: boolean;
  color: number[];
  events: ColorEvent[];
  oddCycle: OddCycle | null;
} {
  const n = ix.ids.length;
  const color = new Array<number>(n).fill(-1);
  const parentV = new Array<number>(n).fill(-1);
  const parentE = new Array<EdgeId | null>(n).fill(null);
  const events: ColorEvent[] = [];
  for (let s = 0; s < n; s++) {
    if (color[s] !== -1) continue;
    color[s] = 0;
    const queue = [s];
    events.push({ type: 'start', u: s, v: s });
    while (queue.length) {
      const u = queue.shift()!;
      for (const { to: v, edge } of adj[u]) {
        if (v === u) {
          return { bipartite: false, color, events, oddCycle: { vertices: [u], edges: [edge] } };
        }
        if (color[v] === -1) {
          color[v] = 1 - color[u];
          parentV[v] = u;
          parentE[v] = edge;
          queue.push(v);
          events.push({ type: 'color', u, v, edge });
        } else if (color[v] === color[u]) {
          return {
            bipartite: false,
            color,
            events,
            oddCycle: buildOddCycle(u, v, edge, parentV, parentE),
          };
        }
      }
    }
  }
  return { bipartite: true, color, events, oddCycle: null };
}

export function runBipartiteMatching(g: Graph): AlgorithmRun<BipartiteMatchingResult> {
  const ix = indexGraph(g);
  const n = ix.ids.length;
  const adj = buildAdjacency(g, ix);
  const state = emptyMatchState(n);
  const snap = makeSnapshotter(g, ix, state);
  const steps: Step[] = [];
  const nm = (i: number) => ix.labelOf.get(ix.ids[i]) ?? ix.ids[i];
  const en = (eid: EdgeId) => edgeLabel(g, ix, eid);
  const push: PushFn = (step, overlay, note) => {
    const s = snap(overlay);
    if (note) s.state.note = note;
    steps.push({ ...step, ...s });
  };

  const coloring = twoColor(g, ix, adj);
  const coloringRecord: Record<VertexId, number> = {};
  ix.ids.forEach((id, i) => {
    coloringRecord[id] = coloring.color[i] === -1 ? 0 : coloring.color[i];
  });

  push({
    kind: 'init',
    codeLine: 1,
    title: '开始二染色检查',
    why: '二分图等价于「可以用两种颜色给顶点染色，使每条边的两端颜色不同」。先证明这个前提，再谈匹配。',
  });

  for (const ev of coloring.events) {
    if (ev.type === 'start') {
      push({
        kind: 'color-start',
        codeLine: 1,
        title: `新连通分支：${nm(ev.u)} 染成 0（归入左部）`,
        why: `${nm(ev.u)} 还没有颜色，作为该分支的起点染成 0；其余颜色由它逐层推出。`,
      });
    } else {
      push({
        kind: 'color',
        codeLine: 4,
        title: `${nm(ev.v)} 染成 ${coloring.color[ev.v]}`,
        why: `${nm(ev.v)} 与 ${nm(ev.u)} 相邻，而 ${nm(ev.u)} 是 ${coloring.color[ev.u]}，所以 ${nm(ev.v)} 必须是 ${coloring.color[ev.v]}。`,
      });
    }
  }

  if (!coloring.bipartite) {
    const cyc = coloring.oddCycle!;
    const cycIds = cyc.vertices.map((i) => ix.ids[i]);
    const reason =
      cyc.vertices.length === 1
        ? `顶点 ${nm(cyc.vertices[0])} 上有自环，自环是长度为 1 的奇圈，所以图不是二分图。`
        : `存在奇圈 ${cyc.vertices.map(nm).join(' – ')} – ${nm(cyc.vertices[0])}，` +
          `奇圈无法二染色，所以图不是二分图。`;
    push(
      {
        kind: 'not-bipartite',
        codeLine: 3,
        title: '图不是二分图，算法终止',
        why:
          `${reason}` +
          `二分图最大匹配依赖「左部只连右部」的结构；一般图请改用开花算法（runMaxMatching）。`,
      },
      { pathEdges: cyc.edges, pathVertices: cycIds },
    );
    const result: BipartiteMatchingResult = {
      available: false,
      bipartite: false,
      reason,
      coloring: coloringRecord,
      oddCycle: cycIds,
      oddCycleEdges: cyc.edges,
      matching: [],
      matched: [],
      size: 0,
      augmentingPaths: [],
      augmentations: [],
    };
    push({
      kind: 'done',
      codeLine: 3,
      title: '运行结束：不可用',
      why: reason,
    });
    return {
      steps,
      result,
      pseudocode: BIPARTITE_MATCHING_PSEUDOCODE,
      preconditions: BIPARTITE_MATCHING_PRECONDITIONS,
    };
  }

  const left: number[] = [];
  for (let i = 0; i < n; i++) if (coloring.color[i] === 0) left.push(i);

  push({
    kind: 'bipartite-ok',
    codeLine: 5,
    title: `二分性成立：左部 ${left.length} 个顶点`,
    why: `染色完成且没有冲突，图是二分图。左部（颜色 0）共 ${left.length} 个顶点，接下来对它们逐个做 Kuhn 增广。`,
  });

  const augmentations: Augmentation[] = [];

  for (const u0 of left) {
    if (state.match[u0] !== -1) continue;
    const used = new Set<number>();
    const via = new Map<number, { prev: number; edge: EdgeId }>();

    const tryKuhn = (u: number): number | null => {
      for (const { to: v, edge } of adj[u]) {
        if (v === u) continue;
        if (coloring.color[v] === coloring.color[u]) continue;
        if (used.has(v)) continue;
        used.add(v);
        via.set(v, { prev: u, edge });
        if (state.match[v] === -1) return v;
        const w = state.match[v];
        via.set(w, { prev: v, edge: state.mateEdge[v]! });
        const res = tryKuhn(w);
        if (res !== null) return res;
      }
      return null;
    };

    push({
      kind: 'kuhn-start',
      codeLine: 5,
      title: `尝试从左部顶点 ${nm(u0)} 出发增广`,
      why: `${nm(u0)} 目前未匹配。Kuhn 的思路：沿非匹配边走到右部顶点 v；若 v 已匹配，就「借道」它的配偶继续往下找。`,
    });

    const found = tryKuhn(u0);
    if (found === null) {
      push({
        kind: 'kuhn-fail',
        codeLine: 10,
        title: `从 ${nm(u0)} 出发没有增广路`,
        why: `${nm(u0)} 能到达的右部顶点都已匹配，且它们的配偶也再走不通，所以不存在以 ${nm(u0)} 为端点的增广路。`,
      });
      continue;
    }

    const edgeList: EdgeId[] = [];
    const vertList: number[] = [];
    let cur = found;
    let guard = 0;
    while (cur !== u0 && guard++ <= n + 1) {
      const info = via.get(cur);
      if (!info) break;
      edgeList.push(info.edge);
      vertList.push(cur);
      cur = info.prev;
    }
    vertList.push(u0);
    edgeList.reverse();
    vertList.reverse();

    const pathVertices = vertList.map((i) => ix.ids[i]);
    const before = matchingInOrder(g, state);
    const matchedCount = edgeList.filter((eid) => state.edgeSet.has(eid)).length;
    const freeCount = edgeList.length - matchedCount;

    push(
      {
        kind: 'kuhn-found',
        codeLine: 8,
        title: `找到增广路：${edgeList.map(en).join(' → ')}`,
        why:
          `路径长 ${edgeList.length}（奇数），非匹配边与匹配边严格交替，两个端点 ${nm(vertList[0])} 与 ${nm(vertList[vertList.length - 1])} 都未匹配。`,
      },
      { pathEdges: edgeList, pathVertices, root: u0 },
    );

    flipAlong(g, ix, state, edgeList);
    const after = matchingInOrder(g, state);

    push(
      {
        kind: 'kuhn-flip',
        codeLine: 9,
        title: '沿增广路翻转匹配',
        why: `移出 ${matchedCount} 条匹配边、加入 ${freeCount} 条非匹配边，每个顶点仍只属于一条匹配边。`,
      },
      { pathEdges: edgeList, pathVertices },
    );
    push(
      {
        kind: 'kuhn-done',
        codeLine: 9,
        title: `匹配数 ${before.length} → ${after.length}`,
        why: `净增 ${freeCount - matchedCount} = 1 条：每条增广路让匹配数恰好 +1。`,
      },
      { pathEdges: edgeList, pathVertices },
    );

    augmentations.push({ before, path: edgeList, vertices: pathVertices, after });
  }

  const result: BipartiteMatchingResult = {
    available: true,
    bipartite: true,
    coloring: coloringRecord,
    oddCycle: [],
    oddCycleEdges: [],
    matching: matchingInOrder(g, state),
    matched: matchedVertices(ix, state),
    size: state.edgeSet.size,
    augmentingPaths: augmentations.map((a) => a.path),
    augmentations,
  };

  push({
    kind: 'done',
    codeLine: 11,
    title: '运行结束：得到二分图最大匹配',
    why: `所有左部顶点都处理完毕，|M| = ${result.size}。二分图上 Kuhn 增广与一般图开花算法得到的最大匹配大小相同。`,
  });

  return {
    steps,
    result,
    pseudocode: BIPARTITE_MATCHING_PSEUDOCODE,
    preconditions: BIPARTITE_MATCHING_PRECONDITIONS,
  };
}

// ---------------------------------------------------------------------------
// 找一条 M 增广路
// ---------------------------------------------------------------------------

export function findAugmentingPath(g: Graph, matching: EdgeId[]): AlgorithmRun<AugmentingPathResult> {
  const ix = indexGraph(g);
  const n = ix.ids.length;
  const adj = buildAdjacency(g, ix);
  const { state, error } = matchingToState(g, ix, matching);
  const snap = makeSnapshotter(g, ix, state);
  const steps: Step[] = [];
  const nm = (i: number) => ix.labelOf.get(ix.ids[i]) ?? ix.ids[i];
  const en = (eid: EdgeId) => edgeLabel(g, ix, eid);
  const push: PushFn = (step, overlay, note) => {
    const s = snap(overlay);
    if (note) s.state.note = note;
    steps.push({ ...step, ...s });
  };

  push({
    kind: 'init',
    codeLine: 1,
    title: '载入给定匹配',
    why: `给定匹配共 ${state.edgeSet.size} 条边；下面从未匹配顶点出发找一条 M 增广路。`,
  });

  if (error) {
    const result: AugmentingPathResult = {
      found: false,
      edges: [],
      vertices: [],
      matchingSize: 0,
      reason: `给定的匹配不合法：${error}`,
    };
    push({
      kind: 'invalid',
      codeLine: 1,
      title: '给定的匹配不合法',
      why: `${error}。增广路是相对合法匹配定义的，请先修正匹配。`,
    });
    return {
      steps,
      result,
      pseudocode: FIND_AUGMENTING_PATH_PSEUDOCODE,
      preconditions: FIND_AUGMENTING_PATH_PRECONDITIONS,
    };
  }

  const lines: SearchLines = { start: 2, tree: 2, blossom: 2, found: 3, fail: 4 };

  for (let r = 0; r < n; r++) {
    if (state.match[r] !== -1) continue;
    const outcome = searchAugmentingPath(r, n, adj, state.match);
    pushSearchSteps(push, outcome, r, lines, nm, en);
    if (!outcome.found) continue;
    const path = reconstructPath(outcome.end, outcome.p, state.match);
    const pe = pathEdgesOf(path, state, adj);
    if (!pe) continue;
    const pathVertices = path.map((i) => ix.ids[i]);
    push(
      {
        kind: 'found',
        codeLine: 3,
        title: `找到 M 增广路：${pe.map(en).join(' → ')}`,
        why:
          `路径长 ${pe.length}（奇数），两端 ${nm(path[0])} 与 ${nm(path[path.length - 1])} 都未匹配，边严格交替；` +
          `翻转后匹配数将从 ${state.edgeSet.size} 变成 ${state.edgeSet.size + 1}。`,
      },
      { pathEdges: pe, pathVertices, root: r },
    );
    const result: AugmentingPathResult = {
      found: true,
      edges: pe,
      vertices: pathVertices,
      matchingSize: state.edgeSet.size,
    };
    return {
      steps,
      result,
      pseudocode: FIND_AUGMENTING_PATH_PSEUDOCODE,
      preconditions: FIND_AUGMENTING_PATH_PRECONDITIONS,
    };
  }

  const result: AugmentingPathResult = {
    found: false,
    edges: [],
    vertices: [],
    matchingSize: state.edgeSet.size,
    reason: '所有未匹配顶点都出发搜索过，没有任何一个能到达另一个未匹配顶点：不存在 M 增广路。',
  };
  push({
    kind: 'done',
    codeLine: 5,
    title: '不存在 M 增广路',
    why: `所有未匹配顶点都搜索失败。根据 Berge 定理，当前匹配（|M| = ${state.edgeSet.size}）已是最大匹配。`,
  });
  return {
    steps,
    result,
    pseudocode: FIND_AUGMENTING_PATH_PSEUDOCODE,
    preconditions: FIND_AUGMENTING_PATH_PRECONDITIONS,
  };
}

// ---------------------------------------------------------------------------
// 严格校验学生选出的增广路
// ---------------------------------------------------------------------------

function orientPath(g: Graph, ix: Indexed, edges: EdgeId[]): number[] | null {
  const edgeMap = new Map(g.edges.map((e) => [e.id, e] as const));
  const first = edgeMap.get(edges[0]);
  if (!first) return null;
  const a0 = ix.idx.get(first.u);
  const b0 = ix.idx.get(first.v);
  if (a0 === undefined || b0 === undefined || a0 === b0) return null;
  for (const start of [a0, b0]) {
    const other = start === a0 ? b0 : a0;
    const vertices = [start, other];
    let cur = other;
    let ok = true;
    for (let i = 1; i < edges.length; i++) {
      const e = edgeMap.get(edges[i]);
      if (!e) {
        ok = false;
        break;
      }
      const a = ix.idx.get(e.u);
      const b = ix.idx.get(e.v);
      if (a === undefined || b === undefined) {
        ok = false;
        break;
      }
      let nxt = -1;
      if (a === cur) nxt = b;
      else if (b === cur) nxt = a;
      if (nxt === -1 || vertices.includes(nxt)) {
        ok = false;
        break;
      }
      vertices.push(nxt);
      cur = nxt;
    }
    if (ok) return vertices;
  }
  return null;
}

export function validateAugmentingPath(
  g: Graph,
  matching: EdgeId[],
  pathEdges: EdgeId[],
): AugmentingPathValidation {
  const ix = indexGraph(g);
  const { state, error } = matchingToState(g, ix, matching);
  if (error) {
    return { ok: false, reason: `给定的匹配不合法：${error}。`, vertices: [] };
  }
  if (pathEdges.length === 0) {
    return { ok: false, reason: '路径为空：增广路至少要有一条边。', vertices: [] };
  }
  const edgeMap = new Map(g.edges.map((e) => [e.id, e] as const));
  const seen = new Set<EdgeId>();
  for (const eid of pathEdges) {
    if (seen.has(eid)) {
      return { ok: false, reason: `边 ${eid} 在路径中重复出现：增广路必须是简单路径。`, vertices: [] };
    }
    seen.add(eid);
    const e = edgeMap.get(eid);
    if (!e) return { ok: false, reason: `路径中的边 ${eid} 不存在于图中。`, vertices: [] };
    if (e.u === e.v) {
      return { ok: false, reason: `路径中的边 ${eid} 是自环：自环不能出现在增广路里。`, vertices: [] };
    }
  }

  const verts = orientPath(g, ix, pathEdges);
  if (!verts) {
    return {
      ok: false,
      reason: '这些边无法首尾相接成一条简单路径（相邻边必须共用端点，且顶点不能重复）。',
      vertices: [],
    };
  }
  const ids = verts.map((i) => ix.ids[i]);
  const nm = (i: number) => ix.labelOf.get(ix.ids[i]) ?? ix.ids[i];

  for (let i = 0; i < pathEdges.length; i++) {
    const inM = state.edgeSet.has(pathEdges[i]);
    if (i % 2 === 0 && inM) {
      return {
        ok: false,
        reason: `第 ${i + 1} 条边 ${pathEdges[i]} 已经是匹配边：增广路必须以非匹配边开头，并与匹配边严格交替。`,
        vertices: ids,
      };
    }
    if (i % 2 === 1 && !inM) {
      return {
        ok: false,
        reason: `第 ${i + 1} 条边 ${pathEdges[i]} 不是匹配边：增广路必须以非匹配边开头，并与匹配边严格交替。`,
        vertices: ids,
      };
    }
  }

  const a = verts[0];
  const b = verts[verts.length - 1];
  if (state.match[a] !== -1) {
    return {
      ok: false,
      reason: `端点 ${nm(a)} 已被匹配边占用：增广路的两个端点必须都未匹配。`,
      vertices: ids,
    };
  }
  if (state.match[b] !== -1) {
    return {
      ok: false,
      reason: `端点 ${nm(b)} 已被匹配边占用：增广路的两个端点必须都未匹配。`,
      vertices: ids,
    };
  }

  return {
    ok: true,
    reason:
      `是一条 M 增广路：共 ${pathEdges.length} 条边（奇数），从 ${nm(a)} 到 ${nm(b)}，` +
      `边严格交替且两个端点都未匹配；翻转后匹配数 +1。`,
    vertices: ids,
  };
}

// ---------------------------------------------------------------------------
// 完美匹配判定
// ---------------------------------------------------------------------------

/** 完美匹配：合法匹配，且覆盖图中每一个顶点。 */
export function isPerfectMatching(g: Graph, matching: EdgeId[]): boolean {
  const ix = indexGraph(g);
  const { state, error } = matchingToState(g, ix, matching);
  if (error) return false;
  return state.match.every((m) => m !== -1);
}
