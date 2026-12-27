// 第 8 章「独立、覆盖和支配」讲义内容（印刷页 114–131）。
// 事实来源：materials/notes/08a-ch8-p114-122.md、materials/notes/08b-ch8-p123-131.md，
// 以及附录 B 的思考题证明（materials/notes/12a-appendixB-p190-208.md）。
// 补充讲解（本站整理）一律标 tag: 'supplement'；原创练习标 tag: 'original'。
import type { Chapter, CheatRow, GraphSpec, Section } from './types';

// ---------------------------------------------------------------- 图

/** 图 8.1(b)：11 个顶点、16 条边（教材印刷页 114）。标签 v1..v11 对应教材的 v₁..v₁₁。 */
export const G81: GraphSpec = {
  vertices: [
    { label: 'v1', x: 110, y: 160 },
    { label: 'v2', x: 110, y: 400 },
    { label: 'v3', x: 240, y: 280 },
    { label: 'v4', x: 380, y: 150 },
    { label: 'v5', x: 380, y: 410 },
    { label: 'v6', x: 510, y: 280 },
    { label: 'v7', x: 640, y: 150 },
    { label: 'v8', x: 640, y: 410 },
    { label: 'v9', x: 740, y: 150 },
    { label: 'v10', x: 740, y: 280 },
    { label: 'v11', x: 740, y: 410 },
  ],
  // 边的书写顺序 = 教材 e1..e16 的顺序（算法 8.2 的输出依赖这个顺序）
  edges: [
    { u: 'v1', v: 'v2' }, // e1
    { u: 'v1', v: 'v3' }, // e2
    { u: 'v2', v: 'v3' }, // e3
    { u: 'v3', v: 'v4' }, // e4
    { u: 'v3', v: 'v5' }, // e5
    { u: 'v4', v: 'v5' }, // e6
    { u: 'v4', v: 'v6' }, // e7
    { u: 'v5', v: 'v6' }, // e8
    { u: 'v4', v: 'v7' }, // e9
    { u: 'v5', v: 'v8' }, // e10
    { u: 'v6', v: 'v7' }, // e11
    { u: 'v6', v: 'v8' }, // e12
    { u: 'v7', v: 'v8' }, // e13
    { u: 'v7', v: 'v9' }, // e14
    { u: 'v8', v: 'v10' }, // e15
    { u: 'v8', v: 'v11' }, // e16
  ],
};

/** 路 P4：v1–v2–v3–v4。算法 8.4 勘误例子，也是定理 8.7 / 8.21 近似比取等的图。 */
const P4: GraphSpec = {
  vertices: [
    { label: 'v1', x: 160, y: 280 },
    { label: 'v2', x: 320, y: 280 },
    { label: 'v3', x: 480, y: 280 },
    { label: 'v4', x: 640, y: 280 },
  ],
  edges: [
    { u: 'v1', v: 'v2' },
    { u: 'v2', v: 'v3' },
    { u: 'v3', v: 'v4' },
  ],
};

/** 奇圈 C5：König 定理在非二分图上失效的最小反例。 */
const C5: GraphSpec = {
  vertices: [
    { label: 'v1', x: 400, y: 100 },
    { label: 'v2', x: 571, y: 224 },
    { label: 'v3', x: 506, y: 425 },
    { label: 'v4', x: 294, y: 425 },
    { label: 'v5', x: 229, y: 224 },
  ],
  edges: [
    { u: 'v1', v: 'v2' },
    { u: 'v2', v: 'v3' },
    { u: 'v3', v: 'v4' },
    { u: 'v4', v: 'v5' },
    { u: 'v5', v: 'v1' },
  ],
};

/** 完全二分图 K_{2,3}：König 定理取等的小例子。 */
const K23: GraphSpec = {
  vertices: [
    { label: 'x1', x: 250, y: 180 },
    { label: 'x2', x: 250, y: 380 },
    { label: 'y1', x: 550, y: 140 },
    { label: 'y2', x: 550, y: 280 },
    { label: 'y3', x: 550, y: 420 },
  ],
  edges: [
    { u: 'x1', v: 'y1' },
    { u: 'x1', v: 'y2' },
    { u: 'x1', v: 'y3' },
    { u: 'x2', v: 'y1' },
    { u: 'x2', v: 'y2' },
    { u: 'x2', v: 'y3' },
  ],
};

/** 一条边 v1–v2 加一个孤立点 v3：定理 8.10 / 8.13 / 8.15 / 8.16 的「无孤立点」条件反例。 */
const GISO: GraphSpec = {
  vertices: [
    { label: 'v1', x: 200, y: 280 },
    { label: 'v2', x: 400, y: 280 },
    { label: 'v3', x: 600, y: 280 },
  ],
  edges: [{ u: 'v1', v: 'v2' }],
};

/** 彼得森图（教材图 1.6(a)）：外五边形 u1..u5、内五角星 w1..w5、5 条辐条。 */
export const PETERSEN: GraphSpec = {
  vertices: [
    { label: 'u1', x: 400, y: 100 },
    { label: 'u2', x: 571, y: 224 },
    { label: 'u3', x: 506, y: 425 },
    { label: 'u4', x: 294, y: 425 },
    { label: 'u5', x: 229, y: 224 },
    { label: 'w1', x: 400, y: 200 },
    { label: 'w2', x: 476, y: 255 },
    { label: 'w3', x: 447, y: 345 },
    { label: 'w4', x: 353, y: 345 },
    { label: 'w5', x: 324, y: 255 },
  ],
  edges: [
    { u: 'u1', v: 'u2' },
    { u: 'u2', v: 'u3' },
    { u: 'u3', v: 'u4' },
    { u: 'u4', v: 'u5' },
    { u: 'u5', v: 'u1' },
    { u: 'u1', v: 'w1' },
    { u: 'u2', v: 'w2' },
    { u: 'u3', v: 'w3' },
    { u: 'u4', v: 'w4' },
    { u: 'u5', v: 'w5' },
    { u: 'w1', v: 'w3' },
    { u: 'w2', v: 'w4' },
    { u: 'w3', v: 'w5' },
    { u: 'w4', v: 'w1' },
    { u: 'w5', v: 'w2' },
  ],
};

/** 双星树：两个中心各带 3 片叶子，用于检验算法 8.5 的候选点限制。 */
const DOUBLE_STAR: GraphSpec = {
  vertices: [
    { label: 'a', x: 275, y: 280 }, { label: 'b', x: 525, y: 280 },
    { label: '1', x: 165, y: 110 }, { label: '2', x: 90, y: 280 },
    { label: '3', x: 165, y: 450 }, { label: '4', x: 635, y: 110 },
    { label: '5', x: 710, y: 280 }, { label: '6', x: 635, y: 450 },
  ],
  edges: [
    { u: 'a', v: 'b' },
    { u: 'a', v: '1' }, { u: 'a', v: '2' }, { u: 'a', v: '3' },
    { u: 'b', v: '4' }, { u: 'b', v: '5' }, { u: 'b', v: '6' },
  ],
};

const ALLOWED = {
  selfLoops: false,
  multiEdges: false,
  negativeWeights: false,
  disconnected: false,
};

const TB = (page: number, bookRef?: string) =>
  bookRef ? ({ tag: 'textbook', page, bookRef } as const) : ({ tag: 'textbook', page } as const);
const SUP = { tag: 'supplement' } as const;
const ORI = { tag: 'original' } as const;

// ---------------------------------------------------------------- Python 参考实现

const PY81 = `# 算法 8.1：最小边覆盖集（最大边独立集 + 给每个未饱和顶点补一条关联边）
def max_matching(n, adj):
    """Edmonds 花算法 O(n^3)：返回 match 数组，-1 表示未饱和"""
    match = [-1] * n
    p = [-1] * n
    base = list(range(n))
    used = [False] * n
    blossom = [False] * n

    def lca(a, b):
        seen = [False] * n
        while True:
            a = base[a]
            seen[a] = True
            if match[a] == -1:
                break
            a = p[match[a]]
        while True:
            b = base[b]
            if seen[b]:
                return b
            b = p[match[b]]

    def mark_path(v, b, child):
        while base[v] != b:
            blossom[base[v]] = blossom[base[match[v]]] = True
            p[v] = child
            child = match[v]
            v = p[match[v]]

    def find_path(root):
        for i in range(n):
            used[i] = False
            p[i] = -1
            base[i] = i
        used[root] = True
        queue = [root]
        head = 0
        while head < len(queue):
            v = queue[head]
            head += 1
            for to in adj[v]:
                if base[v] == base[to] or match[v] == to:
                    continue
                if to == root or (match[to] != -1 and p[match[to]] != -1):
                    cur = lca(v, to)
                    for i in range(n):
                        blossom[i] = False
                    mark_path(v, cur, to)
                    mark_path(to, cur, v)
                    for i in range(n):
                        if blossom[base[i]]:
                            base[i] = cur
                            if not used[i]:
                                used[i] = True
                                queue.append(i)
                elif p[to] == -1:
                    p[to] = v
                    if match[to] == -1:
                        return to
                    nxt = match[to]
                    used[nxt] = True
                    queue.append(nxt)
        return -1

    for i in range(n):
        if match[i] == -1:
            v = find_path(i)
            while v != -1:
                pv = p[v]
                ppv = match[pv]
                match[v] = pv
                match[pv] = v
                v = ppv
    return match


def min_edge_cover(n, adj):
    """第 1 行：最大边独立集；第 2–6 行：给每个未饱和顶点补一条关联边"""
    match = max_matching(n, adj)
    I = [(i, match[i]) for i in range(n) if match[i] != -1 and i < match[i]]
    C = list(I)
    saturated = set()
    for u, v in I:
        saturated.update((u, v))
    for v in range(n):
        if v not in saturated:
            C.append((v, adj[v][0]))
    return C, I


# 样例：图 8.1(b)，顶点 v1..v11 用 0..10 表示
E81 = [(0, 1), (0, 2), (1, 2), (2, 3), (2, 4), (3, 4), (3, 5), (4, 5),
       (3, 6), (4, 7), (5, 6), (5, 7), (6, 7), (6, 8), (7, 9), (7, 10)]
adj81 = [[] for _ in range(11)]
for u, v in E81:
    adj81[u].append(v)
    adj81[v].append(u)
for lst in adj81:
    lst.sort()

C, I = min_edge_cover(11, adj81)
# I′ = [(0,1),(2,3),(4,5),(6,8),(7,9)] 即 {e1,e4,e8,e14,e15}
# C′ = I′ ∪ {(7,10)} 即 {e1,e4,e8,e14,e15,e16}，|C′| = 6
print(sorted(I), len(C))`;

const PY82 = `# 算法 8.2：极大边独立集（按给定边序贪心）
def maximal_matching(n, edges):
    saturated = [False] * n
    I = []
    for (u, v) in edges:                       # 第 1 行
        if not saturated[u] and not saturated[v]:   # 第 2 行
            I.append((u, v))                   # 第 3 行
            saturated[u] = saturated[v] = True  # 第 4–5 行
    return I


# 样例：图 8.1(b)，按 e1..e16 的顺序尝试
E81 = [(0, 1), (0, 2), (1, 2), (2, 3), (2, 4), (3, 4), (3, 5), (4, 5),
       (3, 6), (4, 7), (5, 6), (5, 7), (6, 7), (6, 8), (7, 9), (7, 10)]
print(maximal_matching(11, E81))
# [(0,1),(2,3),(4,5),(6,7)] 即 {e1,e4,e8,e13}，与教材图 8.6(f) 一致`;

const PY83 = `# 算法 8.3：较大点独立集（每轮取残余度最小的顶点）
def greedy_independent_set(n, adj):
    alive = [True] * n
    I = []
    while True:                                   # 第 1 行：V ≠ ∅
        cand = [v for v in range(n) if alive[v]]
        if not cand:
            break
        deg = {v: sum(1 for u in adj[v] if alive[u]) for v in cand}
        v = min(cand, key=lambda x: (deg[x], x))  # 第 2 行：arg min d(u)
        I.append(v)                                # 第 3 行
        alive[v] = False
        for u in adj[v]:
            alive[u] = False                       # 第 4 行：删 {v} ∪ N(v)
    return I


E81 = [(0, 1), (0, 2), (1, 2), (2, 3), (2, 4), (3, 4), (3, 5), (4, 5),
       (3, 6), (4, 7), (5, 6), (5, 7), (6, 7), (6, 8), (7, 9), (7, 10)]
adj81 = [[] for _ in range(11)]
for u, v in E81:
    adj81[u].append(v)
    adj81[v].append(u)
for lst in adj81:
    lst.sort()

print(greedy_independent_set(11, adj81))
# [8, 9, 10, 0, 3] 即 {v9,v10,v11,v1,v4}，与教材图 8.10 一致`;

const PY84 = `# 算法 8.4（按勘误修正）：较大点覆盖集
def maximal_matching(n, edges):
    saturated = [False] * n
    I = []
    for (u, v) in edges:
        if not saturated[u] and not saturated[v]:
            I.append((u, v))
            saturated[u] = saturated[v] = True
    return I


def greedy_vertex_cover(n, edges):
    I = maximal_matching(n, edges)      # 第 1 行
    C = set()
    for (u, v) in I:                    # 第 2 行
        C |= {u, v}                     # 第 3 行：勘误修正为 C ∪ {u, v}
    return sorted(C), I


# 样例：图 8.1(b)
E81 = [(0, 1), (0, 2), (1, 2), (2, 3), (2, 4), (3, 4), (3, 5), (4, 5),
       (3, 6), (4, 7), (5, 6), (5, 7), (6, 7), (6, 8), (7, 9), (7, 10)]
C, I = greedy_vertex_cover(11, E81)
# I′ = {e1,e4,e8,e13}，C = {v1..v8}，与教材印刷页 129 的例一致
print(C)`;

const PY84_ERRATA = `# 勘误例子：路 v1–v2–v3–v4，两条互不相邻的匹配边 (v1,v2) 与 (v3,v4)
def cover_corrected(n, edges):
    saturated = [False] * n
    I = []
    for (u, v) in edges:
        if not saturated[u] and not saturated[v]:
            I.append((u, v))
            saturated[u] = saturated[v] = True
    C = set()
    for (u, v) in I:
        C |= {u, v}          # 修正版：C ← C ∪ {u, v}
    return sorted(C), I


def cover_printed(n, edges):
    saturated = [False] * n
    I = []
    for (u, v) in edges:
        if not saturated[u] and not saturated[v]:
            I.append((u, v))
            saturated[u] = saturated[v] = True
    C = set()
    for (u, v) in I:
        C = {u, v}           # 第 1 次印刷的印法：把 C 覆盖掉
    return sorted(C), I


P4 = [(0, 1), (1, 2), (2, 3)]
print(cover_corrected(4, P4)[0])   # [0, 1, 2, 3]  → C = {v1,v2,v3,v4}，是点覆盖集
print(cover_printed(4, P4)[0])     # [2, 3]        → C = {v3,v4}，丢了 v1,v2，
                                   #                 边 v1–v2 不被覆盖，不是点覆盖集`;

const PY85 = `# 算法 8.5：较小点支配集（每轮取残余度最大的顶点）
def greedy_dominating_set(n, adj):
    alive = [True] * n
    D = []
    while True:                                   # 第 1 行：V ≠ ∅
        cand = [v for v in range(n) if alive[v]]
        if not cand:
            break
        deg = {v: sum(1 for u in adj[v] if alive[u]) for v in cand}
        v = max(cand, key=lambda x: (deg[x], -x))  # 第 2 行：arg max d(u)
        D.append(v)                                # 第 3 行
        alive[v] = False
        for u in adj[v]:
            alive[u] = False                       # 第 4 行：删 {v} ∪ N(v)
    return D


E81 = [(0, 1), (0, 2), (1, 2), (2, 3), (2, 4), (3, 4), (3, 5), (4, 5),
       (3, 6), (4, 7), (5, 6), (5, 7), (6, 7), (6, 8), (7, 9), (7, 10)]
adj81 = [[] for _ in range(11)]
for u, v in E81:
    adj81[u].append(v)
    adj81[v].append(u)
for lst in adj81:
    lst.sort()

print(greedy_dominating_set(11, adj81))
# [7, 2, 8] 即 {v8,v3,v9}，与教材图 8.11 一致`;

// ---------------------------------------------------------------- 章末速查表

const CHEATSHEET: CheatRow[] = [
  {
    item: '边独立集（匹配）$\\alpha\'(G)$',
    condition: '任意图都有（$\\emptyset$）；上界 $\\lfloor \\nu/2\\rfloor$',
    algorithm: '花算法（5.1.2 节）',
    complexity: '教材未给统一式子',
    pitfall: '极大 ≠ 最大；教材的 $\\nu(G)$ 是**阶**（顶点数），不是匹配大小',
  },
  {
    item: '边覆盖集 $\\beta\'(G)$',
    condition: '当且仅当**无孤立点**；$\\alpha\'+\\beta\'=\\nu(G)$（定理 8.2）',
    algorithm: '算法 8.1：最大匹配 + 未饱和顶点各补一条边',
    complexity: '与最大匹配同阶',
    pitfall: '有孤立点就没有边覆盖集；$\\alpha\'=\\beta\'$ ⟺ 有完美匹配（推论 8.1）',
  },
  {
    item: '边支配集 $\\gamma\'(G)$',
    condition: '任意图；$\\gamma\'\\le\\alpha\'$（定理 8.3）；存在最小边支配集是极大匹配（定理 8.4）',
    algorithm: '算法 8.2（极大匹配贪心）',
    complexity: 'O(n+m)',
    pitfall: '近似比 2（定理 8.7），路 $P_4$ 上取等；极大匹配未必是最小边支配集',
  },
  {
    item: '点独立集 $\\alpha(G)$',
    condition: '任意图；与点覆盖集互为补集（思考题 8.23）',
    algorithm: '算法 8.3（每轮取残余度最小）',
    complexity: 'O(n^2+m)',
    pitfall: '近似比 $\\Delta(G)+1$（8.18）与 $\\frac{\\Delta(G)+2}{3}$（8.19，$\\Delta=0$ 时越界）',
  },
  {
    item: '点覆盖集 $\\beta(G)$',
    condition: '$\\alpha+\\beta=\\nu(G)$（定理 8.8）；$\\beta\\ge\\alpha\'$（定理 8.11）',
    algorithm: '算法 8.4（极大匹配的全部端点）',
    complexity: 'O(n+m)',
    pitfall: '近似比 2（定理 8.21）；**二分图**上 $\\beta=\\alpha\'$（定理 8.12）',
  },
  {
    item: '点支配集 $\\gamma(G)$',
    condition: '任意图；$\\gamma\\le\\alpha$（8.9）；无孤立点时 $\\gamma\\le\\beta$（8.10）、$\\gamma\\le\\alpha\'$（8.16）',
    algorithm: '算法 8.5（每轮取残余度最大）',
    complexity: 'O(n^2+m)',
    pitfall: '删去已支配点会缩小候选范围。定理 8.23 的对数界不适用于这个版本，见双星树反例',
  },
  {
    item: '极小 vs 最小',
    condition: '极小 = 删不动（包含意义下极大）；最小 = 数量最少',
    pitfall: '极大匹配可以远小于最大匹配；极小覆盖集/极小支配集可以远大于最小的',
  },
  {
    item: '二分图上的换算',
    condition: '$\\beta=\\alpha\'$（8.12）；无孤立点时 $\\alpha=\\beta\'$（8.14）',
    pitfall: '两个等式都只在二分图成立：奇圈 $C_5$ 上 $\\beta=3>\\alpha\'=2$',
  },
  {
    item: '算法 8.4 的勘误（印刷页 129）',
    condition: '第 3 行应为 $C\\leftarrow C\\cup\\{u,v\\}$',
    pitfall: '印成 $C\\leftarrow\\{u,v\\}$ 会丢掉前面已选的端点：$P_4$ 上只剩 $\\{v_3,v_4\\}$，不再是点覆盖集',
  },
  {
    item: '常见图族的闭式',
    condition: '$K_n$：$\\alpha\'=\\gamma\'=\\lfloor n/2\\rfloor$；$F_n$：$\\alpha\'=\\gamma\'=n$；$W_n$：$\\gamma\'=\\lfloor(n+2)/3\\rfloor$',
    pitfall: '2024 秋二.(5)(6)、三.(1)(2)(3) 与 2023 秋一.(6) 直接考这些',
  },
];

// ================================================================ 8.1

const sec81: Section = {
  id: 'sec-8-1',
  chapter: 8,
  number: '8.1',
  title: '边的独立、覆盖和支配',
  page: 115,
  subsections: [
    { number: '8.1.1', title: '理论', page: 115 },
    { number: '8.1.2', title: '算法', page: 118 },
  ],
  blocks: [
    {
      kind: 'callout',
      tone: 'tip',
      title: '考点速览 · 8.1 边的独立、覆盖和支配',
      items: [
        '**匹配、边覆盖与边支配**　最大匹配的大小记为 $\\alpha\'$，最小边覆盖集和最小边支配集的大小分别记为 $\\beta\'$ 和 $\\gamma\'$。',
        '**边覆盖**　图中没有孤立点时才有边覆盖集。先求最大匹配，再给每个未匹配顶点补一条关联边，就得到最小边覆盖集（算法 8.1）。',
        '**换算**　无孤立点时，$\\alpha\'+\\beta\'=\\nu(G)$，且 $\\alpha\'\\le\\beta\'$。等号成立当且仅当存在完美匹配（定理 8.1、8.2 和推论 8.1）。',
        '**边支配**　任一极大匹配都是边支配集，所以 $\\gamma\'\\le\\alpha\'$。算法 8.2 用极大匹配近似求解，近似比为 2。',
        '**易错点**　极小表示再删一条边就不满足条件，最小表示边数最少。教材和实验用 $\\nu(G)$ 表示阶、$\\alpha\'$ 表示边独立数，2024 年卷用 $\\nu$ 表示边独立数。',
      ],
    },
    {
      kind: 'heading',
      level: 3,
      text: '哪些边可以同时选？',
      anchor: 'recall',
    },
    {
      kind: 'p',
      text:
        '先选一条边，再试着选第二条。两条边若有公共端点，就会出现冲突。在没有冲突的前提下，最多能选多少条边？',
      source: SUP,
    },
    {
      kind: 'lab',
      lab: {
        id: 'lab-8-1-match',
        kind: 'select-set',
        title: '主动回忆：选出最大边独立集',
        question:
          '在图 8.1(b) 上选出尽可能多的边，让任意两条选中的边都没有公共端点。提交后比较你的结果和最大匹配，再换成路 $P_4$ 试一次。',
        graph: G81,
        allowed: ALLOWED,
        params: {
          property: 'matching',
          goal: 'max',
          variants: [
            { label: '图 8.1(b)', graph: G81 },
            { label: '路 P4', graph: P4 },
            { label: '彼得森图', graph: PETERSEN },
          ],
        },
        source: SUP,
      },
    },
    {
      kind: 'p',
      text:
        '教材第 114 页给出了 11 座城镇的道路图。赵、钱、孙三位专家各有一套加油站选址方案。赵希望尽量多选道路，任何两条都不相邻。钱希望用最少的道路照顾到每座城镇。孙也希望少选，但要求每条没选的道路都与某条已选道路相邻。三套方案分别对应**最大边独立集**、**最小边覆盖集**和**最小边支配集**。',
      source: TB(114, '章引言'),
    },
    {
      kind: 'figure',
      id: 'fig-8-1b',
      caption: '图 8.1(b)　加油站选址问题的图模型：11 个顶点、16 条边',
      source: TB(114, '图 8.1(b)'),
      graph: G81,
      note:
        '把图 8.1(a) 里的小镇缩成点，把弯路拉直，连接关系不变，就得到这张图。先找最右边的三座小镇，它们都只有一条路，其中 $v_{10}$ 和 $v_{11}$ 都通向 $v_8$。给每座城镇找一条有站的路时，这两条路能省掉哪条？一条也不能。下表按图 8.1(b) 的编号列出每条边的两个端点。',
    },
    {
      kind: 'table',
      caption: '图 8.1(b) 的边编号与端点对照（逐条核对自教材页图）',
      headers: ['边', '端点', '边', '端点'],
      rows: [
        ['$e_1$', '$v_1$–$v_2$', '$e_9$', '$v_4$–$v_7$'],
        ['$e_2$', '$v_1$–$v_3$', '$e_{10}$', '$v_5$–$v_8$'],
        ['$e_3$', '$v_2$–$v_3$', '$e_{11}$', '$v_6$–$v_7$'],
        ['$e_4$', '$v_3$–$v_4$', '$e_{12}$', '$v_6$–$v_8$'],
        ['$e_5$', '$v_3$–$v_5$', '$e_{13}$', '$v_7$–$v_8$'],
        ['$e_6$', '$v_4$–$v_5$', '$e_{14}$', '$v_7$–$v_9$'],
        ['$e_7$', '$v_4$–$v_6$', '$e_{15}$', '$v_8$–$v_{10}$'],
        ['$e_8$', '$v_5$–$v_6$', '$e_{16}$', '$v_8$–$v_{11}$'],
      ],
      source: TB(114, '图 8.1(b)'),
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: '记号提醒：ν(G) 是阶，不是匹配大小',
      text:
        '教材用 $\\nu(G)$ 表示图 $G$ 的**阶**（顶点数），所以定理 8.2 写成 $\\alpha\'(G)+\\beta\'(G)=\\nu(G)$。本站「点选集合」实验面板里的匹配大小记作 $\\alpha\'$，与教材一致；只有第 11 章（2024 卷）按试卷习惯把边独立数写作 $\\nu$、边覆盖数写作 $\\rho$，做题时注意区分。',
    },
    {
      kind: 'heading',
      level: 3,
      text: '8.1.1 理论：三个定义',
      anchor: 'theory',
    },
    {
      kind: 'definition',
      id: 'def-edge-independent',
      label: '定义（边独立集 / 极大 / 最大 / 边独立数）',
      text:
        '图 $G$ 的匹配、极大匹配、最大匹配分别称作 $G$ 的**边独立集**、**极大边独立集**、**最大边独立集**。用集合语言写：边子集 $I\'\\subseteq E$ 是边独立集，当且仅当对任意两条不同的边 $e,f\\in I\'$，$e$ 与 $f$ 不相邻（不共享端点）。$I\'$ 是**极大**边独立集，当且仅当 $I\'$ 是边独立集且对任意 $e\\in E\\setminus I\'$，$I\'\\cup\\{e\\}$ 不是边独立集（再加一条就冲突）。**最大**边独立集是边数最多的边独立集，其边数记作 $\\alpha\'(G)$，称作**边独立数**。',
      counterexample:
        '在图 8.1(b) 上，$\\{e_1,e_4\\}$ 是边独立集，但不是极大的（还能加 $e_8$）；$\\{e_1,e_4,e_8,e_{13}\\}$ 是**极大**的（剩下 12 条边每条都与已选边共享端点），却不是最大的——$\\alpha\'(G)=5$，因为 $\\{e_1,e_4,e_8,e_{14},e_{15}\\}$ 有 5 条边。',
      source: TB(115),
    },
    {
      kind: 'figure',
      id: 'fig-8-2a',
      caption: '图 8.2(a)　极大边独立集 {e1, e4, e8, e13}：再加任何一条边都会冲突',
      source: TB(115, '图 8.2(a)'),
      graph: G81,
      marks: {
        edges: {
          'v1-v2': ['selected'],
          'v3-v4': ['selected'],
          'v5-v6': ['selected'],
          'v7-v8': ['selected'],
        },
      },
      note: '粗实线 = 边独立集。它是**极大**的：$e_2,e_3,e_5,e_6,e_7,e_9,e_{10},e_{11},e_{12},e_{14},e_{15},e_{16}$ 全都与已选边共享端点。',
    },
    {
      kind: 'figure',
      id: 'fig-8-2b',
      caption: '图 8.2(b)　最大边独立集 {e1, e4, e8, e14, e15}：边独立数 α′(G) = 5',
      source: TB(115, '图 8.2(b)'),
      graph: G81,
      marks: {
        edges: {
          'v1-v2': ['selected'],
          'v3-v4': ['selected'],
          'v5-v6': ['selected'],
          'v7-v9': ['selected'],
          'v8-v10': ['selected'],
        },
      },
      note: '注意 $e_{14}=v_7$–$v_9$、$e_{15}=v_8$–$v_{10}$ 取代了 $e_{13}$，把 $v_9,v_{10}$ 也用上了，所以边数从 4 变成 5。',
    },
    {
      kind: 'definition',
      id: 'def-edge-cover',
      label: '定义（边覆盖集 / 极小 / 最小 / 边覆盖数）',
      text:
        '对图 $G=\\langle V,E\\rangle$ 和边子集 $C\'\\subseteq E$：若 $C\'$ 中所有边的端点的集合恰为 $V$（即对**任意**顶点 $v\\in V$，**存在** $e\\in C\'$ 使 $v$ 是 $e$ 的端点），则 $C\'$ 称作 $G$ 的**边覆盖集**。若 $G$ 的任何边覆盖集都不是 $C\'$ 的真子集，则 $C\'$ 是**极小**边覆盖集；边数最少的边覆盖集是**最小**边覆盖集，其边数记作 $\\beta\'(G)$，称作**边覆盖数**。前提：$G$ 必须**不含孤立点**，否则任何边子集都覆盖不了孤立点，$\\beta\'(G)$ 不存在。',
      counterexample:
        '图 8.1(b) 上，$\\{e_2,e_3,e_6,e_{11},e_{12},e_{14},e_{15},e_{16}\\}$（8 条）是边覆盖集但不是极小的（去掉 $e_{12}$ 仍覆盖）；$\\{e_2,e_3,e_6,e_{11},e_{14},e_{15},e_{16}\\}$（7 条）是**极小**的却不是最小的；最小边覆盖集有 6 条，如 $\\{e_1,e_4,e_8,e_{14},e_{15},e_{16}\\}$，$\\beta\'(G)=6$。',
      source: TB(116),
    },
    {
      kind: 'figure',
      id: 'fig-8-3a',
      caption: '图 8.3(a)　极小边覆盖集 {e2, e3, e6, e11, e14, e15, e16}：7 条，删任何一条都会漏点',
      source: TB(116, '图 8.3(a)'),
      graph: G81,
      marks: {
        edges: {
          'v1-v3': ['selected'],
          'v2-v3': ['selected'],
          'v4-v5': ['selected'],
          'v6-v7': ['selected'],
          'v7-v9': ['selected'],
          'v8-v10': ['selected'],
          'v8-v11': ['selected'],
        },
      },
      note: '教材正文中还提到一个 8 元边覆盖集 $\\{e_2,e_3,e_6,e_{11},e_{12},e_{14},e_{15},e_{16}\\}$（其中 $e_{12}$ 在本图里是虚线，未被选中）：它是边覆盖集，但不极小，所以图 8.3(a) 画的是 7 元那个。',
    },
    {
      kind: 'figure',
      id: 'fig-8-3b',
      caption: '图 8.3(b)　最小边覆盖集 {e1, e4, e8, e14, e15, e16}：边覆盖数 β′(G) = 6',
      source: TB(116, '图 8.3(b)'),
      graph: G81,
      marks: {
        edges: {
          'v1-v2': ['selected'],
          'v3-v4': ['selected'],
          'v5-v6': ['selected'],
          'v7-v9': ['selected'],
          'v8-v10': ['selected'],
          'v8-v11': ['selected'],
        },
      },
      note: '它正是图 8.2(b) 的最大边独立集再加一条 $e_{16}$——这就是算法 8.1 的做法，也解释了定理 8.2：$\\alpha\'+\\beta\'=5+6=11=\\nu(G)$。',
    },
    {
      kind: 'definition',
      id: 'def-edge-dominating',
      label: '定义（边支配集 / 极小 / 最小 / 边支配数）',
      text:
        '对图 $G=\\langle V,E\\rangle$ 和边子集 $D\'\\subseteq E$：若集合 $E\\setminus D\'$ 中的**每条**边都与 $D\'$ 中**至少一条**边相邻（共享端点），则 $D\'$ 称作 $G$ 的**边支配集**。若 $G$ 的任何边支配集都不是 $D\'$ 的真子集，则 $D\'$ 是**极小**边支配集；边数最少的边支配集是**最小**边支配集，其边数记作 $\\gamma\'(G)$，称作**边支配数**。注意：$D\'$ 内的边不需要互相支配，所以边支配集**不必**是匹配。',
      counterexample:
        '图 8.1(b) 上，$\\{e_1,e_4,e_5,e_8,e_{13}\\}$（5 条）是边支配集但不极小；$\\{e_1,e_4,e_8,e_{13}\\}$（4 条）是**极小**的却不是最小的；最小边支配集只有 3 条，如 $\\{e_1,e_6,e_{13}\\}$，$\\gamma\'(G)=3$。',
      source: TB(116),
    },
    {
      kind: 'figure',
      id: 'fig-8-4a',
      caption: '图 8.4(a)　极小边支配集 {e1, e4, e8, e13}：4 条，删任何一条都会留下不受支配的边',
      source: TB(116, '图 8.4(a)'),
      graph: G81,
      marks: {
        edges: {
          'v1-v2': ['selected'],
          'v3-v4': ['selected'],
          'v5-v6': ['selected'],
          'v7-v8': ['selected'],
        },
      },
      note: '它恰好也是图 8.2(a) 的极大边独立集——这不是巧合，见定理 8.4。',
    },
    {
      kind: 'figure',
      id: 'fig-8-4b',
      caption: '图 8.4(b)　最小边支配集 {e1, e6, e13}：边支配数 γ′(G) = 3',
      source: TB(116, '图 8.4(b)'),
      graph: G81,
      marks: {
        edges: {
          'v1-v2': ['selected'],
          'v4-v5': ['selected'],
          'v7-v8': ['selected'],
        },
      },
      note: '$e_1$ 支配 $e_1,e_2,e_3$；$e_6$ 支配 $e_4..e_8$；$e_{13}$ 支配 $e_9..e_{16}$，三段恰好覆盖全部 16 条边。',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: '「极小」与「最小」：本节最容易丢分的地方',
      text:
        '**极小**（minimal）是「包含意义下不能再删」：不存在真子集仍是该类集合；**最小**（minimum）是「数量最少」。极小集合可以有任意多个、大小各不相同；最小集合一定极小，但极小不必最小。图 8.1(b) 上的对照：极大边独立集 4 条 vs 最大 5 条；极小边覆盖集 7 条 vs 最小 6 条；极小边支配集 4 条 vs 最小 3 条。证明题里若只证「删不动」，得到的只是极小，不是最小。',
    },
    {
      kind: 'heading',
      level: 4,
      text: '思考题 8.1–8.16 要点',
      anchor: 'think-81',
    },
    {
      kind: 'table',
      caption: '思考题 8.1–8.16 要点（题号与页码见教材印刷页 117–121；结论为本站整理，并在小图上穷举验算）',
      headers: ['思考题', '要点'],
      rows: [
        ['8.1', '边独立集总有（$\\emptyset$）；边支配集总有（$E$ 本身，$E=\\emptyset$ 时 $\\emptyset$ 也算）；边覆盖集**当且仅当**图无孤立点'],
        ['8.2', '彼得森图：$\\alpha\'=5$，$\\beta\'=5$，$\\gamma\'=3$'],
        ['8.3', '$\\alpha\'\\le\\lfloor n/2\\rfloor$，无孤立点时 $\\beta\'\\ge\\lceil n/2\\rceil$。无边图 $\\gamma\'=0$，有边时 $\\gamma\'\\ge1$（星图取等）。若还知道边数和最大度，有边时 $\\gamma\'\\ge\\lceil m/(2\\Delta-1)\\rceil$（本站补充）'],
        ['8.4', '$K_n$（$n\\ge2$）：$\\alpha\'=\\lfloor n/2\\rfloor$，$\\beta\'=\\lceil n/2\\rceil$，$\\gamma\'=\\lfloor n/2\\rfloor$'],
        ['8.5', '$K_{m,n}$：$\\alpha\'=\\min\\{m,n\\}$，$\\beta\'=\\max\\{m,n\\}$，$\\gamma\'=\\min\\{m,n\\}$'],
        ['8.6', '边导出子图的连通分支：边独立集 $\\to$ 孤立边 $K_2$；极小边覆盖集 $\\to$ 星 $K_{1,k}$；极小边支配集 $\\to$ 星 $K_{1,k}$'],
        ['8.7', '定理 8.1 的证明（附录 B，印刷页 192）'],
        ['8.8', '等大的边独立集与边覆盖集 $\\Rightarrow$ $\\alpha\'=\\beta\'=n/2$，且两者都是完美匹配'],
        ['8.9', '定理 8.2 的证明（附录 B，印刷页 192）'],
        ['8.10', '推论 8.1 的证明（附录 B，印刷页 192）'],
        ['8.11', '边独立集不一定是边支配集（路 $P_4$ 取 $\\{e_1\\}$，$e_3$ 不与它相邻）；**极大**边独立集一定是边支配集'],
        ['8.12', '定理 8.3 的证明（附录 B，印刷页 193）'],
        ['8.13', '定理 8.4 与推论 8.2 的证明（附录 B，印刷页 193）'],
        ['8.14', '定理 8.5 的证明（附录 B，印刷页 194）'],
        ['8.15', '定理 8.6 的证明（附录 B，印刷页 194）'],
        ['8.16', '定理 8.7 的证明（附录 B，印刷页 194）'],
      ],
      source: SUP,
    },
    {
      kind: 'theorem',
      id: 'thm-8-1',
      label: '定理 8.1',
      logicalForm: '必要',
      problem: '边独立数与边覆盖数谁大谁小？',
      statement: '对于任意一个**不含孤立点**的图 $G$：$\\alpha\'(G)\\leqslant\\beta\'(G)$（公式 (8.1)）。',
      idea: '最大边独立集饱和 $2\\alpha\'$ 个顶点，要让边覆盖集关联到这些顶点，至少需要 $\\alpha\'$ 条边。',
      proof: [
        {
          text: '设 $I\'$ 是最大边独立集，$|I\'|=\\alpha\'(G)$，它饱和 $2\\cdot\\alpha\'(G)$ 个顶点，且这些顶点两两不同。',
          basis: '边独立集的定义：$I\'$ 中边两两不相邻',
        },
        {
          text: '设 $C\'$ 是任意一个边覆盖集。$C\'$ 必须覆盖全部 $\\nu(G)$ 个顶点，特别地要覆盖这 $2\\alpha\'(G)$ 个顶点。',
          basis: '边覆盖集的定义',
        },
        {
          text: '每条边至多覆盖 2 个顶点，所以 $|C\'|\\ge\\alpha\'(G)$；对所有 $C\'$ 取最小得 $\\beta\'(G)\\ge\\alpha\'(G)$。',
          basis: '一条边只有 2 个端点；$\\beta\'$ 是边覆盖数的最小值',
        },
      ],
      proofSource: TB(192, '思考题 8.7 证明'),
      necessity:
        '「不含孤立点」不能去掉：若图有孤立点，则边覆盖集根本不存在（$\\beta\'$ 无定义），不等式无从谈起。',
      source: TB(117),
    },
    {
      kind: 'theorem',
      id: 'thm-8-2',
      label: '定理 8.2',
      logicalForm: '充要',
      problem: '边独立数与边覆盖数之间的**精确**关系是什么？',
      statement: '对于任意一个**不含孤立点**的图 $G$：$\\alpha\'(G)+\\beta\'(G)=\\nu(G)$（公式 (8.2)）。',
      idea: '两个方向各造一个集合：$\\le$ 用「最大匹配 + 给未饱和顶点各补一条边」造边覆盖集；$\\ge$ 用「最小边覆盖集是若干颗星，每颗星取一条边」造边独立集。',
      proof: [
        {
          text: '$\\beta\'\\le\\nu-\\alpha\'$：设 $I\'$ 是最大边独立集。未被 $I\'$ 饱和的顶点有 $\\nu(G)-2\\alpha\'(G)$ 个；对每个这样的顶点 $v$，任取一条 $v$ 关联的边加入 $I\'$，得到边覆盖集，大小为 $\\alpha\'(G)+(\\nu(G)-2\\alpha\'(G))=\\nu(G)-\\alpha\'(G)$。',
          basis: '无孤立点保证每个顶点都有关联边；$I\'$ 极大故未饱和顶点的邻点都已被饱和，补进来的边两两不同',
        },
        {
          text: '$\\alpha\'\\ge\\nu-\\beta\'$：设 $C\'$ 是最小边覆盖集。由思考题 8.6，$G[C\']$ 的每个连通分支是完全二分图 $K_{1,k_i}$（星），故分支数为 $\\nu(G)-\\beta\'(G)$。',
          basis: '思考题 8.6：最小（因而极小）边覆盖集的边导出子图是若干颗星；星 $K_{1,k_i}$ 有 $k_i+1$ 个顶点，故 $\\nu(G)=\\sum(k_i+1)=|C\'|+\\text{分支数}$',
        },
        {
          text: '从每个分支任取一条边，各分支顶点不相交，得到的边独立集有 $\\nu(G)-\\beta\'(G)$ 条边，故 $\\alpha\'\\ge\\nu-\\beta\'$。',
          basis: '边独立集的定义；不同连通分支不共享顶点',
        },
        {
          text: '两式合并：$\\alpha\'+\\beta\'=\\nu(G)$。',
          basis: '上两行',
        },
      ],
      proofSource: TB(192, '思考题 8.9 证明'),
      necessity:
        '「不含孤立点」不能去掉：有孤立点时 $\\beta\'$ 不存在，等式无意义。',
      source: TB(117),
    },
    {
      kind: 'theorem',
      id: 'cor-8-1',
      label: '推论 8.1',
      logicalForm: '充要',
      problem: '什么时候边独立数恰好等于边覆盖数？',
      statement: '对于任意一个不含孤立点的图 $G$，$\\alpha\'(G)=\\beta\'(G)$ 当且仅当 $G$ 有完美匹配。',
      idea: '把定理 8.2 代进去：$\\alpha\'=\\beta\'$ 等价于 $2\\alpha\'=\\nu(G)$，也就是最大匹配饱和所有顶点。',
      proof: [
        {
          text: '由定理 8.2，$\\alpha\'+\\beta\'=\\nu(G)$，故 $\\alpha\'=\\beta\'$ 当且仅当 $\\alpha\'=\\nu(G)/2$。',
          basis: '定理 8.2',
        },
        {
          text: '$\\alpha\'=\\nu(G)/2$ 即最大边独立集饱和全部顶点，也就是 $G$ 有完美匹配。',
          basis: '完美匹配的定义：饱和所有顶点的匹配',
        },
      ],
      proofSource: TB(192, '思考题 8.10 证明'),
      source: TB(117),
    },
    {
      kind: 'theorem',
      id: 'thm-8-3',
      label: '定理 8.3',
      logicalForm: '必要',
      problem: '边独立数与边支配数谁大谁小？',
      statement: '对于任意一个图 $G$：$\\alpha\'(G)\\geqslant\\gamma\'(G)$（公式 (8.3)）。',
      idea: '最大边独立集是极大边独立集，而极大边独立集就是边支配集（思考题 8.11），所以它是一个大小为 $\\alpha\'$ 的边支配集。',
      proof: [
        {
          text: '由思考题 8.11，极大边独立集是边支配集。',
          basis: '思考题 8.11（若某条边不与极大边独立集中的边相邻，就可以把它加进去，与极大性矛盾）',
        },
        {
          text: '最大边独立集一定是极大边独立集，故它也是边支配集。',
          basis: '最大 ⇒ 极大（否则可扩充，与最大矛盾）',
        },
        {
          text: '于是 $\\gamma\'(G)\\le\\alpha\'(G)$。',
          basis: '边支配数是最小边支配集的大小，而这里已给出一个大小为 $\\alpha\'$ 的边支配集',
        },
      ],
      proofSource: TB(193, '思考题 8.12 证明'),
      source: TB(117),
    },
    {
      kind: 'theorem',
      id: 'thm-8-4',
      label: '定理 8.4',
      logicalForm: '充分',
      problem: '最小边支配集与极大边独立集有什么关系？',
      statement: '对于任意一个图，存在一个最小边支配集是极大边独立集。',
      idea: '把任意一个最小边支配集**逐步改造**：若它不是匹配，就挑一对相邻的边 $(u,v),(w,v)$，把 $(w,v)$ 换成 $w$ 关联的一条「干净」边 $(w,x)$（$x\\ne v$ 且与剩下的边都不相邻）。这样相邻边对数严格减少，集合大小不变，重复到不能再改就得到边独立集；边支配集 + 边独立集 ⇒ 极大边独立集。',
      proof: [
        {
          text: '若最小边支配集 $D\'$ 本身是匹配，因每条未选边都与某条选边相邻，就无法再往里添边。故 $D\'$ 已是极大匹配。',
          basis: '边支配集 + 边独立集 ⇒ 极大边独立集',
        },
        {
          text: '若 $D\'$ 不是边独立集，取相邻的 $(u,v)\\in D\'$ 与 $(w,v)\\in D\'$。先证 $w$ 还关联另一条边 $(w,x)$，$x\\ne v$：否则 $(w,v)$ 是 $w$ 关联的唯一边，$D\'\\setminus\\{(w,v)\\}$ 仍是边支配集，与 $D\'$ 最小矛盾。',
          basis: '若 $w$ 只关联 $(w,v)$，则删去 $(w,v)$ 后 $E\\setminus D\'$ 中的边仍被其余边支配',
        },
        {
          text: '令 $R=D\'\\setminus\\{(w,v)\\}$。由最小性，$R$ 会漏掉至少一条未选边。漏边原来靠 $(w,v)$ 支配，但 $(u,v)$ 仍在，所以凡是经过 $v$ 的边都没有漏掉。漏边只能形如 $(w,x)$，且它与 $R$ 中每条边都不相邻。',
          basis: '所有漏边都经过 $w$，补回其中任一条就能恢复支配。',
        },
        {
          text: '于是 $(D\'\\setminus\\{(w,v)\\})\\cup\\{(w,x)\\}$ 仍是最小边支配集，且其中相邻边的对数比 $D\'$ 更少。重复该过程直至得到边独立集。',
          basis: '相邻边对数是自然数，严格减少必终止；每步大小不变',
        },
      ],
      proofSource: TB(193, '思考题 8.13 证明'),
      source: TB(117),
    },
    {
      kind: 'theorem',
      id: 'cor-8-2',
      label: '推论 8.2',
      logicalForm: '充要',
      problem: '边支配数能不能用极大边独立集来刻画？',
      statement: '对于任意一个图，边支配数是最小的极大边独立集包含的边数。',
      idea: '定理 8.4 给出「某个极大边独立集的大小 = $\\gamma\'$」；再证不可能有更小的极大边独立集。',
      proof: [
        {
          text: '由定理 8.4，存在最小边支配集 $D\'$ 是极大边独立集，故边支配数是**某个**极大边独立集包含的边数。',
          basis: '定理 8.4',
        },
        {
          text: '反设存在极大边独立集 $I\'$ 满足 $|I\'|<|D\'|$。由思考题 8.11，$I\'$ 是边支配集，与 $D\'$ 是最小边支配集矛盾。',
          basis: '思考题 8.11；最小边支配集的定义',
        },
      ],
      proofSource: TB(193, '思考题 8.13 证明'),
      source: TB(118),
    },
    {
      kind: 'callout',
      tone: 'tip',
      title: '真题回链',
      text:
        '**真题回链**：2024 秋期末二.(5) 考 $F_n$（$n$ 个 $C_3$ 交于同一点）的边独立数、边覆盖数、边支配数；三.(1)(2)(3) 考完全图 $K_n$ 的这三个数；二.(9) 考「$\\forall v\\in V(F_n)$，$F_n-v$ 是否存在完美匹配」，落点在推论 8.1 与完美匹配。2023 秋期末一.(6) 考轮图 $W_n$ 的全部六个数。下方补充表已给出 $K_n$、$F_n$、$W_n$ 的闭式。',
    },
    {
      kind: 'table',
      caption: '常见图族的边侧三数（本站补充；全部由小图穷举验算，$K_n$ 验到 $n=7$，$F_n$ 验到 $n=6$，$W_n$ 验到 $n=18$）',
      headers: ['图族', '$\\alpha\'$', '$\\beta\'$', '$\\gamma\'$'],
      rows: [
        ['$K_n$（$n\\ge2$）', '$\\lfloor n/2\\rfloor$', '$\\lceil n/2\\rceil$', '$\\lfloor n/2\\rfloor$'],
        ['$F_n$（$n$ 个 $C_3$ 交于一点，$n\\ge1$）', '$n$', '$n+1$', '$n$'],
        ['$W_n$（$C_{n-1}$ 与一个孤立点的联，$n\\ge4$）', '$\\lceil(n-1)/2\\rceil$', '$n-\\lceil(n-1)/2\\rceil$', '$\\lfloor(n+2)/3\\rfloor$'],
        ['彼得森图', '$5$', '$5$', '$3$'],
        ['$K_{m,n}$', '$\\min\\{m,n\\}$', '$\\max\\{m,n\\}$', '$\\min\\{m,n\\}$'],
      ],
      source: SUP,
    },
    {
      kind: 'figure',
      id: 'fig-petersen',
      caption: '彼得森图（教材图 1.6(a)）：α′ = 5，β′ = 5，γ′ = 3',
      source: SUP,
      graph: PETERSEN,
      note: '思考题 8.2 的答案。它有完美匹配（$\\alpha\'=\\beta\'=5=\\nu/2$，符合推论 8.1），但最小边支配集只要 3 条边。',
    },
    {
      kind: 'callout',
      tone: 'tip',
      title: '教材勘误范围',
      text:
        '第 114–122 页没有对应的勘误。第 129 页算法 8.4 的修改见 [[sec-8-2]]。',
    },
    {
      kind: 'heading',
      level: 3,
      text: '8.1.2 算法',
      anchor: 'algo',
    },
    {
      kind: 'p',
      text:
        '5.1.2 节已经给出最大匹配（最大边独立集）的算法；本节两个算法都建在它之上：算法 8.1 把最大匹配扩成最小边覆盖集（由定理 8.2 保证最优），算法 8.2 用一次线性扫描得到极大匹配，再由思考题 8.11 得到一个边支配集。',
      source: TB(118),
    },
    {
      kind: 'algorithm',
      id: 'algo-8-1',
      label: '算法 8.1　计算最小边覆盖集的算法',
      input: '不含孤立点的图 $G=\\langle V,E\\rangle$。',
      output: '最小边覆盖集 $C\'$。',
      preconditions: [
        '$G$ 不含孤立点（否则边覆盖集不存在，算法第 5 行取不到边）。',
        '第 1 行需要能求出最大边独立集（5.1.2 节的花算法）。',
      ],
      invariant: '第 2 行之后恒有 $I\'\\subseteq C\'$；第 3–6 行结束后，$C\'$ 中所有边的端点集合恰为 $V$。',
      pseudocode: [
        'I′ ← G 的最大边独立集;',
        'C′ ← I′;',
        'foreach v ∈ V do',
        '│   if v 未被 I′ 饱和 then',
        '│   │   e ← v 关联的任意一条边;',
        '│   │   C′ ← C′ ∪ {e};',
        '输出 (C′);',
      ],
      correctness:
        '先证 $C\'$ 是边覆盖集：被 $I\'$ 饱和的顶点已由 $I\'$ 中的边覆盖，未饱和的顶点由第 5–6 行补进来的边覆盖。再证最小：$|C\'|=|I\'|+(\\nu(G)-2|I\'|)=\\nu(G)-\\alpha\'(G)=\\beta\'(G)$（定理 8.2）。注意第 5 行「任意一条」是自由的：未饱和顶点 $v$ 的邻点必已被饱和（否则 $I\'$ 可扩充），所以不同顶点补进来的边必不相同，大小计算成立。输出不唯一，教材举例说可能是 $\\{e_1,e_4,e_8,e_{14},e_{15},e_{16}\\}$，也可能是 $\\{e_1,e_5,e_7,e_{14},e_{15},e_{16}\\}$。',
      complexity:
        '主要步骤是第 1 行的最大边独立集，教材只说明「时间复杂度与计算最大边独立集的算法（例如花算法）的时间复杂度相同」，未给出具体式子；第 2–7 行是 $O(n+m)$。',
      storage: '邻接表 + 匹配数组 match[]（第 1 行给出），第 3–6 行只需对每个顶点查一次饱和标记与邻接表首项。',
      python: PY81,
      lab: 'lab-8-1-maximal',
      source: TB(118),
    },
    {
      kind: 'figure',
      id: 'fig-8-5',
      caption: '图 8.5　算法 8.1 在图 8.1(b) 上的运行结果：最大边独立集加一条 e16 得到最小边覆盖集',
      source: TB(119, '图 8.5'),
      graph: G81,
      marks: {
        edges: {
          'v1-v2': ['selected'],
          'v3-v4': ['selected'],
          'v5-v6': ['selected'],
          'v7-v9': ['selected'],
          'v8-v10': ['selected'],
          'v8-v11': ['highlight'],
        },
        vertices: { v11: ['unmatched'] },
      },
      note: '(a) 粗实线 $I\'=\\{e_1,e_4,e_8,e_{14},e_{15}\\}$，灰色顶点 $v_{11}$ 是唯一未被 $I\'$ 饱和的顶点；(b) 第 5–6 行为 $v_{11}$ 补上 $e_{16}$，得 $C\'=\\{e_1,e_4,e_8,e_{14},e_{15},e_{16}\\}$，$|C\'|=6=\\beta\'(G)$。',
    },
    {
      kind: 'theorem',
      id: 'thm-8-5',
      label: '定理 8.5',
      logicalForm: '充分',
      problem: '算法 8.1 输出的是不是最小边覆盖集？',
      statement: '算法 8.1 输出的集合 $C\'$ 是图 $G$ 的最小边覆盖集。',
      idea: '覆盖性逐顶点检查；最优性直接用定理 8.2 算大小。',
      proof: [
        {
          text: '$C\'$ 是边覆盖集：被 $I\'$ 饱和的顶点由 $I\'\\subseteq C\'$ 中的边覆盖；未被饱和的顶点由第 5–6 行加入的边覆盖。',
          basis: '算法 8.1 第 2–6 行',
        },
        {
          text: '$|C\'|=|I\'|+(\\nu(G)-2|I\'|)=\\alpha\'(G)+(\\nu(G)-2\\alpha\'(G))=\\nu(G)-\\alpha\'(G)=\\beta\'(G)$。',
          basis: '定理 8.2',
        },
      ],
      proofSource: TB(194, '思考题 8.14 证明'),
      source: TB(119),
    },
    {
      kind: 'algorithm',
      id: 'algo-8-2',
      label: '算法 8.2　计算极大边独立集的算法',
      input: '图 $G=\\langle V,E\\rangle$。',
      output: '极大边独立集 $I\'$。',
      preconditions: [
        '初值：集合 $I\'$ 初值为 $\\varnothing$；$V$ 中所有顶点的 saturated 初值为 false。',
        '边按某个给定顺序依次尝试（教材例子用 $e_1,e_2,\\dots,e_{16}$），输出依赖这个顺序。',
      ],
      invariant: '每轮结束时 $I\'$ 是边独立集；saturated 属性为 true 的顶点恰是 $I\'$ 中边的端点。',
      pseudocode: [
        'foreach (u, v) ∈ E do',
        '│   if u.saturated = false 且 v.saturated = false then',
        '│   │   I′ ← I′ ∪ {(u, v)};',
        '│   │   u.saturated ← true;',
        '│   │   v.saturated ← true;',
        '输出 (I′);',
      ],
      correctness:
        '先证 $I\'$ 是边独立集：只有两端都未饱和的边才被加入，所以对每个顶点 $v$，$I\'$ 中至多含一条 $v$ 关联的边。再证极大：算法结束时，$E\\setminus I\'$ 中每条边 $(u,v)$ 之所以没被加入，是因为 $u$ 或 $v$ 已被饱和，即它与 $I\'$ 中某条边相邻，故无法再加入。',
      complexity: '对阶为 $n$、边数为 $m$ 的图，时间复杂度为 $O(n+m)$。',
      storage: '边表（按给定顺序扫描一遍）+ 每个顶点一个 saturated 布尔数组；不需要邻接表。',
      python: PY82,
      lab: 'lab-8-1-maximal',
      source: TB(120),
    },
    {
      kind: 'figure',
      id: 'fig-8-6',
      caption: '图 8.6　算法 8.2 在图 8.1(b) 上的运行过程：依次加入 e1、e4、e8、e13',
      source: TB(120, '图 8.6'),
      graph: G81,
      marks: {
        edges: {
          'v1-v2': ['selected'],
          'v3-v4': ['selected'],
          'v5-v6': ['selected'],
          'v7-v8': ['selected'],
        },
        vertices: {
          v1: ['saturated'],
          v2: ['saturated'],
          v3: ['saturated'],
          v4: ['saturated'],
          v5: ['saturated'],
          v6: ['saturated'],
          v7: ['saturated'],
          v8: ['saturated'],
        },
      },
      note: '黑色顶点 = saturated 为 true；$v_9,v_{10},v_{11}$ 始终未饱和，因为它们唯一关联的边 $e_{14},e_{15},e_{16}$ 都与已选边共享端点。最终 $I\'=\\{e_1,e_4,e_8,e_{13}\\}$，正是图 8.2(a) 的极大边独立集。',
    },
    {
      kind: 'theorem',
      id: 'thm-8-6',
      label: '定理 8.6',
      logicalForm: '充分',
      problem: '算法 8.2 输出的确实是极大边独立集吗？',
      statement: '算法 8.2 输出的集合 $I\'$ 是图 $G$ 的极大边独立集。',
      idea: '边独立性来自 saturated 检查；极大性来自「没被加入的边必与已选边相邻」。',
      proof: [
        {
          text: '$I\'$ 是边独立集：第 2 行保证只有两端都未饱和的边才加入，故每个顶点至多被 $I\'$ 中一条边关联。',
          basis: '算法 8.2 第 2–5 行',
        },
        {
          text: '$I\'$ 是极大的：$E\\setminus I\'$ 中每条边未被加入的原因是端点 $u$ 或 $v$ 已被 $I\'$ 饱和，即与 $I\'$ 中某条边相邻，因此 $I\'\\cup\\{e\\}$ 不是边独立集。',
          basis: '算法 8.2 第 2 行；极大边独立集的定义',
        },
      ],
      proofSource: TB(194, '思考题 8.15 证明'),
      source: TB(121),
    },
    {
      kind: 'theorem',
      id: 'thm-8-7',
      label: '定理 8.7（算法 8.2 的近似比）',
      logicalForm: '充分',
      problem: '把极大边独立集当作最小边支配集的近似，最坏会差多少？',
      statement: '极大边独立集包含的边的数量不超过最小边支配集包含的边数的 **2 倍**。',
      idea: '取一个**最小的极大**边独立集 $I\'_m$（由推论 8.2 它的边数就是 $\\gamma\'$）。若算法输出的 $I\'$ 超过 $2|I\'_m|$，由鸽巢原理 $I\'$ 中必有一条边两个端点都没被 $I\'_m$ 饱和，与 $I\'_m$ 的极大性矛盾。',
      proof: [
        {
          text: '设 $I\'_m$ 是最小的极大边独立集，由推论 8.2 有 $\\gamma\'(G)=|I\'_m|$。',
          basis: '推论 8.2',
        },
        {
          text: '反设 $|I\'|>2|I\'_m|$。$I\'_m$ 饱和 $2|I\'_m|$ 个顶点，这些顶点至多关联 $2|I\'_m|$ 条两两不相邻的边。',
          basis: '边独立集的定义：每个被饱和顶点恰关联 $I\'_m$ 中一条边',
        },
        {
          text: '于是 $I\'$ 中至少有一条边的两个端点都未被 $I\'_m$ 饱和，这条边与 $I\'_m$ 中任何边都不相邻，与 $I\'_m$ 的极大性矛盾。',
          basis: '极大边独立集的定义',
        },
        {
          text: '故 $|I\'|\\le 2|I\'_m|=2\\gamma\'(G)$。',
          basis: '第 1、3 步',
        },
      ],
      proofSource: TB(194, '思考题 8.16 证明'),
      necessity:
        '近似比 2 **取得到**：路 $P_4$（$v_1$–$v_2$–$v_3$–$v_4$）按顺序尝试得到极大匹配 $\\{e_1,e_3\\}$（2 条），而 $\\gamma\'(P_4)=1$（中间那条 $e_2$ 单独就支配全部 3 条边），$2=2\\times1$。',
      source: TB(121),
    },
    {
      kind: 'callout',
      tone: 'intuition',
      title: '课外阅读（教材印刷页 121）',
      text:
        '在某种特定猜想成立的前提下，对于任意小的常数 $\\epsilon>0$，最小边支配集的计算具有 $(2-\\epsilon)$ 不可近似性。因此，以极大边独立集作为最小边支配集的近似，在理论上也许已足够精确了。',
    },
    {
      kind: 'heading',
      level: 3,
      text: '动手实验',
      anchor: 'labs',
    },
    {
      kind: 'lab',
      lab: {
        id: 'lab-8-1-cover',
        kind: 'select-set',
        title: '点选边覆盖集：体验「无孤立点」前提',
        question:
          '选出**最少**的边，使每个顶点都被覆盖。切到第二张图（含孤立点）看看会发生什么——这是定理 8.1 / 8.2 的前提条件。',
        graph: G81,
        allowed: ALLOWED,
        params: {
          property: 'edge-cover',
          goal: 'min',
          variants: [
            { label: '图 8.1(b)（无孤立点）', graph: G81 },
            { label: '含孤立点的图', graph: GISO },
            { label: '彼得森图', graph: PETERSEN },
          ],
        },
        source: SUP,
      },
    },
    {
      kind: 'lab',
      lab: {
        id: 'lab-8-1-dom',
        kind: 'select-set',
        title: '点选边支配集：极小 vs 最小',
        question:
          '选出**最少**的边，使集合外的每条边都与被选边相邻。先在图 8.1(b) 上试，再在路 $P_4$ 上看「1 条就够」的情形（定理 8.7 的取等例子）。',
        graph: G81,
        allowed: ALLOWED,
        params: {
          property: 'edge-dominating-set',
          goal: 'min',
          variants: [
            { label: '图 8.1(b)', graph: G81 },
            { label: '路 P4', graph: P4 },
            { label: '彼得森图', graph: PETERSEN },
          ],
        },
        source: SUP,
      },
    },
    {
      kind: 'lab',
      lab: {
        id: 'lab-8-1-maximal',
        kind: 'algo-player',
        title: '单步播放算法 8.2（极大边独立集）',
        question:
          '逐步观察：每条边要么两端都未饱和而被加入，要么因为端点已饱和而被跳过。跑完后对照图 8.6，输出正是 $\\{e_1,e_4,e_8,e_{13}\\}$。',
        graph: G81,
        allowed: ALLOWED,
        params: { algorithm: 'maximal-matching' },
        algorithmId: 'maximal-matching',
        source: SUP,
      },
    },
    {
      kind: 'lab',
      lab: {
        id: 'lab-8-1-compare',
        kind: 'compare-runs',
        title: '并排对照：极大匹配 vs 最大匹配',
        question:
          '同一条扫描顺序下，「极大」与「最大」差多少？在图 8.1(b) 上两者分别是 4 条与 5 条；换成路 $P_4$ 可以看到更极端的差别。',
        graph: G81,
        allowed: ALLOWED,
        params: { algorithms: ['maximal-matching', 'max-matching'] },
        source: SUP,
      },
    },
    {
      kind: 'heading',
      level: 3,
      text: '完整例题',
      anchor: 'example',
    },
    {
      kind: 'example',
      id: 'ex-8-1',
      label: '例 8.1（本站原创）',
      text:
        '**题目**：对图 8.1(b)（$\\nu(G)=11$，$m=16$）求 $\\alpha\'(G)$、$\\beta\'(G)$、$\\gamma\'(G)$，并验证定理 8.1–8.3。\n\n**第 1 步（边独立数）**：图中 $\\{e_1,e_4,e_8,e_{14},e_{15}\\}$ 是 5 条两两不相邻的边，故 $\\alpha\'\\ge5$；又 $2\\alpha\'\\le\\nu(G)=11$，所以 $\\alpha\'\\le5$。得 $\\alpha\'(G)=5$。\n\n**第 2 步（边覆盖数）**：由定理 8.2，$\\beta\'=\\nu(G)-\\alpha\'=11-5=6$；具体取 $C\'=\\{e_1,e_4,e_8,e_{14},e_{15},e_{16}\\}$，$v_{11}$ 由 $e_{16}$ 覆盖。\n\n**第 3 步（边支配数）**：$\\{e_1,e_6,e_{13}\\}$ 支配全部 16 条边，故 $\\gamma\'\\le3$；而 $e_1$ 只支配 $e_1,e_2,e_3$，$e_6$ 只支配 $e_4..e_8$，$e_{13}$ 支配 $e_9..e_{16}$ 中与 $v_7,v_8$ 关联的边，三条边各管一段，缺一不可（删掉任一条，对应那一段的边就不受支配），故 $\\gamma\'(G)=3$。\n\n**第 4 步（验证）**：$\\gamma\'=3\\le\\alpha\'=5$（定理 8.3），$\\alpha\'=5\\le\\beta\'=6$（定理 8.1），$\\alpha\'+\\beta\'=5+6=11=\\nu(G)$（定理 8.2）；$\\alpha\'\\ne\\beta\'$，故图 8.1(b) 没有完美匹配（推论 8.1），与 $v_{11}$ 度为 1 相符。',
      source: ORI,
      graph: G81,
      marks: {
        edges: {
          'v1-v2': ['selected'],
          'v3-v4': ['selected'],
          'v5-v6': ['selected'],
          'v7-v9': ['selected'],
          'v8-v10': ['selected'],
          'v8-v11': ['highlight'],
          'v4-v5': ['path'],
          'v7-v8': ['path'],
        },
        vertices: { v11: ['unmatched'] },
      },
    },
    {
      kind: 'heading',
      level: 3,
      text: '原创自测',
      anchor: 'selftest',
    },
    {
      kind: 'exercise',
      exercise: {
        id: 'ex-8-1-1',
        kind: 'understand',
        level: 1,
        prompt:
          '判断下列说法（多选）。图 $G$ 不含孤立点。',
        multi: true,
        options: [
          {
            text: '极大边独立集一定是最小边支配集',
            explain: '错。极大边独立集是边支配集（思考题 8.11），但未必最小：$P_4$ 上 $\\{e_1,e_3\\}$ 是极大边独立集，而 $\\gamma\'(P_4)=1$。',
          },
          {
            text: '最小边支配集可以是极大边独立集',
            correct: true,
            explain: '对。定理 8.4 保证存在一个最小边支配集是极大边独立集；推论 8.2 进一步说 $\\gamma\'$ 就是「最小的极大边独立集」的边数。',
          },
          {
            text: '边覆盖集一定是边支配集',
            correct: true,
            explain:
              '对（本站补充引理，已穷举验算）。任取 $f=(x,y)\\notin C\'$。$C\'$ 是边覆盖集，所以 $x$ 是 $C\'$ 中某条边 $e$ 的端点；$e$ 与 $f$ 都关联 $x$，故相邻。于是 $E\\setminus C\'$ 中每条边都被支配，$C\'$ 是边支配集。注意这个论证用到了「无孤立点」（否则 $C\'$ 不存在）。',
          },
          {
            text: '$\\alpha\'(G)=\\beta\'(G)$ 当且仅当 $G$ 有完美匹配',
            correct: true,
            explain: '对。推论 8.1（前提：无孤立点）。',
          },
        ],
        hints: [
          '先把「极小 / 最小」「边独立 / 边覆盖 / 边支配」三组概念分开。',
          '第 1 项想一想路 $P_4$：中间那条边单独就能支配全部 3 条边。',
          '第 3 项不要凭直觉：任取一条不在 $C\'$ 里的边 $f=(x,y)$，顶点 $x$ 必须被 $C\'$ 中某条边覆盖，那条边与 $f$ 有什么共同点？',
        ],
        solution:
          '正确选项是第 2、3、4 项。\n\n第 1 项错：极大边独立集只是边支配集（思考题 8.11），不保证最小。路 $P_4$ 上 $\\{e_1,e_3\\}$ 是极大边独立集（2 条），而中间那条 $e_2$ 单独就支配了全部 3 条边，$\\gamma\'(P_4)=1$。\n\n第 2 项对：定理 8.4 说存在一个最小边支配集是极大边独立集；推论 8.2 进一步说 $\\gamma\'$ 就是「最小的极大边独立集」的边数。\n\n第 3 项对（本站补充引理）：设 $C\'$ 是边覆盖集，$f=(x,y)\\in E\\setminus C\'$。因为 $C\'$ 覆盖顶点 $x$，存在 $e\\in C\'$ 使 $x$ 是 $e$ 的端点；$e$ 与 $f$ 都关联 $x$，所以相邻。故 $E\\setminus C\'$ 中每条边都与 $C\'$ 中某条边相邻，$C\'$ 是边支配集。\n\n第 4 项对：推论 8.1。',
        source: ORI,
      },
    },
    {
      kind: 'exercise',
      exercise: {
        id: 'ex-8-1-2',
        kind: 'derive',
        level: 1,
        prompt:
          '在下面的路 $P_4$（$v_1$–$v_2$–$v_3$–$v_4$）上求边支配数 $\\gamma\'(P_4)$。（在输入框里填一个整数。）',
        answer: '1',
        validator: 'number',
        validatorParams: { expect: 1 },
        graph: P4,
        hints: [
          '边支配集只需让**集合外**的每条边都与集合内某条边相邻，集合内的边不必互相支配。',
          '中间那条边 $v_2$–$v_3$ 与另外两条边都相邻。',
        ],
        solution:
          '$\\gamma\'(P_4)=1$。取 $D\'=\\{v_2v_3\\}$：集合外的两条边 $v_1v_2$、$v_3v_4$ 分别与 $v_2v_3$ 共享端点 $v_2$、$v_3$，都被支配，所以 $D\'$ 是边支配集，$\\gamma\'\\le1$；又 $P_4$ 有边，$\\gamma\'\\ge1$。故 $\\gamma\'(P_4)=1$。\n\n对照：$\\alpha\'(P_4)=2$（$\\{v_1v_2,v_3v_4\\}$），$\\beta\'(P_4)=2$（$\\alpha\'+\\beta\'=\\nu=4$）。这也说明定理 8.7 的近似比 2 在 $P_4$ 上取等：算法 8.2 按 $e_1,e_2,e_3$ 顺序得到极大边独立集 $\\{e_1,e_3\\}$（2 条），而 $\\gamma\'=1$。',
        source: ORI,
      },
    },
    {
      kind: 'exercise',
      exercise: {
        id: 'ex-8-1-3',
        kind: 'proof',
        level: 2,
        prompt:
          '证明：若图 $G$ 有完美匹配，则 $G$ 的**每一个**最小边覆盖集都是完美匹配。',
        selfCheck: [
          '先由推论 8.1 写出 $\\alpha\'(G)=\\beta\'(G)=\\nu(G)/2$',
          '对任意最小边覆盖集 $C\'$，写出 $|C\'|=\\beta\'(G)=\\nu(G)/2$',
          '数端点：$|C\'|$ 条边共提供 $2|C\'|=\\nu(G)$ 个端点，而 $C\'$ 必须覆盖全部 $\\nu(G)$ 个顶点',
          '推出所有端点两两不同，故 $C\'$ 是边独立集且饱和全部顶点，即完美匹配',
        ],
        hints: [
          '由推论 8.1，有完美匹配时 $\\alpha\'=\\beta\'$；再由定理 8.2 得 $\\beta\'=\\nu(G)/2$。',
          '最小边覆盖集 $C\'$ 有 $\\nu(G)/2$ 条边，每条边提供 2 个端点，一共正好 $\\nu(G)$ 个端点。',
          '要覆盖 $\\nu(G)$ 个不同的顶点，这 $\\nu(G)$ 个端点必须两两不同。',
        ],
        solution:
          '设 $G$ 有完美匹配。由推论 8.1，$\\alpha\'(G)=\\beta\'(G)$；再由定理 8.2，$\\alpha\'+\\beta\'=\\nu(G)$，故 $\\beta\'(G)=\\nu(G)/2$。\n\n任取一个最小边覆盖集 $C\'$，则 $|C\'|=\\beta\'(G)=\\nu(G)/2$。$C\'$ 中每条边有 2 个端点，所以 $C\'$ 的端点（计重数）共 $2|C\'|=\\nu(G)$ 个；而 $C\'$ 是边覆盖集，必须覆盖全部 $\\nu(G)$ 个顶点。端点总数恰好等于顶点数，说明这 $\\nu(G)$ 个端点两两不同——即 $C\'$ 中任意两条边都不共享端点。\n\n于是 $C\'$ 是边独立集，且它的端点集合就是整个 $V$，即 $C\'$ 饱和全部顶点，所以 $C\'$ 是完美匹配。',
        source: ORI,
      },
    },
    {
      kind: 'cards',
      cards: [
        {
          id: 'card-8-1-1',
          front: '无孤立点时，$\\alpha\'(G)$ 与 $\\beta\'(G)$ 满足什么关系？',
          back:
            '$\\alpha\'(G)+\\beta\'(G)=\\nu(G)$（定理 8.2）。推论：$\\alpha\'=\\beta\'$ 当且仅当 $G$ 有完美匹配（推论 8.1）。注意 $\\nu(G)$ 是**阶**（顶点数）。',
          oneLine: '边独立数 + 边覆盖数 = 阶；两者相等 ⟺ 有完美匹配。',
          tags: ['8.1', '定理 8.2', '推论 8.1'],
        },
        {
          id: 'card-8-1-2',
          front: '最小边覆盖集怎么算？边支配集怎么近似？',
          back:
            '最小边覆盖集 = 最大边独立集 + 给每个未被饱和的顶点各补一条关联边（算法 8.1，精确，复杂度同最大匹配）。边支配集：任意极大边独立集就是边支配集（思考题 8.11），算法 8.2 在 $O(n+m)$ 内给出，近似比 2（定理 8.7），在路 $P_4$ 上取等。',
          oneLine: '最大匹配补边得最小边覆盖（精确）；极大匹配即边支配集（2-近似）。',
          tags: ['8.1', '算法 8.1', '算法 8.2', '定理 8.7'],
        },
        {
          id: 'card-8-1-3',
          front: '边独立集、极小边覆盖集、极小边支配集的边导出子图长什么样？',
          back:
            '边独立集：每条边自成一个连通分支（$K_2$）。极小边覆盖集与极小边支配集：每个连通分支都是星 $K_{1,k}$（思考题 8.6）。推论：最小边覆盖集 $C\'$ 的边导出子图含 $\\nu(G)-\\beta\'(G)$ 个分支。',
          oneLine: '匹配是孤立边；极小边覆盖/极小边支配都是若干颗星。',
          tags: ['8.1', '思考题 8.6'],
        },
      ],
    },
  ],
  labs: ['lab-8-1-match', 'lab-8-1-cover', 'lab-8-1-dom', 'lab-8-1-maximal', 'lab-8-1-compare'],
  exercises: ['ex-8-1-1', 'ex-8-1-2', 'ex-8-1-3'],
  cards: ['card-8-1-1', 'card-8-1-2', 'card-8-1-3'],
  requires: [],
  usedBy: ['sec-8-2'],
  terms: [
    { zh: '边独立集', en: 'edge independent set', aliases: ['匹配'] },
    { zh: '极大边独立集', en: 'maximal edge independent set', aliases: ['极大匹配'] },
    { zh: '最大边独立集', en: 'maximum edge independent set', aliases: ['最大匹配'] },
    { zh: '边独立数', en: 'edge independence number', aliases: ['α′'] },
    { zh: '边覆盖集', en: 'edge cover' },
    { zh: '极小边覆盖集', en: 'minimal edge cover' },
    { zh: '最小边覆盖集', en: 'minimum edge cover' },
    { zh: '边覆盖数', en: 'edge covering number', aliases: ['β′'] },
    { zh: '边支配集', en: 'edge dominating set' },
    { zh: '极小边支配集', en: 'minimal edge dominating set' },
    { zh: '最小边支配集', en: 'minimum edge dominating set' },
    { zh: '边支配数', en: 'edge domination number', aliases: ['γ′'] },
    { zh: '饱和', en: 'saturated' },
  ],
};

// ================================================================ 8.2

const sec82: Section = {
  id: 'sec-8-2',
  chapter: 8,
  number: '8.2',
  title: '顶点的独立、覆盖和支配',
  page: 121,
  subsections: [
    { number: '8.2.1', title: '理论', page: 122 },
    { number: '8.2.2', title: '算法', page: 126 },
  ],
  blocks: [
    {
      kind: 'callout',
      tone: 'tip',
      title: '考点速览 · 8.2 顶点的独立、覆盖和支配',
      items: [
        '**互补关系**　点独立集的补集是点覆盖集，反之亦然。因此 $\\alpha+\\beta=\\nu(G)$（定理 8.8）。',
        '**一般图**　$\\gamma\\le\\alpha$，$\\alpha\'\\le\\beta$。无孤立点时还有 $\\gamma\\le\\beta$、$\\alpha\\le\\beta\'$、$\\gamma\\le\\beta\'$ 和 $\\gamma\\le\\alpha\'$。',
        '**二分图**　$\\beta=\\alpha\'$（定理 8.12）。若无孤立点，还有 $\\alpha=\\beta\'$（定理 8.14）。奇圈 $C_5$ 是反例，$\\beta=3>\\alpha\'=2$。',
        '**近似算法**　求点独立集时每轮选剩余度最小的点；求点覆盖集时取极大匹配的全部端点，近似比为 2；求点支配集时，算法 8.5 在剩余图中选度最大的点，再删掉它和它的所有邻点。',
        '**易错点**　第 129 页算法 8.4 第 3 行应为 $C\\leftarrow C\\cup\\{u,v\\}$。漏掉并集符号，就会丢掉前几轮选中的顶点。',
      ],
    },
    {
      kind: 'heading',
      level: 3,
      text: '最多能选多少个互不相邻的顶点？',
      anchor: 'recall',
    },
    {
      kind: 'p',
      text:
        '选中一个顶点后，哪些点不能再选？试着选出尽可能多的顶点，使它们两两不相邻。',
      source: SUP,
    },
    {
      kind: 'lab',
      lab: {
        id: 'lab-8-2-is',
        kind: 'select-set',
        title: '主动回忆：选出最大点独立集',
        question:
          '点选顶点，凑出**最大**的点独立集（任意两个被选顶点都不相邻）。提交后与精确最优比较；再切到奇圈 $C_5$ 试试。',
        graph: G81,
        allowed: ALLOWED,
        params: {
          property: 'independent-set',
          goal: 'max',
          variants: [
            { label: '图 8.1(b)', graph: G81 },
            { label: '奇圈 C5', graph: C5 },
            { label: '彼得森图', graph: PETERSEN },
          ],
        },
        source: SUP,
      },
    },
    {
      kind: 'p',
      text:
        '把加油站改设在城镇里，三种要求就变成了三个选点问题。要使所选城镇两两不相邻且数量最多，求**最大点独立集**。要用最少的城镇覆盖每一条道路，求**最小点覆盖集**。要让每座没选的城镇都至少与一座入选城镇相邻，且入选城镇尽量少，求**最小点支配集**。这三个优化问题都是 NP 难的，本节介绍近似算法。',
      source: TB(121),
    },
    {
      kind: 'definition',
      id: 'def-vertex-independent',
      label: '定义（点独立集 / 极大 / 最大 / 点独立数）',
      text:
        '对图 $G=\\langle V,E\\rangle$ 和顶点子集 $I\\subseteq V$：若 $I$ 中的顶点**两两不相邻**（对任意 $u,v\\in I$，$u\\ne v$ 都有 $(u,v)\\notin E$），则 $I$ 称作 $G$ 的**点独立集**，简称**独立集**。若点独立集 $I$ 不是 $G$ 的任何点独立集的真子集，则 $I$ 是**极大**点独立集；顶点数最多的是**最大**点独立集，其大小记作 $\\alpha(G)$，称作**点独立数**（独立数）。',
      counterexample:
        '图 8.1(b) 上，$\\{v_1,v_4,v_9\\}$ 是点独立集但不极大（还能加 $v_8$）；$\\{v_1,v_4,v_8,v_9\\}$ 是**极大**的却不是最大的；最大点独立集有 5 个顶点，如 $\\{v_1,v_4,v_9,v_{10},v_{11}\\}$，$\\alpha(G)=5$。',
      source: TB(122),
    },
    {
      kind: 'figure',
      id: 'fig-8-7a',
      caption: '图 8.7(a)　极大点独立集 {v1, v4, v8, v9}：再加任何顶点都会相邻',
      source: TB(122, '图 8.7(a)'),
      graph: G81,
      marks: {
        vertices: {
          v1: ['selected'],
          v4: ['selected'],
          v8: ['selected'],
          v9: ['selected'],
        },
      },
      note: '注意 $v_{10},v_{11}$ 都不能加：$v_{10}$ 与 $v_8$ 相邻（$e_{15}$），$v_{11}$ 也与 $v_8$ 相邻（$e_{16}$）。',
    },
    {
      kind: 'figure',
      id: 'fig-8-7b',
      caption: '图 8.7(b)　最大点独立集 {v1, v4, v9, v10, v11}：点独立数 α(G) = 5',
      source: TB(122, '图 8.7(b)'),
      graph: G81,
      marks: {
        vertices: {
          v1: ['selected'],
          v4: ['selected'],
          v9: ['selected'],
          v10: ['selected'],
          v11: ['selected'],
        },
      },
      note: '把 $v_8$ 换成 $v_{10},v_{11}$ 就多出 1 个顶点：$v_{10},v_{11}$ 互不相邻，也不与 $v_1,v_4,v_9$ 相邻。',
    },
    {
      kind: 'definition',
      id: 'def-vertex-cover',
      label: '定义（点覆盖集 / 极小 / 最小 / 点覆盖数）',
      text:
        '对图 $G=\\langle V,E\\rangle$ 和顶点子集 $C\\subseteq V$：若 $C$ 中所有顶点关联的边的集合为边集 $E$（即对**任意**边 $(u,v)\\in E$，$u\\in C$ 或 $v\\in C$），则 $C$ 称作 $G$ 的**点覆盖集**，简称**覆盖集**。若 $G$ 的任何点覆盖集都不是 $C$ 的真子集，则 $C$ 是**极小**点覆盖集；顶点数最少的是**最小**点覆盖集，其大小记作 $\\beta(G)$，称作**点覆盖数**（覆盖数）。',
      counterexample:
        '图 8.1(b) 上，$\\{v_1,v_3,v_5,v_6,v_7,v_8,v_{10},v_{11}\\}$（8 个）是点覆盖集但不极小；$\\{v_1,v_3,v_5,v_6,v_7,v_{10},v_{11}\\}$（7 个）是**极小**的却不是最小的；最小点覆盖集有 6 个，如 $\\{v_1,v_3,v_5,v_6,v_7,v_8\\}$，$\\beta(G)=6$。',
      source: TB(122),
    },
    {
      kind: 'figure',
      id: 'fig-8-8a',
      caption: '图 8.8(a)　极小点覆盖集 {v1, v3, v5, v6, v7, v10, v11}：7 个，删任何一点都会漏边',
      source: TB(123, '图 8.8(a)'),
      graph: G81,
      marks: {
        vertices: {
          v1: ['selected'],
          v3: ['selected'],
          v5: ['selected'],
          v6: ['selected'],
          v7: ['selected'],
          v10: ['selected'],
          v11: ['selected'],
        },
      },
      note: '它的补集 $\\{v_2,v_4,v_8,v_9\\}$ 是另一个极大点独立集（4 个，与图 8.7(a) 的 $\\{v_1,v_4,v_8,v_9\\}$ 不同）。补集关系就是定理 8.8。',
    },
    {
      kind: 'figure',
      id: 'fig-8-8b',
      caption: '图 8.8(b)　最小点覆盖集 {v1, v3, v5, v6, v7, v8}：点覆盖数 β(G) = 6',
      source: TB(123, '图 8.8(b)'),
      graph: G81,
      marks: {
        vertices: {
          v1: ['selected'],
          v3: ['selected'],
          v5: ['selected'],
          v6: ['selected'],
          v7: ['selected'],
          v8: ['selected'],
        },
      },
      note: '补集 $\\{v_2,v_4,v_9,v_{10},v_{11}\\}$ 是 5 个顶点的最大点独立集（与图 8.7(b) 的 $\\{v_1,v_4,v_9,v_{10},v_{11}\\}$ 是不同的最大点独立集），验证 $\\alpha+\\beta=5+6=11=\\nu(G)$。',
    },
    {
      kind: 'definition',
      id: 'def-vertex-dominating',
      label: '定义（点支配集 / 极小 / 最小 / 点支配数）',
      text:
        '对图 $G=\\langle V,E\\rangle$ 和顶点子集 $D\\subseteq V$：若集合 $V\\setminus D$ 中的**每个**顶点都与 $D$ 中**至少一个**顶点相邻，则 $D$ 称作 $G$ 的**点支配集**，简称**支配集**。若 $G$ 的任何点支配集都不是 $D$ 的真子集，则 $D$ 是**极小**点支配集；顶点数最少的是**最小**点支配集，其大小记作 $\\gamma(G)$，称作**点支配数**（支配数）。注意：孤立点**必须**属于任何支配集（它没有邻点，只能自己支配自己）。',
      counterexample:
        '图 8.1(b) 上，$\\{v_3,v_7,v_9,v_{10},v_{11}\\}$（5 个）是点支配集但不极小；$\\{v_3,v_7,v_{10},v_{11}\\}$（4 个）是**极小**的却不是最小的；最小点支配集有 3 个，如 $\\{v_3,v_8,v_9\\}$，$\\gamma(G)=3$。',
      source: TB(123),
    },
    {
      kind: 'figure',
      id: 'fig-8-9a',
      caption: '图 8.9(a)　极小点支配集 {v3, v7, v10, v11}：4 个，删任何一点都会留下不受支配的顶点',
      source: TB(123, '图 8.9(a)'),
      graph: G81,
      marks: {
        vertices: {
          v3: ['selected'],
          v7: ['selected'],
          v10: ['selected'],
          v11: ['selected'],
        },
      },
      note: '思考题 8.26 的「私有邻点」特征：$v_3$ 的私有邻点可取 $v_2$（$N[v_2]\\cap D=\\{v_3\\}$），$v_7$ 的可取 $v_9$；而 $v_{10},v_{11}$ 在 $D$ 中都没有邻点，所以它们自己是自己的私有邻点（$N[v_{10}]\\cap D=\\{v_{10}\\}$）。',
    },
    {
      kind: 'figure',
      id: 'fig-8-9b',
      caption: '图 8.9(b)　最小点支配集 {v3, v8, v9}：点支配数 γ(G) = 3',
      source: TB(123, '图 8.9(b)'),
      graph: G81,
      marks: {
        vertices: {
          v3: ['selected'],
          v8: ['selected'],
          v9: ['selected'],
        },
      },
      note: '$v_3$ 管左半（$v_1,v_2,v_4,v_5$），$v_8$ 管右下（$v_5,v_6,v_7,v_{10},v_{11}$），$v_9$ 管 $v_7$。',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: '「极小」与「最小」在本节的三处对照',
      text:
        '图 8.1(b) 上：极大点独立集 4 个 vs 最大 5 个；极小点覆盖集 7 个 vs 最小 6 个；极小点支配集 4 个 vs 最小 3 个。**极小**只要求「删不动」，所以同一个图上极小集合的大小可以差很多（最小点覆盖集 6 个，极小点覆盖集可以是 7 个甚至更多）；**最小**才是数值最优。写证明时，证到「删不动」只能得到极小。',
    },
    {
      kind: 'heading',
      level: 4,
      text: '思考题 8.17–8.46 要点',
      anchor: 'think-82',
    },
    {
      kind: 'table',
      caption: '思考题 8.17–8.46 要点（题号与页码见教材印刷页 123–130；结论为本站整理，并在小图上穷举验算）',
      headers: ['思考题', '要点'],
      rows: [
        ['8.17', '点独立集（$\\emptyset$）、点覆盖集（$V$）、点支配集（$V$）都存在'],
        ['8.18', '彼得森图：$\\alpha=4$，$\\beta=6$，$\\gamma=3$'],
        ['8.19', '$\\alpha\\le n$（空图取等）；$\\beta\\ge0$（空图取等）；$\\gamma\\ge1$（$n\\ge1$）'],
        ['8.20', '阶为 $n\\ge2$ 的树满足 $\\alpha\\ge\\lceil n/2\\rceil$，$\\beta,\\gamma\\le\\lfloor n/2\\rfloor$。单点树的 $\\alpha=\\gamma=1$、$\\beta=0$'],
        ['8.21', '$K_n$（$n\\ge2$）：$\\alpha=1$，$\\beta=n-1$，$\\gamma=1$'],
        ['8.22', '$K_{m,n}$：$\\alpha=\\max\\{m,n\\}$，$\\beta=\\min\\{m,n\\}$；$\\gamma=1$（当 $\\min\\{m,n\\}=1$）否则 $\\gamma=2$'],
        ['8.23', '点独立集与点覆盖集互为补集，两个方向都成立'],
        ['8.24', '定理 8.8 的证明（附录 B，印刷页 195）'],
        ['8.25', '无孤立点时，点支配集的补集不一定是点支配集（路 $P_3$ 取 $D=\\{v_1,v_2\\}$，补集 $\\{v_3\\}$ 不支配 $v_1$）；但**极小**点支配集的补集一定是点支配集'],
        ['8.26', '极小点支配集 $D$ 中每个顶点 $v$ 都存在顶点 $u$（**允许 $u=v$**）满足 $N[u]\\cap D=\\{v\\}$，称作 $v$ 的私有邻点（本站补充，已穷举验算）'],
        ['8.27', '点独立集不一定是点支配集；极大点独立集是点支配集；极大点独立集也是极小点支配集'],
        ['8.28', '定理 8.9 的证明（附录 B，印刷页 195）'],
        ['8.29', '无孤立点时，点覆盖集是点支配集'],
        ['8.30', '定理 8.10 的证明（附录 B，印刷页 195）'],
        ['8.31', '定理 8.11 的证明（附录 B，印刷页 195）'],
        ['8.32', '等大的点覆盖集与边独立集 $\\Rightarrow$ $\\beta=\\alpha\'$，且该点覆盖集恰由边独立集每条边各取一个端点组成'],
        ['8.33', '定理 8.12 的证明（附录 B，印刷页 195–196）'],
        ['8.34', '定理 8.13 的证明（附录 B，印刷页 196）'],
        ['8.35', '等大的点独立集与边覆盖集 $\\Rightarrow$ $\\alpha=\\beta\'$'],
        ['8.36', '定理 8.14 的证明（附录 B，印刷页 196）'],
        ['8.37', '定理 8.15 的证明（附录 B，印刷页 196）'],
        ['8.38', '定理 8.16 的证明（附录 B，印刷页 196–197）'],
        ['8.39', '每轮 while 条件判定前，$V$ 中顶点都不与 $I$ 中任何顶点相邻'],
        ['8.40', '定理 8.17 的证明（附录 B，印刷页 197）'],
        ['8.41', '定理 8.18 的证明（附录 B，印刷页 197）'],
        ['8.42', '不考虑度时近似比仍不超过 $\\Delta(G)+1$：每轮仍然至多删除 $\\Delta(G)+1$ 个顶点，计数完全不变'],
        ['8.43', '定理 8.20 的证明（附录 B，印刷页 197）'],
        ['8.44', '定理 8.21 的证明（附录 B，印刷页 198）'],
        ['8.45', '每轮 while 条件判定前，不在 $D$ 中且不与 $D$ 中任何顶点相邻的顶点都在 $V$ 中'],
        ['8.46', '定理 8.22 的证明（附录 B，印刷页 198）'],
      ],
      source: SUP,
    },
    {
      kind: 'theorem',
      id: 'thm-8-8',
      label: '定理 8.8（Gallai 恒等式）',
      logicalForm: '充要',
      problem: '点独立数与点覆盖数之间的精确关系是什么？',
      statement: '对于任意一个图 $G$：$\\alpha(G)+\\beta(G)=\\nu(G)$（公式 (8.4)）。',
      idea: '点独立集与点覆盖集互为补集，所以最大点独立集与最小点覆盖集也互为补集。',
      proof: [
        {
          text: '由思考题 8.23，$I\\subseteq V$ 是点独立集当且仅当 $V\\setminus I$ 是点覆盖集。',
          basis: '思考题 8.23：$I$ 内无边 $\\iff$ 每条边至少有一个端点在 $V\\setminus I$',
        },
        {
          text: '因此最大点独立集与最小点覆盖集互为补集，$|I|+|C|=\\nu(G)$，即 $\\alpha(G)+\\beta(G)=\\nu(G)$。',
          basis: '第 1 步的补集对应；补集大小之和为 $\\nu(G)$',
        },
      ],
      proofSource: TB(195, '思考题 8.24 证明'),
      source: TB(124),
    },
    {
      kind: 'theorem',
      id: 'thm-8-9',
      label: '定理 8.9',
      logicalForm: '必要',
      problem: '点独立数与点支配数谁大谁小？',
      statement: '对于任意一个图 $G$：$\\alpha(G)\\geqslant\\gamma(G)$（公式 (8.5)）。',
      idea: '最大点独立集是极大点独立集，而极大点独立集是点支配集（思考题 8.27）。',
      proof: [
        {
          text: '由思考题 8.27，极大点独立集是点支配集。',
          basis: '思考题 8.27（若 $v\\notin I$ 不与 $I$ 中任何顶点相邻，则 $I\\cup\\{v\\}$ 仍是点独立集，与极大性矛盾）',
        },
        {
          text: '最大点独立集是极大点独立集，故它也是点支配集，于是 $\\gamma(G)\\le\\alpha(G)$。',
          basis: '最大 ⇒ 极大；$\\gamma$ 是最小点支配集的大小',
        },
      ],
      proofSource: TB(195, '思考题 8.28 证明'),
      source: TB(124),
    },
    {
      kind: 'theorem',
      id: 'thm-8-10',
      label: '定理 8.10',
      logicalForm: '必要',
      problem: '点覆盖数与点支配数谁大谁小？',
      statement: '对于任意一个**不含孤立点**的图 $G$：$\\beta(G)\\geqslant\\gamma(G)$（公式 (8.6)）。',
      idea: '无孤立点时点覆盖集是点支配集（思考题 8.29），最小点覆盖集因此也是点支配集。',
      proof: [
        {
          text: '由思考题 8.29，无孤立点时点覆盖集是点支配集。',
          basis: '思考题 8.29（任取 $v\\notin C$，$v$ 有关联边，该边的另一个端点必在 $C$ 中）',
        },
        {
          text: '最小点覆盖集也是点支配集，故 $\\beta(G)\\ge\\gamma(G)$。',
          basis: '第 1 步；$\\gamma$ 是最小点支配集的大小',
        },
      ],
      proofSource: TB(195, '思考题 8.30 证明'),
      necessity:
        '「不含孤立点」不能去掉：一条边 $v_1$–$v_2$ 加一个孤立点 $v_3$，$\\beta=1$（选 $v_1$ 即可覆盖唯一一条边），而 $\\gamma=2$（$v_3$ 必须进 $D$，$v_1,v_2$ 中还要再选一个来支配对方），$\\beta<\\gamma$。',
      source: TB(124),
    },
    {
      kind: 'theorem',
      id: 'thm-8-11',
      label: '定理 8.11',
      logicalForm: '必要',
      problem: '点覆盖数与边独立数谁大谁小？',
      statement: '对于任意一个图 $G$：$\\beta(G)\\geqslant\\alpha\'(G)$（公式 (8.7)）。',
      idea: '最大边独立集的 $\\alpha\'$ 条边两两不相邻，要覆盖它们至少需要 $\\alpha\'$ 个顶点。',
      proof: [
        {
          text: '设 $I\'$ 是最大边独立集，$|I\'|=\\alpha\'(G)$。$I\'$ 中的边两两不相邻。',
          basis: '边独立集的定义',
        },
        {
          text: '任一点覆盖集 $C$ 必须关联 $I\'$ 中每条边；由于这些边两两不共享端点，一条边至少要一个端点进 $C$，且不同边需要不同端点，故 $|C|\\ge|I\'|=\\alpha\'(G)$。',
          basis: '点覆盖集的定义；$I\'$ 中边两两不相邻',
        },
      ],
      proofSource: TB(195, '思考题 8.31 证明'),
      source: TB(124),
    },
    {
      kind: 'theorem',
      id: 'thm-8-12',
      label: '定理 8.12（柯尼希-艾盖尔瓦里定理）',
      logicalForm: '充分',
      problem: '二分图上点覆盖数与边独立数是否相等？',
      statement: '对于任意一个二分图 $G$：$\\beta(G)=\\alpha\'(G)$（公式 (8.8)）。',
      idea: '定理 8.11 已给 $\\beta\\ge\\alpha\'$；反方向从最小点覆盖集 $C$ 出发，把二分图按 $C$ 切成两个子图 $H$、$H\'$，分别用霍尔型判据（定理 5.5）造出饱和 $C\\cap X$、$C\\cap Y$ 的匹配，拼起来就是大小为 $|C|$ 的边独立集。',
      figure: {
        graph: K23,
        marks: {
          vertices: { x1: ['selected'], x2: ['selected'] },
          edges: { 'x1-y1': ['matched'], 'x2-y2': ['matched'] },
        },
        caption: 'K2,3：最小点覆盖集 {x1, x2}（2 个）与最大匹配 {x1y1, x2y2}（2 条）一样大，β = α′ = 2',
      },
      proof: [
        {
          text: '由定理 8.11，只需证 $\\beta(G)\\le\\alpha\'(G)$。设 $G=\\langle X\\cup Y,E\\rangle$，$C$ 是最小点覆盖集。',
          basis: '定理 8.11',
        },
        {
          text: '考虑点导出子图 $H=G[(C\\cap X)\\cup(Y\\setminus C)]$。对任意 $S\\subseteq C\\cap X$，先从覆盖中撤走 $S$。经过 $S$ 的边，其另一端若在 $C\\cap Y$ 中，仍有人覆盖。其余这类边的另一端都在 $N_H(S)$ 中。因此 $(C\\setminus S)\\cup N_H(S)$ 仍是点覆盖集。',
          basis: '由 $C$ 最小，$|C|-|S|+|N_H(S)|\\ge|C|$，即 $|N_H(S)|\\ge|S|$。若 $C\\cap X$ 非空，便不可能有 $Y\\setminus C=\\emptyset$。',
        },
        {
          text: '由定理 5.5，$H$ 有饱和 $C\\cap X$ 中所有顶点的匹配 $M$；若 $C\\cap X=\\emptyset$ 则令 $M=\\emptyset$。',
          basis: '定理 5.5（教材第 5 章的匹配存在性定理）',
        },
        {
          text: '对称地在 $H\'=G[(C\\cap Y)\\cup(X\\setminus C)]$ 上得到饱和 $C\\cap Y$ 的匹配 $M\'$（$C\\cap Y=\\emptyset$ 时取 $\\emptyset$）。',
          basis: '与第 2–3 步完全对称',
        },
        {
          text: '$M\\cup M\'$ 是 $G$ 的边独立集且 $|M\\cup M\'|=|C|$，故 $\\beta(G)=|C|\\le\\alpha\'(G)$。',
          basis: '$H$ 和 $H\'$ 的顶点集不相交，所以两个匹配合并后仍然是匹配。',
        },
      ],
      proofSource: TB(195, '思考题 8.33 证明'),
      necessity:
        '奇圈 $C_5$ 上有 $\\alpha\'=2$、$\\beta=3$，等式不能推广到所有图。反过来，等式成立也不能判定二分性。给三角形 $abc$ 添一条悬挂边 $cd$，匹配 $\\{ab,cd\\}$ 与点覆盖 $\\{a,c\\}$ 都恰好有两个成员，但三角形仍在。',
      source: TB(125),
    },
    {
      kind: 'callout',
      tone: 'tip',
      title: '真题回链',
      text:
        '**真题回链**：2024 秋期末二.(6) 考 $F_n$ 的点独立数、点覆盖数、点支配数（$F_n$ 有 $2n+1$ 个顶点：$\\alpha=n$，$\\beta=n+1$，$\\gamma=1$）；四.(1)(2) 给出一个「最大匹配 $\\to$ 最大点独立集」的二分图算法，要求分析复杂度并证明正确性——落点正是 König 定理（$\\beta=\\alpha\'$）与 $\\alpha=\\nu-\\beta$。2023 秋期末一.(6) 考 $W_n$ 的点侧三个数（$\\alpha=\\lfloor(n-1)/2\\rfloor$，$\\beta=n-\\lfloor(n-1)/2\\rfloor$，$\\gamma=1$）。',
    },
    {
      kind: 'theorem',
      id: 'thm-8-13',
      label: '定理 8.13',
      logicalForm: '必要',
      problem: '点独立数与边覆盖数谁大谁小？',
      statement: '对于任意一个**不含孤立点**的图 $G$：$\\alpha(G)\\leqslant\\beta\'(G)$（公式 (8.9)）。',
      idea: '最大点独立集的 $\\alpha$ 个顶点两两不相邻，要让边覆盖集关联到它们，至少需要 $\\alpha$ 条边。',
      proof: [
        {
          text: '设 $I$ 是最大点独立集，$|I|=\\alpha(G)$，$I$ 中顶点两两不相邻。',
          basis: '点独立集的定义',
        },
        {
          text: '任一边覆盖集 $C\'$ 必须覆盖 $I$ 中每个顶点；一条边至多关联 $I$ 中 1 个顶点（否则它的两个端点都在 $I$ 中，与 $I$ 独立矛盾），故 $|C\'|\\ge|I|=\\alpha(G)$。',
          basis: '边覆盖集的定义；$I$ 中顶点两两不相邻',
        },
      ],
      proofSource: TB(196, '思考题 8.34 证明'),
      necessity:
        '一条边 $v_1v_2$ 加孤立点 $v_3$ 时，$\\alpha=2$，但唯一的边碰不到 $v_3$。图中不存在边覆盖集，$\\beta\'$ 无定义。',
      source: TB(125),
    },
    {
      kind: 'theorem',
      id: 'thm-8-14',
      label: '定理 8.14',
      logicalForm: '充分',
      problem: '二分图上点独立数与边覆盖数是否相等？',
      statement: '对于任意一个**不含孤立点**的二分图 $G$：$\\alpha(G)=\\beta\'(G)$（公式 (8.10)）。',
      idea: '把定理 8.2 与定理 8.8 联立得 $\\alpha\'+\\beta\'=\\alpha+\\beta$，再用 König 定理把 $\\alpha\'$ 换成 $\\beta$。',
      proof: [
        {
          text: '由定理 8.2 与定理 8.8：$\\alpha\'(G)+\\beta\'(G)=\\nu(G)=\\alpha(G)+\\beta(G)$。',
          basis: '定理 8.2（无孤立点）、定理 8.8',
        },
        {
          text: '由定理 8.12，$\\beta(G)=\\alpha\'(G)$，代入得 $\\beta\'(G)=\\alpha(G)$。',
          basis: '定理 8.12（二分图）',
        },
      ],
      proofSource: TB(196, '思考题 8.36 证明'),
      necessity:
        '含孤立点时 $\\beta\'$ 不存在。奇圈 $C_5$ 上 $\\alpha=2$ 而 $\\beta\'=3$。有些非二分图也能取等，例如三角形 $abc$ 添边 $cd$ 后，最大独立集 $\\{a,d\\}$ 与最小边覆盖 $\\{ab,cd\\}$ 大小同为 2。',
      source: TB(125),
    },
    {
      kind: 'theorem',
      id: 'thm-8-15',
      label: '定理 8.15',
      logicalForm: '必要',
      problem: '点支配数与边覆盖数谁大谁小？',
      statement: '对于任意一个**不含孤立点**的图 $G$：$\\gamma(G)\\leqslant\\beta\'(G)$（公式 (8.11)）。',
      idea: '从最小边覆盖集的每条边任取一个端点，得到的顶点集就是点支配集，且大小不超过边数。',
      proof: [
        {
          text: '设 $C\'$ 是最小边覆盖集。从 $C\'$ 中每条边任取一个端点，形成顶点集 $D$，则 $|D|\\le|C\'|$。',
          basis: '每条边取一个端点，不同边可能取到同一顶点，故 $|D|\\le|C\'|$',
        },
        {
          text: '$D$ 是点支配集：对任意 $v\\notin D$，$v$ 被 $C\'$ 中某条边 $e$ 覆盖；若 $v$ 是 $e$ 的端点，则 $e$ 的另一个端点已被取入 $D$（因为 $v\\notin D$），即 $v$ 与 $D$ 中顶点相邻。',
          basis: '边覆盖集的定义；$D$ 的构造方式',
        },
        {
          text: '故 $\\gamma(G)\\le|D|\\le|C\'|=\\beta\'(G)$。',
          basis: '最小点支配集的定义',
        },
      ],
      proofSource: TB(196, '思考题 8.37 证明'),
      necessity:
        '一条边 $v_1v_2$ 加孤立点 $v_3$ 时，支配必须选上 $v_3$ 再选一个端点，故 $\\gamma=2$。没有任何边可以覆盖 $v_3$，故 $\\beta\'$ 无定义。',
      source: TB(125),
    },
    {
      kind: 'theorem',
      id: 'thm-8-16',
      label: '定理 8.16',
      logicalForm: '必要',
      problem: '点支配数与边独立数谁大谁小？',
      statement: '对于任意一个**不含孤立点**的图 $G$：$\\gamma(G)\\leqslant\\alpha\'(G)$（公式 (8.12)）。',
      idea: '从最大边独立集 $M$ 的每条边按规则取一个端点：若该端点有邻点未被 $M$ 饱和、而另一个端点没有这样的邻点，就取该端点，否则任取。得到的 $D$ 是点支配集，且 $|D|\\le|M|$。若某个未饱和顶点没被支配，就能拼出一条 $M$-增广路。',
      proof: [
        {
          text: '取最大匹配 $M$。对每条匹配边，若只有一个端点有未饱和的邻点，就取这一端，记它为 $u$。若两端都有或都没有这样的邻点，任选一端。所有选中的端点组成 $D$，于是 $|D|=|M|=\\alpha\'(G)$。',
          basis: '按第 196 页勘误区分两端。每条匹配边贡献一个顶点，不同匹配边没有公共端点。',
        },
        {
          text: '所有被 $M$ 饱和的顶点都在 $D$ 中或与 $D$ 中顶点相邻（若它在 $M$ 中某条边上，取端点的规则保证它或它的同伴进了 $D$）。',
          basis: '第 1 步的构造：每条 $M$-边至少有一个端点进入 $D$',
        },
        {
          text: '对任意未被 $M$ 饱和的顶点 $v$：因 $G$ 无孤立点，$v$ 有邻点 $u$；又 $u$ 必被 $M$ 饱和（否则 $M\\cup\\{(u,v)\\}$ 更大）。',
          basis: '不含孤立点；$M$ 是最大边独立集',
        },
        {
          text: '反设 $v$ 未被支配，则 $u\\notin D$。设 $uw\\in M$，于是 $w\\in D$。已知 $u$ 有未饱和邻点 $v$，却选了 $w$，可知 $w$ 也有未饱和邻点 $x$。因为 $v$ 不与 $D$ 中的 $w$ 相邻，必有 $x\\ne v$。现在 $x,w,u,v$ 是四个不同顶点，可用 $xw,uv$ 替换 $uw$，匹配多出一条边，矛盾。',
          basis: '本站补充了判断 $x\\ne v$ 的步骤。若仅假设 $u$ 未入选，在三角形上 $x$ 可能就是 $v$，没法翻转出更大的匹配。',
        },
        {
          text: '故每个未饱和顶点都被支配。结合已饱和顶点的情况，$D$ 是点支配集，$\\gamma(G)\\le|D|=\\alpha\'(G)$。',
          basis: '第 2–4 步；最小点支配集的定义',
        },
      ],
      proofSource: { tag: 'supplement', page: 196, bookRef: '附录 B 思考题 8.38，补全增广路论证' },
      necessity:
        '一条边 $v_1$–$v_2$ 加一个孤立点 $v_3$ 时，$\\gamma=2$ 而 $\\alpha\'=1$。孤立点必须自己入选，却没有匹配边能为它提供名额。',
      source: TB(126),
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: '无边图为什么不满足定理 8.19 的界？',
      text:
        '看一个有 $n\\ge 1$ 个顶点的无边图。所有顶点都可以选入独立集，$\\alpha=|I|=n$，而 $\\Delta=0$。代入第 128 页定理 8.19 的不等式，得到 $n\\le 2n/3$，显然不成立。勘误表没有列出这个边界情形。使用该界时要先排除无边图。',
    },
    {
      kind: 'table',
      caption: '常见图族的点侧三数（本站补充；由小图穷举验算，$K_n$ 验到 $n=7$，$F_n$ 验到 $n=6$，$W_n$ 验到 $n=18$）',
      headers: ['图族', '$\\alpha$', '$\\beta$', '$\\gamma$'],
      rows: [
        ['$K_n$（$n\\ge2$）', '$1$', '$n-1$', '$1$'],
        ['$F_n$（$n$ 个 $C_3$ 交于一点）', '$n$', '$n+1$', '$1$'],
        ['$W_n$（$C_{n-1}$ 与一个孤立点的联，$n\\ge4$）', '$\\lfloor(n-1)/2\\rfloor$', '$n-\\lfloor(n-1)/2\\rfloor$', '$1$'],
        ['彼得森图', '$4$', '$6$', '$3$'],
        ['$K_{m,n}$', '$\\max\\{m,n\\}$', '$\\min\\{m,n\\}$', '$\\min\\{m,n\\}=1$ 时为 $1$，否则为 $2$'],
      ],
      source: SUP,
    },
    {
      kind: 'heading',
      level: 3,
      text: '8.2.2 算法',
      anchor: 'algo',
    },
    {
      kind: 'p',
      text:
        '最大点独立集是补图 $\\overline{G}$ 的最大团（团：顶点两两相邻的顶点子集）。最大团的计算是 NP 难的，所以最大点独立集也是 NP 难的；最小点覆盖集同样 NP 难；最小点支配集可归约为**集合覆盖问题**。本节三个算法都是近似算法。',
      source: TB(126),
    },
    {
      kind: 'algorithm',
      id: 'algo-8-3',
      label: '算法 8.3　计算最大点独立集的近似算法',
      input: '图 $G=\\langle V,E\\rangle$。',
      output: '较大（未必最大）的点独立集 $I$。',
      preconditions: [
        '初值：集合 $I$ 初值为 $\\varnothing$。',
        '第 2 行 $\\arg\\min$ 的下标是 $u\\in V$（$V$ 是**当前残余图**的顶点集）；度相同时由实现决定取哪一个。',
        '第 2 行的度是**当前残余图**中的度（每轮删除顶点后要重算）。',
      ],
      invariant: '每轮 while 条件判定前，$I$ 是 $G$ 的点独立集，且 $V$ 中顶点都不与 $I$ 中顶点相邻（思考题 8.39）。',
      pseudocode: [
        'while V ≠ ∅ do',
        '│   v ← arg min d(u);',
        '│   I ← I ∪ {v};',
        '│   G ← G − ({v} ∪ N(v));',
        '输出 (I);',
      ],
      correctness:
        '对轮数归纳：第 1 轮前 $I=\\varnothing$ 显然成立；若本轮前成立，则把 $v\\in V$ 加入 $I$ 仍得独立集（$V$ 中顶点与 $I$ 不相邻），再删掉 $v$ 及其全部邻点后，$V$ 中顶点仍不与 $I$ 中顶点相邻。循环结束于 $V=\\emptyset$，故输出 $I$ 是点独立集（定理 8.17）。',
      complexity:
        '对阶为 $n$、边数为 $m$ 的图：while 轮数 $O(n)$，每轮找 $v$ 需 $O(n)$，所有删除合计 $O(n+m)$，总时间 $O(n^2+m)$。采用合适的数据结构找 $v$ 和删除顶点可大幅缩短实际运行时间。',
      storage: '邻接表 + alive 布尔数组标记已删除顶点；每轮重算残余度（可用数组维护度数并在删除时更新）。',
      python: PY83,
      lab: 'lab-8-2-greedy-is',
      source: TB(126),
    },
    {
      kind: 'figure',
      id: 'fig-8-10',
      caption: '图 8.10　算法 8.3 在图 8.1(b) 上的运行过程：依次选入 v9、v10、v11、v1、v4',
      source: TB(127, '图 8.10'),
      graph: G81,
      marks: {
        vertices: {
          v9: ['selected'],
          v10: ['selected'],
          v11: ['selected'],
          v1: ['selected'],
          v4: ['selected'],
        },
      },
      note: '第 1 轮 $v_9$ 度为 1（最小），删掉 $\\{v_9,v_7\\}$；第 2 轮 $v_{10}$ 度为 1，删掉 $\\{v_{10},v_8\\}$；第 3 轮 $v_{11}$ 已成孤立点，删掉它；第 4 轮在剩余的 $v_1..v_6$ 中 $v_1$ 度为 2 最小，删掉 $\\{v_1,v_2,v_3\\}$；第 5 轮在三角形 $v_4,v_5,v_6$ 中选 $v_4$。输出 $\\{v_9,v_{10},v_{11},v_1,v_4\\}$，恰好等于 $\\alpha(G)=5$（本图上贪心碰巧最优，但一般情况下不保证）。',
    },
    {
      kind: 'theorem',
      id: 'thm-8-17',
      label: '定理 8.17',
      logicalForm: '充分',
      problem: '算法 8.3 输出的是不是点独立集？',
      statement: '算法 8.3 输出的集合 $I$ 是图 $G$ 的点独立集。',
      idea: '对 while 轮数归纳，维护不变量「$I$ 独立且 $V$ 中顶点与 $I$ 不相邻」。',
      proof: [
        {
          text: '只需证每轮 while 条件判定前：$I$ 是点独立集，且 $V$ 中顶点不与 $I$ 中顶点相邻。第 1 轮前成立。',
          basis: '思考题 8.39；$I=\\emptyset$ 时结论平凡',
        },
        {
          text: '若本轮前成立，则把 $V$ 中的 $v$ 增加到 $I$ 后 $I$ 仍是点独立集。',
          basis: '不变量：$V$ 中顶点与 $I$ 中顶点不相邻',
        },
        {
          text: '再从 $G$ 中删去 $v$ 及其所有邻点，$V$ 中顶点仍不与 $I$ 中顶点相邻，故下轮前仍成立。',
          basis: '被删掉的正是 $v$ 的闭邻域 $N[v]$',
        },
      ],
      proofSource: TB(197, '思考题 8.40 证明'),
      source: TB(128),
    },
    {
      kind: 'theorem',
      id: 'thm-8-18',
      label: '定理 8.18（算法 8.3 的近似比之一）',
      logicalForm: '充分',
      problem: '算法 8.3 输出的较大点独立集最坏比最大点独立集小多少？',
      statement: '最大点独立集包含的顶点的数量不超过较大点独立集包含的顶点的数量的 $\\Delta(G)+1$ 倍。',
      idea: '每轮至多删除 $\\Delta(G)+1$ 个顶点，$|I|$ 轮删光全部 $\\nu(G)$ 个顶点；再用 $\\alpha\\le\\nu(G)$。',
      proof: [
        {
          text: '算法每轮 while 循环从图 $G$ 中删除至多 $\\Delta(G)+1$ 个顶点（$v$ 与它的至多 $\\Delta(G)$ 个邻点）。',
          basis: '算法 8.3 第 4 行；最大度的定义',
        },
        {
          text: '对输出的 $I$，$|I|$ 轮循环共删除全部顶点，故 $\\nu(G)\\le(\\Delta(G)+1)\\cdot|I|$。',
          basis: '每轮恰好选入一个顶点，故轮数 $=|I|$；所有顶点最终都被删除',
        },
        {
          text: '于是 $\\alpha(G)/|I|\\le\\nu(G)/(\\nu(G)/(\\Delta(G)+1))=\\Delta(G)+1$。',
          basis: '$\\alpha(G)\\le\\nu(G)$（点独立集是顶点子集）',
        },
      ],
      proofSource: TB(197, '思考题 8.41 证明'),
      source: TB(128),
    },
    {
      kind: 'theorem',
      id: 'thm-8-19',
      label: '定理 8.19（算法 8.3 的近似比之二）',
      logicalForm: '充分',
      problem: '能否把近似比从 $\\Delta(G)+1$ 改进得更紧？',
      statement: '最大点独立集包含的顶点的数量不超过较大点独立集包含的顶点的数量的 $\\dfrac{\\Delta(G)+2}{3}$ 倍。',
      idea: '教材只给出结论，没有给证明（附录 A/B 的思考题清单中没有对应条目）。它是定理 8.18 的精细化：仍按轮计数，但把每轮删除的顶点中「属于某个最大独立集」的个数控制得更紧。',
      proof: [
        {
          text: '由思考题 8.41 的证明，每轮 while 循环删除至多 $\\Delta(G)+1$ 个顶点，$|I|$ 轮删光全部顶点，故 $\\nu(G)\\le(\\Delta(G)+1)|I|$，从而 $\\alpha\\le(\\Delta(G)+1)|I|$（定理 8.18）。',
          basis: '定理 8.18 的证明',
        },
        {
          text: '教材未给出定理 8.19 的证明；本站在小图上做了穷举与随机验算：$\\Delta(G)\\ge1$ 的样本全部满足 $\\alpha\\le\\frac{\\Delta(G)+2}{3}|I|$，而 $\\Delta(G)=0$（无边图）时该不等式不成立。',
          basis: '补充验算，仅检验了有限样本，不能代替证明',
        },
      ],
      proofSource: SUP,
      necessity:
        '教材的表述没有排除 $\\Delta(G)=0$：有 $n\\ge 1$ 个顶点的无边图上，$\\alpha=|I|=n$，而 $\\frac{\\Delta+2}{3}=\\frac23$。做题时应默认图有边，或写成 $\\Delta(G)\\ge1$。',
      source: TB(128),
    },
    {
      kind: 'callout',
      tone: 'intuition',
      title: '课外阅读（教材印刷页 128）',
      text:
        '对于阶为 $n$ 的图和任意小的常数 $\\epsilon>0$，最大团的计算具有 $n^{1-\\epsilon}$ 不可近似性（除非 P=NP），最大点独立集的计算也具有同样的不可近似性。',
    },
    {
      kind: 'p',
      text:
        '算法 8.3 每轮都要重算度，时间复杂度较高。教材给出两个简化版本：每轮不重算度、直接用原图中的度；甚至完全不考虑度，从 $V$ 中任取一个顶点作为 $v$。这两种简化都能降低时间复杂度，并且近似比仍不超过 $\\Delta(G)+1$（思考题 8.42：因为每轮仍然至多删 $\\Delta(G)+1$ 个顶点，计数完全不变）。',
      source: TB(128),
    },
    {
      kind: 'algorithm',
      id: 'algo-8-4',
      label: '算法 8.4　计算最小点覆盖集的近似算法',
      input: '图 $G=\\langle V,E\\rangle$。',
      output: '较小（未必最小）的点覆盖集 $C$。',
      preconditions: [
        '初值：集合 $C$ 初值为 $\\varnothing$。',
        '第 1 行需要极大边独立集 $I\'$，可调用 [[algo-8-2|算法 8.2]]。',
      ],
      invariant: '每轮 foreach 结束后，$C$ 恰为 $I\'$ 中已处理过的边的全部端点。',
      pseudocode: [
        'I′ ← G 的极大边独立集;',
        'foreach (u, v) ∈ I′ do',
        '│   C ← C ∪ {u, v};',
        '输出 (C);',
      ],
      correctness:
        '反设 $C$ 不是点覆盖集，则存在边 $(u,v)$ 的两个端点都不在 $C$ 中；由算法可知 $u,v$ 关联的所有边都不在极大边独立集 $I\'$ 中，于是 $I\'\\cup\\{(u,v)\\}$ 是边独立集，与 $I\'$ 极大矛盾（定理 8.20）。**注意**：第 3 行必须是 $C\\leftarrow C\\cup\\{u,v\\}$；教材第 1 次印刷印成 $C\\leftarrow\\{u,v\\}$，会把前面已选的端点丢掉（见下方勘误与例子）。',
      complexity:
        '主要步骤是第 1 行的极大边独立集，时间复杂度与算法 8.2 相同，即 $O(n+m)$。',
      storage: '边表 + saturated 布尔数组（复用算法 8.2）+ 顶点集合 $C$（用哈希集合或布尔数组去重）。',
      python: PY84,
      lab: 'lab-8-2-greedy-vc',
      source: {
        tag: 'textbook',
        page: 129,
        bookRef: '算法 8.4',
        errata: '第 3 行按勘误表由「C ← {u, v};」修正为「C ← C ∪ {u, v};」',
      },
    },
    {
      kind: 'figure',
      id: 'fig-8-4-example',
      caption: '教材印刷页 129 的例：极大边独立集 {e1, e4, e8, e13} 的全部端点构成点覆盖集 {v1..v8}',
      source: TB(129, '算法 8.4 的例'),
      graph: G81,
      marks: {
        edges: {
          'v1-v2': ['selected'],
          'v3-v4': ['selected'],
          'v5-v6': ['selected'],
          'v7-v8': ['selected'],
        },
        vertices: {
          v1: ['selected'],
          v2: ['selected'],
          v3: ['selected'],
          v4: ['selected'],
          v5: ['selected'],
          v6: ['selected'],
          v7: ['selected'],
          v8: ['selected'],
        },
      },
      note: '输出 8 个顶点，而 $\\beta(G)=6$，近似比 $8/6$；教材也指出输出可能是 $\\{v_1,v_2,v_4,v_5,v_7,v_8\\}$（6 个，恰好最小），取决于极大边独立集的选择。',
    },
    {
      kind: 'errata',
      items: [
        {
          page: 129,
          location: '算法 8.4 第 3 行',
          applicable: true,
          printed: 'C ← {u, v};',
          corrected: 'C ← C ∪ {u, v};',
          affects: [
            '本节算法 8.4 的伪代码与 Python 实现',
            '定理 8.20 / 定理 8.21 的正确性论证',
            '本站实验 greedy-vertex-cover',
          ],
          status: 'verified',
        },
        {
          page: 196,
          location: '附录 B 思考题 8.38 的证明，倒数第 2 行与倒数第 1 行',
          applicable: true,
          printed: '两处均印作「该端点」',
          corrected: '倒数第 2 行改为「端点 u」，倒数第 1 行改为「u」',
          affects: ['本节定理 8.16 的证明转写（已按修正后的文字表述）'],
          status: 'verified',
        },
      ],
    },
    {
      kind: 'example',
      id: 'ex-errata',
      label: '勘误例子：两条互不相邻的匹配边',
      text:
        '取路 $P_4$：$v_1$–$v_2$–$v_3$–$v_4$。算法 8.4 第 1 行按 $e_1,e_2,e_3$ 的顺序得到极大边独立集 $I\'=\\{(v_1,v_2),(v_3,v_4)\\}$——**两条互不相邻的匹配边**。\n\n**按勘误修正后的第 3 行**（$C\\leftarrow C\\cup\\{u,v\\}$）：第 1 轮 $C=\\{v_1,v_2\\}$，第 2 轮 $C=\\{v_1,v_2\\}\\cup\\{v_3,v_4\\}=\\{v_1,v_2,v_3,v_4\\}$，是点覆盖集（3 条边都被覆盖）。\n\n**按第 1 次印刷的印法**（$C\\leftarrow\\{u,v\\}$）：第 1 轮 $C=\\{v_1,v_2\\}$，第 2 轮把 $C$ **整体覆盖**成 $\\{v_3,v_4\\}$，此前选中的 $v_1,v_2$ 丢失。此时边 $v_1$–$v_2$ 的两个端点都不在 $C$ 中，$C$ 根本不是点覆盖集，算法错误。\n\n结论：只要 $I\'$ 含两条或以上互不相邻的边，印错的第 3 行就会丢掉除最后一条边以外的所有端点。',
      source: ORI,
      graph: P4,
      marks: {
        edges: {
          'v1-v2': ['selected'],
          'v3-v4': ['selected'],
        },
        vertices: {
          v1: ['missing'],
          v2: ['missing'],
          v3: ['selected'],
          v4: ['selected'],
        },
      },
    },
    {
      kind: 'theorem',
      id: 'thm-8-20',
      label: '定理 8.20',
      logicalForm: '充分',
      problem: '算法 8.4 输出的是不是点覆盖集？',
      statement: '算法 8.4 输出的集合 $C$ 是图 $G$ 的点覆盖集。',
      idea: '反证：若有条边两个端点都不在 $C$ 中，它就能加入极大边独立集，与极大性矛盾。',
      proof: [
        {
          text: '反设 $C$ 不是点覆盖集，则存在边 $(u,v)\\in E$ 的两个端点 $u,v$ 都不在 $C$ 中。',
          basis: '点覆盖集的定义',
        },
        {
          text: '根据算法，$C$ 是 $I\'$ 中所有边的端点集合，故 $u,v$ 关联的所有边都不在 $I\'$ 中，于是 $I\'\\cup\\{(u,v)\\}$ 是边独立集。',
          basis: '算法 8.4 第 2–3 行；边独立集的定义',
        },
        {
          text: '这与 $I\'$ 是极大边独立集矛盾，故 $C$ 是点覆盖集。',
          basis: '极大边独立集的定义',
        },
      ],
      proofSource: TB(197, '思考题 8.43 证明'),
      source: TB(129),
    },
    {
      kind: 'theorem',
      id: 'thm-8-21',
      label: '定理 8.21（算法 8.4 的近似比）',
      logicalForm: '充分',
      problem: '算法 8.4 输出的点覆盖集最坏比最小的多多少？',
      statement: '较小点覆盖集包含的顶点的数量不超过最小点覆盖集包含的顶点的数量的 **2 倍**。',
      idea: '$|C|=2|I\'|$，而 $|I\'|\\le\\alpha\'$（极大 $\\le$ 最大），再用定理 8.11 的 $\\alpha\'\\le\\beta$。',
      proof: [
        {
          text: '$|C|=2\\cdot|I\'|$：$I\'$ 中边两两不相邻，所以它们的端点互不相同。',
          basis: '边独立集的定义；算法 8.4 第 2–3 行',
        },
        {
          text: '$|I\'|\\le\\alpha\'(G)$，因为极大边独立集也是边独立集，而 $\\alpha\'$ 是最大的边独立集的大小。',
          basis: '极大边独立集的定义',
        },
        {
          text: '由定理 8.11，$\\alpha\'(G)\\le\\beta(G)$，故 $|C|/\\beta(G)\\le 2|I\'|/\\alpha\'(G)\\le2$。',
          basis: '定理 8.11',
        },
      ],
      proofSource: TB(198, '思考题 8.44 证明'),
      necessity:
        '近似比 2 **取得到**：路 $P_4$ 上极大边独立集 $\\{e_1,e_3\\}$ 给出 $C=\\{v_1,v_2,v_3,v_4\\}$（4 个），而 $\\beta(P_4)=2$，$4=2\\times2$。',
      source: TB(129),
    },
    {
      kind: 'callout',
      tone: 'intuition',
      title: '课外阅读（教材印刷页 129）',
      text:
        '最小点覆盖集的计算具有 1.36 不可近似性（除非 P=NP）。在某种特定猜想成立的前提下，对于任意小的常数 $\\epsilon>0$，最小点覆盖集的计算具有 $(2-\\epsilon)$ 不可近似性。因此，以较小点覆盖集作为最小点覆盖集的近似，在理论上也许已足够精确了。',
    },
    {
      kind: 'algorithm',
      id: 'algo-8-5',
      label: '算法 8.5　计算最小点支配集的近似算法',
      input: '图 $G=\\langle V,E\\rangle$。',
      output: '较小（未必最小）的点支配集 $D$。',
      preconditions: [
        '初值：集合 $D$ 初值为 $\\varnothing$。',
        '第 2 行 $\\arg\\max$ 的下标是 $u\\in V$（$V$ 是**当前残余图**的顶点集）；度相同时由实现决定取哪一个，所以输出不确定。',
        '第 2 行的度是**当前残余图**中的度（每轮删除顶点后要重算）。',
      ],
      invariant: '每轮 while 条件判定前，不在 $D$ 中且不与 $D$ 中任何顶点相邻的顶点都在 $V$ 中（思考题 8.45）。',
      pseudocode: [
        'while V ≠ ∅ do',
        '│   v ← arg max d(u);',
        '│   D ← D ∪ {v};',
        '│   G ← G − ({v} ∪ N(v));',
        '输出 (D);',
      ],
      correctness:
        '对轮数归纳：第 1 轮前 $D=\\emptyset$，所有顶点都在 $V$ 中；若本轮前成立，则把 $v\\in V$ 加入 $D$ 并删去 $v$ 及其邻点，这些顶点或在 $D$ 中（$v$），或与 $D$ 中顶点 $v$ 相邻，故下轮前仍成立。循环结束于 $V=\\emptyset$，此时没有「既不在 $D$ 中又不与 $D$ 相邻」的顶点，$D$ 是点支配集（定理 8.22）。',
      complexity:
        '若保存每个顶点的残余度，删点时只更新邻点，所有更新共需 $O(n+m)$。每轮扫描顶点选最大值，至多 $n$ 轮，总时间 $O(n^2+m)$。下方 Python 示例为便于阅读，每轮重新扫描邻接表，时间上界为 $O(n(n+m))$。',
      storage: '邻接表 + alive 布尔数组标记已删除顶点；每轮重算残余度。',
      python: PY85,
      lab: 'lab-8-2-greedy-dom',
      source: TB(130),
    },
    {
      kind: 'figure',
      id: 'fig-8-11',
      caption: '图 8.11　算法 8.5 在图 8.1(b) 上的运行过程：依次选入 v8、v3、v9',
      source: TB(131, '图 8.11'),
      graph: G81,
      marks: {
        vertices: {
          v8: ['selected'],
          v3: ['selected'],
          v9: ['selected'],
        },
      },
      note: '第 1 轮 $v_8$ 度为 5（最大），删掉 $\\{v_8\\}\\cup\\{v_5,v_6,v_7,v_{10},v_{11}\\}$；第 2 轮在剩余的 $v_1,v_2,v_3,v_4$ 与孤立的 $v_9$ 中 $v_3$ 度为 3 最大，删掉 $\\{v_3\\}\\cup\\{v_1,v_2,v_4\\}$；第 3 轮只剩孤立的 $v_9$。输出 $\\{v_8,v_3,v_9\\}$，恰好等于 $\\gamma(G)=3$。',
    },
    {
      kind: 'theorem',
      id: 'thm-8-22',
      label: '定理 8.22',
      logicalForm: '充分',
      problem: '算法 8.5 输出的是不是点支配集？',
      statement: '算法 8.5 输出的集合 $D$ 是图 $G$ 的点支配集。',
      idea: '对 while 轮数归纳，维护不变量「未支配的顶点都还在 $V$ 中」。',
      proof: [
        {
          text: '只需证每轮 while 条件判定前，不在 $D$ 中且不与 $D$ 中任何顶点相邻的顶点都在 $V$ 中。第 1 轮前成立。',
          basis: '思考题 8.45；$D=\\emptyset$ 时未支配顶点就是全部顶点，都在 $V$ 中',
        },
        {
          text: '若本轮前成立，则本轮把 $V$ 中的 $v$ 增加到 $D$，并从 $G$ 中删除 $v$ 及其所有邻点；这些顶点或在 $D$ 中（$v$），或与 $D$ 中顶点 $v$ 相邻，因此下轮前仍成立。',
          basis: '算法 8.5 第 3–4 行',
        },
        {
          text: '循环结束于 $V=\\emptyset$，故没有未支配的顶点，$D$ 是点支配集。',
          basis: '点支配集的定义',
        },
      ],
      proofSource: TB(198, '思考题 8.46 证明'),
      source: TB(130),
    },
    {
      kind: 'theorem',
      id: 'thm-8-23',
      label: '定理 8.23 与算法 8.5 的删点规则',
      problem: '算法 8.5 每轮删除已支配的顶点，还能直接用集合覆盖的近似比吗？',
      statement: '第 1 版第 1 次印刷第 130 页把 $\\ln n-\\ln\\ln n+\\Theta(1)$ 倍的上界用于算法 8.5。同页伪代码第 4 行会把选中点及其邻点一起删掉。按此规则运行时，下面的双星树会突破这个界。这是本站的反例，所附勘误表未列此项。',
      idea: '教材第 217 页参考文献 [64] 讨论集合覆盖。设 $U$ 是未被支配的点集。按集合覆盖做贪心时，在原图全部顶点中选一个使 $|N[v]\\cap U|$ 最大的点。算法 8.5 只在 $U$ 中选，可能错过一个自己已被照顾、却仍能帮许多邻点的中心。',
      proof: [
        {
          text: '把两个中心 $a,b$ 相连，再给每个中心各接 $r\\ge 2$ 个叶子。选 $a,b$ 就能支配整棵树，任何单个顶点都无法支配全部叶子，所以最优值为 2。',
          basis: '点支配集的定义',
        },
        {
          text: '第一轮必选一个中心，设为 $a$。删去 $a$ 及其邻点时，$b$ 也被删去。原先接在 $b$ 上的 $r$ 个叶子变成孤立点，必须逐个选入。算法共选 $r+1$ 个点。',
          basis: '算法 8.5 第 2–4 行',
        },
        {
          text: '这棵树有 $n=2r+2$ 个顶点。算法所得点数与最优值之比为 $(r+1)/2=n/4$，随 $n$ 线性增长，所以不可能有对数级的上界。',
          basis: '双星树反例，见下方算法 8.5 的实验',
        },
      ],
      proofSource: SUP,
      source: SUP,
    },
    {
      kind: 'callout',
      tone: 'intuition',
      title: '课外阅读（教材印刷页 131）',
      text:
        '对于任意小的常数 $\\epsilon>0$，集合覆盖问题具有 $(1-\\epsilon)\\ln n$ 不可近似性（除非 P=NP），而集合覆盖问题和最小点支配集的计算问题可以互相 L 规约，因此，存在常数 $c>0$，最小点支配集的计算具有 $c\\ln n$ 不可近似性。',
    },
    {
      kind: 'heading',
      level: 3,
      text: '动手实验',
      anchor: 'labs',
    },
    {
      kind: 'lab',
      lab: {
        id: 'lab-8-2-vc',
        kind: 'select-set',
        title: '点选点覆盖集：与 König 定理对照',
        question:
          '选出**最少**的顶点覆盖所有边。图 8.1(b) 上答案是 6 个；切到 $K_{2,3}$ 上答案也是 2 个，而它的最大匹配恰好也是 2 条——这就是定理 8.12。',
        graph: G81,
        allowed: ALLOWED,
        params: {
          property: 'vertex-cover',
          goal: 'min',
          variants: [
            { label: '图 8.1(b)', graph: G81 },
            { label: '二分图 K2,3', graph: K23 },
            { label: '彼得森图', graph: PETERSEN },
          ],
        },
        source: SUP,
      },
    },
    {
      kind: 'lab',
      lab: {
        id: 'lab-8-2-dom',
        kind: 'select-set',
        title: '点选点支配集：孤立点必须入选',
        question:
          '选出**最少**的顶点支配集。第二张图含孤立点 $v_3$，它只能自己进支配集，所以 $\\gamma=2$。对照定理 8.10 和 8.16，点覆盖数与匹配数都只有 1。定理 8.13 和 8.15 涉及的边覆盖数在这里无定义。',
        graph: G81,
        allowed: ALLOWED,
        params: {
          property: 'dominating-set',
          goal: 'min',
          variants: [
            { label: '图 8.1(b)', graph: G81 },
            { label: '含孤立点的图', graph: GISO },
            { label: '彼得森图', graph: PETERSEN },
          ],
        },
        source: SUP,
      },
    },
    {
      kind: 'lab',
      lab: {
        id: 'lab-8-2-greedy-is',
        kind: 'algo-player',
        title: '单步播放算法 8.3（较大点独立集）',
        question:
          '逐步观察：每轮取残余度最小的顶点，并删掉它与它的全部邻点。跑完得到 $\\{v_9,v_{10},v_{11},v_1,v_4\\}$，与图 8.10 一致。',
        graph: G81,
        allowed: ALLOWED,
        params: { algorithm: 'greedy-independent-set' },
        algorithmId: 'greedy-independent-set',
        source: SUP,
      },
    },
    {
      kind: 'lab',
      lab: {
        id: 'lab-8-2-greedy-vc',
        kind: 'algo-player',
        title: '算法 8.4　用极大匹配构造点覆盖集（已按勘误修正）',
        question:
          '观察第 3 行是 $C\\leftarrow C\\cup\\{u,v\\}$（**并集**，不是覆盖）。跑完得到 $\\{v_1,\\dots,v_8\\}$，与教材印刷页 129 的例一致。',
        graph: G81,
        allowed: ALLOWED,
        params: { algorithm: 'greedy-vertex-cover' },
        algorithmId: 'greedy-vertex-cover',
        source: SUP,
      },
    },
    {
      kind: 'lab',
      lab: {
        id: 'lab-8-2-greedy-dom',
        kind: 'algo-player',
        title: '算法 8.5　每次选剩余图中度最大的点',
        question:
          '先在图 8.1(b) 上运行，核对选点顺序 $v_8,v_3,v_9$。再切到双星树。第一轮选中一个中心后，另一个中心还能选吗？最后的结果比直接选两个中心多用几个点？',
        graph: G81,
        allowed: ALLOWED,
        params: {
          algorithm: 'greedy-dominating-set',
          variants: [
            { label: '图 8.1(b)', graph: G81 },
            { label: '双星树反例', graph: DOUBLE_STAR },
          ],
        },
        algorithmId: 'greedy-dominating-set',
        source: SUP,
      },
    },
    {
      kind: 'lab',
      lab: {
        id: 'lab-8-2-koenig',
        kind: 'algo-player',
        title: '二分图最大匹配：König 定理的另一半',
        question:
          '在 $K_{2,3}$ 上跑一遍二分图最大匹配，得到 2 条边；由定理 8.12，最小点覆盖集也是 2 个顶点。回上一实验对照。',
        graph: K23,
        allowed: ALLOWED,
        params: { algorithm: 'bipartite-matching' },
        algorithmId: 'bipartite-matching',
        source: SUP,
      },
    },
    {
      kind: 'heading',
      level: 3,
      text: '完整例题',
      anchor: 'example',
    },
    {
      kind: 'example',
      id: 'ex-8-2',
      label: '例 8.2（本站原创）',
      text:
        '**题目**：对奇圈 $C_5$（$v_1$–$v_2$–$v_3$–$v_4$–$v_5$–$v_1$）求 $\\alpha$、$\\beta$、$\\gamma$、$\\alpha\'$、$\\beta\'$、$\\gamma\'$，并说明 König 定理在这里为什么失效。\n\n**第 1 步（点独立数）**：圈上任意三个顶点必有两个相邻，故 $\\alpha\\le2$；$\\{v_1,v_3\\}$ 独立，故 $\\alpha=2$。\n\n**第 2 步（点覆盖数）**：由定理 8.8，$\\beta=\\nu-\\alpha=5-2=3$；具体取 $\\{v_1,v_3,v_4\\}$，五条边 $v_1v_2,v_2v_3,v_3v_4,v_4v_5,v_5v_1$ 都被覆盖。\n\n**第 3 步（点支配数）**：一个顶点只支配它自己与两个邻点，共 3 个顶点，覆盖不了 5 个顶点，故 $\\gamma\\ge2$；$\\{v_1,v_3\\}$ 支配 $v_2,v_4,v_5$（$v_2$ 邻 $v_1$、$v_4$ 邻 $v_3$、$v_5$ 邻 $v_1$），故 $\\gamma=2$。\n\n**第 4 步（边侧三个数）**：$\\alpha\'=2$（圈上至多选 2 条不相邻的边）；由定理 8.2，$\\beta\'=\\nu-\\alpha\'=3$；一条边只支配它自己与相邻两条边共 3 条，覆盖不了 5 条边，故 $\\gamma\'=2$（取 $\\{v_1v_2,v_3v_4\\}$）。\n\n**第 5 步（对照定理）**：$\\alpha+\\beta=2+3=5=\\nu$（8.8 ✓）；$\\gamma=2\\le\\alpha=2$（8.9 ✓）；$\\beta=3\\ge\\gamma=2$（8.10 ✓）；$\\beta=3\\ge\\alpha\'=2$（8.11 ✓，严格大于）；$\\alpha=2\\le\\beta\'=3$（8.13 ✓）；$\\gamma=2\\le\\beta\'=3$（8.15 ✓）；$\\gamma=2\\le\\alpha\'=2$（8.16 ✓，取等）。**König 定理不成立**：$C_5$ 不是二分图，$\\beta=3\\ne\\alpha\'=2$；同理 8.14 也失效（$\\alpha=2\\ne\\beta\'=3$）。',
      source: ORI,
      graph: C5,
      marks: {
        vertices: {
          v1: ['selected'],
          v3: ['selected'],
          v4: ['highlight'],
        },
        edges: {
          'v1-v2': ['selected'],
          'v3-v4': ['selected'],
        },
      },
    },
    {
      kind: 'heading',
      level: 3,
      text: '原创自测',
      anchor: 'selftest',
    },
    {
      kind: 'exercise',
      exercise: {
        id: 'ex-8-2-1',
        kind: 'understand',
        level: 1,
        prompt: '判断下列说法（多选）。$G$ 是任意一个图。',
        multi: true,
        options: [
          {
            text: '$\\alpha(G)+\\beta(G)=\\nu(G)$ 对任意图都成立',
            correct: true,
            explain: '对。定理 8.8 不需要「无孤立点」条件：点独立集与点覆盖集互为补集。',
          },
          {
            text: '$\\beta(G)=\\alpha\'(G)$ 对任意图都成立',
            explain: '错。定理 8.12 只对二分图成立；奇圈 $C_5$ 上 $\\beta=3>\\alpha\'=2$。一般图只有 $\\beta\\ge\\alpha\'$（定理 8.11）。',
          },
          {
            text: '$\\gamma(G)\\le\\alpha\'(G)$ 对任意图都成立',
            explain: '错。定理 8.16 要求「不含孤立点」：一条边加一个孤立点时 $\\gamma=2>\\alpha\'=1$。',
          },
          {
            text: '极大点独立集一定是极小点支配集',
            correct: true,
            explain: '对。思考题 8.27：极大点独立集是点支配集；它还是极小的，因为删掉任一顶点 $v$，$v$ 自己就不再被支配（$v$ 与集合中其余顶点都不相邻）。',
          },
        ],
        hints: [
          '先分清哪些定理带「无孤立点」、哪些带「二分图」。',
          '第 4 项要证「极小」：把极大独立集删掉一个顶点 $v$，$v$ 的邻点都在集合外吗？',
        ],
        solution:
          '正确选项是第 1、4 项。\n\n第 4 项的完整理由：设 $I$ 是极大点独立集。由思考题 8.27，$I$ 是点支配集。任取 $v\\in I$，$I\\setminus\\{v\\}$ 不是点支配集——因为 $v\\notin I\\setminus\\{v\\}$，而 $v$ 与 $I\\setminus\\{v\\}$ 中任何顶点都不相邻（$I$ 是独立集），所以 $v$ 不被支配。故 $I$ 是极小点支配集。\n\n第 2 项的反例是 $C_5$；第 3 项的反例是「一条边 + 一个孤立点」。',
        source: ORI,
      },
    },
    {
      kind: 'exercise',
      exercise: {
        id: 'ex-8-2-2',
        kind: 'derive',
        level: 2,
        prompt:
          '在下面的奇圈 $C_5$ 上求点支配数 $\\gamma$。（在输入框里填一个整数。）',
        answer: '2',
        validator: 'number',
        validatorParams: { expect: 2 },
        graph: C5,
        hints: [
          '一个顶点最多支配它自己和两个邻点，共 3 个顶点。',
          '$C_5$ 有 5 个顶点，所以一个顶点不够；再试两个不相邻的顶点。',
        ],
        solution:
          '$\\gamma(C_5)=2$。下界：一个顶点 $v$ 只能支配 $N[v]$ 中的 3 个顶点，支配不了全部 5 个顶点，所以 $\\gamma\\ge2$。上界：$\\{v_1,v_3\\}$ 支配 $v_2$（邻 $v_1$、$v_3$）、$v_4$（邻 $v_3$）、$v_5$（邻 $v_1$），是点支配集。所以 $\\gamma=2$。',
        source: ORI,
      },
    },
    {
      kind: 'exercise',
      exercise: {
        id: 'ex-8-2-3',
        kind: 'proof',
        level: 3,
        prompt:
          '证明：对于不含孤立点的图 $G$，$\\gamma(G)\\le\\alpha\'(G)$（定理 8.16）。要求写清「无孤立点」用在哪里，以及为什么需要「最大」边独立集而不是「极大」。',
        hints: [
          '从最大边独立集 $M$ 出发，每条边取一个端点构造 $D$，规则见教材印刷页 196。',
          '「无孤立点」用在：未饱和顶点 $v$ 必有邻点 $u$。',
          '极大性已能排除两个未饱和点直接相邻。考虑一条长度为 3 的增广路，哪一步必须用到最大性？',
        ],
        selfCheck: [
          '写出了 $D$ 的构造规则（端点 $u$ 有未被 $M$ 饱和的邻点且另一端点没有这样的邻点时取 $u$，否则任取）',
          '说明被 $M$ 饱和的顶点都在 $D$ 中或与 $D$ 相邻',
          '说明未饱和顶点 $v$ 有邻点 $u$，且 $u$ 必被 $M$ 饱和（无孤立点和极大性）',
          '反设 $v$ 未被支配，说明 $uw\\in M$ 中的 $w\\in D$ 必有未饱和邻点 $x\\ne v$，从而 $x,w,u,v$ 是增广路，与最大性矛盾',
          '举出极大匹配仍可能有增广路的例子，如四点路只选中间那条边',
          '最后得到 $|D|\\le|M|=\\alpha\'(G)$',
        ],
        solution:
          '取最大匹配 $M$。每条匹配边若只有一端与未饱和点相邻，就选这一端，否则任选一端。所选端点组成 $D$，每个已饱和点要么入选，要么与同伴相邻。\n\n设未饱和点 $v$ 没被支配。由无孤立点，$v$ 有邻点 $u$。若 $u$ 也未饱和，可直接加入 $uv$，与极大性矛盾。故存在匹配边 $uw$。\n\n因为 $v$ 没被支配，必有 $u\\notin D$，所以 $w\\in D$。已知 $u$ 邻接未饱和点 $v$，按选点规则，$w$ 也有未饱和邻点 $x$。但 $v$ 不与 $w$ 相邻，故 $x\\ne v$。沿 $x,w,u,v$ 把一条匹配边换成两条，这才与最大性矛盾。\n\n故 $D$ 支配全图，$\\gamma(G)\\le|D|=|M|=\\alpha\'(G)$。若只要求极大，在四点路上仅选中间一条边就已极大，但无论取它哪一端，另一头的叶子都得不到支配。',
        source: ORI,
      },
    },
    {
      kind: 'cards',
      cards: [
        {
          id: 'card-8-2-1',
          front: '$\\alpha$、$\\beta$、$\\gamma$ 三者与 $\\alpha\'$、$\\beta\'$ 的关系式各是什么？各自需要什么前提？',
          back:
            '任意图：$\\alpha+\\beta=\\nu$（8.8）、$\\alpha\\ge\\gamma$（8.9）、$\\beta\\ge\\alpha\'$（8.11）。无孤立点：$\\beta\\ge\\gamma$（8.10）、$\\alpha\\le\\beta\'$（8.13）、$\\gamma\\le\\beta\'$（8.15）、$\\gamma\\le\\alpha\'$（8.16）。二分图：$\\beta=\\alpha\'$（8.12）；无孤立点的二分图：$\\alpha=\\beta\'$（8.14）。',
          oneLine: '8.8/8.9/8.11 任意图；8.10/8.13/8.15/8.16 要无孤立点；8.12/8.14 要二分图。',
          tags: ['8.2', '定理 8.8–8.16'],
        },
        {
          id: 'card-8-2-2',
          front: '三个近似算法各怎么贪心？近似比分别是多少？',
          back:
            '算法 8.3（最大点独立集）：每轮取**残余度最小**的顶点并删掉 $N[v]$，近似比 $\\Delta(G)+1$（8.18）与 $\\frac{\\Delta(G)+2}{3}$（8.19，$\\Delta=0$ 时越界），$O(n^2+m)$。算法 8.4（最小点覆盖集）：取极大边独立集的全部端点，近似比 2（8.21），$O(n+m)$。算法 8.5（最小点支配集）：每轮取**残余度最大**的顶点并删掉 $N[v]$，维护残余度时用时 $O(n^2+m)$。双星树说明这个删点版本不满足对数近似界。',
          oneLine: '独立集选剩余图中度最小的点，点覆盖取极大匹配的端点，点支配选剩余图中度最大的点。',
          tags: ['8.2', '算法 8.3–8.5', '近似比'],
        },
        {
          id: 'card-8-2-3',
          front: '算法 8.4 印刷页 129 的勘误是什么？错在哪里？',
          back:
            '第 3 行应为 $C\\leftarrow C\\cup\\{u,v\\}$；第 1 次印刷印成 $C\\leftarrow\\{u,v\\}$，会把此前已选的端点整体覆盖掉。路 $P_4$ 上极大边独立集为 $\\{(v_1,v_2),(v_3,v_4)\\}$：修正版得到 $\\{v_1,v_2,v_3,v_4\\}$（是点覆盖集），印错的版本只剩 $\\{v_3,v_4\\}$，边 $v_1v_2$ 不被覆盖，输出不是点覆盖集。',
          oneLine: '并集不是赋值；否则只保留最后一条匹配边的端点，算法失效。',
          tags: ['8.2', '勘误', '算法 8.4'],
        },
      ],
    },
    {
      kind: 'cheatsheet',
      rows: CHEATSHEET,
    },
  ],
  labs: [
    'lab-8-2-is',
    'lab-8-2-vc',
    'lab-8-2-dom',
    'lab-8-2-greedy-is',
    'lab-8-2-greedy-vc',
    'lab-8-2-greedy-dom',
    'lab-8-2-koenig',
  ],
  exercises: ['ex-8-2-1', 'ex-8-2-2', 'ex-8-2-3'],
  cards: ['card-8-2-1', 'card-8-2-2', 'card-8-2-3'],
  requires: ['sec-8-1'],
  usedBy: [],
  terms: [
    { zh: '点独立集', en: 'vertex independent set', aliases: ['独立集'] },
    { zh: '极大点独立集', en: 'maximal vertex independent set' },
    { zh: '最大点独立集', en: 'maximum vertex independent set' },
    { zh: '点独立数', en: 'vertex independence number', aliases: ['独立数', 'α'] },
    { zh: '点覆盖集', en: 'vertex cover', aliases: ['覆盖集'] },
    { zh: '极小点覆盖集', en: 'minimal vertex cover' },
    { zh: '最小点覆盖集', en: 'minimum vertex cover' },
    { zh: '点覆盖数', en: 'vertex covering number', aliases: ['覆盖数', 'β'] },
    { zh: '点支配集', en: 'vertex dominating set', aliases: ['支配集'] },
    { zh: '极小点支配集', en: 'minimal vertex dominating set' },
    { zh: '最小点支配集', en: 'minimum vertex dominating set' },
    { zh: '点支配数', en: 'vertex domination number', aliases: ['支配数', 'γ'] },
    { zh: '团', en: 'clique' },
    { zh: '最大团', en: 'maximum clique' },
    { zh: '集合覆盖问题', en: 'set cover problem' },
    { zh: '柯尼希-艾盖尔瓦里定理', en: 'König-Egerváry theorem' },
  ],
};

// ================================================================ 章

export const ch08: Chapter = {
  number: 8,
  title: '独立、覆盖和支配',
  page: 114,
  opening:
    '加油站选址问题（教材印刷页 114）：11 座城镇由若干条道路相连。六位专家各给出一套选址原则——赵、钱、孙三位选道路（相邻道路至多选一条；每座城镇至少关联一条；每条未选道路至少与一条已选道路相邻），李、周、吴三位选城镇（相邻城镇至多选一座；每条道路至少关联一座；每座未选城镇至少与一座已选城镇相邻）。这六条原则分别对应最大边独立集、最小边覆盖集、最小边支配集与最大点独立集、最小点覆盖集、最小点支配集。本章要回答：这些集合之间有什么关系？怎样设计算法把它们找出来？（教材章名页没有单独的「章前问题」栏，本段为章引言的转写。）',
  sections: [sec81, sec82],
  cheatsheet: CHEATSHEET,
};
