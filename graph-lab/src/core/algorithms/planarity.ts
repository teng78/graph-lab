// 第 10 章：可平面性判定（left-right）、旋转系统、面与欧拉公式、对偶图与面染色、几何交叉。
// 可平面性是图的性质，与画法无关：本模块用 de Fraysseix–Rosenstiehl 的 left-right 判定，
// 绝不使用「当前画法有交叉就判不可平面」这种错误做法。
import type { Edge, EdgeId, Graph, Vertex, VertexId } from '../graph';
import { cloneLabels, cloneMarks, type AlgorithmRun, type MarkRole, type Step, type StepState } from '../steps';

/** 旋转系统：每个顶点周围邻接边（半边）的环绕顺序。 */
export type Rotation = Record<VertexId, EdgeId[]>;

export interface FaceInfo {
  /** 面的边序列（按面遍历顺序；桥会在同一面里出现两次） */
  edges: EdgeId[];
  /** 面的顶点序列（与 edges 等长，vertices[i] 是 edges[i] 的起点） */
  vertices: VertexId[];
}

export interface FacesResult {
  faces: FaceInfo[];
  faceCount: number;
  /** 外部面下标（按带符号面积最大者选取。退化时取边数最多的面） */
  outerFaceIndex: number;
  /** 桥：两条半边落在同一个面里的边 */
  bridges: EdgeId[];
  /** 每条边在面遍历中出现的次数（恒为 2） */
  edgeOccurrences: Record<EdgeId, number>;
  note: string;
}

// ---------------------------------------------------------------------------
// 内部：简单图化（去自环、去平行边）——它们不影响可平面性
// ---------------------------------------------------------------------------

interface SimpleGraph {
  n: number;
  ids: VertexId[];
  index: Map<VertexId, number>;
  /** 邻接（邻点下标升序，无自环、无重边） */
  adj: number[][];
  /** 简单边列表；ids 是落在该对顶点上的全部原始边 ID（第一条为代表边） */
  simpleEdges: { a: number; b: number; ids: EdgeId[] }[];
  loopVertices: number[];
  parallelEdges: { a: number; b: number; id: EdgeId }[];
  /** pairKey(a,b) → 落在该对顶点上的原始边 ID 列表 */
  pairIds: Map<number, EdgeId[]>;
}

function pairKey(a: number, b: number, n: number): number {
  return a < b ? a * n + b : b * n + a;
}

function buildSimple(g: Graph): SimpleGraph {
  const ids = g.vertices.map((v) => v.id);
  const n = ids.length;
  const index = new Map<VertexId, number>();
  ids.forEach((id, i) => index.set(id, i));

  const pairIds = new Map<number, EdgeId[]>();
  const loopVertices: number[] = [];
  const parallelEdges: { a: number; b: number; id: EdgeId }[] = [];
  for (const e of g.edges) {
    const a = index.get(e.u);
    const b = index.get(e.v);
    if (a === undefined || b === undefined) continue;
    if (a === b) {
      loopVertices.push(a);
      continue;
    }
    const key = pairKey(a, b, n);
    const list = pairIds.get(key);
    if (list) {
      list.push(e.id);
      parallelEdges.push({ a: Math.min(a, b), b: Math.max(a, b), id: e.id });
    } else {
      pairIds.set(key, [e.id]);
    }
  }

  const adj: number[][] = Array.from({ length: n }, () => []);
  const simpleEdges: { a: number; b: number; ids: EdgeId[] }[] = [];
  for (const [key, list] of pairIds) {
    const a = Math.floor(key / n);
    const b = key % n;
    adj[a].push(b);
    adj[b].push(a);
    simpleEdges.push({ a, b, ids: list });
  }
  for (const list of adj) list.sort((x, y) => x - y);
  return { n, ids, index, adj, simpleEdges, loopVertices, parallelEdges, pairIds };
}

function adjacencyFromPairs(n: number, pairs: { a: number; b: number }[]): number[][] {
  const adj: number[][] = Array.from({ length: n }, () => []);
  for (const p of pairs) {
    adj[p.a].push(p.b);
    adj[p.b].push(p.a);
  }
  for (const list of adj) list.sort((x, y) => x - y);
  return adj;
}

// ---------------------------------------------------------------------------
// 内部：left-right 判定（de Fraysseix–Rosenstiehl / Brandes 表述）
// ---------------------------------------------------------------------------

interface LrInterval {
  /** 区间内返回点最低的边；-1 表示空 */
  low: number;
  /** 区间内返回点最高的边；-1 表示空 */
  high: number;
}

interface LrPair {
  left: LrInterval;
  right: LrInterval;
}

type LrEvent =
  | { t: 'edge-count'; n: number; m: number; ok: boolean }
  | { t: 'orient-root'; v: number }
  | { t: 'orient-tree'; ei: number }
  | { t: 'orient-back'; ei: number }
  | { t: 'orient-done' }
  | { t: 'test-back'; ei: number }
  | { t: 'test-constraint'; ei: number; ok: boolean }
  | { t: 'test-trim'; e: number }
  | { t: 'test-done' }
  | { t: 'nonplanar' }
  | { t: 'embed'; start: number; end: number; how: 'first' | 'cw' | 'ccw'; ref: number };

interface LrOutcome {
  planar: boolean;
  events: LrEvent[];
  /** 定向后的有向边（树边向下、回边向上） */
  dirEdges: { src: number; dst: number }[];
  /** 成功时每个顶点的邻点环绕顺序（逆时针）；失败为 null */
  order: number[][] | null;
  /** 每个顶点的高度（DFS 深度） */
  height: number[];
}

const EMPTY_INTERVAL: LrInterval = { low: -1, high: -1 };

function lrRun(n: number, adj: number[][], wantEmbedding: boolean): LrOutcome {
  const events: LrEvent[] = [];
  const E: { src: number; dst: number }[] = [];
  const out: number[][] = Array.from({ length: n }, () => []);
  const oriented = new Set<number>();
  const directedId = new Map<number, number>();
  const height = new Array<number>(n).fill(-1);
  const parentEdge = new Array<number>(n).fill(-1);
  const lowpt: number[] = [];
  const lowpt2: number[] = [];
  const nesting: number[] = [];
  const ref: number[] = [];
  const side: number[] = [];
  const stackBottom: (LrPair | null)[] = [];
  const lowptEdge: number[] = [];
  const roots: number[] = [];

  let m = 0;
  for (let v = 0; v < n; v++) m += adj[v].length;
  m = m / 2;
  if (n > 2 && m > 3 * n - 6) {
    events.push({ t: 'edge-count', n, m, ok: false });
    return { planar: false, events, dirEdges: E, order: null, height };
  }
  events.push({ t: 'edge-count', n, m, ok: true });

  const addEdge = (src: number, dst: number): number => {
    const id = E.length;
    E.push({ src, dst });
    out[src].push(id);
    lowpt.push(0);
    lowpt2.push(0);
    nesting.push(0);
    ref.push(-1);
    side.push(1);
    stackBottom.push(null);
    lowptEdge.push(-1);
    return id;
  };

  // ---------- 阶段一：DFS 定向 + lowpt / lowpt2 / 嵌套深度 ----------
  const ind = new Array<number>(n).fill(0);
  const skipInit = new Set<number>();
  for (let s = 0; s < n; s++) {
    if (height[s] >= 0) continue;
    height[s] = 0;
    roots.push(s);
    events.push({ t: 'orient-root', v: s });
    const st: number[] = [s];
    while (st.length) {
      const v = st.pop()!;
      const e = parentEdge[v];
      const list = adj[v];
      for (let i = ind[v]; i < list.length; i++) {
        const w = list[i];
        const dkey = v * n + w;
        let ei = directedId.get(dkey);
        if (!skipInit.has(dkey)) {
          const pk = pairKey(v, w, n);
          if (oriented.has(pk)) {
            ind[v]++;
            continue;
          }
          oriented.add(pk);
          ei = addEdge(v, w);
          directedId.set(dkey, ei);
          lowpt[ei] = height[v];
          lowpt2[ei] = height[v];
          if (height[w] < 0) {
            parentEdge[w] = ei;
            height[w] = height[v] + 1;
            st.push(v);
            st.push(w);
            skipInit.add(dkey);
            events.push({ t: 'orient-tree', ei });
            break;
          }
          lowpt[ei] = height[w];
          events.push({ t: 'orient-back', ei });
        }
        const id = ei!;
        nesting[id] = 2 * lowpt[id];
        if (lowpt2[id] < height[v]) nesting[id] += 1;
        if (e >= 0) {
          if (lowpt[id] < lowpt[e]) {
            lowpt2[e] = Math.min(lowpt[e], lowpt2[id]);
            lowpt[e] = lowpt[id];
          } else if (lowpt[id] > lowpt[e]) {
            lowpt2[e] = Math.min(lowpt2[e], lowpt[id]);
          } else {
            lowpt2[e] = Math.min(lowpt2[e], lowpt2[id]);
          }
        }
        ind[v]++;
      }
    }
  }
  events.push({ t: 'orient-done' });

  // ---------- 阶段二：测试（冲突对栈） ----------
  const stack: LrPair[] = [];
  const topOf = (): LrPair | null => (stack.length ? stack[stack.length - 1] : null);
  const isEmpty = (iv: LrInterval): boolean => iv.low < 0 && iv.high < 0;
  const conflicting = (iv: LrInterval, b: number): boolean => !isEmpty(iv) && lowpt[iv.high] > lowpt[b];
  const lowest = (p: LrPair): number => {
    if (isEmpty(p.left)) return isEmpty(p.right) ? -1 : lowpt[p.right.low];
    if (isEmpty(p.right)) return lowpt[p.left.low];
    return Math.min(lowpt[p.left.low], lowpt[p.right.low]);
  };
  const swap = (p: LrPair): void => {
    const t = p.left;
    p.left = p.right;
    p.right = t;
  };

  const addConstraints = (ei: number, e: number): boolean => {
    const P: LrPair = { left: { ...EMPTY_INTERVAL }, right: { ...EMPTY_INTERVAL } };
    // 把 e_i 的返回边并入 P.right
    for (;;) {
      const Q = stack.pop();
      if (!Q) break;
      if (!isEmpty(Q.left)) swap(Q);
      if (!isEmpty(Q.left)) return false;
      const qLow = Q.right.low;
      if (qLow >= 0 && lowpt[qLow] > lowpt[e]) {
        if (isEmpty(P.right)) {
          P.right = { low: Q.right.low, high: Q.right.high };
        } else {
          ref[P.right.low] = Q.right.high;
        }
        P.right.low = Q.right.low;
      } else if (qLow >= 0) {
        ref[qLow] = lowptEdge[e];
      }
      if (topOf() === stackBottom[ei]) break;
    }
    // 把 e_1..e_{i-1} 中与 e_i 冲突的返回边并入 P.left
    while (stack.length > 0 && (conflicting(stack[stack.length - 1].left, ei) || conflicting(stack[stack.length - 1].right, ei))) {
      const Q = stack.pop()!;
      if (conflicting(Q.right, ei)) swap(Q);
      if (conflicting(Q.right, ei)) return false;
      if (P.right.low >= 0) ref[P.right.low] = Q.right.high;
      if (Q.right.low >= 0) {
        if (P.right.high < 0) P.right.high = Q.right.high;
        P.right.low = Q.right.low;
      }
      if (isEmpty(P.left)) {
        P.left = { low: Q.left.low, high: Q.left.high };
      } else {
        ref[P.left.low] = Q.left.high;
      }
      P.left.low = Q.left.low;
    }
    if (!(isEmpty(P.left) && isEmpty(P.right))) stack.push(P);
    return true;
  };

  const removeBackEdges = (e: number): void => {
    const u = E[e].src;
    while (stack.length > 0 && lowest(stack[stack.length - 1]) === height[u]) {
      const P = stack.pop()!;
      if (P.left.low >= 0) side[P.left.low] = -1;
    }
    if (stack.length > 0) {
      const P = stack.pop()!;
      while (P.left.high >= 0 && E[P.left.high].dst === u) P.left.high = ref[P.left.high];
      if (P.left.high < 0 && P.left.low >= 0) {
        ref[P.left.low] = P.right.low;
        side[P.left.low] = -1;
        P.left.low = -1;
      }
      while (P.right.high >= 0 && E[P.right.high].dst === u) P.right.high = ref[P.right.high];
      if (P.right.high < 0 && P.right.low >= 0) {
        ref[P.right.low] = P.left.low;
        side[P.right.low] = -1;
        P.right.low = -1;
      }
      stack.push(P);
    }
    if (lowpt[e] < height[u]) {
      const t = topOf();
      if (t) {
        const hl = t.left.high;
        const hr = t.right.high;
        ref[e] = hl >= 0 && (hr < 0 || lowpt[hl] > lowpt[hr]) ? hl : hr;
      }
    }
  };

  const ordered = out.map((list) => [...list].sort((a, b) => nesting[a] - nesting[b]));
  const indT = new Array<number>(n).fill(0);
  const skipInitT = new Set<number>();
  for (const root of roots) {
    const st: number[] = [root];
    while (st.length) {
      const v = st.pop()!;
      const e = parentEdge[v];
      let skipFinal = false;
      const list = ordered[v];
      for (let i = indT[v]; i < list.length; i++) {
        const ei = list[i];
        const w = E[ei].dst;
        if (!skipInitT.has(ei)) {
          stackBottom[ei] = topOf();
          if (ei === parentEdge[w]) {
            st.push(v);
            st.push(w);
            skipInitT.add(ei);
            skipFinal = true;
            break;
          }
          lowptEdge[ei] = ei;
          stack.push({ left: { ...EMPTY_INTERVAL }, right: { low: ei, high: ei } });
          events.push({ t: 'test-back', ei });
        }
        if (lowpt[ei] < height[v]) {
          if (list[0] === ei) {
            if (e >= 0) lowptEdge[e] = lowptEdge[ei];
          } else {
            const ok = addConstraints(ei, e);
            events.push({ t: 'test-constraint', ei, ok });
            if (!ok) {
              events.push({ t: 'nonplanar' });
              return { planar: false, events, dirEdges: E, order: null, height };
            }
          }
        }
        indT[v]++;
      }
      if (!skipFinal && e >= 0) {
        removeBackEdges(e);
        events.push({ t: 'test-trim', e });
      }
    }
  }
  events.push({ t: 'test-done' });

  if (!wantEmbedding) return { planar: true, events, dirEdges: E, order: null, height };

  // ---------- 阶段三：构造嵌入（旋转系统） ----------
  const signOf = (e0: number): number => {
    const chain: number[] = [];
    let cur = e0;
    let guard = 0;
    while (ref[cur] >= 0 && guard++ < E.length + 5) {
      chain.push(cur);
      cur = ref[cur];
    }
    for (let i = chain.length - 1; i >= 0; i--) {
      const x = chain[i];
      const r = ref[x];
      side[x] = side[x] * side[r];
      ref[x] = -1;
    }
    return side[e0];
  };
  for (let ei = 0; ei < E.length; ei++) nesting[ei] = signOf(ei) * nesting[ei];
  const ordered2 = out.map((list) => [...list].sort((a, b) => nesting[a] - nesting[b]));

  const order: number[][] = Array.from({ length: n }, () => []);
  const leftmost = new Array<number>(n).fill(-1);
  const addFirst = (start: number, end: number): void => {
    order[start].push(end);
    leftmost[start] = end;
    events.push({ t: 'embed', start, end, how: 'first', ref: -1 });
  };
  /** 把 end 插到 refNbr 的逆时针紧邻位置 */
  const insertCCW = (start: number, refNbr: number, end: number): void => {
    if (refNbr < 0 || order[start].length === 0) {
      addFirst(start, end);
      return;
    }
    const arr = order[start];
    const idx = arr.indexOf(refNbr);
    arr.splice(idx + 1, 0, end);
    if (leftmost[start] === refNbr) leftmost[start] = end;
    events.push({ t: 'embed', start, end, how: 'ccw', ref: refNbr });
  };
  /** 把 end 插到 refNbr 的顺时针紧邻位置 */
  const insertCW = (start: number, refNbr: number, end: number): void => {
    if (refNbr < 0 || order[start].length === 0) {
      addFirst(start, end);
      return;
    }
    const arr = order[start];
    const idx = arr.indexOf(refNbr);
    arr.splice(idx, 0, end);
    events.push({ t: 'embed', start, end, how: 'cw', ref: refNbr });
  };
  const addHalfEdgeFirst = (start: number, end: number): void => {
    const lm = leftmost[start];
    if (lm < 0 || order[start].length === 0) addFirst(start, end);
    else insertCCW(start, lm, end);
  };

  for (let v = 0; v < n; v++) {
    let prev = -1;
    for (const ei of ordered2[v]) {
      const w = E[ei].dst;
      if (prev < 0) addHalfEdgeFirst(v, w);
      else insertCW(v, prev, w);
      prev = w;
    }
  }

  const leftRef = new Array<number>(n).fill(-1);
  const rightRef = new Array<number>(n).fill(-1);
  const ind2 = new Array<number>(n).fill(0);
  for (const root of roots) {
    const st: number[] = [root];
    while (st.length) {
      const v = st.pop()!;
      const list = ordered2[v];
      for (let i = ind2[v]; i < list.length; i++) {
        ind2[v]++;
        const ei = list[i];
        const w = E[ei].dst;
        if (ei === parentEdge[w]) {
          addHalfEdgeFirst(w, v);
          leftRef[v] = w;
          rightRef[v] = w;
          st.push(v);
          st.push(w);
          break;
        }
        if (side[ei] === 1) {
          insertCW(w, rightRef[w], v);
        } else {
          insertCCW(w, leftRef[w], v);
          leftRef[w] = v;
        }
      }
    }
  }

  return { planar: true, events, dirEdges: E, order, height };
}

/** 便捷判定：仅回答是否可平面（不返回嵌入）。 */
export function isPlanar(g: Graph): boolean {
  const sg = buildSimple(g);
  return lrRun(sg.n, sg.adj, false).planar;
}

// ---------------------------------------------------------------------------
// 旋转系统：由顶点坐标按极角排序
// ---------------------------------------------------------------------------

/**
 * 由当前顶点坐标（x, y）按极角升序得到每个顶点的旋转系统。
 * 极角用 atan2(dy, dx)，因此在数学坐标系（y 向上）下是逆时针顺序。
 * 自环不参与旋转系统（它无法给出有意义的环绕顺序）。
 */
export function rotationFromPositions(g: Graph): Rotation {
  const pos = new Map(g.vertices.map((v) => [v.id, v] as const));
  const rot: Rotation = {};
  for (const v of g.vertices) {
    const list: { id: EdgeId; angle: number }[] = [];
    for (const e of g.edges) {
      if (e.u === e.v) continue;
      if (e.u !== v.id && e.v !== v.id) continue;
      const otherId = e.u === v.id ? e.v : e.u;
      const o = pos.get(otherId);
      if (!o) continue;
      list.push({ id: e.id, angle: Math.atan2(o.y - v.y, o.x - v.x) });
    }
    list.sort((a, b) => (a.angle !== b.angle ? a.angle - b.angle : a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
    rot[v.id] = list.map((x) => x.id);
  }
  return rot;
}

// ---------------------------------------------------------------------------
// 面：半边遍历（必须计入外部面）
// ---------------------------------------------------------------------------

/**
 * 由旋转系统计算面。规则：对半边 (v→w, 边 e)，下一条半边是
 * (w→x, rotation[w] 中紧随 e 的那条边)。每条半边恰好属于一个面，
 * 因此每条边恰好在面遍历中出现 2 次；桥的两条半边落在同一个面里。
 */
export function facesFromRotation(g: Graph, rotation: Rotation): FacesResult {
  const edgeById = new Map(g.edges.map((e) => [e.id, e] as const));
  const indexIn = new Map<VertexId, Map<EdgeId, number>>();

  for (const v of g.vertices) {
    const list = rotation[v.id] ?? [];
    const expected = g.edges
      .filter((e) => e.u !== e.v && (e.u === v.id || e.v === v.id))
      .map((e) => e.id)
      .sort();
    const got = [...list].sort();
    if (expected.length !== got.length || expected.some((id, i) => id !== got[i])) {
      throw new Error(`旋转系统不合法：顶点 ${v.label} 的环绕顺序必须恰好是它的全部非自环边`);
    }
    const m = new Map<EdgeId, number>();
    list.forEach((id, i) => m.set(id, i));
    indexIn.set(v.id, m);
  }

  let totalDarts = 0;
  for (const e of g.edges) if (e.u !== e.v) totalDarts += 2;

  const visited = new Set<string>();
  const dartFace = new Map<string, number>();
  const faces: FaceInfo[] = [];
  const occurrences: Record<EdgeId, number> = {};

  for (const v of g.vertices) {
    for (const eid of rotation[v.id] ?? []) {
      const key = `${v.id}|${eid}`;
      if (visited.has(key)) continue;
      const edges: EdgeId[] = [];
      const vertices: VertexId[] = [];
      let cv = v.id;
      let ce = eid;
      let guard = 0;
      while (!visited.has(`${cv}|${ce}`)) {
        visited.add(`${cv}|${ce}`);
        dartFace.set(`${cv}|${ce}`, faces.length);
        vertices.push(cv);
        edges.push(ce);
        occurrences[ce] = (occurrences[ce] ?? 0) + 1;
        const e = edgeById.get(ce)!;
        const ov = e.u === cv ? e.v : e.u;
        const list = rotation[ov];
        const idx = indexIn.get(ov)!.get(ce)!;
        const next = list[(idx + 1) % list.length];
        cv = ov;
        ce = next;
        if (++guard > totalDarts + 2) throw new Error('面遍历未收敛：旋转系统不合法');
      }
      faces.push({ edges, vertices });
    }
  }

  const bridges: EdgeId[] = [];
  for (const e of g.edges) {
    if (e.u === e.v) continue;
    if (dartFace.get(`${e.u}|${e.id}`) === dartFace.get(`${e.v}|${e.id}`)) bridges.push(e.id);
  }

  const pos = new Map(g.vertices.map((v) => [v.id, v] as const));
  const areaOf = (f: FaceInfo): number => {
    let s = 0;
    for (let i = 0; i < f.vertices.length; i++) {
      const a = pos.get(f.vertices[i]);
      const b = pos.get(f.vertices[(i + 1) % f.vertices.length]);
      if (!a || !b) continue;
      s += a.x * b.y - b.x * a.y;
    }
    return s / 2;
  };
  const areas = faces.map(areaOf);
  let outerFaceIndex = 0;
  // rotationFromPositions 按 atan2 升序排列，遍历时沿入边的下一条边离开。
  // 以同一套坐标做鞋带求和时，内面的绕向为负，外面为正。桥的两次贡献抵消。
  let maxArea = -Infinity;
  for (let i = 0; i < faces.length; i++) {
    if (areas[i] > maxArea) {
      maxArea = areas[i];
      outerFaceIndex = i;
    }
  }
  if (faces.length > 0 && maxArea < 1e-9) {
    // 退化（面积全为 0，例如一棵树）：取边数最多的面
    let best = -1;
    outerFaceIndex = 0;
    for (let i = 0; i < faces.length; i++) {
      if (faces[i].edges.length > best) {
        best = faces[i].edges.length;
        outerFaceIndex = i;
      }
    }
  }

  const note =
    '面由半边遍历得到：每条半边恰好属于一个面，所以每条边在面遍历中恰出现 2 次。' +
    '桥的两条半边落在同一个面里（该边在同一个面中出现两次），因此「每条边属于两个面」应理解为「每条边的两条半边各属于一个面」。' +
    '按坐标的极角顺序遍历时，带符号面积最大的一圈标为外部面。对非连通图、退化画法或自定义旋转顺序，这个标记只供参考。';

  return {
    faces,
    faceCount: faces.length,
    outerFaceIndex,
    bridges,
    edgeOccurrences: occurrences,
    note,
  };
}

// ---------------------------------------------------------------------------
// 对偶图（面邻接图）
// ---------------------------------------------------------------------------

export interface DualGraphResult {
  /** 对偶图：顶点 f0..f{k-1}，边与原图非自环边一一对应（对偶边 ID = 原边 ID） */
  graph: Graph;
  /** 对偶顶点 ID → 面序号 */
  faceOfVertex: Map<VertexId, number>;
  /** 原边 ID → 它两侧的面序号（桥时两侧相同，对偶图里是一条自环） */
  facesOfEdge: Map<EdgeId, [number, number]>;
}

export function dualGraph(g: Graph, rotation: Rotation): DualGraphResult {
  const fr = facesFromRotation(g, rotation);
  const dartFace = new Map<string, number>();
  fr.faces.forEach((f, fi) => f.vertices.forEach((v, i) => dartFace.set(`${v}|${f.edges[i]}`, fi)));
  const pos = new Map(g.vertices.map((v) => [v.id, v] as const));

  const vertices: Vertex[] = fr.faces.map((f, i) => {
    let x = 0;
    let y = 0;
    let c = 0;
    for (const vid of f.vertices) {
      const p = pos.get(vid);
      if (!p) continue;
      x += p.x;
      y += p.y;
      c++;
    }
    return { id: `f${i}`, label: `F${i + 1}`, x: c ? x / c : 0, y: c ? y / c : 0 };
  });

  const edges: Edge[] = [];
  const faceOfVertex = new Map<VertexId, number>();
  vertices.forEach((v, i) => faceOfVertex.set(v.id, i));
  const facesOfEdge = new Map<EdgeId, [number, number]>();
  for (const e of g.edges) {
    if (e.u === e.v) continue;
    const a = dartFace.get(`${e.u}|${e.id}`);
    const b = dartFace.get(`${e.v}|${e.id}`);
    if (a === undefined || b === undefined) continue;
    facesOfEdge.set(e.id, [a, b]);
    edges.push({ id: e.id, u: `f${a}`, v: `f${b}`, w: 1 });
  }

  return { graph: { directed: false, vertices, edges }, faceOfVertex, facesOfEdge };
}

// ---------------------------------------------------------------------------
// 几何交叉：当前画法里真正相交的边对
// ---------------------------------------------------------------------------

const EPS = 1e-9;

function cross(ax: number, ay: number, bx: number, by: number, cx: number, cy: number): number {
  return (bx - ax) * (cy - ay) - (by - ay) * (cx - ax);
}

function onSegment(ax: number, ay: number, bx: number, by: number, px: number, py: number): boolean {
  return (
    Math.min(ax, bx) - EPS <= px &&
    px <= Math.max(ax, bx) + EPS &&
    Math.min(ay, by) - EPS <= py &&
    py <= Math.max(ay, by) + EPS
  );
}

function segmentsIntersect(
  p1: { x: number; y: number },
  p2: { x: number; y: number },
  p3: { x: number; y: number },
  p4: { x: number; y: number },
): boolean {
  const d1 = cross(p3.x, p3.y, p4.x, p4.y, p1.x, p1.y);
  const d2 = cross(p3.x, p3.y, p4.x, p4.y, p2.x, p2.y);
  const d3 = cross(p1.x, p1.y, p2.x, p2.y, p3.x, p3.y);
  const d4 = cross(p1.x, p1.y, p2.x, p2.y, p4.x, p4.y);
  if (((d1 > EPS && d2 < -EPS) || (d1 < -EPS && d2 > EPS)) && ((d3 > EPS && d4 < -EPS) || (d3 < -EPS && d4 > EPS))) {
    return true;
  }
  if (Math.abs(d1) <= EPS && onSegment(p3.x, p3.y, p4.x, p4.y, p1.x, p1.y)) return true;
  if (Math.abs(d2) <= EPS && onSegment(p3.x, p3.y, p4.x, p4.y, p2.x, p2.y)) return true;
  if (Math.abs(d3) <= EPS && onSegment(p1.x, p1.y, p2.x, p2.y, p3.x, p3.y)) return true;
  if (Math.abs(d4) <= EPS && onSegment(p1.x, p1.y, p2.x, p2.y, p4.x, p4.y)) return true;
  return false;
}

/**
 * 统计当前画法中真正相交的边对数。共享端点的边不算相交（它们只在该端点相遇）。
 * 注意：这只是「当前画法」的性质，与可平面性无关——可平面图画错了也会有交叉。
 */
export function geometricCrossings(g: Graph): { count: number; pairs: [EdgeId, EdgeId][] } {
  const pos = new Map(g.vertices.map((v) => [v.id, v] as const));
  const pairs: [EdgeId, EdgeId][] = [];
  const edges = g.edges;
  for (let i = 0; i < edges.length; i++) {
    const a = edges[i];
    if (a.u === a.v) continue;
    for (let j = i + 1; j < edges.length; j++) {
      const b = edges[j];
      if (b.u === b.v) continue;
      if (a.u === b.u || a.u === b.v || a.v === b.u || a.v === b.v) continue;
      const p1 = pos.get(a.u);
      const p2 = pos.get(a.v);
      const p3 = pos.get(b.u);
      const p4 = pos.get(b.v);
      if (!p1 || !p2 || !p3 || !p4) continue;
      if (segmentsIntersect(p1, p2, p3, p4)) pairs.push([a.id, b.id]);
    }
  }
  return { count: pairs.length, pairs };
}

// ---------------------------------------------------------------------------
// 嵌入 → 旋转系统 / 欧拉公式校验
// ---------------------------------------------------------------------------

/** 把 LR 嵌入（邻点顺序）翻译成以边 ID 表示的旋转系统；平行边紧挨着代表边插入。 */
function rotationFromLrOrder(sg: SimpleGraph, order: number[][]): Rotation {
  const rot: Rotation = {};
  for (let v = 0; v < sg.n; v++) {
    const list: EdgeId[] = [];
    for (const w of order[v]) {
      const ids = sg.pairIds.get(pairKey(v, w, sg.n));
      if (ids) for (const id of ids) list.push(id);
    }
    rot[sg.ids[v]] = list;
  }
  return rot;
}

export interface EulerCheck {
  /** 有边的顶点数（孤立点与只有自环的顶点不参与） */
  n: number;
  /** 非自环边数 */
  m: number;
  /** 面数（含外部面） */
  f: number;
  /** 至少含一条边的连通分支数 */
  components: number;
  /** n − m + f = 2·components 是否成立（连通图即欧拉公式 n − m + f = 2） */
  holds: boolean;
  formula: string;
}

function countEdgeComponents(vertices: VertexId[], edges: Edge[]): number {
  const parent = new Map<VertexId, VertexId>();
  for (const v of vertices) parent.set(v, v);
  const find = (x: VertexId): VertexId => {
    let r = x;
    while (parent.get(r) !== r) r = parent.get(r)!;
    return r;
  };
  for (const e of edges) {
    const a = find(e.u);
    const b = find(e.v);
    if (a !== b) parent.set(a, b);
  }
  const roots = new Set<VertexId>();
  for (const v of vertices) roots.add(find(v));
  return roots.size;
}

export function eulerCheck(g: Graph, fr: FacesResult): EulerCheck {
  const nonLoop = g.edges.filter((e) => e.u !== e.v);
  const touched = new Set<VertexId>();
  for (const e of nonLoop) {
    touched.add(e.u);
    touched.add(e.v);
  }
  const vertices = g.vertices.map((v) => v.id).filter((id) => touched.has(id));
  const n = vertices.length;
  const m = nonLoop.length;
  const f = fr.faceCount;
  const components = countEdgeComponents(vertices, nonLoop);
  const lhs = n - m + f;
  return {
    n,
    m,
    f,
    components,
    holds: lhs === 2 * components,
    formula:
      components <= 1
        ? `n − m + f = ${n} − ${m} + ${f} = ${lhs}`
        : `n − m + f = ${n} − ${m} + ${f} = ${lhs}（非连通：应为 2·c = ${2 * components}）`,
  };
}

// ---------------------------------------------------------------------------
// 不可平面证据：边极小不可平面子图 = K5 / K3,3 的细分
// ---------------------------------------------------------------------------

function classifyKuratowski(n: number, adj: number[][]): 'K5' | 'K3,3' | undefined {
  let d2 = 0;
  let d3 = 0;
  let d4 = 0;
  let other = 0;
  for (let v = 0; v < n; v++) {
    const d = adj[v].length;
    if (d === 2) d2++;
    else if (d === 3) d3++;
    else if (d === 4) d4++;
    else if (d > 0) other++;
  }
  if (other > 0) return undefined;
  if (d4 === 5 && d3 === 0) return 'K5';
  if (d3 === 6 && d4 === 0) return 'K3,3';
  return undefined;
}

export interface KuratowskiSubgraph {
  vertices: VertexId[];
  edges: EdgeId[];
  /** 'K5' | 'K3,3'；度序列不符合细分特征时为 undefined */
  type?: 'K5' | 'K3,3';
  /** 细分点（度恰为 2 的顶点）个数 */
  subdivisionVertices: number;
}

function extractKuratowski(sg: SimpleGraph): KuratowskiSubgraph {
  let keep = sg.simpleEdges.slice();
  for (let i = 0; i < keep.length; ) {
    const trial = keep.slice(0, i).concat(keep.slice(i + 1));
    if (!lrRun(sg.n, adjacencyFromPairs(sg.n, trial), false).planar) keep = trial;
    else i++;
  }
  const used = new Set<number>();
  for (const e of keep) {
    used.add(e.a);
    used.add(e.b);
  }
  const adj = adjacencyFromPairs(sg.n, keep);
  const type = classifyKuratowski(sg.n, adj);
  let subdiv = 0;
  for (let v = 0; v < sg.n; v++) if (used.has(v) && adj[v].length === 2) subdiv++;
  return {
    vertices: sg.ids.filter((_, i) => used.has(i)),
    edges: keep.map((e) => e.ids[0]),
    type,
    subdivisionVertices: subdiv,
  };
}

// ---------------------------------------------------------------------------
// 可平面性判定（对外）
// ---------------------------------------------------------------------------

export interface PlanarityResult {
  planar: boolean;
  reason: string;
  kuratowski?: KuratowskiSubgraph;
}

export const PLANARITY_PSEUDOCODE = [
  '预处理: 删去自环、合并平行边（都不影响可平面性），得到简单图 G′',
  '若 n > 2 且 m > 3n − 6: 不可平面（必要条件，不是充分条件）',
  'DFS 定向: 树边向下、回边向上；lowpt(e)、lowpt2(e) 是 e 下方最低 / 次低返回点的高度',
  '嵌套深度 nd(e) = 2·lowpt(e) + [lowpt2(e) < height(v)]；每个顶点的出边按 nd 升序排列',
  '测试: 按 DFS 顺序扫描出边，用冲突对栈 S 记录「左 / 右」约束',
  'add_constraints(e_i, e): 把 e_i 的返回边并入 P.right；左右两侧同时冲突 → 不可平面',
  'remove_back_edges(e): 弹掉返回到父顶点的回边，并为 e 选定参照边 ref[e]',
  '结论: 全程无矛盾 ⇔ 可平面（de Fraysseix–Rosenstiehl 定理）',
  '不可平面时: 逐边删除并重测，得到边极小不可平面子图 = K5 或 K3,3 的细分（Kuratowski 定理）',
];

export const PLANARITY_PRECONDITIONS = [
  '可平面性是图的性质，与画法无关：当前画法有交叉不代表不可平面；不可平面图无论怎么画都必然有交叉',
  '本判定对无向图进行；有向图的弧按无向边处理',
  '自环与平行边不影响可平面性：判定前会删去自环、合并平行边',
  '实现的是线性时间的 left-right 判定（de Fraysseix–Rosenstiehl），不是「画法有交叉就判不可平面」',
  '不可平面时给出的证据是「边极小不可平面子图」，由逐边删除 + 重新判定得到，它必为 K5 或 K3,3 的细分',
];

export function runPlanarityTest(g: Graph): AlgorithmRun<PlanarityResult> {
  const sg = buildSimple(g);
  const labelOf = new Map(g.vertices.map((v) => [v.id, v.label] as const));
  const name = (i: number) => labelOf.get(sg.ids[i]) ?? sg.ids[i];
  const lr = lrRun(sg.n, sg.adj, true);
  const edgeIdOf = (ei: number): EdgeId => {
    const d = lr.dirEdges[ei];
    return sg.pairIds.get(pairKey(d.src, d.dst, sg.n))![0];
  };
  const edgeName = (ei: number) => `${name(lr.dirEdges[ei].src)}→${name(lr.dirEdges[ei].dst)}`;

  const steps: Step[] = [];
  let vMarks: Record<VertexId, MarkRole[]> = {};
  let eMarks: Record<EdgeId, MarkRole[]> = {};
  let vLabels: Record<VertexId, string> = {};
  const h = new Array<number>(sg.n).fill(-1);

  const addV = (i: number, role: MarkRole) => {
    const id = sg.ids[i];
    const list = vMarks[id] ?? [];
    if (!list.includes(role)) vMarks[id] = [...list, role];
  };
  const addE = (id: EdgeId, role: MarkRole) => {
    const list = eMarks[id] ?? [];
    if (!list.includes(role)) eMarks[id] = [...list, role];
  };
  const clearCurrent = () => {
    for (const k of Object.keys(vMarks)) vMarks[k] = vMarks[k].filter((r) => r !== 'current');
    for (const k of Object.keys(eMarks)) eMarks[k] = eMarks[k].filter((r) => r !== 'current');
  };
  const refreshLabels = () => {
    vLabels = {};
    for (let i = 0; i < sg.n; i++) if (h[i] >= 0) vLabels[sg.ids[i]] = `h=${h[i]}`;
  };
  const snapshot = (note?: string): StepState => ({
    table: {
      headers: ['顶点', '高度', '状态'],
      rows: sg.ids.map((id, i) => ({
        key: id,
        cells: [
          { value: name(i) },
          { value: h[i] < 0 ? '—' : String(h[i]) },
          { value: h[i] < 0 ? '未定向' : '已定向' },
        ],
      })),
    },
    note,
  });
  const push = (kind: string, codeLine: number, title: string, why: string, note?: string) => {
    steps.push({
      kind,
      codeLine,
      title,
      why,
      vertexMarks: cloneMarks(vMarks),
      edgeMarks: cloneMarks(eMarks),
      vertexLabels: cloneLabels(vLabels),
      state: snapshot(note),
    });
  };

  push(
    'init',
    1,
    '预处理：化简为简单图',
    `自环 ${sg.loopVertices.length} 个、平行边 ${sg.parallelEdges.length} 条都不影响可平面性，先去掉，得到 n = ${sg.n}、m = ${sg.simpleEdges.length} 的简单图。`,
  );

  for (const ev of lr.events) {
    switch (ev.t) {
      case 'edge-count': {
        push(
          'edge-count',
          2,
          `边数上界检查：m = ${ev.m}，3n − 6 = ${3 * ev.n - 6}`,
          ev.ok
            ? '满足 m ≤ 3n − 6。注意这只是必要条件：满足它不代表可平面，还得继续判定。'
            : 'm > 3n − 6，平面图不可能有这么多边，直接判定不可平面。',
        );
        break;
      }
      case 'orient-root': {
        clearCurrent();
        h[ev.v] = 0;
        addV(ev.v, 'current');
        addV(ev.v, 'visited');
        refreshLabels();
        push('orient-root', 3, `从 ${name(ev.v)} 开始 DFS 定向`, '它是所在连通分支的根，高度记为 0。');
        break;
      }
      case 'orient-tree': {
        const d = lr.dirEdges[ev.ei];
        clearCurrent();
        h[d.dst] = h[d.src] + 1;
        addV(d.src, 'current');
        addV(d.dst, 'visited');
        addE(edgeIdOf(ev.ei), 'tree');
        refreshLabels();
        push(
          'orient-tree',
          3,
          `树边 ${edgeName(ev.ei)}`,
          `${name(d.dst)} 尚未访问，沿树边下探，它的高度 = ${h[d.src]} + 1 = ${h[d.dst]}。`,
        );
        break;
      }
      case 'orient-back': {
        const d = lr.dirEdges[ev.ei];
        clearCurrent();
        addV(d.src, 'current');
        addE(edgeIdOf(ev.ei), 'back');
        push(
          'orient-back',
          3,
          `回边 ${edgeName(ev.ei)}`,
          `${name(d.dst)} 已经访问过且是 ${name(d.src)} 的祖先，这条边向上定向，返回点高度 = ${h[d.dst]}。`,
        );
        break;
      }
      case 'orient-done': {
        clearCurrent();
        push(
          'orient-done',
          4,
          '定向完成：按嵌套深度排序出边',
          '每条边的嵌套深度 nd(e) = 2·lowpt(e) + [lowpt2(e) < height(v)]；出边按 nd 升序排列，保证下面的测试按正确的嵌套顺序进行。',
        );
        break;
      }
      case 'test-back': {
        clearCurrent();
        addE(edgeIdOf(ev.ei), 'current');
        push(
          'test-back',
          5,
          `回边 ${edgeName(ev.ei)} 入栈`,
          '返回边本身不产生约束，先压入一个只有右区间的冲突对，等它上面的边一起决定左右。',
        );
        break;
      }
      case 'test-constraint': {
        clearCurrent();
        addE(edgeIdOf(ev.ei), 'current');
        push(
          'test-constraint',
          6,
          ev.ok ? `合并 ${edgeName(ev.ei)} 的约束` : `合并 ${edgeName(ev.ei)} 的约束时出现矛盾`,
          ev.ok
            ? '把这条边下方的返回边并入冲突对；左右两侧没有被同时占用，说明还能排下。'
            : '同一条返回边既被要求放在左边、又被要求放在右边，left-right 划分不存在。',
        );
        break;
      }
      case 'test-trim': {
        clearCurrent();
        const d = lr.dirEdges[ev.e];
        addE(edgeIdOf(ev.e), 'current');
        push(
          'test-trim',
          7,
          `收尾：弹掉返回到 ${name(d.src)} 的回边`,
          `${name(d.dst)} 的子树已经扫完，返回到父顶点 ${name(d.src)} 的回边不再影响更上层的排布，可以从栈里清掉。`,
        );
        break;
      }
      case 'test-done': {
        clearCurrent();
        push('test-done', 8, '测试通过', '整个 DFS 过程中冲突对栈始终没有出现矛盾，left-right 划分存在。');
        break;
      }
      case 'nonplanar': {
        push('nonplanar', 6, '发现矛盾：图不可平面', '出现了左右两侧同时冲突的返回边，按 left-right 定理，图不可平面。');
        break;
      }
      case 'embed':
        break;
    }
  }

  if (lr.planar && lr.order) {
    const rotation = rotationFromLrOrder(sg, lr.order);
    const fr = facesFromRotation(g, rotation);
    const ec = eulerCheck(g, fr);
    const reason =
      `可平面：LR 判定全程没有出现冲突对。构造出的旋转系统给出 ${fr.faceCount} 个面（含外部面），` +
      `${ec.formula}${ec.holds ? '，欧拉公式成立。' : '。'}`;
    clearCurrent();
    for (const e of g.edges) if (e.u !== e.v) addE(e.id, 'highlight');
    push('done', 8, '结论：可平面', reason);
    return { steps, result: { planar: true, reason }, pseudocode: PLANARITY_PSEUDOCODE, preconditions: PLANARITY_PRECONDITIONS };
  }

  // 不可平面：逐边删除求边极小子图
  let keep = sg.simpleEdges.slice();
  for (let i = 0; i < keep.length; ) {
    const trial = keep.slice(0, i).concat(keep.slice(i + 1));
    const stillNonPlanar = !lrRun(sg.n, adjacencyFromPairs(sg.n, trial), false).planar;
    const eid = keep[i].ids[0];
    const label = `${name(keep[i].a)}–${name(keep[i].b)}`;
    if (stillNonPlanar) {
      keep = trial;
      addE(eid, 'removed');
      push('kuratowski', 9, `删除边 ${label}`, '删掉它之后图仍然不可平面，说明它不是「不可平面」的必要证据，可以删。');
    } else {
      addE(eid, 'conflict');
      push('kuratowski', 9, `保留边 ${label}`, '删掉它之后图就变可平面了，说明任何不可平面证据都必须包含它。');
      i++;
    }
  }
  const used = new Set<number>();
  for (const e of keep) {
    used.add(e.a);
    used.add(e.b);
  }
  const adj = adjacencyFromPairs(sg.n, keep);
  const type = classifyKuratowski(sg.n, adj);
  let subdiv = 0;
  for (let v = 0; v < sg.n; v++) if (used.has(v) && adj[v].length === 2) subdiv++;
  const kuratowski: KuratowskiSubgraph = {
    vertices: sg.ids.filter((_, i) => used.has(i)),
    edges: keep.map((e) => e.ids[0]),
    type,
    subdivisionVertices: subdiv,
  };
  const reason =
    `不可平面：LR 判定出现冲突对。逐边删除后得到边极小不可平面子图（${kuratowski.vertices.length} 个顶点、${kuratowski.edges.length} 条边），` +
    (type
      ? `它是 ${type} 的细分${subdiv > 0 ? `（含 ${subdiv} 个细分点）` : ''}。`
      : '它的度序列不符合 K5 / K3,3 细分的特征，无法给出细分类型。');
  clearCurrent();
  for (const id of kuratowski.edges) addE(id, 'conflict');
  for (const id of kuratowski.vertices) addV(sg.index.get(id)!, 'conflict');
  push('done', 9, '结论：不可平面', reason);
  return {
    steps,
    result: { planar: false, reason, kuratowski },
    pseudocode: PLANARITY_PSEUDOCODE,
    preconditions: PLANARITY_PRECONDITIONS,
  };
}

// ---------------------------------------------------------------------------
// 平面嵌入（旋转系统）的构造
// ---------------------------------------------------------------------------

export interface PlanarEmbeddingResult {
  planar: boolean;
  rotation: Rotation | null;
  faces: FaceInfo[];
  faceCount: number;
  outerFaceIndex: number;
  euler: EulerCheck | null;
  reason: string;
}

export const EMBEDDING_PSEUDOCODE = [
  '先用 left-right 判定确认可平面（不可平面图不存在平面嵌入）',
  '按带符号的嵌套深度给每个顶点的出边排序，插入初始的半边骨架',
  '再按 DFS 顺序逐条插入剩余半边:',
  '  树边 (v,w): 把半边 (w→v) 插到 w 的最逆时针位置（成为新的最左邻边）',
  '  回边 (v,w): side[e] = +1 时插到 w 的 right_ref 的顺时针紧邻；否则插到 left_ref 的逆时针紧邻',
  '全部插入后，每个顶点周围得到一个环绕顺序，即旋转系统',
  '由旋转系统做半边遍历得到面（含外部面）',
  '验证欧拉公式 n − m + f = 2（非连通时为 n − m + f = 2c）',
];

export const EMBEDDING_PRECONDITIONS = [
  '只对可平面图有意义：不可平面图不存在平面嵌入，本函数会直接说明',
  '自环不参与旋转系统与面遍历；平行边紧挨着代表边插入（各自围出一个二角形面）',
  '面数含外部面；桥的两条半边落在同一个面里',
  '欧拉公式对「有边的连通图」是 n − m + f = 2；非连通时为 n − m + f = 2c（c 为有边的连通分支数）',
  '孤立点与只有自环的顶点不参与面遍历，也不计入这里的 n',
];

export function runPlanarEmbedding(g: Graph): AlgorithmRun<PlanarEmbeddingResult> {
  const sg = buildSimple(g);
  const labelOf = new Map(g.vertices.map((v) => [v.id, v.label] as const));
  const name = (i: number) => labelOf.get(sg.ids[i]) ?? sg.ids[i];
  const lr = lrRun(sg.n, sg.adj, true);
  const edgeIdOfPair = (a: number, b: number): EdgeId => sg.pairIds.get(pairKey(a, b, sg.n))![0];

  const steps: Step[] = [];
  let vMarks: Record<VertexId, MarkRole[]> = {};
  let eMarks: Record<EdgeId, MarkRole[]> = {};
  const addV = (i: number, role: MarkRole) => {
    const id = sg.ids[i];
    const list = vMarks[id] ?? [];
    if (!list.includes(role)) vMarks[id] = [...list, role];
  };
  const addE = (id: EdgeId, role: MarkRole) => {
    const list = eMarks[id] ?? [];
    if (!list.includes(role)) eMarks[id] = [...list, role];
  };
  const partial: number[][] = Array.from({ length: sg.n }, () => []);
  const rotText = (v: number) =>
    partial[v].length === 0 ? '（空）' : partial[v].map((w) => name(w)).join(' → ');
  const push = (kind: string, codeLine: number, title: string, why: string, note?: string) => {
    steps.push({
      kind,
      codeLine,
      title,
      why,
      vertexMarks: cloneMarks(vMarks),
      edgeMarks: cloneMarks(eMarks),
      vertexLabels: {},
      state: {
        table: {
          headers: ['顶点', '当前环绕顺序（逆时针）'],
          rows: sg.ids.map((id, i) => ({ key: id, cells: [{ value: name(i) }, { value: rotText(i) }] })),
        },
        note,
      },
    });
  };

  push(
    'init',
    1,
    '先做 left-right 判定',
    `化简后 n = ${sg.n}、m = ${sg.simpleEdges.length}；只有可平面图才谈得上构造平面嵌入。`,
  );

  for (const ev of lr.events) {
    switch (ev.t) {
      case 'edge-count':
        push(
          'edge-count',
          1,
          `边数上界：m = ${ev.m}，3n − 6 = ${3 * ev.n - 6}`,
          ev.ok ? '满足必要条件，继续判定。' : '超过 3n − 6，不可能可平面。',
        );
        break;
      case 'orient-root':
        addV(ev.v, 'visited');
        break;
      case 'orient-tree':
        addE(edgeIdOfPair(lr.dirEdges[ev.ei].src, lr.dirEdges[ev.ei].dst), 'tree');
        addV(lr.dirEdges[ev.ei].dst, 'visited');
        break;
      case 'orient-back':
        addE(edgeIdOfPair(lr.dirEdges[ev.ei].src, lr.dirEdges[ev.ei].dst), 'back');
        break;
      case 'test-constraint':
        if (!ev.ok) push('nonplanar', 1, '判定失败：不可平面', 'left-right 划分不存在，因此不存在平面嵌入。');
        break;
      case 'embed': {
        const arr = partial[ev.start];
        if (ev.how === 'first' || ev.ref < 0) arr.push(ev.end);
        else if (ev.how === 'ccw') arr.splice(arr.indexOf(ev.ref) + 1, 0, ev.end);
        else arr.splice(arr.indexOf(ev.ref), 0, ev.end);
        const eid = edgeIdOfPair(ev.start, ev.end);
        addE(eid, 'current');
        addV(ev.start, 'current');
        const howText =
          ev.how === 'first'
            ? '这是该顶点的第一条半边，直接放进去'
            : ev.how === 'ccw'
              ? `插到 ${name(ev.ref)} 的逆时针紧邻`
              : `插到 ${name(ev.ref)} 的顺时针紧邻`;
        push(
          'embed',
          ev.how === 'first' ? 2 : 4,
          `在 ${name(ev.start)} 处插入半边 → ${name(ev.end)}`,
          `${howText}；这一步只改变 ${name(ev.start)} 的环绕顺序，不影响其他顶点。`,
        );
        eMarks[eid] = (eMarks[eid] ?? []).filter((r) => r !== 'current');
        vMarks[sg.ids[ev.start]] = (vMarks[sg.ids[ev.start]] ?? []).filter((r) => r !== 'current');
        break;
      }
      default:
        break;
    }
  }

  if (!lr.planar || !lr.order) {
    const reason = '不可平面：left-right 判定出现冲突对，不存在平面嵌入，因此无法构造旋转系统。';
    push('done', 1, '结论：不可平面，无嵌入可构造', reason);
    return {
      steps,
      result: { planar: false, rotation: null, faces: [], faceCount: 0, outerFaceIndex: -1, euler: null, reason },
      pseudocode: EMBEDDING_PSEUDOCODE,
      preconditions: EMBEDDING_PRECONDITIONS,
    };
  }

  const rotation = rotationFromLrOrder(sg, lr.order);
  const fr = facesFromRotation(g, rotation);
  const ec = eulerCheck(g, fr);
  push(
    'faces',
    6,
    `半边遍历得到 ${fr.faceCount} 个面`,
    `每个面是若干半边首尾相接的闭合游走；每条边的两条半边各属于一个面${fr.bridges.length ? `，其中 ${fr.bridges.length} 条桥的两条半边落在同一个面里` : ''}。`,
  );
  const reason = `可平面：构造出旋转系统，面数 f = ${fr.faceCount}（含外部面），${ec.formula}${ec.holds ? '，欧拉公式成立。' : '，欧拉公式不成立（说明实现有误）。'}`;
  push('done', 7, '验证欧拉公式', reason);

  return {
    steps,
    result: {
      planar: true,
      rotation,
      faces: fr.faces,
      faceCount: fr.faceCount,
      outerFaceIndex: fr.outerFaceIndex,
      euler: ec,
      reason,
    },
    pseudocode: EMBEDDING_PSEUDOCODE,
    preconditions: EMBEDDING_PRECONDITIONS,
  };
}

// ---------------------------------------------------------------------------
// 面染色：在对偶图上回溯求最少色数
// ---------------------------------------------------------------------------

export const FACE_COLORING_LIMIT = 20;

export interface FaceColoringResult {
  /** 最少面染色数；不存在合法面染色时为 −1 */
  numColors: number;
  /** 按面序号给出的颜色（从 1 开始）；不可行时为空数组 */
  colors: number[];
  note?: string;
}

export const FACE_COLORING_PSEUDOCODE = [
  '由旋转系统求面，构造对偶图：每个面一个顶点，每条非自环边一条对偶边',
  '桥的两侧属于同一面，按实验的两侧异色规则无法着色',
  '面按「相邻面数」降序排列，加速回溯',
  'k 从 1 递增，逐一尝试用 k 种颜色给对偶图染色',
  '最小的可行 k 就是面色数（平面图 ≤ 4，四色定理）',
];

export const FACE_COLORING_PRECONDITIONS = [
  '需要先给出旋转系统（rotationFromPositions 或 runPlanarEmbedding 的结果）',
  `面数 ≤ ${FACE_COLORING_LIMIT}：回溯是指数级的，超过规模会直接报错`,
  '实验要求每条边的两侧异色。地图染色只要求相邻的不同面异色，允许桥的两侧同色',
  '本函数是回溯求精确值，不依赖四色定理',
];

function tryColorFaces(k: number, adjMask: number[], order: number[]): number[] | null {
  const nf = adjMask.length;
  const color = new Array<number>(nf).fill(0);
  const used = new Array<number>(nf).fill(0);
  let budget = 5_000_000;
  const bt = (idx: number): boolean => {
    if (idx === order.length) return true;
    if (--budget < 0) throw new Error('面染色回溯超出预算，请减小图的规模');
    const v = order[idx];
    const forbidden = used[v];
    for (let c = 1; c <= k; c++) {
      if (forbidden & (1 << c)) continue;
      color[v] = c;
      let nb = adjMask[v];
      while (nb) {
        const u = 31 - Math.clz32(nb & -nb);
        nb &= nb - 1;
        used[u] |= 1 << c;
      }
      if (bt(idx + 1)) return true;
      nb = adjMask[v];
      while (nb) {
        const u = 31 - Math.clz32(nb & -nb);
        nb &= nb - 1;
        used[u] &= ~(1 << c);
      }
      color[v] = 0;
    }
    return false;
  };
  return bt(0) ? color : null;
}

export function runFaceColoring(g: Graph, rotation: Rotation): AlgorithmRun<FaceColoringResult> {
  const fr = facesFromRotation(g, rotation);
  const dual = dualGraph(g, rotation);
  const nf = fr.faceCount;
  if (nf > FACE_COLORING_LIMIT) {
    throw new Error(`面染色限制面数 ≤ ${FACE_COLORING_LIMIT}（回溯是指数级的），当前面数 = ${nf}`);
  }

  const steps: Step[] = [];
  const push = (kind: string, codeLine: number, title: string, why: string, note?: string) => {
    steps.push({
      kind,
      codeLine,
      title,
      why,
      vertexMarks: {},
      edgeMarks: {},
      vertexLabels: {},
      state: {
        table: {
          headers: ['面', '相邻面', '颜色'],
          rows: fr.faces.map((f, i) => ({
            key: `f${i}`,
            cells: [{ value: `F${i + 1}` }, { value: '—' }, { value: '—' }],
          })),
        },
        note,
      },
    });
  };

  const selfLoops = dual.graph.edges.filter((e) => e.u === e.v);
  push(
    'init',
    1,
    `构造对偶图：${nf} 个面、${dual.graph.edges.length} 条对偶边`,
    `对偶图把「面相邻」变成「顶点相邻」：每条原边连接它两侧的两个面${fr.bridges.length ? `；${fr.bridges.length} 条桥的两侧是同一个面，对偶图里就成了自环` : ''}。`,
  );

  if (selfLoops.length > 0) {
    const note = `对偶图含 ${selfLoops.length} 条自环。桥的两侧属于同一个面，无法满足实验的两侧异色规则。地图染色只要求不同的相邻面异色。`;
    push('infeasible', 2, '有桥，无法让每条边的两侧都异色', note);
    return {
      steps,
      result: { numColors: -1, colors: [], note },
      pseudocode: FACE_COLORING_PSEUDOCODE,
      preconditions: FACE_COLORING_PRECONDITIONS,
    };
  }

  const adjMask = new Array<number>(nf).fill(0);
  for (const e of dual.graph.edges) {
    const a = Number(e.u.slice(1));
    const b = Number(e.v.slice(1));
    adjMask[a] |= 1 << b;
    adjMask[b] |= 1 << a;
  }
  const order = fr.faces.map((_, i) => i).sort((x, y) => {
    const dx = countBits(adjMask[x]);
    const dy = countBits(adjMask[y]);
    return dx !== dy ? dy - dx : x - y;
  });

  let result: FaceColoringResult | null = null;
  for (let k = 1; k <= Math.max(1, nf); k++) {
    const coloring = tryColorFaces(k, adjMask, order);
    if (coloring) {
      push(
        'ok',
        4,
        `用 ${k} 种颜色可以染完`,
        `回溯在 ${k} 种颜色下找到了合法方案；由于 ${k - 1} 种颜色已经试过且失败，${k} 就是最少面染色数。`,
      );
      result = { numColors: k, colors: coloring };
      break;
    }
    push('fail', 4, `${k} 种颜色不够`, `回溯穷尽了 ${k} 种颜色的所有可能，仍然有相邻面同色，说明至少需要 ${k + 1} 种。`);
  }
  if (!result) {
    const note = '回溯未能在面数上限内找到合法染色。';
    push('infeasible', 4, '未找到合法面染色', note);
    result = { numColors: -1, colors: [], note };
  } else {
    steps[steps.length - 1].state = {
      table: {
        headers: ['面', '相邻面', '颜色'],
        rows: fr.faces.map((_, i) => ({
          key: `f${i}`,
          cells: [
            { value: `F${i + 1}` },
            { value: facesOf(i, adjMask) },
            { value: String(result!.colors[i]) },
          ],
        })),
      },
      note: `面色数 = ${result.numColors}（平面图 ≤ 4，四色定理）`,
    };
  }

  return { steps, result, pseudocode: FACE_COLORING_PSEUDOCODE, preconditions: FACE_COLORING_PRECONDITIONS };
}

function countBits(x: number): number {
  let c = 0;
  let v = x;
  while (v) {
    v &= v - 1;
    c++;
  }
  return c;
}

function facesOf(i: number, adjMask: number[]): string {
  const out: string[] = [];
  let nb = adjMask[i];
  while (nb) {
    const u = 31 - Math.clz32(nb & -nb);
    nb &= nb - 1;
    out.push(`F${u + 1}`);
  }
  return out.length ? out.join('、') : '（无）';
}
