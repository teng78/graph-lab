// 集合性质（独立集、覆盖、支配、匹配、二分划分）的判定与精确最优。
// 判定只验证性质，不比对固定答案；最优值用子集枚举（规模受限），供实验与练习共用。
import { adjacency, incidence, type EdgeId, type Graph, type VertexId } from '../core/graph';

export type SetProperty =
  | 'independent-set'
  | 'vertex-cover'
  | 'edge-cover'
  | 'dominating-set'
  | 'edge-dominating-set'
  | 'matching'
  | 'bipartite-side';

export interface PropInfo {
  prop: SetProperty;
  label: string;
  element: 'vertex' | 'edge';
  goal: 'max' | 'min' | 'any';
  /** 性质的一句话定义（界面提示用） */
  definition: string;
  /** 规模的记号，如 α、β */
  notation: string;
}

export const SET_PROPERTIES: Record<SetProperty, PropInfo> = {
  'independent-set': {
    prop: 'independent-set',
    label: '独立集',
    element: 'vertex',
    goal: 'max',
    definition: '集合内任意两个顶点都不相邻。',
    notation: 'α',
  },
  'vertex-cover': {
    prop: 'vertex-cover',
    label: '点覆盖',
    element: 'vertex',
    goal: 'min',
    definition: '每条边至少有一个端点在集合内。',
    notation: 'β',
  },
  'edge-cover': {
    prop: 'edge-cover',
    label: '边覆盖',
    element: 'edge',
    goal: 'min',
    definition: '每个顶点至少与集合中的一条边关联。',
    notation: 'β′',
  },
  'dominating-set': {
    prop: 'dominating-set',
    label: '支配集',
    element: 'vertex',
    goal: 'min',
    definition: '集合外的每个顶点都有邻点在集合内。',
    notation: 'γ',
  },
  'edge-dominating-set': {
    prop: 'edge-dominating-set',
    label: '边支配集',
    element: 'edge',
    goal: 'min',
    definition: '集合外的每条边都与集合中的某条边相邻（共享端点）。',
    notation: 'γ′',
  },
  matching: {
    prop: 'matching',
    label: '匹配（边独立集）',
    element: 'edge',
    goal: 'max',
    definition: '集合内任意两条边都不共享端点。',
    notation: 'α′',
  },
  'bipartite-side': {
    prop: 'bipartite-side',
    label: '二分图的一侧',
    element: 'vertex',
    goal: 'any',
    definition: '两侧都要非空。每条边必须一端选中、另一端未选。',
    notation: '—',
  },
};

export interface PropCheck {
  ok: boolean;
  reason: string;
  conflictEdges: EdgeId[];
  uncoveredVertices: VertexId[];
  uncoveredEdges: EdgeId[];
}

const EMPTY: PropCheck = {
  ok: true,
  reason: '',
  conflictEdges: [],
  uncoveredVertices: [],
  uncoveredEdges: [],
};

function labelOf(g: Graph): Map<VertexId, string> {
  return new Map(g.vertices.map((v) => [v.id, v.label] as const));
}

function edgeName(g: Graph, id: EdgeId, lab: Map<VertexId, string>): string {
  const e = g.edges.find((x) => x.id === id);
  return e ? `${lab.get(e.u)}–${lab.get(e.v)}` : id;
}

export function checkProperty(
  g: Graph,
  prop: SetProperty,
  vertexIds: VertexId[],
  edgeIds: EdgeId[],
): PropCheck {
  const lab = labelOf(g);
  const nm = (id: VertexId) => lab.get(id) ?? id;
  const vs = new Set(vertexIds);
  const es = new Set(edgeIds);

  switch (prop) {
    case 'bipartite-side': {
      if (vs.size === 0 || vs.size === g.vertices.length) {
        return { ...EMPTY, ok: false, reason: '划分必须把顶点分成两个非空部分。' };
      }
      const conflicts = g.edges.filter((e) => vs.has(e.u) === vs.has(e.v));
      if (!conflicts.length) return { ...EMPTY, reason: '合法：每条边都横跨两侧。' };
      const first = conflicts[0];
      return {
        ...EMPTY,
        ok: false,
        conflictEdges: conflicts.map((e) => e.id),
        reason: `边 ${nm(first.u)}–${nm(first.v)} 的两端${vs.has(first.u) ? '都已选中' : '都未选中'}。检查两侧，把这两个顶点分开。`,
      };
    }
    case 'independent-set': {
      const bad = g.edges.filter((e) => vs.has(e.u) && vs.has(e.v) && e.u !== e.v);
      const loops = g.edges.filter((e) => e.u === e.v && vs.has(e.u));
      const all = [...bad, ...loops];
      if (all.length === 0) {
        return {
          ...EMPTY,
          reason: '合法：所选顶点两两不相邻。',
        };
      }
      return {
        ...EMPTY,
        ok: false,
        conflictEdges: all.map((e) => e.id),
        reason: `不合法：${all.map((e) => edgeName(g, e.id, lab)).join('、')} 的两个端点都在集合内。`,
      };
    }

    case 'vertex-cover': {
      const bad = g.edges.filter((e) => !vs.has(e.u) && !vs.has(e.v));
      if (bad.length === 0) return { ...EMPTY, reason: '合法：每条边至少有一个端点被选中。' };
      return {
        ...EMPTY,
        ok: false,
        uncoveredEdges: bad.map((e) => e.id),
        reason: `不合法：边 ${bad.map((e) => edgeName(g, e.id, lab)).join('、')} 没有端点被选中。`,
      };
    }

    case 'edge-cover': {
      const covered = new Set<VertexId>();
      for (const e of g.edges) {
        if (!es.has(e.id)) continue;
        covered.add(e.u);
        covered.add(e.v);
      }
      const bad = g.vertices.filter((v) => !covered.has(v.id));
      if (bad.length === 0) return { ...EMPTY, reason: '合法：每个顶点都被所选边覆盖。' };
      return {
        ...EMPTY,
        ok: false,
        uncoveredVertices: bad.map((v) => v.id),
        reason: `不合法：顶点 ${bad.map((v) => nm(v.id)).join('、')} 没有被任何所选边覆盖。`,
      };
    }

    case 'dominating-set': {
      const adj = adjacency(g);
      const bad: VertexId[] = [];
      for (const v of g.vertices) {
        if (vs.has(v.id)) continue;
        const nb = adj.get(v.id) ?? [];
        if (!nb.some((a) => vs.has(a.to))) bad.push(v.id);
      }
      if (bad.length === 0) return { ...EMPTY, reason: '合法：每个顶点都被支配。' };
      return {
        ...EMPTY,
        ok: false,
        uncoveredVertices: bad,
        reason: `不合法：顶点 ${bad.map(nm).join('、')} 没有邻点在集合内。`,
      };
    }

    case 'edge-dominating-set': {
      const endpoint = new Set<VertexId>();
      for (const e of g.edges) {
        if (!es.has(e.id)) continue;
        endpoint.add(e.u);
        endpoint.add(e.v);
      }
      const bad = g.edges.filter(
        (e) => !es.has(e.id) && !endpoint.has(e.u) && !endpoint.has(e.v),
      );
      if (bad.length === 0) return { ...EMPTY, reason: '合法：每条未选边都与所选边相邻。' };
      return {
        ...EMPTY,
        ok: false,
        uncoveredEdges: bad.map((e) => e.id),
        reason: `不合法：边 ${bad.map((e) => edgeName(g, e.id, lab)).join('、')} 不与任何所选边相邻。`,
      };
    }

    case 'matching': {
      const deg = new Map<VertexId, number>();
      const bad: EdgeId[] = [];
      for (const e of g.edges) {
        if (!es.has(e.id)) continue;
        for (const v of [e.u, e.v]) {
          const d = (deg.get(v) ?? 0) + 1;
          deg.set(v, d);
          if (d > 1 && !bad.includes(e.id)) bad.push(e.id);
        }
      }
      if (bad.length === 0) return { ...EMPTY, reason: '合法：所选边两两不共享端点。' };
      const touched = [...deg.entries()].filter(([, d]) => d > 1).map(([v]) => nm(v));
      return {
        ...EMPTY,
        ok: false,
        conflictEdges: bad,
        reason: `不合法：顶点 ${touched.join('、')} 被多条所选边共享。`,
      };
    }
  }
}

export interface Optimum {
  size: number;
  vertexIds: VertexId[];
  edgeIds: EdgeId[];
  /** 因规模超限或无定义而未求解 */
  note?: string;
}

/** 枚举上限：超过就不求解（实验里明确提示），避免卡死页面。 */
export const MAX_ENUM = 16;

export function optimum(g: Graph, prop: SetProperty): Optimum {
  const info = SET_PROPERTIES[prop];
  const universe: { vertexIds: VertexId[]; edgeIds: EdgeId[] } =
    info.element === 'vertex'
      ? { vertexIds: g.vertices.map((v) => v.id), edgeIds: [] }
      : { vertexIds: [], edgeIds: g.edges.map((e) => e.id) };
  const items = info.element === 'vertex' ? universe.vertexIds : universe.edgeIds;

  if (prop === 'edge-cover' && g.vertices.some((v) => (incidence(g, v.id) ?? []).length === 0)) {
    return {
      size: Infinity,
      vertexIds: [],
      edgeIds: [],
      note: '图中有孤立点，边覆盖不存在。',
    };
  }
  if (items.length > MAX_ENUM) {
    return {
      size: -1,
      vertexIds: [],
      edgeIds: [],
      note: `规模超过 ${MAX_ENUM}，未做精确求解（请用小图验证）。`,
    };
  }

  let best: Optimum | null = null;
  const total = 1 << items.length;
  for (let mask = 0; mask < total; mask++) {
    const size = popcount(mask);
    if (best && info.goal === 'max' && size <= best.size) continue;
    if (best && info.goal === 'min' && size >= best.size) continue;
    const picked = items.filter((_, i) => (mask >> i) & 1);
    const vIds = info.element === 'vertex' ? picked : [];
    const eIds = info.element === 'edge' ? picked : [];
    const chk = checkProperty(g, prop, vIds, eIds);
    if (!chk.ok) continue;
    best = { size, vertexIds: vIds, edgeIds: eIds };
    if (info.goal === 'any') return best;
  }
  if (!best && prop === 'bipartite-side') {
    return { size: -1, vertexIds: [], edgeIds: [], note: '找不到把顶点分为两个非空部分的合法二分划分。' };
  }
  return best ?? { size: 0, vertexIds: [], edgeIds: [] };
}

function popcount(x: number): number {
  let n = 0;
  let v = x;
  while (v) {
    n += v & 1;
    v >>>= 1;
  }
  return n;
}
