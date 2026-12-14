// 图数据模型：顶点与边各有稳定 ID，布局（x,y）与图结构分离。
export type VertexId = string;
export type EdgeId = string;

export interface Vertex {
  id: VertexId;
  label: string;
  x: number;
  y: number;
}

export interface Edge {
  id: EdgeId;
  u: VertexId;
  v: VertexId;
  w: number;
}

export interface Graph {
  directed: boolean;
  vertices: Vertex[];
  edges: Edge[];
}

export interface AdjEntry {
  to: VertexId;
  edge: EdgeId;
  w: number;
  /** 有向图中该弧是否反向（v→u）；无向图恒为 false */
  reverse: boolean;
}

export function emptyGraph(directed = false): Graph {
  return { directed, vertices: [], edges: [] };
}

export function cloneGraph(g: Graph): Graph {
  return {
    directed: g.directed,
    vertices: g.vertices.map((v) => ({ ...v })),
    edges: g.edges.map((e) => ({ ...e })),
  };
}

export function vertexById(g: Graph, id: VertexId): Vertex | undefined {
  return g.vertices.find((v) => v.id === id);
}

export function edgeById(g: Graph, id: EdgeId): Edge | undefined {
  return g.edges.find((e) => e.id === id);
}

export function vertexByLabel(g: Graph, label: string): Vertex | undefined {
  return g.vertices.find((v) => v.label === label);
}

/** 数字标签按数值比较，其余按字典序，保证邻接顺序稳定可复现。 */
export function compareLabel(a: string, b: string): number {
  const na = Number(a);
  const nb = Number(b);
  const aNum = a.trim() !== '' && Number.isFinite(na);
  const bNum = b.trim() !== '' && Number.isFinite(nb);
  if (aNum && bNum) return na === nb ? 0 : na < nb ? -1 : 1;
  if (aNum) return -1;
  if (bNum) return 1;
  return a < b ? -1 : a > b ? 1 : 0;
}

function nextId(prefix: string, existing: string[]): string {
  let max = 0;
  for (const id of existing) {
    const m = /^([a-z]+)(\d+)$/i.exec(id);
    if (m && m[1].toLowerCase() === prefix) max = Math.max(max, Number(m[2]));
  }
  return `${prefix}${max + 1}`;
}

export function addVertex(g: Graph, label?: string, x = 0, y = 0): { graph: Graph; id: VertexId } {
  const id = nextId('v', g.vertices.map((v) => v.id));
  const used = new Set(g.vertices.map((v) => v.label));
  let lab = label ?? '';
  if (!lab) {
    let n = 1;
    while (used.has(String(n))) n++;
    lab = String(n);
  }
  return { graph: { ...g, vertices: [...g.vertices, { id, label: lab, x, y }] }, id };
}

export function addEdge(g: Graph, u: VertexId, v: VertexId, w = 1): { graph: Graph; id: EdgeId } {
  const id = nextId('e', g.edges.map((e) => e.id));
  return { graph: { ...g, edges: [...g.edges, { id, u, v, w }] }, id };
}

export function removeVertex(g: Graph, id: VertexId): Graph {
  return {
    ...g,
    vertices: g.vertices.filter((v) => v.id !== id),
    edges: g.edges.filter((e) => e.u !== id && e.v !== id),
  };
}

export function removeEdge(g: Graph, id: EdgeId): Graph {
  return { ...g, edges: g.edges.filter((e) => e.id !== id) };
}

export function moveVertex(g: Graph, id: VertexId, x: number, y: number): Graph {
  return { ...g, vertices: g.vertices.map((v) => (v.id === id ? { ...v, x, y } : v)) };
}

export function setWeight(g: Graph, id: EdgeId, w: number): Graph {
  return { ...g, edges: g.edges.map((e) => (e.id === id ? { ...e, w } : e)) };
}

export function relabel(g: Graph, id: VertexId, label: string): Graph {
  return { ...g, vertices: g.vertices.map((v) => (v.id === id ? { ...v, label } : v)) };
}

/** 邻接表：按邻点标签升序（同标签按边 ID），自环在无向图中出现两次。 */
export function adjacency(g: Graph): Map<VertexId, AdjEntry[]> {
  const map = new Map<VertexId, AdjEntry[]>();
  for (const v of g.vertices) map.set(v.id, []);
  for (const e of g.edges) {
    map.get(e.u)?.push({ to: e.v, edge: e.id, w: e.w, reverse: false });
    if (!g.directed) {
      map.get(e.v)?.push({ to: e.u, edge: e.id, w: e.w, reverse: false });
    }
  }
  const labelOf = new Map(g.vertices.map((v) => [v.id, v.label] as const));
  for (const [, list] of map) {
    list.sort((a, b) => {
      const c = compareLabel(labelOf.get(a.to) ?? '', labelOf.get(b.to) ?? '');
      return c !== 0 ? c : a.edge < b.edge ? -1 : a.edge > b.edge ? 1 : 0;
    });
  }
  return map;
}

/** 有向图的出弧 / 入弧邻接表。 */
export function outAdjacency(g: Graph): Map<VertexId, AdjEntry[]> {
  const map = new Map<VertexId, AdjEntry[]>();
  for (const v of g.vertices) map.set(v.id, []);
  for (const e of g.edges) map.get(e.u)?.push({ to: e.v, edge: e.id, w: e.w, reverse: false });
  const labelOf = new Map(g.vertices.map((v) => [v.id, v.label] as const));
  for (const [, list] of map) {
    list.sort((a, b) => {
      const c = compareLabel(labelOf.get(a.to) ?? '', labelOf.get(b.to) ?? '');
      return c !== 0 ? c : a.edge < b.edge ? -1 : a.edge > b.edge ? 1 : 0;
    });
  }
  return map;
}

export function inAdjacency(g: Graph): Map<VertexId, AdjEntry[]> {
  const map = new Map<VertexId, AdjEntry[]>();
  for (const v of g.vertices) map.set(v.id, []);
  for (const e of g.edges) map.get(e.v)?.push({ to: e.u, edge: e.id, w: e.w, reverse: true });
  return map;
}

export function degree(g: Graph, id: VertexId): number {
  let d = 0;
  for (const e of g.edges) {
    if (g.directed) continue;
    if (e.u === id) d += 1;
    if (e.v === id) d += 1;
  }
  if (g.directed) {
    // 教材定义 7.x：d(v) = d⁺(v) + d⁻(v)，自环对出度和入度各贡献 1
    let out = 0;
    let inn = 0;
    for (const e of g.edges) {
      if (e.u === id) out++;
      if (e.v === id) inn++;
    }
    return out + inn;
  }
  return d;
}

export function outDegree(g: Graph, id: VertexId): number {
  return g.edges.filter((e) => e.u === id).length;
}

export function inDegree(g: Graph, id: VertexId): number {
  return g.edges.filter((e) => e.v === id).length;
}

export function incidence(g: Graph, id: VertexId): Edge[] {
  return g.edges.filter((e) => e.u === id || e.v === id);
}

export function neighbors(g: Graph, id: VertexId): VertexId[] {
  return (adjacency(g).get(id) ?? []).map((a) => a.to);
}

/** 连通分支（无向图）。按顶点顺序与邻接顺序 DFS，返回顶点 ID 列表的列表。 */
export function components(g: Graph): VertexId[][] {
  const adj = adjacency(g);
  const seen = new Set<VertexId>();
  const out: VertexId[][] = [];
  for (const v of g.vertices) {
    if (seen.has(v.id)) continue;
    const comp: VertexId[] = [];
    const stack = [v.id];
    seen.add(v.id);
    while (stack.length) {
      const x = stack.pop()!;
      comp.push(x);
      const list = adj.get(x) ?? [];
      for (let i = list.length - 1; i >= 0; i--) {
        const y = list[i].to;
        if (!seen.has(y)) {
          seen.add(y);
          stack.push(y);
        }
      }
    }
    out.push(comp);
  }
  return out;
}

export function componentCount(g: Graph): number {
  return components(g).length;
}

/** 删除一组顶点后的图（用于割点验证）。 */
export function withoutVertices(g: Graph, ids: VertexId[]): Graph {
  let out = g;
  for (const id of ids) out = removeVertex(out, id);
  return out;
}

export function withoutEdges(g: Graph, ids: EdgeId[]): Graph {
  let out = g;
  for (const id of ids) out = removeEdge(out, id);
  return out;
}

export interface ParseIssue {
  token: string;
  message: string;
}

export interface ParseResult {
  graph: Graph;
  issues: ParseIssue[];
}

/**
 * 边表文本输入。
 * 紧凑模式（默认）：每个记号是一条边，支持 `12`（两个一位数标签）、`1-2`、`1,2`、`1-2:5`（带权）。
 * 空格模式：每行 `u v [w]`。
 * `#` 之后为注释。
 */
export function parseEdgeList(text: string, opts: { spaced?: boolean; directed?: boolean } = {}): ParseResult {
  const issues: ParseIssue[] = [];
  const directed = opts.directed ?? false;
  const labels: string[] = [];
  const labelSet = new Set<string>();
  const rawEdges: { a: string; b: string; w: number }[] = [];

  const ensure = (l: string) => {
    if (!labelSet.has(l)) {
      labelSet.add(l);
      labels.push(l);
    }
  };

  const parsePair = (tok: string): { a: string; b: string; w: number } | null => {
    let body = tok;
    let w = 1;
    const wm = /^(.*)[:=](-?\d+(?:\.\d+)?)$/.exec(body);
    if (wm) {
      body = wm[1];
      w = Number(wm[2]);
    }
    const sep = /^([^-,\s]+)[-,]([^-,\s]+)$/.exec(body);
    if (sep) return { a: sep[1], b: sep[2], w };
    if (/^\d{2}$/.test(body)) return { a: body[0], b: body[1], w };
    return null;
  };

  const lines = text.split(/\r?\n/);
  for (const rawLine of lines) {
    const line = rawLine.split('#')[0].trim();
    if (!line) continue;
    const toks = line.split(/\s+/);
    if (opts.spaced) {
      if (toks.length < 2) {
        issues.push({ token: line, message: '空格模式每行需要至少两个顶点标签' });
        continue;
      }
      const w = toks.length >= 3 ? Number(toks[2]) : 1;
      if (!Number.isFinite(w)) {
        issues.push({ token: line, message: '权值必须是数字' });
        continue;
      }
      ensure(toks[0]);
      ensure(toks[1]);
      rawEdges.push({ a: toks[0], b: toks[1], w });
      continue;
    }
    for (const tok of toks) {
      const p = parsePair(tok);
      if (!p) {
        issues.push({
          token: tok,
          message: '无法解析：使用 12（两位数字）、1-2、1,2 或 1-2:权值 的写法',
        });
        continue;
      }
      ensure(p.a);
      ensure(p.b);
      rawEdges.push(p);
    }
  }

  const graph = emptyGraph(directed);
  const idOf = new Map<string, VertexId>();
  labels.sort(compareLabel);
  const n = labels.length;
  labels.forEach((label, i) => {
    const angle = (2 * Math.PI * i) / Math.max(1, n) - Math.PI / 2;
    const r = 190;
    const id = `v${i + 1}`;
    idOf.set(label, id);
    graph.vertices.push({ id, label, x: 400 + r * Math.cos(angle), y: 300 + r * Math.sin(angle) });
  });
  rawEdges.forEach((e, i) => {
    graph.edges.push({ id: `e${i + 1}`, u: idOf.get(e.a)!, v: idOf.get(e.b)!, w: e.w });
  });
  return { graph, issues };
}

export interface GraphJSON {
  version: 1;
  directed: boolean;
  vertices: { id: string; label: string; x: number; y: number }[];
  edges: { id: string; u: string; v: string; w: number }[];
}

export function toJSON(g: Graph): string {
  const data: GraphJSON = {
    version: 1,
    directed: g.directed,
    vertices: g.vertices.map((v) => ({ id: v.id, label: v.label, x: Math.round(v.x), y: Math.round(v.y) })),
    edges: g.edges.map((e) => ({ id: e.id, u: e.u, v: e.v, w: e.w })),
  };
  return JSON.stringify(data, null, 2);
}

export function fromJSON(text: string): { graph?: Graph; error?: string } {
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    return { error: 'JSON 解析失败' };
  }
  const d = data as Partial<GraphJSON>;
  if (d.version !== 1 || !Array.isArray(d.vertices) || !Array.isArray(d.edges)) {
    return { error: '缺少 version/vertices/edges 字段或格式不符' };
  }
  const vids = new Set<string>();
  for (const v of d.vertices) {
    if (!v || typeof v.id !== 'string' || typeof v.label !== 'string') return { error: '顶点缺少 id 或 label' };
    if (vids.has(v.id)) return { error: `顶点 ID 重复：${v.id}` };
    vids.add(v.id);
  }
  const eids = new Set<string>();
  for (const e of d.edges) {
    if (!e || typeof e.id !== 'string') return { error: '边缺少 id' };
    if (eids.has(e.id)) return { error: `边 ID 重复：${e.id}` };
    eids.add(e.id);
    if (!vids.has(e.u) || !vids.has(e.v)) return { error: `边 ${e.id} 引用了不存在的顶点` };
    if (typeof e.w !== 'number' || !Number.isFinite(e.w)) return { error: `边 ${e.id} 的权值不是数字` };
  }
  return {
    graph: {
      directed: !!d.directed,
      vertices: d.vertices.map((v) => ({ id: v.id, label: v.label, x: Number(v.x) || 0, y: Number(v.y) || 0 })),
      edges: d.edges.map((e) => ({ id: e.id, u: e.u, v: e.v, w: e.w })),
    },
  };
}

/** 按标签给出 1..n 的索引映射，便于测试与验收数据对照。 */
export function labelIndex(g: Graph): Map<VertexId, string> {
  return new Map(g.vertices.map((v) => [v.id, v.label] as const));
}
