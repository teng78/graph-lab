// 第 6 章：赋权图。实现 6.1–6.4 四节。
// 内容来源：《图论与算法》（程龚，清华大学出版社，2024 年 4 月第 1 版第 1 次印刷）印刷页 71–91，
// 逐页转写见 materials/notes/06-ch6.md（唯一事实来源）。
// 本文件中的所有数值结论（最短路、最小生成树、邮递路线、TSP）都已用 materials/scratch/ 下的脚本复核，
// 六个算法的 Python 参考实现也在那里真跑过样例。
import type { Chapter, GraphSpec, Section } from './types';

/** 把图 g 中边 (u, v) 的权改成 w，用来构造「先改权、再猜结果」的实验预设图。 */
function withWeight(g: GraphSpec, u: string, v: string, w: number): GraphSpec {
  return {
    ...g,
    edges: g.edges.map((e) => ((e.u === u && e.v === v) || (e.u === v && e.v === u) ? { ...e, w } : e)),
  };
}

/** 图 6.2（教材印刷页 72）：9 个顶点、14 条边。布局按原书：v₁ 最左，v₃ 左上，v₇ 右上，v₉ 最右。 */
export const G62: GraphSpec = {
  // 顶点按 v₁…v₉ 声明：全源最短路矩阵与距离摘要才会按教材顺序排列（第 i 行 = vᵢ）。
  // 各顶点都带手工坐标，声明顺序不影响图形。
  vertices: [
    { label: 'v1', x: 70, y: 280 },
    { label: 'v2', x: 180, y: 420 },
    { label: 'v3', x: 200, y: 100 },
    { label: 'v4', x: 350, y: 400 },
    { label: 'v5', x: 330, y: 230 },
    { label: 'v6', x: 520, y: 420 },
    { label: 'v7', x: 560, y: 90 },
    { label: 'v8', x: 520, y: 240 },
    { label: 'v9', x: 720, y: 320 },
  ],
  edges: [
    { u: 'v1', v: 'v2', w: 1 },
    { u: 'v1', v: 'v3', w: 3 },
    { u: 'v1', v: 'v5', w: 4 },
    { u: 'v2', v: 'v4', w: 2 },
    { u: 'v3', v: 'v5', w: 2 },
    { u: 'v4', v: 'v5', w: 5 },
    { u: 'v4', v: 'v6', w: 1 },
    { u: 'v4', v: 'v8', w: 4 },
    { u: 'v5', v: 'v7', w: 2 },
    { u: 'v5', v: 'v8', w: 2 },
    { u: 'v6', v: 'v8', w: 3 },
    { u: 'v6', v: 'v9', w: 2 },
    { u: 'v7', v: 'v8', w: 1 },
    { u: 'v8', v: 'v9', w: 2 },
  ],
};

/** 图 6.4（b）（教材印刷页 76）：村村通问题的 K₅，10 条边。 */
export const G64B: GraphSpec = {
  vertices: [
    { label: 'v1', x: 400, y: 80 },
    { label: 'v2', x: 150, y: 250 },
    { label: 'v5', x: 650, y: 250 },
    { label: 'v3', x: 230, y: 450 },
    { label: 'v4', x: 570, y: 450 },
  ],
  edges: [
    { u: 'v1', v: 'v2', w: 5 },
    { u: 'v1', v: 'v3', w: 12 },
    { u: 'v1', v: 'v4', w: 5 },
    { u: 'v1', v: 'v5', w: 5 },
    { u: 'v2', v: 'v3', w: 9 },
    { u: 'v2', v: 'v4', w: 7 },
    { u: 'v2', v: 'v5', w: 8 },
    { u: 'v3', v: 'v4', w: 9 },
    { u: 'v3', v: 'v5', w: 16 },
    { u: 'v4', v: 'v5', w: 8 },
  ],
};

/**
 * 图 6.8（教材印刷页 82）：中国邮递员问题的道路交通图，14 条边。
 * 原图顶点无编号，只有右上角的「邮局」；这里的 A–H、P 是转写时加的位置代号。
 */
export const G68: GraphSpec = {
  vertices: [
    { label: 'A', x: 150, y: 110 },
    { label: 'B', x: 380, y: 90 },
    { label: 'P', x: 620, y: 70 },
    { label: 'C', x: 560, y: 240 },
    { label: 'D', x: 740, y: 300 },
    { label: 'E', x: 90, y: 300 },
    { label: 'F', x: 160, y: 460 },
    { label: 'G', x: 400, y: 470 },
    { label: 'H', x: 640, y: 450 },
  ],
  edges: [
    { u: 'A', v: 'B', w: 2 },
    { u: 'B', v: 'P', w: 2 },
    { u: 'P', v: 'C', w: 1 },
    { u: 'A', v: 'E', w: 3 },
    { u: 'E', v: 'B', w: 4 },
    { u: 'B', v: 'C', w: 2 },
    { u: 'B', v: 'G', w: 5 },
    { u: 'C', v: 'G', w: 4 },
    { u: 'C', v: 'H', w: 3 },
    { u: 'C', v: 'D', w: 2 },
    { u: 'D', v: 'H', w: 2 },
    { u: 'E', v: 'F', w: 1 },
    { u: 'F', v: 'G', w: 2 },
    { u: 'G', v: 'H', w: 1 },
  ],
};

/** 图 6.12（教材印刷页 86）：满足三角不等式的 K₅，10 条边。 */
export const G612: GraphSpec = {
  vertices: [
    { label: 'v1', x: 400, y: 80 },
    { label: 'v2', x: 150, y: 250 },
    { label: 'v5', x: 650, y: 250 },
    { label: 'v3', x: 230, y: 450 },
    { label: 'v4', x: 570, y: 450 },
  ],
  edges: [
    { u: 'v1', v: 'v2', w: 4 },
    { u: 'v1', v: 'v3', w: 9 },
    { u: 'v1', v: 'v4', w: 5 },
    { u: 'v1', v: 'v5', w: 5 },
    { u: 'v2', v: 'v3', w: 6 },
    { u: 'v2', v: 'v4', w: 8 },
    { u: 'v2', v: 'v5', w: 8 },
    { u: 'v3', v: 'v4', w: 5 },
    { u: 'v3', v: 'v5', w: 9 },
    { u: 'v4', v: 'v5', w: 5 },
  ],
};

/**
 * 图 6.11（b）（教材印刷页 85）：旅行商问题的 K₅。
 * 原图中 v₁—v₃、v₃—v₅ 的权为 ∞；本平台的边权必须是有限实数，故这两条边不画，见图注。
 */
const G611B: GraphSpec = {
  vertices: [
    { label: 'v1', x: 400, y: 80 },
    { label: 'v2', x: 150, y: 250 },
    { label: 'v5', x: 650, y: 250 },
    { label: 'v3', x: 230, y: 450 },
    { label: 'v4', x: 570, y: 450 },
  ],
  edges: [
    { u: 'v1', v: 'v2', w: 5 },
    { u: 'v1', v: 'v4', w: 7 },
    { u: 'v1', v: 'v5', w: 5 },
    { u: 'v2', v: 'v3', w: 6 },
    { u: 'v2', v: 'v4', w: 10 },
    { u: 'v2', v: 'v5', w: 8 },
    { u: 'v3', v: 'v4', w: 5 },
    { u: 'v4', v: 'v5', w: 3 },
  ],
};

/** 图 6.10（教材印刷页 84）：图 6.2 的奇度顶点导出图 G^O（K₄）与最小权完美匹配。 */
const G610: GraphSpec = {
  vertices: [
    { label: 'v5', x: 300, y: 130 },
    { label: 'v8', x: 520, y: 130 },
    { label: 'v1', x: 180, y: 420 },
    { label: 'v6', x: 640, y: 420 },
  ],
  edges: [
    { u: 'v1', v: 'v5', w: 4 },
    { u: 'v1', v: 'v8', w: 6 },
    { u: 'v1', v: 'v6', w: 4 },
    { u: 'v5', v: 'v8', w: 2 },
    { u: 'v5', v: 'v6', w: 5 },
    { u: 'v6', v: 'v8', w: 3 },
  ],
};

/** 思考题 6.2 的反例（补充）：含负权边的有向图，无负圈。 */
const G_NEG: GraphSpec = {
  directed: true,
  vertices: [
    { label: 's', x: 120, y: 280 },
    { label: 'b', x: 400, y: 140 },
    { label: 'a', x: 400, y: 420 },
    { label: 'c', x: 680, y: 280 },
  ],
  edges: [
    { u: 's', v: 'a', w: 3 },
    { u: 's', v: 'b', w: 10 },
    { u: 'b', v: 'a', w: -8 },
    { u: 'a', v: 'c', w: 2 },
  ],
};

/** 在 G_NEG 上再加一条 c→b（权 −20），形成权为 −26 的负圈。 */
const G_NEG_CYCLE: GraphSpec = {
  ...G_NEG,
  edges: [...G_NEG.edges, { u: 'c', v: 'b', w: -20 }],
};

/** 6.1 自测图（原创）：7 条边，dist(1,5) = 10。 */
const EX61: GraphSpec = {
  vertices: [
    { label: '1', x: 110, y: 280 },
    { label: '2', x: 300, y: 140 },
    { label: '3', x: 300, y: 420 },
    { label: '4', x: 520, y: 190 },
    { label: '5', x: 700, y: 320 },
  ],
  edges: [
    { u: '1', v: '2', w: 4 },
    { u: '1', v: '3', w: 2 },
    { u: '2', v: '3', w: 1 },
    { u: '2', v: '4', w: 5 },
    { u: '3', v: '4', w: 8 },
    { u: '3', v: '5', w: 10 },
    { u: '4', v: '5', w: 2 },
  ],
};

/** 6.2 自测图（原创）：9 条边，最小生成树权和 11 且唯一。 */
const EX62: GraphSpec = {
  vertices: [
    { label: '1', x: 90, y: 280 },
    { label: '2', x: 270, y: 140 },
    { label: '3', x: 270, y: 420 },
    { label: '4', x: 460, y: 190 },
    { label: '5', x: 600, y: 390 },
    { label: '6', x: 720, y: 230 },
  ],
  edges: [
    { u: '1', v: '2', w: 3 },
    { u: '1', v: '3', w: 5 },
    { u: '1', v: '4', w: 7 },
    { u: '2', v: '3', w: 1 },
    { u: '2', v: '4', w: 4 },
    { u: '3', v: '5', w: 2 },
    { u: '4', v: '5', w: 6 },
    { u: '4', v: '6', w: 2 },
    { u: '5', v: '6', w: 3 },
  ],
};

/** 6.3 自测图（原创）：边权和 18，奇度顶点 {1,2,4,5}，最优邮递路线长 20。 */
const EX63: GraphSpec = {
  vertices: [
    { label: '1', x: 150, y: 140 },
    { label: '2', x: 400, y: 80 },
    { label: '3', x: 650, y: 140 },
    { label: '4', x: 650, y: 420 },
    { label: '5', x: 400, y: 480 },
    { label: '6', x: 150, y: 420 },
  ],
  edges: [
    { u: '1', v: '2', w: 2 },
    { u: '2', v: '3', w: 3 },
    { u: '3', v: '4', w: 2 },
    { u: '4', v: '5', w: 3 },
    { u: '5', v: '6', w: 2 },
    { u: '6', v: '1', w: 4 },
    { u: '1', v: '4', w: 1 },
    { u: '2', v: '5', w: 1 },
  ],
};

/** 6.4 自测图（原创）：满足三角不等式的 K₄，最短哈密尔顿圈长 8，最近邻点（从 1 出发）长 9。 */
const EX64: GraphSpec = {
  vertices: [
    { label: '1', x: 400, y: 90 },
    { label: '2', x: 160, y: 400 },
    { label: '3', x: 400, y: 480 },
    { label: '4', x: 640, y: 400 },
  ],
  edges: [
    { u: '1', v: '2', w: 1 },
    { u: '1', v: '3', w: 2 },
    { u: '1', v: '4', w: 4 },
    { u: '2', v: '3', w: 2 },
    { u: '2', v: '4', w: 3 },
    { u: '3', v: '4', w: 2 },
  ],
};

const ALLOWED = { selfLoops: false, multiEdges: false, negativeWeights: false, disconnected: false };
const ALLOWED_NEG = {
  selfLoops: false,
  multiEdges: false,
  negativeWeights: true,
  disconnected: false,
  directed: true,
};
/** 6.3 节约定允许非简单图，所以邮递员实验允许重边。 */
const ALLOWED_MULTI = { selfLoops: false, multiEdges: true, negativeWeights: false, disconnected: false };

// ---------------------------------------------------------------- Python 参考实现

const DIJKSTRA_PYTHON = `import heapq


def dijkstra(adj, src):
    """adj: {顶点: [(邻点, 权), ...]}；返回 (dist, parent)。
    前提：所有边权非负（教材 p75）。"""
    dist = {v: float('inf') for v in adj}
    parent = {v: None for v in adj}
    dist[src] = 0
    heap = [(0, src)]
    done = set()
    while heap:
        d, v = heapq.heappop(heap)
        if v in done:
            continue
        done.add(v)                      # 相当于 Q ← Q \\ {v}
        for w, wt in adj[v]:
            if dist[w] > dist[v] + wt:   # 第 6 行
                dist[w] = dist[v] + wt   # 第 7 行
                parent[w] = v
                heapq.heappush(heap, (dist[w], w))
    return dist, parent


adj = {
    'v1': [('v2', 1), ('v3', 3), ('v5', 4)],
    'v2': [('v1', 1), ('v4', 2)],
    'v3': [('v1', 3), ('v5', 2)],
    'v4': [('v2', 2), ('v5', 5), ('v6', 1), ('v8', 4)],
    'v5': [('v1', 4), ('v3', 2), ('v4', 5), ('v7', 2), ('v8', 2)],
    'v6': [('v4', 1), ('v8', 3), ('v9', 2)],
    'v7': [('v5', 2), ('v8', 1)],
    'v8': [('v4', 4), ('v5', 2), ('v6', 3), ('v7', 1), ('v9', 2)],
    'v9': [('v6', 2), ('v8', 2)],
}
dist, parent = dijkstra(adj, 'v1')
print([dist[v] for v in sorted(adj)])            # [0, 1, 3, 3, 4, 4, 6, 6, 6]
print(parent['v6'], parent['v8'])                # v4 v5`;

const PRIM_PYTHON = `import heapq


def prim(adj, r):
    """adj: {顶点: [(邻点, 权), ...]}（连通无向赋权图）；返回 (树边列表, 权和)。"""
    mw = {v: float('inf') for v in adj}      # 第 1 行之前：mw 初值 ∞
    parent = {v: None for v in adj}          # parent 初值 null
    mw[r] = 0                                # 第 2 行
    Q = [(0, r)]
    inQ = set(adj)
    tree = []
    while Q and inQ:                         # 第 3 行
        _, v = heapq.heappop(Q)              # 第 4 行：argmin mw
        if v not in inQ:
            continue
        inQ.discard(v)                       # 第 5 行
        if v != r:                           # 第 6 行
            tree.append((parent[v], v, mw[v]))   # 第 7 行
        for w, wt in adj[v]:                 # 第 8 行
            if w in inQ and wt < mw[w]:      # 第 9 行
                mw[w] = wt                   # 第 10 行
                parent[w] = v                # 第 11 行
                heapq.heappush(Q, (wt, w))
    return tree, sum(w for _, _, w in tree)


adj = {
    'v1': [('v2', 5), ('v3', 12), ('v4', 5), ('v5', 5)],
    'v2': [('v1', 5), ('v3', 9), ('v4', 7), ('v5', 8)],
    'v3': [('v1', 12), ('v2', 9), ('v4', 9), ('v5', 16)],
    'v4': [('v1', 5), ('v2', 7), ('v3', 9), ('v5', 8)],
    'v5': [('v1', 5), ('v2', 8), ('v3', 16), ('v4', 8)],
}
tree, total = prim(adj, 'v3')
print(sorted((a, b) for a, b, _ in tree))    # [('v1', 'v2'), ('v1', 'v4'), ('v1', 'v5'), ('v2', 'v3')]
print(total)                                 # 24`;

const KRUSKAL_PYTHON = `def find(p, x):
    while p[x] != x:
        p[x] = p[p[x]]
        x = p[x]
    return x


def kruskal(edges, verts):
    """edges: [(u, v, w)]（无向）；返回 (树边列表, 权和)。连通时即最小生成树。"""
    p = {v: v for v in verts}              # 第 1~2 行：每个顶点一棵树
    T = []
    for u, v, w in sorted(edges, key=lambda e: e[2]):   # 第 3 行
        a, b = find(p, u), find(p, v)     # 第 4 行：查树
        if a != b:
            T.append((u, v, w))            # 第 5 行：输出
            p[a] = b                       # 第 6 行：并树
            if len(T) == len(verts) - 1:
                break
    return T, sum(w for _, _, w in T)


edges = [
    ('v1', 'v2', 5), ('v1', 'v3', 12), ('v1', 'v4', 5), ('v1', 'v5', 5),
    ('v2', 'v3', 9), ('v2', 'v4', 7), ('v2', 'v5', 8),
    ('v3', 'v4', 9), ('v3', 'v5', 16),
    ('v4', 'v5', 8),
]
verts = ['v1', 'v2', 'v3', 'v4', 'v5']
T, total = kruskal(edges, verts)
print(sorted((a, b) for a, b, _ in T))    # [('v1', 'v2'), ('v1', 'v4'), ('v1', 'v5'), ('v2', 'v3')]
print(total)                              # 24`;

const POSTMAN_PYTHON = `from itertools import permutations


def floyd(n, edges):
    """无向赋权图的全源最短路。返回 (距离矩阵 d, 下一跳 nxt)。"""
    INF = float('inf')
    d = [[INF] * n for _ in range(n)]
    nxt = [[None] * n for _ in range(n)]
    for i in range(n):
        d[i][i] = 0
    for u, v, w in edges:
        if w < d[u][v]:
            d[u][v] = d[v][u] = w
            nxt[u][v] = v
            nxt[v][u] = u
    for k in range(n):
        for i in range(n):
            for j in range(n):
                if d[i][k] + d[k][j] < d[i][j]:
                    d[i][j] = d[i][k] + d[k][j]
                    nxt[i][j] = nxt[i][k]
    return d, nxt


def path_between(nxt, a, b):
    """沿 nxt 还原 a→b 的一条最短路。"""
    seq, v = [a], a
    while v != b:
        v = nxt[v][b]
        seq.append(v)
    return seq


def min_weight_perfect_matching(odd, d):
    """穷举所有完美匹配，取权和最小者（教材用花算法变体，这里只做小规模验证）。"""
    best = None
    for perm in permutations(odd):
        pairs = [(perm[i], perm[i + 1]) for i in range(0, len(perm), 2)]
        if any(a > b for a, b in pairs):
            continue
        cost = sum(d[a][b] for a, b in pairs)
        if best is None or cost < best[0]:
            best = (cost, pairs)
    return best


def hierholzer(n, edge_list):
    """edge_list: [(u, v)]（可重边）。返回从顶点 0 出发的欧拉回路。"""
    adj = {v: [] for v in range(n)}
    for i, (u, v) in enumerate(edge_list):
        adj[u].append((v, i))
        adj[v].append((u, i))
    used = [False] * len(edge_list)
    stack, circuit = [0], []
    while stack:
        v = stack[-1]
        while adj[v] and used[adj[v][-1][1]]:
            adj[v].pop()
        if adj[v]:
            w, i = adj[v].pop()
            used[i] = True
            stack.append(w)
        else:
            circuit.append(stack.pop())
    return circuit[::-1]


def chinese_postman(n, edges):
    """埃德蒙兹-约翰逊（算法 6.4）。返回 (欧拉回路, 重复走的边列表)。"""
    d, nxt = floyd(n, edges)
    deg = [0] * n
    for u, v, _ in edges:
        deg[u] += 1
        deg[v] += 1
    odd = [i for i in range(n) if deg[i] % 2 == 1]      # 第 1 行
    dup = []
    if odd:
        _, pairs = min_weight_perfect_matching(odd, d)   # 第 2~3 行
        for a, b in pairs:                               # 第 4 行
            seq = path_between(nxt, a, b)                # 第 5 行
            dup += [(seq[i], seq[i + 1]) for i in range(len(seq) - 1)]   # 第 6 行
    multi = [(u, v) for u, v, _ in edges] + dup
    return hierholzer(n, multi), dup                     # 第 7 行


names = ['v1', 'v2', 'v3', 'v4', 'v5', 'v6', 'v7', 'v8', 'v9']
idx = {v: i for i, v in enumerate(names)}
E = [('v1', 'v2', 1), ('v1', 'v3', 3), ('v1', 'v5', 4), ('v2', 'v4', 2),
     ('v3', 'v5', 2), ('v4', 'v5', 5), ('v4', 'v6', 1), ('v4', 'v8', 4),
     ('v5', 'v7', 2), ('v5', 'v8', 2), ('v6', 'v8', 3), ('v6', 'v9', 2),
     ('v7', 'v8', 1), ('v8', 'v9', 2)]
edges = [(idx[a], idx[b], w) for a, b, w in E]
weight_of = {(min(a, b), max(a, b)): w for a, b, w in edges}

circuit, dup = chinese_postman(9, edges)
print('重复走的边', sorted((names[a], names[b]) for a, b in dup))
print('总代价', sum(weight_of[(min(circuit[i], circuit[i + 1]),
                               max(circuit[i], circuit[i + 1]))]
                   for i in range(len(circuit) - 1)))
print('边数', len(circuit) - 1)`;

const NN_PYTHON = `def nearest_neighbor(n, w, s):
    """w[i][j] 为完全图的边权；返回 (周游顶点序列, 总长度)。"""
    tour = [s]
    left = set(range(n)) - {s}
    while left:                              # 第 5 行
        cur = tour[-1]
        nxt = min(left, key=lambda j: w[cur][j])   # 第 6 行
        tour.append(nxt)                     # 第 7 行
        left.discard(nxt)
    tour.append(s)                           # 第 9 行
    length = sum(w[tour[i]][tour[i + 1]] for i in range(n))
    return tour, length


# 图 6.12（教材 p86）：v1..v5
W = [
    [0, 4, 9, 5, 5],
    [4, 0, 6, 8, 8],
    [9, 6, 0, 5, 9],
    [5, 8, 5, 0, 5],
    [5, 8, 9, 5, 0],
]
for s in range(5):
    tour, length = nearest_neighbor(5, W, s)
    print('v%d' % (s + 1), ['v%d' % (i + 1) for i in tour], length)
# v1 ['v1', 'v2', 'v3', 'v4', 'v5', 'v1'] 25
# v2 ['v2', 'v1', 'v4', 'v3', 'v5', 'v2'] 31
# v3 ['v3', 'v4', 'v1', 'v2', 'v5', 'v3'] 31
# v4 ['v4', 'v1', 'v2', 'v3', 'v5', 'v4'] 29
# v5 ['v5', 'v1', 'v2', 'v3', 'v4', 'v5'] 25`;

const CHRISTOFIDES_PYTHON = `from itertools import permutations


def find(p, x):
    while p[x] != x:
        p[x] = p[p[x]]
        x = p[x]
    return x


def christofides(n, w, edges):
    """克里斯托菲德斯-谢尔久科夫（算法 6.6）。
    w 为完全图的边权矩阵，edges 为全部边 [(u, v)]（u < v）。"""
    # 第 1 步：最小生成树 T
    p = {v: v for v in range(n)}
    T = []
    for u, v in sorted(edges, key=lambda e: w[e[0]][e[1]]):
        a, b = find(p, u), find(p, v)
        if a != b:
            p[a] = b
            T.append((u, v))
    # 第 2 步：T 的奇度顶点集合 V^O
    deg = [0] * n
    for u, v in T:
        deg[u] += 1
        deg[v] += 1
    odd = [v for v in range(n) if deg[v] % 2 == 1]
    # 第 3 步：G[V^O] 上的最小权完美匹配 M（此处穷举，规模小）
    best = None
    for perm in permutations(odd):
        pairs = [(perm[i], perm[i + 1]) for i in range(0, len(perm), 2)]
        if any(a > b for a, b in pairs):
            continue
        cost = sum(w[a][b] for a, b in pairs)
        if best is None or cost < best[0]:
            best = (cost, pairs)
    M = best[1]
    # 第 4 步：T ∪ M 的欧拉回路 C
    multi = [(u, v) for u, v in T + M]
    adj = {v: [] for v in range(n)}
    for i, (u, v) in enumerate(multi):
        adj[u].append((v, i))
        adj[v].append((u, i))
    used = [False] * len(multi)
    stack, C = [0], []
    while stack:
        v = stack[-1]
        while adj[v] and used[adj[v][0][1]]:
            adj[v].pop(0)
        if adj[v]:
            w, i = adj[v].pop(0)
            used[i] = True
            stack.append(w)
        else:
            C.append(stack.pop())
    C = C[::-1]
    # 第 5~6 步：按序输出不重复顶点，再输出起点，得到哈密尔顿圈 H
    seen, H = set(), []
    for v in C:
        if v not in seen:
            seen.add(v)
            H.append(v)
    H.append(H[0])
    return T, odd, M, C, H


def show(seq):
    return ['v%d' % (i + 1) for i in seq]


W = [
    [0, 4, 9, 5, 5],
    [4, 0, 6, 8, 8],
    [9, 6, 0, 5, 9],
    [5, 8, 5, 0, 5],
    [5, 8, 9, 5, 0],
]
# 边表次序决定并列时的取舍，使 T 与图 6.14(a) 一致
E = [(0, 1), (0, 3), (2, 3), (3, 4), (0, 4),
     (1, 2), (1, 3), (1, 4), (0, 2), (2, 4)]
T, odd, M, C, H = christofides(5, W, E)
print('T', sorted((a + 1, b + 1) for a, b in T), sum(W[a][b] for a, b in T))   # 19
print('V^O', [v + 1 for v in odd])                                            # [2, 3, 4, 5]
print('M', sorted((a + 1, b + 1) for a, b in M), sum(W[a][b] for a, b in M))   # 11
print('C', show(C), sum(W[C[i]][C[i + 1]] for i in range(len(C) - 1)))         # 30
print('H', show(H), sum(W[H[i]][H[i + 1]] for i in range(len(H) - 1)))         # 25`;

// ---------------------------------------------------------------- 6.1 赋权图和距离

const sec61: Section = {
  id: 'sec-6-1',
  chapter: 6,
  number: '6.1',
  title: '赋权图和距离',
  page: 72,
  opening:
    '给边加上权之后，「最短」就不再等于「边数最少」。先把图 6.2 里一条边的权改掉，猜一猜某个顶点的距离会不会变，再去看迪杰斯特拉算法为什么必须要求边权非负。',
  subsections: [
    { number: '6.1.1', title: '理论：赋权图、赋权长度与距离', page: 72 },
    { number: '6.1.2', title: '算法：迪杰斯特拉算法', page: 73 },
  ],
  blocks: [
    {
      kind: 'callout',
      tone: 'tip',
      title: '考点速览',
      items: [
        '长度与距离分开记：**长度**属于一条路线，等于它经过的边的权之和（[[def-weighted-length]]）；**距离**属于一对顶点，等于两点间最短路的长度。图 6.2 中路 $v_1,v_5,v_8,v_6$ 长 9，而 $\\operatorname{dist}(v_1,v_6)=4$（路 $v_1,v_2,v_4,v_6$）。',
        '表示怎么扩展：$G=\\langle V,E,w\\rangle$ 的 $w$ 只定义在**边**上（[[def-weighted-graph]]）；邻接矩阵用 $\\infty$ 表示不相邻，邻接表内层存二元组 $\\langle v_j,w_{i,j}\\rangle$。',
        '迪杰斯特拉（[[algo-6-1]]）每轮从 $Q$ 中取出 $d$ 最小的顶点并松弛它的邻点；[[thm-6-1]] 保证已从 $Q$ 删除的顶点满足 $v.d=\\operatorname{dist}(u,v)$，所以顶点是按到 $u$ 的距离**从小到大**被确定的。',
        '前提与复杂度：原书印刷页 75 明确「迪杰斯特拉算法只适用于边权非负的赋权图」；二叉堆实现为 $O((n+m)\\log n)$。全源距离用弗洛伊德-沃舍尔 $O(n^3)$，含负权边用贝尔曼-福特（原书只一句话提及，未给伪代码）。',
        '距离也满足三角不等式：连通且边权非负时 $\\operatorname{dist}(u,v)+\\operatorname{dist}(v,w)\\geqslant \\operatorname{dist}(u,w)$（[[prop-6-1-dist-triangle]]，公式 (6.2)）。',
        '易错：$d$ 的初值 $\\infty$ 表示「尚未到达」，不是「距离很大」，与 $u$ 不连通的顶点保持 $\\infty$；按勘误，$d$ 表示「当前最短路的长度」，原书印刷页 73 的「之间的距离」已改成这一表述。',
        '易错：负权边会让已被「确定」的顶点 $d$ 偏大——思考题 6.2 的例子里算法把 $c$ 算成 5，真实距离是 4。',
        '易错：无向图里一条权 $w<0$ 的边自己就构成权为 $2w<0$ 的负圈，所以负权边只会出现在**有向图**里。',
      ],
    },
    {
      kind: 'p',
      text: '本节按五步走：① 先改一条边的权、猜一次距离 → ② 把赋权图、赋权长度、距离这些术语重新定义清楚 → ③ 逐行读算法 6.1，并弄清它为什么要求边权非负 → ④ 在含负权边的图上亲手验证「前提不成立时算法会算错」 → ⑤ 换一张图自测。',
      source: { tag: 'supplement' },
    },
    {
      kind: 'callout',
      tone: 'tip',
      title: '先猜再验证',
      text: '下面的实验有三个预设图。**先不要点播放**：凭直觉猜「把 v₁–v₂ 的权由 1 改成 5 之后，v₁ 到 v₉ 的距离会变成多少」，再切到第二个预设图看结论摘要。第三个预设图故意放了一条负权边，它会让你看到算法**拒绝运行**——这正是本节最该记住的前提。',
    },
    {
      kind: 'lab',
      lab: {
        id: 'lab-6-1-guess',
        kind: 'algo-player',
        title: '① 先猜：改一条边的权，距离会变吗',
        question:
          '在原图（图 6.2）上，从 v₁ 出发运行迪杰斯特拉算法，v₉ 的距离是 6。切换到「v₁–v₂ 权 1→5」，先猜 v₉ 的距离变成多少、哪些顶点的距离会变，再播放验证；最后切到「含负权边」，看算法在负权边上的反应。',
        graph: G62,
        allowed: ALLOWED,
        start: 'v1',
        params: {
          algorithm: 'dijkstra',
          variants: [
            { label: '原图（图 6.2）', graph: G62, start: 'v1' },
            { label: 'v₁–v₂ 权 1→5', graph: withWeight(G62, 'v1', 'v2', 5), start: 'v1' },
            { label: '含负权边（前提不成立）', graph: G_NEG, start: 's' },
          ],
        },
        source: { tag: 'original' },
      },
    },
    {
      kind: 'heading',
      level: 3,
      text: '定义与表示',
      anchor: 'sec-6-1-def',
    },
    {
      kind: 'p',
      text: '图的顶点和边都可以赋有权，本章讨论的是边赋有权的图。在赋权图中，随着权的引入，长度和距离等术语的定义随之变化；可以扩展第 2 章中相关术语的定义，通过迪杰斯特拉算法计算赋权图中的距离。',
      source: { tag: 'textbook', page: 72 },
    },
    {
      kind: 'definition',
      id: 'def-weighted-graph',
      label: '定义 赋权图（weighted graph）',
      text: '**赋权图**是一个三元组，记作 $G=\\langle V,E,w\\rangle$，其中 $V$ 是顶点的有限集合，$E$ 是边的有限集合，$w:E\\mapsto \\mathbf{R}$ 是**赋权函数**（weight function），定义域是边集 $E$、值域是实数集 $\\mathbf{R}$，$w(e)$ 称作边 $e$ 的**权**（weight）。例如图 6.2 中边 $(v_1,v_2)$ 的权为 1，边 $(v_1,v_3)$ 的权为 3。',
      counterexample:
        '别把「权」当成「顶点的属性」：本章的 $w$ 只定义在**边**上。图 6.1（b）那种「顶点带性别、年龄」的网络是更一般的**网络**，只有当属性值是数值时才叫权，而且本章只讨论边赋权的情形。',
      source: { tag: 'textbook', page: 72, bookRef: '定义（原书无编号）' },
    },
    {
      kind: 'p',
      text: '赋权图可以扩展邻接矩阵与邻接表。邻接矩阵的第 $i$ 行第 $j$ 列元素 $A_{i,j}$ 表示边 $(v_i,v_j)$ 的权，同时引入一种特殊数值（例如 $\\infty$）表示 $v_i$ 与 $v_j$ 不相邻；关联矩阵可以采用类似方式扩展。邻接表则把每个顶点 $v_i$ 的内层列表里的每个邻点 $v_j$ 扩展为二元组 $\\langle v_j,w_{i,j}\\rangle$，其中 $w_{i,j}$ 是边 $(v_i,v_j)$ 的权。',
      source: { tag: 'textbook', page: 72 },
    },
    {
      kind: 'formula',
      tex: `\\begin{pmatrix}
\\infty & 1 & 3 & \\infty & 4 & \\infty & \\infty & \\infty & \\infty \\\\
1 & \\infty & \\infty & 2 & \\infty & \\infty & \\infty & \\infty & \\infty \\\\
3 & \\infty & \\infty & \\infty & 2 & \\infty & \\infty & \\infty & \\infty \\\\
\\infty & 2 & \\infty & \\infty & 5 & 1 & \\infty & 4 & \\infty \\\\
4 & \\infty & 2 & 5 & \\infty & \\infty & 2 & 2 & \\infty \\\\
\\infty & \\infty & \\infty & 1 & \\infty & \\infty & \\infty & 3 & 2 \\\\
\\infty & \\infty & \\infty & \\infty & 2 & \\infty & \\infty & 1 & \\infty \\\\
\\infty & \\infty & \\infty & 4 & 2 & 3 & 1 & \\infty & 2 \\\\
\\infty & \\infty & \\infty & \\infty & \\infty & 2 & \\infty & 2 & \\infty
\\end{pmatrix}`,
      label: '公式 (6.1)：图 6.2 的邻接矩阵（行列顺序 v₁…v₉）',
      source: { tag: 'textbook', page: 72, bookRef: '公式 (6.1)' },
    },
    {
      kind: 'table',
      caption: '表 6.1　图 6.2 所示的赋权图的邻接表',
      headers: ['顶点', '⟨邻点, 边权⟩ 列表'],
      rows: [
        ['v₁', '⟨v₂, 1⟩, ⟨v₃, 3⟩, ⟨v₅, 4⟩'],
        ['v₂', '⟨v₁, 1⟩, ⟨v₄, 2⟩'],
        ['v₃', '⟨v₁, 3⟩, ⟨v₅, 2⟩'],
        ['v₄', '⟨v₂, 2⟩, ⟨v₅, 5⟩, ⟨v₆, 1⟩, ⟨v₈, 4⟩'],
        ['v₅', '⟨v₁, 4⟩, ⟨v₃, 2⟩, ⟨v₄, 5⟩, ⟨v₇, 2⟩, ⟨v₈, 2⟩'],
        ['v₆', '⟨v₄, 1⟩, ⟨v₈, 3⟩, ⟨v₉, 2⟩'],
        ['v₇', '⟨v₅, 2⟩, ⟨v₈, 1⟩'],
        ['v₈', '⟨v₄, 4⟩, ⟨v₅, 2⟩, ⟨v₆, 3⟩, ⟨v₇, 1⟩, ⟨v₉, 2⟩'],
        ['v₉', '⟨v₆, 2⟩, ⟨v₈, 2⟩'],
      ],
      source: { tag: 'textbook', page: 73, bookRef: '表 6.1' },
    },
    {
      kind: 'definition',
      id: 'def-weighted-length',
      label: '定义 赋权长度（weighted length）／长度',
      text: '在赋权图中，路线经过的边的权之和称作这条路线的**赋权长度**（weighted length），简称**长度**。基于这个扩展后的长度定义，可以相应扩展 2.3.1 节最短路、距离、离心率、中心点、半径、中心、边缘点、直径等术语的定义。',
      counterexample:
        '在图 6.2 中，路 $v_1,v_5,v_8,v_6$ 的长度是 $4+2+3=9$，它**不是** $v_1$ 与 $v_6$ 间的最短路；路 $v_1,v_2,v_4,v_6$ 的长度是 $1+2+1=4$，它才是最短路。两条路经过的边数不同，权一加进来，「边数最少」和「长度最短」就彻底分家了。',
      source: { tag: 'textbook', page: 73, bookRef: '定义（原书无编号）' },
    },
    {
      kind: 'figure',
      id: 'fig-6-2',
      caption: '图 6.2　赋权图（按原书重绘）。橙色虚线标出长度为 4 的最短 v₁–v₆ 路 v₁–v₂–v₄–v₆。',
      source: { tag: 'textbook', page: 72, bookRef: '图 6.2' },
      graph: G62,
      marks: {
        vertices: { v1: ['source'], v6: ['sink'], v2: ['path'], v4: ['path'] },
        edges: { 'v1-v2': ['path'], 'v2-v4': ['path'], 'v4-v6': ['path'] },
      },
      note: '权值标注在各边中点；原书图 6.2 的 14 条边与公式 (6.1)、表 6.1 完全一致。',
    },
    {
      kind: 'theorem',
      id: 'prop-6-1-dist-triangle',
      label: '性质 距离的三角不等式（公式 6.2）',
      problem: '把「长度」换成「距离」之后，第 2 章里那条「绕路不会更近」的直觉还成立吗？',
      statement:
        '对于**连通**且**边权非负**的赋权图 $G=\\langle V,E,w\\rangle$，距离函数 $\\operatorname{dist}$ 满足三角不等式：$\\forall u,v,w\\in V$，$\\operatorname{dist}(u,v)+\\operatorname{dist}(v,w)\\geqslant \\operatorname{dist}(u,w)$。原书以思考题 6.1（♢）的形式提出该问题，并在正文印出公式 (6.2)。',
      idea: '把一条最短的 $u$-$w$ 路和一条最短的 $u$-$v$ 路、一条最短的 $v$-$w$ 路接起来，就得到一条 $u$-$w$ 路线；距离是最短路的长度，自然不超过任何一条 $u$-$w$ 路线。',
      proof: [
        {
          text: '取一条最短 $u$-$v$ 路 $P_1$ 和一条最短 $v$-$w$ 路 $P_2$，把它们首尾相接，得到一条 $u$-$w$ 路线 $P$。',
          basis: '赋权长度的定义（把经过的边的权相加）',
        },
        {
          text: '路线 $P$ 的长度等于 $P_1$ 与 $P_2$ 的长度之和，即 $\\operatorname{dist}(u,v)+\\operatorname{dist}(v,w)$。',
          basis: '赋权长度的可加性',
        },
        {
          text: '由距离的定义，$\\operatorname{dist}(u,w)$ 是所有 $u$-$w$ 路中最短的长度，所以它不超过 $P$ 的长度，公式 (6.2) 成立。',
          basis: '距离的定义',
        },
      ],
      proofSource: { tag: 'supplement' },
      necessity:
        '前提「边权非负」不能去掉：一旦图中有负圈，$\\operatorname{dist}$ 可以是 $-\\infty$（绕负圈任意多圈），三角不等式里的三个量就没有意义了。这也是本节后面强调迪杰斯特拉算法前提的原因。',
      source: { tag: 'textbook', page: 73, bookRef: '思考题 6.1、公式 (6.2)' },
    },
    {
      kind: 'heading',
      level: 3,
      text: '算法 6.1：迪杰斯特拉算法',
      anchor: 'sec-6-1-algo',
    },
    {
      kind: 'p',
      text: '在赋权图中，如何计算两个顶点间的距离？如何计算一个顶点和赋权图中所有顶点间的距离？这两个问题可以基于同一算法解决，称作**迪杰斯特拉算法**（Dijkstra\'s algorithm）。该算法逐步计算一个顶点和其他所有顶点的距离，每步按从近到远的顺序计算一个顶点。',
      source: { tag: 'textbook', page: 73 },
    },
    {
      kind: 'callout',
      tone: 'intuition',
      title: '人物',
      text: '迪杰斯特拉（Edsger Wybe Dijkstra），1930 年出生于荷兰。由于对高级程序语言 ALGOL 的首要贡献，以及在编程语言的结构、表示、实现方面的重大贡献，他于 1972 年获得图灵奖。',
    },
    {
      kind: 'algorithm',
      id: 'algo-6-1',
      label: '算法 6.1 迪杰斯特拉算法',
      input:
        '赋权图 $G=\\langle V,E,w\\rangle$，顶点 $u$。初值：$V$ 中所有顶点的 $d$ 初值为 $\\infty$；集合 $Q$ 初值为 $V$。',
      output:
        '运行结束时，和 $u$ 连通的所有顶点的 $d$ 属性值为其和 $u$ 间的距离（$d$ 表示「当前最短路的长度」，见本页勘误）。',
      preconditions: [
        '**所有边权非负**：原书在印刷页 75 明确写出「迪杰斯特拉算法只适用于边权非负的赋权图」。算法 6.1 的输入行本身没有写这条限制，但它是算法正确性的必要前提。',
        '图可以非连通：与 $u$ 不连通的顶点 $d$ 保持 $\\infty$，不会被错误地当成「距离很大」。',
        '若图为有向图，边按有向处理；下面的分析对有向、无向都成立。',
      ],
      invariant:
        '每轮 while 循环条件判定前，已从 $Q$ 中删除的每个顶点 $v$ 都满足 $v.d=\\operatorname{dist}(u,v)$（定理 6.1）。',
      pseudocode: [
        'u.d ← 0;',
        'while Q ≠ ∅ do',
        '│   v ← argmin_{w∈Q} w.d;',
        '│   Q ← Q \\ {v};',
        '│   foreach (v, w) ∈ E do',
        '│   │   if w.d > v.d + w((v, w)) then',
        '│   │   │   w.d ← v.d + w((v, w));',
      ],
      correctness:
        '第 3 行取 $Q$ 中 $d$ 最小的顶点 $v$，第 4 行把它移出 $Q$；第 5–7 行对 $v$ 的每个邻点 $w$ 做一次松弛。正确性由 [[thm-6-1]] 保证：一旦顶点被移出 $Q$，它的 $d$ 就已经是最终距离，之后不会再变小，因此每个顶点只需被「确定」一次。',
      complexity:
        '对于阶为 $n$、边数为 $m$ 的赋权图，若采用基于**二叉堆**的优先队列存储集合 $Q$，从 $V$ 构造 $Q$ 的时间复杂度为 $O(n)$，while 循环的轮数为 $O(n)$，每轮选择并删除顶点 $v$ 为 $O(\\log n)$，所有循环更新 $d$ 并维护 $Q$ 为 $O(m\\log n)$，因此该算法的时间复杂度为 $O((n+m)\\log n)$。',
      storage: '邻接表（每个邻点带边权）；每个顶点记 $d$ 与 $parent$；集合 $Q$ 用二叉堆优先队列实现。',
      python: DIJKSTRA_PYTHON,
      lab: 'lab-6-1-guess',
      source: {
        tag: 'textbook',
        page: 74,
        bookRef: '算法 6.1',
        errata: '印刷页 73 倒数第 4 行「的距离」按勘误改为「当前最短路的长度」',
      },
    },
    {
      kind: 'theorem',
      id: 'thm-6-1',
      label: '定理 6.1',
      problem: '为什么可以「确定」一个顶点就不再管它？',
      statement:
        '迪杰斯特拉算法每轮 while 循环条件判定前，已从集合 $Q$ 中删除的每个顶点 $v$ 满足 $v.d=\\operatorname{dist}(u,v)$。',
      idea: '反证：若被选中的 $v$ 有一条更短的路，在那条路上取第一个还在 $Q$ 里的顶点 $x$，它的 $d$ 早该被更新得更小，与「$v$ 是 $Q$ 中 $d$ 最小者」矛盾。这里用到的正是**边权非负**。',
      proof: [
        {
          text: '对已删除顶点的个数做归纳。初始时已删除集合为空，结论显然成立。',
          basis: '归纳基础',
        },
        {
          text: '设本轮选出的顶点为 $v=\\arg\\min_{w\\in Q}w.d$。反设 $\\operatorname{dist}(u,v)<v.d$，取一条最短 $u$-$v$ 路 $P$。',
          basis: '反证法',
        },
        {
          text: '$u$ 已被删除、$v$ 仍在 $Q$ 中，所以 $P$ 上存在第一个仍在 $Q$ 中的顶点 $x$，它在 $P$ 上的前驱 $y$ 已被删除。',
          basis: '路是首尾相接的顶点序列',
        },
        {
          text: '由归纳假设 $y.d=\\operatorname{dist}(u,y)$；处理 $y$ 时松弛过边 $(y,x)$，故 $x.d\\leqslant y.d+w(y,x)$，也就是不超过 $P$ 的 $u$ 到 $x$ 段长度。',
          basis: '归纳假设与算法第 5–7 行',
        },
        {
          text: '因为所有边权非负，$P$ 的 $u$ 到 $x$ 段长度不超过整条 $P$ 的长度 $\\operatorname{dist}(u,v)$。于是 $x.d\\leqslant \\operatorname{dist}(u,v)<v.d$，与 $v$ 是 $Q$ 中 $d$ 最小的顶点矛盾。',
          basis: '**边权非负**（思考题 6.4 问的正是这一处）',
        },
        {
          text: '所以 $v.d=\\operatorname{dist}(u,v)$，归纳成立。',
          basis: '反证结束',
        },
      ],
      proofSource: { tag: 'supplement' },
      necessity:
        '去掉「边权非负」，第 5 步立刻失效：负权边会让「$P$ 的前缀比整条 $P$ 更长」，于是 $x.d$ 未必小于 $v.d$，$v$ 被删除时 $d$ 还没到位。思考题 6.2 给出的反例在本页下方的警告框里。',
      source: { tag: 'textbook', page: 75, bookRef: '定理 6.1' },
    },
    {
      kind: 'table',
      caption: '图 6.3　迪杰斯特拉算法在图 6.2 上从 v₁ 开始的运行过程（各子图结束时各顶点的 d 属性值）',
      headers: ['子图', 'v₁', 'v₂', 'v₃', 'v₄', 'v₅', 'v₆', 'v₇', 'v₈', 'v₉', '下轮删除'],
      rows: [
        ['(a)', '0', '∞', '∞', '∞', '∞', '∞', '∞', '∞', '∞', 'v₁'],
        ['(b)', '0', '1', '3', '∞', '4', '∞', '∞', '∞', '∞', 'v₂'],
        ['(c)', '0', '1', '3', '3', '4', '∞', '∞', '∞', '∞', 'v₃'],
        ['(d)', '0', '1', '3', '3', '4', '∞', '∞', '∞', '∞', 'v₄'],
        ['(e)', '0', '1', '3', '3', '4', '4', '∞', '7', '∞', 'v₅'],
        ['(f)', '0', '1', '3', '3', '4', '4', '6', '6', '∞', 'v₆'],
        ['(g)', '0', '1', '3', '3', '4', '4', '6', '6', '6', 'v₇'],
        ['(h)', '0', '1', '3', '3', '4', '4', '6', '6', '6', 'v₈'],
        ['(i)', '0', '1', '3', '3', '4', '4', '6', '6', '6', 'v₉'],
        ['(j)', '0', '1', '3', '3', '4', '4', '6', '6', '6', '—（全黑）'],
      ],
      source: { tag: 'textbook', page: 74, bookRef: '图 6.3（(a)–(f) 在印刷页 74，(g)–(j) 在印刷页 75）' },
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: '负权边：算法会「自信地算错」（思考题 6.2）',
      text: '原书思考题 6.2 问：对于含负权边的赋权图，迪杰斯特拉算法运行结束时 $d$ 未必是距离。取有向图 $s\\to a$ 权 3、$s\\to b$ 权 10、$b\\to a$ 权 $-8$、$a\\to c$ 权 2：算法先确定 $a$（$a.d=3$）再确定 $b$，而 $b\\to a$ 这条负边本可以把 $a$ 拉到 $2$，于是 $c$ 被算成 $3+2=5$，真实距离却是 $10-8+2=4$。本平台上的实现会在检测到负权边时**直接拒绝运行**并说明原因，而不是给出一个错误的答案。',
    },
    {
      kind: 'lab',
      lab: {
        id: 'lab-6-1-neg',
        kind: 'algo-player',
        title: '② 负权边：换成贝尔曼-福特算法',
        question:
          '同一张含负权边的有向图交给贝尔曼-福特算法：先看「无负圈」预设图，它应当给出 s:0、a:2、b:10、c:4；再切到「含负圈」预设图，观察算法如何发现负圈并报告结果无意义。',
        graph: G_NEG,
        allowed: ALLOWED_NEG,
        start: 's',
        params: {
          algorithm: 'bellman-ford',
          variants: [
            { label: '无负圈（c.d 应为 4）', graph: G_NEG, start: 's' },
            { label: '含负圈（权 −26）', graph: G_NEG_CYCLE, start: 's' },
          ],
        },
        source: { tag: 'supplement' },
      },
    },
    {
      kind: 'p',
      text: '原书在印刷页 75 的课外阅读框中只写了一句话：对于含负权边的赋权图，可以通过**贝尔曼-福特算法**（Bellman-Ford algorithm）计算距离。在印刷页 76 的课外阅读框中又写道：迪杰斯特拉算法可以计算一个顶点和所有顶点间的距离，若要计算所有顶点间的距离，则可以通过时间复杂度更低的**弗洛伊德-沃舍尔算法**（Floyd-Warshall algorithm）。原书**没有**给出这两个算法的伪代码，也没有给它们算法编号，所以本讲义只说明它们的适用范围，不写伪代码。',
      source: { tag: 'textbook', page: 75, bookRef: '课外阅读（印刷页 75、76）' },
    },
    {
      kind: 'table',
      caption: '三种最短路算法的适用范围（补充；迪杰斯特拉一行来自原书印刷页 75，弗洛伊德-沃舍尔的 O(n³) 来自原书印刷页 84 的复杂度分析）',
      headers: ['算法', '边权前提', '能算什么', '时间复杂度', '什么时候不能用'],
      rows: [
        [
          '迪杰斯特拉（算法 6.1）',
          '**所有边权非负**',
          '单源到所有顶点的距离',
          '$O((n+m)\\log n)$（二叉堆）',
          '有负权边时结果可能错，必须换算法',
        ],
        [
          '贝尔曼-福特',
          '允许负权边；**从起点可达的部分不能有负圈**',
          '单源到所有顶点的距离',
          '$O(nm)$（补充，原书未给）',
          '有负圈时最短路无定义（距离为 $-\\infty$）',
        ],
        [
          '弗洛伊德-沃舍尔',
          '允许负权边；**不能有负圈**',
          '所有顶点两两之间的距离',
          '$O(n^3)$（原书印刷页 84）',
          '有负圈时结果无意义，只能做负圈检测',
        ],
      ],
      source: { tag: 'supplement' },
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: '无向图里的负权边更糟',
      text: '无向图中一条权为 $w<0$ 的边，自己就构成一个权为 $2w<0$ 的「来回」负圈，所以无向图必须全是非负权。负权边只会出现在**有向图**里，这一点在读题时最容易漏掉。',
    },
    {
      kind: 'example',
      id: 'ex-6-1-main',
      label: '例 图 6.2 上从 v₁ 出发运行迪杰斯特拉算法',
      text: '从 $v_1$ 出发：$d(v_1)=0$；第 1 轮确定 $v_1$，松弛得 $d(v_2)=1$、$d(v_3)=3$、$d(v_5)=4$；第 2 轮确定 $v_2$，得 $d(v_4)=3$；第 3 轮确定 $v_3$（$d(v_5)$ 仍为 4）；第 4 轮确定 $v_4$，得 $d(v_6)=4$、$d(v_8)=7$；第 5 轮确定 $v_5$，得 $d(v_7)=6$、$d(v_8)=6$；第 6 轮确定 $v_6$，得 $d(v_9)=6$；随后依次确定 $v_7$、$v_8$、$v_9$。最终距离为 $0,1,3,3,4,4,6,6,6$，与图 6.3 的 (j) 一致。图中粗线是最短路树：$v_1$–$v_2$、$v_1$–$v_3$、$v_2$–$v_4$、$v_1$–$v_5$、$v_4$–$v_6$、$v_5$–$v_7$、$v_5$–$v_8$、$v_6$–$v_9$，树边权和为 17。',
      source: { tag: 'supplement' },
      graph: G62,
      marks: {
        vertices: { v1: ['source'] },
        edges: {
          'v1-v2': ['tree'],
          'v1-v3': ['tree'],
          'v2-v4': ['tree'],
          'v1-v5': ['tree'],
          'v4-v6': ['tree'],
          'v5-v7': ['tree'],
          'v5-v8': ['tree'],
          'v6-v9': ['tree'],
        },
      },
    },
    {
      kind: 'lab',
      lab: {
        id: 'lab-6-1-floyd',
        kind: 'algo-player',
        title: '③ 全部顶点两两之间的距离',
        question:
          '弗洛伊德-沃舍尔算法一次给出所有顶点两两之间的距离矩阵。在图 6.2 上运行它，核对第 1 行是否正好是 6.1 节得到的 $0,1,3,3,4,4,6,6,6$；再切换到含负权边的预设图，看它与迪杰斯特拉的区别。',
        graph: G62,
        allowed: ALLOWED,
        params: {
          algorithm: 'floyd-warshall',
          variants: [
            { label: '图 6.2（非负权）', graph: G62 },
            { label: '含负权边、无负圈', graph: G_NEG },
          ],
        },
        source: { tag: 'supplement' },
      },
    },
    {
      kind: 'heading',
      level: 3,
      text: '自测',
      anchor: 'sec-6-1-quiz',
    },
    {
      kind: 'exercise',
      exercise: {
        id: 'ex-6-1-a',
        kind: 'understand',
        level: 1,
        prompt: '关于赋权图与距离，下列哪些说法正确？（可多选）',
        multi: true,
        options: [
          {
            text: '两点间的距离等于它们之间边数最少的那条路的边数',
            correct: false,
            explain: '不正确。距离是**最短路的长度**，也就是权和最小的那条路；图 6.2 中 $v_1$ 到 $v_6$ 的最短路 $v_1,v_2,v_4,v_6$ 经过 3 条边，长度却是 4。',
          },
          {
            text: '当所有边权都等于 1 时，赋权长度就等于经过的边数，赋权图是第 2 章概念的扩展',
            correct: true,
            explain: '正确。把权全取 1，赋权长度就退化成边数，最短路退化成第 2 章意义下的最短路。',
          },
          {
            text: '迪杰斯特拉算法可以用于任何赋权图',
            correct: false,
            explain: '不正确。原书印刷页 75 明确写着「迪杰斯特拉算法只适用于边权非负的赋权图」。',
          },
          {
            text: '把某条边的权改大之后，某个顶点对的距离可能保持不变',
            correct: true,
            explain: '正确。距离只取决于最短路，只要最短路没有用到那条被改大的边，距离就不变。',
          },
        ],
        hints: ['先回忆距离的定义是「最短路的长度」。', '再回忆算法 6.1 的边权前提。'],
        solution:
          '正确选项是第 2、4 条。距离按权和算，不是按边数算；迪杰斯特拉算法要求边权非负；改大一条不在最短路上的边不会改变距离。',
        source: { tag: 'original' },
      },
    },
    {
      kind: 'exercise',
      exercise: {
        id: 'ex-6-1-b',
        kind: 'derive',
        level: 2,
        prompt: '在下面的赋权图中，从顶点 1 到顶点 5 的距离是多少？请输入一个整数。',
        graph: EX61,
        validator: 'number',
        validatorParams: { expect: 10 },
        hints: [
          '先列出所有从 1 到 5 的简单路，比较长度。',
          '注意边 2–3 的权只有 1，绕一下可能更省。',
        ],
        solution:
          '最短路是 $1,3,2,4,5$，长度为 $2+1+5+2=10$。其他候选：$1,2,4,5$ 为 11，$1,3,5$ 为 12，$1,3,4,5$ 为 12。',
        source: { tag: 'original' },
      },
    },
    {
      kind: 'exercise',
      exercise: {
        id: 'ex-6-1-c',
        kind: 'transfer',
        level: 2,
        prompt: '同一张图，若把边 3–4 的权由 8 改成 1，从顶点 1 到顶点 5 的距离变成多少？请输入一个整数。',
        graph: withWeight(EX61, '3', '4', 1),
        validator: 'number',
        validatorParams: { expect: 5 },
        hints: ['改权之后重新跑一遍最短路。', '新的最短路会用到 3–4 这条边吗？'],
        solution:
          '改权后最短路变成 $1,3,4,5$，长度为 $2+1+2=5$。注意原来的最短路 $1,3,2,4,5$ 长度仍是 10，但已经不是最短的了。',
        source: { tag: 'original' },
      },
    },
    {
      kind: 'heading',
      level: 3,
      text: '复习卡',
      anchor: 'sec-6-1-cards',
    },
    {
      kind: 'cards',
      cards: [
        {
          id: 'card-6-1-1',
          front: '迪杰斯特拉算法的边权前提是什么？去掉它会怎样？',
          back: '要求**所有边权非负**（原书印刷页 75）。有负权边时，「从 $Q$ 中取出的顶点 $d$ 已是最短距离」不再成立，算法会给出偏大的 $d$ 值。',
          oneLine: '边权必须非负，否则定理 6.1 的归纳第 5 步失效。',
          tags: ['迪杰斯特拉', '前提', '易错'],
        },
        {
          id: 'card-6-1-2',
          front: '赋权图里「长度」和「距离」分别指什么？',
          back: '长度 = 一条路线经过的边的权之和；距离 = 两点间**最短路**的长度。图 6.2 中 $v_1$–$v_6$ 的路 $v_1,v_5,v_8,v_6$ 长 9，而距离是 4。',
          oneLine: '长度属于一条路线，距离属于一对顶点。',
          tags: ['赋权长度', '距离'],
        },
        {
          id: 'card-6-1-3',
          front: '含负权边时该用哪个算法？负圈又意味着什么？',
          back: '用贝尔曼-福特算法（原书只在印刷页 75 一句话提及，未给伪代码）。若从起点可达的部分存在负圈，最短路长度是 $-\\infty$，距离无定义。',
          oneLine: '负权边换贝尔曼-福特；负圈让距离失去意义。',
          tags: ['贝尔曼-福特', '负权', '负圈'],
        },
      ],
    },
    {
      kind: 'errata',
      items: [
        {
          page: 73,
          location: '6.1.2 节算法 6.1 说明段第 2 行（该段倒数第 4 行）',
          applicable: true,
          printed: '个顶点的 d 属性是一个实数型变量，表示该顶点和指定顶点 u 之间的距离，初值为 ∞。该',
          corrected: '个顶点的 d 属性是一个实数型变量，表示该顶点和指定顶点 u 间当前最短路的长度，初值为 ∞。该',
          affects: ['本节算法 6.1 的输入/输出说明', '本节定理 6.1 的表述'],
          status: 'verified',
        },
      ],
    },
  ],
  labs: ['lab-6-1-guess', 'lab-6-1-neg', 'lab-6-1-floyd'],
  exercises: ['ex-6-1-a', 'ex-6-1-b', 'ex-6-1-c'],
  cards: ['card-6-1-1', 'card-6-1-2', 'card-6-1-3'],
  requires: [],
  usedBy: ['sec-6-2', 'sec-6-3', 'sec-6-4'],
  terms: [
    { zh: '赋权图', en: 'weighted graph' },
    { zh: '赋权函数', en: 'weight function' },
    { zh: '权', en: 'weight' },
    { zh: '赋权长度', en: 'weighted length', aliases: ['长度'] },
    { zh: '距离', en: 'distance' },
    { zh: '迪杰斯特拉算法', en: "Dijkstra's algorithm", aliases: ['算法 6.1'] },
    { zh: '贝尔曼-福特算法', en: 'Bellman-Ford algorithm' },
    { zh: '弗洛伊德-沃舍尔算法', en: 'Floyd-Warshall algorithm' },
    { zh: '负圈', en: 'negative cycle' },
  ],
};

// ---------------------------------------------------------------- 6.2 最小生成树

const sec62: Section = {
  id: 'sec-6-2',
  chapter: 6,
  number: '6.2',
  title: '最小生成树',
  page: 76,
  opening:
    '要把 5 座村庄连成一片，总里程最短的修法是哪一种？先猜图 6.4（b）的最小生成树权和是多少，再看普里姆和克拉斯克尔两种算法如何各自给出同一个答案。',
  subsections: [
    { number: '6.2.1', title: '理论：最小生成树与唯一性', page: 76 },
    { number: '6.2.2', title: '算法：普里姆算法与克拉斯克尔算法', page: 77 },
  ],
  blocks: [
    {
      kind: 'callout',
      tone: 'tip',
      title: '考点速览',
      items: [
        '最小生成树 = 连通赋权图中**边权和最小**的生成树（[[def-mst]]）；本节约定图连通，因此最小生成树一定存在。图 6.4（b）的最小权和是 24，图 6.5（b）与图 6.5（c）都是最小生成树。',
        '两条判据（[[prop-6-2-cut-cycle]]）：圈中权**严格**最大的边不在任何最小生成树里（思考题 6.7）；极小边割集中权**严格**最小的边在每一棵最小生成树里（思考题 6.8）。',
        '唯一性怎么判：权有并列就可能有多棵（图 6.4（b）里 $v_2$–$v_3$ 与 $v_3$–$v_4$ 权同为 9）；所有边权两两互不相同时最小生成树唯一（练习 6.3）。',
        '普里姆（[[algo-6-2]]）：$mw$ 是该顶点与当前树间最小边权、$parent$ 是这条边在树中的端点，每轮取 $mw$ 最小者并输出 $(v.parent,v)$；不变式见 [[thm-6-2]]，斐波那契堆 $O(m+n\\log n)$，适合稠密图。',
        '克拉斯克尔（[[algo-6-3]]）：边按权从小到大扫描，两端不在同一棵树中才加入（并查集查树/并树）；不变式见 [[thm-6-3]]，$O(m\\log m)$，适合稀疏图。',
        '易错：最小生成树 ≠ 最短路树。图 6.2 上两者都是 8 条边的树，但克拉斯克尔给出的权和是 13，迪杰斯特拉最短路树的树边权和却是 17。',
        '易错：两种算法只保证**权和**最小，输出的具体树取决于起点与权相等边的次序，不能说「算法唯一确定一棵最小生成树」。',
        '易错：圈性质与割性质都要求权严格大于/小于；权相等时换边后权和不变，结论不成立。',
      ],
    },
    {
      kind: 'p',
      text: '本节按五步走：① 先猜权和、再改一条边的权看它怎么变 → ② 把最小生成树的定义和唯一性讲清楚 → ③ 逐行读算法 6.2（普里姆）与算法 6.3（克拉斯克尔） → ④ 把两种算法并排跑一遍 → ⑤ 换一张图自测。',
      source: { tag: 'supplement' },
    },
    {
      kind: 'callout',
      tone: 'tip',
      title: '先猜再验证',
      text: '**不要先点播放。** 图 6.4（b）有 10 条边、5 个顶点，所以任何生成树都是 4 条边。先猜一个权和，再切换到「v₂–v₃ 权 9→4」的预设图，猜猜权和会变成多少。',
    },
    {
      kind: 'lab',
      lab: {
        id: 'lab-6-2-guess',
        kind: 'algo-player',
        title: '① 先猜：最小生成树的权和',
        question:
          '在图 6.4（b）上运行克拉斯克尔算法，结论摘要里会给出树边与权和。切换到「v₂–v₃ 权 9→4」，先猜权和与被选中的边怎么变，再播放验证。',
        graph: G64B,
        allowed: ALLOWED,
        params: {
          algorithm: 'kruskal',
          variants: [
            { label: '原图（图 6.4(b)）', graph: G64B },
            { label: 'v₂–v₃ 权 9→4', graph: withWeight(G64B, 'v2', 'v3', 4) },
          ],
        },
        source: { tag: 'original' },
      },
    },
    {
      kind: 'heading',
      level: 3,
      text: '定义、唯一性与两条判据',
      anchor: 'sec-6-2-def',
    },
    {
      kind: 'p',
      text: '图 6.4（a）呈现了 5 座村庄间可修建公路的里程，需要从中选择修建一些公路，使所有村庄间可以互通，总里程最短是多少？可以用赋权图建模这个问题：把村庄表示为顶点，把两两村庄间的公路里程表示为非负的边权，如图 6.4（b）所示。使所有村庄间可以互通的子图是一个连通的生成子图，公路总里程最短即边权和最小的连通生成子图是一棵生成树，称作「最小生成树」。',
      source: { tag: 'textbook', page: 76 },
    },
    {
      kind: 'figure',
      id: 'fig-6-4b',
      caption: '图 6.4（b）　村村通问题的赋权图（K₅，10 条边，按原书重绘）。原书 (a) 中的 5 座村庄对应关系为 A=v₂、B=v₁、C=v₅、D=v₃、E=v₄。',
      source: { tag: 'textbook', page: 76, bookRef: '图 6.4（b）' },
      graph: G64B,
    },
    {
      kind: 'definition',
      id: 'def-mst',
      label: '定义 最小生成树（minimum spanning tree）',
      text: '对于**连通**赋权图 $G=\\langle V,E,w\\rangle$，边权和最小的生成树称作**最小生成树**（minimum spanning tree）。',
      counterexample:
        '「边权和最小」是相对**所有生成树**而言的，不是「边数最少」也不是「边权都不大」。图 6.4（b）共有 125 棵生成树：图 6.5（a）那棵权和为 29，不是最小生成树；图 6.5（b）和图 6.5（c）权和都是 24，都是最小生成树。',
      source: { tag: 'textbook', page: 76, bookRef: '定义（原书无编号，跨印刷页 76–77）' },
    },
    {
      kind: 'table',
      caption: '图 6.5　图 6.4（b）的三棵生成树（粗实线边为生成树的边）',
      headers: ['子图', '生成树的边', '权和', '是否最小生成树'],
      rows: [
        ['(a)', 'v₁—v₅ (5)、v₂—v₅ (8)、v₂—v₄ (7)、v₂—v₃ (9)', '29', '否'],
        ['(b)', 'v₁—v₂ (5)、v₁—v₅ (5)、v₁—v₄ (5)、v₂—v₃ (9)', '24', '是'],
        ['(c)', 'v₁—v₂ (5)、v₁—v₅ (5)、v₁—v₄ (5)、v₃—v₄ (9)', '24', '是'],
      ],
      source: { tag: 'textbook', page: 77, bookRef: '图 6.5' },
    },
    {
      kind: 'p',
      text: '本节讨论的赋权图都是连通图，因此最小生成树一定存在。',
      source: { tag: 'textbook', page: 77 },
    },
    {
      kind: 'theorem',
      id: 'prop-6-2-cut-cycle',
      label: '性质 割性质与圈性质（补充）',
      problem: '不跑算法，能不能判断某条边「一定在」或「一定不在」最小生成树里？',
      statement:
        '设 $G=\\langle V,E,w\\rangle$ 是连通赋权图。（割性质）若边 $e$ 属于某个**极小边割集** $S\'$ 且 $e$ 的权**严格小于** $S\'$ 中其他所有边的权，则 $e$ 属于 $G$ 的**每一棵**最小生成树。（圈性质）若边 $e$ 在某个圈 $C$ 中且 $e$ 的权**严格大于** $C$ 中其他所有边的权，则 $e$ 不属于任何最小生成树。原书分别以思考题 6.8 和思考题 6.7 的形式提出这两条。',
      idea: '换边论证：拿任意一棵最小生成树，把「该换的边」换进去，权和只会变小或不变，于是原来的树不可能是最小的。',
      proof: [
        {
          text: '（圈性质）设 $T$ 是任意一棵最小生成树，若 $e\\in T$，删去 $e$ 后 $T$ 变成两棵子树，圈 $C$ 上必有另一条边 $f$ 跨过这个割。',
          basis: '圈上任何一条边被删后，圈仍连通',
        },
        {
          text: '把 $f$ 加回来得到另一棵生成树 $T\'=T-e+f$，其权和为 $w(T)-w(e)+w(f)<w(T)$，与 $T$ 最小矛盾。所以 $e$ 不在任何最小生成树里。',
          basis: '$w(f)<w(e)$（圈性质的前提）',
        },
        {
          text: '（割性质）设 $T$ 是任意一棵最小生成树，若 $e\\notin T$，$T$ 中存在唯一的 $u$-$v$ 路（$u,v$ 是 $e$ 的端点），路上必有边 $f$ 属于同一个割集 $S\'$。',
          basis: '树的连通性与唯一路性质',
        },
        {
          text: '$T\'=T-f+e$ 仍是生成树，而 $w(f)>w(e)$，所以 $w(T\')<w(T)$，矛盾。所以 $e$ 属于每一棵最小生成树。',
          basis: '$w(e)<w(f)$（割性质的前提）',
        },
      ],
      proofSource: { tag: 'supplement' },
      necessity:
        '两条性质都要求权**严格**大于/小于。若允许相等，换边后权和不变，最小生成树就可能不唯一——图 6.4（b）里 v₂—v₃ 与 v₃—v₄ 的权同为 9，正因如此才同时存在图 6.5（b）和图 6.5（c）两棵最小生成树。',
      source: { tag: 'supplement', page: 77, bookRef: '思考题 6.7、思考题 6.8' },
    },
    {
      kind: 'callout',
      tone: 'intuition',
      title: '最小生成树唯一吗（思考题 6.6、练习 6.3）',
      text: '不一定。图 6.4（b）就有两棵最小生成树。若所有边的权**两两互不相同**，则由上面的割性质可知最小生成树唯一：任何两个不同生成树的差异会给出权相等的替换边，与「权两两不同」矛盾。原书把「权两两不同时是否唯一」留作练习 6.3。',
    },
    {
      kind: 'heading',
      level: 3,
      text: '算法 6.2：普里姆算法',
      anchor: 'sec-6-2-prim',
    },
    {
      kind: 'p',
      text: '普里姆算法（Prim\'s algorithm）逐步构造最小生成树，每步向当前树增加一条边，并尽可能选择权小的边。',
      source: { tag: 'textbook', page: 77 },
    },
    {
      kind: 'callout',
      tone: 'intuition',
      title: '人物',
      text: '普里姆算法的两位作者：亚尔尼克（Vojtěch Jarník），1897 年出生于奥地利帝国；普里姆（Robert Clay Prim），1921 年出生于美国。',
    },
    {
      kind: 'algorithm',
      id: 'algo-6-2',
      label: '算法 6.2 普里姆算法',
      input:
        '连通赋权图 $G=\\langle V,E,w\\rangle$。初值：所有顶点的 $mw$ 初值为 $\\infty$、$parent$ 初值为 null；集合 $Q$ 初值为 $V$。',
      output: '运行结束时，输出的边组成一棵最小生成树。',
      preconditions: [
        '输入是**连通**赋权图（本节节约定）。若不连通，算法只会得到一个连通分支的生成树。',
        '原书算法 6.2 的输入行**没有**写边权符号限制：普里姆算法的正确性只依赖「权可以比较大小」，边权为负也能正确工作；但 6.3、6.4 节的约定要求非负实数，本节按原书不额外加限制。',
        '起点 $r$ 可以任取，不同起点可能输出不同的最小生成树（权和相同）。',
      ],
      invariant:
        '每轮 while 循环结束后，当前树是 $G$ 的一棵最小生成树的子图（定理 6.2）。',
      pseudocode: [
        'r ← V 中任意一个顶点;',
        'r.mw ← 0;',
        'while Q ≠ ∅ do',
        '│   v ← argmin_{u∈Q} u.mw;',
        '│   Q ← Q \\ {v};',
        '│   if v ≠ r then',
        '│   │   输出 ((v.parent, v));',
        '│   foreach (v, w) ∈ E do',
        '│   │   if w ∈ Q 且 w((v, w)) < w.mw then',
        '│   │   │   w.mw ← w((v, w));',
        '│   │   │   w.parent ← v;',
      ],
      correctness:
        '$mw[w]$ 始终是「$w$ 与当前树之间的最小边权」，$parent[w]$ 是这条边在树中的端点。第 4–5 行取 $mw$ 最小的顶点加入树，第 6–7 行输出对应的边，第 8–11 行用新加入的顶点刷新仍在 $Q$ 中的邻点。正确性由 [[thm-6-2]] 保证。',
      complexity:
        '对于阶为 $n$、边数为 $m$ 的赋权图，若采用基于**斐波那契堆**的优先队列存储 $Q$，构造 $Q$ 为 $O(n)$，while 循环轮数为 $O(n)$，每轮选择并删除顶点为 $O(\\log n)$，所有更新 $mw$、$parent$ 并维护 $Q$ 为 $O(m)$，因此时间复杂度为 $O(m+n\\log n)$。',
      storage: '邻接表；每个顶点记 $mw$ 与 $parent$；集合 $Q$ 用斐波那契堆实现（本站实验用二叉堆）。',
      python: PRIM_PYTHON,
      lab: 'lab-6-2-prim',
      source: { tag: 'textbook', page: 78, bookRef: '算法 6.2' },
    },
    {
      kind: 'theorem',
      id: 'thm-6-2',
      label: '定理 6.2',
      problem: '为什么「每次挑最近的边」不会把树带偏？',
      statement: '普里姆算法每轮 while 循环结束后，当前树是赋权图 $G$ 的一棵最小生成树的子图。',
      idea: '设 $T^*$ 是一棵包含当前树的最小生成树。每轮新加入的边 $e$ 是「横跨当前树与其余顶点」的最小边，若 $T^*$ 不含 $e$，就用割性质把它换进去，权和不会变大。',
      proof: [
        {
          text: '初始时当前树只有顶点 $r$，是任何最小生成树的子图。',
          basis: '归纳基础',
        },
        {
          text: '设当前树为 $T$（已选边集），它是最小生成树 $T^*$ 的子图。本轮取 $v=\\arg\\min_{u\\in Q}u.mw$，把边 $e=(v.parent,v)$ 加入 $T$。',
          basis: '算法第 4–7 行',
        },
        {
          text: '由 $mw$ 的含义，$e$ 是横跨「已加入树的顶点」与「仍在 $Q$ 中的顶点」这个割的最小边。若 $e\\in T^*$，则 $T+e$ 仍是 $T^*$ 的子图。',
          basis: '$mw$ 与 $parent$ 的定义',
        },
        {
          text: '若 $e\\notin T^*$，$T^*$ 中存在唯一的 $v.parent$-$v$ 路，路上必有另一条边 $f$ 横跨同一个割，且 $w(f)\\geqslant w(e)$；令 $T^{*\\prime}=T^*-f+e$，则 $T^{*\\prime}$ 仍是生成树且 $w(T^{*\\prime})\\leqslant w(T^*)$，所以 $T^{*\\prime}$ 也是最小生成树并包含 $T+e$。',
          basis: '割性质（[[prop-6-2-cut-cycle]]）与换边论证',
        },
        {
          text: '因此每轮结束后当前树都是某棵最小生成树的子图，循环结束时它有 $n-1$ 条边，即为最小生成树。',
          basis: '归纳结束与树的边数',
        },
      ],
      proofSource: { tag: 'supplement' },
      necessity:
        '若图不连通，「横跨割的最小边」可能根本不存在（$mw$ 保持 $\\infty$），循环会输出一个分支的生成树而不是最小生成树——所以输入必须连通。',
      source: { tag: 'textbook', page: 78, bookRef: '定理 6.2' },
    },
    {
      kind: 'table',
      caption: '图 6.6　普里姆算法在图 6.4（b）上从 v₃ 开始的运行过程（各顶点的 mw 属性值）',
      headers: ['子图', 'v₁', 'v₂', 'v₃', 'v₄', 'v₅', '下轮选择', '已增加到当前树中的边'],
      rows: [
        ['(a)', '∞', '∞', '0', '∞', '∞', 'v₃', '无'],
        ['(b)', '12', '9', '0', '9', '16', 'v₂', '无'],
        ['(c)', '5', '9', '0', '7', '8', 'v₁', 'v₃—v₂ (9)'],
        ['(d)', '5', '9', '0', '5', '5', 'v₄', 'v₃—v₂ (9)、v₂—v₁ (5)'],
        ['(e)', '5', '9', '0', '5', '5', 'v₅', 'v₃—v₂ (9)、v₂—v₁ (5)、v₁—v₄ (5)'],
        ['(f)', '5', '9', '0', '5', '5', '—（全黑）', 'v₃—v₂ (9)、v₂—v₁ (5)、v₁—v₄ (5)、v₁—v₅ (5)'],
      ],
      source: { tag: 'textbook', page: 79, bookRef: '图 6.6' },
    },
    {
      kind: 'lab',
      lab: {
        id: 'lab-6-2-prim',
        kind: 'algo-player',
        title: '② 追踪：从 v₃ 开始的普里姆算法',
        question:
          '按原书图 6.6 的设置，从 v₃ 出发运行普里姆算法，逐步观察 mw 的变化，并核对最终输出的 4 条边与权和 24 是否与图 6.6（f）一致。',
        graph: G64B,
        allowed: ALLOWED,
        start: 'v3',
        params: { algorithm: 'prim' },
        source: { tag: 'supplement', page: 79, bookRef: '图 6.6' },
      },
    },
    {
      kind: 'heading',
      level: 3,
      text: '算法 6.3：克拉斯克尔算法',
      anchor: 'sec-6-2-kruskal',
    },
    {
      kind: 'p',
      text: '克拉斯克尔算法（Kruskal\'s algorithm）逐步构造最小生成树，每步向当前森林增加一条边，并尽可能选择权小的边。',
      source: { tag: 'textbook', page: 79 },
    },
    {
      kind: 'callout',
      tone: 'intuition',
      title: '人物',
      text: '克拉斯克尔（Joseph Bernard Kruskal, Jr.），1928 年出生于美国。',
    },
    {
      kind: 'algorithm',
      id: 'algo-6-3',
      label: '算法 6.3 克拉斯克尔算法',
      input: '连通赋权图 $G=\\langle V,E,w\\rangle$。初值：边集 $E$ 中所有边按权从小到大排序。',
      output: '运行结束时，输出的边组成一棵最小生成树。',
      preconditions: [
        '输入是**连通**赋权图；若不连通，输出的是最小生成森林（结论摘要会明确标出「森林」）。',
        '原书算法 6.3 的输入行**没有**写边权符号限制，与算法 6.2 相同。',
        '权相等的边次序不同，输出的树可能不同，但权和相同。',
      ],
      invariant:
        '每轮 foreach 循环（第 3 行）开始前，当前森林是 $G$ 的一棵最小生成树的子图（定理 6.3）。',
      pseudocode: [
        'foreach v ∈ V do',
        '│   建树 (v);',
        'foreach (u, v) ∈ E do',
        '│   if 查树 (u) ≠ 查树 (v) then',
        '│   │   输出 ((u, v));',
        '│   │   并树 (u, v);',
      ],
      correctness:
        '第 1–2 行把每个顶点建成一棵平凡树；第 3 行按权从小到大取边；第 4 行用并查集判断两端是否已在同一棵树中，只有不在同一棵树时才加入（第 5–6 行），因此永远不会成圈。正确性由 [[thm-6-3]] 保证。',
      complexity:
        '对边集 $E$ 排序的时间复杂度为 $O(m\\log m)$；若采用按秩合并优化和路径压缩优化的并查集存储当前森林，所有建树、查树、并树的时间复杂度为 $O((n+m)\\cdot\\alpha(n))$，其中 $\\alpha$ 是实际值可视作常数的反阿克曼函数。因此该算法的时间复杂度为 $O(m\\log m)$。',
      storage: '边表（按权排序）+ 并查集（每个顶点一个父指针与秩）。',
      python: KRUSKAL_PYTHON,
      lab: 'lab-6-2-guess',
      source: { tag: 'textbook', page: 80, bookRef: '算法 6.3' },
    },
    {
      kind: 'theorem',
      id: 'thm-6-3',
      label: '定理 6.3',
      problem: '为什么「按权从小到大、只要不成圈就加」得到的森林一定对？',
      statement: '克拉斯克尔算法每轮 foreach 循环（第 3 行）开始前，当前森林是赋权图 $G$ 的一棵最小生成树的子图。',
      idea: '把当前森林的每个连通分支看成一个「超顶点」，本轮考察的边 $e$ 是横跨两个分支的最小边，用割性质把它换进最小生成树即可。',
      proof: [
        {
          text: '初始时森林是 $n$ 棵平凡树，是任何最小生成树的子图。',
          basis: '归纳基础',
        },
        {
          text: '设当前森林为 $F$，它是某棵最小生成树 $T^*$ 的子图。本轮考察边 $e=(u,v)$。',
          basis: '算法第 3 行',
        },
        {
          text: '若 $u$、$v$ 在同一棵树中，第 4 行判否，森林不变，结论仍成立。',
          basis: '并查集判「是否同树」',
        },
        {
          text: '若 $u$、$v$ 在不同的树中，$e$ 是横跨「$u$ 所在树」与「其余顶点」这个割的最小边（因为边是按权从小到大考察的）。若 $e\\notin T^*$，用割性质把 $T^*$ 中横跨同一割的边 $f$ 换成 $e$，权和不变大，仍是最小生成树且包含 $F+e$。',
          basis: '割性质（[[prop-6-2-cut-cycle]]）与换边论证',
        },
        {
          text: '循环结束时森林有 $n-1$ 条边且无圈，即为最小生成树。',
          basis: '归纳结束与树的边数',
        },
      ],
      proofSource: { tag: 'supplement' },
      necessity:
        '第 4 行的「不在同一棵树中」不能省：若把成圈边也加入，得到的就不是树，权和会被多余的重边抬高。',
      source: { tag: 'textbook', page: 81, bookRef: '定理 6.3' },
    },
    {
      kind: 'table',
      caption: '图 6.7　克拉斯克尔算法在图 6.4（b）上的运行过程',
      headers: ['子图', '已增加的边（粗实线）', '考察后不增加的边', '尚未考察的边'],
      rows: [
        ['(a)', '无', '无', '全部 10 条'],
        ['(b)', 'v₁—v₂ (5)', '无', '其余 9 条'],
        ['(c)', 'v₁—v₂ (5)、v₁—v₄ (5)', '无', '其余 8 条'],
        ['(d)', 'v₁—v₂ (5)、v₁—v₄ (5)、v₁—v₅ (5)', '无', '其余 7 条'],
        ['(e)', '同 (d)', 'v₂—v₄ (7)', '其余 6 条'],
        ['(f)', '同 (d)', 'v₂—v₄ (7)、v₂—v₅ (8)', '其余 5 条'],
        ['(g)', '同 (d)', 'v₂—v₄ (7)、v₂—v₅ (8)、v₄—v₅ (8)', '其余 4 条'],
        ['(h)', 'v₁—v₂ (5)、v₁—v₄ (5)、v₁—v₅ (5)、v₂—v₃ (9)', 'v₂—v₄ (7)、v₂—v₅ (8)、v₄—v₅ (8)', 'v₃—v₄ (9)、v₁—v₃ (12)、v₃—v₅ (16)'],
        ['(i)', '同 (h)', '再加 v₃—v₄ (9)、v₁—v₃ (12)、v₃—v₅ (16)', '无'],
      ],
      source: { tag: 'textbook', page: 80, bookRef: '图 6.7（(a)–(c) 在印刷页 80，(d)–(i) 在印刷页 81）' },
    },
    {
      kind: 'lab',
      lab: {
        id: 'lab-6-2-compare',
        kind: 'compare-runs',
        title: '③ 对照：普里姆 vs 克拉斯克尔',
        question:
          '同一张图 6.4（b）上并排跑两种算法：两边的权和应当相同（24），但选边的顺序完全不同。把结论表里的「树边」和「权值和」逐项对照，说明为什么结果一样。',
        graph: G64B,
        allowed: ALLOWED,
        start: 'v3',
        params: { algorithms: ['kruskal', 'prim'] },
        source: { tag: 'original' },
      },
    },
    {
      kind: 'lab',
      lab: {
        id: 'lab-6-2-vs-spt',
        kind: 'compare-runs',
        title: '④ 易混：最短路树 vs 最小生成树',
        question:
          '在图 6.2 上并排运行迪杰斯特拉（从 v₁ 出发）和克拉斯克尔。两者画出的都是 8 条边的树：克拉斯克尔一栏直接给出「权值和 13」，迪杰斯特拉一栏给出的是距离，把画布上标成树边的 8 条边权加起来是 17——最短路树为什么反而更贵？',
        graph: G62,
        allowed: ALLOWED,
        start: 'v1',
        params: { algorithms: ['dijkstra', 'kruskal'] },
        source: { tag: 'original' },
      },
    },
    {
      kind: 'example',
      id: 'ex-6-2-main',
      label: '例 图 6.4（b）上的最小生成树',
      text: '按权从小到大排序：v₁—v₂、v₁—v₄、v₁—v₅（权均为 5），v₂—v₄ (7)，v₂—v₅ (8)，v₄—v₅ (8)，v₂—v₃ (9)，v₃—v₄ (9)，v₁—v₃ (12)，v₃—v₅ (16)。克拉斯克尔先收下三条权 5 的边（此时 {v₁,v₂,v₄,v₅} 已连成一片），随后 v₂—v₄、v₂—v₅、v₄—v₅ 都会成圈被跳过，最后收下 v₂—v₃ (9)，权和 $5+5+5+9=24$，正是图 6.5（b）。若并列时改收 v₃—v₄ (9)，得到的就是图 6.5（c），权和同样是 24。普里姆从 v₃ 出发则依次输出 v₃—v₂ (9)、v₂—v₁ (5)、v₁—v₄ (5)、v₁—v₅ (5)，同样得到权和 24。',
      source: { tag: 'supplement' },
      graph: G64B,
      marks: {
        edges: {
          'v1-v2': ['tree'],
          'v1-v4': ['tree'],
          'v1-v5': ['tree'],
          'v2-v3': ['tree'],
        },
      },
    },
    {
      kind: 'table',
      caption: '两种最小生成树算法的对照（复杂度按原书：普里姆用斐波那契堆，克拉斯克尔用并查集）',
      headers: ['算法', '每步在做什么', '数据结构', '时间复杂度', '适合什么图'],
      rows: [
        ['普里姆（算法 6.2）', '从一棵平凡树出发，每次把离树最近的顶点并进来', '邻接表 + 斐波那契堆', '$O(m+n\\log n)$', '稠密图'],
        ['克拉斯克尔（算法 6.3）', '按权从小到大扫边，不成圈就加入森林', '排序后的边表 + 并查集', '$O(m\\log m)$', '稀疏图、边已排序的图'],
      ],
      source: { tag: 'supplement' },
    },
    {
      kind: 'heading',
      level: 3,
      text: '自测',
      anchor: 'sec-6-2-quiz',
    },
    {
      kind: 'exercise',
      exercise: {
        id: 'ex-6-2-a',
        kind: 'understand',
        level: 1,
        prompt: '关于最小生成树，下列哪些说法正确？（可多选）',
        multi: true,
        options: [
          {
            text: '连通赋权图的最小生成树一定唯一',
            correct: false,
            explain: '不正确。图 6.4（b）就有图 6.5（b）和图 6.5（c）两棵最小生成树，权和都是 24。',
          },
          {
            text: '若边 e 在某个圈中，且 e 的权严格大于该圈其他所有边的权，则 e 不可能出现在任何最小生成树中',
            correct: true,
            explain: '正确。这正是思考题 6.7 的结论：删掉 e 后用圈上另一条边替换，权和严格变小。',
          },
          {
            text: '若边 e 在某个极小边割集中，且 e 的权严格小于该割集其他所有边的权，则 e 一定出现在每一棵最小生成树中',
            correct: true,
            explain: '正确。这正是思考题 6.8 的结论。',
          },
          {
            text: '若所有边的权两两互不相同，则最小生成树唯一',
            correct: true,
            explain: '正确。这是练习 6.3 的结论，可由割性质推出。',
          },
        ],
        hints: ['先想「权相等时为什么会出现两棵最小生成树」。', '圈性质和割性质都要求权严格不等。'],
        solution:
          '正确选项是第 2、3、4 条。最小生成树不一定唯一；权严格最大/最小的两条判据分别排除或强制某条边；权两两不同则唯一。',
        source: { tag: 'original' },
      },
    },
    {
      kind: 'exercise',
      exercise: {
        id: 'ex-6-2-b',
        kind: 'derive',
        level: 2,
        prompt: '在下面的连通赋权图中，最小生成树的边权和是多少？请输入一个整数。',
        graph: EX62,
        validator: 'number',
        validatorParams: { expect: 11 },
        hints: ['按权从小到大排边，先挑权最小的边。', '注意 2–3 的权只有 1，它几乎一定在树里。'],
        solution:
          '最小生成树为 2—3 (1)、3—5 (2)、4—6 (2)、1—2 (3)、5—6 (3)，权和 $1+2+2+3+3=11$。这张图的 64 棵生成树里权和为 11 的只有这一棵。',
        source: { tag: 'original' },
      },
    },
    {
      kind: 'exercise',
      exercise: {
        id: 'ex-6-2-c',
        kind: 'transfer',
        level: 2,
        prompt: '同一张图，若把边 2–4 的权由 4 改成 1，最小生成树的权和变成多少？请输入一个整数。',
        graph: withWeight(EX62, '2', '4', 1),
        validator: 'number',
        validatorParams: { expect: 9 },
        hints: ['改权后 2—4 成为全图最轻的边之一，它一定在树里吗？', '重新按权排序再走一遍克拉斯克尔。'],
        solution:
          '改权后最小生成树为 2—4 (1)、2—3 (1)、3—5 (2)、4—6 (2)、1—2 (3)，权和 $1+1+2+2+3=9$。注意原来的树边 5—6 (3) 被 2—3 (1) 顶掉了。',
        source: { tag: 'original' },
      },
    },
    {
      kind: 'heading',
      level: 3,
      text: '复习卡',
      anchor: 'sec-6-2-cards',
    },
    {
      kind: 'cards',
      cards: [
        {
          id: 'card-6-2-1',
          front: '最小生成树什么时候唯一？',
          back: '不保证唯一；图 6.4（b）就有两棵。若所有边权两两互不相同，则唯一（练习 6.3）。',
          oneLine: '权有并列就可能有多棵；权两两不同则唯一。',
          tags: ['最小生成树', '唯一性'],
        },
        {
          id: 'card-6-2-2',
          front: '圈性质和割性质各说了什么？',
          back: '圈性质：圈中权严格最大的边不在任何最小生成树里。割性质：极小边割集中权严格最小的边在每一棵最小生成树里。',
          oneLine: '圈内最重者必弃，割内最轻者必取。',
          tags: ['割性质', '圈性质'],
        },
        {
          id: 'card-6-2-3',
          front: '普里姆和克拉斯克尔的复杂度各是多少？',
          back: '普里姆用斐波那契堆为 $O(m+n\\log n)$；克拉斯克尔排序加并查集为 $O(m\\log m)$。',
          oneLine: '普里姆 $O(m+n\\log n)$，克拉斯克尔 $O(m\\log m)$。',
          tags: ['复杂度', '普里姆', '克拉斯克尔'],
        },
      ],
    },
  ],
  labs: ['lab-6-2-guess', 'lab-6-2-prim', 'lab-6-2-compare', 'lab-6-2-vs-spt'],
  exercises: ['ex-6-2-a', 'ex-6-2-b', 'ex-6-2-c'],
  cards: ['card-6-2-1', 'card-6-2-2', 'card-6-2-3'],
  requires: ['sec-6-1'],
  usedBy: ['sec-6-4'],
  terms: [
    { zh: '最小生成树', en: 'minimum spanning tree', aliases: ['MST'] },
    { zh: '生成树', en: 'spanning tree' },
    { zh: '普里姆算法', en: "Prim's algorithm", aliases: ['算法 6.2'] },
    { zh: '克拉斯克尔算法', en: "Kruskal's algorithm", aliases: ['算法 6.3'] },
    { zh: '并查集', en: 'disjoint-set union' },
    { zh: '割性质', en: 'cut property' },
    { zh: '圈性质', en: 'cycle property' },
  ],
};

// ---------------------------------------------------------------- 6.3 赋权欧拉图

const sec63: Section = {
  id: 'sec-6-3',
  chapter: 6,
  number: '6.3',
  title: '赋权欧拉图',
  page: 82,
  opening:
    '邮递员要走遍每段路再回到邮局，允许重复走边，但总里程要最短。先猜图 6.2 的最优邮递路线有多长，再看算法如何把它拆成「找奇度顶点、配对、重复最短路」三步。',
  subsections: [
    { number: '6.3.1', title: '理论：邮递路线与重边集 E^M', page: 82 },
    { number: '6.3.2', title: '算法：埃德蒙兹-约翰逊算法', page: 83 },
  ],
  blocks: [
    {
      kind: 'callout',
      tone: 'tip',
      title: '考点速览',
      items: [
        '邮递路线 = 经过每条边**至少一次**的闭路线，最短的那条就是最优邮递路线（[[def-post-walk]]）。本节约定：非空连通、边权为非负实数、**允许非简单图**（重边、自环）。',
        '赋权欧拉图的最优邮递路线就是它的一条欧拉回路（思考题 6.13）；非欧拉图必须重复走边，每次重复就增加一条权相同的重边，得到赋权欧拉图 $G^E$，重边集记作 $E^M$。',
        '[[thm-6-4]]：存在最优邮递路线，其 $E^M$ 是以全部 $2k$ 个奇度顶点为端点的 $k$ 条无公共边最短路的边集 ⇒ 最优长度 = 原图全部边权之和 + 奇度顶点两两配对的最小代价。',
        '算法 6.4（[[algo-6-4]]）四步：取奇度顶点集 $V^O$ → 构造完全赋权图 $G^O$，边权取原图中两点的**距离** → 求 $G^O$ 的最小权完美匹配（[[def-min-weight-matching]]）→ 把每条匹配边还原成原图最短路并入 $E^M$，最后在 $\\langle V,E\\cup E^M\\rangle$ 上求欧拉回路；$O(n^3+m)$。',
        '图 6.2 上：$V^O=\\{v_1,v_5,v_6,v_8\\}$，$M=\\{(v_1,v_6),(v_5,v_8)\\}$ 权和 6，原边权和 34，最优邮递路线长 40；[[lemma-6-1]] 保证这些最短路可取成无公共边。',
        '易错：中国邮递员问题走遍的是**边**（允许重复经过），TSP 走遍的是**顶点**（每个恰一次）；「边权和 + 配对代价」只对中国邮递员问题成立。',
        '易错：配对代价取 $G^O$ 的边权，也就是原图中两点的距离（最短路长度），不是两点间直接相连的那条边的权。',
        '易错：奇度顶点个数必为偶数（握手定理）才能两两配对；算法输出的具体欧拉回路不唯一，但长度相同。',
      ],
    },
    {
      kind: 'p',
      text: '本节按四步走：① 先猜图 6.2 的最优邮递路线长度，再改一条边的权看它怎么变 → ② 把邮递路线、$G^E$、$E^M$ 的定义和定理 6.4 讲清楚 → ③ 逐行读算法 6.4，并在图 6.2 上完整走一遍 → ④ 换一张图自测。',
      source: { tag: 'supplement' },
    },
    {
      kind: 'callout',
      tone: 'tip',
      title: '先猜再验证',
      text: '图 6.2 的 14 条边权值之和是 34。如果一条邮递路线要重复走若干条边，总代价就是 34 加上「重复部分的权和」。**先猜一个数**，再看结论摘要里的「补边代价」。',
    },
    {
      kind: 'lab',
      lab: {
        id: 'lab-6-3-guess',
        kind: 'algo-player',
        title: '① 先猜：最优邮递路线有多长',
        question:
          '在图 6.2 上运行中国邮路算法（原书即算法 6.4）。先猜总代价是多少、哪些边会被重复走；再切换到「v₁–v₂ 权 1→5」，猜猜总代价会变成多少。',
        graph: G62,
        allowed: ALLOWED_MULTI,
        params: {
          algorithm: 'chinese-postman',
          variants: [
            { label: '原图（图 6.2）', graph: G62 },
            { label: 'v₁–v₂ 权 1→5', graph: withWeight(G62, 'v1', 'v2', 5) },
          ],
        },
        source: { tag: 'original' },
      },
    },
    {
      kind: 'p',
      text: '中国邮递员问题由管梅谷提出：一个邮递员每次上班，要走遍他负责送信的每段路，然后回到邮局，应该怎样走才能使所走的路程最短。把路口表示为顶点、路口间的路段表示为边、路段的长度表示为边权，就得到图 6.8 那样的赋权图；相比第 3 章讨论的一笔画问题，中国邮递员问题**允许重复经过边**，但要求经过的边的权和最小（重复经过的边的权重复计入权和）。',
      source: { tag: 'textbook', page: 82 },
    },
    {
      kind: 'figure',
      id: 'fig-6-8',
      caption:
        '图 6.8　中国邮递员问题（按原书重绘，14 条边）。原图顶点无编号，只有右上角标着「邮局」；这里的 A–H 与 P 是转写时加的位置代号，P 即邮局。',
      source: { tag: 'textbook', page: 82, bookRef: '图 6.8' },
      graph: G68,
      marks: { vertices: { B: ['odd'], C: ['odd'], E: ['odd'], H: ['odd'] } },
      note: '各顶点度：A=2、B=5、C=5、D=2、E=3、F=2、G=4、H=3、P=2；度为奇数的顶点是 B、C、E、H。',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: '本节的图不再是简单图',
      text: '原书节约定：本节讨论的赋权图都是**非空连通图**且**边权为非负实数**，**包括非简单图**。也就是说允许重边和自环——这正是「重复走一条边」能被表示成「增加一条重边」的原因。',
    },
    {
      kind: 'definition',
      id: 'def-post-walk',
      label: '定义 邮递路线（post walk）／最优邮递路线（optimum post walk）',
      text: '对于赋权图 $G=\\langle V,E,w\\rangle$，经过每条边至少一次的**闭路线**称作**邮递路线**（post walk）；中国邮递员问题要求找出一条最短的邮递路线，称作**最优邮递路线**（optimum post walk）。',
      counterexample:
        '在图 6.2 中，路线 $v_1,v_2,v_4,v_5,v_3,v_1,v_5,v_7,v_8,v_9,v_6,v_8,v_4,v_6,v_8,v_5,v_1$ 长度为 41，它重复经过边 $(v_1,v_5)$ 和 $(v_6,v_8)$，**不是**最优邮递路线；路线 $v_1,v_2,v_4,v_5,v_3,v_1,v_2,v_4,v_6,v_9,v_8,v_4,v_6,v_8,v_5,v_7,v_8,v_5,v_1$ 长度为 40，它重复经过 $(v_1,v_2)$、$(v_2,v_4)$、$(v_4,v_6)$、$(v_5,v_8)$，是最优邮递路线。',
      source: { tag: 'textbook', page: 82, bookRef: '定义（原书无编号）' },
    },
    {
      kind: 'p',
      text: '对于非欧拉图 $G$，邮递路线一定重复经过边。对于一条邮递路线，其每次重复经过一条边，便将一条权相同的重边增加到 $G$ 中，最终形成的赋权图记作 $G^E$，增加的重边的集合记作 $E^M$。因此，中国邮递员问题可以转化为：如何向 $G$ 中增加重边的集合 $E^M$ 形成赋权欧拉图 $G^E$，且 $E^M$ 的权和最小？',
      source: { tag: 'textbook', page: 82 },
    },
    {
      kind: 'callout',
      tone: 'intuition',
      title: '两个小问题（思考题 6.13、6.14）',
      text: '赋权欧拉图的最优邮递路线就是它的一条欧拉回路（不重复任何边，权和等于全部边权之和）；而 $G^E$ 一定是赋权欧拉图，它的欧拉回路正好对应 $G$ 的一条邮递路线。所以问题被压缩成「怎么选 $E^M$」。',
    },
    {
      kind: 'table',
      caption: '图 6.9　把图 6.2 的两条邮递路线重复经过的边作为重边增加到图中（对应上方定义中的两条路线）',
      headers: ['子图', '增加的重边', '对应路线的长度', '是否最优'],
      rows: [
        ['(a)', 'v₁—v₅ 的平行重边（权 4）、v₈—v₆ 的平行重边（权 3）', '41', '否'],
        ['(b)', 'v₁—v₂（权 1）、v₂—v₄（权 2）、v₄—v₆（权 1）、v₅—v₈（权 2）', '40', '是'],
      ],
      source: { tag: 'textbook', page: 83, bookRef: '图 6.9' },
    },
    {
      kind: 'theorem',
      id: 'thm-6-4',
      label: '定理 6.4',
      problem: '该重复哪些边，才能既让图变成欧拉图、又让重复的权和最小？',
      statement:
        '存在一条最优邮递路线，其对应的重边的集合 $E^M$ 是以赋权图 $G$ 中所有 $2k$ 个（$k\\geqslant 0$）度为奇数的顶点为起点和终点的 $k$ 条无公共边的最短路经过的边的集合。',
      idea: '重复一条边会同时改变它两个端点的度数的奇偶性，所以要让所有奇度顶点变成偶度，必须把奇度顶点两两配对；配好之后走最短路最省。',
      proof: [
        {
          text: '设 $W$ 是一条邮递路线。对每条被重复经过的边，在 $G$ 中增加一条权相同的重边，得到 $G^E$；$W$ 恰好是 $G^E$ 的一条欧拉回路。',
          basis: '$G^E$ 与 $E^M$ 的定义',
        },
        {
          text: '$G^E$ 是欧拉图，所以每个顶点的度都是偶数。增加的重边只改变它两个端点的度，因此奇度顶点必须恰好是这些重边的端点，且每个奇度顶点关联奇数条重边。',
          basis: '欧拉图的充要条件（所有顶点度为偶数）',
        },
        {
          text: '于是重边可以按端点两两配成 $k$ 条「以奇度顶点为端点的路线」，每条路线的长度不小于两端点间的距离；把这些路线换成对应的最短路，权和不会变大。',
          basis: '距离的定义',
        },
        {
          text: '若两条路线有公共边，把公共段删掉、重新配对端点，权和不会变大（引理 6.1），因此可以取到无公共边的 $k$ 条最短路。',
          basis: '[[lemma-6-1]]',
        },
        {
          text: '反过来，任取这样一组 $k$ 条无公共边的最短路作为重边加入 $G$，所有顶点度都变为偶数，$G^E$ 存在欧拉回路，其长度等于原边权和加上这组最短路的权和。所以最优值就是「原边权和 + 最小配对代价」。',
          basis: '欧拉回路的存在性',
        },
      ],
      proofSource: { tag: 'supplement' },
      necessity:
        '「无公共边」不是硬性限制：若公共边的权为 0，重复它不增加代价，可以重组为不经过公共边的最短路；权为正时，公共段必然可以改配而更省。',
      source: { tag: 'textbook', page: 83, bookRef: '定理 6.4' },
    },
    {
      kind: 'heading',
      level: 3,
      text: '算法 6.4：埃德蒙兹-约翰逊算法',
      anchor: 'sec-6-3-algo',
    },
    {
      kind: 'p',
      text: '埃德蒙兹-约翰逊算法（Edmonds-Johnson algorithm）基于定理 6.4，通过计算最小权完美匹配，找出 $2k$ 个度为奇数的顶点间长度之和最小的 $k$ 条最短路，将其经过的边作为重边增加到图中，再找一条欧拉回路。',
      source: { tag: 'textbook', page: 83 },
    },
    {
      kind: 'callout',
      tone: 'intuition',
      title: '人物',
      text: '约翰逊（Ellis Lane Johnson），1938 年出生于美国。由于对整数规划和组合优化的基础性贡献，他于 2000 年获得约翰·冯·诺依曼理论奖。',
    },
    {
      kind: 'definition',
      id: 'def-min-weight-matching',
      label: '定义 最小权完美匹配（minimum-weight perfect matching）',
      text: '对于赋权图 $G$，权和最小的完美匹配称作 $G$ 的**最小权完美匹配**（minimum-weight perfect matching）。原书指出可以用 5.1.2 节介绍的花算法的变体基于线性规划计算最小权完美匹配，该算法较为复杂，这里不展开介绍。',
      counterexample:
        '「完美匹配」要求**每个顶点恰好被匹配一次**，不是「匹配边数最多」。在图 6.10 的 $G^O$ 上，$M=\\{(v_1,v_6),(v_5,v_8)\\}$ 权和为 6，是最小权完美匹配；而 $\\{(v_1,v_5),(v_6,v_8)\\}$ 权和为 7，$\\{(v_1,v_8),(v_5,v_6)\\}$ 权和为 11，都是完美匹配但不是最小的。',
      source: { tag: 'textbook', page: 83, bookRef: '定义（原书无编号）' },
    },
    {
      kind: 'algorithm',
      id: 'algo-6-4',
      label: '算法 6.4 埃德蒙兹-约翰逊算法',
      input: '非空连通且**边权为非负实数**的赋权图 $G=\\langle V,E,w\\rangle$。初值：集合 $E^M$ 初值为 $\\varnothing$。',
      output: '图 $\\langle V,E\\cup E^M\\rangle$ 的一条欧拉回路，即 $G$ 的一条最优邮递路线。',
      preconditions: [
        '**边权非负**：原书算法 6.4 的输入行明确写出这条限制。若出现负权边，无向图中一条负权边本身就构成负圈，配对代价不可比。',
        '**非空连通**：不连通就没有一条闭路线能覆盖所有边。',
        '允许非简单图（重边、自环），这与本节节约定一致。',
      ],
      invariant:
        '第 4–6 行循环结束时，$E^M$ 恰好由若干条无公共边的最短路的边组成，且这些最短路的端点把 $V^O$ 两两配对（引理 6.1）。',
      pseudocode: [
        'V^O ← {v ∈ V | d(v) 是奇数};',
        'G^O = ⟨V^O, E^O, w^O⟩ ← 完全赋权图，其中顶点集为 V^O，赋权函数 w^O(u, v) 为 G 中顶点 u 和 v 间的距离;',
        'M ← G^O 的最小权完美匹配;',
        'foreach (u, v) ∈ M do',
        '│   E_{u,v} ← G 中一条最短 u-v 路经过的边的集合;',
        '│   E^M ← E^M ∪ E_{u,v};',
        '输出（图 ⟨V, E ∪ E^M⟩ 的欧拉回路）;',
      ],
      correctness:
        '第 1–2 行把奇度顶点抽出成完全图 $G^O$，边权取原图中的距离；第 3 行求最小权完美匹配，正是定理 6.4 要求的「权和最小的配对」；第 4–6 行把每条匹配边还原成原图中的一条最短路并加入 $E^M$；第 7 行在欧拉图上求欧拉回路，可用弗勒里算法或希尔霍尔策算法。由 [[thm-6-4]] 与 [[lemma-6-1]] 可知输出的是最优邮递路线。',
      complexity:
        '对于阶为 $n$、边数为 $m$ 的赋权图，用弗洛伊德-沃舍尔算法计算所有奇度顶点间的距离的时间复杂度为 $O(n^3)$，构造完全赋权图 $G^O$ 并计算最小权完美匹配为 $O(n^3)$，增加重边并用希尔霍尔策算法计算欧拉回路为 $O(n+m)$。因此该算法的时间复杂度为 $O(n^3+m)$。',
      storage: '邻接表 + 距离矩阵（$n\\times n$）+ 匹配与重边集合；欧拉回路用栈实现希尔霍尔策算法。',
      python: POSTMAN_PYTHON,
      lab: 'lab-6-3-guess',
      source: { tag: 'textbook', page: 84, bookRef: '算法 6.4' },
    },
    {
      kind: 'figure',
      id: 'fig-6-10',
      caption: '图 6.10　图 6.2 的奇度顶点构成的完全赋权图 $G^O$ 及其最小权完美匹配（粗线为匹配边，权和 2 + 4 = 6）。',
      source: { tag: 'textbook', page: 84, bookRef: '图 6.10' },
      graph: G610,
      marks: { edges: { 'v1-v6': ['matched'], 'v5-v8': ['matched'] } },
    },
    {
      kind: 'example',
      id: 'ex-6-3-main',
      label: '例 图 6.2 上的最优邮递路线',
      text: '图 6.2 中度为奇数的顶点集合 $V^O=\\{v_1,v_5,v_6,v_8\\}$，构成的完全图 $G^O$ 如图 6.10，其最小权完美匹配 $M=\\{(v_1,v_6),(v_5,v_8)\\}$，权和 6。对应的最短路分别是 $v_1,v_2,v_4,v_6$（权 4）和 $v_5,v_8$（权 2），把它们经过的边 $v_1$–$v_2$、$v_2$–$v_4$、$v_4$–$v_6$、$v_5$–$v_8$ 作为重边加入 $G$，正是图 6.9（b）。原边权和 34，加上补边代价 6，最优邮递路线长度为 40。算法输出的具体欧拉回路不唯一（原书给出的那条是 $v_1,v_2,v_4,v_5,v_3,v_1,v_2,v_4,v_6,v_9,v_8,v_4,v_6,v_8,v_5,v_7,v_8,v_5,v_1$），但长度都是 40。',
      source: { tag: 'supplement' },
      graph: G62,
      marks: {
        vertices: { v1: ['odd'], v5: ['odd'], v6: ['odd'], v8: ['odd'] },
        edges: { 'v1-v2': ['highlight'], 'v2-v4': ['highlight'], 'v4-v6': ['highlight'], 'v5-v8': ['highlight'] },
      },
    },
    {
      kind: 'theorem',
      id: 'lemma-6-1',
      label: '引理 6.1',
      problem: '几条最短路会不会「撞车」，从而让重边被重复计算？',
      statement:
        '埃德蒙兹-约翰逊算法中找到的最短路不经过公共边（或经过的公共边的权为 0，则可重组为不经过公共边的最短路）。',
      idea: '两条最短路共享一段公共路时，把公共段两端重新配对：删掉公共段，两条路变成两条不经过公共边的路，权和不变（因为最短路的长度只取决于端点距离）。',
      proof: [
        {
          text: '设两条最短路 $P_1$（端点 $a,b$）与 $P_2$（端点 $c,d$）有一段公共路 $S$，其端点记为 $x,y$。',
          basis: '最短路的定义',
        },
        {
          text: '删去 $S$ 后，$P_1$ 与 $P_2$ 各自断成两段，按 $(a,x)$、$(x,b)$、$(c,y)$、$(y,d)$ 重新拼接，可得到端点重新配对的两条路，总长度不变。',
          basis: '路径拼接',
        },
        {
          text: '新得到的两条路仍然分别以奇度顶点为端点，且不再共享 $S$；若它们的长度超过了对应端点的距离，再用最短路替换即可，权和不会变大。',
          basis: '距离的定义',
        },
        {
          text: '反复做这一操作，有限步后所有路两两无公共边；若公共段的权为 0，则删掉它不改变权和。',
          basis: '有限性（路数有限）',
        },
      ],
      proofSource: { tag: 'supplement' },
      necessity:
        '若公共边的权为正，重组后权和**不会变大**但可能变严格小，说明原来的配对本来就不是最优的——所以最优解总可以取成无公共边的。',
      source: { tag: 'textbook', page: 84, bookRef: '引理 6.1' },
    },
    {
      kind: 'lab',
      lab: {
        id: 'lab-6-3-postman68',
        kind: 'algo-player',
        title: '② 换一张图：图 6.8 的中国邮递员问题',
        question:
          '在图 6.8 上运行中国邮路算法。原边权和为 34，奇度顶点是 B、C、E、H；先猜总代价，再切换到「C–G 权 4→1」，看总代价怎么变、重复走的边是否换了一组。',
        graph: G68,
        allowed: ALLOWED_MULTI,
        params: {
          algorithm: 'chinese-postman',
          variants: [
            { label: '原图（图 6.8）', graph: G68 },
            { label: 'C–G 权 4→1', graph: withWeight(G68, 'C', 'G', 1) },
          ],
        },
        source: { tag: 'original' },
      },
    },
    {
      kind: 'heading',
      level: 3,
      text: '自测',
      anchor: 'sec-6-3-quiz',
    },
    {
      kind: 'exercise',
      exercise: {
        id: 'ex-6-3-a',
        kind: 'understand',
        level: 1,
        prompt: '关于邮递路线与最优邮递路线，下列哪些说法正确？（可多选）',
        multi: true,
        options: [
          {
            text: '赋权欧拉图的最优邮递路线就是它的一条欧拉回路',
            correct: true,
            explain: '正确。欧拉回路经过每条边恰好一次，权和等于全部边权之和，不可能更短（思考题 6.13）。',
          },
          {
            text: '最优邮递路线一定不会重复经过任何边',
            correct: false,
            explain: '不正确。图 6.2 不是欧拉图，最优邮递路线必须重复经过 4 条边，总代价 40 大于原边权和 34。',
          },
          {
            text: '任何图中度为奇数的顶点个数一定是偶数',
            correct: true,
            explain: '正确。所有顶点的度之和等于边数的两倍，是偶数，所以奇度顶点个数必须是偶数，$V^O$ 才能两两配对。',
          },
          {
            text: '把某条边的权改大，最优邮递路线的长度不会变小',
            correct: true,
            explain: '正确。每条邮递路线的长度都只会变大，最小值当然也不会变小。',
          },
        ],
        hints: ['先想清楚欧拉图与非欧拉图的差别。', '再回忆握手定理。'],
        solution:
          '正确选项是第 1、3、4 条。非欧拉图的最优邮递路线必然重复走边；奇度顶点个数必为偶数；改大边权不会让最优值变小。',
        source: { tag: 'original' },
      },
    },
    {
      kind: 'exercise',
      exercise: {
        id: 'ex-6-3-b',
        kind: 'derive',
        level: 2,
        prompt: '在下面的非空连通赋权图中，最优邮递路线的长度是多少？请输入一个整数。',
        graph: EX63,
        validator: 'number',
        validatorParams: { expect: 20 },
        hints: ['先求全部边权之和，再找出度为奇数的顶点。', '把奇度顶点两两配对，配对代价取两点间的距离之和的最小值。'],
        solution:
          '全部边权之和为 $2+3+2+3+2+4+1+1=18$。度为奇数的顶点是 1、2、4、5。配对方案有三种：$\\{(1,2),(4,5)\\}$ 代价 $2+3=5$，$\\{(1,4),(2,5)\\}$ 代价 $1+1=2$，$\\{(1,5),(2,4)\\}$ 代价 $3+3=6$。取最小代价 2，最优邮递路线长度为 $18+2=20$。',
        source: { tag: 'original' },
      },
    },
    {
      kind: 'exercise',
      exercise: {
        id: 'ex-6-3-c',
        kind: 'transfer',
        level: 2,
        prompt: '同一张图，若把边 1–4 的权由 1 改成 5，最优邮递路线的长度变成多少？请输入一个整数。',
        graph: withWeight(EX63, '1', '4', 5),
        validator: 'number',
        validatorParams: { expect: 27 },
        hints: ['改权后边权之和变成多少？', '奇度顶点集合没有变，但配对代价要重新算。'],
        solution:
          '改权后边权之和变为 22，奇度顶点仍是 1、2、4、5。配对代价：$\\{(1,2),(4,5)\\}$ 为 $2+3=5$，$\\{(1,4),(2,5)\\}$ 为 $5+1=6$，$\\{(1,5),(2,4)\\}$ 为 $3+4=7$。最小代价 5，最优邮递路线长度为 $22+5=27$。',
        source: { tag: 'original' },
      },
    },
    {
      kind: 'heading',
      level: 3,
      text: '复习卡',
      anchor: 'sec-6-3-cards',
    },
    {
      kind: 'cards',
      cards: [
        {
          id: 'card-6-3-1',
          front: '最优邮递路线的长度怎么算？',
          back: '原图全部边权之和 + 奇度顶点两两配对的最小代价（配对代价取两点在原图中的距离）。',
          oneLine: '总代价 = 边权和 + 最小配对代价。',
          tags: ['中国邮递员问题', '定理 6.4'],
        },
        {
          id: 'card-6-3-2',
          front: '为什么要在奇度顶点之间做完美匹配？',
          back: '增加一条重边会同时改变它两个端点度数的奇偶性。要让所有顶点都变成偶度，必须把奇度顶点两两配对，且配对总代价最小。',
          oneLine: '重边改变两端奇偶性，奇度顶点必须两两配对。',
          tags: ['最小权完美匹配', '奇度顶点'],
        },
        {
          id: 'card-6-3-3',
          front: '算法 6.4 的输入前提是什么？',
          back: '非空连通、边权为非负实数，允许非简单图。若出现负权边，无向图中它自己就构成负圈，配对代价不可比。',
          oneLine: '非空连通 + 非负权 + 可有重边。',
          tags: ['前提', '易错'],
        },
      ],
    },
    {
      kind: 'errata',
      items: [
        {
          page: 82,
          location: '6.3 节引言第 3 句（「……将路段的长度表示为边权，如图 6.2 所示，……」中的图号）',
          applicable: true,
          printed: '如图 6.2 所示',
          corrected: '（疑应为「如图 6.8 所示」；本讲义按上下文改用图 6.8，但原书勘误表未收录此条）',
          affects: ['本节引言的表述', '图 6.8 的引用'],
          status: 'unverified',
        },
      ],
    },
  ],
  labs: ['lab-6-3-guess', 'lab-6-3-postman68'],
  exercises: ['ex-6-3-a', 'ex-6-3-b', 'ex-6-3-c'],
  cards: ['card-6-3-1', 'card-6-3-2', 'card-6-3-3'],
  requires: ['sec-6-1', 'sec-6-2'],
  usedBy: ['sec-6-4'],
  terms: [
    { zh: '中国邮递员问题', en: 'Chinese postman problem' },
    { zh: '邮递路线', en: 'post walk' },
    { zh: '最优邮递路线', en: 'optimum post walk' },
    { zh: '最小权完美匹配', en: 'minimum-weight perfect matching' },
    { zh: '埃德蒙兹-约翰逊算法', en: 'Edmonds-Johnson algorithm', aliases: ['算法 6.4'] },
    { zh: '赋权欧拉图', en: 'weighted Eulerian graph' },
  ],
};

// ---------------------------------------------------------------- 6.4 赋权哈密尔顿图

const sec64: Section = {
  id: 'sec-6-4',
  chapter: 6,
  number: '6.4',
  title: '赋权哈密尔顿图',
  page: 85,
  opening:
    '旅行商要走遍每座城市恰一次再回到起点，总路程最短的走法是哪一种？先在图 6.12 上猜一个最短圈，再看最近邻点算法和克里斯托菲德斯-谢尔久科夫算法各能保证多接近最优。',
  subsections: [
    { number: '6.4.1', title: '理论：TSP、Δ-TSP 与近似比', page: 86 },
    { number: '6.4.2', title: '算法：最近邻点算法与克里斯托菲德斯-谢尔久科夫算法', page: 86 },
  ],
  blocks: [
    {
      kind: 'callout',
      tone: 'tip',
      title: '考点速览',
      items: [
        'TSP = 在完全赋权图中找最短哈密尔顿圈（[[def-tsp]]）；本节约定完全图、边权为非负实数（含 $\\infty$），所以最短哈密尔顿圈一定存在。Δ-TSP 另要求赋权函数满足三角不等式（[[def-delta-tsp]]，公式 (6.3)）。',
        '哈密尔顿圈存在性的判定问题属 NPC 且可归约为 Δ-TSP ⇒ Δ-TSP 是 **NP 难**优化问题，不存在多项式时间精确算法（除非 P=NP），所以只能求近似算法。',
        '近似比（[[def-approx-ratio]]）：最小化问题取「算法输出 / 最优解」，最大化问题取「最优解 / 算法输出」；越小越准，最小值为 1，且它是最坏情况的界。',
        '最近邻点（[[algo-6-5]]）：每步走到未访问顶点中边权最小者，$O(n^2)$；满足三角不等式时输出圈长不超过最短圈长的 $\\frac{1}{2}\\lceil\\log n\\rceil+\\frac{1}{2}$ 倍（[[thm-6-5]]）。',
        '克里斯托菲德斯-谢尔久科夫（[[algo-6-6]]）：最小生成树 $T$ → $T$ 中奇度顶点 $V^O$ → $G[V^O]$ 的最小权完美匹配 $M$ → $T\\cup M$ 的欧拉回路 $C$ → 按序输出不重复顶点得 $H$；$O(n^3)$，$w(H)\\leqslant 1.5\\,w(H^*)$（[[thm-6-6]]，由 [[lemma-6-2]]–[[lemma-6-5]] 拼成：$w(T)\\leqslant w(H^*)$、$w(M)\\leqslant \\tfrac{1}{2}w(H^*)$、$w(H)\\leqslant w(C)$）。',
        '图 6.12 上：$T$ 权和 19、$M$ 权和 11、欧拉回路 $C$ 长 30、输出圈 $H$ 长 25，恰好等于最短哈密尔顿圈的长度。',
        '易错：三角不等式是**近似比结论**的前提，不是输入行的前提——算法 6.5、6.6 的输入行只写「边权为非负实数的完全赋权图」；不满足三角不等式时算法照样能跑，但 1.5 倍界与 $\\lceil\\log n\\rceil$ 界都不再成立。',
        '易错：近似比的方向别写反——最小化问题是「输出 / 最优」，所以 1.5 倍指输出最多是最优的 1.5 倍；近似比是最坏情况的界，图 6.12 上算法 6.6 恰好给出最优的 25，实际比值是 1。Δ-TSP 还有 $\\frac{123}{122}$ 不可近似性。',
        '易错：权含 $\\infty$ 的完全图（如教材图 6.11（b））不满足三角不等式，不属于 Δ-TSP；也别把本平台实验里的「2 倍近似」当成教材的算法 6.5 或算法 6.6。',
      ],
    },
    {
      kind: 'p',
      text: '本节按五步走：① 先猜图 6.12 的最短哈密尔顿圈有多长 → ② 把 TSP、Δ-TSP、近似比这些概念讲清楚 → ③ 逐行读算法 6.5（最近邻点）与算法 6.6（克里斯托菲德斯-谢尔久科夫） → ④ 在图 6.12 上完整走一遍算法 6.6，并和精确解对照 → ⑤ 换一张图自测。',
      source: { tag: 'supplement' },
    },
    {
      kind: 'callout',
      tone: 'tip',
      title: '先猜再验证',
      text: '图 6.12 有 5 个顶点，哈密尔顿圈一共只有 $\\frac{(5-1)!}{2}=12$ 个。**先凭直觉猜一个最短长度**，再看下面的对照实验给出的精确值与近似值。',
    },
    {
      kind: 'lab',
      lab: {
        id: 'lab-6-4-guess',
        kind: 'compare-runs',
        title: '① 先猜：精确解与近似解差多少',
        question:
          '在图 6.12 上并排运行「旅行商问题（精确）」与「旅行商问题（2 倍近似）」。先猜最短哈密尔顿圈的长度，再看近似算法给出的长度与它给出的 2·w(MST) 上界。',
        graph: G612,
        allowed: ALLOWED,
        start: 'v1',
        params: { algorithms: ['tsp-exact', 'tsp-approx'] },
        source: { tag: 'original' },
      },
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: '本平台的「2 倍近似」不是教材的算法 6.5 或算法 6.6',
      text: '本平台注册的 `tsp-approx` 是「最小生成树 + 先序遍历 + 抄近路」的 2 倍近似算法，依赖度量闭包；它既不是教材的**算法 6.5 最近邻点算法**，也不是**算法 6.6 克里斯托菲德斯-谢尔久科夫算法**。在图 6.12 上，教材算法 6.5 从 $v_1$ 出发恰好得到最优的 25，算法 6.6 得到 25，而本平台的 2 倍近似得到 31（其给出的上界是 $2\\cdot w(\\text{MST})=38$）。读实验结论时不要把三者混为一谈。',
    },
    {
      kind: 'p',
      text: '旅行商问题（traveling salesman problem，**TSP**）是一个旅行商要访问他负责推销的每座城市恰一次，然后回到公司，应该按怎样的顺序访问才能使总路程最短。把城市表示为顶点、铁路表示为边、铁路长度表示为边权，没有铁路直连的城市间的边权为 $\\infty$，就得到图 6.11（b）那样的完全赋权图。相比 3.4 节讨论的哈密尔顿圈的存在性判定问题，TSP 基于完全图，一定存在哈密尔顿圈，但要求经过的边的权和最小。',
      source: { tag: 'textbook', page: 85 },
    },
    {
      kind: 'figure',
      id: 'fig-6-11b',
      caption: '图 6.11（b）　将城市和铁路表示为赋权图（按原书重绘，只画了有铁路直连的 8 条边）。',
      source: { tag: 'textbook', page: 85, bookRef: '图 6.11（b）' },
      graph: G611B,
      note: '原图中 v₁—v₃ 与 v₃—v₅ 的权为 ∞（合—饶、饶—沪之间没有铁路），本平台的边权只能是有限实数，故这两条边未画出；完整权值见下表。',
    },
    {
      kind: 'table',
      caption: '图 6.11（b）的全部边权（含 ∞）。城市对应关系：合=v₁、汉=v₂、沪=v₅、饶=v₃、台=v₄',
      headers: ['边', '权', '边', '权'],
      rows: [
        ['v₁—v₂', '5', 'v₂—v₅', '8'],
        ['v₁—v₅', '5', 'v₂—v₄', '10'],
        ['v₁—v₄', '7', 'v₂—v₃', '6'],
        ['v₁—v₃', '∞', 'v₅—v₄', '3'],
        ['v₃—v₅', '∞', 'v₃—v₄', '5'],
      ],
      source: { tag: 'textbook', page: 85, bookRef: '图 6.11（b）' },
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: '本节的图是完全图',
      text: '原书节约定：本节讨论的赋权图都是**完全图**且**边权为非负实数（包括 $\\infty$）**。完全图保证哈密尔顿圈一定存在，因此 TSP 总有可行解；$\\infty$ 表示「这两个城市之间没有直达铁路」，走这条路线的代价是无穷大，实际不会被选中。',
    },
    {
      kind: 'definition',
      id: 'def-tsp',
      label: '定义 旅行商问题（TSP）',
      text: '对于赋权图 $G=\\langle V,E,w\\rangle$，TSP 要求找出一个**最短的哈密尔顿圈**。',
      counterexample:
        '在图 6.11（b）中，圈 $v_1,v_4,v_3,v_2,v_5,v_1$ 长度为 $7+5+6+8+5=31$，它**不是**最短哈密尔顿圈；圈 $v_1,v_2,v_3,v_4,v_5,v_1$ 长度为 $5+6+5+3+5=24$，它才是最短哈密尔顿圈。',
      source: { tag: 'textbook', page: 86, bookRef: '定义（原书无编号）' },
    },
    {
      kind: 'definition',
      id: 'def-delta-tsp',
      label: '定义 度量旅行商问题（Δ-TSP）',
      text: '一种特殊的 TSP，称作**度量旅行商问题**（metric traveling salesman problem，**Δ-TSP**），其赋权函数 $w$ 满足三角不等式：$\\forall u,v,w\\in V$，$w(u,v)+w(v,w)\\geqslant w(u,w)$。Δ-TSP 的适用范围较广，很多实际问题中的赋权函数都满足三角不等式，例如欧几里得距离、曼哈顿距离等。',
      counterexample:
        '图 6.12 满足三角不等式；而图 6.11（b）**不满足**——$w(v_1,v_3)=\\infty$ 而 $w(v_1,v_2)+w(v_2,v_3)=5+6=11$，$11\\not\\geqslant \\infty$。带 $\\infty$ 的图不在 Δ-TSP 的范围内。',
      source: { tag: 'textbook', page: 86, bookRef: '定义（原书无编号）、公式 (6.3)' },
    },
    {
      kind: 'formula',
      tex: '\\forall u,v,w\\in V,\\quad w(u,v)+w(v,w)\\ \\geqslant\\ w(u,w)',
      label: '公式 (6.3)：三角不等式',
      source: { tag: 'textbook', page: 86, bookRef: '公式 (6.3)' },
    },
    {
      kind: 'figure',
      id: 'fig-6-12',
      caption: '图 6.12　赋权函数满足三角不等式的完全赋权图（按原书重绘）。',
      source: { tag: 'textbook', page: 86, bookRef: '图 6.12' },
      graph: G612,
    },
    {
      kind: 'p',
      text: '哈密尔顿圈的存在性的判定问题的复杂度属于 NPC，而该问题可归约为 Δ-TSP，因此 Δ-TSP 是一个 **NP 难**（NP-hard）的优化问题，不存在多项式时间算法（除非 P=NP）。可以通过最近邻点算法或克里斯托菲德斯-谢尔久科夫算法找出一个较短（但未必最短）的哈密尔顿圈，其与最短哈密尔顿圈的长度的差异具有可以证明的界，这样的多项式时间算法称作**近似算法**。',
      source: { tag: 'textbook', page: 86 },
    },
    {
      kind: 'heading',
      level: 3,
      text: '算法 6.5：最近邻点算法',
      anchor: 'sec-6-4-nn',
    },
    {
      kind: 'p',
      text: '最近邻点算法（nearest neighbor algorithm）逐步构造哈密尔顿圈，每步将当前路延长一条边，并尽可能选择权小的边。',
      source: { tag: 'textbook', page: 86 },
    },
    {
      kind: 'algorithm',
      id: 'algo-6-5',
      label: '算法 6.5 最近邻点算法',
      input: '边权为非负实数的完全赋权图 $G=\\langle V,E,w\\rangle$。',
      output: '一个较短（但未必最短）的哈密尔顿圈。',
      preconditions: [
        '**完全图**：原书输入行明确要求完全图，否则第 6 行的 $\\arg\\min$ 可能不存在。',
        '**边权非负**：原书输入行明确写出。注意输入行**没有**要求三角不等式——定理 6.5 的近似比结论才需要三角不等式。',
        '起点 $s$ 可以任取，不同起点可能得到长度不同的圈。',
      ],
      invariant:
        '第 5 行循环结束时，$U$ 恰好是已输出的顶点集合，$u$ 是当前到达的顶点；$U$ 之外的顶点与 $u$ 之间都有边（完全图）。',
      pseudocode: [
        's ← V 中任意一个顶点;',
        'u ← s;',
        'U ← {u};',
        '输出 (u);',
        'while U ≠ V do',
        '│   u ← argmin_{v∈V\\U} w(u, v);',
        '│   U ← U ∪ {u};',
        '│   输出 (u);',
        '输出 (s);',
      ],
      correctness:
        '第 6 行在未访问顶点中取与当前顶点边权最小者（贪心策略），第 7 行把它并入 $U$、第 8 行输出；第 9 行再次输出起点 $s$，与前面输出的顶点首尾相接形成一个哈密尔顿圈。因为图是完全图且 $U\\neq V$ 时 $V\\setminus U$ 非空，每轮都能选到顶点，循环恰好执行 $|V|-1$ 轮。',
      complexity:
        '对于阶为 $n$ 的赋权图，while 循环的轮数为 $O(n)$，每轮找顶点 $u$ 的时间复杂度为 $O(n)$。因此该算法的时间复杂度为 $O(n^2)$。',
      storage: '边权矩阵（$n\\times n$）+ 已访问标记集合 $U$。',
      python: NN_PYTHON,
      lab: 'lab-6-4-variants',
      source: { tag: 'textbook', page: 87, bookRef: '算法 6.5' },
    },
    {
      kind: 'table',
      caption: '图 6.13　最近邻点算法在图 6.12 上从 v₁ 出发的运行过程',
      headers: ['子图', '当前到达的顶点', '已经过的顶点', '累计长度'],
      rows: [
        ['(a)', 'v₁', '无', '0'],
        ['(b)', 'v₂', 'v₁', '4'],
        ['(c)', 'v₃', 'v₁, v₂', '10'],
        ['(d)', 'v₄', 'v₁, v₂, v₃', '15'],
        ['(e)', 'v₅', 'v₁, v₂, v₃, v₄', '20'],
        ['(f)', '无', 'v₁, v₂, v₃, v₄, v₅', '25（回到 v₁）'],
      ],
      source: { tag: 'textbook', page: 87, bookRef: '图 6.13（(a)–(c) 在印刷页 87，(d)–(f) 在印刷页 88）' },
    },
    {
      kind: 'definition',
      id: 'def-approx-ratio',
      label: '定义 近似比（approximation ratio）',
      text: '较短哈密尔顿圈未必是最短哈密尔顿圈，但可以作为最短哈密尔顿圈的一种近似。对于**最小化**目标函数的优化问题（例如 Δ-TSP），近似比是算法输出的解与最优解的目标函数的比值；对于**最大化**目标函数的优化问题，近似比是最优解与算法输出的解的目标函数的比值。因此近似比越小近似越准确，近似比的最小值为 1。',
      counterexample:
        '近似比是**最坏情况**的界，不是这一次的实际比值。在图 6.12 上，最近邻点算法从 $v_1$ 出发得到 25，与最优值 25 相同，实际比值是 1；而从 $v_2$ 或 $v_3$ 出发得到 31，实际比值约 1.24。定理 6.5 给出的是对所有输入、所有起点都成立的界。',
      source: { tag: 'textbook', page: 88, bookRef: '定义（原书无编号）' },
    },
    {
      kind: 'theorem',
      id: 'thm-6-5',
      label: '定理 6.5',
      problem: '最近邻点这种「每步走最近的」贪心，最多会差到多少？',
      statement:
        '对于阶为 $n$ 的赋权图，若赋权函数满足三角不等式，则较短哈密尔顿圈的长度不超过最短哈密尔顿圈的长度的 $\\dfrac{1}{2}\\lceil\\log n\\rceil+\\dfrac{1}{2}$ 倍。',
      idea: '每一步选中的边，不超过「当时剩余顶点上的最优圈」长度的一半；随着剩余顶点不断减少，把各步的代价按剩余规模折半叠加，就得到 $\\lceil\\log n\\rceil$ 层。',
      proof: [
        {
          text: '（第 1 步）设第 $i$ 步当前顶点为 $u_i$，未访问顶点集为 $S_i$。在 $S_i\\cup\\{u_i\\}$ 的最优圈上，$u_i$ 有两个邻点 $a,b$，它们都属于 $S_i$，所以 $w(u_i,a)+w(u_i,b)\\leqslant \\operatorname{OPT}(S_i\\cup\\{u_i\\})$。',
          basis: '三角不等式保证最优圈经过 $u_i$ 两次',
        },
        {
          text: '（第 2 步）最近邻点算法选的是未访问顶点中边权最小者，所以 $w(u_i,u_{i+1})\\leqslant\\min\\{w(u_i,a),w(u_i,b)\\}\\leqslant\\frac{1}{2}\\operatorname{OPT}(S_i\\cup\\{u_i\\})$。',
          basis: '算法第 6 行的贪心选择',
        },
        {
          text: '（第 3 步）删掉一个顶点后，最优圈长度不会变大（用三角不等式抄近路即可），所以 $\\operatorname{OPT}$ 随剩余规模单调不增。',
          basis: '三角不等式（公式 6.3）',
        },
        {
          text: '（第 4 步）把各步的代价按剩余规模折半分组累加，每一层贡献至多为最优圈长度的一半，共 $\\lceil\\log n\\rceil$ 层，再加首尾各半层，即得 $\\frac{1}{2}\\lceil\\log n\\rceil+\\frac{1}{2}$ 倍。',
          basis: '折半分组计数',
        },
      ],
      proofSource: { tag: 'supplement' },
      necessity:
        '本讲义只给出上面四步的**证明梗概**（原书把完整证明交给参考文献 [37]，正文未展开）。注意第 1–3 步用到了三角不等式：若不满足三角不等式，第 3 步「删点后最优圈不增」立刻失效，定理 6.5 的界也不再成立——这也是本节把算法 6.5 的输入（不要求三角不等式）和定理 6.5 的前提（要求三角不等式）分开写的原因。',
      source: { tag: 'textbook', page: 88, bookRef: '定理 6.5' },
    },
    {
      kind: 'heading',
      level: 3,
      text: '算法 6.6：克里斯托菲德斯-谢尔久科夫算法',
      anchor: 'sec-6-4-christofides',
    },
    {
      kind: 'p',
      text: '克里斯托菲德斯-谢尔久科夫算法（Christofides-Serdyukov algorithm）通过计算最小权完美匹配，将最小生成树扩充为边权和较小的赋权欧拉图，再利用三角不等式将欧拉回路转化为较短的哈密尔顿圈。',
      source: { tag: 'textbook', page: 88 },
    },
    {
      kind: 'callout',
      tone: 'intuition',
      title: '人物',
      text: '克里斯托菲德斯（Nicos Christofides），1942 年出生于塞浦路斯；谢尔久科夫（Anatoliy Ivanovich Serdyukov），1951 年出生于苏联。',
    },
    {
      kind: 'algorithm',
      id: 'algo-6-6',
      label: '算法 6.6 克里斯托菲德斯-谢尔久科夫算法',
      input: '边权为非负实数的完全赋权图 $G=\\langle V,E,w\\rangle$。',
      output: '一个较短（但未必最短）的哈密尔顿圈 $H$。',
      preconditions: [
        '**完全图**：原书输入行明确要求；第 3 行要在点导出子图 $G[V^O]$ 上求完美匹配，$G[V^O]$ 由完全图保证是完全图。',
        '**边权非负**：原书输入行明确写出。输入行**没有**要求三角不等式；引理 6.2–6.5 与定理 6.6 的 1.5 倍界才需要三角不等式。',
        '$|V^O|$ 必为偶数（握手定理），因此第 3 行的完美匹配一定存在。',
      ],
      invariant:
        '第 4 行的图 $\\langle V,E_T\\cup M\\rangle$ 是赋权欧拉图：$T$ 中奇度顶点恰为 $V^O$，加入完美匹配 $M$ 后每个顶点的度都变成偶数。',
      pseudocode: [
        'T = ⟨V, E_T⟩ ← G 的最小生成树;',
        'V^O ← {v ∈ V | d_T(v) 是奇数};',
        'M ← G[V^O] 的最小权完美匹配;',
        'C ← 图 ⟨V, E_T ∪ M⟩ 的欧拉回路;',
        '输出 (C 经过的不重复顶点);',
        '输出 (C 的起点);',
      ],
      correctness:
        '第 1 行可用 6.2.2 节的普里姆算法或克拉斯克尔算法；第 2 行取 $T$ 中奇度顶点；第 3 行在点导出子图上求最小权完美匹配（可用 6.3.2 节的花算法变体）；第 4 行求欧拉回路（可用弗勒里算法或希尔霍尔策算法）；第 5–6 行按序输出 $C$ 经过的不重复顶点并再次输出起点，由三角不等式可知抄近路不会变长，得到哈密尔顿圈 $H$。近似比由 [[thm-6-6]] 给出。',
      complexity:
        '对于阶为 $n$ 的完全赋权图，用普里姆算法计算最小生成树的时间复杂度为 $O(n^2)$，构造点导出子图 $G[V^O]$ 并计算最小权完美匹配为 $O(n^3)$，增加边并用希尔霍尔策算法计算欧拉回路为 $O(n)$。因此该算法的时间复杂度为 $O(n^3)$。',
      storage: '边权矩阵 + 生成树边集 + 匹配 + 欧拉回路顶点序列。',
      python: CHRISTOFIDES_PYTHON,
      lab: 'lab-6-4-variants',
      source: { tag: 'textbook', page: 89, bookRef: '算法 6.6' },
    },
    {
      kind: 'figure',
      id: 'fig-6-14a',
      caption: '图 6.14（a）　图 6.12 的一棵最小生成树 $T$（权和 19）。黑色顶点是 $T$ 中度为奇数的顶点 $V^O=\\{v_2,v_3,v_4,v_5\\}$。',
      source: { tag: 'textbook', page: 89, bookRef: '图 6.14（a）' },
      graph: G612,
      marks: {
        vertices: { v2: ['odd'], v3: ['odd'], v4: ['odd'], v5: ['odd'] },
        edges: { 'v1-v2': ['tree'], 'v1-v4': ['tree'], 'v3-v4': ['tree'], 'v4-v5': ['tree'] },
      },
    },
    {
      kind: 'table',
      caption: '图 6.14　克里斯托菲德斯-谢尔久科夫算法在图 6.12 上的运行过程',
      headers: ['子图', '内容', '数值'],
      rows: [
        ['(a)', '最小生成树 $T$ 的边：v₁—v₂ (4)、v₁—v₄ (5)、v₅—v₄ (5)、v₃—v₄ (5)', '权和 19'],
        ['(b)', '$V^O=\\{v_2,v_3,v_4,v_5\\}$；$G[V^O]$ 的最小权完美匹配 $M=\\{(v_2,v_3),(v_5,v_4)\\}$', '权和 6 + 5 = 11'],
        ['(c)', '欧拉回路 $C=v_1,v_2,v_3,v_4,v_5,v_4,v_1$（$T\\cup M$，其中 v₄—v₅ 被走两次）', '长度 30'],
        ['(d)', '抄近路得到的哈密尔顿圈 $H=v_1,v_2,v_3,v_4,v_5,v_1$', '长度 25'],
      ],
      source: { tag: 'textbook', page: 89, bookRef: '图 6.14（(a)(b) 在印刷页 89，(c)(d) 在印刷页 90）' },
    },
    {
      kind: 'example',
      id: 'ex-6-4-main',
      label: '例 图 6.12 上的克里斯托菲德斯-谢尔久科夫算法',
      text: '先求最小生成树：按权从小到大收下 v₁—v₂ (4)、v₁—v₄ (5)、v₄—v₅ (5)、v₃—v₄ (5)，权和 19，此时 v₁ 的度为 2，v₂、v₃、v₅ 的度为 1，v₄ 的度为 3，故 $V^O=\\{v_2,v_3,v_4,v_5\\}$。在 $G[V^O]$ 上，最小权完美匹配为 $\\{(v_2,v_3),(v_4,v_5)\\}$，权和 $6+5=11$。把 $M$ 加入 $T$ 后所有顶点度为偶数，欧拉回路可取 $C=v_1,v_2,v_3,v_4,v_5,v_4,v_1$，长度 $4+6+5+5+5+5=30$。按序输出不重复顶点并回到起点，得到 $H=v_1,v_2,v_3,v_4,v_5,v_1$，长度 $4+6+5+5+5=25$，恰好等于最短哈密尔顿圈的长度。算法输出的具体圈不唯一（原书指出结果取决于最小生成树、最小权完美匹配与欧拉回路的选择），但长度都被 1.5 倍界管住。',
      source: { tag: 'supplement' },
      graph: G612,
      marks: {
        vertices: { v1: ['source'] },
        edges: {
          'v1-v2': ['path'],
          'v2-v3': ['path'],
          'v3-v4': ['path'],
          'v4-v5': ['path'],
          'v1-v5': ['path'],
        },
      },
    },
    {
      kind: 'lab',
      lab: {
        id: 'lab-6-4-variants',
        kind: 'algo-player',
        title: '② 改边权：近似解和上界怎么变',
        question:
          '在图 6.12 上运行本平台的 2 倍近似算法。原图给出长度 31、上界 38；切换到「v₁–v₃ 权 9→5」（仍满足三角不等式），猜近似长度变成多少；再切到「v₂–v₃ 权 6→1」，注意改权后三角不等式被破坏，此时精确解与近似解各自是多少。',
        graph: G612,
        allowed: ALLOWED,
        start: 'v1',
        params: {
          algorithm: 'tsp-approx',
          variants: [
            { label: '原图（图 6.12）', graph: G612, start: 'v1' },
            { label: 'v₁–v₃ 权 9→5（仍满足三角不等式）', graph: withWeight(G612, 'v1', 'v3', 5), start: 'v1' },
            { label: 'v₂–v₃ 权 6→1（破坏三角不等式）', graph: withWeight(G612, 'v2', 'v3', 1), start: 'v1' },
          ],
        },
        source: { tag: 'original' },
      },
    },
    {
      kind: 'p',
      text: '将克里斯托菲德斯-谢尔久科夫算法输出的较短哈密尔顿圈记作 $H$，将赋权图 $G$ 的一个最短哈密尔顿圈记作 $H^*$，若赋权函数满足三角不等式，则引理 6.2–6.5 和定理 6.6 给出了该算法的近似比。',
      source: { tag: 'textbook', page: 90 },
    },
    {
      kind: 'theorem',
      id: 'lemma-6-2',
      label: '引理 6.2',
      problem: '最小生成树有多便宜？',
      statement: '赋权图 $G$ 的最小生成树 $T$ 的边权和不超过最短哈密尔顿圈 $H^*$ 的长度。',
      idea: '从 $H^*$ 上删掉一条边就得到一棵生成树，它不会比 $T$ 更便宜。',
      proof: [
        { text: '从 $H^*$ 上任删一条边 $e$，剩下的是一棵生成树 $T\'$。', basis: '哈密尔顿圈删一条边即为生成树' },
        { text: '$T$ 是最小生成树，所以 $w(T)\\leqslant w(T\')=w(H^*)-w(e)$。', basis: '最小生成树的定义' },
        { text: '因为边权非负，$w(e)\\geqslant 0$，所以 $w(T)\\leqslant w(H^*)$。', basis: '边权非负（本节节约定）' },
      ],
      proofSource: { tag: 'supplement' },
      source: { tag: 'textbook', page: 90, bookRef: '引理 6.2' },
    },
    {
      kind: 'theorem',
      id: 'lemma-6-3',
      label: '引理 6.3',
      problem: '奇度顶点那部分能便宜到什么程度？',
      statement: '赋权图 $G$ 的点导出子图 $G[V^O]$ 含一个哈密尔顿圈，其长度不超过 $G$ 的最短哈密尔顿圈 $H^*$ 的长度。',
      idea: '让 $H^*$ 只经过 $V^O$ 中的顶点：按 $H^*$ 的顺序把它们依次连起来，用三角不等式抄近路。',
      proof: [
        { text: '把 $H^*$ 上属于 $V^O$ 的顶点按其在 $H^*$ 中的顺序记为 $x_1,x_2,\\dots,x_k$。', basis: '$V^O\\subseteq V$ 且 $H^*$ 经过 $V$ 中每个顶点' },
        { text: '$H^*$ 上从 $x_i$ 到 $x_{i+1}$ 的那一段长度至少是 $w(x_i,x_{i+1})$（三角不等式）。', basis: '三角不等式（公式 6.3）' },
        { text: '把各段长度相加，得到 $x_1,x_2,\\dots,x_k,x_1$ 这个哈密尔顿圈的长度不超过 $w(H^*)$。', basis: '逐段相加' },
      ],
      proofSource: { tag: 'supplement' },
      source: { tag: 'textbook', page: 90, bookRef: '引理 6.3' },
    },
    {
      kind: 'theorem',
      id: 'lemma-6-4',
      label: '引理 6.4',
      problem: '最小权完美匹配最多花多少？',
      statement: '赋权图 $G$ 的点导出子图 $G[V^O]$ 的最小权完美匹配 $M$ 的权和不超过任意一个哈密尔顿圈的长度的一半。',
      idea: '一个偶数长度的圈可以拆成两个完美匹配，权和之和就是圈长，所以较便宜的那个不超过圈长的一半。',
      proof: [
        { text: '由 [[lemma-6-3]]，$G[V^O]$ 中存在哈密尔顿圈 $C\'$，且 $w(C\')\\leqslant w(H^*)$。', basis: '引理 6.3' },
        { text: '$|V^O|$ 是偶数，所以 $C\'$ 可以交替地拆成两个完美匹配 $M_1$、$M_2$，且 $w(M_1)+w(M_2)=w(C\')$。', basis: '握手定理与圈的交替拆分' },
        { text: '于是 $\\min\\{w(M_1),w(M_2)\\}\\leqslant \\frac{1}{2}w(C\')$。', basis: '两个数的最小值不超过其平均值' },
        { text: '$M$ 是最小权完美匹配，所以 $w(M)\\leqslant\\min\\{w(M_1),w(M_2)\\}\\leqslant\\frac{1}{2}w(C\')\\leqslant\\frac{1}{2}w(H^*)$。', basis: '最小权完美匹配的定义' },
      ],
      proofSource: { tag: 'supplement' },
      source: { tag: 'textbook', page: 90, bookRef: '引理 6.4' },
    },
    {
      kind: 'theorem',
      id: 'lemma-6-5',
      label: '引理 6.5',
      problem: '抄近路会不会变长？',
      statement: '赋权图 $G$ 的较短哈密尔顿圈 $H$ 的长度不超过图 $\\langle V,E_T\\cup M\\rangle$ 的欧拉回路 $C$ 对应的 $G$ 中闭路线的长度。',
      idea: '$H$ 就是把 $C$ 里重复经过的顶点跳过去得到的，每跳一次都是一次抄近路。',
      proof: [
        { text: '沿 $C$ 依次经过顶点，第一次经过某个顶点时输出它，最后再输出起点，得到 $H$。', basis: '算法 6.6 第 5–6 行' },
        { text: '$H$ 的每一段对应 $C$ 中的一段路；由三角不等式，这一段路的长度不小于 $H$ 中对应边的权。', basis: '三角不等式（公式 6.3）' },
        { text: '逐段相加即得 $w(H)\\leqslant w(C)$。', basis: '逐段相加' },
      ],
      proofSource: { tag: 'supplement' },
      source: { tag: 'textbook', page: 90, bookRef: '引理 6.5' },
    },
    {
      kind: 'theorem',
      id: 'thm-6-6',
      label: '定理 6.6',
      problem: '克里斯托菲德斯-谢尔久科夫算法的近似比是多少？',
      statement: '赋权图 $G$ 的较短哈密尔顿圈 $H$ 的长度不超过最短哈密尔顿圈 $H^*$ 的长度的 1.5 倍。',
      idea: '把三条引理接起来：$H$ 不超过欧拉回路 $C$，$C$ 的长度等于 $T$ 的权和加 $M$ 的权和，而这两项分别不超过 $|H^*|$ 和 $|H^*|/2$。',
      proof: [
        { text: '$w(H)\\leqslant w(C)$。', basis: '[[lemma-6-5]]' },
        { text: '$C$ 是 $T\\cup M$ 的欧拉回路，所以 $w(C)=w(T)+w(M)$。', basis: '欧拉回路恰好用遍 $T\\cup M$ 的每条边一次' },
        { text: '$w(T)\\leqslant w(H^*)$。', basis: '[[lemma-6-2]]' },
        { text: '$w(M)\\leqslant\\frac{1}{2}w(H^*)$。', basis: '[[lemma-6-4]]' },
        { text: '相加得 $w(H)\\leqslant w(H^*)+\\frac{1}{2}w(H^*)=1.5\\,w(H^*)$。', basis: '逐项相加' },
      ],
      proofSource: { tag: 'supplement' },
      necessity:
        '三条引理都用到三角不等式。若不满足三角不等式，[[lemma-6-3]] 的抄近路与 [[lemma-6-5]] 都会失效，1.5 倍界不再成立；这正是算法 6.6 的输入行只写「非负实数完全图」、而近似比结论另加三角不等式的原因。',
      source: { tag: 'textbook', page: 90, bookRef: '定理 6.6' },
    },
    {
      kind: 'p',
      text: '原书在印刷页 90 的课外阅读框中指出：Δ-TSP 具有 $\\dfrac{123}{122}$ 不可近似性（inapproximability），即不存在近似比为小于 $\\dfrac{123}{122}$ 的常数的多项式时间算法（除非 P=NP）。也就是说 1.5 倍的界与理论极限之间的差距，是当前算法研究仍在推进的方向。',
      source: { tag: 'textbook', page: 90, bookRef: '课外阅读' },
    },
    {
      kind: 'heading',
      level: 3,
      text: '自测',
      anchor: 'sec-6-4-quiz',
    },
    {
      kind: 'exercise',
      exercise: {
        id: 'ex-6-4-a',
        kind: 'understand',
        level: 1,
        prompt: '关于 TSP、Δ-TSP 与近似算法，下列哪些说法正确？（可多选）',
        multi: true,
        options: [
          {
            text: '最近邻点算法（算法 6.5）的输入行要求赋权函数满足三角不等式',
            correct: false,
            explain: '不正确。原书算法 6.5 的输入行只写「边权为非负实数的完全赋权图」，三角不等式是定理 6.5 的近似比结论才需要的。',
          },
          {
            text: '近似比越小近似越准确，近似比的最小值为 1',
            correct: true,
            explain: '正确。最小化问题的近似比是「算法输出 / 最优解」，最小为 1。',
          },
          {
            text: '在满足三角不等式时，克里斯托菲德斯-谢尔久科夫算法输出的圈长度不超过最优的 1.5 倍',
            correct: true,
            explain: '正确，这就是定理 6.6。',
          },
          {
            text: 'Δ-TSP 存在多项式时间的精确算法',
            correct: false,
            explain: '不正确。原书指出 Δ-TSP 是 NP 难的优化问题，不存在多项式时间算法（除非 P=NP）。',
          },
        ],
        hints: ['注意区分「算法的输入前提」和「近似比结论的前提」。', 'NP 难意味着只能求近似解。'],
        solution:
          '正确选项是第 2、3 条。算法 6.5/6.6 的输入行都只要求非负实数完全图，三角不等式是近似比定理的前提；Δ-TSP 是 NP 难的。',
        source: { tag: 'original' },
      },
    },
    {
      kind: 'exercise',
      exercise: {
        id: 'ex-6-4-b',
        kind: 'derive',
        level: 2,
        prompt: '在下面的完全赋权图（满足三角不等式）中，最短哈密尔顿圈的长度是多少？请输入一个整数。',
        graph: EX64,
        validator: 'number',
        validatorParams: { expect: 8 },
        hints: ['4 个顶点的完全图只有 3 个不同的哈密尔顿圈。', '把三个圈的长度都算出来比较。'],
        solution:
          '三个哈密尔顿圈的长度分别是：$1,2,4,3,1$ 为 $1+3+2+2=8$；$1,2,3,4,1$ 为 $1+2+2+4=9$；$1,3,2,4,1$ 为 $2+2+3+4=11$。最短哈密尔顿圈长度为 8。',
        source: { tag: 'original' },
      },
    },
    {
      kind: 'exercise',
      exercise: {
        id: 'ex-6-4-c',
        kind: 'transfer',
        level: 2,
        prompt: '同一张图，从顶点 1 出发运行最近邻点算法（算法 6.5），得到的哈密尔顿圈长度是多少？请输入一个整数。',
        graph: EX64,
        validator: 'number',
        validatorParams: { expect: 9 },
        hints: ['从 1 出发，未访问顶点中边权最小的是哪个？', '每一步都只看「当前顶点到未访问顶点的边权」。'],
        solution:
          '从 1 出发，最近的未访问顶点是 2（权 1）；从 2 出发，剩余 {3,4} 中最近的是 3（权 2）；从 3 出发只剩 4（权 2）；回到 1（权 4）。得到圈 $1,2,3,4,1$，长度 $1+2+2+4=9$，比最优值 8 略差——这正是「贪心未必最优」的最小例子。',
        source: { tag: 'original' },
      },
    },
    {
      kind: 'heading',
      level: 3,
      text: '复习卡',
      anchor: 'sec-6-4-cards',
    },
    {
      kind: 'cards',
      cards: [
        {
          id: 'card-6-4-1',
          front: '最近邻点算法的近似比是多少？它需要什么前提？',
          back: '定理 6.5：若赋权函数满足三角不等式，较短哈密尔顿圈的长度不超过最短哈密尔顿圈长度的 $\\frac{1}{2}\\lceil\\log n\\rceil+\\frac{1}{2}$ 倍；算法 6.5 本身只要求非负实数完全图。',
          oneLine: '界是 $\\frac{1}{2}\\lceil\\log n\\rceil+\\frac{1}{2}$，且需要三角不等式。',
          tags: ['最近邻点', '近似比', '易错'],
        },
        {
          id: 'card-6-4-2',
          front: '克里斯托菲德斯-谢尔久科夫算法为什么能做到 1.5 倍？',
          back: '$w(H)\\leqslant w(C)=w(T)+w(M)\\leqslant w(H^*)+\\frac{1}{2}w(H^*)$：最小生成树不超过最优圈（引理 6.2），最小权完美匹配不超过最优圈的一半（引理 6.4），抄近路不变长（引理 6.5）。',
          oneLine: '树 ≤ H*，匹配 ≤ H*/2，抄近路不变长，合起来 1.5 倍。',
          tags: ['克里斯托菲德斯', '近似比'],
        },
        {
          id: 'card-6-4-3',
          front: 'Δ-TSP 与一般 TSP 的区别是什么？',
          back: 'Δ-TSP 要求赋权函数满足三角不等式（公式 6.3），例如欧几里得距离、曼哈顿距离；带 ∞ 权的图（如教材图 6.11(b)）不满足三角不等式，不属于 Δ-TSP。',
          oneLine: 'Δ-TSP = 满足三角不等式的 TSP；带 ∞ 的图不算。',
          tags: ['Δ-TSP', '三角不等式'],
        },
      ],
    },
    {
      kind: 'cheatsheet',
      rows: [
        {
          item: '单源最短路',
          condition: '边权全为非负；含负权边则换贝尔曼-福特（可达部分不能有负圈）',
          algorithm: '迪杰斯特拉（算法 6.1）',
          complexity: '$O((n+m)\\log n)$',
          pitfall: '把负权边当普通边喂给迪杰斯特拉，会得到偏大的 $d$',
        },
        {
          item: '全源最短路',
          condition: '允许负权边，但不能有负圈',
          algorithm: '弗洛伊德-沃舍尔',
          complexity: '$O(n^3)$',
          pitfall: '有负圈时结果无意义，只能用来检测负圈',
        },
        {
          item: '最小生成树',
          condition: '图必须连通；权两两不同则唯一',
          algorithm: '普里姆（算法 6.2）／克拉斯克尔（算法 6.3）',
          complexity: '$O(m+n\\log n)$／$O(m\\log m)$',
          pitfall: '把「最短路树」当成「最小生成树」（图 6.2 上权和分别是 17 和 13）',
        },
        {
          item: '中国邮递员问题',
          condition: '非空连通、边权非负、允许重边',
          algorithm: '埃德蒙兹-约翰逊（算法 6.4）',
          complexity: '$O(n^3+m)$',
          pitfall: '忘了奇度顶点必须两两配对，或忘了配对代价取原图距离',
        },
        {
          item: 'TSP（精确）',
          condition: '完全图、边权非负（可含 ∞）；NP 难，无多项式精确算法',
          algorithm: '枚举／状态压缩',
          complexity: '指数级',
          pitfall: '以为完全图就「好算」',
        },
        {
          item: 'Δ-TSP 近似',
          condition: '完全图 + 非负权 + 三角不等式',
          algorithm: '最近邻点（算法 6.5）／克里斯托菲德斯-谢尔久科夫（算法 6.6）',
          complexity: '$O(n^2)$／$O(n^3)$',
          pitfall: '把近似比当成这一次的实际比值；或忘记三角不等式是近似比的前提',
        },
      ],
    },
  ],
  labs: ['lab-6-4-guess', 'lab-6-4-variants'],
  exercises: ['ex-6-4-a', 'ex-6-4-b', 'ex-6-4-c'],
  cards: ['card-6-4-1', 'card-6-4-2', 'card-6-4-3'],
  requires: ['sec-6-1', 'sec-6-2', 'sec-6-3'],
  usedBy: [],
  terms: [
    { zh: '旅行商问题', en: 'traveling salesman problem', aliases: ['TSP'] },
    { zh: '度量旅行商问题', en: 'metric traveling salesman problem', aliases: ['Δ-TSP'] },
    { zh: '近似比', en: 'approximation ratio' },
    { zh: '近似算法', en: 'approximation algorithm' },
    { zh: '最近邻点算法', en: 'nearest neighbor algorithm', aliases: ['算法 6.5'] },
    { zh: '克里斯托菲德斯-谢尔久科夫算法', en: 'Christofides-Serdyukov algorithm', aliases: ['算法 6.6'] },
    { zh: '三角不等式', en: 'triangle inequality' },
    { zh: '哈密尔顿圈', en: 'Hamiltonian cycle' },
  ],
};

export const ch06: Chapter = {
  number: 6,
  title: '赋权图',
  page: 71,
  opening:
    '当边带上权，「走过的边最少」就不再等于「走过的路最短」。本章要回答：距离、最小生成树、邮递路线、旅行商路线这四类问题，各自依赖什么前提、该用哪个算法、界有多紧。教材第 6 章开头没有问题栏（本问题由讲义补充），下面每节都从「先改一条边的权、猜一次结果」开始。',
  sections: [sec61, sec62, sec63, sec64],
  cheatsheet: [
    {
      item: '单源最短路',
      condition: '边权全为非负；含负权边则换贝尔曼-福特（可达部分不能有负圈）',
      algorithm: '迪杰斯特拉（算法 6.1）',
      complexity: '$O((n+m)\\log n)$',
      pitfall: '把负权边当普通边喂给迪杰斯特拉，会得到偏大的 $d$',
    },
    {
      item: '全源最短路',
      condition: '允许负权边，但不能有负圈',
      algorithm: '弗洛伊德-沃舍尔',
      complexity: '$O(n^3)$',
      pitfall: '有负圈时结果无意义，只能用来检测负圈',
    },
    {
      item: '最小生成树',
      condition: '图必须连通；权两两不同则唯一',
      algorithm: '普里姆（算法 6.2）／克拉斯克尔（算法 6.3）',
      complexity: '$O(m+n\\log n)$／$O(m\\log m)$',
      pitfall: '把「最短路树」当成「最小生成树」（图 6.2 上权和分别是 17 和 13）',
    },
    {
      item: '中国邮递员问题',
      condition: '非空连通、边权非负、允许重边',
      algorithm: '埃德蒙兹-约翰逊（算法 6.4）',
      complexity: '$O(n^3+m)$',
      pitfall: '忘了奇度顶点必须两两配对，或忘了配对代价取原图距离',
    },
    {
      item: 'TSP（精确）',
      condition: '完全图、边权非负（可含 ∞）；NP 难，无多项式精确算法',
      algorithm: '枚举／状态压缩',
      complexity: '指数级',
      pitfall: '以为完全图就「好算」',
    },
    {
      item: 'Δ-TSP 近似',
      condition: '完全图 + 非负权 + 三角不等式',
      algorithm: '最近邻点（算法 6.5）／克里斯托菲德斯-谢尔久科夫（算法 6.6）',
      complexity: '$O(n^2)$／$O(n^3)$',
      pitfall: '把近似比当成这一次的实际比值；或忘记三角不等式是近似比的前提',
    },
  ],
};
