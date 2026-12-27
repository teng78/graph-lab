// 第 4 章「连通度」（教材印刷页 46–56）。
// 事实来源：materials/notes/04a-ch4-p46-51.md、materials/notes/04b-ch4-p52-57.md。
// 算法 4.1 的第 12 行按教材判根。非平凡连通图的最外层返回后，按 p.49–50 勘误输出第一棵子树留下的块。
// 本文件内的全部图都用 GraphSpec 重绘（viewBox 800×560，顶点半径 22），几何已用临时脚本核过：
// 顶点间距 ≥ 60、边到无关顶点的距离 ≥ 34、坐标落在 40–760 × 40–520 内。
import type {
  Block,
  Card,
  Chapter,
  CheatRow,
  Exercise,
  GraphSpec,
  LabSpec,
  Section,
} from './types';

/* ------------------------------------------------------------------ */
/* 图                                                                  */
/* ------------------------------------------------------------------ */

const ALLOWED = {
  selfLoops: false,
  multiEdges: false,
  negativeWeights: false,
  disconnected: false,
};

const ALLOWED_DISCONNECTED = {
  selfLoops: false,
  multiEdges: false,
  negativeWeights: false,
  disconnected: true,
};

const CITY_VERTICES = [
  { label: '郑', x: 180, y: 150 },
  { label: '长', x: 180, y: 410 },
  { label: '宁', x: 430, y: 280 },
  { label: '沪', x: 680, y: 280 },
];

/** 图 4.1（a）：3 段铁路，一条 4 个顶点的路。 */
const G_4_1A: GraphSpec = {
  vertices: CITY_VERTICES,
  edges: [
    { u: '郑', v: '长' },
    { u: '长', v: '沪' },
    { u: '宁', v: '沪' },
  ],
};

/** 图 4.1（b）：4 段铁路，一个 4 阶圈。 */
const G_4_1B: GraphSpec = {
  vertices: CITY_VERTICES,
  edges: [
    { u: '郑', v: '长' },
    { u: '长', v: '沪' },
    { u: '宁', v: '沪' },
    { u: '郑', v: '宁' },
  ],
};

/** 图 4.1（c）：6 段铁路，K4。 */
const G_4_1C: GraphSpec = {
  vertices: CITY_VERTICES,
  edges: [
    { u: '郑', v: '长' },
    { u: '长', v: '沪' },
    { u: '宁', v: '沪' },
    { u: '郑', v: '宁' },
    { u: '长', v: '宁' },
    { u: '郑', v: '沪' },
  ],
};

/** 图 4.2：7 个顶点、7 条边，含孤立点 v7。 */
const G_4_2: GraphSpec = {
  vertices: [
    { label: 'v6', x: 120, y: 110 },
    { label: 'v1', x: 340, y: 90 },
    { label: 'v7', x: 660, y: 110 },
    { label: 'v5', x: 180, y: 300 },
    { label: 'v2', x: 380, y: 280 },
    { label: 'v4', x: 600, y: 300 },
    { label: 'v3', x: 300, y: 460 },
  ],
  edges: [
    { u: 'v1', v: 'v2' },
    { u: 'v2', v: 'v3' },
    { u: 'v1', v: 'v4' },
    { u: 'v2', v: 'v4' },
    { u: 'v3', v: 'v4' },
    { u: 'v5', v: 'v2' },
    { u: 'v5', v: 'v6' },
  ],
};

/** 图 4.3：图 4.2 的块-割点图（b1—v5—b2—v2—b3，另加孤立顶点 b4）。 */
const G_4_3: GraphSpec = {
  vertices: [
    { label: 'b1', x: 140, y: 120 },
    { label: 'v5', x: 220, y: 300 },
    { label: 'b2', x: 400, y: 380 },
    { label: 'v2', x: 560, y: 300 },
    { label: 'b3', x: 680, y: 420 },
    { label: 'b4', x: 660, y: 110 },
  ],
  edges: [
    { u: 'b1', v: 'v5' },
    { u: 'v5', v: 'b2' },
    { u: 'b2', v: 'v2' },
    { u: 'v2', v: 'b3' },
  ],
};

/** 图 4.4 的底图：6 个顶点、7 条边 e1..e7（与图 4.2 的连通部分同构）。 */
const G_4_4: GraphSpec = {
  vertices: [
    { label: 'v6', x: 140, y: 100 },
    { label: 'v1', x: 420, y: 90 },
    { label: 'v5', x: 180, y: 290 },
    { label: 'v2', x: 400, y: 280 },
    { label: 'v4', x: 620, y: 300 },
    { label: 'v3', x: 280, y: 470 },
  ],
  edges: [
    { u: 'v1', v: 'v2' },
    { u: 'v2', v: 'v3' },
    { u: 'v1', v: 'v4' },
    { u: 'v2', v: 'v4' },
    { u: 'v3', v: 'v4' },
    { u: 'v5', v: 'v2' },
    { u: 'v6', v: 'v5' },
  ],
};

/**
 * 把指定顶点挪到顶点列表首位。本站 runBlocks 以顶点列表的第一个顶点作为 DFS 出发点，
 * 因此要复现教材图 4.4（从 v1 出发）必须先做这一步。
 */
function withRoot(spec: GraphSpec, root: string): GraphSpec {
  const first = spec.vertices.find((v) => v.label === root);
  if (!first) return spec;
  const rest = spec.vertices.filter((v) => v.label !== root);
  return { ...spec, vertices: [first, ...rest] };
}

/** 图 4.5：点连通度为 1、边连通度为 2 的图（6 个顶点、7 条边）。 */
const G_4_5: GraphSpec = {
  vertices: [
    { label: 'v1', x: 150, y: 140 },
    { label: 'v2', x: 150, y: 400 },
    { label: 'v3', x: 350, y: 270 },
    { label: 'v4', x: 500, y: 150 },
    { label: 'v5', x: 500, y: 400 },
    { label: 'v6', x: 680, y: 275 },
  ],
  edges: [
    { u: 'v1', v: 'v2' },
    { u: 'v1', v: 'v3' },
    { u: 'v2', v: 'v3' },
    { u: 'v3', v: 'v4' },
    { u: 'v4', v: 'v6' },
    { u: 'v5', v: 'v6' },
    { u: 'v3', v: 'v5' },
  ],
};

/** 图 4.6：点连通度为 2、边连通度为 2 的图（8 个顶点、10 条边）。 */
const G_4_6: GraphSpec = {
  vertices: [
    { label: 'v1', x: 120, y: 130 },
    { label: 'v2', x: 300, y: 130 },
    { label: 'v3', x: 480, y: 130 },
    { label: 'v4', x: 450, y: 300 },
    { label: 'v5', x: 700, y: 250 },
    { label: 'v6', x: 120, y: 430 },
    { label: 'v7', x: 330, y: 430 },
    { label: 'v8', x: 540, y: 430 },
  ],
  edges: [
    { u: 'v1', v: 'v2' },
    { u: 'v2', v: 'v3' },
    { u: 'v3', v: 'v5' },
    { u: 'v1', v: 'v6' },
    { u: 'v2', v: 'v4' },
    { u: 'v4', v: 'v7' },
    { u: 'v4', v: 'v5' },
    { u: 'v6', v: 'v7' },
    { u: 'v7', v: 'v8' },
    { u: 'v8', v: 'v5' },
  ],
};

/** 原创练习图（ex-4-1-b）中，左侧两个三角形共有 c，右侧三角形通过割边 e–f 接入。 */
const G_EX41: GraphSpec = {
  vertices: [
    { label: 'a', x: 130, y: 130 },
    { label: 'b', x: 330, y: 90 },
    { label: 'c', x: 260, y: 300 },
    { label: 'd', x: 130, y: 430 },
    { label: 'e', x: 330, y: 450 },
    { label: 'f', x: 520, y: 430 },
    { label: 'g', x: 680, y: 330 },
    { label: 'h', x: 700, y: 520 },
  ],
  edges: [
    { u: 'a', v: 'b' },
    { u: 'b', v: 'c' },
    { u: 'c', v: 'a' },
    { u: 'c', v: 'd' },
    { u: 'd', v: 'e' },
    { u: 'e', v: 'c' },
    { u: 'e', v: 'f' },
    { u: 'f', v: 'g' },
    { u: 'g', v: 'h' },
    { u: 'h', v: 'f' },
  ],
};

/** 原创自测图（lab-4-1-selftest）：与 G_EX41 同构但顶点标成数字。 */
const G_QUIZ41: GraphSpec = {
  vertices: [
    { label: '1', x: 120, y: 150 },
    { label: '2', x: 300, y: 90 },
    { label: '3', x: 300, y: 280 },
    { label: '4', x: 120, y: 400 },
    { label: '5', x: 300, y: 430 },
    { label: '6', x: 500, y: 400 },
    { label: '7', x: 680, y: 300 },
    { label: '8', x: 680, y: 480 },
  ],
  edges: [
    { u: '1', v: '2' },
    { u: '2', v: '3' },
    { u: '3', v: '1' },
    { u: '3', v: '4' },
    { u: '4', v: '5' },
    { u: '5', v: '3' },
    { u: '5', v: '6' },
    { u: '6', v: '7' },
    { u: '7', v: '8' },
    { u: '8', v: '6' },
  ],
};

/** 原创练习图（ex-4-2-b）：3 正则图，κ = κ′ = 2 < δ = 3。 */
const G_3REG: GraphSpec = {
  vertices: [
    { label: '1', x: 220, y: 95 },
    { label: '2', x: 220, y: 465 },
    { label: '3', x: 70, y: 280 },
    { label: '4', x: 350, y: 280 },
    { label: '5', x: 580, y: 95 },
    { label: '6', x: 580, y: 465 },
    { label: '7', x: 450, y: 280 },
    { label: '8', x: 730, y: 280 },
  ],
  edges: [
    { u: '1', v: '3' },
    { u: '1', v: '4' },
    { u: '2', v: '3' },
    { u: '2', v: '4' },
    { u: '3', v: '4' },
    { u: '5', v: '7' },
    { u: '5', v: '8' },
    { u: '6', v: '7' },
    { u: '6', v: '8' },
    { u: '7', v: '8' },
    { u: '1', v: '5' },
    { u: '2', v: '6' },
  ],
};

/* ------------------------------------------------------------------ */
/* 算法 4.1 的伪代码与 Python                                          */
/* ------------------------------------------------------------------ */

/** 教材算法 4.1 的 21 行（缩进表示原书左侧竖线的嵌套层级），外加讲义补充的 2 行。 */
const DFSBLK_PSEUDOCODE: string[] = [
  'time ← time + 1;',
  'u.d ← time;',
  'u.low ← u.d;',
  'u.visited ← true;',
  'foreach (u,v) ∈ E do',
  '  if v.visited = false then',
  '    入栈 (S, (u,v));',
  '    v.parent ← u;',
  '    u.children ← u.children + 1;',
  '    DFSBlk(G, v);',
  '    u.low ← min{u.low, v.low};',
  '    if (u.parent = null 且 u.children ≥ 2) 或 (u.parent ≠ null 且 v.low ≥ u.d) then',
  '      输出（以下边组成一个块）;',
  '      do',
  '        (x,y) ← 出栈 (S);',
  '        输出 ((x,y));',
  '      while (x,y) ≠ (u,v);',
  '  else if v ≠ u.parent then',
  '    if u.d > v.d then',
  '      入栈 (S, (u,v));',
  '    u.low ← min{u.low, v.d};',
  '主过程：S ← 空栈；对给定起点调用 DFSBlk(G, u)',
  '若 S ≠ ∅：输出 S 中剩余的全部边，它们组成一个块（讲义补充，对应教材练习 4.2）',
];

const DFSBLK_PYTHON = `# -*- coding: utf-8 -*-
"""讲义 ch04.ts 中算法 4.1（DFSBlk，勘误修正版）内嵌 Python 的原样副本。"""
import sys
sys.stdout.reconfigure(encoding='utf-8')


def dfsblk(adj, start):
    """教材算法 4.1（按勘误补上结束时的剩余块）。adj: {顶点: 升序邻点表}。"""
    time = 0
    d, low, parent, children = {}, {}, {}, {v: 0 for v in adj}
    visited, S, blocks = set(), [], []

    def dfs(u):
        nonlocal time
        time += 1
        d[u] = low[u] = time                       # 第 1-3 行
        visited.add(u)                             # 第 4 行
        for v in adj[u]:                           # 第 5 行
            if v not in visited:                   # 第 6 行
                S.append((u, v))                   # 第 7 行
                parent[v] = u                      # 第 8 行
                children[u] += 1                   # 第 9 行（递归之前自增）
                dfs(v)                             # 第 10 行
                low[u] = min(low[u], low[v])       # 第 11 行
                if (parent.get(u) is None and children[u] >= 2) or \\
                   (parent.get(u) is not None and low[v] >= d[u]):   # 第 12 行
                    block = []
                    while True:                    # 第 14-17 行
                        e = S.pop()
                        block.append(e)
                        if e == (u, v):
                            break
                    blocks.append(block)
            elif v != parent.get(u):               # 第 18 行
                if d[u] > d[v]:                    # 第 19 行
                    S.append((u, v))               # 第 20 行
                low[u] = min(low[u], d[v])         # 第 21 行

    dfs(start)
    if S:                                         # 勘误：结束时剩余的边必须输出
        blocks.append(S[::-1])
    return blocks


# 图 4.4 的底图：顶点 1..6，邻点按标号升序
G = {1: [2, 4], 2: [1, 3, 4, 5], 3: [2, 4], 4: [1, 2, 3], 5: [2, 6], 6: [5]}
name = {(1, 2): 'e1', (2, 3): 'e2', (1, 4): 'e3', (2, 4): 'e4',
        (3, 4): 'e5', (2, 5): 'e6', (5, 6): 'e7'}
for start in (1, 2, 5):
    print('从 v%d 出发：' % start,
          [[name[tuple(sorted(e))] for e in b] for b in dfsblk(G, start)])

assert [[name[tuple(sorted(e))] for e in b] for b in dfsblk(G, 1)] == \\
       [['e7'], ['e6'], ['e4', 'e3', 'e5', 'e2', 'e1']]
assert sorted(sorted(map(lambda e: name[tuple(sorted(e))], b)) for b in dfsblk(G, 2)) == \\
       sorted(sorted(map(lambda e: name[tuple(sorted(e))], b)) for b in dfsblk(G, 1))
assert sorted(sorted(map(lambda e: name[tuple(sorted(e))], b)) for b in dfsblk(G, 5)) == \\
       sorted(sorted(map(lambda e: name[tuple(sorted(e))], b)) for b in dfsblk(G, 1))
print('自测通过')`;

const KAPPA_PSEUDOCODE: string[] = [
  '给定非空简单图 G 与不同的非邻接点 s、t。第 2–7 行求点对的分离集。',
  '把每个点 v 拆成 v_in 和 v_out。源点为 s_out，汇点为 t_in。',
  '对每个 v ∈ V ∖ {s, t}：加弧 v_in → v_out，容量 1',
  '对每条边 {u, v} ∈ E：加弧 u_out → v_in 与 v_out → u_in，容量均取 n（足够大）',
  '以 s_out 为源、t_in 为汇，用 Edmonds–Karp 求最大流 F',
  '输出 |F|：它就是分离 s、t 的最小点割的大小',
  '最小点割集 = {v : v_in 在残量网络中从 s_out 可达，而 v_out 不可达}',
  '求 κ(G)：对每一对不相邻的顶点重复第 2–7 行取最小值；完全图取 n − 1；不连通图取 0',
  '求 κ′(G)：网络 N′ 的顶点就是 V，每条边 {u, v} 换成弧 u → v 与 v → u，容量均为 1',
  '平凡图或不连通图取 0。其余图固定源点 s0，对每个 t ≠ s0 求最小边割，再取最小值。',
];

const KAPPA_PYTHON = `# -*- coding: utf-8 -*-
"""讲义 ch04.ts 中「拆点 + 最大流求连通度」（补充算法）内嵌 Python 的原样副本。"""
import sys
from collections import deque
sys.stdout.reconfigure(encoding='utf-8')


def maxflow(n, arcs, s, t):
    """Edmonds-Karp；arcs 为 (u, v, cap)，顶点编号 0..n-1。"""
    g = [[] for _ in range(n)]
    for u, v, cap in arcs:
        g[u].append([v, cap, len(g[v])])
        g[v].append([u, 0, len(g[u]) - 1])
    flow = 0
    while True:
        prev = [(-1, -1)] * n
        prev[s] = (s, -1)
        q = deque([s])
        while q and prev[t][0] == -1:
            u = q.popleft()
            for i, e in enumerate(g[u]):
                if e[1] > 0 and prev[e[0]][0] == -1:
                    prev[e[0]] = (u, i)
                    q.append(e[0])
        if prev[t][0] == -1:
            return flow
        aug, v = 10 ** 9, t
        while v != s:
            u, i = prev[v]
            aug = min(aug, g[u][i][1])
            v = u
        v = t
        while v != s:
            u, i = prev[v]
            g[u][i][1] -= aug
            g[v][g[u][i][2]][1] += aug
            v = u
        flow += aug


def adjacency(n, edges):
    adj = [[] for _ in range(n)]
    for u, v in edges:
        adj[u].append(v)
        adj[v].append(u)
    return [sorted(a) for a in adj]


def components(n, adj):
    seen, cnt = [False] * n, 0
    for s in range(n):
        if seen[s]:
            continue
        cnt += 1
        stack, seen[s] = [s], True
        while stack:
            u = stack.pop()
            for v in adj[u]:
                if not seen[v]:
                    seen[v] = True
                    stack.append(v)
    return cnt


def min_vertex_cut(n, edges, s, t):
    """保留不同的 s、t 求最少删点数。若 s、t 相邻则返回 -1。"""
    if s == t:
        raise ValueError('需要两个不同的端点')
    if t in adjacency(n, edges)[s]:
        return -1
    big = n                                   # 边弧容量取足够大，最小割只会割顶点弧
    arcs = [(2 * v, 2 * v + 1, 1) for v in range(n) if v not in (s, t)]  # 拆点
    for u, v in edges:
        arcs += [(2 * u + 1, 2 * v, big), (2 * v + 1, 2 * u, big)]
    return maxflow(2 * n, arcs, 2 * s + 1, 2 * t)


def min_edge_cut(n, edges, s, t):
    if s == t:
        raise ValueError('需要两个不同的端点')
    arcs = []
    for u, v in edges:
        arcs += [(u, v, 1), (v, u, 1)]
    return maxflow(n, arcs, s, t)


def vertex_connectivity(n, edges):
    adj = adjacency(n, edges)
    if n <= 1 or components(n, adj) > 1:
        return 0
    best = n - 1                                   # 完全图：删到只剩 1 个顶点
    for s in range(n):
        for t in range(s + 1, n):
            if t not in adj[s]:
                best = min(best, min_vertex_cut(n, edges, s, t))
    return best


def edge_connectivity(n, edges):
    if n <= 1 or components(n, adjacency(n, edges)) > 1:
        return 0
    return min(min_edge_cut(n, edges, 0, t) for t in range(1, n))


# 自测：图 4.5、图 4.6（顶点 v1..v8 记作 0..7）
G45 = [(0, 1), (0, 2), (1, 2), (2, 3), (3, 5), (4, 5), (2, 4)]
G46 = [(0, 1), (1, 2), (2, 4), (0, 5), (1, 3), (3, 6), (3, 4), (5, 6), (6, 7), (7, 4)]
print('图 4.5：κ =', vertex_connectivity(6, G45), ' κ′ =', edge_connectivity(6, G45))
print('图 4.6：κ =', vertex_connectivity(8, G46), ' κ′ =', edge_connectivity(8, G46))
print('图 4.6 分离 v1、v5：最小点割 =', min_vertex_cut(8, G46, 0, 4),
      ' 最小边割 =', min_edge_cut(8, G46, 0, 4))
assert (vertex_connectivity(6, G45), edge_connectivity(6, G45)) == (1, 2)
assert (vertex_connectivity(8, G46), edge_connectivity(8, G46)) == (2, 2)
assert min_vertex_cut(8, G46, 0, 4) == 2 and min_edge_cut(8, G46, 0, 4) == 2
assert min_edge_cut(8, G46, 0, 1) == 2
assert vertex_connectivity(1, []) == edge_connectivity(1, []) == 0
assert min_edge_cut(4, [(0, 1), (1, 2), (2, 0)], 0, 1) == 2
print('自测通过')`;

/* ------------------------------------------------------------------ */
/* 4.1 块                                                              */
/* ------------------------------------------------------------------ */

const LAB_4_1_GUESS: LabSpec = {
  id: 'lab-4-1-guess',
  kind: 'predict-delete',
  title: '先猜：删掉谁会散？',
  question:
    '图 4.2 原来有两个分支。先猜删掉 v5 或 v2 后分支数各会变成多少，再比较删 v5–v2 与删 v1–v2。每次只删一个对象，看看哪次会产生新分支。',
  graph: G_4_2,
  allowed: ALLOWED_DISCONNECTED,
  start: 'v1',
  params: {
    guided: [
      { kind: 'vertex', key: 'v5', note: 'v5 连接着左上角的 v6 与中间的 v2' },
      { kind: 'vertex', key: 'v2', note: 'v2 是右侧四边形区域的关口' },
      { kind: 'vertex', key: 'v1', note: '对照组：v1 在 4 阶圈内，删掉它会散吗？' },
      { kind: 'edge', key: 'v5-v2', note: '这条边把左侧两块粘在一起' },
      { kind: 'edge', key: 'v1-v2', note: '对照组：4 阶圈内部的边' },
    ],
  },
  source: { tag: 'supplement', page: 47, bookRef: '图 4.2' },
};

const LAB_4_1_BLOCKS: LabSpec = {
  id: 'lab-4-1-blocks',
  kind: 'algo-player',
  title: 'DFSBlk：边栈的压入与弹出',
  question:
    '在播放器中观察每条树边何时压栈、何时弹出。这里根的每个孩子返回时都按 low[v] ≥ d[u] 输出一块。教材第 12 行把第一个孩子对应的块留到最外层结束。再从 v2、v5 出发，比较两种规则下的输出顺序与块的边集。',
  graph: withRoot(G_4_4, 'v1'),
  allowed: ALLOWED,
  start: 'v1',
  params: {
    algorithm: 'blocks',
    variants: [
      { label: '从 v1 出发（教材图 4.4 的顺序）', graph: withRoot(G_4_4, 'v1'), start: 'v1' },
      { label: '从 v2 出发', graph: withRoot(G_4_4, 'v2'), start: 'v2' },
      { label: '从 v5 出发', graph: withRoot(G_4_4, 'v5'), start: 'v5' },
    ],
  },
  algorithmId: 'algo-4-1',
  source: { tag: 'supplement', page: 50, bookRef: '图 4.4' },
};

const LAB_4_1_MODIFY: LabSpec = {
  id: 'lab-4-1-modify',
  kind: 'custom',
  title: '加一条边，块会怎么变？',
  question:
    '先预测：给图 4.4 加一条边 v3–v6，割点集合和割边集合会变吗？选好预测后点「加边并重跑」，对照原图与新图。再把起点换成 v2，观察同一张图上「根」的判定规则有没有区别。',
  graph: G_4_4,
  allowed: ALLOWED,
  start: 'v1',
  params: {
    component: 'modify-edge',
    modification: { type: 'add-edge', u: 'v3', v: 'v6' },
    starts: ['v1', 'v2'],
    notes: [
      '加边 v3–v6 之后，v6 有了回路 v6–v5–v2–v3–v6，e6、e7 不再是割边；v5、v2 也都不再是割点——原来靠割点粘起来的 3 个块合并成了 1 个块。',
      '把起点换成 v2：同一张图，DFS 树不同、根顶点不同，但图本身的割点集合与割边集合不变。',
    ],
  },
  source: { tag: 'supplement', page: 53, bookRef: '图 4.6' },
};

const LAB_4_1_SELFTEST: LabSpec = {
  id: 'lab-4-1-selftest',
  kind: 'custom',
  title: '换一张图考自己',
  question:
    '换一张没见过的图：选出全部割点，再切到「选割边」做一遍。答错时系统会记下当时的图、起点和你选的答案，之后可以一键回到出错现场重做。',
  graph: G_QUIZ41,
  allowed: ALLOWED,
  start: '1',
  params: {
    component: 'self-test',
    quiz: {
      graph: G_QUIZ41,
      start: '1',
      ask: 'cut-vertices',
      prompt: '在这张新图上选出全部割点，再切换到「选割边」做一遍。',
    },
    card: {
      front: '顶点 v 是割点，当且仅当它属于几个块？',
      back: '至少 2 个块（定理 4.3）。',
      oneLine: '一个顶点出现在两个及以上的块里，它才是割点。',
    },
  },
  source: { tag: 'supplement', page: 50, bookRef: '图 4.4' },
};

const EX_4_1_A: Exercise = {
  id: 'ex-4-1-a',
  kind: 'understand',
  level: 1,
  multi: true,
  prompt: '关于块，下列说法哪些是正确的？（多选）',
  options: [
    {
      text: '块是「极大的没有割点的连通子图」',
      correct: true,
      explain: '正确。三个条件缺一不可：连通、没有割点、极大。',
    },
    {
      text: '两个不同的块至多含 1 个公共顶点，而且这个公共顶点必是割点',
      correct: true,
      explain: '正确（思考题 4.7）。若两个块共享 2 个顶点，它们的并仍连通且没有割点，与极大性矛盾；共享的那个顶点必是割点。',
    },
    {
      text: '图 4.2 中的孤立点 v7 不算任何一块',
      correct: false,
      explain: '不对。教材图 4.2（b）明确把只含 v7 的区域算作第 4 个块；孤立点没有割点，它自己是极大的无割点连通子图。',
    },
    {
      text: '树一定是块',
      correct: false,
      explain: '不对。阶至少为 3 的树必有割点（任取一个非叶顶点），只有 K1、K2 是块（思考题 4.3）。',
    },
    {
      text: '若顶点 v 是割点，则至少 2 个块含 v',
      correct: true,
      explain: '正确，这就是定理 4.3。',
    },
    {
      text: '欧拉图一定是块',
      correct: false,
      explain: '不对。两个三角形共用一个顶点的「8 字形」图所有顶点度数为偶数、是欧拉图，但公共顶点是割点（思考题 4.4）。',
    },
  ],
  hints: [
    '先回忆「极大」两个字的作用：它保证块不能再被吞并。',
    '思考题 4.3、4.4、4.5 都在考「块」和「树」「欧拉图」「孤立点」的关系。',
    '注意：孤立点既是连通子图、又没有割点，它不能再扩大，所以它自己就是一个块。',
  ],
  solution:
    '正确的是 1、2、5。块必须「连通 + 没有割点 + 极大」；两个不同的块至多共享 1 个顶点且该顶点是割点（思考题 4.7）；割点恰好属于至少 2 个块（定理 4.3）。孤立点 v7 本身就是一个块；阶至少为 3 的树有割点，不是块；欧拉图也可能是「8 字形」，不是块。',
  source: { tag: 'original' },
};

const EX_4_1_B: Exercise = {
  id: 'ex-4-1-b',
  kind: 'derive',
  level: 2,
  prompt: '下图（原创）共有多少个块？请输入一个整数。',
  answer: '4',
  validator: 'number',
  validatorParams: { expect: 4 },
  graph: G_EX41,
  hints: [
    '先找割点：删掉哪些顶点会让图不连通？',
    '块按「边集」划分：两个三角形共用一个顶点时，公共顶点同时属于两个块。',
    '从左到右数：左边的三角形、中间的三角形、割边 e–f、右边的三角形。',
  ],
  solution:
    '共 4 个块：$\\{a,b,c\\}$（三角形）、$\\{c,d,e\\}$（三角形）、$\\{e,f\\}$（只含割边 $e$–$f$）、$\\{f,g,h\\}$（三角形）。割点是 $c$、$e$、$f$，割边只有 $e$–$f$。注意 $c$ 同时属于前两个块、$e$ 同时属于中间两个块、$f$ 同时属于后两个块——这正是定理 4.3。',
  source: { tag: 'original' },
};

const EX_4_1_C: Exercise = {
  id: 'ex-4-1-c',
  kind: 'transfer',
  level: 2,
  prompt:
    '（改编自教材练习 4.1）全国航线网连通，每条航线只由一家公司经营。每家公司的网络连通，关闭任一机场后，其余城市仍可互达。若任意两家或多家公司都无法在保持这些条件下继续合并，剩下的 4 家公司分别覆盖 3、4、2、5 座城市，全国共有多少座城市？',
  options: [
    {
      text: '11',
      correct: true,
      explain:
        '正确。n = Σnᵢ − k + 1 = 3 + 4 + 2 + 5 − 4 + 1 = 11。',
    },
    {
      text: '14',
      explain:
        '不对。14 只是把各公司覆盖的城市数直接相加，但不同公司可以共享城市（共享的正是割点），重复计算的次数是 k − 1 = 3。',
    },
    {
      text: '10',
      explain:
        '不对。10 相当于减了 4。块-割点图是树，重复计算的次数恰好是 k − 1 = 3，所以 n = 14 − 3 = 11。',
    },
    {
      text: '13',
      explain: '4 家公司共有 3 次重复计数。若一个城市由多家公司共用，也要按公司数减一来扣除。',
    },
  ],
  hints: [
    '把每家公司的航线网络看成一个块；「任何新的合并都不可能再发生」意味着任意两个块至多共享 1 个顶点。',
    '把块-割点图画出来：它是一棵树，共享的城市就是树上的割点顶点。',
    '把各块的城市数加起来：非割点被算 1 次，割点 v 被算它在块-割点图中的度数次。',
  ],
  solution:
    '每家公司连通且无割点，能放进一个块。若同一块含多家公司的边，各公司在该块里的归属由任一条边唯一确定，把它们合起来就得到这个块，还能继续合并。因此每家公司恰对应一个块。全国航线网连通，块-割点图 $H$ 是树。设有 $k$ 家公司、割点集为 $C$。每座普通城市计一次，割点 $v$ 被计 $d_H(v)$ 次，所以 $\\sum n_i=n-|C|+|E(H)|=n+k-1$。代入得 $3+4+2+5-4+1=11$。',
  source: { tag: 'supplement' },
};

const CARDS_4_1: Card[] = [
  {
    id: 'card-4-1-1',
    front: '什么是块？为什么「极大」两个字不能省？',
    back:
      '块是极大的无割点连通子图。若省去极大性，三角形里的每一条边和整个三角形都会入选，两次计算同一条边。',
    oneLine: '块 = 连通 + 没有割点 + 极大。',
    tags: ['块', '定义'],
  },
  {
    id: 'card-4-1-2',
    front: '顶点 $v$ 是割点，当且仅当它属于几个块？',
    back: '至少 2 个块（定理 4.3）。只属于 1 个块的顶点一定不是割点。',
    oneLine: '出现在两个及以上块里的顶点就是割点。',
    tags: ['割点', '块', '定理 4.3'],
  },
  {
    id: 'card-4-1-3',
    front: '按教材算法 4.1 对非平凡连通图运行 DFSBlk，最外层递归返回、尚未额外输出时，栈里还有什么？',
    back:
      '恰好有根的第一个孩子对应的一个块。第一个孩子返回时，根的孩子数仅为 1，尚不弹栈。此后每个孩子返回时各弹一块。根是不是割点，都要额外输出第一块。见印刷页 49–50 勘误。',
    oneLine: '教材的根首次返回留一块，后续孩子各弹一块，最外层收尾输出第一块。',
    tags: ['DFSBlk', '勘误', '易错'],
  },
];

const BLOCKS_4_1: Block[] = [
  {
    kind: 'callout',
    tone: 'tip',
    title: '考点速览',
    items: [
      '块是**极大的无割点连通子图**。先看删掉其中任意一点会不会增加内部的分支数，再看能否扩成更大的无割点连通子图。[[def-block|查看定义]]',
      '[[thm-4-1|定理 4.1]]：块在**边集**上定义一个等价关系，所以每条边恰好属于一个块，块与块之间只靠割点粘在一起。',
      '[[thm-4-2|定理 4.2]]：阶 $\\geqslant 3$ 的连通图是块 $\\Leftrightarrow$ 8 条等价说法之一。最常考的是「任意两点之间有两条无公共内顶点的路」和「任意两点同在一个圈上」。',
      '[[thm-4-3|定理 4.3]]：$v$ 是割点 $\\Leftrightarrow$ 至少 2 个块含 $v$。数割点就是数块-割点图里的割点结点。',
      '[[algo-4-1|算法 4.1 DFSBlk]] 用栈记录尚未归块的边。非根 $u$ 在孩子 $v$ 返回且 $\\mathrm{low}[v]\\ge d[u]$ 时弹到树边 $uv$。教材对根另判孩子数，最后还要输出第一棵子树留下的块。',
      '易错：把「连通且没有割点」当成块的定义；把「割边」漏掉——一条割边自己就是一个块（$K_2$ 也是块）。',
      '图 4.2 有 3 个含边的块，另有孤点 $v_7$ 自成一块，共 4 个。实验的边栈只能记录有边的块，完整计数时要补上每个孤点。',
      '本节有 3 条教材勘误（印刷页 48、49、50），正文已按勘误修正，见对应的勘误折叠块。',
    ],
  },
  {
    kind: 'p',
    text: '第 2 章的[[sec-2-2|割点和割边]]告诉我们哪里会断开。现在换个角度，把仍能互相照应的线路涂成同一种颜色。每段路只涂一种颜色，换乘站却可能同时出现在几片颜色里。这些区域就是本节要找的块。',
    source: { tag: 'supplement' },
  },
  {
    kind: 'callout',
    tone: 'tip',
    title: '本节路线',
    items: [
      '**4.1.1 理论**：块的定义 → 定理 4.1（块是边集上的等价类）→ 定理 4.2（块的 8 条等价定义）→ 块-割点图 → 定理 4.3（割点 ⇔ 至少 2 个块）。',
      '**4.1.2 算法**：算法 4.1 DFSBlk（边栈 + 结束时输出剩余块）→ 定理 4.4、4.5 → 复杂度 $O(n+m)$。',
      '读图时把“块内部的割点”和“全图的割点”分开。图 4.2 的 $v_2$ 在四点块内可以绕行，却是全图的换乘要道。',
    ],
  },
  { kind: 'lab', lab: LAB_4_1_GUESS },
  {
    kind: 'heading',
    level: 3,
    text: '4.1.1 理论',
    anchor: 'sec-4-1-theory',
  },
  {
    kind: 'p',
    text: '把一张图拆成块时，要同时检查连通、内部没有割点和极大性。前两项保证块内没有一座站能把其他站分隔开，最后一项避免把同一片区域里的小圈重复计算。找这些区域，可以沿用第 2 章的[[algo-2-2|DFSCV 算法]]并增加一个边栈。',
    source: { tag: 'supplement', page: 46 },
  },
  {
    kind: 'definition',
    id: 'def-block',
    label: '定义　块（block）',
    text: '图 $G$ 的**极大的没有割点的连通子图**称作 $G$ 的**块**（block）。「极大」的含义是：该子图连通、没有割点，且不是 $G$ 的任何连通、没有割点的子图的真子图。特别地，若 $G$ 只含 1 个块，即 $G$ 连通且没有割点，则 $G$ 自身称作一个块。',
    counterexample:
      '图 4.2 中，三角形 $v_1v_2v_4$ 与 $v_2v_3v_4$ 都连通且无割点，还能合并为更大的四点块，因此各自不满足极大性。路 $v_6-v_5-v_2$ 则有一个内部割点 $v_5$，删去它会把两个端点分开。',
    source: { tag: 'textbook', page: 47 },
  },
  {
    kind: 'figure',
    id: 'fig-4-2',
    caption: '图 4.2　块（重绘）：标红的 v5、v2 是割点，标蓝的 v5–v2、v5–v6 是割边。',
    graph: G_4_2,
    marks: {
      vertices: { v5: ['cut'], v2: ['cut'] },
      edges: { 'v5-v2': ['bridge'], 'v5-v6': ['bridge'] },
    },
    note: '先沿两个三角形描出共享的边 $v_2v_4$，把五条边一起圈入一个块。再看左侧，两条蓝色割边各成一个块。右上角的 $v_7$ 没有边，却也自成一个块。',
    source: { tag: 'textbook', page: 47, bookRef: '图 4.2' },
  },
  {
    kind: 'p',
    text: '例如，图 4.2（a）含 4 个块：$\\{v_5,v_6\\}$（只含割边 $e_7$）、$\\{v_5,v_2\\}$（只含割边 $e_6$）、$\\{v_1,v_2,v_3,v_4\\}$（含 $e_1\\sim e_5$ 的 4 阶块）以及只含孤立点 $v_7$ 的块。注意 $v_5$ 同时落在前两个块里、$v_2$ 同时落在后两个非孤立块里：块与块之间靠割点「粘」在一起。',
    source: { tag: 'textbook', page: 47 },
  },
  {
    kind: 'p',
    text: '判断一张图整体是不是块，可以做一次“关站测试”。在[[fig-3-petersen|彼得森图]]上，关掉一站，另一圈仍可接走所有人。在[[fig-3-1-bowtie|两个三角形共用一点的图]]上，关掉交点就无法换乘。两张图看上去都处处有圈，区别在于圈之间有多少个连接点。',
    source: { tag: 'supplement' },
  },
  {
    kind: 'theorem',
    id: 'thm-4-1',
    label: '定理 4.1',
    problem: '「同属一个块」这件事，能不能当作边集上的一种等价关系？',
    statement: '块为边集定义了一种等价关系。',
    source: { tag: 'textbook', page: 47, bookRef: '定理 4.1' },
    idea: '在边集 $E$ 上定义关系「$e\\sim f$ 当且仅当 $e$ 与 $f$ 属于同一个块」。难点只在传递性：若 $e\\sim f$、$f\\sim g$，要证 $e\\sim g$，这需要先知道两个不同的块至多共享 1 个顶点（思考题 4.7）。',
    proofSource: { tag: 'supplement' },
    proof: [
      {
        text: '若两个不同的块共用不同的 $x,y$，删去任意一点后两块各自仍连通，且至少还共用 $x,y$ 中的一个。故两块的并连通且无割点，严格大于其中任一块，违背极大性。于是不同块至多共用一个点。',
        basis: '块的极大性（定义）；思考题 4.7',
      },
      {
        text: '自反性：每条边 $e$ 至少属于一个块（把 $e$ 所在的极大无割点连通子图取出来即可），故 $e\\sim e$。',
        basis: '块的极大性；有限图上不断扩张必终止',
      },
      {
        text: '对称性：「$e$ 与 $f$ 属于同一个块」是对称的说法，直接成立。',
        basis: '关系的定义',
      },
      {
        text: '传递性：设 $e\\sim f$、$f\\sim g$。取块 $B_1$ 含 $e,f$，块 $B_2$ 含 $f,g$。若 $B_1=B_2$ 则 $e\\sim g$ 已成立。若 $B_1\\neq B_2$，由引理它们至多共享 1 个顶点，而 $f$ 的两个端点都在 $B_1$ 中、也在 $B_2$ 中，所以 $B_1$ 与 $B_2$ 共享了 $f$ 的两个端点，矛盾。因此 $B_1=B_2$。',
        basis: '第 1 步的引理；$f$ 的两个端点同属 $B_1$ 与 $B_2$',
      },
      {
        text: '因此 $\\sim$ 是 $E$ 上的等价关系。等价类是所有含边的块各自的边集，孤立点没有边，不产生等价类。',
        basis: '第 2–4 步；等价关系的定义',
      },
    ],
    necessity: '若把对象换成顶点就会出错。在路 $a-x-b$ 上，$a,x$ 同块，$x,b$ 同块，$a,b$ 却不在同一块里。割点可以同时属于多个块，所以这个关系在顶点集上不保证传递性。',
    logicalForm: '充要',
  },
  {
    kind: 'p',
    text: '教材指出：要理解这种等价关系的内涵，关键在于理清块和圈的紧密联系。定理 4.2 给出块的几种等价定义。',
    source: { tag: 'textbook', page: 47 },
  },
  {
    kind: 'theorem',
    id: 'thm-4-2',
    label: '定理 4.2',
    problem: '「没有割点」这件事，能不能换成更好用的说法？',
    statement:
      '对于阶至少为 3 的连通图 $G=\\langle V,E\\rangle$，以下是块的等价定义：（1）$G$ 没有割点；（2）对于任意两个顶点 $u,v\\in V$，$G$ 含两条无公共内顶点的 $u$-$v$ 路；（3）对于任意两个顶点 $u,v\\in V$，$G$ 含圈经过 $u$ 和 $v$；（4）对于任意一个顶点 $v\\in V$ 和任意一条边 $e\\in E$，$G$ 含圈经过 $v$ 和 $e$；（5）对于任意两条边 $e,f\\in E$，$G$ 含圈经过 $e$ 和 $f$；（6）对于任意两个顶点 $u,v\\in V$ 和任意一条边 $e\\in E$，$G$ 含 $u$-$v$ 路经过 $e$；（7）对于任意三个顶点 $u,v,w\\in V$，$G$ 含 $u$-$v$ 路经过 $w$；（8）对于任意三个顶点 $u,v,w\\in V$，$G$ 含 $u$-$v$ 路不经过 $w$。',
    source: { tag: 'textbook', page: 48, bookRef: '定理 4.2' },
    idea: '八条判据可以串成一圈。先把每对顶点间的两条备用路拼成圈，再将指定的边临时改成一个新点，最后从圈上剪出经过指定位置的路。思考题 4.10 给出不依赖后面门格尔定理的归纳证明。',
    proofSource: { tag: 'supplement' },
    proof: [
      {
        text: '① 到 ②。图的阶至少为 3，连通且无割点，所以删任一点仍连通且至少剩两点。由[[cor-4-1|推论 4.1]]取 $k=2$，每一对点之间都有两条内部不交的路。也可按思考题 4.10 对两点的距离归纳。',
        basis: '推论 4.1 的证明直接使用门格尔定理，无需假定本定理',
      },
      {
        text: '② 到 ③。沿两条路一去一回，两路只共用端点，得到经过指定两点的圈。反过来，若③成立，删去任意第三点最多破坏这个圈上连接两端的一段，故③也能推出①。',
        basis: '[[sec-3-1|圈与路]]',
      },
      {
        text: '③ 到 ④。把指定边 $ab$ 剖成 $a-z-b$。原图无割点，故无割边。删 $z$ 即删旧边，图仍连通。删任一旧点，剩下的旧点仍相通，$z$ 至少还连到一端。新图满足①，故有③。找一个同时经过指定点和 $z$ 的圈，再将 $a-z-b$ 压回 $ab$。',
        basis: '新点度为 2，经过它的圈必用两段新边',
      },
      {
        text: '④ 到 ⑤。给任意一点指定另一点的关联边，可知④推出③，也就有①。将待选的第二条边剖分，利用上一步的论证，新图也满足④。在新图中找第一条边和新点共用的圈，再还原第二条边。',
        basis: '前面已证①到④，且剖分保持无割点',
      },
      {
        text: '⑤ 到 ⑥。给定 $u,v$ 和边 $e$，用⑤分别找到经过 $u,e$ 与 $v,e$ 的圈，方法是让 $e$ 和该点的一条关联边共圈。若该点是 $e$ 的端点，任选另一条边即可。若一个圈已含 $u,v$，直接取经过 $e$ 的那段。',
        basis: '连通且阶至少为 3，图中至少有两条边',
      },
      {
        text: '否则两圈因共享 $e$ 而相交。从 $u$ 沿第一个圈走，第一次碰到第二个圈时记为 $x$，再沿第二个圈中含 $e$ 的那段走到 $v$。前一段内部不碰第二个圈，故拼接的路不重复顶点。',
        basis: '第一次相交保证拼接处以外没有重合',
      },
      {
        text: '⑥ 到 ⑦。指定与 $w$ 关联的任一边，经过它的路就经过 $w$。⑦ 到 ⑧。用⑦构造从 $u$ 到 $w$ 途经 $v$ 的路，在 $v$ 处停下，得到避开 $w$ 的 $u$ 到 $v$ 的路。',
        basis: '路不重复顶点，终点只在最后出现',
      },
      {
        text: '⑧ 回到 ①。删任意一点 $w$ 后，任意两个剩余点之间仍有路，故 $w$ 不是割点。这样从①能到达全部条件，也能逐条回到①，八个条件等价。',
        basis: '割点的定义',
      },
    ],
    necessity:
      '「阶至少为 3」不能省：$K_2$ 没有割点、是块，但 $K_2$ 中两个顶点间只有 1 条路，不满足 (2)。另外 (7)、(8) 中的三个顶点按原书表述没有写「互不相同」，但 (8) 若取 $w=u$ 显然不成立，所以应理解为三个互不相同的顶点。',
    logicalForm: '充要',
  },
  {
    kind: 'p',
    text: '尽管图的块自身没有割点，但块可能含原图的割点，这种关系可以用一个二分图表示。具体而言，对于图 $G$，将 $G$ 的所有割点的集合记作 $C$，构造二分图 $H=\\langle B\\cup C,E\'\\rangle$：顶点子集 $B$ 中每个顶点表示 $G$ 的一个块，边 $(b,v)\\in E\'$ 当且仅当顶点 $b\\in B$ 表示的块含顶点 $v\\in C$。$H$ 称作 $G$ 的**块-割点图**（block-cut graph）。例如，图 4.2 的块-割点图如图 4.3 所示。',
    source: {
      tag: 'textbook',
      page: 48,
      errata:
        '原书此处印作「含顶点 c ∈ C」，按勘误（组 B，第 48 页）改为「含顶点 v ∈ C」，本讲义正文已按修正版书写。',
    },
  },
  {
    kind: 'errata',
    items: [
      {
        page: 48,
        location: '思考题 4.11 正下方正文段落，自上数第 4 行',
        applicable: true,
        printed: '边 (b, v) ∈ E′ 当且仅当顶点 b ∈ B 表示的块含顶点 c ∈ C',
        corrected: '边 (b, v) ∈ E′ 当且仅当顶点 b ∈ B 表示的块含顶点 v ∈ C',
        affects: ['本节正文「块-割点图」段落', '图 4.3 的说明'],
        status: 'verified',
      },
    ],
  },
  {
    kind: 'figure',
    id: 'fig-4-3',
    caption: '图 4.3　图 4.2 的块-割点图（重绘）：b1–b4 表示块，v5、v2 是割点。',
    graph: G_4_3,
    marks: {
      vertices: {
        b1: ['highlight'],
        b2: ['highlight'],
        b3: ['highlight'],
        b4: ['highlight'],
        v5: ['cut'],
        v2: ['cut'],
      },
    },
    note: '$b_1$ 对应块 $\\{v_5,v_6\\}$，$b_2$ 对应块 $\\{v_5,v_2\\}$，$b_3$ 对应块 $\\{v_1,v_2,v_3,v_4\\}$，$b_4$ 对应只含孤立点 $v_7$ 的块。整幅图是一条路 $b_1-v_5-b_2-v_2-b_3$ 加上孤立顶点 $b_4$。',
    source: { tag: 'textbook', page: 48, bookRef: '图 4.3' },
  },
  {
    kind: 'p',
    text: '块-割点图会把原图的每个连通分支压成一棵树，合在一起是森林。试想若能沿一圈大厅换乘，关掉其中一扇门后还能从另一面绕行，整圈的块就可以合并。这违背极大性。割点节点至少连着两座大厅，因此度为 1 的叶节点只会代表块。',
    source: { tag: 'supplement' },
  },
  {
    kind: 'theorem',
    id: 'thm-4-3',
    label: '定理 4.3',
    problem: '怎么用「块」来刻画割点？',
    statement: '对于图 $G=\\langle V,E\\rangle$ 和顶点 $v\\in V$，$v$ 是 $G$ 的割点当且仅当 $G$ 的至少 2 个块含 $v$。',
    source: { tag: 'textbook', page: 48, bookRef: '定理 4.3' },
    idea: '删点后沿每个新分支挑一个邻点。分支不同，通回原点的两条边就不能属于同一个块。反过来，假想两个块绕开交点又连起来，会迫使它们的边同属一个圈。',
    proofSource: { tag: 'supplement' },
    proof: [
      {
        text: '设 $v$ 为割点。只看它原来所在的分支。删 $v$ 后，这个分支分成至少两部分。每部分都有 $v$ 在原图中的邻点，选分属不同部分的两个邻点 $a,b$。',
        basis: '原来通向 $v$ 的路在最后一步必经这样的邻点',
      },
      {
        text: '边 $va,vb$ 各自所属的块都含 $v$。若是同一个块，删 $v$ 后该块仍连通，就有 $a$ 到 $b$ 的路，矛盾。故至少两个不同的块含 $v$。',
        basis: '[[thm-4-1|每条边只属于一个块]]和块内部无割点',
      },
      {
        text: '反过来，设不同块 $A,B$ 都含 $v$。它们都不是单点块。分别在 $A,B$ 内挑 $v$ 的邻点 $a,b$。若删 $v$ 后仍有 $a$ 到 $b$ 的路，加上 $av,vb$ 就围成一个圈。',
        basis: '两个不同的块至多共享一点，故 $a,b$ 不同',
      },
      {
        text: '包含这个圈的块同时含 $va,vb$，两边的块号必然相同，这与 $A,B$ 不同矛盾。因此删 $v$ 后 $a,b$ 分离，原来的分支被拆开，$v$ 是割点。',
        basis: '圈连通且无割点，可扩张到一个块',
      },
    ],
    necessity: '「至少 2 个」不能换成「恰好 2 个」：图 4.2 中若再给 $v_2$ 添一个分支，$v_2$ 会属于 3 个块。反过来，只属于 1 个块的顶点一定不是割点，这是判定割点最省事的办法。',
    logicalForm: '充要',
    figure: {
      graph: G_4_2,
      marks: {
        vertices: { v5: ['cut'], v2: ['cut'] },
        edges: { 'v5-v2': ['bridge'], 'v5-v6': ['bridge'] },
      },
      caption: '图 4.2：割点 v5 属于 2 个块，割点 v2 属于 2 个块（均按边集计）。',
    },
  },
  {
    kind: 'p',
    text: '判断分支里取哪一条边时，用最短的例子 $a-v-b$ 检验。删 $v$ 后，两侧连一条内部边都没有。应当选原图中接回 $v$ 的边 $av,vb$。',
    source: { tag: 'supplement', page: 49, bookRef: '思考题 4.14' },
  },
  {
    kind: 'heading',
    level: 3,
    text: '4.1.2 算法',
    anchor: 'sec-4-1-algo',
  },
  {
    kind: 'p',
    text: '如何找出图中所有块？这个问题可以通过修改 2.2.2 节介绍的 DFSCV 算法解决，修改之后的伪代码如算法 4.1 所示，记作 DFSBlk 算法。该算法从非平凡连通图中任意一个指定顶点出发，按 DFS 的方式有序地遍历所有顶点，并找出所有块。',
    source: { tag: 'textbook', page: 49 },
  },
  {
    kind: 'algorithm',
    id: 'algo-4-1',
    label: '算法 4.1　DFSBlk',
    input: '非平凡连通简单图 $G$ 与出发点 $u$。若扩展到不连通图，对每个非平凡分支运行一次，孤立点单独成块。',
    output: '每个块的边集。教材按弹栈顺序逐条输出，同一块中先发现的边后输出。',
    preconditions: [
      '图是无向简单图；',
      '教材伪代码要求 $G$ 是非平凡连通图（阶至少为 2 且连通）；',
      '第 22–23 行是讲义补充：结束时栈中剩余的边必须输出为一个块，教材把它留作练习 4.2。',
    ],
    invariant:
      '栈 $S$ 自底向上保存的是「已发现、但尚未归入任何已输出块」的边；每条树边在发现时入栈一次，每条回边在 $u.d>v.d$ 时入栈一次。',
    pseudocode: DFSBLK_PSEUDOCODE,
    correctness:
      '设树边 $uv$ 下探后，从 $v$ 返回时触发第 12 行的割点判据。[[thm-4-4|定理 4.4]] 说明这一趟登记了整片子树的边。[[thm-4-5|定理 4.5]] 说明深层块已经先弹出，栈顶直到并包括 $uv$ 正好是本块。根的第一个孩子返回时不触发第 12 行，因此最外层结束后须额外输出这个孩子对应的块。',
    complexity:
      '时间复杂度 $O(n+m)$：DFS 本身是 $O(n+m)$，每条边入栈、出栈各一次，弹出时的工作量与被弹出的边数成正比，合计 $O(m)$。空间上需要 $O(n)$ 的 $d$、low、parent、children 数组和 $O(m)$ 的栈。',
    storage: '邻接表。DFS 要逐顶点扫描邻边，用邻接矩阵会退化成 $O(n^2)$；栈 $S$ 用数组实现。',
    python: DFSBLK_PYTHON,
    source: {
      tag: 'textbook',
      page: 49,
      bookRef: '算法 4.1',
      errata:
        '按印刷页 49–50 的组 A 勘误，最外层递归返回时，栈里保留出发点所在的一个块，即第一个孩子对应的块。第 23 行是讲义为此补上的输出操作。',
    },
    lab: 'lab-4-1-blocks',
  },
  { kind: 'lab', lab: LAB_4_1_BLOCKS },
  {
    kind: 'p',
    text: '从[[algo-2-2|DFSCV]] 到 DFSBlk 有两处改动。发现树边时直接压栈，后向边只在较深端压栈一次，见第 7、19–20 行。第 13–17 行碰到块的分界就逐条弹出边，连同最早压入的树边 $(u,v)$ 一起输出。原书伪代码止于第 21 行，返回最外层后栈里还存着出发点所在的一个块，需要额外输出。',
    source: {
      tag: 'textbook',
      page: 49,
      errata:
        '原书印作「注意，若算法的出发点不是割点，则算法运行结束时 S 不为空……」，按勘误（组 A，第 49 页倒数第 1 行）改为「注意，算法运行结束时 S 不为空……」，本讲义正文已按修正版书写。',
    },
  },
  {
    kind: 'callout',
    tone: 'warning',
    title: '为什么栈里总会剩下一个块？两种出发点都要处理',
    items: [
      '**第一个孩子返回时**，根的孩子数才是 1，第 12 行的根条件尚未满足。无论根以后还有没有别的孩子，这第一块都会暂时留在栈底。',
      '**第二个及随后的孩子返回时**，根的孩子数已至少为 2，每次都会弹到该孩子的入口树边，刚好弹完当前块，不影响第一块。比如从 $x$ 访问两条边 $xa,xb$，先访 $a$ 再访 $b$，返回时弹出 $xb$，最后收尾才输出 $xa$。',
      '**实验播放器**对每个孩子都用 $\\mathrm{low}[v]\\ge d[u]$ 来决定是否输出块。根的每个孩子都满足，所以第一块提前在第一个孩子返回时输出。教材和实验得到相同的含边块集合。判断根是不是割点，仍要看它是否至少有两个孩子。',
    ],
  },
  {
    kind: 'example',
    id: 'ex-4-1-example',
    label: '例　DFSBlk 在图 4.4 上的运行',
    text: '从 $v_1$ 出发，访问顺序先是 $1,2,3,4$。树边 $e_1,e_2,e_5$ 入栈。点 4 回连到 1 和 2，依次压入 $e_3,e_4$。从 4 返回 3 后，$\\mathrm{low}[3]=1$。从 3 返回 2 时，它小于 $d[2]=2$，所以这一段不弹。接着从 2 经 5 到 6，压入 $e_6,e_7$。从 6 返回 5 时弹 $e_7$，从 5 返回 2 时弹 $e_6$。根的首次递归返回后，栈中还留有第一块，最外层收尾时额外输出 $\\{e_4,e_3,e_5,e_2,e_1\\}$。前两个块共用 $v_5$，后两个块共用 $v_2$，割边为 $e_6$ 与 $e_7$。',
    source: {
      tag: 'textbook',
      page: 50,
      bookRef: '例（图 4.4）',
      errata:
        '原书此处印作「由于出发点 v₁ 不是割点，当 DFSBlk 算法运行结束时 S 不为空，因此额外输出」，按勘误（组 A，第 50 页图 4.4 上方倒数第 3 行）改为「当 DFSBlk 算法运行结束时 S 不为空，额外输出」。',
    },
    graph: withRoot(G_4_4, 'v1'),
    marks: {
      vertices: { v5: ['cut'], v2: ['cut'] },
      edges: { 'v5-v2': ['bridge'], 'v6-v5': ['bridge'] },
    },
  },
  {
    kind: 'errata',
    items: [
      {
        page: 49,
        location: '倒数第 1 行（算法 4.1 后说明段的末句起始处，跨到第 50 页首行）',
        applicable: true,
        printed: '注意，若算法的出发点不是割点，则算法运行结束时 S 不为空，而是存储了出发点所在块的边集',
        corrected: '注意，算法运行结束时 S 不为空，而是存储了出发点所在的一个块的边集',
        affects: ['本节正文说明段', '算法 4.1 后补充的第 23 行', '复习卡 card-4-1-3'],
        status: 'verified',
      },
      {
        page: 50,
        location: '图 4.4 上方倒数第 3 行（以「例如，」开头的段落）',
        applicable: true,
        printed: '由于出发点 v₁ 不是割点，当 DFSBlk 算法运行结束时 S 不为空，因此额外输出第 3 个块的边集 {e4, e3, e5, e2, e1}',
        corrected: '当 DFSBlk 算法运行结束时 S 不为空，额外输出第 3 个块的边集 {e4, e3, e5, e2, e1}',
        affects: ['本节例题 ex-4-1-example', '「为什么栈里总会剩下一个块」提示框'],
        status: 'verified',
      },
    ],
  },
  {
    kind: 'p',
    text: '为理解 DFSBlk 算法的正确性，教材同步分析了 DFSCV 与 DFSBlk 运行的这样一个时间段：开始时刻是发现边 $(u,v)$ 并从顶点 $u$ 递归调用访问顶点 $v$，结束时刻是完成对 $v$ 的递归调用且 DFSCV 判定 $u$ 为割点。对于非平凡连通图 $G$，其块-割点图 $H=\\langle B\\cup C,E\'\\rangle$ 是树。以割点 $u\\in C$ 为界，$H$ 可分解为至少两棵含公共顶点 $u$ 的树，其中恰有一棵树 $T=\\langle B_T\\cup C_T,E_T\\rangle$ 中的一个顶点 $b\\in B_T$ 表示的块含顶点 $v$ 和边 $(u,v)$。',
    source: { tag: 'textbook', page: 51 },
  },
  {
    kind: 'theorem',
    id: 'thm-4-4',
    label: '定理 4.4',
    problem: '在上述时间段里，DFS 到底发现了哪些边？',
    statement: '上述时间段内发现的边恰组成集合 $B_T$ 中的顶点表示的所有块。',
    source: { tag: 'textbook', page: 51, bookRef: '定理 4.4' },
    idea: '先把这棵子树翻译成原图删掉 $u$ 后的一片区域，再从 DFS 树看这片区域。两种看法覆盖同一组顶点，就能核对每一条进入边栈的边。',
    proofSource: { tag: 'supplement' },
    proof: [
      {
        text: '记 $G-u$ 中包含 $v$ 的分支为 $D$。子树 $T$ 内的块删 $u$ 后各自连通，又沿其余割点相接，所以这些块除 $u$ 外的顶点都在 $D$ 中。反过来，在 $D$ 中从 $v$ 出发沿路换块时不经过 $u$，不会换到 $T$ 以外。',
        basis: '块-割点图为树，割点 $u$ 是两侧衔接处',
      },
      {
        text: '从 $v$ 返回时触发判据。若 $u$ 为非根，则 $\\mathrm{low}[v]\\ge d[u]$，$v$ 的子树没有回到 $u$ 的严格祖先的边。若 $u$ 是根，根本没有这样的祖先。又因无向 DFS 不存在跨子树的横向边，去掉 $u$ 后，$v$ 子树恰组成 $D$。',
        basis: '[[thm-2-5|DFS 割点判据]]与无向图的 DFS 边分类',
      },
      {
        text: '本次递归先发现树边 $uv$，返回前扫完 $D$ 中所有顶点的邻边。故 $D$ 内部的边以及从 $D$ 接回 $u$ 的边全部被发现。它们不可能更早登记，否则 $D$ 早已被访问。又没有通向别处的边，这正是 $T$ 内各块边集的并。',
        basis: '[[thm-2-2|DFS 访问性质]]，树边和后向边分别只登记一次',
      },
    ],
    necessity: '要在这个孩子返回时触发判据。即使 $u$ 在全图中是割点，若某个孩子还能绕回更高的祖先，该子树也未必独自构成 $G-u$ 的一个分支。',
  },
  {
    kind: 'p',
    text: '因此，在上述时间段内，DFSBlk 算法恰将这些块中的边增加到栈 $S$ 中，其中最先增加的边是 $(u,v)$。同时，在 DFS 树中，顶点 $v$ 的后代顶点恰由这些块的顶点集（除顶点 $u,v$ 外）组成。',
    source: { tag: 'textbook', page: 51 },
  },
  {
    kind: 'theorem',
    id: 'thm-4-5',
    label: '定理 4.5',
    problem: '时间段结束的那一刻，栈里是什么？',
    statement: '在上述时间段的结束时刻，边 $(u,v)$ 在栈 $S$ 中，且从栈顶到 $(u,v)$ 恰存储了顶点 $b$ 表示的块的边集。',
    source: { tag: 'textbook', page: 51, bookRef: '定理 4.5' },
    idea: '定理 4.4 统计整趟递归曾经登记过的边。本定理只看返回后、本次弹栈前仍在栈中的边。区别就像本月所有入库的货物与今天盘点的库存。',
    proofSource: { tag: 'supplement' },
    proof: [
      {
        text: '对本段递归发现的边数归纳。根据定理 4.4，入栈的恰是 $T$ 中各块的边，$uv$ 最先入栈。若只发现这一条边，它自成一块，结论成立。',
        basis: '定理 4.4；时间段的定义',
      },
      {
        text: '把 $b$ 看作这一侧的根块。每个更深的块都要经过上层割点 $x$ 才能首次进入，记入口树边为 $xy$。因为 $x$ 位于 $v$ 的子树中，它是非根。删 $x$ 会隔开来路和下层区域，故 $\\mathrm{low}[y]\\ge d[x]$。从 $y$ 返回时会弹栈。',
        basis: '算法 4.1 第 12 行，下层区域没有绕过 $x$ 返回上层的边',
      },
      {
        text: '每个内部弹栈时段都比当前时段短，至少少了边 $uv$。按归纳假设，它恰好弹出对应的一个下层块。所有下层块都在本次返回前依次输出，不会提前拿走 $b$ 的边，否则某个内部割点会割断 $b$。',
        basis: '归纳假设和块的边集互不相交',
      },
      {
        text: '所以时间段结束时刻，栈中从栈顶到 $(u,v)$ 恰好是块 $b$ 的边集，且 $(u,v)$ 仍在栈中。',
        basis: '第 1–3 步',
      },
    ],
    necessity: '若少了「从栈顶到 $(u,v)$」这个范围，结论会变弱：栈底还压着更早入栈、属于别的块的边（例如出发点所在块的边），它们不能被算进块 $b$。',
  },
  {
    kind: 'p',
    text: '因此，在上述时间段的结束时刻，DFSBlk 算法出栈并且输出的正是顶点 $b$ 表示的块的边集。对于阶为 $n$、边数为 $m$ 的图，DFSBlk 算法的时间复杂度为 $O(n+m)$，和 DFSCV 算法相同。',
    source: { tag: 'textbook', page: 52 },
  },
  { kind: 'lab', lab: LAB_4_1_MODIFY },
  {
    kind: 'p',
    text: '练习 4.1 里，航空公司的航线必须连通且无割点。若某个块里还有多家公司的航线，它们可以合起来经营整个块。因此无法再合并时，每家公司恰好经营一个块。整个航线网连通，块-割点图是一棵树。沿树从一个块走到另一个块，每新增一块只与已有部分共用一座城市，故 $n=\\sum n_i-k+1$。练习 4.2 把 DFSBlk 推广到所有图，每个非平凡分支都要独立收尾，孤点另算一块。练习 4.3 再给每个块与它包含的每个割点之间连一条边，就得到块-割点图。',
    source: { tag: 'supplement' },
  },
  {
    kind: 'callout',
    tone: 'tip',
    title: '看懂教材标记和两次 low 更新',
    items: [
      '教材前言第 II 页说明，◇ 表示附录 A 有简略提示，◆ 表示附录 B 有完整证明。本节 4.10、4.16 两者都有，4.9、4.14、4.15 有证明。',
      '第 11 行从孩子返回，带回整棵子树能达到的最低发现时刻，所以读孩子的 low。第 21 行直接看见已经访问的邻点，只用该点的发现时刻 d 更新。可回到[[lab-2-2-trace|割点实验]]，对照一次回边和一次递归返回。',
    ],
  },
  { kind: 'lab', lab: LAB_4_1_SELFTEST },
  { kind: 'heading', level: 3, text: '本节练习' },
  { kind: 'exercise', exercise: EX_4_1_A },
  { kind: 'exercise', exercise: EX_4_1_B },
  { kind: 'exercise', exercise: EX_4_1_C },
  { kind: 'heading', level: 3, text: '复习卡' },
  { kind: 'cards', cards: CARDS_4_1 },
];

const sec41: Section = {
  id: 'sec-4-1',
  chapter: 4,
  number: '4.1',
  title: '块',
  page: 46,
  opening:
    '图 4.2 里有一个孤点 $v_7$，原图一开始就有两个连通分支。删掉 $v_5$ 和删掉 $v_1$，哪一种会让分支数再增加？试过之后，把两条割边、一个四点块和一个孤点块分别圈出来，看看哪些站被圈了两次。',
  subsections: [
    { number: '4.1.1', title: '理论', page: 47 },
    { number: '4.1.2', title: '算法', page: 49 },
  ],
  blocks: BLOCKS_4_1,
  labs: ['lab-4-1-guess', 'lab-4-1-blocks', 'lab-4-1-modify', 'lab-4-1-selftest'],
  exercises: ['ex-4-1-a', 'ex-4-1-b', 'ex-4-1-c'],
  cards: ['card-4-1-1', 'card-4-1-2', 'card-4-1-3'],
  requires: ['sec-2-2'],
  usedBy: ['sec-4-2'],
  terms: [
    { zh: '块', en: 'block', aliases: ['极大无割点连通子图'] },
    { zh: '块-割点图', en: 'block-cut graph' },
    { zh: '割点', en: 'cut vertex', aliases: ['关节点'] },
    { zh: '割边', en: 'bridge', aliases: ['桥'] },
    { zh: 'DFSBlk 算法', en: 'DFSBlk' },
    { zh: '边栈', en: 'edge stack' },
  ],
};

/* ------------------------------------------------------------------ */
/* 4.2 割集和连通度                                                    */
/* ------------------------------------------------------------------ */

const LAB_4_2_MINVCUT: LabSpec = {
  id: 'lab-4-2-minvcut',
  kind: 'algo-player',
  title: '用最少的顶点切断两点',
  question:
    '在图 4.6 上，要把 v1 和 v5 彻底断开，最少要关掉几座「城市」？先自己猜，再让算法跑给你看。切换到「v1 与 v8」再试一次；最后切到「v1 与 v2」——它们本来就相邻，你会发现这种情况根本没法用删点分开。',
  graph: G_4_6,
  allowed: ALLOWED,
  start: 'v1',
  params: {
    algorithm: 'min-vertex-cut',
    variants: [
      { label: '分离 v1 与 v5', graph: G_4_6, start: 'v1', target: 'v5' },
      { label: '分离 v1 与 v8', graph: G_4_6, start: 'v1', target: 'v8' },
      { label: '分离 v1 与 v2（相邻）', graph: G_4_6, start: 'v1', target: 'v2' },
    ],
  },
  algorithmId: 'algo-4-2',
  source: { tag: 'original' },
};

const LAB_4_2_MINECUT: LabSpec = {
  id: 'lab-4-2-minecut',
  kind: 'algo-player',
  title: '用最少的边切断两点',
  question:
    '图 4.6 中，要让 v1 与 v5 断开，最少要封闭几条航线？再试相邻的 v1 与 v2。只封掉直达边后，从 v1 去 v6 还能绕回 v2 吗？找出绕路，再看算法选了哪两条边。',
  graph: G_4_6,
  allowed: ALLOWED,
  start: 'v1',
  params: {
    algorithm: 'min-edge-cut',
    variants: [
      { label: '分离 v1 与 v5', graph: G_4_6, start: 'v1', target: 'v5' },
      { label: '分离 v1 与 v2（相邻）', graph: G_4_6, start: 'v1', target: 'v2' },
    ],
  },
  algorithmId: 'algo-4-2',
  source: { tag: 'supplement', page: 53, bookRef: '图 4.6' },
};

const LAB_4_2_KAPPA: LabSpec = {
  id: 'lab-4-2-kappa',
  kind: 'algo-player',
  title: '整张图的 κ 与 κ′',
  question: '先比较图 4.5 和图 4.6 的点连通度与边连通度，再试章首的三张铁路网。为什么同样是四座城市，能承受的故障数量却依次增加？',
  graph: G_4_5,
  allowed: ALLOWED,
  params: {
    algorithm: 'vertex-connectivity',
    variants: [
      { label: '图 4.5 的点连通度 κ', graph: G_4_5, algorithm: 'vertex-connectivity' },
      { label: '图 4.5 的边连通度 κ′', graph: G_4_5, algorithm: 'edge-connectivity' },
      { label: '图 4.6 的点连通度 κ', graph: G_4_6, algorithm: 'vertex-connectivity' },
      { label: '图 4.6 的边连通度 κ′', graph: G_4_6, algorithm: 'edge-connectivity' },
      { label: '图 4.1(a) 线形铁路网 κ′', graph: G_4_1A, algorithm: 'edge-connectivity' },
      { label: '图 4.1(b) 环形铁路网 κ′', graph: G_4_1B, algorithm: 'edge-connectivity' },
      { label: '图 4.1(c) 四城直达网 κ′', graph: G_4_1C, algorithm: 'edge-connectivity' },
    ],
  },
  algorithmId: 'algo-4-2',
  source: { tag: 'supplement', page: 46, bookRef: '图 4.1、4.5、4.6' },
};

const LAB_4_2_COMPARE: LabSpec = {
  id: 'lab-4-2-compare',
  kind: 'compare-runs',
  title: 'κ 与 κ′ 并排对照',
  question: '在图 4.5 上并排计算 κ 与 κ′。试着解释为什么封一条线路总能绕行，关闭一个换乘站却能让两片区域彻底分离。',
  graph: G_4_5,
  allowed: ALLOWED,
  params: { algorithms: ['vertex-connectivity', 'edge-connectivity'] },
  source: { tag: 'supplement', page: 53, bookRef: '图 4.5' },
};

const LAB_4_2_GUESS: LabSpec = {
  id: 'lab-4-2-guess',
  kind: 'cut-set',
  title: '自己切一次',
  question: '在图 4.5 上，用尽可能少的顶点把图切成不连通。先自己选，再让系统判定你选的是不是最小点割集。',
  graph: G_4_5,
  allowed: ALLOWED,
  params: {
    guided: [
      { kind: 'vertex', key: 'v3', note: '试着只删它一个' },
      { kind: 'vertex', key: 'v4', note: '删它一个够吗？' },
      { kind: 'vertex', key: 'v5', note: '和 v4 一起删呢？' },
    ],
  },
  source: { tag: 'supplement', page: 53, bookRef: '图 4.5' },
};

const EX_4_2_A: Exercise = {
  id: 'ex-4-2-a',
  kind: 'understand',
  level: 1,
  multi: true,
  prompt: '关于割集和连通度，下列说法哪些是正确的？（多选）',
  options: [
    {
      text: '「极小点割集」和「最小点割集」是同一个意思',
      correct: false,
      explain:
        '不对。极小是「不能再删」（任何真子集都不是点割集），最小是「规模最小」。图 4.5 中 {v4,v5} 极小但不是最小，{v3} 才是最小。',
    },
    {
      text: '完全图没有点割集，所以「每个图都有最小点割集」是错的',
      correct: true,
      explain:
        '正确。完全图删到还剩点时，余图仍连通。即使删空也只会减少分支数。因此完全图没有点割集。',
    },
    {
      text: '对任意图 G 都有 κ(G) ≤ κ′(G) ≤ δ(G)',
      correct: true,
      explain: '正确，这就是定理 4.6（公式 (4.1)）。',
    },
    {
      text: '2 边连通图一定是块',
      correct: false,
      explain:
        '不对（思考题 4.37）。两个三角形共用一个顶点的「8 字形」图没有割边，是 2 边连通图，但公共顶点是割点，不是块。',
    },
    {
      text: '若 G 是 k 连通图，则 G 中任意两个顶点间至少存在 k 条两两无公共内顶点的路',
      correct: true,
      explain: '正确，这是推论 4.1。',
    },
    {
      text: '不连通图的点连通度和边连通度都是 0',
      correct: true,
      explain: '正确（思考题 4.24、4.35）：一个顶点、一条边都不用删，图已经不连通了。',
    },
  ],
  hints: [
    '“极小”检查有没有更小的割集包含在它里面。“最小”比较所有方案的规模。',
    '完全图删点后最多剩一个分支，分支数无法增加。',
    '定理 4.6 给出 κ ≤ κ′ ≤ δ。点版本的推论要求任意两点间都有至少 k 条两两无公共内顶点的路。',
  ],
  solution:
    '正确的是 2、3、5、6。「极小」与「最小」不同（图 4.5 的 {v4,v5} 与 {v3} 就是反例）；完全图没有点割集；定理 4.6 给出 κ ≤ κ′ ≤ δ；推论 4.1 给出 k 连通与「k 条两两无公共内顶点的路」的等价；不连通图的两个连通度都是 0。「8 字形」图说明 2 边连通不一定是块。',
  source: { tag: 'original' },
};

const EX_4_2_B: Exercise = {
  id: 'ex-4-2-b',
  kind: 'derive',
  level: 2,
  prompt: '下图（原创）是一个 3 正则图。它的边连通度 κ′ 是多少？请输入一个整数。',
  answer: '2',
  validator: 'number',
  validatorParams: { expect: 2 },
  graph: G_3REG,
  hints: [
    '观察两侧各自的四点图。左侧两个三角形共用边 34，右侧两个三角形共用边 78。',
    '连接左右两侧的是哪两条边？同时删掉它们能说明 κ′ 的上界。',
    '要排除单条割边，试着给每条边找一个经过它的圈。跨越左右两侧的边也要检查。',
  ],
  solution:
    '答案是 2。删掉边 $15,26$ 后左右两侧分离，所以 $\\kappa^{\\prime}\\le2$。每一侧内部的边都在三角形上，两条跨边又同时落在圈 $1-5-7-6-2-3-1$ 上。由[[thm-3-1|定理 3.1]]，没有任何一条边是割边，故 $\\kappa^{\\prime}=2$。图中每点度都是 3，说明 $\\kappa^{\\prime}<\\delta$ 完全可能。',
  source: { tag: 'original' },
};

const EX_4_2_C: Exercise = {
  id: 'ex-4-2-c',
  kind: 'transfer',
  level: 2,
  prompt:
    '（改编自教材练习 4.6）至少三座城市组成连通但不完全的航线网。要使剩余城市间有人无法互达，至少得关闭 $p$ 座城市。现在新增一座城市，恰好与原来的 $p$ 座不同城市开通直飞线路。新网络的城市容错系数如何变化？',
  options: [
    {
      text: '保持为 p',
      correct: true,
      explain:
        '正确。关闭少于 p 座城市时旧网络仍连通，新城若保留也至少有一个邻站。若把它的 p 个邻站全关，新城就与其余旧城市隔开。',
    },
    {
      text: '提高到 p + 1',
      explain:
        '不对。新城市只连了 p 座城市，把这 p 座关掉，新城市立刻成为孤立点，所以容错系数不可能超过 p。',
    },
    {
      text: '降为 p − 1',
      explain:
        '关闭少于 p 座城市时，剩余旧城市仍然相通。新城若未关闭，也至少还有一个直飞邻居。',
    },
    {
      text: '与 p 无关，取决于新城市的度数',
      explain: '不对。新城市的度数恰好是 p，这正好把容错系数钉在 p 上。',
    },
  ],
  hints: [
    '「城市容错系数为 p」就是点连通度 κ = p。',
    '若关掉少于 p 座城市，分新城市也关闭、新城市还在两种情形讨论。',
    '要证明「不高于 p」：把那 p 座与新城市直飞的城市全部关掉。',
  ],
  solution:
    '保持为 $p$。关闭少于 $p$ 座城市，原有网络仍连通。若新城也关闭了，剩下的就是这个旧网络的连通部分。若新城保留，$p$ 个邻站中至少还有一个，能把它接回旧网络。反过来，设原有 $n$ 城，原图不完全且有点割集，故 $p\\le n-2$。关闭新城的全部 $p$ 个邻站，新城就被孤立，旧网络中仍有其他城市留下。因此新旧系数相同。',
  source: { tag: 'supplement' },
};

const CARDS_4_2: Card[] = [
  {
    id: 'card-4-2-1',
    front: '「极小割集」和「最小割集」差在哪里？',
    back:
      '极小 = 任何真子集都不是割集（不能再删）；最小 = 规模最小。图 4.5 中 $\\{v_4,v_5\\}$ 极小但不是最小，$\\{v_3\\}$ 才是最小。',
    oneLine: '极小看「能不能再删」，最小看「规模是不是最小」。',
    tags: ['点割集', '易错'],
  },
  {
    id: 'card-4-2-2',
    front: '点连通度、边连通度、最小度三者的关系是什么？',
    back:
      '对任意图 $G$：$\\kappa(G)\\leqslant\\kappa\'(G)\\leqslant\\delta(G)$（定理 4.6，公式 (4.1)）。两个不等号都可能严格成立：图 4.5 是 1 < 2 = 2；3 正则图可以出现 2 = 2 < 3。',
    oneLine: 'κ ≤ κ′ ≤ δ。',
    tags: ['连通度', '定理 4.6'],
  },
  {
    id: 'card-4-2-3',
    front: '门格尔定理（定理 4.7）与推论 4.1 分别说了什么？',
    back:
      '定理 4.7：对两个不相邻的顶点 $u,v$，使它们不连通至少要删的顶点数 = 两两无公共内顶点的 $u$-$v$ 路的最大条数。推论 4.1：非平凡图是 $k$ 连通图 ⇔ 任意两点间至少 $k$ 条两两无公共内顶点的路。定理 4.8 是边版本，且不要求 $u,v$ 不相邻。',
    oneLine: '两端不相邻且都保留时，最少关站数等于最多的内部不交路线数。',
    tags: ['门格尔定理', '连通度'],
  },
];

const CHEATSHEET: CheatRow[] = [
  {
    item: '块',
    condition: '极大的无割点连通子图。阶至少为 3 的图自身为块，当且仅当它 2 连通。',
    algorithm: 'DFSBlk（算法 4.1）',
    complexity: 'O(n+m)',
    pitfall: '孤立点、单条割边各自成块。K₁ 和 K₂ 是块，点连通度却小于 2。',
  },
  {
    item: '割点',
    condition: '删点后分支数增加 ⇔ 该点至少属于两个块（定理 4.3）',
    algorithm: 'DFS 的 low 值判定',
    complexity: 'O(n+m)',
    pitfall: 'DFS 的根要「至少 2 个孩子」才是割点，单孩子的根不是。',
  },
  {
    item: 'DFSBlk 的结束输出',
    condition: '教材第 12 行的规则下，非平凡连通图的根首次返回后保留第一个孩子对应的块。',
    algorithm: '主过程末尾补一行输出',
    complexity: 'O(n+m)',
    pitfall: '根的第二个及后续孩子各在返回时弹一块。首个孩子对应的块要在最外层收尾时输出。',
  },
  {
    item: '点割集 / 边割集',
    condition: '删掉后连通分支数变多；极小 = 真子集都不是割集，最小 = 规模最小',
    algorithm: '小图可枚举，最小割可用最大流',
    complexity: '指定两端的分离问题用单位闸门或单位边容量，耗时 O(n(n+m))',
    pitfall: '把「极小」当成「最小」；完全图没有点割集。',
  },
  {
    item: '点连通度 κ / 边连通度 κ′',
    condition: '使图不连通或成为平凡图至少要删的顶点数 / 边数',
    algorithm: '拆点 + 最大流',
    complexity: 'κ：O(n^3(n+m))，κ′：O(n^2(n+m))',
    pitfall: '不连通图 κ = κ′ = 0；完全图 κ = κ′ = n − 1，不能对相邻点求最小点割。',
  },
  {
    item: '定理 4.6',
    condition: 'κ(G) ≤ κ′(G) ≤ δ(G)',
    pitfall: '两个不等号都可能严格；不要以为「加边一定提高连通度」。',
  },
  {
    item: '门格尔定理',
    condition: 'u、v 不相邻，保留两端时最少删点数 = 两两无公共内顶点的 u–v 路的最大条数',
    algorithm: '最大流最小割',
    complexity: 'O(n(n+m))',
    pitfall: '定理 4.7 要求 u、v 不相邻；定理 4.8（边版本）不要求。',
  },
];

const BLOCKS_4_2: Block[] = [
  {
    kind: 'callout',
    tone: 'tip',
    title: '考点速览',
    items: [
      '[[def-vertex-cut|点割集]]：删掉后连通分支数变多的顶点子集；极小 = 没有真子集还是点割集，最小 = 顶点数最少。割点是特殊的点割集。',
      '[[def-vertex-connectivity|点连通度]] $\\kappa(G)$：使 $G$ 不连通**或成为平凡图**至少要删的顶点数；$\\kappa(G)\\geqslant k$ 时称 $k$ 连通图。',
      '[[def-edge-cut|边割集]] 与 [[def-edge-connectivity|边连通度]] $\\kappa\'(G)$：平行定义，注意平凡图的 $\\kappa\'=0$（删边不会删掉端点，所以阶 $\\geqslant 2$ 的图不会因删边变成平凡图）。',
      '[[thm-4-6|定理 4.6]]：$\\kappa(G)\\leqslant\\kappa\'(G)\\leqslant\\delta(G)$。右端取最小度顶点孤立它即可；左端要把「删边」翻译成「删点」。',
      '[[thm-4-7|定理 4.7（门格尔）]]：$u$、$v$ **不相邻**时，分离它们至少要删的顶点数 = 两两无公共内顶点的 $u$-$v$ 路的最大条数。',
      '[[thm-4-8|定理 4.8（边版本）]]：不需要「不相邻」前提，分离至少要删的边数 = 两两无公共边的 $u$-$v$ 路的最大条数。',
      '[[cor-4-1|推论 4.1]] 和 [[cor-4-2|推论 4.2]] 都针对非平凡图。任意两点间有至少 $k$ 条内部不交的路，等价于 $k$ 连通。换成至少 $k$ 条不共边的路，等价于 $k$ 边连通。',
      '[[thm-4-9|定理 4.9]]：$k$ 连通图中任意 $k$ 个顶点同在一个圈上；$k\\geqslant 2$ 不能省（$K_2$ 是 1 连通图却不含圈）。',
      '[[algo-4-2|算法]]：教材只把最小点割／最小边割归约成最大流（具体算法留到第 7 章），本讲义补了可直接运行的「拆点 + 最大流」实现。',
      '易错：把「块」与「2 连通图」等同——$K_2$ 是块却只 1 连通；把「没有割边」当成「是块」——两个三角形共用一个顶点的 8 字形图没有割边，却有割点。',
    ],
  },
  {
    kind: 'p',
    text: '在图 4.5 中，两条环线只共用一个换乘站 $v_3$。关掉它，两个块就分离。图 4.6 本身是一个块，任意关掉一站还有绕路。要量化它们的差别，先把研究对象从“有没有割点”改成“最少关几座站能断开”。',
    source: { tag: 'supplement' },
  },
  {
    kind: 'callout',
    tone: 'tip',
    title: '本节路线',
    items: [
      '**4.2.1 理论**：点割集 → 点连通度 $\\kappa$ → 边割集 → 边连通度 $\\kappa\'$ → 定理 4.6（$\\kappa\\le\\kappa\'\\le\\delta$）→ 门格尔定理（定理 4.7、4.8）及其推论 → 定理 4.9。',
      '**4.2.2 算法**：教材只给出一段文字（归约为最大流，具体算法留到第 7 章）；本讲义补上一个可以直接运行的「拆点 + 最大流」实现，并配 5 个互动实验。',
      '留意[[thm-4-6|定理 4.6]]中“保留两侧见证点”这一步。附录 B 第 179 页的勘误补齐了它所用的严格上界。',
    ],
  },
  { kind: 'lab', lab: LAB_4_2_MINVCUT },
  {
    kind: 'heading',
    level: 3,
    text: '4.2.1 理论',
    anchor: 'sec-4-2-theory',
  },
  {
    kind: 'p',
    text: '教材的引入：相比于图 4.1（a）所示的有割点的图，图 4.1（b）和图 4.1（c）所示的两个块的连通强度较高，但这两个块的连通强度并不相同，使后者不连通需要删除更多的边。使一个连通图不再连通需要删除的顶点（或边）的数量称作这个图的点连通度（或边连通度）。这个数量和顶点间无公共内顶点（或无公共边）的路的数量有关。',
    source: { tag: 'textbook', page: 52 },
  },
  {
    kind: 'definition',
    id: 'def-vertex-cut',
    label: '定义　点割集 / 极小点割集 / 最小点割集',
    text: '对于图 $G=\\langle V,E\\rangle$ 和顶点子集 $S\\subseteq V$，若图 $G-S$ 的连通分支数量大于 $G$ 的连通分支数量，则 $S$ 称作 $G$ 的**点割集**（vertex cut），又称**分离集**（separating set）。因此，割点对应一种特殊的点割集。若 $G$ 的任何点割集都不是点割集 $S$ 的真子集，则 $S$ 称作 $G$ 的**极小点割集**（minimal vertex cut）。顶点数量最少的点割集称作 $G$ 的**最小点割集**（minimum vertex cut）。',
    counterexample:
      '图 4.5 中，删 $v_4,v_5$ 可孤立 $v_6$，只删其中任一点却不行，所以 $\\{v_4,v_5\\}$ 极小。全图还有更省的方案 $\\{v_3\\}$，它才是最小点割集。完全图删掉任意点集后分支数至多为 1，根本没有点割集。',
    source: { tag: 'textbook', page: 52 },
  },
  {
    kind: 'figure',
    id: 'fig-4-5',
    caption: '图 4.5　点连通度为 1、边连通度为 2 的图（重绘）',
    graph: G_4_5,
    marks: { vertices: { v3: ['cut'] } },
    note: '教材用这张图说明三件事：$\\{v_1,v_4,v_5\\}$ 是点割集但不是极小的；$\\{v_4,v_5\\}$ 是极小点割集但不是最小的；$\\{v_3\\}$ 是最小点割集。本站实测：$\\kappa=1$（割 $\\{v_3\\}$）、$\\kappa\'=2$（割 $\\{v_1\\text{–}v_2,v_1\\text{–}v_3\\}$）、$\\delta=2$。',
    source: { tag: 'textbook', page: 53, bookRef: '图 4.5' },
  },
  {
    kind: 'p',
    text: '例如，在图 4.5 中，顶点子集 $\\{v_1,v_4,v_5\\}$ 是点割集，它不是极小点割集，更不是最小点割集；顶点子集 $\\{v_4,v_5\\}$ 是极小点割集，它不是最小点割集；顶点子集 $\\{v_3\\}$ 是最小点割集。在图 4.6 中，顶点子集 $\\{v_2,v_7\\}$ 是最小点割集。',
    source: { tag: 'textbook', page: 52 },
  },
  {
    kind: 'definition',
    id: 'def-vertex-connectivity',
    label: '定义　点连通度（vertex connectivity）',
    text: '为使图 $G$ 不连通或成为平凡图，至少需要从 $G$ 中删除的顶点数量称作 $G$ 的**点连通度**（vertex connectivity），简称**连通度**（connectivity），记作 $\\kappa(G)$。若正整数 $k\\leqslant\\kappa(G)$，则称 $G$ 是 $k$ **点连通图**，简称 $k$ **连通图**。例如，图 4.5 的连通度是 1，它是 1 连通图；图 4.6 的连通度是 2，它是 2 连通图，也是 1 连通图。',
    counterexample:
      '完全图 $K_n$ 留下至少两点就仍然连通，删到只剩一个点时才成为平凡图，所以 $\\kappa(K_n)=n-1$。不连通图和 $K_1$ 都不必删点，连通度均为 0。$K_1$ 是连通图，却不满足 1 连通。',
    source: { tag: 'textbook', page: 53 },
  },
  {
    kind: 'definition',
    id: 'def-edge-cut',
    label: '定义　边割集 / 极小边割集 / 最小边割集',
    text: '对于图 $G=\\langle V,E\\rangle$ 和边子集 $S\'\\subseteq E$，若图 $G-S\'$ 的连通分支数量大于 $G$ 的连通分支数量，则 $S\'$ 称作 $G$ 的**边割集**（edge cut）。因此，割边对应一种特殊的边割集。若 $G$ 的任何边割集都不是边割集 $S\'$ 的真子集，则 $S\'$ 称作 $G$ 的**极小边割集**（minimal edge cut）。边的数量最少的边割集称作 $G$ 的**最小边割集**（minimum edge cut）。',
    counterexample:
      '把「极小」当成「最小」是本节最常见的错误：在图 4.6 中，$\\{e_3,e_7,e_{10}\\}$ 把 $v_5$ 孤立出来，是极小边割集，但它有 3 条边，而 $\\{e_1,e_8\\}$ 只有 2 条边，所以它不是最小边割集。',
    source: { tag: 'textbook', page: 53 },
  },
  {
    kind: 'figure',
    id: 'fig-4-6',
    caption: '图 4.6　点连通度为 2、边连通度为 2 的图（重绘）',
    graph: G_4_6,
    marks: { vertices: { v2: ['selected'], v7: ['selected'] } },
    note: '选中的 $v_2,v_7$ 合起来构成一个最小点割集，单独任何一个点都能绕行。封闭 $e_1=v_1v_2$ 和 $e_8=v_6v_7$ 就能隔离左侧两站。封闭 $v_5$ 的三条线 $e_3,e_7,e_{10}$ 也能隔离它，三条缺一不可，却比前一种方案多花一次。',
    source: { tag: 'textbook', page: 53, bookRef: '图 4.6' },
  },
  {
    kind: 'p',
    text: '例如，在图 4.6 中，边子集 $\\{e_1,e_4,e_8\\}$ 是边割集，它不是极小边割集，更不是最小边割集；边子集 $\\{e_3,e_7,e_{10}\\}$ 是极小边割集，它不是最小边割集；边子集 $\\{e_1,e_8\\}$ 是最小边割集。',
    source: { tag: 'textbook', page: 53 },
  },
  {
    kind: 'definition',
    id: 'def-edge-connectivity',
    label: '定义　边连通度（edge connectivity）',
    text: '为使图 $G$ 不连通或成为平凡图，至少需要从 $G$ 中删除的边的数量称作 $G$ 的**边连通度**（edge connectivity），记作 $\\kappa\'(G)$。注意，从图中删除边并不删除边的端点，因此阶至少为 2 的图不会因为删除边而成为平凡图；定义中保留「或成为平凡图」，一方面使该定义和点连通度的定义保持一致，另一方面使该定义适用于平凡图，即平凡图的边连通度为 0。若正整数 $k\\leqslant\\kappa\'(G)$，则称 $G$ 是 $k$ **边连通图**。例如，图 4.5 和图 4.6 的边连通度都是 2，它们都是 2 边连通图，也都是 1 边连通图。',
    counterexample:
      '在 $K_n$ 中，任何大小为 $a$ 的分支都必须与另一侧断开 $a(n-a)\\ge n-1$ 条边，孤立一个点就可以取到等号。故 $\\kappa^{\\prime}(K_n)=n-1$。不连通图与平凡图都无需删边，边连通度为 0。',
    source: { tag: 'textbook', page: 54 },
  },
  {
    kind: 'p',
    text: '把“关站”和“封路”并排试一次。图 4.5 的两圈都能绕开任一条封闭的路，可是关掉换乘站 $v_3$ 就没人能换线。图 4.6 则连换乘站也有替代选择。回到[[fig-3-petersen|彼得森图]]再试一次，封闭同一站的三个邻站，或封闭从它出发的三条线，都能把它孤立。思考题 4.17 和 4.28 解释为什么两次故障还不够。',
    source: { tag: 'supplement' },
  },
  {
    kind: 'theorem',
    id: 'thm-4-6',
    label: '定理 4.6',
    problem: '点连通度、边连通度和最小度三者之间有什么必然的大小关系？',
    statement:
      '对于任意一个图 $G$：$\\kappa(G)\\leqslant\\kappa\'(G)\\leqslant\\delta(G)$（即公式 (4.1)）。',
    source: { tag: 'textbook', page: 54, bookRef: '定理 4.6' },
    idea: '封掉出口最少的站的全部线路，就有边连通度的上界。反过来，把一组最少的封路方案改成关站方案。先在两岸各留下一站，才能保证改完之后仍有两座站互不连通。',
    proofSource: { tag: 'supplement' },
    proof: [
      {
        text: '不连通图与 $K_1$ 的两种连通度都是 0。对 $K_n$，删到单点需 $n-1$ 次。若删边后某个分支有 $a$ 个点，至少删了 $a(n-a)\\ge n-1$ 条边，孤立一个点又能取到等号。所以完全图的三个量同为 $n-1$。',
        basis: '连通度定义与思考题 4.23、4.34',
      },
      {
        text: '以下设 $G$ 连通且不完全，记 $n=|V(G)|$。取最小度顶点并删掉它的全部关联边，该点就被孤立。又因图中有不相邻的点，得到 $\\kappa^{\\prime}(G)\\le\\delta(G)<n-1$。',
        basis: '最小度给出上界，附录 B 第 179 页公式 (B.11) 下方已按勘误补全不等式',
      },
      {
        text: '取最小边割集 $F$。在 $G-F$ 中恢复任何一条被删边都要重获连通，一条边最多合并两个分支，所以恰有两个分支 $A,B$。被删的边必须全部跨越两侧，且两侧之间的原有边已全部删除。',
        basis: '最小边割集没有更小的边割子集',
      },
      {
        text: '若原图每一对跨侧顶点都相邻，令 $a=|A|$，则 $|F|=a(n-a)\\ge n-1$，因为 $(a-1)(n-a-1)\\ge0$。这与第 2 步矛盾。因此可在两侧各保留一个点 $u\\in A,v\\in B$，使它们在原图中不相邻。',
        basis: '第 2 步的严格上界',
      },
      {
        text: '对每条跨边，若其在 $A$ 侧的端点不是 $u$ 就选这个端点，否则选对面端点。后一种情况不可能选到 $v$，因为 $u,v$ 不相邻。将选出的点去重得到 $S$，有 $|S|\\le |F|$。',
        basis: '每条跨边用至多一个新顶点封闭',
      },
      {
        text: '删 $S$ 后两侧之间没有边，$u,v$ 却都保留下来，图必然断开。于是 $\\kappa(G)\\le |S|\\le |F|=\\kappa^{\\prime}(G)$。合并第 2 步，得到 $\\kappa(G)\\le\\kappa^{\\prime}(G)\\le\\delta(G)$。',
        basis: '第 1–5 步',
      },
    ],
    necessity:
      '两个不等号都可能严格成立：图 4.5 是 $\\kappa=1<\\kappa\'=2=\\delta$；本节练习 ex-4-2-b 的 3 正则图是 $\\kappa=\\kappa\'=2<\\delta=3$。反之，$K_n$ 上两个不等号都取等（$\\kappa=\\kappa\'=\\delta=n-1$）。',
    figure: {
      graph: G_4_5,
      marks: { vertices: { v3: ['cut'] }, edges: { 'v1-v2': ['highlight'], 'v1-v3': ['highlight'] } },
      caption: '图 4.5 中关掉站 v3 即可断开图。高亮的 v1–v2 与 v1–v3 要同时封闭才能孤立 v1，单独一条都不是割边。',
    },
  },
  {
    kind: 'formula',
    tex: '\\kappa(G)\\leqslant\\kappa\'(G)\\leqslant\\delta(G)',
    label: '公式 (4.1)',
    source: { tag: 'textbook', page: 54 },
  },
  {
    kind: 'p',
    text: '定理 4.6 的作者是惠特尼（Hassler Whitney，1907 年出生于美国）。由于在代数拓扑、微分几何、微分拓扑方面的基础性工作，他于 1982 年获得沃尔夫数学奖。教材接着问：决定图的点（边）连通度的本质要素是什么？比较图 4.1 所示的三个图，似乎向图中增加边可以提高点（边）连通度——但思考题 4.40 提醒你，这并不总是成立。',
    source: { tag: 'textbook', page: 54 },
  },
  {
    kind: 'p',
    text: '为理解点（边）连通度的本质，教材先分析有割点的图：对于有割点 $v$ 的连通图 $G$，它的连通度为 1，从 $G$ 中删除割点 $v$ 后图不连通，即 $G-v$ 中至少存在两个顶点 $u$ 和 $w$ 不连通。其本质原因已由定理 2.3 给出：在 $G$ 中，$v$ 是所有 $u$-$w$ 路的公共内顶点。类似地再分析块：对于阶至少为 3 的块 $G$，它是 2 连通图，从 $G$ 中删除任意顶点 $v$ 后图 $G-v$ 仍连通，其本质原因已由定理 4.2 给出：在 $G$ 中任意两个顶点 $u$ 和 $w$ 间存在至少 2 条无公共内顶点的路，从 $G$ 中删除 $v$ 仅能使这 2 条路中的至多 1 条消失，$G-v$ 中仍存在至少 1 条 $u$-$w$ 路。',
    source: { tag: 'textbook', page: 54 },
  },
  {
    kind: 'p',
    text: '把上述分析推广到 $k$ 连通图，便是门格尔定理及其推论。',
    source: { tag: 'textbook', page: 55 },
  },
  {
    kind: 'theorem',
    id: 'thm-4-7',
    label: '定理 4.7（门格尔定理）',
    problem: '保留不相邻的起点和终点，至少要关几座中转站才不再有路？能否用中转站互不共用的路线数算出答案？',
    statement:
      '设 $u,v$ 是图 $G$ 中不同且不相邻的两个点。只允许删除 $u,v$ 以外的顶点，使两者分离的最少删点数，等于两两无公共内顶点的 $u$ 到 $v$ 的路的最大条数。',
    source: { tag: 'textbook', page: 55, bookRef: '定理 4.7' },
    idea: '一座中转站最多截断一条内部不交的路线。反过来，给每座中转站设一扇每次只放行一人次的闸门，就可以用[[thm-7-7|最大流最小割定理]]把关站数量换算成独立路线数。',
    proofSource: { tag: 'supplement' },
    proof: [
      {
        text: '记 $p$ 为两两无公共内顶点的 $u$-$v$ 路的最大条数，$s$ 为使 $u$、$v$ 不连通至少要删的顶点数。先证 $p\\le s$：任取 $p$ 条这样的路，任何一个使 $u$、$v$ 不连通的顶点集 $S$ 必须从每条路上取走至少一个内顶点，而各路的内顶点两两不相交，所以 $|S|\\ge p$。',
        basis: '两两无公共内顶点；$S$ 必须打断每一条路',
      },
      {
        text: '把 $u$ 当作源点，$v$ 当作汇点。每个中间点拆成入口和出口，中间连容量 1 的弧。原边对应两个方向的通道，从一端的出口到另一端的入口，容量均为 $n$。不需要回到源点或从汇点离开的通道。',
        basis: '[[algo-4-2|拆点构造]]，两个端点不受容量 1 的限制',
      },
      {
        text: '由于 $u,v$ 不相邻，封闭所有中间点的闸门就能阻断流，代价至多 $n-2$。任何最小割都不会使用容量 $n$ 的通道。每个分离集的闸门都能阻断流，每个最小割的闸门也给出原图的分离集，因此最小割容量恰为 $s$。',
        basis: '封闭一个闸门等价于删掉对应的中转站',
      },
      {
        text: '由[[thm-7-7|最大流最小割定理]]与[[thm-7-8|整数流定理]]，可取一个值为 $s$ 的整数最大流，去掉循环部分并拆成 $s$ 条单位流路径。每扇闸门只能用于一条路径，所以还原后得到 $s$ 条内部不交的路。故 $s\\le p$，两边合并得到 $s=p$。',
        basis: '第 7 章定理 7.7 和 7.8',
      },
    ],
    necessity:
      '若 $u,v$ 相邻，关掉所有中转站后直达边依然存在。要数相邻点对的内部不交路线，可先抽掉直达边，应用点版本后再补回直达路，见[[cor-4-1|推论 4.1]]。',
    logicalForm: '充要',
  },
  {
    kind: 'theorem',
    id: 'cor-4-1',
    label: '推论 4.1',
    problem: '怎么把「$k$ 连通」翻译成「路」的语言？',
    statement: '非平凡图 $G$ 是 $k$ 连通图当且仅当 $G$ 中任意两个顶点间存在至少 $k$ 条两两无公共内顶点的路。',
    source: { tag: 'textbook', page: 55, bookRef: '推论 4.1' },
    idea: '从备用路数推回连通度，数清每个故障能打断几条路。反过来用定理 4.7 时，相邻端点需要单独取出直达边，再证明其余路线够用。',
    proofSource: { tag: 'supplement' },
    proof: [
      {
        text: '先设每对点间都有 $k$ 条内部不交的路。它们离开起点的第一步各不相同，故 $n\\ge k+1$。删掉少于 $k$ 个点后至少还剩两点。任选两个幸存点，每个被删点最多截断它们之间的一条备用路，故至少一条路仍通。余图连通且非平凡，$\\kappa(G)\\ge k$。',
        basis: 'k 连通图的定义；两两无公共内顶点',
      },
      {
        text: '（⇒）设 $G$ 是 $k$ 连通图。若 $u,v$ 不相邻，由定理 4.7，使 $u$、$v$ 不连通至少要删的顶点数等于两两无公共内顶点的 $u$-$v$ 路的最大条数；又 $\\kappa(G)\\ge k$ 意味着删掉少于 $k$ 个顶点不会使 $u$、$v$ 不连通，所以这个条数至少是 $k$。',
        basis: '定理 4.7；k 连通图的定义',
      },
      {
        text: '若 $u,v$ 相邻，先留出直达边。$k=1$ 时已足够。设 $k\\ge2$，令 $H=G-uv$。若 $H$ 中找不到 $k-1$ 条内部不交的路，由定理 4.7 可删掉不含 $u,v$ 的 $S$，$|S|\\le k-2$，让 $u,v$ 分离。由 $n\\ge k+1$，仍有 $w\\notin S\\cup\\{u,v\\}$。',
        basis: '删 $n-1$ 点即可成为平凡图，故 $n-1\\ge\\kappa(G)\\ge k$',
      },
      {
        text: '在原图中删 $S\\cup\\{u\\}$ 后，$w$ 能到 $v$。删 $S\\cup\\{v\\}$ 后，$w$ 能到 $u$。两次都删了少于 $k$ 个点，两条路都避开 $uv$。于是 $H-S$ 中 $u,v$ 仍经 $w$ 连通，矛盾。故 $H$ 中至少有 $k-1$ 条内部不交的路，补回无内顶点的直达边即得 $k$ 条。',
        basis: '两次利用 $k$ 连通性，分别避开直达边的一端',
      },
    ],
    necessity: '「非平凡图」不能省：平凡图 $K_1$ 的连通度是 0，它不是 1 连通图，但「任意两个顶点间存在 1 条路」在只有一个顶点时无从谈起。',
    logicalForm: '充要',
  },
  {
    kind: 'theorem',
    id: 'thm-4-8',
    label: '定理 4.8',
    problem: '边版本的门格尔定理怎么说？',
    statement:
      '对于图 $G=\\langle V,E\\rangle$ 和两个顶点 $u,v\\in V$，使 $u$ 和 $v$ 不连通至少需要从 $G$ 中删除的边的数量等于 $G$ 中两两无公共边的 $u$-$v$ 路的最大数量。',
    source: { tag: 'textbook', page: 55, bookRef: '定理 4.8' },
    idea: '与定理 4.7 完全平行，只是把「内顶点」换成「边」，并且不需要「$u$、$v$ 不相邻」这个前提——因为相邻的两点之间本来就有边可删。',
    proofSource: { tag: 'supplement' },
    proof: [
      {
        text: '记 $q$ 为两两无公共边的 $u$-$v$ 路的最大条数，$t$ 为使 $u$、$v$ 不连通至少要删的边数。先证 $q\\le t$：任何使 $u$、$v$ 不连通的边集必须从每条路上取走至少一条边，而各路两两无公共边，所以至少要删 $q$ 条。',
        basis: '两两无公共边；删边集必须打断每一条路',
      },
      {
        text: '对每条无向边建立一对容量均为 1 的反向弧。任意源汇划分中，每条跨边只贡献从源侧指向汇侧的一条弧，故割容量等于跨边条数。删掉这些跨边就能分离两端。反过来，分离两端后，从源可达的点与其余点之间的边都已被删，所以最小割容量就是 $t$。',
        basis: '[[def-source-sink-cut|源汇割]]只计从源侧跨向汇侧的弧',
      },
      {
        text: '取值为 $t$ 的整数最大流。同一条边若有两个方向的流，先把等量反向流互相抵消，流值保持不变。去掉循环，再拆成 $t$ 条单位流路径。每条无向边至多用一次，得到 $t$ 条不共边的路，故 $t\\le q$。与上界合并得 $t=q$。',
        basis: '[[thm-7-7|最大流最小割定理]]和[[thm-7-8|整数流定理]]',
      },
    ],
    necessity: '允许 $u,v$ 相邻。要分离相邻点，直达边一定要删，绕行路也必须全部切断。例如三角形 $u-v-w-u$ 中，删 $uv$ 后仍可走 $u-w-v$，最少要删两条边。',
    logicalForm: '充要',
  },
  {
    kind: 'theorem',
    id: 'cor-4-2',
    label: '推论 4.2',
    problem: '怎么把「$k$ 边连通」翻译成「路」的语言？',
    statement: '非平凡图 $G$ 是 $k$ 边连通图当且仅当 $G$ 中任意两个顶点间存在至少 $k$ 条两两无公共边的路。',
    source: { tag: 'textbook', page: 55, bookRef: '推论 4.2' },
    idea: '与推论 4.1 平行，但定理 4.8 对相邻点也成立，所以不需要额外处理相邻情形。',
    proofSource: { tag: 'supplement' },
    proof: [
      {
        text: '若任意两个点之间有 $k$ 条两两无公共边的路，任取少于 $k$ 条边组成 $F$。每条被删边最多打断某对点的这组路中的一条，所以仍有一条路幸存。所有点对都能继续相通，故 $\\kappa^{\\prime}(G)\\ge k$。',
        basis: 'k 边连通图的定义；两两无公共边',
      },
      {
        text: '（⇒）设 $G$ 是 $k$ 边连通图。对任意两个顶点 $u,v$，由定理 4.8，使 $u$、$v$ 不连通至少要删的边数等于两两无公共边的 $u$-$v$ 路的最大条数；又 $\\kappa\'(G)\\ge k$ 意味着删掉少于 $k$ 条边不会使 $u$、$v$ 不连通，所以这个条数至少是 $k$。',
        basis: '定理 4.8；k 边连通图的定义',
      },
    ],
    logicalForm: '充要',
  },
  {
    kind: 'theorem',
    id: 'thm-4-9',
    label: '定理 4.9',
    problem: '把定理 4.2 的「两点同圈」推广到 $k$ 个点，会怎样？',
    statement:
      '对于 $k$ 连通图 $G=\\langle V,E\\rangle$ 和任意 $k$ 个顶点 $v_1,v_2,\\cdots,v_k\\in V$（$k\\geqslant 2$），$G$ 含圈经过 $v_1,v_2,\\cdots,v_k$。',
    source: { tag: 'textbook', page: 55, bookRef: '定理 4.9' },
    idea: '在所有圈里找一个已装下尽可能多指定点的圈。若还有遗漏，就从遗漏点拉出几条内部互不相交的路接到圈上，找一个不损失指定点的弧段，用新路替换。',
    proofSource: { tag: 'supplement' },
    proof: [
      {
        text: '由 $k\\ge2$ 和[[cor-4-1|推论 4.1]]，任意两点间有两条内部不交的路，可以拼成圈。选取一个圈 $C$，使它包含的指定点数 $r$ 尽可能多。若 $r=k$ 就已完成。否则取一个遗漏的指定点 $x$。',
        basis: '有限图中可选到使指定点数最大的圈',
      },
      {
        text: '添临时点 $z$，只让它与 $C$ 的所有点相邻。令 $h=\\min\\{k,|V(C)|\\}$。删少于 $h$ 个其他点，原图仍连通，且圈上至少剩一个点，可以从 $x$ 经该点到 $z$。由[[thm-4-7|门格尔定理]]，有 $h$ 条内部不交的 $x$ 到 $z$ 的路。',
        basis: '$x$ 不在圈上，所以 $x,z$ 不相邻',
      },
      {
        text: '把每条路截到第一次碰到 $C$ 的位置，得到 $h$ 个不同的接入点。若 $h=k$，它们把圈切成 $k$ 段，因 $r<k$，至少一段内部没有指定点。若 $h<k$，圈上每个点都是接入点，每段本来就没有内点。',
        basis: '接入点在原来的路上属于内顶点，不能共用',
      },
      {
        text: '取这样一段，把它换成从一个端点沿接入路走到 $x$，再沿另一条接入路回到另一端点的路线。两条路只有 $x$ 重合，内部均不碰圈，替换后仍是圈。原有指定点全部保留，还增加了 $x$，与 $r$ 最大矛盾。因此 $r=k$。',
        basis: '保留替换段的两个端点，且只舍弃不含指定点的内部',
      },
    ],
    necessity: '「$k\\ge 2$」不能省：$k=1$ 时结论要求任意一个顶点都在某个圈上，而 $K_2$ 是 1 连通图却不含圈。',
  },
  {
    kind: 'heading',
    level: 3,
    text: '4.2.2 算法',
    anchor: 'sec-4-2-algo',
  },
  {
    kind: 'p',
    text: '想知道两站之间能同时安排几条互不争用的路线，可以把它们想成送货路线。每段路只许用一次，就把容量 1 放在边上。每座中转站只许用一次，就给每座站加一扇容量 1 的闸门。这样，[[sec-7-5|第 7 章的最大流]]就能回答本节的问题。',
    source: { tag: 'supplement', page: 55 },
  },
  {
    kind: 'algorithm',
    id: 'algo-4-2',
    label: '补充算法　拆点 + 最大流求连通度',
    input: '无向简单图 $G=\\langle V,E\\rangle$；求最小点割时还要给出两个不相邻的顶点 $s$、$t$。',
    output: '伪代码给出指定点对的最小分离集及大小，并计算整图的两种连通度。下方 Python 示例返回数值，实验中可以查看具体的割。',
    preconditions: [
      '图是无向简单图；',
      '求最小点割时 $s$、$t$ 必须不相邻——相邻两点无法用「删内顶点」分开，程序返回 -1；',
      '完全图没有点割集，$\\kappa(K_n)=n-1$ 需单独处理；不连通图 $\\kappa=\\kappa\'=0$；',
    ],
    invariant:
      '每次沿剩余网络中的增广路更新，原网络中的流仍满足容量限制和流量守恒。点版本每条路都要经过至少一扇单位容量闸门，最多增广 $n-2$ 次。边版本受源点度数限制，最多增广 $n-1$ 次。',
    pseudocode: KAPPA_PSEUDOCODE,
    correctness:
      '只把中转站的进出连接设为容量 1，原图边对应的通道容量为 $n$。非邻接端点之间，封住全部 $n-2$ 扇闸门必能断开，故最小割不会选代价 $n$ 的通道。[[thm-7-7|最大流最小割定理]]给出最少关站数。流无法增广时，入口可达而出口不可达的中转站组成一个最小分离集。求整图点连通度时，连通非完全图的任意点割集都分开了某对不相邻的点。边版本则可固定源点，因为任何全图边割都使它到不了至少一个其他点。',
    complexity:
      '整数容量使每次有效增广至少增加 1。点版本至多增广 $n-2$ 次，边版本至多 $n-1$ 次。每次 BFS 扫描 $O(n+m)$ 个点和弧。单对端点耗时 $O(n(n+m))$。枚举非邻接点对求 $\\kappa$ 共需 $O(n^3(n+m))$，固定源点枚举终点求 $\\kappa^{\\prime}$ 共需 $O(n^2(n+m))$。空间均为 $O(n+m)$。',
    storage: '邻接表；流网络用「邻接表 + 反向弧下标」实现，避免邻接矩阵的 $O(n^2)$ 开销。',
    python: KAPPA_PYTHON,
    source: { tag: 'supplement' },
    lab: 'lab-4-2-minvcut',
  },
  { kind: 'lab', lab: LAB_4_2_KAPPA },
  { kind: 'lab', lab: LAB_4_2_MINECUT },
  { kind: 'lab', lab: LAB_4_2_COMPARE },
  { kind: 'lab', lab: LAB_4_2_GUESS },
  {
    kind: 'example',
    id: 'ex-4-2-example',
    label: '例　把图 4.6 的连通强度算出来',
    text: '先沿外圈 $1-2-3-5-8-7-6-1$ 走一遍。删任一外圈顶点后，剩下一条连通的路，中间的 $v_4$ 仍有邻点把它接回来。删 $v_4$ 则外圈完整。因此 $\\kappa\\ge2$。同时删掉 $v_2,v_7$ 时，余图恰分为 $\\{v_1,v_6\\}$ 和 $\\{v_3,v_4,v_5,v_8\\}$，右侧三个点通过 $v_5$ 相接，故 $\\kappa=2$。若改为删边，封闭 $v_1v_2,v_6v_7$ 也能隔离左侧两点。结合 $\\kappa\\le\\kappa^{\\prime}$ 得 $\\kappa^{\\prime}=2$，恰好等于最小度。',
    source: { tag: 'supplement' },
    graph: G_4_6,
    marks: {
      vertices: { v2: ['selected'], v7: ['selected'] },
      edges: { 'v1-v2': ['highlight'], 'v6-v7': ['highlight'] },
    },
  },
  {
    kind: 'p',
    text: '练习 4.4、4.5 的共同前提是航线网连通。每站度为 2 时，全网就是一个圈，两种连通度都是 2。每站度为 3 时，两种连通度也**相等**，数值可随图变化。理由是两条不共边的路若共用一个中转站，必须占用这座站四条不同的关联边，度为 3 时做不到。因此任意两站之间，互不共边的路线也不会共用中转站，再用[[cor-4-1|推论 4.1]]和[[cor-4-2|推论 4.2]]即可。',
    source: { tag: 'supplement' },
  },
  {
    kind: 'callout',
    tone: 'tip',
    title: '把航空题的前提带进推理',
    items: [
      '第 55 页末是练习 4.4–4.7 的共同背景。起初至少有三座城市，航线网连通且不完全。城市容错系数 $p$ 对应点连通度，航线容错系数 $l$ 对应边连通度。',
      '练习 4.6 给新站接入 $p$ 条直飞线，点连通度仍为 $p$。关掉少于 $p$ 座城市时，旧网络还能连通，新站若保留也至少有一个邻站。',
      '练习 4.7 关闭一条非割边，两种连通度都可能下降。四边形去掉一边变成一条路，两者都从 2 降至 1。任取两端，两条不同且内部不交的路也不共边，所以删一条边最多毁掉一条备用路。用两条推论可知两种连通度的降幅至多为 1。',
      '按教材前言第 II 页，◇ 表示附录 A 有提示，◆ 表示附录 B 有证明。4.25 有提示，4.39 两者兼有，4.41 有证明。第 52–54 页的定义随正文列出，未单独编号。',
    ],
  },
  { kind: 'heading', level: 3, text: '本节练习' },
  { kind: 'exercise', exercise: EX_4_2_A },
  { kind: 'exercise', exercise: EX_4_2_B },
  { kind: 'exercise', exercise: EX_4_2_C },
  { kind: 'heading', level: 3, text: '复习卡' },
  { kind: 'cards', cards: CARDS_4_2 },
  { kind: 'heading', level: 3, text: '本章速查表' },
  { kind: 'cheatsheet', rows: CHEATSHEET },
];

const sec42: Section = {
  id: 'sec-4-2',
  chapter: 4,
  number: '4.2',
  title: '割集和连通度',
  page: 52,
  opening:
    '图 4.5 和图 4.6 都能承受一条线路失效。改成关闭整座站，图 4.5 只关 $v_3$ 就会断开，图 4.6 却必须至少关两座。先在图 4.6 试试，保留 $v_1$ 和 $v_5$ 时，最少要关掉几座中转站才能让两者不再相通？',
  subsections: [
    { number: '4.2.1', title: '理论', page: 52 },
    { number: '4.2.2', title: '算法', page: 55 },
  ],
  blocks: BLOCKS_4_2,
  labs: [
    'lab-4-2-minvcut',
    'lab-4-2-minecut',
    'lab-4-2-kappa',
    'lab-4-2-compare',
    'lab-4-2-guess',
  ],
  exercises: ['ex-4-2-a', 'ex-4-2-b', 'ex-4-2-c'],
  cards: ['card-4-2-1', 'card-4-2-2', 'card-4-2-3'],
  requires: ['sec-4-1'],
  usedBy: ['sec-7-5'],
  terms: [
    { zh: '点割集', en: 'vertex cut', aliases: ['分离集', 'separating set'] },
    { zh: '极小点割集', en: 'minimal vertex cut' },
    { zh: '最小点割集', en: 'minimum vertex cut' },
    { zh: '点连通度', en: 'vertex connectivity', aliases: ['连通度', 'κ'] },
    { zh: '边割集', en: 'edge cut' },
    { zh: '极小边割集', en: 'minimal edge cut' },
    { zh: '最小边割集', en: 'minimum edge cut' },
    { zh: '边连通度', en: 'edge connectivity', aliases: ['λ', 'κ′'] },
    { zh: 'k 连通图', en: 'k-connected graph' },
    { zh: 'k 边连通图', en: 'k-edge-connected graph' },
    { zh: '门格尔定理', en: "Menger's theorem" },
    { zh: '最小度', en: 'minimum degree', aliases: ['δ'] },
  ],
};

/* ------------------------------------------------------------------ */
/* 章                                                                  */
/* ------------------------------------------------------------------ */

export const ch04: Chapter = {
  number: 4,
  title: '连通度',
  page: 46,
  opening:
    '四座城市郑、长、宁、沪，串成一条线，断一段就会分家。把两头接成环，坏一段还能绕行。每两城都开直达线，任意两段同时中断也没关系。第 4 章要算出这种差别。4.1 节找出一座站失效就会分离的区域，学会用边栈提取块。4.2 节分别计算至少要关几座站、封几段路，再用互不争用的备用路线解释这两个数。',
  sections: [sec41, sec42],
  cheatsheet: CHEATSHEET,
};
