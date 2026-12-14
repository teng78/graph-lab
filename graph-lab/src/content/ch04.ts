// 第 4 章「连通度」（教材印刷页 46–56）。
// 事实来源：materials/notes/04a-ch4-p46-51.md、materials/notes/04b-ch4-p52-57.md。
// 4.1 节的 DFSBlk 一节按教材勘误（组 A，第 49、50 页）书写：算法结束时栈 S 中必然还剩一个块，必须额外输出。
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

/** 原创练习图（ex-4-1-b）：两个三角形共用 c、两个三角形共用 e，割边 e–f，右端一个三角形。 */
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
    { label: '1', x: 130, y: 160 },
    { label: '2', x: 130, y: 400 },
    { label: '3', x: 300, y: 100 },
    { label: '4', x: 300, y: 460 },
    { label: '5', x: 520, y: 160 },
    { label: '6', x: 520, y: 400 },
    { label: '7', x: 690, y: 100 },
    { label: '8', x: 690, y: 460 },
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
  '输入：图 G = ⟨V, E⟩，两个不相邻的顶点 s、t',
  '构造有向网络 N：每个顶点 v 拆成 v_in 与 v_out（s 只用 s_out，t 只用 t_in）',
  '对每个 v ∈ V ∖ {s, t}：加弧 v_in → v_out，容量 1',
  '对每条边 {u, v} ∈ E：加弧 u_out → v_in 与 v_out → u_in，容量均取 n（足够大）',
  '以 s_out 为源、t_in 为汇，用 Edmonds–Karp 求最大流 F',
  '输出 |F|：它就是分离 s、t 的最小点割的大小',
  '最小点割集 = {v : v_in 在残量网络中从 s_out 可达，而 v_out 不可达}',
  '求 κ(G)：对每一对不相邻的顶点重复第 2–7 行取最小值；完全图取 n − 1；不连通图取 0',
  '求 κ′(G)：网络 N′ 的顶点就是 V，每条边 {u, v} 换成弧 u → v 与 v → u，容量均为 1',
  '固定一个顶点 s0，对每个 t ≠ s0 求最小边割取最小值；不连通图取 0',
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
    """分离 s、t 的最小点割大小（s、t 相邻时返回 -1）。"""
    if t in adjacency(n, edges)[s]:
        return -1
    big = n                                   # 边弧容量取足够大，最小割只会割顶点弧
    arcs = [(2 * v, 2 * v + 1, 1) for v in range(n) if v not in (s, t)]  # 拆点
    for u, v in edges:
        arcs += [(2 * u + 1, 2 * v, big), (2 * v + 1, 2 * u, big)]
    return maxflow(2 * n, arcs, 2 * s + 1, 2 * t)


def min_edge_cut(n, edges, s, t):
    if components(n, adjacency(n, edges)) > 1:
        return 0
    arcs = []
    for u, v in edges:
        arcs += [(u, v, 1), (v, u, 1)]
    return maxflow(n, arcs, s, t)


def vertex_connectivity(n, edges):
    adj = adjacency(n, edges)
    if components(n, adj) > 1:
        return 0
    best = n - 1                                   # 完全图：删到只剩 1 个顶点
    for s in range(n):
        for t in range(s + 1, n):
            if t not in adj[s]:
                best = min(best, min_vertex_cut(n, edges, s, t))
    return best


def edge_connectivity(n, edges):
    if components(n, adjacency(n, edges)) > 1:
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
print('自测通过')`;

/* ------------------------------------------------------------------ */
/* 4.1 块                                                              */
/* ------------------------------------------------------------------ */

const LAB_4_1_GUESS: LabSpec = {
  id: 'lab-4-1-guess',
  kind: 'predict-delete',
  title: '先猜：删掉谁会散？',
  question:
    '别急着看定义。在图 4.2 里先猜一猜：删掉 v5 会怎样？删掉 v2 呢？再猜两条边 v5–v2、v1–v2。选好之后点「删掉并验证」，系统会真的把图改掉再跑一遍 DFS。',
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
    '单步运行 DFSBlk：每发现一条边就压入栈 S，每遇到 low[v] ≥ d[u] 就一路弹出直到弹出 (u,v)，弹出的边就是一个块。特别注意最后那个块——它不是被第 12 行弹出来的，而是靠结束时「栈里剩下的边全部输出」。再切换到「从 v2 出发」「从 v5 出发」，看块的输出顺序怎么变、块集合变不变。',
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
  source: { tag: 'original' },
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
  source: { tag: 'original' },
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
    '（改编自教材练习 4.1）某国 4 家航空公司合并后，航线网络覆盖的城市数分别是 3、4、2、5。在不违反「通达性 + 容错性」的前提下，任何新的合并都不可能再发生。城市的总数是多少？',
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
      explain: '不对。13 相当于只减了 1。每多共享一个割点就多减 1，4 家公司之间共享 3 次。',
    },
  ],
  hints: [
    '把每家公司的航线网络看成一个块；「任何新的合并都不可能再发生」意味着任意两个块至多共享 1 个顶点。',
    '把块-割点图画出来：它是一棵树，共享的城市就是树上的割点顶点。',
    '把各块的城市数加起来：非割点被算 1 次，割点 v 被算它在块-割点图中的度数次。',
  ],
  solution:
    '把每家公司的航线网络看成一个块。「任何新的合并都不可能再发生」意味着任意两个块至多共享 1 个顶点（否则两个块的并仍然连通且没有割点，还能再合并）。块-割点图 $H$ 是树，$|E(H)| = k + |C| - 1$。把各块的城市数相加：非割点被算 1 次，割点 $v$ 被算 $d_H(v)$ 次，于是 $\\sum n_i = n - |C| + |E(H)| = n + k - 1$。所以 $n = \\sum n_i - k + 1 = 3 + 4 + 2 + 5 - 4 + 1 = 11$。',
  source: { tag: 'supplement' },
};

const CARDS_4_1: Card[] = [
  {
    id: 'card-4-1-1',
    front: '什么是块？为什么「极大」两个字不能省？',
    back:
      '块是图 $G$ 的极大的没有割点的连通子图。若只要求「连通且没有割点」，块内部的任何连通无割点子图都会被算成块，块就不再唯一。',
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
    front: 'DFSBlk 运行结束时栈 $S$ 一定为空吗？',
    back:
      '不一定。结束时 $S$ 里还剩着出发点所在的一个块的边集，必须额外输出（教材印刷页 49–50 的勘误要点）。无论出发点是不是割点，栈里都会剩下一个块。',
    oneLine: '结束时栈里总剩一个块，别忘了输出。',
    tags: ['DFSBlk', '勘误', '易错'],
  },
];

const BLOCKS_4_1: Block[] = [
  {
    kind: 'callout',
    tone: 'tip',
    title: '考点速览',
    items: [
      '块 = **极大的**没有割点的连通子图。「极大」和「没有割点」两个字都不能省：只要求「连通且无割点」会把块的真子图也算成块；只要求「极大」会把有割点的路也算进来。[[def-block|定义]]',
      '[[thm-4-1|定理 4.1]]：块在**边集**上定义一个等价关系，所以每条边恰好属于一个块，块与块之间只靠割点粘在一起。',
      '[[thm-4-2|定理 4.2]]：阶 $\\geqslant 3$ 的连通图是块 $\\Leftrightarrow$ 8 条等价说法之一。最常考的是「任意两点之间有两条无公共内顶点的路」和「任意两点同在一个圈上」。',
      '[[thm-4-3|定理 4.3]]：$v$ 是割点 $\\Leftrightarrow$ 至少 2 个块含 $v$。数割点就是数块-割点图里的割点结点。',
      '[[algo-4-1|算法 4.1 DFSBlk]]：在 DFS 上维护边栈，当 $\\mathrm{low}(v)\\geqslant\\mathrm{dfn}(u)$ 时把栈顶到边 $(u,v)$ 的边整体弹出，就是一个块；时间 $O(n+m)$。',
      '易错：把「连通且没有割点」当成块的定义；把「割边」漏掉——一条割边自己就是一个块（$K_2$ 也是块）。',
      '本节例图（图 4.2）教材数出 4 个块，其中第 4 个是只含孤立点 $v_7$ 的块；本站的块实验按**边集**统计，只显示 3 个块——两种说法是同一件事，记法不同。',
      '本节有 3 条教材勘误（印刷页 48、49、50），正文已按勘误修正，见对应的勘误折叠块。',
    ],
  },
  {
    kind: 'p',
    text: '第 2 章只问了「图连不连通」。连通只是最低要求：同样连通的两张图，抵御风险的能力可以差得很远。这一节先把「拆不动的那部分」挑出来，它叫块。',
    source: { tag: 'supplement' },
  },
  {
    kind: 'callout',
    tone: 'tip',
    title: '本节路线',
    items: [
      '**4.1.1 理论**：块的定义 → 定理 4.1（块是边集上的等价类）→ 定理 4.2（块的 8 条等价定义）→ 块-割点图 → 定理 4.3（割点 ⇔ 至少 2 个块）。',
      '**4.1.2 算法**：算法 4.1 DFSBlk（边栈 + 结束时输出剩余块）→ 定理 4.4、4.5 → 复杂度 $O(n+m)$。',
      '本节有 3 条教材勘误（印刷页 48、49、50）和 1 处「未核实」事项，见对应的提示框。',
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
    text: '教材的引入是这样的：2.2 节讨论了割点和割边，若一个连通图有割点（或割边），则仅从图中删除割点，图便不再连通，这种图的连通强度较低；没有割点的连通（子）图称作块，块的连通强度较高。可以通过修改 DFSCV 算法找出图中的所有块。',
    source: { tag: 'textbook', page: 46 },
  },
  {
    kind: 'definition',
    id: 'def-block',
    label: '定义　块（block）',
    text: '图 $G$ 的**极大的没有割点的连通子图**称作 $G$ 的**块**（block）。「极大」的含义是：该子图连通、没有割点，且不是 $G$ 的任何连通、没有割点的子图的真子图。特别地，若 $G$ 只含 1 个块，即 $G$ 连通且没有割点，则 $G$ 自身称作一个块。',
    counterexample:
      '「极大」两个字不能省。若只要求「连通且没有割点」，块内部的任何连通无割点子图都会被算成块：图 4.2 中顶点集 $\\{v_1,v_2,v_3\\}$ 与 $\\{v_2,v_3,v_4\\}$ 都连通且没有割点，但它们都只是块 $\\{v_1,v_2,v_3,v_4\\}$ 的真子图。反过来，「没有割点」也不能省：图 4.2 中的路 $v_6-v_5-v_2$ 连通，但它有割点 $v_5$，不是块。',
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
    note: '教材把图 4.2（b）画成 4 个虚线区域：$\\{v_5,v_6\\}$ 与 $e_7$、$\\{v_5,v_2\\}$ 与 $e_6$、$\\{v_1,v_2,v_3,v_4\\}$ 与 $e_1\\sim e_5$，以及只含孤立点 $v_7$ 的第 4 个块（教材用浅蓝色区分）。本站的块实验按**边集**统计块，孤立点不产生边，因此会显示 3 个块——两种说法是同一件事，只是记法不同。',
    source: { tag: 'textbook', page: 47, bookRef: '图 4.2' },
  },
  {
    kind: 'p',
    text: '例如，图 4.2（a）含 4 个块：$\\{v_5,v_6\\}$（只含割边 $e_7$）、$\\{v_5,v_2\\}$（只含割边 $e_6$）、$\\{v_1,v_2,v_3,v_4\\}$（含 $e_1\\sim e_5$ 的 4 阶块）以及只含孤立点 $v_7$ 的块。注意 $v_5$ 同时落在前两个块里、$v_2$ 同时落在后两个非孤立块里：块与块之间靠割点「粘」在一起。',
    source: { tag: 'textbook', page: 47 },
  },
  {
    kind: 'p',
    text: '教材在印刷页 47 给出 8 道思考题，答案几乎都只用「极大」两个字就能推出。① 彼得森图没有割点，所以它本身就是 1 个块。② 完全图没有割点，是块。③ 树不一定是块：阶至少为 3 的树必有割点（任取一个非叶顶点），只有 $K_1$、$K_2$ 是块。④ 哈密尔顿图（阶至少为 3）一定是块：删去任一顶点后，哈密尔顿圈剩下的是一条覆盖其余全部顶点的路，图仍连通；欧拉图不一定是块，两个三角形共用一个顶点的「8 字形」图就是反例。⑤ 只含一个顶点的块只能是孤立点。⑥ 只含一条边的块，这条边就是割边（图 4.2 的 $e_6$、$e_7$）。⑦ 两个块至多含 1 个公共顶点，且这个公共顶点必是割点。⑧ 两个块没有公共边：若共享一条边就共享两个顶点，与⑦矛盾。',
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
        text: '先证引理：两个不同的块至多含 1 个公共顶点。设块 $B_1\\neq B_2$ 有两个公共顶点 $x\\neq y$。则 $B_1\\cup B_2$ 连通；又因为 $B_1$、$B_2$ 都没有割点，$x$ 与 $y$ 提供了两条不相交的连接，$B_1\\cup B_2$ 仍没有割点，于是它是比 $B_1$ 更大的无割点连通子图，与 $B_1$ 的极大性矛盾。',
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
        text: '于是 $\\sim$ 是 $E$ 上的等价关系，它的等价类恰好是各个块的边集，所以「块」就是边集按「同属一个块」划分出来的每一类。',
        basis: '第 2–4 步；等价关系的定义',
      },
    ],
    necessity: '若删掉「极大」而只要求「连通且没有割点」，$\\sim$ 就不再传递：图 4.2 中 $e_1$ 与 $e_2$ 同属无割点子图 $\\{v_1,v_2,v_3\\}$、$e_2$ 与 $e_4$ 同属无割点子图 $\\{v_2,v_3,v_4\\}$，但 $e_1$ 与 $e_4$ 并不在同一个这样的子图里。',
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
    idea: '几乎所有方向都只要一招：反设 $G$ 有割点 $w$，让 $u,v$ 落在 $G-w$ 的两个不同分支里，任何 $u$-$v$ 路或圈就都必须经过 $w$ 两次，直接和 (2)–(8) 矛盾。反过来，「没有割点」推出「两点间有两条不相交的路」要用力气，原书把它留给思考题 4.10。',
    proofSource: { tag: 'supplement' },
    proof: [
      {
        text: '(2)⇒(1)：设 $G$ 有割点 $w$，取 $u,v$ 分属 $G-w$ 的两个不同分支，则任何 $u$-$v$ 路都要经过 $w$，不可能有两条无公共内顶点的 $u$-$v$ 路，与 (2) 矛盾。',
        basis: '割点的定义；路不能重复经过同一顶点',
      },
      {
        text: '(3)⇔(2)：若 $G$ 有圈经过 $u,v$，沿圈的两个方向就得到两条无公共内顶点的 $u$-$v$ 路；反之，两条无公共内顶点的 $u$-$v$ 路的并就是一个经过 $u,v$ 的圈。',
        basis: '圈与两条无公共内顶点的路的对应',
      },
      {
        text: '(4)⇒(1)：设 $G$ 有割点 $w$，取 $G-w$ 的两个分支 $X$、$Y$，令 $e$ 是 $w$ 关联的、另一端点在 $X$ 中的一条边，$v\\in Y$。任何含 $e$ 的圈都只能落在 $X\\cup\\{w\\}$ 中（从 $w$ 进入 $X$ 后要回到 $w$ 就不能离开 $X\\cup\\{w\\}$），所以不可能同时经过 $v$。',
        basis: '割点的定义；圈是闭路',
      },
      {
        text: '(5)⇒(1)：设 $G$ 有割点 $w$，$w$ 关联的两条边 $e,f$ 分别落在 $G-w$ 的两个不同分支中。任何圈都不能同时经过 $e$ 与 $f$（否则要两次经过 $w$）。',
        basis: '割点的定义',
      },
      {
        text: '(6)⇒(1)：设 $G$ 有割点 $w$，取 $u,v$ 分属 $G-w$ 的两个分支，$e$ 是 $w$ 关联的、另一端点在 $u$ 所在分支的边。任何 $u$-$v$ 路若要经过 $e$，就必须先到 $w$ 再进这个分支、再回到 $w$ 才能去 $v$，重复经过 $w$，不是路。',
        basis: '割点的定义；路不重复顶点',
      },
      {
        text: '(7)⇒(1)：设 $G$ 有割点 $w$，取 $u,v$ 分属 $G-w$ 的两个分支。考虑三点组 $(u,w,v)$：任何 $u$-$w$ 路若要经过 $v$，必须先经过 $w$ 才能到 $v$，重复经过 $w$，不是路。',
        basis: '割点的定义；路不重复顶点',
      },
      {
        text: '(8)⇒(1)：设 $G$ 有割点 $w$，取 $u,v$ 分属 $G-w$ 的两个分支，则任何 $u$-$v$ 路都经过 $w$，与 (8) 矛盾。',
        basis: '割点的定义',
      },
      {
        text: '(1)⇒(2)：阶至少为 3 的块是 2 连通图（删去任一顶点后仍连通），由本讲义 4.2 节的推论 4.1（取 $k=2$），任意两点间至少有 2 条两两无公共内顶点的路。',
        basis: '推论 4.1（$k=2$）；见 4.2 节',
      },
      {
        text: '第 1–8 步说明 (1)(2)(3)(4)(5)(6)(7)(8) 中的 (1)–(6) 与 (8) 互相等价（(2)⇒(1) 给出 (2) 的反向，其余各条都推出 (1)，而 (1)⇒(2) 再由第 2 步铺到 (3)）。条件 (7) 与 (1) 的等价性、其余方向的完整证明留给教材思考题 4.10，本讲义不代为证明。',
        basis: '教材思考题 4.10（题号后印有「◇◆」）',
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
    text: '块-割点图把「块」和「割点」的关系画成了一棵树。思考题 4.11 问等价关系的内涵：把「$e$ 与 $f$ 属于同一个块」当作边集上的等价关系，等价类恰好是各个块的边集。思考题 4.12：块-割点图不含圈——若 $H$ 有圈，圈上相邻的两个块顶点会通过两个不同的割点相连，于是这两个块的并连通且没有割点，与极大性矛盾（这正是定理 4.1 第 1 步的引理）。思考题 4.13：$H$ 的叶顶点不可能是 $G$ 的割点——割点 $v$ 在 $H$ 中的度等于含 $v$ 的块数，由定理 4.3 至少是 2。',
    source: { tag: 'supplement' },
  },
  {
    kind: 'theorem',
    id: 'thm-4-3',
    label: '定理 4.3',
    problem: '怎么用「块」来刻画割点？',
    statement: '对于图 $G=\\langle V,E\\rangle$ 和顶点 $v\\in V$，$v$ 是 $G$ 的割点当且仅当 $G$ 的至少 2 个块含 $v$。',
    source: { tag: 'textbook', page: 48, bookRef: '定理 4.3' },
    idea: '（⇐）若 $v$ 落在两个不同的块 $B_1$、$B_2$ 里，由「两个块至多共享 1 个顶点」可知 $B_1\\setminus\\{v\\}$ 与 $B_2\\setminus\\{v\\}$ 之间没有边，$v$ 是割点。（⇒）若 $v$ 是割点，$G-v$ 有两个分支，取它们里的边所在的块，这两个块都含 $v$。',
    proofSource: { tag: 'supplement' },
    proof: [
      {
        text: '（⇐）设块 $B_1\\neq B_2$ 都含 $v$。由定理 4.1 第 1 步的引理，$B_1$ 与 $B_2$ 的公共顶点只有 $v$，所以 $B_1\\setminus\\{v\\}$ 中的顶点与 $B_2\\setminus\\{v\\}$ 中的顶点之间在 $G-v$ 中没有边。于是 $G-v$ 不连通，$v$ 是割点。',
        basis: '定理 4.1 的引理（思考题 4.7）；割点的定义',
      },
      {
        text: '（⇒）设 $v$ 是割点，则 $G-v$ 至少有两个连通分支。在其中两个不同的分支里各取一条边 $e_1$、$e_2$，设它们所在的块分别为 $B_1$、$B_2$。',
        basis: '割点的定义；每条边至少属于一个块（定理 4.1 的自反性）',
      },
      {
        text: '若 $v\\notin B_1$，则 $B_1$ 是 $G-v$ 的连通子图，与 $e_1$ 所在的分支相同；同理 $v\\notin B_2$ 时 $B_2$ 落在 $e_2$ 的分支里。但 $B_1$ 与 $B_2$ 是不同的块（它们含不同的边且分属不同分支），于是 $G$ 中有两条不相交的路分别连着 $B_1$ 与 $B_2$——具体地说，$e_1$ 与 $e_2$ 之间任何路都必须经过 $v$，而 $v\\notin B_1\\cup B_2$ 意味着 $B_1$、$B_2$ 内部的连通性不经过 $v$，矛盾。',
        basis: '第 1 步的引理；$B_1$、$B_2$ 都连通',
      },
      {
        text: '所以 $v\\in B_1$ 且 $v\\in B_2$，即至少 2 个块含 $v$。',
        basis: '第 2–3 步',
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
    text: '思考题 4.14 正是要证明定理 4.3。',
    source: { tag: 'textbook', page: 49, bookRef: '思考题 4.14', verified: false },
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
    input: '非平凡连通图 $G=\\langle V,E\\rangle$ 与一个起点 $u$（讲义补充：图不连通时，对每个未访问顶点各调用一次）。',
    output: '$G$ 的全部块的边集，每个块按「边被发现的先后」输出。',
    preconditions: [
      '图是无向简单图；',
      '教材伪代码要求 $G$ 是非平凡连通图（阶至少为 2 且连通）；',
      '第 22–23 行是讲义补充：结束时栈中剩余的边必须输出为一个块，教材把它留作练习 4.2。',
    ],
    invariant:
      '栈 $S$ 自底向上保存的是「已发现、但尚未归入任何已输出块」的边；每条树边在发现时入栈一次，每条回边在 $u.d>v.d$ 时入栈一次。',
    pseudocode: DFSBLK_PSEUDOCODE,
    correctness:
      '设时间段从「发现 $(u,v)$ 并递归访问 $v$」开始，到「从 $v$ 返回并判定 $u$ 为割点」结束。定理 4.4 说明这段时间内发现的边恰好是块-割点图中那棵子树 $T$ 里各个块的边；定理 4.5 说明在这段时间的结束时刻，栈顶到 $(u,v)$ 之间恰好是块 $b$（含 $v$ 和 $(u,v)$ 的块）的边集。于是第 12–17 行弹出的正好是一个完整的块。出发点所在的块没有「上一级」的返回时刻，它只能靠第 23 行在结束时输出——这正是教材勘误要求补上的那一行。',
    complexity:
      '时间复杂度 $O(n+m)$：DFS 本身是 $O(n+m)$，每条边入栈、出栈各一次，弹出时的工作量与被弹出的边数成正比，合计 $O(m)$。空间上需要 $O(n)$ 的 $d$、low、parent、children 数组和 $O(m)$ 的栈。',
    storage: '邻接表。DFS 要逐顶点扫描邻边，用邻接矩阵会退化成 $O(n^2)$；栈 $S$ 用数组实现。',
    python: DFSBLK_PYTHON,
    source: {
      tag: 'textbook',
      page: 49,
      bookRef: '算法 4.1',
      errata:
        '教材印刷页 49 末行与印刷页 50 图 4.4 上方倒数第 3 行把「结束时 S 不为空」写成「若出发点不是割点，则 S 不为空」；按勘误（组 A）改为「算法运行结束时 S 不为空」，本讲义伪代码第 23 行与正文均已按修正版书写。',
    },
    lab: 'lab-4-1-blocks',
  },
  { kind: 'lab', lab: LAB_4_1_BLOCKS },
  {
    kind: 'p',
    text: '相比于算法 2.2 的 DFSCV 算法，DFSBlk 的第一项修改是在发现每条边后将其压入初值为空的栈 $S$ 的栈顶（第 7、19~20 行）；栈是一种后入先出的数据结构。第二项修改是把割点判定改为输出一个块的边集（第 13~17 行），即反复出栈并输出出栈的边，直至该块中最早入栈的边 $(u,v)$。注意，算法运行结束时 $S$ 不为空，而是存储了出发点所在的一个块的边集，因此还需额外输出这个块的边集，这一点未体现在算法 4.1 中，作为练习留给读者自己编程实现。',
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
      '**从非割点出发**（教材图 4.4 的情形）：出发点 $v_1$ 不是割点，第 12 行的第一个条件 $u.children\\ge 2$ 对根永远不成立，于是根所在块的边全部留在栈里，只能靠结束时输出。',
      '**从割点出发**：第 12 行仍然只在「$u.parent\\neq null$ 且 $v.low\\ge u.d$」时弹栈，根的那次返回不满足任何条件，所以根所在的块同样留在栈里。换句话说，「出发点不是割点」这个条件是多余的——无论从哪一点出发，栈里都会剩下一个块。',
      '**本站实现**：本站的块实验在每次返回时只要 $low[v]\\ge d[u]$ 就弹栈（根的 $d=1$，条件恒成立），所以最后一行实际上被吸收掉了。块集合与教材完全相同，只是输出时机不同：从 $v_1$ 出发时本站给出的正是教材图 4.4 的 $\\{e_7\\}\\{e_6\\}\\{e_4,e_3,e_5,e_2,e_1\\}$。',
    ],
  },
  {
    kind: 'example',
    id: 'ex-4-1-example',
    label: '例　DFSBlk 在图 4.4 上的运行',
    text: '在图 4.4 上从 $v_1$ 出发：$v_1\\to v_2\\to v_3\\to v_4$ 依次被访问（$d$ 分别为 1、2、3、4）。回到 $v_2$ 时 $low[v_4]=1<d[v_2]=2$，不弹栈；$v_2$ 接着访问 $v_5$、$v_6$（$d$ 为 5、6）。从 $v_6$ 返回 $v_5$ 时 $low[v_6]=6\\ge d[v_5]=5$，弹出 $\\{e_7\\}$，第 1 个块；从 $v_5$ 返回 $v_2$ 时 $low[v_5]=5\\ge d[v_2]=2$，弹出 $\\{e_6\\}$，第 2 个块。由于出发点 $v_1$ 不是割点，算法结束时 $S$ 不为空，额外输出第 3 个块的边集 $\\{e_4,e_3,e_5,e_2,e_1\\}$。三个块分别对应 $\\{v_6,v_5\\}$、$\\{v_5,v_2\\}$、$\\{v_1,v_2,v_3,v_4\\}$，割点是 $v_5$ 与 $v_2$，割边是 $e_6$ 与 $e_7$。',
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
        affects: ['本节正文说明段', '算法 4.1 的第 23 行', '复习卡 card-4-1-3'],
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
    idea: '时间段开始时 DFS 刚从 $u$ 踏进 $v$，此后它一直在 $T$ 对应的那一侧活动：要离开 $T$ 必须经过 $u$，而 $u$ 正挂在递归栈上、还没被再次扫描。反过来，$T$ 中每个块都挂在 $v$ 的子树里，DFS 会把它们全部走完。',
    proofSource: { tag: 'supplement' },
    proof: [
      {
        text: '（⊆）设时间段内发现了一条边 $e$。若 $e$ 的端点都在 $v$ 的子树内，则 $e$ 所在的块必然含在 $T$ 中（否则从 $v$ 走到该块必须经过 $u$，而 $u$ 在递归栈上、尚未被再次扫描）。',
        basis: '块-割点图是树；DFS 递归栈的性质',
      },
      {
        text: '（⊇）$T$ 中除 $b$ 以外的每个块都位于以 $b$ 为根、朝 $u$ 方向反侧的子树中，其顶点都是 $v$ 的后代；DFS 在时间段内会访问 $v$ 的全部后代，于是这些块的全部边都被发现。块 $b$ 的边（含 $(u,v)$）同样在这段时间内被发现。',
        basis: 'DFS 遍历连通分支的全部顶点；$b$ 是含 $(u,v)$ 的块',
      },
      {
        text: '由定理 4.5，时间段结束时刻从栈顶到 $(u,v)$ 的边恰好是块 $b$ 的边集，于是这段时间内发现的边恰是 $B_T$ 中各个块的边。',
        basis: '定理 4.5',
      },
    ],
    necessity: '若图不连通，时间段内的边只覆盖 $v$ 所在的连通分支，需要对每个未访问顶点各调用一次 DFSBlk（教材练习 4.2）。',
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
    idea: '块 $b$ 的边在时间段内全部入栈，而且一个都没被弹出——弹栈只发生在「返回到某个顶点并判定它是割点」的时刻，而块 $b$ 的出口正是 $u$，要到时间段结束之后才会返回 $u$。时间段内弹出的都是 $T$ 中别的块。',
    proofSource: { tag: 'supplement' },
    proof: [
      {
        text: '由定理 4.4，时间段内入栈的边恰是 $B_T$ 中各个块的边；其中 $(u,v)$ 是最先入栈的边（时间段从发现它开始）。',
        basis: '定理 4.4；时间段的定义',
      },
      {
        text: '$T$ 中除 $b$ 以外的每个块 $B\'$ 的「出口」割点都落在 $v$ 的子树内部，DFS 在时间段内完成对它的递归调用时 $low$ 条件成立，于是 $B\'$ 的边被整体弹出并输出。',
        basis: '算法 4.1 第 12–17 行；$T$ 的树结构',
      },
      {
        text: '块 $b$ 的边不会被弹出：弹出 $b$ 需要返回到 $u$ 并判定 $u$ 为割点，而这正是时间段的结束时刻。',
        basis: '算法 4.1 第 12 行的条件',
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
    text: '教材在本节末留了三道练习。练习 4.1 把块-割点图用到航空公司的合并问题上：每家公司的航线网络是一个块（通达性 + 容错性 = 连通且没有割点），「任何新的合并都不可能再发生」说明任意两个块至多共享 1 个顶点，于是块-割点图是树，$n=\\sum n_i-k+1$。练习 4.2 要求把 DFSBlk 从非平凡连通图扩展到所有图：对每个未访问顶点各调用一次，并把每个分支结束时栈中剩余的边输出为一个块，孤立点单独算一个不含边的块。练习 4.3 要求输出块-割点图：先用 DFSBlk 求出每个块与全部割点，再对每个块 $B$ 与它含的每个割点 $v$ 连一条边 $(B,v)$。',
    source: { tag: 'supplement' },
  },
  {
    kind: 'callout',
    tone: 'warning',
    title: '未核实事项与原样转写的疑点',
    items: [
      '**思考题题号后括注符号的含义未核实**（印刷页 47 的思考题 4.9「◆」、印刷页 48 的 4.10「◇◆」、印刷页 49 的 4.14「◆」、印刷页 51 的 4.15「◆」、印刷页 52 的 4.16「◇◆」）。图标形状已逐个核对，但原书凡例不在本讲义取材的页码范围内，因此本讲义只照原样转写标记，不解释其含义。',
      '**印刷页 50 的「图 2.7」疑点**：该页第二段首句印作「对于图 2.7（a）和图 2.7 所示的 DFSCV 算法运行过程」，两处均为「图 2.7」，疑为原书笔误，但勘误表未涉及此句，故本讲义按原样转写、不做修改。',
      '**印刷页 49 的 low 更新写法**：第 11 行写作 `u.low ← min{u.low, v.low}`，第 21 行写作 `u.low ← min{u.low, v.d}`，两处写法不同，已逐字核对与扫描件一致，不是转写错误。',
    ],
  },
  {
    kind: 'p',
    text: '本节涉及的思考题题号与解答标记（照原样转写）：印刷页 47 的思考题 4.1–4.8 无标记，4.9 印有「◆」；印刷页 48 的 4.10 印有「◇◆」、4.11–4.13 无标记；印刷页 49 的 4.14 印有「◆」；印刷页 51 的 4.15 印有「◆」；印刷页 52 的 4.16 印有「◇◆」。',
    source: { tag: 'textbook', page: 47, verified: false },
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
    '先猜一个再验证：在图 4.2 里，把顶点 $v_5$ 删掉，图还连通吗？把 $v_2$ 删掉呢？把边 $v_5$–$v_2$、$v_5$–$v_6$ 删掉呢？三个都试一遍，你会得到一个有点意外的结论：这张图其实可以拆成 4 个「再也拆不动」的连通子图，而且它们彼此只靠一两个顶点粘在一起。',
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
    '同样的问题换成删边：在图 4.6 上让 v1 与 v5 断开，最少要关掉几条航线？注意相邻的 v1 与 v2 这次是可以分开的——删掉一条边就行。',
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
  source: { tag: 'original' },
};

const LAB_4_2_KAPPA: LabSpec = {
  id: 'lab-4-2-kappa',
  kind: 'algo-player',
  title: '整张图的 κ 与 κ′',
  question: '换一张图算总账：图 4.5 的点连通度和边连通度各是多少？和最小度比较一下。',
  graph: G_4_5,
  allowed: ALLOWED,
  params: {
    algorithm: 'vertex-connectivity',
    variants: [
      { label: '图 4.5 的点连通度 κ', graph: G_4_5, algorithm: 'vertex-connectivity' },
      { label: '图 4.5 的边连通度 κ′', graph: G_4_5, algorithm: 'edge-connectivity' },
      { label: '图 4.6 的点连通度 κ', graph: G_4_6, algorithm: 'vertex-connectivity' },
      { label: '图 4.6 的边连通度 κ′', graph: G_4_6, algorithm: 'edge-connectivity' },
    ],
  },
  algorithmId: 'algo-4-2',
  source: { tag: 'original' },
};

const LAB_4_2_COMPARE: LabSpec = {
  id: 'lab-4-2-compare',
  kind: 'compare-runs',
  title: 'κ 与 κ′ 并排对照',
  question: '同一张图上并排跑 κ 与 κ′：图 4.5 满足 κ < κ′ = δ，图 4.6 满足 κ = κ′ = δ。定理 4.6 说 κ ≤ κ′ ≤ δ，三种大小关系都能出现吗？',
  graph: G_4_5,
  allowed: ALLOWED,
  params: { algorithms: ['vertex-connectivity', 'edge-connectivity'] },
  source: { tag: 'original' },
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
  source: { tag: 'original' },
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
        '正确（思考题 4.18、4.19）。从完全图里删掉任何顶点集，剩下的仍是完全图或平凡图，连通分支数不变。',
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
    '「极小」看子集，「最小」看规模；两者在图 4.5 上都有反例。',
    '完全图是个极端：删什么都还连通，所以它连点割集都没有。',
    '定理 4.6 给出 κ ≤ κ′ ≤ δ；推论 4.1 把 k 连通翻译成「k 条不相交的路」。',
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
    '先看结构：左右各一个三角形，中间靠两条边连起来。',
    '断掉左边三角形通向中间的任意两条边，图就散了，所以 κ′ ≤ 2。',
    '有没有只断 1 条边就散的办法？注意每个顶点的度都是 3，断 1 条边后每个顶点的度至少是 2，而每个三角形内部仍然连通。',
  ],
  solution:
    'κ′ = 2。删掉 $\\{1\\text{–}5, 2\\text{–}6\\}$ 这两条边后，左右两个三角形完全分开，所以 κ′ ≤ 2；而删掉任意 1 条边后图仍连通（左右两侧各剩下至少一条跨边），所以 κ′ = 2。注意最小度 δ = 3，于是 κ′ = 2 < δ = 3——定理 4.6 的第二个不等号可以严格成立。',
  source: { tag: 'original' },
};

const EX_4_2_C: Exercise = {
  id: 'ex-4-2-c',
  kind: 'transfer',
  level: 2,
  prompt:
    '（改编自教材练习 4.6）当前整个航线网络的城市容错系数为 p。若新增一座城市，并与其他任意 p 座城市开通直飞航线，则整个航线网络的城市容错系数如何变化？',
  options: [
    {
      text: '保持为 p',
      correct: true,
      explain:
        '正确。新城市与 p 座城市直飞：删掉任意 p − 1 座城市后，至少还剩一座与新城市直飞的城市，新城市不会孤立，所以城市容错系数不会低于 p；删掉那 p 座与它直飞的城市，新城市就孤立了，所以也不会高于 p。',
    },
    {
      text: '提高到 p + 1',
      explain:
        '不对。新城市只连了 p 座城市，把这 p 座关掉，新城市立刻成为孤立点，所以容错系数不可能超过 p。',
    },
    {
      text: '降为 p − 1',
      explain:
        '不对。删掉任意 p − 1 座城市后，新城市至少还剩一个直飞邻居，航线网络仍然连通。',
    },
    {
      text: '与 p 无关，取决于新城市的度数',
      explain: '不对。新城市的度数恰好是 p，这正好把容错系数钉在 p 上。',
    },
  ],
  hints: [
    '「城市容错系数为 p」就是点连通度 κ = p。',
    '要证明「不低于 p」：任取 p − 1 座被关闭的城市，看新城市还有没有直飞邻居。',
    '要证明「不高于 p」：把那 p 座与新城市直飞的城市全部关掉。',
  ],
  solution:
    '保持为 p。下界：关闭任意 p − 1 座城市后，与新城市直飞的 p 座城市里至少还剩 1 座，新城市仍与网络连通，而原有的城市之间本来就能承受 p − 1 次关闭，所以整个网络仍连通，κ ≥ p。上界：把那 p 座与新城市直飞的城市全部关闭，新城市成为孤立点，κ ≤ p。所以城市容错系数仍为 p。',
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
    oneLine: '「删几个点能分开」=「最多有几条不相交的路」。',
    tags: ['门格尔定理', '连通度'],
  },
];

const CHEATSHEET: CheatRow[] = [
  {
    item: '块',
    condition: '极大的没有割点的连通子图；等价于阶至少为 3 的 2 连通图',
    algorithm: 'DFSBlk（算法 4.1）',
    complexity: 'O(n+m)',
    pitfall: '漏掉「极大」会得到一堆子图；孤立点算一个块（无边的块）。',
  },
  {
    item: '割点',
    condition: '删掉它图不连通 ⇔ 至少 2 个块含它（定理 4.3）',
    algorithm: 'DFS 的 low 值判定',
    complexity: 'O(n+m)',
    pitfall: 'DFS 的根要「至少 2 个孩子」才是割点，单孩子的根不是。',
  },
  {
    item: 'DFSBlk 的结束输出',
    condition: '算法结束时栈 S 必然还剩一个块（出发点所在的块）',
    algorithm: '主过程末尾补一行输出',
    complexity: 'O(n+m)',
    pitfall: '教材原书写成「若出发点不是割点」，该条件多余，已按勘误修正。',
  },
  {
    item: '点割集 / 边割集',
    condition: '删掉后连通分支数变多；极小 = 真子集都不是割集，最小 = 规模最小',
    algorithm: '枚举或最大流',
    complexity: 'O(n^3(n+m))',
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
    condition: '使 u、v 不连通至少要删的顶点数 = 两两无公共内顶点的 u–v 路的最大条数',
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
      '[[cor-4-1|推论 4.1]] / [[cor-4-2|推论 4.2]]：$k$ 连通 $\\Leftrightarrow$ 任意两点至少 $k$ 条无公共内顶点的路；$k$ 边连通 $\\Leftrightarrow$ 至少 $k$ 条无公共边的路。',
      '[[thm-4-9|定理 4.9]]：$k$ 连通图中任意 $k$ 个顶点同在一个圈上；$k\\geqslant 2$ 不能省（$K_2$ 是 1 连通图却不含圈）。',
      '[[algo-4-2|算法]]：教材只把最小点割／最小边割归约成最大流（具体算法留到第 7 章），本讲义补了可直接运行的「拆点 + 最大流」实现。',
      '易错：把「块」与「2 连通图」等同——$K_2$ 是块却只 1 连通；把「没有割边」当成「是块」——两个三角形共用一个顶点的 8 字形图没有割边，却有割点。',
    ],
  },
  {
    kind: 'p',
    text: '4.1 节把「没有割点的连通子图」挑出来了，但块与块之间的连通强度并不相同：图 4.5 的块断 1 个顶点就散，图 4.6 的块要断 2 个顶点才散。要把「连通强度」量化，就要问：为使图不连通，至少要删掉几个顶点、几条边？先在图 4.6 上自己试一次。',
    source: { tag: 'supplement' },
  },
  {
    kind: 'callout',
    tone: 'tip',
    title: '本节路线',
    items: [
      '**4.2.1 理论**：点割集 → 点连通度 $\\kappa$ → 边割集 → 边连通度 $\\kappa\'$ → 定理 4.6（$\\kappa\\le\\kappa\'\\le\\delta$）→ 门格尔定理（定理 4.7、4.8）及其推论 → 定理 4.9。',
      '**4.2.2 算法**：教材只给出一段文字（归约为最大流，具体算法留到第 7 章）；本讲义补上一个可以直接运行的「拆点 + 最大流」实现，并配 5 个互动实验。',
      '本节范围内教材没有勘误条目，但有 2 处「未核实」事项，见本节末尾的提示框。',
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
      '「极小」和「最小」不是一回事：极小是「不能再删」，最小是「规模最小」。在图 4.5 中，$\\{v_4,v_5\\}$ 是极小点割集但不是最小点割集（$\\{v_3\\}$ 才是）。另外，完全图没有点割集——删掉任何顶点集后剩下的仍是完全图或平凡图，连通分支数不变，所以「每个图都有最小点割集」并不成立。',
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
      '定义里的「或成为平凡图」不能省：完全图 $K_n$ 删掉任何 $n-2$ 个顶点后剩下的仍是 $K_2$（连通），只有删到只剩 1 个顶点才满足「不连通或成为平凡图」，所以 $\\kappa(K_n)=n-1$ 而不是 $n$。另外，不连通图的连通度是 0（一个顶点都不用删）；平凡图 $K_1$ 的连通度也是 0，所以它是连通图却不是 1 连通图。',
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
    marks: { vertices: { v2: ['cut'], v7: ['cut'] } },
    note: '教材用这张图说明：$\\{v_2,v_7\\}$ 是最小点割集；$\\{e_1,e_4,e_8\\}$ 是边割集但不是极小的；$\\{e_3,e_7,e_{10}\\}$ 是极小边割集但不是最小的；$\\{e_1,e_8\\}$ 是最小边割集。本站实测：$\\kappa=2$、$\\kappa\'=2$、$\\delta=2$，大小为 2 的最小点割集共有 5 个。',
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
      '完全图 $K_n$（$n\\ge 2$）的边连通度是 $n-1$：要孤立一个顶点至少要删掉它的 $n-1$ 条边，而删掉少于 $n-1$ 条边后图仍然连通。不连通图的边连通度是 0；平凡图的边连通度按定义也是 0——它本来就已经是平凡图。',
    source: { tag: 'textbook', page: 54 },
  },
  {
    kind: 'p',
    text: '教材在印刷页 53–54 给出的思考题，答案大多可以直接从定义读出：彼得森图的一个最小点割集可以取它的任意 3 个邻点，$\\kappa=3$（思考题 4.17、4.21）；完全图的最小点割集不存在（4.19），树的最小点割集是任一非叶顶点（4.20）；完全图 $K_n$ 的连通度是 $n-1$（4.23），不连通图的连通度是 0（4.24）。思考题 4.25 问「1 连通图一定是连通图吗？反之呢？」——按定义 $\\kappa(G)\\ge 1$ 等价于「$G$ 连通且不是平凡图」，所以 1 连通图一定连通，而连通图不一定是 1 连通图（$K_1$ 就是反例）。思考题 4.26：2 连通图一定是块（阶至少为 3 的块就是 2 连通图），反之不成立——$K_2$ 是块，却只有 1 连通。思考题 4.27：从 $k$ 连通图中删除任意 $k-1$ 个顶点，剩余图一定连通，这是定义的直接改写。边连通度一侧完全平行：彼得森图的边连通度是 3（4.32），完全图 $K_n$ 的边连通度是 $n-1$（4.34），不连通图的边连通度是 0（4.35）；思考题 4.37 的反例同样是「8 字形」图——它没有割边、是 2 边连通图，但公共顶点是割点，所以不是块。',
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
    idea: '右边的不等号最容易：孤立一个最小度顶点，只需删掉它关联的 $\\delta(G)$ 条边。左边的不等号要把「删边」翻译成「删点」：一个最小边割把图分成两块，把其中「一个顶点都不连到对面」的那一侧整体删掉，或者取一个连到对面最少的顶点、删掉它和它在对面那一侧的全部邻点，都能得到规模不超过割的点割。',
    proofSource: { tag: 'supplement' },
    proof: [
      {
        text: '先证 $\\kappa\'(G)\\leqslant\\delta(G)$。若 $G$ 不连通，$\\kappa\'(G)=0$ 已经成立。否则取度为 $\\delta(G)$ 的顶点 $x$，删掉与 $x$ 关联的 $\\delta(G)$ 条边，$x$ 成为孤立顶点而图里还有别的顶点，图不再连通。',
        basis: '最小度的定义；边连通度的定义',
      },
      {
        text: '再证 $\\kappa(G)\\leqslant\\kappa\'(G)$。若 $G$ 不连通，两者都是 0。以下设 $G$ 连通且阶至少为 2，取一个最小边割 $F$，$|F|=\\kappa\'(G)$。由 $F$ 的极小性，$G-F$ 恰好分成两个连通分支 $A$ 与 $B$，且 $F$ 中每条边都跨越 $A$ 与 $B$。',
        basis: '最小边割的极小性；删一条边至多让一个分支裂成两个',
      },
      {
        text: '令 $I=\\{v\\in A: v\\text{ 在 }B\\text{ 中没有邻点}\\}$。若 $I\\neq\\varnothing$，取 $T=A\\setminus I$。$G-T$ 的顶点集是 $I\\cup B$，而 $I$ 中的顶点与 $B$ 之间没有边，所以 $G-T$ 不连通，$T$ 是一个点割集。又因为 $T$ 中每个顶点至少有一条边连到 $B$，这些边互不相同且都在 $F$ 中，所以 $|T|\\le|F|=\\kappa\'(G)$。',
        basis: '点割集的定义；$F$ 中每条边都跨越 $A$ 与 $B$',
      },
      {
        text: '若 $I=\\varnothing$，则 $A$ 中每个顶点在 $B$ 中至少有 1 个邻点。取 $a\\in A$ 使它在 $B$ 中的邻点数 $k=|N_B(a)|$ 最小（$k\\ge 1$），令 $T=(A\\setminus\\{a\\})\\cup N_B(a)$。删掉 $T$ 后 $a$ 的邻点全被删掉（$A$ 中其余顶点属于 $T$，$B$ 中的邻点也属于 $T$），所以 $a$ 成为孤立顶点；若 $B\\setminus N_B(a)$ 非空则图不连通，否则 $G-T$ 只剩 $a$ 成为平凡图——两种情形都说明 $T$ 是一个点割集。',
        basis: '点割集的定义；「不连通或成为平凡图」',
      },
      {
        text: '估计 $|T|$：由 $k$ 的最小性，$A$ 中每个顶点在 $B$ 中至少有 $k$ 个邻点，所以 $|F|\\ge |A|\\cdot k$。于是 $|T|=|A|-1+k\\le |A|\\cdot k\\le\\kappa\'(G)$，这里用到了 $(|A|-1)(k-1)\\ge 0$。',
        basis: '最小性的定义；$F$ 中所有边都跨越 $A$ 与 $B$；初等不等式',
      },
      {
        text: '两种情形都有 $\\kappa(G)\\le\\kappa\'(G)$，与第 1 步合起来得到 $\\kappa(G)\\le\\kappa\'(G)\\le\\delta(G)$。',
        basis: '第 1–5 步',
      },
    ],
    necessity:
      '两个不等号都可能严格成立：图 4.5 是 $\\kappa=1<\\kappa\'=2=\\delta$；本节练习 ex-4-2-b 的 3 正则图是 $\\kappa=\\kappa\'=2<\\delta=3$。反之，$K_n$ 上两个不等号都取等（$\\kappa=\\kappa\'=\\delta=n-1$）。',
    figure: {
      graph: G_4_5,
      marks: { vertices: { v3: ['cut'] }, edges: { 'v1-v2': ['bridge'], 'v1-v3': ['bridge'] } },
      caption: '图 4.5：κ = 1 < κ′ = 2 = δ，割点 v3 与最小边割 {v1–v2, v1–v3}。',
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
    problem: '「最少删几个顶点能把 $u$、$v$ 分开」和「最多能找出几条不相交的路」是不是同一件事？',
    statement:
      '对于图 $G=\\langle V,E\\rangle$ 和两个不相邻的顶点 $u,v\\in V$，使 $u$ 和 $v$ 不连通至少需要从 $G$ 中删除的顶点数量等于 $G$ 中两两无公共内顶点的 $u$-$v$ 路的最大数量。',
    source: { tag: 'textbook', page: 55, bookRef: '定理 4.7' },
    idea: '一个方向很直接：$p$ 条两两无公共内顶点的路，每条路上都得删掉一个内顶点才能断开它们，所以「至少要删的顶点数 ≥ $p$」。反方向是门格尔定理的真正难点，标准证明要靠最大流最小割定理（原书留到第 7 章）。',
    proofSource: { tag: 'supplement' },
    proof: [
      {
        text: '记 $p$ 为两两无公共内顶点的 $u$-$v$ 路的最大条数，$s$ 为使 $u$、$v$ 不连通至少要删的顶点数。先证 $p\\le s$：任取 $p$ 条这样的路，任何一个使 $u$、$v$ 不连通的顶点集 $S$ 必须从每条路上取走至少一个内顶点，而各路的内顶点两两不相交，所以 $|S|\\ge p$。',
        basis: '两两无公共内顶点；$S$ 必须打断每一条路',
      },
      {
        text: '再证 $s\\le p$：把每个顶点拆成入点与出点、容量取 1，边对应的弧容量取足够大，得到一个流网络；由最大流最小割定理，网络的最大流值等于最小割容量，而最小割只会割顶点弧，所以它恰好等于 $s$。原书未在本页给出证明，最大流最小割定理留待第 7 章详细讨论，本讲义 4.2.2 节的补充算法正是这个构造。',
        basis: '最大流最小割定理（第 7 章）；4.2.2 节的拆点构造',
      },
    ],
    necessity:
      '「两个不相邻的顶点」这个前提不能省：若 $u$ 与 $v$ 相邻，边 $uv$ 本身就是一条不含内顶点的 $u$-$v$ 路，删掉 $u$ 或 $v$ 都不算「使两者不连通」（删点只算删内顶点），所以相邻点对要改用删边来刻画——这正是定理 4.8 的分工。',
    logicalForm: '充要',
  },
  {
    kind: 'theorem',
    id: 'cor-4-1',
    label: '推论 4.1',
    problem: '怎么把「$k$ 连通」翻译成「路」的语言？',
    statement: '非平凡图 $G$ 是 $k$ 连通图当且仅当 $G$ 中任意两个顶点间存在至少 $k$ 条两两无公共内顶点的路。',
    source: { tag: 'textbook', page: 55, bookRef: '推论 4.1' },
    idea: '（⇐）直接数：删掉少于 $k$ 个顶点最多毁掉其中一部分路，总有一条幸存。（⇒）对不相邻的点对直接用定理 4.7；对相邻的点对，删掉它们之间的那条边再退回 $k-1$ 连通，最后把这条边加回来。',
    proofSource: { tag: 'supplement' },
    proof: [
      {
        text: '（⇐）设任意两点间至少 $k$ 条两两无公共内顶点的路。任取少于 $k$ 个顶点的集合 $S$ 和不在 $S$ 中的两个顶点 $u,v$：每条路至多含 $S$ 中的一个顶点（路两两无公共内顶点），所以 $k$ 条路里至多 $|S|$ 条被 $S$ 打断，至少有一条完全避开 $S$。于是 $G-S$ 仍连通，$\\kappa(G)\\ge k$。',
        basis: 'k 连通图的定义；两两无公共内顶点',
      },
      {
        text: '（⇒）设 $G$ 是 $k$ 连通图。若 $u,v$ 不相邻，由定理 4.7，使 $u$、$v$ 不连通至少要删的顶点数等于两两无公共内顶点的 $u$-$v$ 路的最大条数；又 $\\kappa(G)\\ge k$ 意味着删掉少于 $k$ 个顶点不会使 $u$、$v$ 不连通，所以这个条数至少是 $k$。',
        basis: '定理 4.7；k 连通图的定义',
      },
      {
        text: '若 $u,v$ 相邻，令 $G\'=G-uv$。先说明 $\\kappa(G\')\\ge k-1$：若 $G\'$ 中有大小小于 $k-1$ 的顶点集 $S$ 使 $G\'-S$ 不连通，取其两个分支 $X$、$Y$，则 $G-S$ 中 $X$ 与 $Y$ 之间至多靠边 $uv$ 相连，于是 $S\\cup\\{u\\}$ 在 $G$ 中把 $X$ 与 $Y$ 分开，大小小于 $k$，与 $\\kappa(G)\\ge k$ 矛盾。',
        basis: '点割集的定义；$uv$ 是 $X$ 与 $Y$ 之间唯一的可能连边',
      },
      {
        text: '在 $G\'$ 中 $u$ 与 $v$ 不相邻，由第 2 步（把 $k$ 换成 $k-1$）知 $G\'$ 中至少有 $k-1$ 条两两无公共内顶点的 $u$-$v$ 路；再加上边 $uv$ 本身，就得到 $G$ 中 $k$ 条两两无公共内顶点的 $u$-$v$ 路。',
        basis: '第 2–3 步；边 $uv$ 不含内顶点',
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
        text: '再证 $t\\le q$：把每条边换成一对容量为 1 的反向弧，直接用最大流最小割定理；原书未在本页给出证明，最大流及其算法留待第 7 章。',
        basis: '最大流最小割定理（第 7 章）；4.2.2 节的边版本构造',
      },
    ],
    necessity: '定理 4.8 不要求 $u$、$v$ 不相邻，这一点与定理 4.7 不同：相邻两点间只要删掉边 $uv$ 就分开了，最小边割至少是 1。',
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
        text: '（⇐）设任意两点间至少 $k$ 条两两无公共边的路。删掉少于 $k$ 条边，至多打断其中 $|S\'|$ 条路（每条边只属于一条路），至少有一条幸存，所以删任意 $k-1$ 条边图仍连通，$\\kappa\'(G)\\ge k$。',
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
    idea: '这是定理 4.2 中条件 (3) 的 $k$ 顶点版本：$k=2$ 时它就是「任意两点同在一个圈上」。一般情形需要把门格尔定理用成「扇」的形式（从一个顶点向一个集合连出 $k$ 条无公共内顶点的路），再逐个把剩下的顶点插进圈里。原书本页未给出证明，本讲义点到为止。',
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
    text: '教材在这一小节只给了一段话：如何计算图的点（边）连通度？根据门格尔定理及其推论，这些问题可以转化为如何计算任意两个顶点间无公共内顶点（公共边）的路的最大数量，进而又可归约为最大流问题，采用计算最大流的算法解决。第 7 章会详细讨论最大流及其算法。本讲义据此补上一个可以直接运行的实现。',
    source: { tag: 'supplement', page: 55 },
  },
  {
    kind: 'algorithm',
    id: 'algo-4-2',
    label: '补充算法　拆点 + 最大流求连通度',
    input: '无向简单图 $G=\\langle V,E\\rangle$；求最小点割时还要给出两个不相邻的顶点 $s$、$t$。',
    output: '分离 $s$、$t$ 的最小点割大小（以及最小点割集）；或整张图的 $\\kappa(G)$、$\\kappa\'(G)$。',
    preconditions: [
      '图是无向简单图；',
      '求最小点割时 $s$、$t$ 必须不相邻——相邻两点无法用「删内顶点」分开，程序返回 -1；',
      '完全图没有点割集，$\\kappa(K_n)=n-1$ 需单独处理；不连通图 $\\kappa=\\kappa\'=0$；',
    ],
    invariant:
      '残量网络始终满足「流守恒 + 容量限制」；每次 BFS 找到的增广路都使流值增加（顶点弧容量为 1 时每次恰好增加 1），流值上界是 $n-2$。',
    pseudocode: KAPPA_PSEUDOCODE,
    correctness:
      '把每个顶点拆成 $v_{in}\\to v_{out}$、容量 1，边对应的弧容量取足够大的数 $n$，于是网络的任何一个最小割都不会去割边弧（那要付出 $n$ 的代价，而割掉某个顶点弧只要 1），只能割顶点弧——割掉 $v_{in}\\to v_{out}$ 就等于从原图里删掉顶点 $v$。由最大流最小割定理，最大流值就是分离 $s$、$t$ 的最小点割大小；残量网络中从源可达的 $v_{in}$ 而不可达的 $v_{out}$ 恰好给出最小点割集。边版本把每条边换成一对容量 1 的反向弧，最小割就是最小边割，割里的弧对应被删掉的边。',
    complexity:
      '单位容量下每次 BFS 增广 1，最多增广 $n-2$ 次，单次最大流 $O(n(n+m))$；求 $\\kappa$ 要对每对不相邻顶点各做一次，共 $O(n^2)$ 次，故 $O(n^3(n+m))$；求 $\\kappa\'$ 只需固定一个源点、枚举汇点，共 $O(n)$ 次，故 $O(n^2(n+m))$。空间上网络规模是 $O(n+m)$。',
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
    text: '在图 4.6 中：最小度 $\\delta=2$（例如 $v_1$ 只连 $v_2$、$v_6$）。删掉 $\\{v_2,v_7\\}$ 后，左上只剩 $v_1$ 与 $v_6$、中间只剩 $v_3$ 与 $v_4$ 各自相连，而右侧的 $v_5$、$v_8$ 仍连在一起，图分成两块，所以 $\\kappa\\le 2$；删掉任意一个顶点图仍连通，所以 $\\kappa=2$。删掉边 $\\{e_1,e_8\\}$（即 $v_1$–$v_2$ 与 $v_6$–$v_7$）后，$v_1$、$v_6$ 被切成一块，图不连通，所以 $\\kappa\'\\le 2$；而 $\\kappa\\le\\kappa\'$（定理 4.6）给出 $\\kappa\'\\ge 2$，故 $\\kappa\'=2$。结论：$\\kappa=\\kappa\'=\\delta=2$，这正好是定理 4.6 中三个量都取等的情形。',
    source: { tag: 'supplement' },
    graph: G_4_6,
    marks: {
      vertices: { v2: ['cut'], v7: ['cut'] },
      edges: { 'v1-v2': ['bridge'], 'v6-v7': ['bridge'] },
    },
  },
  {
    kind: 'p',
    text: '教材在本节末留了 5 道练习。练习 4.4、4.5 是同一个模型的两种情形：每座城市恰开通 2 条直飞航线时，整个网络是若干个圈的并（2 正则图），城市容错系数与航线容错系数都是 2；每座城市恰开通 3 条直飞航线时（3 正则图），由定理 4.6 有 $p\\le l\\le 3$，两个系数可以不相等（上面 ex-4-2-b 的图就是 $l=2<3$ 的例子）。练习 4.6 就是本节练习 ex-4-2-c。练习 4.7：关闭一条直飞航线而网络仍连通，说明被关的这条边不是割边，但点连通度可能从 2 降到 1（若它的某个端点因此成为割点），边连通度可能从 2 降到 1（若删掉它之后出现了割边），降低幅度至多为 1。',
    source: { tag: 'supplement' },
  },
  {
    kind: 'callout',
    tone: 'warning',
    title: '未核实事项（本节范围内没有教材勘误条目）',
    items: [
      '**点割集 / 边割集 / 连通度等定义的编号未核实**：印刷页 52–54 的这些定义写在正文段落里，原书没有使用带编号的「定义 4.k」环境，因此本讲义把它们标成「定义」而不写编号。',
      '**印刷页 55 课后练习第一段的编号未核实**：该段（「某国有 n 座城市……」）在扫描件上没有「练习 4.x」标签，本讲义按原样引用、不给它编号。',
      '**菱形标记的含义未核实**：思考题 4.25 印有「◇」、4.39 印有「◇◆」、4.41 印有「◆」，原书在本范围内没有给出文字说明，本讲义只照原样转写。',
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
    '图 4.5 和图 4.6 都没有割点，都是块。但它们一样「结实」吗？在图 4.5 里只删掉 $v_3$ 一个顶点图就散了；在图 4.6 里你要删掉两个顶点（比如 $v_2$ 和 $v_7$）才散。换成删边也一样有讲究。先自己动手：要在图 4.6 上让 $v_1$ 和 $v_5$ 彻底断开，最少要关掉几座「城市」？',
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
  usedBy: [],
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
    '连通只是对图的基本要求。图 4.1 给出连接郑、长、宁、沪四座城市的三种铁路网：（a）是一条 4 个顶点的路，断 1 段铁路就散；（b）是一个 4 阶圈，断 1 段还通、断 2 段就散；（c）是 $K_4$，断 1 段或 2 段都还通。同样是「连通图」，抵御风险的能力却差得很远。这种「连通强度」怎么刻画、怎么计算？本章分两节回答：4.1 节介绍没有割点的连通图——块；4.2 节介绍图的连通度。',
  sections: [sec41, sec42],
  cheatsheet: CHEATSHEET,
};
