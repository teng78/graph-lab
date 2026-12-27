// 通用算法注册表：内容文件只需要写 params.algorithm 名字，
// 由这里把图 + 参数交给真实算法，产出 AlgorithmRun 与结论摘要。
import type { Graph, VertexId } from '../core/graph';
import type { AlgorithmRun, Step } from '../core/steps';
import { runDfs, type DfsResult } from '../core/algorithms/dfs';
import { runBfs, type BfsResult } from '../core/algorithms/bfs';
import {
  diracCondition,
  oreCondition,
  runBipartite,
  runCycleCheck,
  runEuler,
  runHamiltonian,
  runTreeCheck,
  type BipartiteResult,
  type CycleCheckResult,
  type EulerResult,
  type HamiltonianResult,
  type SufficientConditionResult,
  type TreeCheckResult,
} from '../core/algorithms/cycles';
import {
  runBlocks,
  runEdgeConnectivity,
  runMinEdgeCut,
  runMinVertexCut,
  runVertexConnectivity,
  type BlocksResult,
  type EdgeConnectivityResult,
  type MinEdgeCutResult,
  type MinVertexCutResult,
  type VertexConnectivityResult,
} from '../core/algorithms/connectivity';
import {
  runBipartiteMatching,
  runMaxMatching,
  runMaximalMatching,
  type BipartiteMatchingResult,
  type MaxMatchingResult,
  type MaximalMatchingResult,
} from '../core/algorithms/matching';
import {
  runCondensationDag,
  runDirectedBfs,
  runReachability,
  runScc,
  runStrongConnectivity,
  runTopologicalSort,
  type CondensationResult,
  type DirectedBfsResult,
  type ReachabilityResult,
  type SccResult,
  type StrongConnectivityResult,
  type TopologicalSortResult,
} from '../core/algorithms/directed';
import {
  runBellmanFord,
  runChinesePostman,
  runDijkstra,
  runFloydWarshall,
  runKruskal,
  runPrim,
  runTspApprox,
  runTspExact,
  type BellmanFordResult,
  type ChinesePostmanResult,
  type DijkstraResult,
  type FloydWarshallResult,
  type MstResult,
  type TspApproxResult,
  type TspExactResult,
} from '../core/algorithms/weighted';
import {
  rotationFromPositions,
  runFaceColoring,
  runPlanarEmbedding,
  runPlanarityTest,
  type FaceColoringResult,
  type PlanarEmbeddingResult,
  type PlanarityResult,
} from '../core/algorithms/planarity';
import {
  colorOrderings,
  runGreedyColoring,
  runGreedyEdgeColoring,
  GREEDY_COLORING_PRECONDITIONS,
  GREEDY_COLORING_PSEUDOCODE,
  type GreedyColoring,
} from '../core/algorithms/coloring';
import { runMaxFlow, type MaxFlowResult } from '../core/algorithms/flow';
import {
  runGreedyDominatingSet,
  runGreedyIndependentSet,
  runGreedyVertexCover,
} from '../core/algorithms/sets';

export interface AlgoContext {
  /** 起点 / 源点 */
  start?: VertexId;
  /** 汇点 */
  target?: VertexId;
  /** 贪心顺序（点序） */
  order?: VertexId[];
  /** 算法内部选项（如 'dfs' | 'bfs'、'brute' | 'flow'） */
  method?: string;
}

export interface SummaryRow {
  key: string;
  value: string;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AnyRun = AlgorithmRun<any>;

export interface AlgoEntry {
  name: string;
  label: string;
  /** 需要选起点 */
  needsStart?: boolean;
  /** 需要选汇点（与起点配对） */
  needsTarget?: boolean;
  /** 只对有向图有意义（内容里图必须是有向的） */
  directedOnly?: boolean;
  run: (g: Graph, ctx: AlgoContext) => AnyRun;
  summarize: (g: Graph, result: unknown) => SummaryRow[];
}

interface Names {
  nm: (id: VertexId) => string;
  edgeName: (id: string) => string;
  list: (ids: VertexId[]) => string;
  edges: (ids: string[]) => string;
}

function names(g: Graph): Names {
  const label = new Map(g.vertices.map((v) => [v.id, v.label] as const));
  const nm = (id: VertexId) => label.get(id) ?? id;
  const edgeName = (id: string) => {
    const e = g.edges.find((x) => x.id === id);
    return e ? `${nm(e.u)}–${nm(e.v)}` : id;
  };
  return {
    nm,
    edgeName,
    list: (ids) => ids.map(nm).join(' → ') || '无',
    edges: (ids) => ids.map(edgeName).join('、') || '无',
  };
}

const row = (key: string, value: string): SummaryRow => ({ key, value });
const first = (g: Graph) => g.vertices[0]?.id as VertexId;

// 教材要求二分划分的两侧都非空，闭迹具有正长度。通用算法允许空色类
// 和零长度的闭合走法，仅在实验展示中区分这些边界，不改变其他调用者。
function textbookBipartite(g: Graph): AlgorithmRun<BipartiteResult> {
  if (g.edges.length) return runBipartite(g);
  const bipartite = g.vertices.length >= 2;
  const colors: BipartiteResult['colors'] = {};
  const vertexLabels: Record<VertexId, string> = {};
  g.vertices.forEach((v, i) => {
    colors[v.id] = i === 0 ? 0 : 1;
    vertexLabels[v.id] = '色' + colors[v.id];
  });
  const reason = bipartite
    ? '所有顶点都孤立。把首点单独分到一侧，其余点放到另一侧，两侧非空且都没有内部边。'
    : '虽然没有奇圈，但顶点不足两个，无法按教材第 35 页分成两个非空部分。';
  return {
    result: { bipartite, colors, reason },
    steps: [{ kind: 'done', title: '检查两侧是否非空', why: reason, vertexLabels, codeLine: 1 }],
    pseudocode: ['若无边，则当且仅当顶点数至少为 2 时能分成两个非空部分'],
    preconditions: ['按教材要求，划分的两侧均非空。'],
  };
}

function textbookEuler(g: Graph): AlgorithmRun<EulerResult> {
  if (g.directed || g.edges.length) {
    const run = runEuler(g);
    return {
      ...run,
      preconditions: run.preconditions.filter(p => !p.startsWith('m = 0')),
      steps: run.steps.map(step => step.kind === 'init'
        ? { ...step, why: '先数奇度点，再检查所有有边的部分是否连通。两个条件都决定能否一笔画完。' }
        : step),
    };
  }
  const vertexSequence = g.vertices.slice(0, 1).map(v => v.id);
  const reason = vertexSequence.length
    ? '任选一个顶点就是零长度的迹。按教材第 31 页，闭迹必须有正长度，所以没有欧拉回路。'
    : '没有顶点可以作为起点，无法构造迹。';
  return {
    result: { type: vertexSequence.length ? 'trail' : 'none', vertexSequence, sequence: [], oddVertices: [], reason },
    steps: [{ kind: 'trivial', title: '没有边', why: reason, codeLine: 1 }],
    pseudocode: ['若无边且有顶点，则取任一顶点作为零长度的迹'],
    preconditions: ['按教材要求，闭迹至少经过一条边。'],
  };
}

export const ALGORITHMS: Record<string, AlgoEntry> = {
  dfs: {
    name: 'dfs',
    label: '深度优先搜索',
    needsStart: true,
    run: (g, ctx) => runDfs(g, { start: ctx.start, withBlocks: true }) as AnyRun,
    summarize: (g, r) => {
      const x = r as DfsResult;
      const n = names(g);
      return [
        row('访问顺序', n.list(x.order)),
        row('树边', n.edges(x.treeEdges)),
        row('回边', n.edges(x.backEdges)),
        row('割点', n.list(x.cutVertices).replace(/ → /g, '、')),
        row('割边', n.edges(x.bridges)),
        row('块', `${x.blocks.length} 个`),
      ];
    },
  },

  bfs: {
    name: 'bfs',
    label: '广度优先搜索',
    needsStart: true,
    run: (g, ctx) => runBfs(g, ctx.start) as AnyRun,
    summarize: (g, r) => {
      const x = r as BfsResult;
      const n = names(g);
      return [
        row('访问顺序', n.list(x.order)),
        row('距离', g.vertices.map((v) => `${v.label}:${x.dist[v.id] ?? '∞'}`).join('　')),
        row('最短路树', n.edges(x.treeEdges)),
        row('连通分支', `${x.components.length} 个`),
      ];
    },
  },

  'cycle-check': {
    name: 'cycle-check',
    label: '判圈',
    run: (g) => runCycleCheck(g) as AnyRun,
    summarize: (g, r) => {
      const x = r as CycleCheckResult;
      const n = names(g);
      return [
        row('有圈', x.hasCycle ? '是' : '否'),
        row('说明', x.reason),
        ...(x.cycle ? [row('圈', n.list(x.cycle.vertices ?? []))] : []),
      ];
    },
  },

  'tree-check': {
    name: 'tree-check',
    label: '判树',
    run: (g) => runTreeCheck(g) as AnyRun,
    summarize: (g, r) => {
      const x = r as TreeCheckResult;
      const n = names(g);
      return [
        row('是树', x.isTree ? '是' : '否'),
        row('n / m', `${x.n} / ${x.m}`),
        row('连通分支', `${x.componentCount} 个`),
        row('说明', x.reason),
        ...(x.spanningTree ? [row('生成树', n.edges(x.spanningTree))] : []),
      ];
    },
  },

  bipartite: {
    name: 'bipartite',
    label: '二分图判定',
    run: textbookBipartite,
    summarize: (g, r) => {
      const x = r as BipartiteResult;
      const side0 = g.vertices.filter((v) => x.colors[v.id] === 0).map((v) => v.id);
      const side1 = g.vertices.filter((v) => x.colors[v.id] === 1).map((v) => v.id);
      const n = names(g);
      return [
        row('二分图', x.bipartite ? '是' : '否'),
        row(x.bipartite ? '一侧' : '尝试染色 0', n.list(side0).replace(/ → /g, '、')),
        row(x.bipartite ? '另一侧' : '尝试染色 1', n.list(side1).replace(/ → /g, '、')),
        row('说明', x.reason),
      ];
    },
  },

  euler: {
    name: 'euler',
    label: '欧拉图判定与欧拉路线',
    run: textbookEuler,
    summarize: (g, r) => {
      const x = r as EulerResult;
      const n = names(g);
      return [
        row('类型', x.type === 'circuit' ? '欧拉回路' : x.type === 'trail' ? '欧拉迹' : '都不是'),
        row('奇度顶点', n.list(x.oddVertices).replace(/ → /g, '、')),
        row('路线', n.list(x.vertexSequence)),
        row('说明', x.reason),
      ];
    },
  },

  hamiltonian: {
    name: 'hamiltonian',
    label: '哈密尔顿圈（回溯）',
    run: (g) => runHamiltonian(g, { cycle: true }) as AnyRun,
    summarize: (g, r) => {
      const x = r as HamiltonianResult;
      const n = names(g);
      return [
        row('存在哈密尔顿圈', x.solved ? (x.exists ? '是' : '否') : '未求解'),
        row('顶点序列', n.list(x.sequence)),
        row('搜索状态数', String(x.states)),
        row('说明', x.reason),
      ];
    },
  },

  dirac: {
    name: 'dirac',
    label: 'Dirac 充分条件',
    run: (g) => diracCondition(g) as AnyRun,
    summarize: (g, r) => {
      const x = r as SufficientConditionResult;
      return [
        row('条件成立', x.holds ? '是' : '否'),
        row('n / 最小度', `${x.n} / ${x.minDegree}`),
        row('违反处', x.violations.join('；') || '无'),
        row('说明', x.reason),
      ];
    },
  },

  ore: {
    name: 'ore',
    label: 'Ore 充分条件',
    run: (g) => oreCondition(g) as AnyRun,
    summarize: (g, r) => {
      const x = r as SufficientConditionResult;
      return [
        row('条件成立', x.holds ? '是' : '否'),
        row('n / 最小度', `${x.n} / ${x.minDegree}`),
        row('违反处', x.violations.join('；') || '无'),
        row('说明', x.reason),
      ];
    },
  },

  blocks: {
    name: 'blocks',
    label: '块（极大无割点连通子图）',
    run: (g) => runBlocks(g) as AnyRun,
    summarize: (g, r) => {
      const x = r as BlocksResult;
      const n = names(g);
      return [
        row('块数', `${x.blocks.length}`),
        row('割点', n.list(x.cutVertices).replace(/ → /g, '、')),
        row('割边', n.edges(x.bridges)),
        row('说明', x.reason),
      ];
    },
  },

  'vertex-connectivity': {
    name: 'vertex-connectivity',
    label: '点连通度 κ',
    run: (g) => runVertexConnectivity(g) as AnyRun,
    summarize: (g, r) => {
      const x = r as VertexConnectivityResult;
      const n = names(g);
      return [
        row('κ', x.status === 'ok' ? String(x.kappa) : '未求解'),
        row('最小点割', x.cut ? n.list(x.cut).replace(/ → /g, '、') : '无'),
        row('方法', x.method === 'flow' ? '最大流' : '枚举'),
        row('说明', x.reason),
      ];
    },
  },

  'edge-connectivity': {
    name: 'edge-connectivity',
    label: '边连通度 κ′',
    run: (g) => runEdgeConnectivity(g) as AnyRun,
    summarize: (g, r) => {
      const x = r as EdgeConnectivityResult;
      const n = names(g);
      return [
        row('κ′', x.status === 'ok' ? String(x.lambda) : '未求解'),
        row('最小边割', x.cut ? n.edges(x.cut) : '无'),
        row('方法', x.method === 'flow' ? '最大流' : '枚举'),
        row('说明', x.reason),
      ];
    },
  },

  'min-vertex-cut': {
    name: 'min-vertex-cut',
    label: '分离两点的最小点割',
    needsStart: true,
    needsTarget: true,
    run: (g, ctx) => runMinVertexCut(g, ctx.start ?? first(g), ctx.target ?? g.vertices[1]?.id) as AnyRun,
    summarize: (g, r) => {
      const x = r as MinVertexCutResult;
      const n = names(g);
      return [
        row('割大小', x.status === 'ok' ? String(x.size) : '未求解'),
        row('割', x.cut ? n.list(x.cut).replace(/ → /g, '、') : '无'),
        row('可分离', x.separable ? '是' : '否'),
        row('说明', x.reason),
      ];
    },
  },

  'min-edge-cut': {
    name: 'min-edge-cut',
    label: '分离两点的最小边割',
    needsStart: true,
    needsTarget: true,
    run: (g, ctx) => runMinEdgeCut(g, ctx.start ?? first(g), ctx.target ?? g.vertices[1]?.id) as AnyRun,
    summarize: (g, r) => {
      const x = r as MinEdgeCutResult;
      const n = names(g);
      return [
        row('割大小', x.status === 'ok' ? String(x.size) : '未求解'),
        row('割', x.cut ? n.edges(x.cut) : '无'),
        row('可分离', x.separable ? '是' : '否'),
        row('说明', x.reason),
      ];
    },
  },

  'maximal-matching': {
    name: 'maximal-matching',
    label: '极大匹配（贪心）',
    run: (g) => runMaximalMatching(g) as AnyRun,
    summarize: (g, r) => {
      const x = r as MaximalMatchingResult;
      const n = names(g);
      return [
        row('匹配大小', String(x.size)),
        row('匹配', n.edges(x.matching)),
        row('被拒绝的边', x.rejected.map((r2) => n.edgeName(r2.edge)).join('、') || '无'),
      ];
    },
  },

  'max-matching': {
    name: 'max-matching',
    label: '最大匹配（带花树）',
    run: (g) => runMaxMatching(g) as AnyRun,
    summarize: (g, r) => {
      const x = r as MaxMatchingResult;
      const n = names(g);
      return [
        row('匹配大小', String(x.size)),
        row('匹配', n.edges(x.matching)),
        row('增广次数', String(x.augmentations.length)),
        row('缩花次数', String(x.blossoms.length)),
      ];
    },
  },

  'bipartite-matching': {
    name: 'bipartite-matching',
    label: '二部图最大匹配（增广路）',
    run: (g) => runBipartiteMatching(g) as AnyRun,
    summarize: (g, r) => {
      const x = r as BipartiteMatchingResult;
      const n = names(g);
      if (!x.available) {
        return [row('可用', '否（不是二分图）'), row('说明', x.reason ?? ''), row('奇圈', n.list(x.oddCycle))];
      }
      return [
        row('匹配大小', String(x.size)),
        row('匹配', n.edges(x.matching)),
        row('增广次数', String(x.augmentations.length)),
      ];
    },
  },

  reachability: {
    name: 'reachability',
    label: '有向图可达性',
    needsStart: true,
    directedOnly: true,
    run: (g, ctx) =>
      runReachability(g, ctx.start ?? first(g), { mode: ctx.method === 'bfs' ? 'bfs' : 'dfs' }) as AnyRun,
    summarize: (g, r) => {
      const x = r as ReachabilityResult;
      const n = names(g);
      return [
        row('可达', n.list(x.reachable).replace(/ → /g, '、')),
        row('不可达', n.list(x.unreachable).replace(/ → /g, '、')),
        row('访问顺序', n.list(x.order)),
      ];
    },
  },

  'directed-bfs': {
    name: 'directed-bfs',
    label: '有向图 BFS',
    needsStart: true,
    directedOnly: true,
    run: (g, ctx) => runDirectedBfs(g, ctx.start ?? first(g)) as AnyRun,
    summarize: (g, r) => {
      const x = r as DirectedBfsResult;
      const n = names(g);
      return [
        row('访问顺序', n.list(x.order)),
        row('距离', g.vertices.map((v) => `${v.label}:${x.dist[v.id] ?? '∞'}`).join('　')),
        row('不可达', n.list(x.unreachable).replace(/ → /g, '、')),
      ];
    },
  },

  scc: {
    name: 'scc',
    label: '强连通分量',
    directedOnly: true,
    run: (g) => runScc(g) as AnyRun,
    summarize: (g, r) => {
      const x = r as SccResult;
      const n = names(g);
      return [
        row('强连通分量数', String(x.components.length)),
        ...x.components.map((c, i) => row(`分量 ${i + 1}`, n.list(c).replace(/ → /g, '、'))),
        row('缩点拓扑序', x.topoOrder.join(' → ')),
      ];
    },
  },

  'strong-connectivity': {
    name: 'strong-connectivity',
    label: '强连通判定',
    directedOnly: true,
    run: (g) => runStrongConnectivity(g) as AnyRun,
    summarize: (g, r) => {
      const x = r as StrongConnectivityResult;
      const n = names(g);
      return [
        row('强连通', x.stronglyConnected ? '是' : '否'),
        row('正向可达', n.list(x.forward).replace(/ → /g, '、')),
        row('反向可达', n.list(x.backward).replace(/ → /g, '、')),
        row('反例顶点', x.witness ? n.nm(x.witness) : '无'),
      ];
    },
  },

  'topological-sort': {
    name: 'topological-sort',
    label: '拓扑排序',
    directedOnly: true,
    run: (g) => runTopologicalSort(g) as AnyRun,
    summarize: (g, r) => {
      const x = r as TopologicalSortResult;
      const n = names(g);
      return [
        row('有圈', x.hasCycle ? '是' : '否'),
        row('拓扑序', x.order ? n.list(x.order) : '不存在'),
        ...(x.hasCycle ? [row('圈', n.list(x.cycle))] : []),
      ];
    },
  },

  condensation: {
    name: 'condensation',
    label: '缩点 DAG',
    directedOnly: true,
    run: (g) => runCondensationDag(g) as AnyRun,
    summarize: (g, r) => {
      const x = r as CondensationResult;
      const n = names(g);
      return [
        row('分量数', String(x.components.length)),
        row('缩点后的弧数', String(x.dag.edges.length)),
        row('拓扑序', x.topoOrder.join(' → ')),
        row('分量', x.components.map((c) => `{${n.list(c).replace(/ → /g, ',')}}`).join(' ')),
      ];
    },
  },

  dijkstra: {
    name: 'dijkstra',
    label: 'Dijkstra 最短路',
    needsStart: true,
    run: (g, ctx) => runDijkstra(g, ctx.start ?? first(g)) as AnyRun,
    summarize: (g, r) => {
      const x = r as DijkstraResult;
      const n = names(g);
      if (x.violated) return [row('未运行', x.reason ?? '存在负权边'), row('负权边', n.edges(x.negativeEdges))];
      return [
        row('确定顺序', n.list(x.order)),
        row('距离', g.vertices.map((v) => `${v.label}:${x.dist[v.id] ?? '∞'}`).join('　')),
        row('不可达', n.list(x.unreachable).replace(/ → /g, '、')),
      ];
    },
  },

  'bellman-ford': {
    name: 'bellman-ford',
    label: 'Bellman–Ford 最短路',
    needsStart: true,
    run: (g, ctx) => runBellmanFord(g, ctx.start ?? first(g)) as AnyRun,
    summarize: (g, r) => {
      const x = r as BellmanFordResult;
      const n = names(g);
      return [
        row('轮数', String(x.rounds)),
        row('有负圈', x.hasNegativeCycle ? '是' : '否'),
        row('距离', g.vertices.map((v) => `${v.label}:${x.dist[v.id] ?? '∞'}`).join('　')),
        ...(x.hasNegativeCycle
          ? [row('负圈', n.list(x.negativeCycleVertices)), row('负圈权', String(x.negativeCycleWeight ?? ''))]
          : []),
      ];
    },
  },

  'floyd-warshall': {
    name: 'floyd-warshall',
    label: 'Floyd–Warshall 全源最短路',
    run: (g) => runFloydWarshall(g) as AnyRun,
    summarize: (g, r) => {
      const x = r as FloydWarshallResult;
      if (x.violated) return [row('未运行', x.reason ?? '图太大')];
      const rows = x.ids.map((id, i) => {
        const cells = x.dist[i].map((d) => (Number.isFinite(d) ? String(d) : '∞'));
        return row(g.vertices[i]?.label ?? id, cells.join('　'));
      });
      return [row('有负圈', x.hasNegativeCycle ? '是' : '否'), row('距离矩阵', '（每行一个起点）'), ...rows];
    },
  },

  kruskal: {
    name: 'kruskal',
    label: 'Kruskal 最小生成树',
    run: (g) => runKruskal(g) as AnyRun,
    summarize: (g, r) => {
      const x = r as MstResult;
      const n = names(g);
      if (!x.available) return [row('不可用', x.reason ?? '')];
      return [
        row('树边', n.edges(x.tree)),
        row('权值和', String(x.weight)),
        row('是否森林', x.forest ? `是（${x.componentCount} 个分支）` : '否'),
      ];
    },
  },

  prim: {
    name: 'prim',
    label: 'Prim 最小生成树',
    needsStart: true,
    run: (g, ctx) => runPrim(g, ctx.start ?? first(g)) as AnyRun,
    summarize: (g, r) => {
      const x = r as MstResult;
      const n = names(g);
      if (!x.available) return [row('不可用', x.reason ?? '')];
      return [
        row('树边', n.edges(x.tree)),
        row('权值和', String(x.weight)),
        row('是否森林', x.forest ? `是（${x.componentCount} 个分支）` : '否'),
      ];
    },
  },

  'chinese-postman': {
    name: 'chinese-postman',
    label: '中国邮路问题',
    run: (g) => runChinesePostman(g) as AnyRun,
    summarize: (g, r) => {
      const x = r as ChinesePostmanResult;
      const n = names(g);
      if (!x.available) return [row('不可用', x.reason ?? '')];
      return [
        row('总代价', String(x.totalWeight)),
        row('原图边权和', String(x.baseWeight)),
        row('补边代价', String(x.matchingCost)),
        row('重复走的边', n.edges(x.duplicated)),
        row('奇度顶点', n.list(x.oddVertices).replace(/ → /g, '、')),
      ];
    },
  },

  'tsp-exact': {
    name: 'tsp-exact',
    label: '旅行商问题（精确）',
    needsStart: true,
    run: (g, ctx) => runTspExact(g, ctx.start ?? first(g)) as AnyRun,
    summarize: (g, r) => {
      const x = r as TspExactResult;
      const n = names(g);
      if (!x.available) return [row('不可用', x.reason ?? '')];
      return [row('最优周游', n.list(x.tour)), row('代价', String(x.cost))];
    },
  },

  'tsp-approx': {
    name: 'tsp-approx',
    label: '旅行商问题（2 倍近似）',
    needsStart: true,
    run: (g, ctx) => runTspApprox(g, ctx.start ?? first(g)) as AnyRun,
    summarize: (g, r) => {
      const x = r as TspApproxResult;
      const n = names(g);
      if (!x.available) return [row('不可用', x.reason ?? '')];
      return [
        row('近似周游', n.list(x.tour)),
        row('代价', String(x.cost)),
        row('2·w(MST) 上界', String(x.bound)),
      ];
    },
  },

  'planarity-test': {
    name: 'planarity-test',
    label: '平面性判定',
    run: (g) => runPlanarityTest(g) as AnyRun,
    summarize: (g, r) => {
      const x = r as PlanarityResult;
      return [row('可平面', x.planar ? '是' : '否'), row('说明', x.reason)];
    },
  },

  'planar-embedding': {
    name: 'planar-embedding',
    label: '平面嵌入与欧拉公式',
    run: (g) => runPlanarEmbedding(g) as AnyRun,
    summarize: (g, r) => {
      const x = r as PlanarEmbeddingResult;
      return [
        row('可平面', x.planar ? '是' : '否'),
        row('面数', String(x.faceCount)),
        row('欧拉公式', x.euler ? (x.euler.holds ? '成立' : '不成立') : '未计算'),
        row('说明', x.reason),
      ];
    },
  },

  'face-coloring': {
    name: 'face-coloring',
    label: '面的染色（按当前画法）',
    run: (g) => runFaceColoring(g, rotationFromPositions(g)) as AnyRun,
    summarize: (g, r) => {
      const x = r as FaceColoringResult;
      return [
        row('面染色数', x.numColors >= 0 ? String(x.numColors) : '不可行'),
        row('各面颜色', x.colors.map((c, i) => `f${i}:${c}`).join('　') || '无'),
        ...(x.note ? [row('说明', x.note)] : []),
      ];
    },
  },
};

type GreedyVertexRun = GreedyColoring & { optimal: boolean; chi: number };
type GreedyEdgeRun = { colors: Record<string, number>; uses: number; delta: number; optimal: boolean };
type ColoringOrderRow = { name: string; label: string; uses: number };
type GreedySetRun = { set: VertexId[]; size: number; optimal: boolean };

const orderOf = (g: Graph, name: string): VertexId[] | undefined =>
  colorOrderings(g).find((o) => o.name === name)?.order;

const greedyColoringEntry = (name: string, label: string, orderName?: string): AlgoEntry => ({
  name,
  label,
  run: (g) => runGreedyColoring(g, orderName ? orderOf(g, orderName) : undefined) as AnyRun,
  summarize: (g, r) => {
    const x = r as GreedyVertexRun;
    const n = names(g);
    return [
      row('着色顺序', n.list(x.order).replace(/ → /g, '、')),
      row('用色数', String(x.uses)),
      row('点色数 χ', x.optimal ? String(x.chi) : '未精确计算（规模超过上限）'),
      row('这次贪心是否最优', x.optimal ? (x.uses === x.chi ? '是' : '否') : '未知'),
    ];
  },
});

const EXTRA_ALGORITHMS: Record<string, AlgoEntry> = {
  'greedy-coloring': greedyColoringEntry('greedy-coloring', '贪心点染色（图中顺序）'),
  'greedy-coloring-degree-desc': greedyColoringEntry('greedy-coloring-degree-desc', '贪心点染色（度降序）', 'degree-desc'),
  'greedy-coloring-largest-first': greedyColoringEntry('greedy-coloring-largest-first', '贪心点染色（最大度优先）', 'largest-first'),
  'greedy-coloring-smallest-last': greedyColoringEntry('greedy-coloring-smallest-last', '贪心点染色（最小度最后）', 'smallest-last'),

  'greedy-edge-coloring': {
    name: 'greedy-edge-coloring',
    label: '贪心边染色（图中顺序）',
    run: (g) => runGreedyEdgeColoring(g) as AnyRun,
    summarize: (g, r) => {
      const x = r as GreedyEdgeRun;
      const n = names(g);
      return [
        row('最大度 Δ', String(x.delta)),
        row('用色数', String(x.uses)),
        row('是否达到 Δ', x.uses === x.delta ? '是' : '否'),
        row('边颜色', g.edges.map((e) => `${n.edgeName(e.id)}:${x.colors[e.id] ?? '未着色'}`).join('　')),
      ];
    },
  },

  'compare-colorings': {
    name: 'compare-colorings',
    label: '不同顺序的贪心点染色对照',
    run: (g) => {
      const steps: Step[] = [];
      const rows: ColoringOrderRow[] = [];
      for (const o of colorOrderings(g)) {
        const run = runGreedyColoring(g, o.order);
        steps.push({
          kind: 'order',
          title: `换成顺序：${o.label}`,
          why: `贪心逐点取「已着色邻点没用过的最小颜色」，顺序变了，用色数可能跟着变。`,
        });
        for (const s of run.steps) steps.push({ ...s, title: `[${o.label}] ${s.title}` });
        rows.push({ name: o.name, label: o.label, uses: run.result.uses });
      }
      return {
        steps,
        result: rows,
        pseudocode: GREEDY_COLORING_PSEUDOCODE,
        preconditions: GREEDY_COLORING_PRECONDITIONS,
      } as AnyRun;
    },
    summarize: (_g, r) => {
      const x = r as ColoringOrderRow[];
      if (!x.length) return [row('结果', '无')];
      const best = x.reduce((a, b) => (b.uses < a.uses ? b : a));
      return [...x.map((o) => row(o.label, `用色数 ${o.uses}`)), row('最少用色', `${best.label}（${best.uses} 色）`)];
    },
  },

  'max-flow': {
    name: 'max-flow',
    label: '最大流（Edmonds–Karp）',
    needsStart: true,
    needsTarget: true,
    run: (g, ctx) =>
      runMaxFlow(
        g,
        ctx.start ?? first(g),
        ctx.target ?? (g.vertices[g.vertices.length - 1]?.id as VertexId),
      ) as AnyRun,
    summarize: (g, r) => {
      const x = r as MaxFlowResult;
      const n = names(g);
      return [
        row('最大流值', String(x.maxFlow)),
        row('最小割容量', String(x.minCut.capacity)),
        row('源点侧 S', n.list(x.minCut.S).replace(/ → /g, '、')),
        row('汇点侧 T', n.list(x.minCut.T).replace(/ → /g, '、')),
        row('割边', n.edges(x.minCut.cutEdges)),
        row('增广次数', String(x.augmentations.length)),
      ];
    },
  },
  'greedy-independent-set': {
    name: 'greedy-independent-set',
    label: '贪心独立集',
    run: (g) => runGreedyIndependentSet(g) as AnyRun,
    summarize: (g, r) => {
      const x = r as GreedySetRun;
      const n = names(g);
      return [
        row('独立集', n.list(x.set).replace(/ → /g, '、')),
        row('大小', String(x.size)),
        row('是否最大', x.optimal ? '是' : '否（存在更大的独立集）'),
      ];
    },
  },

  'greedy-vertex-cover': {
    name: 'greedy-vertex-cover',
    label: '贪心点覆盖',
    run: (g) => runGreedyVertexCover(g) as AnyRun,
    summarize: (g, r) => {
      const x = r as GreedySetRun;
      const n = names(g);
      return [
        row('点覆盖', n.list(x.set).replace(/ → /g, '、')),
        row('大小', String(x.size)),
        row('是否最小', x.optimal ? '是' : '否（存在更小的点覆盖）'),
      ];
    },
  },

  'greedy-dominating-set': {
    name: 'greedy-dominating-set',
    label: '贪心支配集',
    run: (g) => runGreedyDominatingSet(g) as AnyRun,
    summarize: (g, r) => {
      const x = r as GreedySetRun;
      const n = names(g);
      return [
        row('支配集', n.list(x.set).replace(/ → /g, '、')),
        row('大小', String(x.size)),
        row('是否最小', x.optimal ? '是' : '否（存在更小的支配集）'),
      ];
    },
  },
};

Object.assign(ALGORITHMS, EXTRA_ALGORITHMS);

export function algoNames(): string[] {
  return Object.keys(ALGORITHMS);
}

export function getAlgo(name: string): AlgoEntry | undefined {
  return ALGORITHMS[name];
}
