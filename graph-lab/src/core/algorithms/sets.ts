// 第 8 章：边的独立/覆盖/支配与顶点的独立/覆盖/支配。
// 教材记号：边独立数 α′(G)、边覆盖数 β′(G)、边支配数 γ′(G)；点独立数 α(G)、点覆盖数 β(G)、点支配数 γ(G)。
// 教材中 ν(G) 是图的阶（顶点数），最大匹配的大小在第 8 章记作 α′(G)（边独立数）。
import type { EdgeId, Graph, VertexId } from '../graph';
import { mark, type AlgorithmRun, type MarkRole, type Step, type StepState, type TableRow } from '../steps';

// ---------------------------------------------------------------------------
// 结果类型
// ---------------------------------------------------------------------------

export interface SetCheck {
  ok: boolean;
  reason: string;
  conflictEdges?: EdgeId[];
  uncoveredVertices?: VertexId[];
  uncoveredEdges?: EdgeId[];
}

// ---------------------------------------------------------------------------
// 索引与邻接
// ---------------------------------------------------------------------------

const MAX_EXACT_VERTICES = 20;
const TOO_LARGE = '图太大，请用贪心';

interface Indexed {
  ids: VertexId[];
  idx: Map<VertexId, number>;
  labelOf: Map<VertexId, string>;
  edgeIdx: Map<EdgeId, number>;
}

function indexGraph(g: Graph): Indexed {
  const ids = g.vertices.map((v) => v.id);
  const idx = new Map<VertexId, number>();
  const labelOf = new Map<VertexId, string>();
  g.vertices.forEach((v, i) => {
    idx.set(v.id, i);
    labelOf.set(v.id, v.label);
  });
  const edgeIdx = new Map<EdgeId, number>();
  g.edges.forEach((e, i) => edgeIdx.set(e.id, i));
  return { ids, idx, labelOf, edgeIdx };
}

function vname(ix: Indexed, i: number): string {
  return ix.labelOf.get(ix.ids[i]) ?? ix.ids[i];
}

function ename(g: Graph, ix: Indexed, eid: EdgeId): string {
  const k = ix.edgeIdx.get(eid);
  const e = k === undefined ? undefined : g.edges[k];
  if (!e) return eid;
  const a = ix.idx.get(e.u);
  const b = ix.idx.get(e.v);
  const an = a === undefined ? e.u : vname(ix, a);
  const bn = b === undefined ? e.v : vname(ix, b);
  return `${an}–${bn}`;
}

function joinNames(list: string[]): string {
  return list.length ? list.join('、') : '∅';
}

interface Nb {
  to: number;
  edge: EdgeId;
}

/** 无向邻接表（忽略弧的方向；自环不产生邻点，因为自环不连接两个不同的顶点）。 */
function buildNeighbors(g: Graph, ix: Indexed): Nb[][] {
  const adj: Nb[][] = ix.ids.map(() => []);
  for (const e of g.edges) {
    const a = ix.idx.get(e.u);
    const b = ix.idx.get(e.v);
    if (a === undefined || b === undefined || a === b) continue;
    adj[a].push({ to: b, edge: e.id });
    adj[b].push({ to: a, edge: e.id });
  }
  return adj;
}

function buildMasks(g: Graph, ix: Indexed): { adjMask: number[]; looped: boolean[] } {
  const n = ix.ids.length;
  const adjMask = new Array<number>(n).fill(0);
  const looped = new Array<boolean>(n).fill(false);
  for (const e of g.edges) {
    const a = ix.idx.get(e.u);
    const b = ix.idx.get(e.v);
    if (a === undefined || b === undefined) continue;
    if (a === b) {
      looped[a] = true;
      continue;
    }
    adjMask[a] |= 1 << b;
    adjMask[b] |= 1 << a;
  }
  return { adjMask, looped };
}

function isolatedIndices(g: Graph, ix: Indexed): number[] {
  const deg = new Array<number>(ix.ids.length).fill(0);
  for (const e of g.edges) {
    const a = ix.idx.get(e.u);
    const b = ix.idx.get(e.v);
    if (a !== undefined) deg[a]++;
    if (b !== undefined) deg[b]++;
  }
  const out: number[] = [];
  for (let i = 0; i < deg.length; i++) if (deg[i] === 0) out.push(i);
  return out;
}

function assertExactSize(n: number): void {
  if (n > MAX_EXACT_VERTICES) throw new Error(TOO_LARGE);
}

function popcount(x: number): number {
  let v = x - ((x >>> 1) & 0x55555555);
  v = (v & 0x33333333) + ((v >>> 2) & 0x33333333);
  v = (v + (v >>> 4)) & 0x0f0f0f0f;
  return (v * 0x01010101) >>> 24;
}

// ---------------------------------------------------------------------------
// 子集枚举用的位掩码表
// ---------------------------------------------------------------------------

/** ok[mask] = 1 当且仅当 mask 是点独立集；带自环的顶点永远不可选。 */
function independentTable(adjMask: number[], looped: boolean[], n: number): Uint8Array {
  const size = 1 << n;
  const ok = new Uint8Array(size);
  ok[0] = 1;
  for (let mask = 1; mask < size; mask++) {
    const low = mask & -mask;
    const i = 31 - Math.clz32(low);
    const rest = mask ^ low;
    ok[mask] = !looped[i] && ok[rest] === 1 && (adjMask[i] & rest) === 0 ? 1 : 0;
  }
  return ok;
}

/** dp[mask] = 导出子图 G[mask] 的最大边独立集（匹配）大小。 */
function matchingTable(adjMask: number[], n: number): Int32Array {
  const size = 1 << n;
  const dp = new Int32Array(size);
  for (let mask = 1; mask < size; mask++) {
    const low = mask & -mask;
    const i = 31 - Math.clz32(low);
    const rest = mask ^ low;
    let best = dp[rest];
    let cand = adjMask[i] & rest;
    while (cand) {
      const jbit = cand & -cand;
      const v = dp[rest ^ jbit] + 1;
      if (v > best) best = v;
      cand ^= jbit;
    }
    dp[mask] = best;
  }
  return dp;
}

/** dom[mask] = mask 支配的顶点集合（位掩码）。 */
function dominatingTable(adjMask: number[], n: number): Int32Array {
  const size = 1 << n;
  const dom = new Int32Array(size);
  for (let mask = 1; mask < size; mask++) {
    const low = mask & -mask;
    const i = 31 - Math.clz32(low);
    dom[mask] = dom[mask ^ low] | adjMask[i] | low;
  }
  return dom;
}

function exactIndependentMask(adjMask: number[], looped: boolean[], n: number): number {
  const full = (1 << n) - 1;
  const ok = independentTable(adjMask, looped, n);
  let best = 0;
  let bestCount = 0;
  for (let mask = 0; mask <= full; mask++) {
    if (ok[mask] !== 1) continue;
    const c = popcount(mask);
    if (c > bestCount) {
      bestCount = c;
      best = mask;
    }
  }
  return best;
}

function exactDominatingMask(adjMask: number[], n: number): number {
  const full = (1 << n) - 1;
  const dom = dominatingTable(adjMask, n);
  let best = full;
  let bestCount = popcount(full);
  for (let mask = 0; mask <= full; mask++) {
    if (dom[mask] !== full) continue;
    const c = popcount(mask);
    if (c < bestCount) {
      bestCount = c;
      best = mask;
    }
  }
  return best;
}

function maskToIds(ix: Indexed, mask: number): VertexId[] {
  const out: VertexId[] = [];
  for (let i = 0; i < ix.ids.length; i++) if (mask & (1 << i)) out.push(ix.ids[i]);
  return out;
}

/** 由匹配表回溯出一条最大边独立集（返回顶点下标对）。 */
function reconstructMatchingPairs(adjMask: number[], dp: Int32Array, n: number): [number, number][] {
  const pairs: [number, number][] = [];
  let mask = (1 << n) - 1;
  while (mask) {
    const low = mask & -mask;
    const i = 31 - Math.clz32(low);
    const rest = mask ^ low;
    if (dp[rest] === dp[mask]) {
      mask = rest;
      continue;
    }
    let found = -1;
    let cand = adjMask[i] & rest;
    while (cand) {
      const jbit = cand & -cand;
      const j = 31 - Math.clz32(jbit);
      if (dp[rest ^ jbit] + 1 === dp[mask]) {
        found = j;
        break;
      }
      cand ^= jbit;
    }
    if (found < 0) {
      mask = rest;
      continue;
    }
    pairs.push([i, found]);
    mask = rest ^ (1 << found);
  }
  return pairs;
}

function firstEdgeBetween(g: Graph, ix: Indexed, a: number, b: number): EdgeId | null {
  for (const e of g.edges) {
    const x = ix.idx.get(e.u);
    const y = ix.idx.get(e.v);
    if (x === undefined || y === undefined) continue;
    if ((x === a && y === b) || (x === b && y === a)) return e.id;
  }
  return null;
}

function tryExact<T>(fn: () => T): T | null {
  try {
    return fn();
  } catch {
    return null;
  }
}

// ---------------------------------------------------------------------------
// 性质校验
// ---------------------------------------------------------------------------

/** 点独立集：集合内任意两个顶点都不相邻（带自环的顶点不能入选）。 */
export function isIndependentSet(g: Graph, ids: VertexId[]): SetCheck {
  const ix = indexGraph(g);
  const unknown = ids.filter((id) => !ix.idx.has(id));
  if (unknown.length) {
    return { ok: false, reason: `集合中的顶点 ${unknown.join('、')} 不存在于图中`, conflictEdges: [] };
  }
  const inSet = new Set<number>(ids.map((id) => ix.idx.get(id)!));
  const conflictEdges: EdgeId[] = [];
  for (const e of g.edges) {
    const a = ix.idx.get(e.u);
    const b = ix.idx.get(e.v);
    if (a === undefined || b === undefined) continue;
    if (inSet.has(a) && inSet.has(b)) conflictEdges.push(e.id);
  }
  if (conflictEdges.length) {
    return {
      ok: false,
      reason: `有 ${conflictEdges.length} 条边的两个端点都在集合内：${conflictEdges.map((id) => ename(g, ix, id)).join('、')}`,
      conflictEdges,
    };
  }
  return {
    ok: true,
    reason: `集合中的 ${inSet.size} 个顶点两两不相邻，是点独立集`,
    conflictEdges: [],
  };
}

/** 点覆盖集：每条边至少有一个端点在集合内。 */
export function isVertexCover(g: Graph, ids: VertexId[]): SetCheck {
  const ix = indexGraph(g);
  const unknown = ids.filter((id) => !ix.idx.has(id));
  if (unknown.length) {
    return { ok: false, reason: `集合中的顶点 ${unknown.join('、')} 不存在于图中`, uncoveredEdges: [] };
  }
  const inSet = new Set<number>(ids.map((id) => ix.idx.get(id)!));
  const uncoveredEdges: EdgeId[] = [];
  for (const e of g.edges) {
    const a = ix.idx.get(e.u);
    const b = ix.idx.get(e.v);
    if (a === undefined || b === undefined) continue;
    if (!inSet.has(a) && !inSet.has(b)) uncoveredEdges.push(e.id);
  }
  if (uncoveredEdges.length) {
    return {
      ok: false,
      reason: `有 ${uncoveredEdges.length} 条边的两个端点都不在集合内：${uncoveredEdges.map((id) => ename(g, ix, id)).join('、')}`,
      uncoveredEdges,
    };
  }
  return {
    ok: true,
    reason: `全部 ${g.edges.length} 条边都至少有一个端点在集合内，是点覆盖集`,
    uncoveredEdges: [],
  };
}

/** 边覆盖集：每个顶点至少关联一条所选边。 */
export function isEdgeCover(g: Graph, edgeIds: EdgeId[]): SetCheck {
  const ix = indexGraph(g);
  const unknown = edgeIds.filter((id) => !ix.edgeIdx.has(id));
  if (unknown.length) {
    return { ok: false, reason: `所选边 ${unknown.join('、')} 不存在于图中`, uncoveredVertices: [] };
  }
  const covered = new Set<number>();
  for (const eid of edgeIds) {
    const e = g.edges[ix.edgeIdx.get(eid)!];
    const a = ix.idx.get(e.u);
    const b = ix.idx.get(e.v);
    if (a !== undefined) covered.add(a);
    if (b !== undefined) covered.add(b);
  }
  const uncoveredVertices: VertexId[] = [];
  for (let i = 0; i < ix.ids.length; i++) if (!covered.has(i)) uncoveredVertices.push(ix.ids[i]);
  if (uncoveredVertices.length) {
    return {
      ok: false,
      reason: `有 ${uncoveredVertices.length} 个顶点没有关联任何所选边：${uncoveredVertices.map((id) => ix.labelOf.get(id) ?? id).join('、')}`,
      uncoveredVertices,
    };
  }
  return {
    ok: true,
    reason: `全部 ${ix.ids.length} 个顶点都至少关联一条所选边，是边覆盖集`,
    uncoveredVertices: [],
  };
}

/** 点支配集：每个顶点都在集合内，或者有一个邻点在集合内。 */
export function isDominatingSet(g: Graph, ids: VertexId[]): SetCheck {
  const ix = indexGraph(g);
  const unknown = ids.filter((id) => !ix.idx.has(id));
  if (unknown.length) {
    return { ok: false, reason: `集合中的顶点 ${unknown.join('、')} 不存在于图中`, uncoveredVertices: [] };
  }
  const { adjMask } = buildMasks(g, ix);
  let setMask = 0;
  for (const id of ids) setMask |= 1 << ix.idx.get(id)!;
  const uncoveredVertices: VertexId[] = [];
  for (let i = 0; i < ix.ids.length; i++) {
    if (setMask & (1 << i)) continue;
    if (adjMask[i] & setMask) continue;
    uncoveredVertices.push(ix.ids[i]);
  }
  if (uncoveredVertices.length) {
    return {
      ok: false,
      reason: `有 ${uncoveredVertices.length} 个顶点既不在集合内、也没有邻点在集合内：${uncoveredVertices.map((id) => ix.labelOf.get(id) ?? id).join('、')}`,
      uncoveredVertices,
    };
  }
  return {
    ok: true,
    reason: `全部 ${ix.ids.length} 个顶点都被集合支配，是点支配集`,
    uncoveredVertices: [],
  };
}

/** 边支配集：每条未选边都与至少一条所选边相邻（共用端点）。 */
export function isEdgeDominatingSet(g: Graph, edgeIds: EdgeId[]): SetCheck {
  const ix = indexGraph(g);
  const unknown = edgeIds.filter((id) => !ix.edgeIdx.has(id));
  if (unknown.length) {
    return { ok: false, reason: `所选边 ${unknown.join('、')} 不存在于图中`, uncoveredEdges: [] };
  }
  const chosen = new Set<EdgeId>(edgeIds);
  const endpointMask = new Set<number>();
  for (const eid of chosen) {
    const e = g.edges[ix.edgeIdx.get(eid)!];
    const a = ix.idx.get(e.u);
    const b = ix.idx.get(e.v);
    if (a !== undefined) endpointMask.add(a);
    if (b !== undefined) endpointMask.add(b);
  }
  const uncoveredEdges: EdgeId[] = [];
  for (const e of g.edges) {
    if (chosen.has(e.id)) continue;
    const a = ix.idx.get(e.u);
    const b = ix.idx.get(e.v);
    if (a === undefined || b === undefined) continue;
    if (endpointMask.has(a) || endpointMask.has(b)) continue;
    uncoveredEdges.push(e.id);
  }
  if (uncoveredEdges.length) {
    return {
      ok: false,
      reason: `有 ${uncoveredEdges.length} 条未选边不与任何所选边相邻：${uncoveredEdges.map((id) => ename(g, ix, id)).join('、')}`,
      uncoveredEdges,
    };
  }
  return {
    ok: true,
    reason: `全部 ${g.edges.length - chosen.size} 条未选边都与所选边相邻，是边支配集`,
    uncoveredEdges: [],
  };
}

/** 边独立集 = 匹配：所选边两两不相邻（自环不能进入匹配）。 */
export function isMatching(g: Graph, edgeIds: EdgeId[]): SetCheck {
  const ix = indexGraph(g);
  const unknown = edgeIds.filter((id) => !ix.edgeIdx.has(id));
  if (unknown.length) {
    return { ok: false, reason: `所选边 ${unknown.join('、')} 不存在于图中`, conflictEdges: [] };
  }
  const seen = new Set<EdgeId>();
  const used = new Set<number>();
  const conflictEdges: EdgeId[] = [];
  const reasons: string[] = [];
  for (const eid of edgeIds) {
    if (seen.has(eid)) {
      conflictEdges.push(eid);
      reasons.push(`边 ${ename(g, ix, eid)} 在集合中重复出现`);
      continue;
    }
    seen.add(eid);
    const e = g.edges[ix.edgeIdx.get(eid)!];
    const a = ix.idx.get(e.u);
    const b = ix.idx.get(e.v);
    if (a === undefined || b === undefined) continue;
    if (a === b) {
      conflictEdges.push(eid);
      reasons.push(`自环 ${ename(g, ix, eid)} 会把同一个顶点占用两次`);
      continue;
    }
    const blocked = used.has(a) ? a : used.has(b) ? b : -1;
    if (blocked >= 0) {
      conflictEdges.push(eid);
      reasons.push(`边 ${ename(g, ix, eid)} 与已选边共用端点 ${vname(ix, blocked)}`);
      continue;
    }
    used.add(a);
    used.add(b);
  }
  if (conflictEdges.length) {
    return { ok: false, reason: reasons.join('；'), conflictEdges };
  }
  return {
    ok: true,
    reason: `所选 ${edgeIds.length} 条边两两不相邻，是边独立集（匹配）`,
    conflictEdges: [],
  };
}

// ---------------------------------------------------------------------------
// 精确值
// ---------------------------------------------------------------------------

export function independenceNumber(g: Graph): number {
  const ix = indexGraph(g);
  const n = ix.ids.length;
  assertExactSize(n);
  const { adjMask, looped } = buildMasks(g, ix);
  return popcount(exactIndependentMask(adjMask, looped, n));
}

export function maxIndependentSetSize(g: Graph): number {
  return independenceNumber(g);
}

export function vertexCoverNumber(g: Graph): number {
  const ix = indexGraph(g);
  assertExactSize(ix.ids.length);
  return ix.ids.length - independenceNumber(g);
}

export function dominationNumber(g: Graph): number {
  const ix = indexGraph(g);
  const n = ix.ids.length;
  assertExactSize(n);
  const { adjMask } = buildMasks(g, ix);
  return popcount(exactDominatingMask(adjMask, n));
}

export function edgeCoverNumber(g: Graph): number {
  const ix = indexGraph(g);
  const n = ix.ids.length;
  assertExactSize(n);
  if (isolatedIndices(g, ix).length) return Infinity;
  const { adjMask } = buildMasks(g, ix);
  return n - matchingTable(adjMask, n)[(1 << n) - 1];
}

/**
 * 边支配数：推论 8.2 说明它等于「最小的极大边独立集」的边数。
 * 极大匹配的饱和顶点集 S 满足 V∖S 是独立集且 G[S] 有完美匹配，故枚举 S 即可。
 */
export function edgeDominationNumber(g: Graph): number {
  const ix = indexGraph(g);
  const n = ix.ids.length;
  assertExactSize(n);
  const { adjMask, looped } = buildMasks(g, ix);
  const full = (1 << n) - 1;
  const ok = independentTable(adjMask, looped, n);
  const dp = matchingTable(adjMask, n);
  let best = Infinity;
  for (let s = 0; s <= full; s++) {
    const c = popcount(s);
    if (c % 2 !== 0) continue;
    if (ok[full ^ s] !== 1) continue;
    if (dp[s] !== c / 2) continue;
    if (c / 2 < best) best = c / 2;
  }
  return best;
}

// ---------------------------------------------------------------------------
// 精确集合
// ---------------------------------------------------------------------------

export function maxIndependentSet(g: Graph): VertexId[] {
  const ix = indexGraph(g);
  const n = ix.ids.length;
  assertExactSize(n);
  const { adjMask, looped } = buildMasks(g, ix);
  const set = maskToIds(ix, exactIndependentMask(adjMask, looped, n));
  const check = isIndependentSet(g, set);
  if (!check.ok) throw new Error(`最大点独立集自检失败：${check.reason}`);
  return set;
}

export function minVertexCover(g: Graph): VertexId[] {
  const ix = indexGraph(g);
  const n = ix.ids.length;
  assertExactSize(n);
  const { adjMask, looped } = buildMasks(g, ix);
  const rest = (1 << n) - 1 - exactIndependentMask(adjMask, looped, n);
  const set = maskToIds(ix, rest);
  const check = isVertexCover(g, set);
  if (!check.ok) throw new Error(`最小点覆盖集自检失败：${check.reason}`);
  return set;
}

export function minDominatingSet(g: Graph): VertexId[] {
  const ix = indexGraph(g);
  const n = ix.ids.length;
  assertExactSize(n);
  const { adjMask } = buildMasks(g, ix);
  const set = maskToIds(ix, exactDominatingMask(adjMask, n));
  const check = isDominatingSet(g, set);
  if (!check.ok) throw new Error(`最小点支配集自检失败：${check.reason}`);
  return set;
}

export function minEdgeCover(g: Graph): EdgeId[] {
  const ix = indexGraph(g);
  const n = ix.ids.length;
  assertExactSize(n);
  if (isolatedIndices(g, ix).length) {
    throw new Error('图含孤立点，孤立点无法被任何边覆盖，因此不存在边覆盖集');
  }
  const { adjMask } = buildMasks(g, ix);
  const dp = matchingTable(adjMask, n);
  const pairs = reconstructMatchingPairs(adjMask, dp, n);
  const saturated = new Set<number>();
  const chosen = new Set<EdgeId>();
  for (const [a, b] of pairs) {
    const eid = firstEdgeBetween(g, ix, a, b);
    if (!eid) continue;
    chosen.add(eid);
    saturated.add(a);
    saturated.add(b);
  }
  for (let i = 0; i < n; i++) {
    if (saturated.has(i)) continue;
    for (const e of g.edges) {
      if (ix.idx.get(e.u) === i || ix.idx.get(e.v) === i) {
        chosen.add(e.id);
        break;
      }
    }
  }
  const cover = g.edges.filter((e) => chosen.has(e.id)).map((e) => e.id);
  const check = isEdgeCover(g, cover);
  if (!check.ok) throw new Error(`最小边覆盖集自检失败：${check.reason}`);
  return cover;
}

// ---------------------------------------------------------------------------
// 贪心算法（教材 8.2.2 节：算法 8.3 / 8.4 / 8.5）
// ---------------------------------------------------------------------------

const GREEDY_IS_PSEUDOCODE = [
  '输入：图 G = ⟨V, E⟩',
  '初值：集合 I ← ∅',
  'while V ≠ ∅ do',
  '  v ← arg min d(u)（u 取遍残余图中的候选顶点）',
  '  I ← I ∪ {v}',
  '  G ← G − ({v} ∪ N(v))',
  '输出 (I)',
];

const GREEDY_IS_PRECONDITIONS = [
  '无向图；若有向图会忽略弧的方向，按无向图处理',
  '候选顶点按图中顶点的存储顺序考察，度相同时取最靠前者，保证结果可复现',
  '每轮重新计算残余度：上一轮删除顶点后，剩余顶点的度会变小',
  '带自环的顶点永远不能进入点独立集，初始化时即从候选中剔除',
  '贪心只保证得到一个「较大」的点独立集，不保证最大（定理 8.18/8.19）',
];

const GREEDY_VC_PSEUDOCODE = [
  '输入：图 G = ⟨V, E⟩',
  '初值：C ← ∅，I′ ← ∅',
  'for 图中每条边 e = (u, v)（按稳定边序）:',
  '  if e 是自环，或 u、v 中已有被 I′ 饱和的顶点: 丢弃 e',
  '  else: 把 e 加入 I′，并把 u、v 标记为已饱和',
  'foreach (u, v) ∈ I′ do',
  '  C ← C ∪ {u, v}',
  '输出 (C)',
];

const GREEDY_VC_PRECONDITIONS = [
  '无向图；若有向图会忽略弧的方向，按无向图处理',
  '稳定边序 = 图中边的存储顺序，保证结果可复现',
  '自环不会进入边独立集；带自环的顶点必须进入点覆盖集，算法末尾强制补入',
  'C 是 I′ 中所有边的端点集合：因为 I′ 极大，任何边都至少有一个端点被饱和',
  '教材第 1 次印刷在第 3 行印的是「C ← {u, v};」，勘误表要求改为「C ← C ∪ {u, v}」；此处按勘误实现',
  '贪心只保证得到一个「较小」的点覆盖集，不保证最小（定理 8.21）',
];

const GREEDY_DS_PSEUDOCODE = [
  '输入：图 G = ⟨V, E⟩',
  '初值：集合 D ← ∅',
  'while V ≠ ∅ do',
  '  v ← arg max d(u)（u 取遍尚未被支配的顶点）',
  '  D ← D ∪ {v}',
  '  G ← G − ({v} ∪ N(v))',
  '输出 (D)',
];

const GREEDY_DS_PRECONDITIONS = [
  '无向图；若有向图会忽略弧的方向，按无向图处理',
  '残余顶点集 V 恰好是「尚未被 D 支配」的顶点；孤立点也会被选入 D',
  '候选顶点按图中顶点的存储顺序考察，度相同时取最靠前者，保证结果可复现',
  '贪心只保证得到一个「较小」的点支配集，不保证最小（定理 8.23）',
];

interface Snapshot {
  vertexMarks: Record<VertexId, MarkRole[]>;
  edgeMarks: Record<EdgeId, MarkRole[]>;
  vertexLabels: Record<VertexId, string>;
  edgeLabels: Record<EdgeId, string>;
  state: StepState;
}

type StepBase = Omit<Step, 'vertexMarks' | 'edgeMarks' | 'vertexLabels' | 'edgeLabels' | 'state'>;

function pushStep(steps: Step[], base: StepBase, snap: Snapshot): void {
  steps.push({ ...base, ...snap });
}

export function runGreedyIndependentSet(
  g: Graph,
): AlgorithmRun<{ set: VertexId[]; size: number; optimal: boolean }> {
  const ix = indexGraph(g);
  const n = ix.ids.length;
  const nb = buildNeighbors(g, ix);
  const looped = new Array<boolean>(n).fill(false);
  for (const e of g.edges) {
    const a = ix.idx.get(e.u);
    const b = ix.idx.get(e.v);
    if (a !== undefined && a === b) looped[a] = true;
  }

  const alive = new Array<boolean>(n).fill(true);
  for (let i = 0; i < n; i++) if (looped[i]) alive[i] = false;
  const chosen: number[] = [];
  const chosenSet = new Set<number>();
  const steps: Step[] = [];

  const residualDegree = (i: number): number => {
    let d = 0;
    for (const { to } of nb[i]) if (alive[to]) d++;
    return d;
  };

  const snapshot = (current: number | undefined, removedNow: number[]): Snapshot => {
    const vertexMarks: Record<VertexId, MarkRole[]> = {};
    const vertexLabels: Record<VertexId, string> = {};
    const rows: TableRow[] = [];
    for (let i = 0; i < n; i++) {
      const id = ix.ids[i];
      if (chosenSet.has(i)) mark(vertexMarks, id, 'matched');
      else if (!alive[i]) mark(vertexMarks, id, 'removed');
      if (current === i) mark(vertexMarks, id, 'current');
      if (removedNow.includes(i)) mark(vertexMarks, id, 'highlight');

      const deg = residualDegree(i);
      const status = chosenSet.has(i)
        ? '已选入 I'
        : looped[i]
          ? '有自环，不可选'
          : !alive[i]
            ? '已删除'
            : '候选';
      vertexLabels[id] = chosenSet.has(i) ? '∈ I' : alive[i] ? `d=${deg}` : looped[i] ? '自环' : '已删';
      rows.push({
        key: id,
        cells: [{ value: vname(ix, i) }, { value: alive[i] ? String(deg) : '—' }, { value: status, changed: current === i }],
      });
    }

    const edgeMarks: Record<EdgeId, MarkRole[]> = {};
    for (const e of g.edges) {
      const a = ix.idx.get(e.u);
      const b = ix.idx.get(e.v);
      if (a === undefined || b === undefined) continue;
      if (!alive[a] || !alive[b]) mark(edgeMarks, e.id, 'removed');
      if (current !== undefined && (a === current || b === current)) mark(edgeMarks, e.id, 'highlight');
    }

    const candidates: string[] = [];
    for (let i = 0; i < n; i++) if (alive[i]) candidates.push(vname(ix, i));

    const state: StepState = {
      vars: [
        { name: '当前集合 I', value: joinNames(chosen.map((i) => vname(ix, i))) },
        { name: '|I|', value: String(chosen.length) },
        { name: '候选顶点 V', value: joinNames(candidates) },
        { name: '本轮选择 v', value: current === undefined ? '—' : vname(ix, current) },
      ],
      table: { headers: ['顶点', '残余度', '状态'], rows },
    };
    return { vertexMarks, edgeMarks, vertexLabels, edgeLabels: {}, state };
  };

  pushStep(
    steps,
    {
      kind: 'init',
      codeLine: 2,
      title: '初始化',
      why:
        `集合 I 为空，全部 ${n} 个顶点都是候选。` +
        (looped.some(Boolean) ? '带自环的顶点不能进入点独立集，已从候选中剔除。' : ''),
    },
    snapshot(undefined, []),
  );

  for (;;) {
    const cand: number[] = [];
    for (let i = 0; i < n; i++) if (alive[i]) cand.push(i);
    if (!cand.length) break;

    let v = cand[0];
    let bestDeg = residualDegree(v);
    for (const i of cand) {
      const d = residualDegree(i);
      if (d < bestDeg) {
        bestDeg = d;
        v = i;
      }
    }

    pushStep(
      steps,
      {
        kind: 'select',
        codeLine: 4,
        title: `选择残余度最小的顶点 ${vname(ix, v)}`,
        why:
          `候选中 ${vname(ix, v)} 的残余度最小（d = ${bestDeg}）。` +
          `选度小的顶点，剩余顶点被连带删除得最少，后面还能加入 I 的顶点就最多。`,
      },
      snapshot(v, []),
    );

    chosen.push(v);
    chosenSet.add(v);
    pushStep(
      steps,
      {
        kind: 'add',
        codeLine: 5,
        title: `把 ${vname(ix, v)} 加入 I`,
        why: `${vname(ix, v)} 与 I 中已有顶点都不相邻（它的邻点此时都还没被选入），所以加入后 I 仍是点独立集。`,
      },
      snapshot(v, []),
    );

    const removedNow: number[] = [v];
    alive[v] = false;
    for (const { to } of nb[v]) {
      if (!alive[to]) continue;
      alive[to] = false;
      removedNow.push(to);
    }
    pushStep(
      steps,
      {
        kind: 'remove',
        codeLine: 6,
        title: `从 G 中删除 {${vname(ix, v)}} ∪ N(${vname(ix, v)})`,
        why:
          `被删除的邻点 ${removedNow.slice(1).map((i) => vname(ix, i)).join('、') || '（无）'} 都与 ${vname(ix, v)} 相邻，` +
          `它们再加入 I 就会违反「两两不相邻」，所以不可能再被选中。`,
      },
      snapshot(v, removedNow),
    );
  }

  const set = chosen.map((i) => ix.ids[i]);
  const exact = tryExact(() => independenceNumber(g));
  const optimal = exact !== null && exact === set.length;

  pushStep(
    steps,
    {
      kind: 'done',
      codeLine: 7,
      title: '运行结束：得到一个较大点独立集',
      why:
        `候选顶点已全部被删除，|I| = ${set.length}。` +
        (exact === null
          ? '图超过 20 个顶点，无法用子集枚举验证最优性，optimal 记为 false。'
          : optimal
            ? `精确值 α(G) = ${exact}，本次贪心恰好达到最优。`
            : `精确值 α(G) = ${exact}，贪心少选了 ${exact - set.length} 个——这正是「较大但未必最大」的教学点。`),
    },
    snapshot(undefined, []),
  );

  return {
    steps,
    result: { set, size: set.length, optimal },
    pseudocode: GREEDY_IS_PSEUDOCODE,
    preconditions: GREEDY_IS_PRECONDITIONS,
  };
}

export function runGreedyVertexCover(
  g: Graph,
): AlgorithmRun<{ set: VertexId[]; size: number; optimal: boolean }> {
  const ix = indexGraph(g);
  const n = ix.ids.length;
  const looped = new Array<boolean>(n).fill(false);
  for (const e of g.edges) {
    const a = ix.idx.get(e.u);
    const b = ix.idx.get(e.v);
    if (a !== undefined && a === b) looped[a] = true;
  }

  const matching: EdgeId[] = [];
  const matchingSet = new Set<EdgeId>();
  const rejected = new Set<EdgeId>();
  const saturated = new Array<boolean>(n).fill(false);
  const mate = new Array<number>(n).fill(-1);
  const cover = new Set<number>();
  const steps: Step[] = [];

  const snapshot = (current: EdgeId | undefined, changedVertex: number | undefined): Snapshot => {
    const vertexMarks: Record<VertexId, MarkRole[]> = {};
    const vertexLabels: Record<VertexId, string> = {};
    const rows: TableRow[] = [];
    for (let i = 0; i < n; i++) {
      const id = ix.ids[i];
      if (cover.has(i)) mark(vertexMarks, id, 'matched');
      if (saturated[i]) mark(vertexMarks, id, 'saturated');
      if (changedVertex === i) mark(vertexMarks, id, 'current');
      vertexLabels[id] = cover.has(i) ? '∈ C' : saturated[i] ? `配 ${vname(ix, mate[i])}` : '—';
      rows.push({
        key: id,
        cells: [
          { value: vname(ix, i) },
          { value: saturated[i] ? `是（配 ${vname(ix, mate[i])}）` : '否' },
          { value: cover.has(i) ? '是' : '否', changed: changedVertex === i },
        ],
      });
    }

    const edgeMarks: Record<EdgeId, MarkRole[]> = {};
    const edgeLabels: Record<EdgeId, string> = {};
    for (const e of g.edges) {
      if (matchingSet.has(e.id)) {
        mark(edgeMarks, e.id, 'matched');
        edgeLabels[e.id] = '∈ I′';
      } else if (rejected.has(e.id)) {
        mark(edgeMarks, e.id, 'conflict');
      }
      if (current === e.id) mark(edgeMarks, e.id, 'current');
    }

    const state: StepState = {
      vars: [
        { name: '极大边独立集 I′', value: joinNames(matching.map((id) => ename(g, ix, id))) },
        { name: '|I′|', value: String(matching.length) },
        { name: '当前点覆盖集 C', value: joinNames([...cover].sort((a, b) => a - b).map((i) => vname(ix, i))) },
        { name: '|C|', value: String(cover.size) },
      ],
      table: { headers: ['顶点', '是否被 I′ 饱和', '是否在 C 中'], rows },
    };
    return { vertexMarks, edgeMarks, vertexLabels, edgeLabels, state };
  };

  pushStep(
    steps,
    {
      kind: 'init',
      codeLine: 2,
      title: '初始化',
      why: '极大边独立集 I′ 为空，点覆盖集 C 为空，所有顶点都未被饱和。',
    },
    snapshot(undefined, undefined),
  );

  for (const e of g.edges) {
    const a = ix.idx.get(e.u);
    const b = ix.idx.get(e.v);
    if (a === undefined || b === undefined) continue;
    if (a === b) {
      rejected.add(e.id);
      pushStep(
        steps,
        {
          kind: 'reject',
          codeLine: 4,
          title: `丢弃自环 ${ename(g, ix, e.id)}`,
          why: `自环的两个端点是同一个顶点 ${vname(ix, a)}，它无法与任何边配对，因此不能进入边独立集。`,
        },
        snapshot(e.id, a),
      );
      continue;
    }
    if (!saturated[a] && !saturated[b]) {
      matching.push(e.id);
      matchingSet.add(e.id);
      saturated[a] = true;
      saturated[b] = true;
      mate[a] = b;
      mate[b] = a;
      pushStep(
        steps,
        {
          kind: 'accept',
          codeLine: 5,
          title: `把边 ${ename(g, ix, e.id)} 加入 I′`,
          why: `${vname(ix, a)} 与 ${vname(ix, b)} 都未被饱和，加入后 I′ 仍是边独立集（匹配）。`,
        },
        snapshot(e.id, undefined),
      );
    } else {
      rejected.add(e.id);
      const blocked = saturated[a] ? a : b;
      pushStep(
        steps,
        {
          kind: 'reject',
          codeLine: 4,
          title: `丢弃边 ${ename(g, ix, e.id)}`,
          why: `端点 ${vname(ix, blocked)} 已被 I′ 中的边饱和；若再加入 ${ename(g, ix, e.id)}，${vname(ix, blocked)} 会同时属于两条边。`,
        },
        snapshot(e.id, blocked),
      );
    }
  }

  pushStep(
    steps,
    {
      kind: 'matching-done',
      codeLine: 5,
      title: `极大边独立集构造完成，|I′| = ${matching.length}`,
      why: '所有边都考察过：被丢弃的边都至少有一个端点已被饱和，因此没有任何边还能加入——I′ 是极大的。',
    },
    snapshot(undefined, undefined),
  );

  for (const eid of matching) {
    const e = g.edges[ix.edgeIdx.get(eid)!];
    const a = ix.idx.get(e.u)!;
    const b = ix.idx.get(e.v)!;
    cover.add(a);
    cover.add(b);
    pushStep(
      steps,
      {
        kind: 'cover-add',
        codeLine: 7,
        title: `把 ${ename(g, ix, eid)} 的两个端点加入 C`,
        why: `加入 ${vname(ix, a)} 与 ${vname(ix, b)}。I′ 极大 ⇒ 任何边都至少有一个端点被饱和，所以这样得到的 C 一定覆盖全部边。`,
      },
      snapshot(eid, undefined),
    );
  }

  const forced: number[] = [];
  for (let i = 0; i < n; i++) if (looped[i] && !cover.has(i)) forced.push(i);
  if (forced.length) {
    for (const i of forced) cover.add(i);
    pushStep(
      steps,
      {
        kind: 'cover-force',
        codeLine: 7,
        title: `补入带自环的顶点 ${forced.map((i) => vname(ix, i)).join('、')}`,
        why: '自环不能进入边独立集，但它的两个端点是同一个顶点，只有把这个顶点放进 C 才能覆盖它。',
      },
      snapshot(undefined, undefined),
    );
  }

  const set = ix.ids.filter((_, i) => cover.has(i));
  const exact = tryExact(() => vertexCoverNumber(g));
  const optimal = exact !== null && exact === set.length;

  pushStep(
    steps,
    {
      kind: 'done',
      codeLine: 8,
      title: '运行结束：得到一个较小点覆盖集',
      why:
        `|C| = ${set.length}。` +
        (exact === null
          ? '图超过 20 个顶点，无法用子集枚举验证最优性，optimal 记为 false。'
          : optimal
            ? `精确值 β(G) = ${exact}，本次贪心恰好达到最优。`
            : `精确值 β(G) = ${exact}，贪心多选了 ${set.length - exact} 个——这正是「较小但未必最小」的教学点。`),
    },
    snapshot(undefined, undefined),
  );

  return {
    steps,
    result: { set, size: set.length, optimal },
    pseudocode: GREEDY_VC_PSEUDOCODE,
    preconditions: GREEDY_VC_PRECONDITIONS,
  };
}

export function runGreedyDominatingSet(
  g: Graph,
): AlgorithmRun<{ set: VertexId[]; size: number; optimal: boolean }> {
  const ix = indexGraph(g);
  const n = ix.ids.length;
  const nb = buildNeighbors(g, ix);

  const alive = new Array<boolean>(n).fill(true);
  const chosen: number[] = [];
  const chosenSet = new Set<number>();
  const steps: Step[] = [];

  const residualDegree = (i: number): number => {
    let d = 0;
    for (const { to } of nb[i]) if (alive[to]) d++;
    return d;
  };

  const snapshot = (current: number | undefined, removedNow: number[]): Snapshot => {
    const vertexMarks: Record<VertexId, MarkRole[]> = {};
    const vertexLabels: Record<VertexId, string> = {};
    const rows: TableRow[] = [];
    for (let i = 0; i < n; i++) {
      const id = ix.ids[i];
      if (chosenSet.has(i)) mark(vertexMarks, id, 'matched');
      else if (!alive[i]) mark(vertexMarks, id, 'removed');
      if (current === i) mark(vertexMarks, id, 'current');
      if (removedNow.includes(i)) mark(vertexMarks, id, 'highlight');

      const deg = residualDegree(i);
      const status = chosenSet.has(i) ? '已选入 D' : !alive[i] ? '已被支配' : '未被支配';
      vertexLabels[id] = chosenSet.has(i) ? '∈ D' : alive[i] ? `d=${deg}` : '已支配';
      rows.push({
        key: id,
        cells: [{ value: vname(ix, i) }, { value: alive[i] ? String(deg) : '—' }, { value: status, changed: current === i }],
      });
    }

    const edgeMarks: Record<EdgeId, MarkRole[]> = {};
    for (const e of g.edges) {
      const a = ix.idx.get(e.u);
      const b = ix.idx.get(e.v);
      if (a === undefined || b === undefined) continue;
      if (!alive[a] || !alive[b]) mark(edgeMarks, e.id, 'removed');
      if (current !== undefined && (a === current || b === current)) mark(edgeMarks, e.id, 'highlight');
    }

    const candidates: string[] = [];
    for (let i = 0; i < n; i++) if (alive[i]) candidates.push(vname(ix, i));

    const state: StepState = {
      vars: [
        { name: '当前集合 D', value: joinNames(chosen.map((i) => vname(ix, i))) },
        { name: '|D|', value: String(chosen.length) },
        { name: '尚未被支配的顶点 V', value: joinNames(candidates) },
        { name: '本轮选择 v', value: current === undefined ? '—' : vname(ix, current) },
      ],
      table: { headers: ['顶点', '残余度', '状态'], rows },
    };
    return { vertexMarks, edgeMarks, vertexLabels, edgeLabels: {}, state };
  };

  pushStep(
    steps,
    {
      kind: 'init',
      codeLine: 2,
      title: '初始化',
      why: `集合 D 为空，全部 ${n} 个顶点都尚未被支配。`,
    },
    snapshot(undefined, []),
  );

  for (;;) {
    const cand: number[] = [];
    for (let i = 0; i < n; i++) if (alive[i]) cand.push(i);
    if (!cand.length) break;

    let v = cand[0];
    let bestDeg = residualDegree(v);
    for (const i of cand) {
      const d = residualDegree(i);
      if (d > bestDeg) {
        bestDeg = d;
        v = i;
      }
    }

    pushStep(
      steps,
      {
        kind: 'select',
        codeLine: 4,
        title: `选择残余度最大的顶点 ${vname(ix, v)}`,
        why:
          `尚未被支配的顶点中 ${vname(ix, v)} 的残余度最大（d = ${bestDeg}）。` +
          `选度大的顶点，一次能支配的剩余顶点最多，后面还需要加入 D 的顶点就最少。`,
      },
      snapshot(v, []),
    );

    chosen.push(v);
    chosenSet.add(v);
    pushStep(
      steps,
      {
        kind: 'add',
        codeLine: 5,
        title: `把 ${vname(ix, v)} 加入 D`,
        why: `${vname(ix, v)} 自身被 D 支配；它的邻点也会在下一步被一并支配。`,
      },
      snapshot(v, []),
    );

    const removedNow: number[] = [v];
    alive[v] = false;
    for (const { to } of nb[v]) {
      if (!alive[to]) continue;
      alive[to] = false;
      removedNow.push(to);
    }
    pushStep(
      steps,
      {
        kind: 'remove',
        codeLine: 6,
        title: `从 G 中删除 {${vname(ix, v)}} ∪ N(${vname(ix, v)})`,
        why:
          `被删除的邻点 ${removedNow.slice(1).map((i) => vname(ix, i)).join('、') || '（无）'} 都与 ${vname(ix, v)} 相邻，` +
          `已经被 D 支配，无须再加入 D。`,
      },
      snapshot(v, removedNow),
    );
  }

  const set = chosen.map((i) => ix.ids[i]);
  const exact = tryExact(() => dominationNumber(g));
  const optimal = exact !== null && exact === set.length;

  pushStep(
    steps,
    {
      kind: 'done',
      codeLine: 7,
      title: '运行结束：得到一个较小点支配集',
      why:
        `所有顶点都已被支配，|D| = ${set.length}。` +
        (exact === null
          ? '图超过 20 个顶点，无法用子集枚举验证最优性，optimal 记为 false。'
          : optimal
            ? `精确值 γ(G) = ${exact}，本次贪心恰好达到最优。`
            : `精确值 γ(G) = ${exact}，贪心多选了 ${set.length - exact} 个——这正是「较小但未必最小」的教学点。`),
    },
    snapshot(undefined, []),
  );

  return {
    steps,
    result: { set, size: set.length, optimal },
    pseudocode: GREEDY_DS_PSEUDOCODE,
    preconditions: GREEDY_DS_PRECONDITIONS,
  };
}
