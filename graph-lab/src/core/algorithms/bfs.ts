// BFS：距离、层、队列、生成树。
import { adjacency, components, type EdgeId, type Graph, type VertexId } from '../graph';
import { cloneLabels, cloneMarks, type AlgorithmRun, type MarkRole, type Step } from '../steps';

export interface BfsResult {
  order: VertexId[];
  dist: Record<VertexId, number>;
  parent: Record<VertexId, VertexId | null>;
  parentEdge: Record<VertexId, EdgeId | null>;
  treeEdges: EdgeId[];
  nonTreeEdges: EdgeId[];
  layers: VertexId[][];
  roots: VertexId[];
  components: VertexId[][];
}

export const BFS_PSEUDOCODE = [
  'BFS(s):',
  '  visited[s] ← true; dist[s] ← 0; Q.enqueue(s)',
  '  while Q 非空:',
  '    u ← Q.dequeue()',
  '    for u 的每个邻点 v（按邻点标签升序）:',
  '      if v 未访问:',
  '        visited[v] ← true; dist[v] ← dist[u] + 1; parent[v] ← u; Q.enqueue(v)',
  '主过程: 依次对每个未访问顶点调用 BFS，得到 BFS 森林',
];

export const BFS_PRECONDITIONS = [
  '无向图或有向图均可（这里按无向图使用）',
  '边权视为单位长度；dist 是「边数」意义上的最短距离',
  '支持非连通图：会得到 BFS 森林，每个分支一个根',
];

export function runBfs(g: Graph, start?: VertexId): AlgorithmRun<BfsResult> {
  const adj = adjacency(g);
  const labelOf = new Map(g.vertices.map((v) => [v.id, v.label] as const));
  const name = (id: VertexId) => labelOf.get(id) ?? id;

  const visited = new Set<VertexId>();
  const dist: Record<VertexId, number> = {};
  const parent: Record<VertexId, VertexId | null> = {};
  const parentEdge: Record<VertexId, EdgeId | null> = {};
  const order: VertexId[] = [];
  const treeEdges: EdgeId[] = [];
  const nonTreeEdges: EdgeId[] = [];
  const roots: VertexId[] = [];
  const steps: Step[] = [];
  let vMarks: Record<VertexId, MarkRole[]> = {};
  let eMarks: Record<EdgeId, MarkRole[]> = {};
  let queue: VertexId[] = [];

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
  const delE = (id: EdgeId, role: MarkRole) => {
    if (!eMarks[id]) return;
    eMarks[id] = eMarks[id].filter((r) => r !== role);
  };

  const labels = () => {
    const out: Record<VertexId, string> = {};
    for (const v of g.vertices) if (dist[v.id] !== undefined) out[v.id] = `dist=${dist[v.id]}`;
    return out;
  };

  const push = (step: Omit<Step, 'vertexMarks' | 'edgeMarks' | 'vertexLabels' | 'state'>) => {
    steps.push({
      ...step,
      vertexMarks: cloneMarks(vMarks),
      edgeMarks: cloneMarks(eMarks),
      vertexLabels: labels(),
      edgeLabels: {},
      state: {
        queue: queue.map(name),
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
      },
    });
  };

  push({ kind: 'init', codeLine: 1, title: '初始化', why: '所有顶点未访问，队列 Q 置空。' });

  const startOrder: VertexId[] = [];
  if (start && g.vertices.some((v) => v.id === start)) startOrder.push(start);
  for (const v of g.vertices) if (!startOrder.includes(v.id)) startOrder.push(v.id);

  for (const s of startOrder) {
    if (visited.has(s)) continue;
    roots.push(s);
    visited.add(s);
    dist[s] = 0;
    parent[s] = null;
    parentEdge[s] = null;
    queue.push(s);
    order.push(s);
    addV(s, 'current');
    addV(s, 'discovered');
    push({
      kind: 'enqueue',
      codeLine: 2,
      title: `入队 ${name(s)}`,
      why: `${name(s)} 作为新分支的根，dist = 0。`,
    });

    while (queue.length) {
      const u = queue.shift()!;
      addV(u, 'current');
      push({
        kind: 'dequeue',
        codeLine: 4,
        title: `出队 ${name(u)}`,
        why: `按先进先出取出队首 ${name(u)}，检查它的所有邻点。`,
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
          treeEdges.push(eid);
          addE(eid, 'tree');
          addV(v, 'discovered');
          addV(v, 'queue');
          push({
            kind: 'discover',
            codeLine: 7,
            title: `发现 ${name(v)}`,
            why: `${name(v)} 首次被发现，dist[${name(v)}] = dist[${name(u)}] + 1 = ${dist[v]}，入队。`,
          });
          delE(eid, 'current');
        } else if (!treeEdges.includes(eid) && !nonTreeEdges.includes(eid)) {
          nonTreeEdges.push(eid);
          push({
            kind: 'nontree',
            codeLine: 5,
            title: `非树边 ${name(u)}–${name(v)}`,
            why: `${name(v)} 已访问过，这条边不进入 BFS 树；BFS 树给出的是最短路树。`,
          });
        }
      }
      delV(u, 'current');
      addV(u, 'finished');
    }
  }

  const layers: VertexId[][] = [];
  for (const v of g.vertices) {
    const dv = dist[v.id];
    if (dv === undefined) continue;
    layers[dv] = layers[dv] ?? [];
    layers[dv].push(v.id);
  }

  const result: BfsResult = {
    order,
    dist,
    parent,
    parentEdge,
    treeEdges,
    nonTreeEdges,
    layers: layers.map((l) => l ?? []),
    roots,
    components: components(g),
  };

  push({
    kind: 'done',
    title: '运行结束',
    why: `共 ${roots.length} 个分支；层数 ${layers.length}。`,
  });

  return { steps, result, pseudocode: BFS_PSEUDOCODE, preconditions: BFS_PRECONDITIONS };
}
