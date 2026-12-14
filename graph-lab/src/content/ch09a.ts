// 第 9 章 染色 · 9.1 边的染色（印刷页 133–144）。
// 内容来源：《图论与算法》（程龚，清华大学出版社，2024 年 4 月第 1 版第 1 次印刷）印刷页 132–144，
// 逐页转写见 materials/notes/09a-ch9-p132-140.md（p132–138）、09c-ch9-p139-140.md（p139–140，含算法 9.4 伪代码）、
// 09b-ch9-p141-149.md（p141–144，算法 9.4 逐行讲解）；思考题 9.5/9.7–9.11/9.13–9.16/9.18–9.20 的证明取自
// materials/notes/12a-appendixB-p190-208.md（附录 B，印刷页 198–203）。
// 勘误：materials/errata.txt 中第 141 页的 3 条（第 1–3 次印刷适用），本文件已按勘误改正并登记在 errata 块。
// 本文件里的所有数值结论（χ′(K_n)、χ′(C_n)、彼得森图 χ′=4、图 9.1(b) 的 χ′=5、图 9.8 的 χ′=4、
// 四个算法的 Python 参考实现）都用 materials/scratch/verify91.py 与 materials/scratch/algo91.py 实际验算过。
import type { GraphSpec, Section } from './types';

// ---------------------------------------------------------------------------
// 图
// ---------------------------------------------------------------------------

/**
 * 图 9.1(b)（印刷页 132）：一对一辅导问题建模出的二分图，11 个顶点、14 条边。
 * 布局按原书：左列自上而下 v₁, v₂, v₄, v₆, v₈, v₁₀；右列自上而下 v₃, v₅, v₇, v₉, v₁₁，
 * 其中 v₃ 与 v₂ 同高、v₅ 与 v₄ 同高、v₇ 与 v₆ 同高、v₉ 与 v₈ 同高、v₁₁ 与 v₁₀ 同高，v₁ 在右侧没有配对顶点。
 */
export const G91B: GraphSpec = {
  vertices: [
    { label: 'v1', x: 250, y: 60 },
    { label: 'v2', x: 250, y: 150 },
    { label: 'v4', x: 250, y: 240 },
    { label: 'v6', x: 250, y: 330 },
    { label: 'v8', x: 250, y: 420 },
    { label: 'v10', x: 250, y: 510 },
    { label: 'v3', x: 550, y: 150 },
    { label: 'v5', x: 550, y: 240 },
    { label: 'v7', x: 550, y: 330 },
    { label: 'v9', x: 550, y: 420 },
    { label: 'v11', x: 550, y: 510 },
  ],
  edges: [
    { u: 'v1', v: 'v3' },
    { u: 'v2', v: 'v3' },
    { u: 'v2', v: 'v5' },
    { u: 'v4', v: 'v3' },
    { u: 'v4', v: 'v5' },
    { u: 'v4', v: 'v7' },
    { u: 'v4', v: 'v9' },
    { u: 'v4', v: 'v11' },
    { u: 'v6', v: 'v5' },
    { u: 'v6', v: 'v7' },
    { u: 'v8', v: 'v7' },
    { u: 'v8', v: 'v9' },
    { u: 'v10', v: 'v9' },
    { u: 'v10', v: 'v11' },
  ],
};

/** 图 9.1(b) 的同一个图，但把不关联 v₄ 的 9 条边排在前面：贪心边染色在这种顺序下要用 6 种色（> Δ = 5）。 */
export const G91B_BAD_ORDER: GraphSpec = {
  vertices: G91B.vertices,
  edges: [
    { u: 'v1', v: 'v3' },
    { u: 'v2', v: 'v3' },
    { u: 'v2', v: 'v5' },
    { u: 'v6', v: 'v5' },
    { u: 'v6', v: 'v7' },
    { u: 'v8', v: 'v7' },
    { u: 'v8', v: 'v9' },
    { u: 'v10', v: 'v9' },
    { u: 'v10', v: 'v11' },
    { u: 'v4', v: 'v3' },
    { u: 'v4', v: 'v5' },
    { u: 'v4', v: 'v7' },
    { u: 'v4', v: 'v9' },
    { u: 'v4', v: 'v11' },
  ],
};

/**
 * 图 9.8（印刷页 143–144）的图 G：2 行 × 3 列共 6 个顶点、6 条边。
 * 原书只给部分顶点标了 u、v₀、v₁、v₂，这里用位置代号 A（左上）、B（中上）、C（右上）、D（左下）、E（中下）、F（右下）。
 */
export const G98: GraphSpec = {
  vertices: [
    { label: 'A', x: 220, y: 170 },
    { label: 'B', x: 400, y: 170 },
    { label: 'C', x: 580, y: 170 },
    { label: 'D', x: 220, y: 390 },
    { label: 'E', x: 400, y: 390 },
    { label: 'F', x: 580, y: 390 },
  ],
  edges: [
    { u: 'A', v: 'B' },
    { u: 'A', v: 'E' },
    { u: 'B', v: 'E' },
    { u: 'D', v: 'E' },
    { u: 'E', v: 'F' },
    { u: 'C', v: 'F' },
  ],
};

/** 图 9.5（印刷页 141）的极大 u 扇：u 在中央偏下，v₀ 在正左、v_l 在正右、v₁ 在左上、v₂ 在正上、「⋯」在右上。 */
export const G_FAN: GraphSpec = {
  vertices: [
    { label: 'u', x: 400, y: 400 },
    { label: 'v0', x: 170, y: 400 },
    { label: 'v1', x: 250, y: 230 },
    { label: 'v2', x: 400, y: 180 },
    { label: '⋯', x: 550, y: 230 },
    { label: 'vl', x: 630, y: 400 },
  ],
  edges: [
    { u: 'u', v: 'v0' },
    { u: 'u', v: 'v1' },
    { u: 'u', v: 'v2' },
    { u: 'u', v: 'dot' },
    { u: 'u', v: 'vl' },
  ],
};

/** 完全图 K₄（Δ = 3，χ′ = 3）。 */
export const G_K4: GraphSpec = {
  vertices: [
    { label: 'v1', x: 250, y: 160 },
    { label: 'v2', x: 550, y: 160 },
    { label: 'v3', x: 250, y: 400 },
    { label: 'v4', x: 550, y: 400 },
  ],
  edges: [
    { u: 'v1', v: 'v2' },
    { u: 'v1', v: 'v3' },
    { u: 'v1', v: 'v4' },
    { u: 'v2', v: 'v3' },
    { u: 'v2', v: 'v4' },
    { u: 'v3', v: 'v4' },
  ],
};

/** 完全图 K₅（Δ = 4，χ′ = 5）：按图中顺序贪心边染色要用 7 种色，超出 Vizing 界 Δ + 1 = 5。 */
export const G_K5: GraphSpec = {
  vertices: [
    { label: 'v1', x: 400, y: 90 },
    { label: 'v2', x: 620, y: 250 },
    { label: 'v3', x: 540, y: 480 },
    { label: 'v4', x: 260, y: 480 },
    { label: 'v5', x: 180, y: 250 },
  ],
  edges: [
    { u: 'v1', v: 'v2' },
    { u: 'v1', v: 'v3' },
    { u: 'v1', v: 'v4' },
    { u: 'v1', v: 'v5' },
    { u: 'v2', v: 'v3' },
    { u: 'v2', v: 'v4' },
    { u: 'v2', v: 'v5' },
    { u: 'v3', v: 'v4' },
    { u: 'v3', v: 'v5' },
    { u: 'v4', v: 'v5' },
  ],
};

/** 奇圈 C₅（Δ = 2，χ′ = 3）：第二类图的最小例子。 */
export const G_C5: GraphSpec = {
  vertices: [
    { label: 'v1', x: 400, y: 90 },
    { label: 'v2', x: 620, y: 250 },
    { label: 'v3', x: 540, y: 480 },
    { label: 'v4', x: 260, y: 480 },
    { label: 'v5', x: 180, y: 250 },
  ],
  edges: [
    { u: 'v1', v: 'v2' },
    { u: 'v2', v: 'v3' },
    { u: 'v3', v: 'v4' },
    { u: 'v4', v: 'v5' },
    { u: 'v5', v: 'v1' },
  ],
};

const ALLOWED_SIMPLE = {
  selfLoops: false,
  multiEdges: false,
  negativeWeights: false,
  disconnected: false,
};

// ---------------------------------------------------------------------------
// Python 参考实现（已在 materials/scratch/algo91.py 上跑通：二分图随机 60 例 DCEC 全部恰用 Δ 色，
// 一般图随机 60 例米什拉-格赖斯全部正常且用色 ≤ Δ + 1）
// ---------------------------------------------------------------------------

const PY_COMMON = `from collections import defaultdict


def build(n, edges):
    """邻接表：adj[v] 是邻点表，inc[v] 是 v 关联的边下标表。"""
    adj = [[] for _ in range(n)]
    inc = [[] for _ in range(n)]
    for i, (u, v) in enumerate(edges):
        adj[u].append(v)
        adj[v].append(u)
        inc[u].append(i)
        inc[v].append(i)
    return adj, inc


def max_matching(n, edges, ids):
    """在边子集 ids 上用增广路求最大匹配，返回匹配边的下标集合。"""
    adj = [[] for _ in range(n)]
    for i in ids:
        u, v = edges[i]
        adj[u].append(v)
        adj[v].append(u)
    mate = [-1] * n

    def dfs(u, seen):
        for w in adj[u]:
            if seen[w]:
                continue
            seen[w] = True
            if mate[w] == -1 or dfs(mate[w], seen):
                mate[w], mate[u] = u, w
                return True
        return False

    for u in range(n):
        if mate[u] == -1:
            dfs(u, [False] * n)
    return {i for i in ids if mate[edges[i][0]] == edges[i][1]}

`;

const PY_EULER = PY_COMMON + `

def euler_partition(n, edges, ids):
    """算法 9.3 EulerPartition：把边子集 ids 划分成若干非平凡迹 / 闭迹。"""
    alive = set(ids)
    parts = []
    while alive:                                   # 第 1 行
        deg = defaultdict(int)
        for i in alive:
            deg[edges[i][0]] += 1
            deg[edges[i][1]] += 1
        odd = sorted(v for v in deg if deg[v] % 2 == 1)
        u = odd[0] if odd else sorted(deg)[0]      # 第 2~5 行：优先取奇度顶点
        trail, cur = [], u
        while True:                                # 第 6 行：以 u 为起点的极长迹
            cand = sorted(i for i in alive if cur in edges[i])
            if not cand:
                break
            e = cand[0]
            trail.append(e)
            alive.discard(e)                       # 第 8 行
            a, b = edges[e]
            cur = b if cur == a else a
        parts.append(trail)                        # 第 7 行
    return parts                                   # 第 9 行
`;

const PY_MDMATCHING = PY_COMMON + `

def md_matching(n, edges, ids, X, Y):
    """算法 9.2 MDMatching：返回饱和所有度最大的顶点的匹配（边下标集合）。"""
    deg = defaultdict(int)
    for i in ids:
        deg[edges[i][0]] += 1
        deg[edges[i][1]] += 1
    Delta = max(deg.values())
    Xp = {v for v in X if deg[v] < Delta}          # 第 1~3 行
    Yp = {v for v in Y if deg[v] < Delta}          # 第 6~8 行

    def matching_without(removed):
        keep = [i for i in ids
                if edges[i][0] not in removed and edges[i][1] not in removed]
        return max_matching(n, edges, keep)

    M1 = matching_without(Xp) if Xp != set(X) else set()    # 第 4~5 行
    M2 = matching_without(Yp) if Yp != set(Y) else set()    # 第 9~10 行
    M = set(M1 & M2)                                        # 第 11 行
    Mp = M1 ^ M2                                            # 第 12 行（对称差）

    adj = defaultdict(list)
    for i in Mp:
        adj[edges[i][0]].append(i)
        adj[edges[i][1]].append(i)
    done = set()
    for s in sorted(adj):                                   # 第 13~17 行
        if s in done:
            continue
        comp, stack = set(), [s]
        while stack:
            x = stack.pop()
            if x in comp:
                continue
            comp.add(x)
            for i in adj[x]:
                a, b = edges[i]
                stack.append(b if x == a else a)
        done |= comp
        comp_edges = {i for v in comp for i in adj[v]}
        ends = sorted(v for v in comp if len(adj[v]) == 1)
        start = next((v for v in ends if deg[v] == Delta),
                     ends[0] if ends else sorted(comp)[0])
        seq, cur, prev = [], start, None
        while len(seq) < len(comp_edges):
            nxt = [i for i in sorted(adj[cur]) if i != prev]
            if not nxt:
                break
            e = nxt[0]
            seq.append(e)
            a, b = edges[e]
            cur = b if cur == a else a
            prev = e
        M |= {e for k, e in enumerate(seq, start=1) if k % 2 == 1}
    return M                                               # 第 18 行
`;

const PY_DCEC = PY_COMMON + `

def euler_partition(n, edges, ids):
    """算法 9.3 EulerPartition（被算法 9.1 第 12 行调用）。"""
    alive = set(ids)
    parts = []
    while alive:
        deg = defaultdict(int)
        for i in alive:
            deg[edges[i][0]] += 1
            deg[edges[i][1]] += 1
        odd = sorted(v for v in deg if deg[v] % 2 == 1)
        u = odd[0] if odd else sorted(deg)[0]
        trail, cur = [], u
        while True:
            cand = sorted(i for i in alive if cur in edges[i])
            if not cand:
                break
            e = cand[0]
            trail.append(e)
            alive.discard(e)
            a, b = edges[e]
            cur = b if cur == a else a
        parts.append(trail)
    return parts


def md_matching(n, edges, ids, X, Y):
    """算法 9.2 MDMatching（被算法 9.1 第 7 行调用）。"""
    deg = defaultdict(int)
    for i in ids:
        deg[edges[i][0]] += 1
        deg[edges[i][1]] += 1
    Delta = max(deg.values())
    Xp = {v for v in X if deg[v] < Delta}
    Yp = {v for v in Y if deg[v] < Delta}

    def matching_without(removed):
        keep = [i for i in ids
                if edges[i][0] not in removed and edges[i][1] not in removed]
        return max_matching(n, edges, keep)

    M1 = matching_without(Xp) if Xp != set(X) else set()
    M2 = matching_without(Yp) if Yp != set(Y) else set()
    M = set(M1 & M2)
    Mp = M1 ^ M2
    adj = defaultdict(list)
    for i in Mp:
        adj[edges[i][0]].append(i)
        adj[edges[i][1]].append(i)
    done = set()
    for s in sorted(adj):
        if s in done:
            continue
        comp, stack = set(), [s]
        while stack:
            x = stack.pop()
            if x in comp:
                continue
            comp.add(x)
            for i in adj[x]:
                a, b = edges[i]
                stack.append(b if x == a else a)
        done |= comp
        comp_edges = {i for v in comp for i in adj[v]}
        ends = sorted(v for v in comp if len(adj[v]) == 1)
        start = next((v for v in ends if deg[v] == Delta),
                     ends[0] if ends else sorted(comp)[0])
        seq, cur, prev = [], start, None
        while len(seq) < len(comp_edges):
            nxt = [i for i in sorted(adj[cur]) if i != prev]
            if not nxt:
                break
            e = nxt[0]
            seq.append(e)
            a, b = edges[e]
            cur = b if cur == a else a
            prev = e
        M |= {e for k, e in enumerate(seq, start=1) if k % 2 == 1}
    return M


def dcec(n, edges, X, Y):
    """算法 9.1 DCEC：二分图的正常 Δ 边染色，返回 {边下标: 色号}。"""
    col, counter = {}, [0]

    def delta(ids):
        deg = defaultdict(int)
        for i in ids:
            deg[edges[i][0]] += 1
            deg[edges[i][1]] += 1
        return max(deg.values()) if deg else 0

    def rec(ids):
        ids = list(ids)
        if not ids:
            return
        if delta(ids) == 1:                       # 第 1~4 行：边集本身就是匹配
            counter[0] += 1
            for i in ids:
                col[i] = counter[0]
            return
        if delta(ids) % 2 == 1:                   # 第 6~11 行：Δ 为奇数先摘一个匹配
            M = md_matching(n, edges, ids, X, Y)
            counter[0] += 1
            for i in M:
                col[i] = counter[0]
            ids = [i for i in ids if i not in M]
        E1, E2 = [], []
        for trail in euler_partition(n, edges, ids):   # 第 12~18 行
            for k, i in enumerate(trail, start=1):
                (E1 if k % 2 == 1 else E2).append(i)
        rec(E1)                                   # 第 19 行
        rec(E2)                                   # 第 20 行

    rec(range(len(edges)))
    return col
`;

const PY_MG = PY_COMMON + `

def misra_gries(n, edges):
    """算法 9.4 米什拉-格赖斯算法：正常 k 边染色，且 k ≤ Δ(G) + 1。"""
    adj, inc = build(n, edges)
    K = max(len(inc[v]) for v in range(n)) + 1
    col = [0] * len(edges)                 # 0 表示未染色
    eid = {}
    for i, (u, v) in enumerate(edges):
        eid[(u, v)] = i
        eid[(v, u)] = i

    def used(v):
        return {col[i] for i in inc[v] if col[i] != 0}

    while True:
        rest = [i for i in range(len(edges)) if col[i] == 0]
        if not rest:
            break
        u, v0 = edges[rest[0]]             # 第 1 行：取一条未染色的边 (u, v0)
        fan = [v0]                         # 第 2 行：极大 u 扇
        while True:
            last = fan[-1]
            nxt = None
            for v in adj[u]:
                e = eid[(u, v)]
                if col[e] == 0 or v in fan:
                    continue
                if col[e] not in used(last):
                    nxt = v
                    break
            if nxt is None:
                break
            fan.append(nxt)
        l = len(fan) - 1
        vl = fan[l]
        cl = min(c for c in range(1, K + 1) if c not in used(vl))   # 第 3 行
        cu = min(c for c in range(1, K + 1) if c not in used(u))    # 第 4 行
        k = None                           # 第 5 行
        for i in range(l):
            if col[eid[(u, fan[i])]] == cl:
                k = i
                break
        if k is not None:
            P, cur, want = [], u, cl       # 第 6 行：极长交替路
            while True:
                hit = [i for i in inc[cur] if col[i] == want]
                if not hit:
                    break
                e = hit[0]
                P.append(e)
                a, b = edges[e]
                cur = b if cur == a else a
                want = cu if want == cl else cl
            for e in P:                    # 第 7~11 行：翻转 P 上的色
                col[e] = cu if col[e] == cl else cl
            on_path = set()
            for e in P:
                on_path.add(edges[e][0])
                on_path.add(edges[e][1])
            vw = vl if fan[k - 1] in on_path else fan[k - 1]   # 第 12~15 行
        else:
            vw = vl                        # 第 17 行
        w = fan.index(vw)
        for i in range(1, w + 1):          # 第 18~19 行：旋转
            col[eid[(u, fan[i - 1])]] = col[eid[(u, fan[i])]]
        col[eid[(u, vw)]] = cl             # 第 20 行
    return col
`;

// ---------------------------------------------------------------------------
// 9.1 边的染色
// ---------------------------------------------------------------------------

export const sec91: Section = {
  id: 'sec-9-1',
  chapter: 9,
  number: '9.1',
  title: '边的染色',
  page: 133,
  opening:
    '某校组织程序设计竞赛集训：每位教师对每位同学的一对一辅导要占一整天，名单见图 9.1(a)。高级算法教师要辅导 5 位同学，所以集训至少 5 天；而「把辅导关系画成边、把同一天能同时进行的辅导染成同一种色」，问的正是这张图的边色数 χ′。一般情形下怎么算？二分图可以精确到 Δ，非二分图只能保证 Δ + 1。',
  subsections: [
    { number: '9.1.1', title: '理论', page: 133 },
    { number: '9.1.2', title: '算法', page: 135 },
  ],
  blocks: [
    {
      kind: 'callout',
      tone: 'tip',
      title: '考点速览',
      items: [
        '边色数 $\\chi\'(G)$ = 把边集划分成边独立集（即[[def-matching|匹配]]）所需的最少个数；同一顶点关联的边必须异色，所以 $\\chi\'(G)\\ge\\Delta(G)$（[[def-9-1-edge-coloring|定义]]）。',
        '二分图必为第一类图：[[thm-9-1-konig|定理 9.1]]（Kőnig 线染色定理）$\\chi\'(G)=\\Delta(G)$。树、二分图、偶数阶完全图 $K_{2n}$ 都是第一类图。',
        '任意图只有两种可能：[[thm-9-1-vizing|维宰定理 9.2]] $\\Delta(G)\\le\\chi\'(G)\\le\\Delta(G)+1$。$\\chi\'=\\Delta$ 叫第一类图，$\\chi\'=\\Delta+1$ 叫第二类图（[[def-9-1-class|定义]]）；奇圈、奇数阶非平凡完全图 $K_{2n+1}$、彼得森图都是第二类图。',
        '判 $\\chi\'(K_n)$：$n$ 为偶数时 $\\chi\'=n-1=\\Delta$；$n\\ge3$ 为奇数时 $\\chi\'=n=\\Delta+1$（$n$ 个顶点、每种色至多 $(n-1)/2$ 条边，$\\binom{n}{2}$ 条边至少要 $n$ 种色）。判奇圈 $C_{2k+1}$：$\\chi\'=3=\\Delta+1$。',
        '算法选型：二分图用分治算法 [[algo-9-1-dcec|算法 9.1]]（$O(\\sqrt{nm}\\log\\Delta)$，精确得到正常 $\\Delta$ 边染色，完整过程见 [[ex-9-1-dcec|分治例题]]）；非二分图用米什拉-格赖斯算法 [[algo-9-1-mg|算法 9.4]]（$O(mn)$，保证 $k\\le\\Delta+1$ 但未必最优，见 [[ex-9-1-mg|米什拉-格赖斯例题]]）；第一类图的判定是 NP 完全问题。',
        '逐边取最小可用色的贪心边染色**不是**本节算法：它最坏要用 $2\\Delta-1$ 种色，在 $K_5$ 上就会用到 7 色，超出 Vizing 界（见 [[lab-9-1-greedy|互动实验]]）。',
        '易错：正常边染色要求的是**相邻的边**（有公共端点的两条边）异色，不是「相邻的顶点异色」；同色的边构成边独立集，所以还有 $\\chi\'(G)\\ge m/\\alpha\'(G)$。',
        '易错：$\\chi\'(G)=\\Delta(G)$ 只对二分图这类第一类图成立；一般图只能保证 $\\chi\'(G)\\le\\Delta(G)+1$，不要把 Vizing 的上界当成等式。',
        '易错：米什拉-格赖斯算法保证的是「正常 $k$ 边染色且 $k\\le\\Delta+1$」，不是最优染色——在 $K_4$（$\\chi\'=3$）上它完全可能输出 4 色。',
      ],
    },
    {
      kind: 'p',
      text:
        '章前问题（印刷页 132）：某校组织程序设计竞赛集训，邀请教多门课程的教师对集训队的同学开展一对一辅导，每位教师需要辅导的同学名单如图 9.1(a) 所示，每位教师对每位同学的一对一辅导需要一整天时间，集训至少需要多少天？把教师和同学表示为顶点、把辅导关系表示为边（图 9.1(b)），问题就变成「边集至少要划分成多少个边独立集」。由于高级算法教师要辅导 5 位同学，集训至少需要 5 天；一个可行的 5 天安排是：第一天 $\\{v_4v_3\\}$，第二天 $\\{v_1v_3,v_2v_5,v_4v_7,v_8v_9\\}$，第三天 $\\{v_4v_{11},v_6v_5,v_{10}v_9\\}$，第四天 $\\{v_2v_3,v_4v_5,v_6v_7,v_{10}v_{11}\\}$，第五天 $\\{v_4v_9,v_8v_7\\}$。一般情形下怎么算，就是本节要回答的问题。',
      source: { tag: 'textbook', page: 132, bookRef: '章前问题' },
    },
    {
      kind: 'figure',
      id: 'fig-9-1',
      caption:
        '图 9.1(b)　把一对一辅导问题表示成图：左列是教师（$v_1,v_2,v_4,v_6,v_8,v_{10}$），右列是同学（$v_3,v_5,v_7,v_9,v_{11}$）',
      source: { tag: 'textbook', page: 132, bookRef: '图 9.1(b)' },
      graph: G91B,
      marks: { vertices: { v4: ['highlight'] } },
      note:
        '共 11 个顶点、14 条边。各顶点度：$d(v_1)=1$，$d(v_2)=2$，$d(v_4)=5$，$d(v_6)=2$，$d(v_8)=2$，$d(v_{10})=2$；$d(v_3)=3$，$d(v_5)=3$，$d(v_7)=3$，$d(v_9)=3$，$d(v_{11})=2$。最大度 $\\Delta(G)=5$（图中高亮的 $v_4$）。它是[[def-bipartite|二分图]]，所以由[[thm-9-1-konig|定理 9.1]]直接得到 $\\chi\'(G)=5$——这正是章前问题里「至少 5 天」的图论解释。想自己动手染一遍，见 [[lab-9-1-color-assign|互动实验]]。',
    },
    {
      kind: 'lab',
      lab: {
        id: 'lab-9-1-color-assign',
        kind: 'custom',
        title: '动手实验：给图 9.1(b) 做一次正常边染色',
        question:
          '图 9.1(b) 的最大度是 5。给它做正常边染色最少要几种色？先自己点选颜色试试，再点「显示一个最优染色」核对：它应当正好用 5 种色，并且 5 种色恰好各覆盖 $v_4$ 的一条边。',
        graph: G91B,
        allowed: ALLOWED_SIMPLE,
        params: { component: 'color-assign', mode: 'edge', colors: 6 },
        source: { tag: 'supplement', page: 132, bookRef: '图 9.1(b)' },
      },
    },
    {
      kind: 'heading',
      level: 3,
      text: '9.1.1　理论：边染色的定义与两个基本定理',
      anchor: 'theory',
    },
    {
      kind: 'p',
      text:
        '边的染色是对边集的一种划分，色相同的边形成的子集是一个边独立集。我们通常感兴趣的是形成子集的数量最少的边染色。可以通过分治算法找出二分图的最优边染色，可以通过米什拉-格赖斯算法找出非二分图的一个较优（但未必最优）的边染色。现在，首先给出边染色的数学定义。',
      source: { tag: 'textbook', page: 133, bookRef: '9.1 节导言' },
    },
    {
      kind: 'definition',
      id: 'def-9-1-edge-coloring',
      label: '定义：k 边染色 / 正常 k 边染色 / k 边色可染 / 边色数',
      text:
        '对于图 $G=\\langle V,E\\rangle$ 和非负整数 $k$，**$k$ 边染色**（$k$-edge-coloring）是一个函数 $ec:E\\mapsto\\{1,2,\\cdots,k\\}$，定义域是边集 $E$，值域是正整数集的子集 $\\{1,2,\\cdots,k\\}$，代表 $k$ 种**色**（color），$ec(e)$ 称作边 $e$ 的**色**。对于 $k$ 边染色 $ec$，若相邻的边的色都不同，则 $ec$ 称作 $G$ 的**正常 $k$ 边染色**（proper $k$-edge-coloring）。若存在 $G$ 的正常 $k$ 边染色，则称 $G$ 是 **$k$ 边色可染**（$k$-edge-colorable）。使 $G$ 是 $k$ 边色可染的最小 $k$ 值称作 $G$ 的**边色数**（edge chromatic number），记作 $\\chi\'(G)$。特别地，空图的边色数是 0。',
      source: { tag: 'textbook', page: 133, bookRef: '9.1.1 定义' },
      counterexample:
        '「$k$ 边染色」本身不要求正常：图 9.3(a) 是 4 边染色，但 $v_4$ 关联的边 $v_4v_3$ 与 $v_4v_9$ 同为 1 号色，所以它**不是**正常 4 边染色。只有「正常」的边染色才把边集划分成边独立集。',
      requires: ['def-matching', 'def-degree-sequence'],
    },
    {
      kind: 'table',
      caption:
        '图 9.3（印刷页 134）三个边染色的色号表：三个子图是同一个图（图 9.1(b)），原书在每条边旁标注色号',
      headers: ['边', '(a) 4 边染色（非正常）', '(b) 正常 6 边染色', '(c) 正常 5 边染色'],
      rows: [
        ['$v_1v_3$', '2', '2', '2'],
        ['$v_2v_3$', '4', '4', '4'],
        ['$v_2v_5$', '2', '2', '2'],
        ['$v_4v_3$', '1', '1', '1'],
        ['$v_4v_5$', '4', '4', '4'],
        ['$v_4v_7$', '2', '2', '2'],
        ['$v_4v_9$', '1', '6', '5'],
        ['$v_4v_{11}$', '3', '3', '3'],
        ['$v_6v_5$', '3', '3', '3'],
        ['$v_6v_7$', '4', '4', '4'],
        ['$v_8v_7$', '1', '5', '5'],
        ['$v_8v_9$', '2', '2', '2'],
        ['$v_{10}v_9$', '3', '3', '3'],
        ['$v_{10}v_{11}$', '4', '4', '4'],
      ],
      source: { tag: 'textbook', page: 134, bookRef: '图 9.3' },
    },
    {
      kind: 'p',
      text:
        '读表要点：(a) 中 $v_4$ 关联的 5 条边色号是 1、4、2、1、3，$v_4v_3$ 与 $v_4v_9$ 同为 1 号色，所以 (a) 不是正常 4 边染色；(b) 是正常 6 边染色，说明该图 6 边色可染；(c) 是正常 5 边染色，且 $v_4$ 的 5 条边恰好占了 1~5 号色。由于 $d(v_4)=5$、任何正常边染色都必须给 $v_4$ 的 5 条边 5 种不同的色，所以 $\\chi\'(G)\\ge 5$，再结合 (c) 就得到 $\\chi\'(G)=5$。注意 (c) 的 5 个色类正是章前问题给出的 5 天安排。',
      source: { tag: 'textbook', page: 134, bookRef: '图 9.3' },
    },
    {
      kind: 'list',
      ordered: false,
      items: [
        '思考题 9.1（印刷页 134）：图 1.6(a) 的彼得森图的边色数是多少？答：$\\chi\'=4$。彼得森图 $\\Delta=3$，所以它是第二类图。（教材正文与附录 B 均未给出该题解答；此结论由本节配套脚本回溯搜索验算得到，标注为补充。）',
        '思考题 9.2（印刷页 134）：边数为 $m$ 的图的边色数的上界是多少？下界是多少？教材正文与附录 B 均未给出参考答案（未核实）。可以自行验证的显然界是 $\\chi\'(G)\\ge\\Delta(G)$、$\\chi\'(G)\\ge\\lceil m/\\alpha\'(G)\\rceil$、$\\chi\'(G)\\le m$；结合[[thm-9-1-vizing|维宰定理]]还有 $\\chi\'(G)\\le\\Delta(G)+1$。',
        '思考题 9.3（印刷页 134）：完全图 $K_n$ 的边色数是多少？答：$n$ 为偶数时 $\\chi\'(K_n)=n-1=\\Delta$；$n\\ge3$ 为奇数时 $\\chi\'(K_n)=n=\\Delta+1$。上界由[[thm-9-1-vizing|维宰定理]]给出；奇数阶时下界来自计数：$K_n$ 有 $\\binom{n}{2}$ 条边，而每种色至多是一个匹配、最多 $(n-1)/2$ 条边，故 $\\chi\'\\ge\\binom{n}{2}\\big/\\frac{n-1}{2}=n$。（结论已用脚本验算 $n=1\\ldots7$，标注为补充。）',
        '思考题 9.4（印刷页 134）：树的边色数是多少？答：$\\chi\'(T)=\\Delta(T)$，因为树是[[def-tree|树]]、因而是[[def-bipartite|二分图]]，由[[thm-9-1-konig|定理 9.1]]即得。',
        '思考题 9.6（印刷页 134）：若图 $G$ 的每个连通分支 $G_i$ 的边色数为 $\\chi\'_i$，则 $G$ 的边色数是多少？答：$\\chi\'(G)=\\max_i\\chi\'_i$。下界显然（每个分支都是 $G$ 的子图）；上界只需给每个分支各自取一个正常 $\\chi\'_i$ 边染色，再用 $\\max_i\\chi\'_i$ 种色重新编号即可。（教材未给出解答，标注为补充。）',
      ],
      source: { tag: 'supplement', page: 134, bookRef: '思考题 9.1–9.4、9.6' },
    },
    {
      kind: 'theorem',
      id: 'thm-9-1-konig',
      label: '定理 9.1（Kőnig 线染色定理）',
      problem: '二分图的边色数能不能精确算出来？',
      statement: '对于任意一个二分图 $G$：$\\chi\'(G)=\\Delta(G)$。',
      source: { tag: 'textbook', page: 134, bookRef: '定理 9.1' },
      proofSource: { tag: 'textbook', page: 198, bookRef: '思考题 9.5（附录 B）' },
      idea:
        '只需证 $\\chi\'(G)\\le\\Delta(G)$（反向不等式显然）。对边数归纳：删掉一条边 $(u,v)$ 后归纳假设给出正常染色，再在 $u$、$v$ 两端各找一个「空色」；若两个空色相同就直接染上，否则沿 $u$ 出发的 $j$/$i$ 交错路交换两色，把 $v$ 端也腾出同一个空色。二分图无奇圈保证这条交错路不会撞上 $v$。',
      proof: [
        {
          text: '只需证明 $\\chi\'(G)\\le\\Delta(G)$；另一个方向由「同一顶点关联的边必须异色」直接得到。采用数学归纳法，对边数 $\\epsilon(G)$ 归纳。',
          basis: '定义（正常边染色）与归纳法',
        },
        {
          text: '当 $\\epsilon(G)=0$ 时，$\\chi\'(G)=\\Delta(G)=0$，成立。',
          basis: '定义：空图的边色数是 0',
        },
        {
          text: '假设 $\\epsilon(G)=k$ 时成立。$\\epsilon(G)=k+1$ 时，对任意一条边 $(u,v)$，由归纳假设存在 $G-(u,v)$ 的正常 $\\chi\'(G-(u,v))$ 边染色，且 $\\chi\'(G-(u,v))\\le\\Delta(G-(u,v))\\le\\Delta(G)$。',
          basis: '归纳假设',
        },
        {
          text: '在 $G-(u,v)$ 中 $d(u),d(v)\\le\\Delta(G)-1$，因此存在色 $1\\le i,j\\le\\Delta(G)$，使 $u$ 关联的边没有染过色 $i$、$v$ 关联的边没有染过色 $j$。',
          basis: '鸽巢原理（至多 $\\Delta(G)-1$ 条已染边，却有 $\\Delta(G)$ 种色）',
        },
        {
          text: '若 $i=j$，直接把 $(u,v)$ 染成色 $i$，得到 $G$ 的正常 $k\'$ 边染色且 $k\'\\le\\Delta(G)$，得证。',
          basis: '正常边染色的定义',
        },
        {
          text: '若 $i\\ne j$，则 $u$ 关联一条色为 $j$ 的边。取 $G-(u,v)$ 中以 $u$ 为起点、交替经过色为 $j$ 和 $i$ 的边的极长路线 $P$（图 B.24(a)）。',
          basis: '极长交错路的存在性',
        },
        {
          text: '$P$ 不重复经过除 $u$ 外的其他顶点（这些顶点至多关联 2 条色为 $j$ 或 $i$ 的边）；$P$ 也不重复经过 $u$（$u$ 关联的边没有染过色 $i$，且 $u$ 只能关联 1 条色为 $j$ 的边）。所以 $P$ 是一条路。',
          basis: '正常边染色的定义',
        },
        {
          text: '$P$ 不经过 $v$：否则 $P$ 只能经色为 $i$ 的边到达 $v$，这条长度为偶数的 $u$-$v$ 路与边 $(u,v)$ 形成[[def-odd-cycle|奇圈]]，与 $G$ 是二分图矛盾。',
          basis: '二分图不含奇圈',
        },
        {
          text: '由 $P$ 的极长性，$P$ 经过的所有顶点关联的所有色为 $j$ 或 $i$ 的边都被 $P$ 经过。因此把 $P$ 上色为 $j$ 的边改染 $i$、色为 $i$ 的边改染 $j$，仍是 $G-(u,v)$ 的正常边染色，并且此时 $u$ 和 $v$ 关联的边都没有染过色 $j$。',
          basis: '极长性 + 正常边染色的定义',
        },
        {
          text: '于是把 $(u,v)$ 染成色 $j$，得到 $G$ 的正常 $k\'$ 边染色且 $k\'\\le\\Delta(G)$。归纳完成，定理得证。',
          basis: '归纳法',
        },
      ],
      necessity:
        '「二分图」是**充分**条件而不是必要条件：$K_4$ 含三角形、不是二分图，但 $\\chi\'(K_4)=3=\\Delta$；本节[[ex-9-1-mg|米什拉-格赖斯例题]]里的图 $G$（图 9.8）同样含三角形却有 $\\chi\'(G)=4=\\Delta$。所以不能反过来用「$\\chi\'=\\Delta$」推出「二分图」。',
      logicalForm: '充分',
    },
    {
      kind: 'theorem',
      id: 'thm-9-1-vizing',
      label: '定理 9.2（维宰定理）',
      problem: '一般图的边色数能有多大？二分图之外还能不能精确算？',
      statement: '对于任意一个图 $G$：$\\Delta(G)\\le\\chi\'(G)\\le\\Delta(G)+1$。',
      source: { tag: 'textbook', page: 134, bookRef: '定理 9.2' },
      proofSource: { tag: 'textbook', page: 135, bookRef: '定理 9.2 的说明' },
      idea:
        '左边是显然的；右边是构造法：9.1.2 节的米什拉-格赖斯算法（[[algo-9-1-mg|算法 9.4]]）对任意图都能输出一个正常 $k$ 边染色且 $k\\le\\Delta(G)+1$（[[thm-9-1-mg|定理 9.4]]）。所以一般图只有两种可能：$\\chi\'=\\Delta$ 或 $\\chi\'=\\Delta+1$。',
      proof: [
        {
          text: '第一个不等式：任取度为 $\\Delta(G)$ 的顶点 $v$，它关联的 $\\Delta(G)$ 条边在正常边染色中必须两两异色，故 $\\chi\'(G)\\ge\\Delta(G)$。',
          basis: '正常边染色的定义',
        },
        {
          text: '第二个不等式：米什拉-格赖斯算法对任意图 $G$ 输出一个正常 $k$ 边染色且 $k\\le\\Delta(G)+1$，因此 $\\chi\'(G)\\le\\Delta(G)+1$。',
          basis: '定理 9.4（算法 9.4 的正确性与上界）',
        },
        {
          text: '综上，$\\Delta(G)\\le\\chi\'(G)\\le\\Delta(G)+1$，即 $\\chi\'(G)$ 只能是 $\\Delta(G)$ 或 $\\Delta(G)+1$。',
          basis: '整数性',
        },
      ],
      necessity:
        '两个界都是**紧**的：偶数阶完全图 $K_{2n}$ 与所有二分图取到下界（$\\chi\'=\\Delta$），奇圈 $C_{2k+1}$、奇数阶非平凡完全图 $K_{2n+1}$、彼得森图取到上界（$\\chi\'=\\Delta+1$）。但它**不是**等式，不能由「$\\chi\'\\le\\Delta+1$」推出任何关于图结构的结论；第一类图与第二类图的判定本身是 NP 完全问题。',
      logicalForm: '必要',
    },
    {
      kind: 'definition',
      id: 'def-9-1-class',
      label: '定义：第一类图 / 第二类图',
      text:
        '对于图 $G$，若 $\\chi\'(G)=\\Delta(G)$，则称 $G$ 是**第一类图**（class 1 graph）；若 $\\chi\'(G)=\\Delta(G)+1$，则称 $G$ 是**第二类图**（class 2 graph）。例如，偶数阶完全图 $K_{2n}$ 是第一类图，奇数阶非平凡完全图 $K_{2n+1}$ 是第二类图，树和二分图是第一类图。',
      source: { tag: 'textbook', page: 135, bookRef: '9.1.1 定义' },
      counterexample:
        '「第一类/第二类」只是把维宰定理的两种可能起了名字，**不能**当作判定算法：判定一个图是不是第一类图是 NP 完全问题，因此「计算正常 $\\chi\'$ 边染色」一般情形下是 NP 难问题。',
    },
    {
      kind: 'callout',
      tone: 'intuition',
      title: '人物与课外阅读',
      items: [
        '维宰（Vadim Georgievich Vizing），1937 年出生于苏联（印刷页 135 人物简介）。',
        '课外阅读（印刷页 135）：当阶趋向 $\\infty$ 时，第一类图的比例趋向 100%。也就是说「绝大多数图都是第一类图」，但这并不意味着容易判定——见上面关于 NP 完全性的说明。',
      ],
    },
    {
      kind: 'table',
      caption: '典型图的边色数（$n\\ge3$；结论均已用配套脚本验算）',
      headers: ['图', '$\\Delta$', '$\\chi\'$', '类别'],
      rows: [
        ['二分图（含树、$K_{m,n}$、偶圈 $C_{2k}$）', '$\\Delta$', '$\\Delta$', '第一类'],
        ['偶数阶完全图 $K_{2n}$', '$2n-1$', '$2n-1$', '第一类'],
        ['奇数阶非平凡完全图 $K_{2n+1}$', '$2n$', '$2n+1$', '第二类'],
        ['奇圈 $C_{2k+1}$', '2', '3', '第二类'],
        ['偶圈 $C_{2k}$', '2', '2', '第一类'],
        ['彼得森图', '3', '4', '第二类'],
        ['图 9.1(b)（11 阶二分图）', '5', '5', '第一类'],
        ['图 9.8 的图 $G$（含三角形）', '4', '4', '第一类'],
      ],
      source: { tag: 'supplement', page: 135 },
    },
    {
      kind: 'heading',
      level: 3,
      text: '9.1.2　算法：二分图用分治，非二分图用米什拉-格赖斯',
      anchor: 'algorithms',
    },
    {
      kind: 'p',
      text:
        '如何找出图的正常 $\\chi\'$ 边染色？对于二分图，可以通过分治算法构造一个正常 $\\Delta$ 边染色；对于非二分图，可以通过米什拉-格赖斯算法构造一个正常 $k$ 边染色且 $k\\le\\Delta+1$。',
      source: { tag: 'textbook', page: 135, bookRef: '9.1.2 节导言' },
    },
    {
      kind: 'p',
      text:
        '计算二分图正常 $\\Delta$ 边染色的分治算法对图的边集不断划分，直至得到边独立集（匹配）并染同一种色。记作 DCEC 算法。对于二分图 $G=\\langle X\\cup Y,E\\rangle$，初值为 0 的整数型变量 $c$ 表示已染过的色的数量。若边集 $E$ 是一个匹配（第 1 行），则对 $E$ 中所有边染同一种新的色（第 2~4 行）；否则，将 $E$ 划分为两个子集 $E_1$ 和 $E_2$，使边导出子图 $G[E_1]$ 和 $G[E_2]$ 的最大度不超过 $\\dfrac{\\Delta(G)}{2}$，并对 $G[E_1]$ 和 $G[E_2]$ 分别递归调用该算法（第 12~20 行）。若 $\\Delta(G)$ 是奇数（第 6 行），则为满足 $\\Delta(G[E_1]),\\Delta(G[E_2])\\le\\dfrac{\\Delta(G)}{2}$，在划分 $E$ 之前，先调用 MDMatching 算法找出 $G$ 中饱和所有度最大的顶点的匹配 $M$（第 7 行），对 $M$ 中所有边染同一种新的色（第 8~10 行），并将 $M$ 从 $G$ 中删除（第 11 行），使 $\\Delta(G)$ 减少 1。',
      source: { tag: 'textbook', page: 135, bookRef: '1. 计算二分图正常 Δ 边染色的分治算法' },
    },
    {
      kind: 'algorithm',
      id: 'algo-9-1-dcec',
      label: '算法 9.1　DCEC（分治边染色）',
      input: '二分图 $G=\\langle X\\cup Y,E\\rangle$',
      output: '一个正常 $\\Delta(G)$ 边染色 $ec$（同时把用色数 $c$ 增加到 $\\Delta(G)$）',
      preconditions: [
        '输入必须是二分图（定理 9.3 的正确性依赖「二分图无奇圈」这一性质，见 [[thm-9-1-konig|定理 9.1]] 的证明）',
        '图是简单图；边集为空时算法什么都不做',
      ],
      invariant:
        '每次递归调用结束时，已染过的边都构成边独立集（匹配），且每个色类恰好是当时那个边导出子图的一个匹配；不同递归分支染出的色互不相同。',
      pseudocode: [
        '算法 9.1: DCEC 算法伪代码',
        '输入: 二分图 G = ⟨X ∪ Y, E⟩',
        '初值: 变量 c 初值为 0；集合 E₁ 和 E₂ 初值都为 ∅',
        ' 1 if Δ(G) = 1 then',
        ' 2 |   c ← c + 1;',
        ' 3 |   foreach e ∈ E do',
        ' 4 |   |   ec(e) ← c;',
        ' 5 else',
        ' 6 |   if Δ(G)是奇数 then',
        ' 7 |   |   M ← MDMatching(G);',
        ' 8 |   |   c ← c + 1;',
        ' 9 |   |   foreach e ∈ M do',
        '10 |   |   |   ec(e) ← c;',
        '11 |   |   G ← G − M;',
        '12 |   𝒫 ← EulerPartition(G);',
        '13 |   foreach v₀, e₁, v₁, ⋯, eₗ, vₗ ∈ 𝒫 do',
        '14 |   |   foreach eᵢ ∈ {e₁, e₂, ⋯, eₗ} do',
        '15 |   |   |   if i是奇数 then',
        '16 |   |   |   |   E₁ ← E₁ ∪ {eᵢ};',
        '17 |   |   |   else',
        '18 |   |   |   |   E₂ ← E₂ ∪ {eᵢ};',
        '19 |   DCEC(G[E₁]);',
        '20 |   DCEC(G[E₂]);',
      ],
      correctness:
        '由[[thm-9-1-dcec|定理 9.3]]：对 $\\Delta(G)$ 归纳。$\\Delta=1$ 时边集本身就是匹配；$\\Delta$ 为偶数时由 [[algo-9-1-euler|算法 9.3]] 的欧拉划分把边集劈成两个最大度恰为 $\\Delta/2$ 的子图；$\\Delta$ 为奇数时先摘掉 [[algo-9-1-mdmatching|算法 9.2]] 给出的、饱和所有度最大顶点的匹配 $M$ 染 1 色，剩下部分最大度为 $\\Delta-1$，再劈成两个最大度为 $(\\Delta-1)/2$ 的子图，由归纳假设共得 $1+2\\cdot\\frac{\\Delta-1}{2}=\\Delta$ 种色。子问题规模严格下降（最大度至少减半），递归终止。',
      complexity:
        '设阶为 $n$、边数为 $m$、最大度为 $\\Delta$，并假设 $m\\in\\Omega(n)$：调用 MDMatching（采用[[sec-5-1#algo-5-3|霍普克罗夫特-卡普算法]]）的时间复杂度为 $O(\\sqrt{nm})$，调用 EulerPartition 的时间复杂度为 $O(m)$，递归深度为 $O(\\log\\Delta)$，因此总时间复杂度为 $O(\\sqrt{nm}\\log\\Delta)$。',
      storage: '邻接表（每个顶点存邻点表与关联边表），色数组 $ec$ 按边下标存储，集合 $E_1,E_2$ 用边下标数组实现。',
      python: PY_DCEC,
      source: { tag: 'textbook', page: 136, bookRef: '算法 9.1' },
    },
    {
      kind: 'p',
      text:
        'MDMatching 算法（算法 9.2）负责在 $\\Delta(G)$ 为奇数时找出饱和所有度最大的顶点的匹配 $M$。做法是：先在 $G-X\'$ 中求最大匹配 $M_1$ 饱和 $X\\setminus X\'$ 中所有顶点，再在 $G-Y\'$ 中求最大匹配 $M_2$ 饱和 $Y\\setminus Y\'$ 中所有顶点，最后用 $M_1\\cap M_2$ 与对称差 $M\'=M_1\\mathbin{\\Delta}M_2$ 的各连通分支拼出 $M$。由思考题 5.7，$G[M\']$ 的每个连通分支是一条路或一个偶圈，边序列交替属于 $M_1$ 和 $M_2$；对偶圈或长度为奇数的路间隔取边即可饱和其所有顶点，对长度为偶数的路则以满足 $d=\\Delta(G)$ 的那个端点为起点间隔取边。',
      source: { tag: 'textbook', page: 136, bookRef: 'MDMatching 算法说明' },
    },
    {
      kind: 'algorithm',
      id: 'algo-9-1-mdmatching',
      label: '算法 9.2　MDMatching（饱和所有度最大顶点的匹配）',
      input: '二分图 $G=\\langle X\\cup Y,E\\rangle$',
      output: '一个饱和 $X\\setminus X\'$ 与 $Y\\setminus Y\'$ 中所有顶点（即所有度为 $\\Delta(G)$ 的顶点）的匹配 $M$',
      preconditions: [
        '输入必须是二分图（$G[M\']$ 的连通分支只会是路或偶圈）',
        '第 5、10 行的最大匹配可用任意二分图最大匹配算法实现，教材采用[[sec-5-1#algo-5-3|霍普克罗夫特-卡普算法]]',
      ],
      invariant:
        '$M$ 始终是匹配；处理完 $G[M\']$ 的一个连通分支后，该分支上所有度为 $\\Delta(G)$ 的顶点都被 $M$ 饱和。',
      pseudocode: [
        '算法 9.2: MDMatching 算法伪代码',
        '输入: 二分图 G = ⟨X ∪ Y, E⟩',
        '初值: 集合 X′ 和 Y′ 初值都为 ∅；集合 M₁ 和 M₂ 初值都为 ∅',
        ' 1 foreach v ∈ X do',
        ' 2 |   if d(v) < Δ(G) then',
        ' 3 |   |   X′ ← X′ ∪ {v};',
        ' 4 if X′ ≠ X then',
        ' 5 |   M₁ ← G − X′ 的最大匹配;',
        ' 6 foreach v ∈ Y do',
        ' 7 |   if d(v) < Δ(G) then',
        ' 8 |   |   Y′ ← Y′ ∪ {v};',
        ' 9 if Y′ ≠ Y then',
        '10 |   M₂ ← G − Y′ 的最大匹配;',
        '11 M ← M₁ ∩ M₂;',
        '12 M′ ← M₁ Δ M₂;',
        '13 foreach Gᵢ ∈ G[M′] 的所有连通分支 do',
        '14 |   v₀, e₁, v₁, ⋯, eₗ, vₗ ← Gᵢ 中的极长路或圈（以 d = Δ(G) 的顶点为起点）;',
        '15 |   foreach eᵢ ∈ {e₁, e₂, ⋯, eₗ} do',
        '16 |   |   if i是奇数 then',
        '17 |   |   |   M ← M ∪ {eᵢ};',
        '18 return M;',
      ],
      correctness:
        '$G-X\'$ 是二分图且 $\\Delta(G-X\')=\\Delta(G)$，由[[thm-9-1-konig|定理 9.1]]其边集可划分为 $\\Delta(G)$ 个匹配，每个都饱和 $X\\setminus X\'$ 中所有顶点，故最大匹配也饱和它们（思考题 9.7）。$M_1\\cap M_2$ 中的边同时饱和两侧的度最大顶点；$M\'=M_1\\mathbin{\\Delta}M_2$ 的每个连通分支是路或偶圈且边交替属于 $M_1$、$M_2$，间隔取边仍与 $M_1\\cap M_2$ 不冲突，故最终 $M$ 是匹配且饱和所有度最大的顶点。',
      complexity: '两次最大匹配各 $O(\\sqrt{nm})$（霍普克罗夫特-卡普），对称差的连通分支遍历与间隔取边共 $O(m)$，总时间复杂度 $O(\\sqrt{nm})$。',
      storage: '邻接表；$X\'$、$Y\'$、$M_1$、$M_2$、$M$ 用顶点/边下标集合实现。',
      python: PY_MDMATCHING,
      source: { tag: 'textbook', page: 137, bookRef: '算法 9.2' },
    },
    {
      kind: 'list',
      ordered: false,
      items: [
        '思考题 9.7（印刷页 136）：为什么图 $G-X\'$ 的最大匹配饱和顶点子集 $X\\setminus X\'$ 中所有顶点？答：$G-X\'$ 是二分图且 $\\Delta(G-X\')=\\Delta(G)$，由[[thm-9-1-konig|定理 9.1]]有 $\\chi\'(G-X\')=\\Delta(G-X\')=\\Delta(G)$，故其边集可划分为 $\\Delta(G)$ 个两两不相交的匹配；而 $X\\setminus X\'$ 中每个顶点的度都是 $\\Delta(G)$，所以每个匹配都饱和它们，最大匹配当然也饱和。（附录 B 印刷页 199）',
        '思考题 9.8（印刷页 136–137）：对于长度为偶数的路，为什么其起点和终点中只有一个满足 $d=\\Delta(G)$？答：设该 $u$-$v$ 路的两个端点都在 $X$ 中，且 $e_1\\in M_1\\setminus M_2$ 关联 $u$、$e_2\\in M_2\\setminus M_1$ 关联 $v$，则 $u$ 满足 $d=\\Delta(G)$。反证：若 $v$ 也满足，则 $M_1$ 饱和 $v$，而在 $G[M\']$ 中 $v$ 不关联 $M_1$ 的边，故 $v$ 必关联某条 $e_3\\in M_1\\cap M_2$，于是 $v$ 关联 $e_2,e_3\\in M_2$，与 $M_2$ 是匹配矛盾。（附录 B 印刷页 199–200）',
      ],
      source: { tag: 'textbook', page: 136, bookRef: '思考题 9.7、9.8' },
    },
    {
      kind: 'definition',
      id: 'def-9-1-euler-partition',
      label: '定义：欧拉划分（Euler partition）',
      text:
        '在分治算法中，为了将边集 $E$ 划分为两个子集 $E_1$ 和 $E_2$，使 $\\Delta(G[E_1]),\\Delta(G[E_2])\\le\\dfrac{\\Delta(G)}{2}$，调用 [[algo-9-1-euler|EulerPartition 算法]]（第 12 行）计算图 $G$ 的**欧拉划分**（Euler partition）：将 $E$ 划分为若干子集，每个子集的边导出子图是 $G$ 中的一条非平凡迹或（长度为偶数的）闭迹，满足 $G$ 中每个度为奇数的顶点恰作为一条非平凡迹的起点或终点，所有度为偶数的顶点都不作为非平凡迹的起点或终点。对于每条非平凡迹或闭迹（第 13 行），将其经过的边间隔地增加到初值为空集的 $E_1$ 和 $E_2$ 中（第 14~18 行）。',
      source: { tag: 'textbook', page: 137, bookRef: '欧拉划分说明' },
      counterexample:
        '「间隔地取」是让每个顶点在 $E_1$、$E_2$ 中的度相差至多 1 的关键：若把整条迹都放进 $E_1$，则这条迹的内部顶点可能把全部度都堆到 $E_1$ 一侧，$\\Delta(G[E_1])$ 就可能超过 $\\Delta(G)/2$。',
    },
    {
      kind: 'algorithm',
      id: 'algo-9-1-euler',
      label: '算法 9.3　EulerPartition（欧拉划分）',
      input: '图 $G=\\langle V,E\\rangle$',
      output: '边集 $E$ 的一个欧拉划分 $\\mathcal{P}$（若干条非平凡迹或偶数长闭迹）',
      preconditions: [
        '对任意图都成立（不要求二分图）；它只负责「把边集对半劈开」',
        '第 6 行的极长迹可以用任意方式求（例如沿当前剩余边做一次 DFS 式的延伸）',
      ],
      invariant:
        '每轮 while 循环结束时，$\\mathcal{P}$ 中已有的迹两两不共用边；$G$ 中度为奇数的顶点恰是尚未被某条迹用作起点/终点的那些顶点。',
      pseudocode: [
        '算法 9.3: EulerPartition 算法伪代码',
        '输入: 图 G = ⟨V, E⟩',
        '初值: 集合 𝒫 初值为 ∅',
        '1 while E ≠ ∅ do',
        '2 |   if ∃v ∈ V, d(v)是奇数 then',
        '3 |   |   u ← v;',
        '4 |   else',
        '5 |   |   u ← V 中任意一个非孤立点;',
        '6 |   P ← G 中以 u 为起点的极长迹或极长闭迹;',
        '7 |   𝒫 ← 𝒫 ∪ {P};',
        '8 |   G ← G − P经过的边的集合;',
        '9 return 𝒫;',
      ],
      correctness:
        '设 $G$ 中度为奇数的顶点有 $2i$ 个。前 $i$ 轮 while 循环每轮找出的非平凡迹 $P$ 的起点和终点恰是 $G$ 中度为奇数的两个不同顶点（由迹的极长性），删除 $P$ 的边后这两个顶点度变为偶数、其余顶点的奇偶性不变，故奇度顶点数减少 2；此后每轮循环条件判定前所有顶点度都为偶数，找出的 $P$ 是闭迹（思考题 9.10）。因此 $\\mathcal{P}$ 满足欧拉划分的定义。',
      complexity: '每条边只被删除一次，总时间复杂度 $O(m)$（配合邻接表与「按边删除」的数据结构）。',
      storage: '邻接表；$\\mathcal{P}$ 存每条迹经过的边下标序列；需要一个能快速判断「当前是否还有奇度顶点」的结构。',
      python: PY_EULER,
      source: { tag: 'textbook', page: 138, bookRef: '算法 9.3' },
    },
    {
      kind: 'list',
      ordered: false,
      items: [
        '思考题 9.9（印刷页 137）：根据欧拉划分的性质，为什么 $\\Delta(G[E_1]),\\Delta(G[E_2])\\le\\dfrac{\\Delta(G)}{2}$？答：对度为偶数的顶点 $v$，其关联的边均分在 $E_1$ 和 $E_2$ 中，故在两个边导出子图中都有 $d(v)\\le\\Delta(G)/2$。对度为奇数的顶点 $v$：若 $d(v)=\\Delta(G)$，则在计算欧拉划分前已从 $G$ 中删除 $v$ 关联的一条边，$v$ 关联的边在 $E_1$、$E_2$ 中共有至多 $\\Delta(G)-1$ 条；若 $d(v)<\\Delta(G)$，同样至多 $\\Delta(G)-1$ 条。又因为 $v$ 关联的边在 $E_1$、$E_2$ 中的数量相差至多 1，所以 $d(v)\\le\\left\\lceil\\dfrac{\\Delta(G)-1}{2}\\right\\rceil\\le\\dfrac{\\Delta(G)}{2}$。（附录 B 印刷页 200）',
        '思考题 9.10（印刷页 138）：为什么集合 $\\mathcal{P}$ 中的迹经过的边的集合满足欧拉划分的性质？答：见上面算法 9.3 的正确性说明（附录 B 印刷页 200–201）。',
      ],
      source: { tag: 'textbook', page: 137, bookRef: '思考题 9.9、9.10' },
    },
    {
      kind: 'theorem',
      id: 'thm-9-1-dcec',
      label: '定理 9.3',
      problem: '分治算法（算法 9.1）真的能算出二分图的正常 $\\Delta$ 边染色吗？',
      statement: '算法构造的函数 $ec$ 是图 $G$ 的正常 $\\Delta$ 边染色。',
      source: { tag: 'textbook', page: 139, bookRef: '定理 9.3' },
      proofSource: { tag: 'textbook', page: 201, bookRef: '思考题 9.11（附录 B）' },
      idea:
        '对最大度 $\\Delta(G)$ 归纳。$\\Delta=1$ 时边集本身就是匹配；$\\Delta$ 为偶数时欧拉划分把边集劈成两个最大度恰为 $\\Delta/2$ 的子图；$\\Delta$ 为奇数时先摘掉一个饱和所有度最大顶点的匹配 $M$ 染 1 色，剩下部分最大度为 $\\Delta-1$，再劈成两个最大度为 $(\\Delta-1)/2$ 的子图。两种情形下色数都恰好凑成 $\\Delta$。',
      proof: [
        {
          text: '采用数学归纳法，对 $\\Delta(G)$ 进行归纳。',
          basis: '归纳法',
        },
        {
          text: '当 $\\Delta(G)=1$ 时，边集 $E$ 是一个匹配，$E$ 中所有边染 1 号色，函数 $ec$ 是图 $G$ 的正常 $\\Delta(G)$ 边染色，成立。',
          basis: '算法 9.1 第 1~4 行 + 正常边染色的定义',
        },
        {
          text: '假设 $\\Delta(G)\\le i$ 时成立，则 $\\Delta(G)=i+1$ 时：若 $\\Delta(G)$ 是偶数，则 $E=E_1\\cup E_2$，$\\Delta(G[E_1])=\\Delta(G[E_2])=\\dfrac{\\Delta(G)}{2}$，由归纳假设，对 $G[E_1]$ 和 $G[E_2]$ 的递归调用分别构造它们的正常 $\\dfrac{\\Delta(G)}{2}$ 边染色，于是 $ec$ 是 $G$ 的正常 $2\\cdot\\dfrac{\\Delta(G)}{2}=\\Delta(G)$ 边染色，成立。',
          basis: '算法 9.1 第 12~20 行 + 思考题 9.9 + 归纳假设',
        },
        {
          text: '若 $\\Delta(G)$ 是奇数，则 $E=M\\cup E_1\\cup E_2$，匹配 $M$ 中所有边染 1 种色，$\\Delta(G[E_1])=\\Delta(G[E_2])=\\dfrac{\\Delta(G)-1}{2}$，由归纳假设递归调用分别构造 $G[E_1]$ 和 $G[E_2]$ 的正常 $\\dfrac{\\Delta(G)-1}{2}$ 边染色，于是 $ec$ 是 $G$ 的正常 $1+2\\cdot\\dfrac{\\Delta(G)-1}{2}=\\Delta(G)$ 边染色，成立。',
          basis: '算法 9.1 第 6~11 行 + 算法 9.2 + 思考题 9.9 + 归纳假设',
        },
      ],
      necessity:
        '「二分图」这个前提不能省：算法 9.1 的第 12 行只保证把最大度对半劈开，但**递归到 $\\Delta=1$ 之前**能否一直保证「每个子图都能用 $\\Delta$ 种色染完」依赖二分图无奇圈（[[thm-9-1-konig|定理 9.1]]）。在含奇圈的图上，同一色类可能被迫放不下，算法给出的色数就不再等于 $\\Delta$。',
      logicalForm: '充分',
    },
    {
      kind: 'p',
      text:
        '复杂度（印刷页 139）：对于阶为 $n$、边数为 $m$、最大度为 $\\Delta$ 的二分图，假设 $m\\in\\Omega(n)$，则该算法调用 MDMatching 算法（采用霍普克罗夫特-卡普算法计算二分图最大匹配）的时间复杂度为 $O(\\sqrt{nm})$，调用 EulerPartitioning 算法的时间复杂度为 $O(m)$，递归的深度为 $O(\\log\\Delta)$。因此，该算法的时间复杂度为 $O(\\sqrt{nm}\\log\\Delta)$。课外阅读：若采用更好的方法实现 MDMatching，则计算二分图正常 $\\Delta$ 边染色的分治算法的时间复杂度可降为 $O(m\\log m)$ 或 $O(m\\log\\Delta)$。（原书此处的算法名印作 EulerPartitioning，与算法 9.3 标题的 EulerPartition 写法不同。）',
      source: { tag: 'textbook', page: 139, bookRef: '复杂度分析与课外阅读' },
    },
    {
      kind: 'example',
      id: 'ex-9-1-dcec',
      label: '例：分治算法在图 9.1(b) 上的完整运行过程（图 9.4）',
      text:
        '例（印刷页 138）：对于图 9.1(b) 所示的二分图，用分治算法（算法 9.1）计算其正常 5 边染色，运行过程如图 9.4 所示。\n\n**解**　\n**第一步**　$\\Delta=5$ 是奇数，先调用 MDMatching 找出饱和度最大顶点 $\\{v_4\\}$ 的匹配，得到 $M=\\{v_4v_3\\}$，染 1 号色并从图中删除（图 9.4(a)），剩余 13 条边。\n**第二步**　对剩余边集做欧拉划分并间隔取边（图 9.4(b)），得到 $E_1$（图 9.4(c)，7 条边：$v_1v_3$、$v_2v_5$、$v_4v_7$、$v_4v_{11}$、$v_6v_5$、$v_8v_9$、$v_{10}v_9$）与 $E_2$（图 9.4(d)，6 条边：$v_2v_3$、$v_4v_5$、$v_4v_9$、$v_6v_7$、$v_8v_7$、$v_{10}v_{11}$）。两个边导出子图的最大度都是 2。\n**第三步**　递归处理 $G[E_1]$：$\\Delta=2$ 为偶数，直接做欧拉划分（图 9.4(e)），得到图 9.4(f)（4 条边 $v_1v_3$、$v_2v_5$、$v_4v_7$、$v_8v_9$，$\\Delta=1$，染 2 号色）与图 9.4(g)（3 条边 $v_4v_{11}$、$v_6v_5$、$v_{10}v_9$，$\\Delta=1$，染 3 号色）。\n**第四步**　递归处理 $G[E_2]$：$\\Delta=2$ 为偶数，欧拉划分（图 9.4(h)）得到图 9.4(i)（4 条边 $v_2v_3$、$v_4v_5$、$v_6v_7$、$v_{10}v_{11}$，$\\Delta=1$，染 4 号色）与图 9.4(j)（2 条边 $v_4v_9$、$v_8v_7$，$\\Delta=1$，染 5 号色）。\n\n**结论**　最终得到 5 个色类：1 号色 $\\{v_4v_3\\}$；2 号色 $\\{v_1v_3,v_2v_5,v_4v_7,v_8v_9\\}$；3 号色 $\\{v_4v_{11},v_6v_5,v_{10}v_9\\}$；4 号色 $\\{v_2v_3,v_4v_5,v_6v_7,v_{10}v_{11}\\}$；5 号色 $\\{v_4v_9,v_8v_7\\}$。这恰好就是图 9.3(c) 的正常 5 边染色，也恰好就是章前问题给出的 5 天安排。注意该算法输出的边染色是**不确定的**，具体输出取决于匹配和边集划分的选择。',
      source: { tag: 'textbook', page: 138, bookRef: '图 9.4' },
      graph: G91B,
      marks: { vertices: { v4: ['highlight'] } },
    },
    {
      kind: 'table',
      caption: '图 9.4 运行过程得到的 5 个色类（每个色类都是一个匹配）',
      headers: ['色号', '边集', '来自的子图'],
      rows: [
        ['1 号色', '$v_4v_3$', '(a) 饱和 $\\{v_4\\}$ 的匹配 $M$'],
        ['2 号色', '$v_1v_3$、$v_2v_5$、$v_4v_7$、$v_8v_9$', '(f) $G[E_1]$ 的一个匹配'],
        ['3 号色', '$v_4v_{11}$、$v_6v_5$、$v_{10}v_9$', '(g) $G[E_1]$ 的另一个匹配'],
        ['4 号色', '$v_2v_3$、$v_4v_5$、$v_6v_7$、$v_{10}v_{11}$', '(i) $G[E_2]$ 的一个匹配'],
        ['5 号色', '$v_4v_9$、$v_8v_7$', '(j) $G[E_2]$ 的另一个匹配'],
      ],
      source: { tag: 'textbook', page: 138, bookRef: '图 9.4' },
    },
    {
      kind: 'lab',
      lab: {
        id: 'lab-9-1-greedy',
        kind: 'algo-player',
        title: '对照实验：贪心边染色的用色数取决于边的顺序',
        question:
          '「逐边取最小可用色」的贪心边染色不是本节算法，它的结果强烈依赖边的处理顺序。切换下面 4 个变体，观察用色数与 $\\Delta$ 的差距：同一个图 9.1(b) 换个边顺序就可能从 5 色变成 6 色，而在 $K_5$ 上它甚至会用到 7 色、超出维宰界 $\\Delta+1=5$。',
        graph: G91B,
        allowed: ALLOWED_SIMPLE,
        params: {
          algorithm: 'greedy-edge-coloring',
          variants: [
            { label: '图 9.1(b)·图中顺序（5 色 = Δ）', graph: G91B },
            { label: '图 9.1(b)·先染不关联 v4 的边（6 色 > Δ）', graph: G91B_BAD_ORDER },
            { label: '图 9.8 的 G（4 色 = Δ）', graph: G98 },
            { label: 'K5（7 色 > Δ+1）', graph: G_K5 },
          ],
        },
        source: { tag: 'supplement', page: 134 },
      },
    },
    {
      kind: 'heading',
      level: 4,
      text: '2. 米什拉-格赖斯算法',
      anchor: 'misra-gries',
    },
    {
      kind: 'p',
      text:
        '第一类图的判定问题的复杂度属于 NP 完全，因此，图的正常 $\\chi\'$ 边染色的计算是一个 NP 难的优化问题，不存在多项式时间算法（除非 P=NP）。可通过米什拉-格赖斯算法（Misra-Gries algorithm）逐步构造一个边染色，每步染一条边，并对已染过的边的色进行必要的调整，保持所有相邻的已染过的边的色都不同，且色的数量不超过 $\\Delta+1$。',
      source: { tag: 'textbook', page: 140, bookRef: '2. 米什拉-格赖斯算法' },
    },
    {
      kind: 'callout',
      tone: 'intuition',
      title: '人物简介',
      items: [
        '米什拉-格赖斯算法的两位作者：米什拉（Jayadev Misra），1947 年出生于印度；格赖斯（David Gries），1939 年出生于美国。',
      ],
    },
    {
      kind: 'p',
      text:
        '对边 $(u,v_0)$ 染色的难点在于：在 1 到 $\\Delta(G)+1$ 号色间有可能不存在顶点 $u$ 和 $v_0$ 关联的边都没有染过的色。若如此，则对于 $v_0$ 关联的边没有染过的色 $1\\le c_0\\le\\Delta(G)+1$，$u$ 关联一条色为 $c_0$ 的边 $(u,v_1)$，可先对 $(u,v_0)$ 染色 $c_0$，再对 $(u,v_1)$ 重新染另一种色。然而，对 $(u,v_1)$ 染色可能再次面临上述难点，若如此，则对于顶点 $v_1$ 关联的边没有染过的色 $1\\le c_1\\le\\Delta(G)+1$，$u$ 关联一条色为 $c_1$ 的边 $(u,v_2)$，可先对 $(u,v_1)$ 染色 $c_1$，再对 $(u,v_2)$ 重新染另一种色。若对 $(u,v_2)$ 染色再次面临上述难点，则重复该过程。',
      source: { tag: 'textbook', page: 141, bookRef: '9.1.2 正文' },
    },
    {
      kind: 'list',
      ordered: false,
      items: [
        '思考题 9.12（印刷页 141）：为什么色 $c_0$ 一定存在？答：因为 $v_0$ 关联的边至多 $d(v_0)\\le\\Delta(G)$ 条，而可用的色有 $1\\sim\\Delta(G)+1$ 共 $\\Delta(G)+1$ 种，由鸽巢原理，至少有一种色没有被 $v_0$ 关联的边染过。（教材正文与附录 B 均未给出解答，此处为补充讲解。）',
      ],
      source: { tag: 'supplement', page: 141, bookRef: '思考题 9.12' },
    },
    {
      kind: 'definition',
      id: 'def-9-1-fan',
      label: '定义：u 扇（fan）与扇的旋转（rotate）',
      text:
        '对于顶点 $u$ 的**不同邻点**的序列 $v_0,v_1,\\cdots,v_l$，若边 $(u,v_0)$ 未染色，且对于所有 $1\\le i\\le l$，顶点 $v_{i-1}$ 关联的边没有染过边 $(u,v_i)$ 的色，则该顶点序列称作 **$u$ 扇**（fan），如[[fig-9-5|图 9.5]](a) 所示。对于 $u$ 扇 $v_0,v_1,\\cdots,v_l$ 和所有 $1\\le i\\le l$，可同时对每条边 $(u,v_{i-1})$ 染 $(u,v_i)$ 的色，并取消对边 $(u,v_i)$ 的染色，该操作称作扇的**旋转**（rotate）。',
      source: {
        tag: 'textbook',
        page: 141,
        bookRef: '9.1.2 定义',
        errata: '按勘误修正：原书第 141 页第 8 行「邻点序列」改为「不同邻点的序列」。',
      },
      counterexample:
        '「不同邻点」不能省：若序列里出现重复顶点，旋转时会出现「把一条边的色搬给它自己」的循环，定义就失去意义。同理，$u$ 扇的**前缀**仍是 $u$ 扇，但它的任意子序列不一定是——这正是勘误把「子序列」改成「前缀」的原因。',
    },
    {
      kind: 'figure',
      id: 'fig-9-5',
      caption: '图 9.5　可直接旋转并染色的极大 u 扇：(a) 旋转前；(b) 旋转并染色后',
      source: { tag: 'textbook', page: 141, bookRef: '图 9.5' },
      graph: G_FAN,
      marks: {
        vertices: { u: ['highlight'], v0: ['selected'], v1: ['selected'], v2: ['selected'], '⋯': ['selected'], vl: ['selected'] },
      },
      note:
        '(a) 旋转前：$uv_0$ 未染色（虚线），$uv_1$ 染 $c_0$，$uv_2$ 染 $c_1$，……，$uv_l$ 染 $c_{l-1}$，$v_l$ 是被旋转的 $u$ 扇的最后一个顶点 $v_w$。(b) 旋转并染色后：$uv_0$ 染 $c_0$，$uv_1$ 染 $c_1$，$uv_2$ 染 $c_2$，……，$uv_l$ 染 $c_l$（第 20 行新染的色）。旋转只是把色 $c_{i-1}$ 从 $uv_i$ 搬到 $uv_{i-1}$，让 $uv_l$ 空出来。',
    },
    {
      kind: 'p',
      text:
        '由于顶点集 $V$ 是有限集合，上述过程不可能无限重复，因此，对于极大 $u$ 扇 $v_0,v_1,\\cdots,v_l$（第 2 行），即不是任何 $u$ 扇的真前缀的 $u$ 扇，只有两种可能。',
      source: {
        tag: 'textbook',
        page: 141,
        bookRef: '9.1.2 正文',
        errata: '按勘误修正：原书第 141 页倒数第 10 行「子序列」改为「前缀」。',
      },
    },
    {
      kind: 'list',
      ordered: true,
      items: [
        '第一种可能：对于顶点 $v_l$ 关联的边没有染过的色 $1\\le c_l\\le\\Delta(G)+1$（第 3 行），顶点 $u$ 关联的边也没有染过色 $c_l$。因此，可直接旋转该极大 $u$ 扇（第 17~19 行），并对边 $(u,v_l)$ 染色 $c_l$（第 20 行），如图 9.5 所示。在算法的伪代码中，顶点 $v_w$ 表示被旋转的 $u$ 扇的最后一个顶点。',
        '第二种可能：顶点 $u$ 关联的边 $(u,v_k)$ 染过色 $c_l$（第 5 行）。',
      ],
      source: { tag: 'textbook', page: 141, bookRef: '9.1.2 正文' },
    },
    {
      kind: 'p',
      text:
        '因此，顶点 $v_l$ 和 $v_{k-1}$ 关联的边都没有染过色 $c_l=c_{k-1}$，为简化分析，可旋转该极大 $u$ 扇的前缀 $v_0,v_1,\\cdots,v_{k-1}$，再对边 $(u,v_{k-1})$ 染色 $c_l$。然而，这将导致 $(u,v_{k-1})$ 和 $(u,v_k)$ 的色都为 $c_l$。为避免该情况，对于 $u$ 关联的边没有染过的色 $1\\le c_u\\le\\Delta(G)+1$（第 4 行），可在旋转前对 $(u,v_k)$ 重新染色 $c_u$。对 $(u,v_k)$ 重新染色的难点在于：顶点 $v_k$ 关联的另一条边可能染过色 $c_u$。若如此，则对另一条边也重新染色 $c_l$。若对另一条边重新染色再次面临上述难点，则重复该过程。',
      source: {
        tag: 'textbook',
        page: 142,
        bookRef: '9.1.2 正文',
        errata:
          '按勘误修正：原书第 141 页倒数第 3 行「不可直接旋转该极大 u 扇，但可旋转该极大 u 扇的子序列」改为「顶点 vl 和 vk−1 关联的边都没有染过色 cl = ck−1，为简化分析，可旋转该极大 u 扇的前缀」。',
      },
    },
    {
      kind: 'list',
      ordered: false,
      items: [
        '思考题 9.13（◆，印刷页 141）：若旋转前「所有相邻的已染过的边的色都不同」成立，则旋转后其是否仍成立？答：仍成立。由 $u$ 扇的定义，对所有 $1\\le i\\le l$，顶点 $v_{i-1}$ 关联的边在旋转前没有染过边 $(u,v_i)$ 的色，旋转后其关联的边染过的色仍都不同；对顶点 $v_l$，旋转后其关联的边仅边 $(u,v_l)$ 的染色被取消，染过的色仍都不同；对顶点 $u$，旋转后其关联的边染过的色的序列不变；旋转不影响其他顶点。（附录 B 印刷页 201）',
        '思考题 9.14（◆，印刷页 141）：为什么顶点 $v_k$ 一定在该极大 $u$ 扇中？答：反证法。若 $v_k$ 不在该极大 $u$ 扇中，而 $v_l$ 关联的边没有染过边 $(u,v_k)$ 的色 $c_l$，则 $v_0,v_1,\\cdots,v_l,v_k$ 也是 $u$ 扇，与 $v_0,v_1,\\cdots,v_l$ 的极大性矛盾。（附录 B 印刷页 201）',
      ],
      source: { tag: 'textbook', page: 141, bookRef: '思考题 9.13、9.14' },
    },
    {
      kind: 'p',
      text:
        '具体而言，对于以顶点 $u$ 为起点、交替经过色为 $c_l$ 和 $c_u$ 的边的极长路 $P$，翻转（invert）其经过的边的色（第 6~11 行），即 $P$ 经过的色为 $c_l$ 和 $c_u$ 的边的色互换，如图 9.6(a) 和图 9.6(b) 所示。',
      source: { tag: 'textbook', page: 142, bookRef: '9.1.2 正文' },
    },
    {
      kind: 'list',
      ordered: true,
      items: [
        '若路 $P$ 不经过顶点 $v_{k-1}$（第 14 行），如图 9.6(a) 所示，则翻转后，$v_{k-1}$ 关联的边仍没有染过色 $c_{k-1}=c_l$，如图 9.6(b) 所示。因此，可旋转 $u$ 扇 $v_0,v_1,\\cdots,v_{k-1}$（第 15、18~19 行），并对边 $(u,v_{k-1})$ 染色 $c_l$（第 20 行），如图 9.6(c) 所示。',
        '若路 $P$ 经过顶点 $v_{k-1}$（第 12 行），而 $v_{k-1}$ 关联的边没有染过色 $c_l$，则 $v_{k-1}$ 是 $P$ 的终点且关联一条色为 $c_u$ 的边，如图 9.7(a) 所示。翻转后，如图 9.7(b) 所示，虽然旋转 $u$ 扇 $v_0,v_1,\\cdots,v_{k-1}$ 已没有意义，但顶点 $v_l$ 关联的边仍没有染过色 $c_l$，因此，可旋转 $u$ 扇 $v_0,v_1,\\cdots,v_l$（第 13、18~19 行），并对边 $(u,v_l)$ 染色 $c_l$（第 20 行），如图 9.7(c) 所示。',
      ],
      source: { tag: 'textbook', page: 142, bookRef: '9.1.2 正文' },
    },
    {
      kind: 'list',
      ordered: false,
      items: [
        '思考题 9.15（◆，印刷页 142）：若翻转前「所有相邻的已染过的边的色都不同」成立，则翻转后其是否仍成立？答：仍成立。对路 $P$ 的起点和终点，其关联的色为 $c_l$ 或 $c_u$ 的边只有一条；对 $P$ 的内顶点，其关联的色为 $c_l$ 和 $c_u$ 的边各一条；翻转不影响其他顶点。（附录 B 印刷页 202）',
        '思考题 9.16（◆，印刷页 142）：翻转后，为什么顶点序列 $v_0,v_1,\\cdots,v_{k-1}$ 仍满足 $u$ 扇的定义？答：对所有 $0\\le i\\le k-1$，由于 $u$ 关联的边没有染过色 $c_u$，所以 $(u,v_i)$ 的色不是 $c_u$；又因为 $u$ 已关联色为 $c_l$ 的边 $(u,v_k)$，所以 $(u,v_i)$ 的色也不是 $c_l$。因此翻转不改变 $(u,v_i)$ 的色。再对 $1\\le i\\le k-1$，翻转前 $v_{i-1}$ 关联的边没有染过 $(u,v_i)$ 的色，而 $(u,v_i)$ 的色翻转后不变且不为 $c_u$ 或 $c_l$，故翻转后仍满足。（附录 B 印刷页 202）',
        '思考题 9.17（印刷页 142）：翻转后，为什么旋转 $u$ 扇 $v_0,v_1,\\cdots,v_{k-1}$ 已没有意义？答：因为 $P$ 经过 $v_{k-1}$ 且 $v_{k-1}$ 是 $P$ 的终点、关联一条色为 $c_u$ 的边，翻转后 $v_{k-1}$ 关联的边已经染过色 $c_l$，不能再把 $c_l$ 染给 $(u,v_{k-1})$。所以只能改去旋转整个极大 $u$ 扇并把 $c_l$ 染给 $(u,v_l)$。（教材未给出解答，此处为补充讲解。）',
        '思考题 9.18（◆，印刷页 142）：翻转后，为什么顶点 $v_l$ 关联的边仍没有染过色 $c_l$？答：只需证路 $P$ 不经过顶点 $v_l$。反证：若 $P$ 经过 $v_l$，而 $v_l$ 关联的边没有染过色 $c_l$，则 $v_l$ 是 $P$ 的终点且关联一条色为 $c_u$ 的边，与 $v_{k-1}$ 是终点矛盾。（附录 B 印刷页 202）',
        '思考题 9.19（◆，印刷页 142）：翻转后，为什么顶点序列 $v_0,v_1,\\cdots,v_l$ 仍满足 $u$ 扇的定义？答：对所有 $0\\le i\\le l$ 且 $i\\ne k$，$(u,v_i)$ 的色既不是 $c_u$ 也不是 $c_l$，翻转不改变它；对 $1\\le i\\le l$ 且 $i\\ne k$，翻转前 $v_{i-1}$ 关联的边没有染过 $(u,v_i)$ 的色，翻转后仍成立；对顶点 $v_{k-1}$，翻转前它关联一条色为 $c_u$ 的边、且关联的边没有染过色 $c_l$，因此翻转后 $v_{k-1}$ 关联的边没有染过 $(u,v_k)$ 的色 $c_u$。（附录 B 印刷页 202）',
      ],
      source: { tag: 'textbook', page: 142, bookRef: '思考题 9.15–9.19' },
    },
    {
      kind: 'algorithm',
      id: 'algo-9-1-mg',
      label: '算法 9.4　米什拉-格赖斯算法（Misra-Gries）',
      input: '图 $G=\\langle V,E\\rangle$',
      output: '一个正常 $k$ 边染色 $ec$，且 $k\\le\\Delta(G)+1$',
      preconditions: [
        '对任意图都适用（不要求二分图），这是它与分治算法 [[algo-9-1-dcec|算法 9.1]] 的分工',
        '可用色号范围是 $1\\sim\\Delta(G)+1$；第 3、4 行的「没有染过的色」一定存在（思考题 9.12）',
      ],
      invariant:
        '每轮 while 循环结束时，所有相邻的已染过的边的色都不同，且用到的色号都不超过 $\\Delta(G)+1$。',
      pseudocode: [
        '算法 9.4: 米什拉-格赖斯算法伪代码',
        '输入: 图 G = ⟨V, E⟩',
        '初值: E 中所有边的 ec 初值为 0',
        ' 1 while ∃(u,v₀) ∈ E, ec((u,v₀)) = 0 do',
        ' 2 |   v₀,v₁,⋯,v_l ← 极大 u 扇;',
        ' 3 |   c_l ← v_l 关联的边没有染过的色（在 1 到 Δ(G) + 1 号色间）;',
        ' 4 |   c_u ← u 关联的边没有染过的色（在 1 到 Δ(G) + 1 号色间）;',
        ' 5 |   if ∃v_k ∈ v₀,v₁,⋯,v_{l−1}, ec((u,v_k)) = c_l then',
        ' 6 |   |   P ← 以 u 为起点、交替经过色为 c_l 和 c_u 的边的极长路;',
        ' 7 |   |   foreach e ∈ P经过的所有边 do',
        ' 8 |   |   |   if ec(e) = c_l then',
        ' 9 |   |   |   |   ec(e) ← c_u;',
        '10 |   |   |   else',
        '11 |   |   |   |   ec(e) ← c_l;',
        '12 |   |   if P 经过顶点 v_{k−1} then',
        '13 |   |   |   v_w ← v_l;',
        '14 |   |   else',
        '15 |   |   |   v_w ← v_{k−1};',
        '16 |   else',
        '17 |   |   v_w ← v_l;',
        '18 |   foreach v_i ∈ v₁,v₂,⋯,v_w do',
        '19 |   |   ec((u,v_{i−1})) ← ec((u,v_i));',
        '20 |   ec((u,v_w)) ← c_l;',
      ],
      correctness:
        '由[[thm-9-1-mg|定理 9.4]]：对 while 循环的轮数归纳。第 6~11 行的翻转保持正常性（思考题 9.15）；第 18~19 行的旋转保持正常性（思考题 9.13）；第 12~17 行选出的 $v_w$ 保证「旋转后 $(u,v_w)$ 可以染 $c_l$」——$P$ 不经过 $v_{k-1}$ 时翻转使 $v_{k-1}$ 腾出 $c_l$（思考题 9.16），$P$ 经过 $v_{k-1}$ 时翻转使 $v_l$ 仍没有染过 $c_l$（思考题 9.18、9.19）。每轮至少新染一条边，故算法终止。',
      complexity:
        '对于阶为 $n$、边数为 $m$ 的图，while 循环的轮数为 $O(m)$；若采用合适的数据结构存储每个顶点关联的边染过和没有染过的色，则每轮 while 循环的时间复杂度为 $O(n)$。因此，该算法的时间复杂度为 $O(mn)$。',
      storage:
        '邻接表 + 每个顶点一个「已用色 / 未用色」标记数组（长度 $\\Delta(G)+1$），色数组 $ec$ 按边下标存储；$u$ 扇用顶点数组保存。',
      python: PY_MG,
      source: { tag: 'textbook', page: 140, bookRef: '算法 9.4' },
    },
    {
      kind: 'theorem',
      id: 'thm-9-1-mg',
      label: '定理 9.4',
      problem: '米什拉-格赖斯算法给出的染色一定是正常的吗？最多用几种色？',
      statement: '米什拉-格赖斯算法构造的 $k$ 边染色 $ec$ 是图 $G$ 的正常 $k$ 边染色且 $k\\le\\Delta+1$。',
      source: { tag: 'textbook', page: 144, bookRef: '定理 9.4' },
      proofSource: { tag: 'textbook', page: 203, bookRef: '思考题 9.20（附录 B）' },
      idea:
        '对 while 循环的轮数归纳，循环不变式是「所有相邻的已染过的边的色都不同，且色的数量不超过 $\\Delta+1$」。翻转（思考题 9.15）与旋转（思考题 9.13）都保持正常性；第 12~17 行保证旋转后 $(u,v_w)$ 的 $c_l$ 不会被别的边占用。',
      proof: [
        {
          text: '只需证明每轮 while 循环条件判定前，所有相邻的已染过的边的色都不同，且色的数量不超过 $\\Delta+1$。',
          basis: '循环不变式',
        },
        {
          text: '第 1 轮 while 循环条件判定前成立（此时没有任何边被染色）。',
          basis: '初值：$E$ 中所有边的 $ec$ 初值为 0',
        },
        {
          text: '若本轮 while 循环条件判定前成立，则由思考题 9.13 和思考题 9.15，本轮 while 循环旋转和翻转后，所有相邻的已染过的边的色仍都不同。',
          basis: '思考题 9.13（旋转保持正常）+ 思考题 9.15（翻转保持正常）',
        },
        {
          text: '由思考题 9.16、思考题 9.18、思考题 9.19 及相关描述，旋转 $u$ 扇 $v_0,v_1,\\cdots,v_w$ 并对边 $(u,v_w)$ 染色 $c_l$ 后，仍成立。因此，下轮 while 循环条件判定前仍成立。',
          basis: '思考题 9.16、9.18、9.19',
        },
        {
          text: '色数上界：第 3、4 行取的色都在 $1\\sim\\Delta(G)+1$ 之间（思考题 9.12 保证存在），翻转与旋转只交换已有的两种色、不会引入新色号，故整个过程用色数不超过 $\\Delta(G)+1$。',
          basis: '算法 9.4 第 3、4 行 + 思考题 9.12',
        },
      ],
      necessity:
        '定理只保证 $k\\le\\Delta+1$，**不保证最优**：在 $K_4$（$\\chi\'=3$）上算法完全可能输出 4 色。也就是说，米什拉-格赖斯算法是「Vizing 界的构造性证明」，而不是边色数的精确算法——精确计算是 NP 难的。',
      logicalForm: '充分',
    },
    {
      kind: 'p',
      text:
        '复杂度（印刷页 144）：对于阶为 $n$、边数为 $m$ 的图，米什拉-格赖斯算法 while 循环的轮数为 $O(m)$；若采用合适的数据结构存储每个顶点关联的边染过和没有染过的色，则每轮 while 循环的时间复杂度为 $O(n)$。因此，该算法的时间复杂度为 $O(mn)$。',
      source: { tag: 'textbook', page: 144, bookRef: '复杂度分析' },
    },
    {
      kind: 'example',
      id: 'ex-9-1-mg',
      label: '例：米什拉-格赖斯算法在图 9.8 上的 6 轮运行过程',
      text:
        '例（印刷页 142）：对于图 9.8(a) 的图 $G$（6 个顶点、6 条边，$\\Delta=4$，含三角形 $A$-$B$-$E$、因而不是二分图），米什拉-格赖斯算法的运行过程如图 9.8 所示。该算法输出的边染色是不确定的，具体输出取决于顶点 $u$、极大 $u$ 扇、色 $c_l$、色 $c_u$ 的选择。\n\n**解**　按原书子图逐轮走一遍（下表给出每一轮的关键取值）。\n**第 1 轮**　取未染色边 $CF$，$u=F$、$v_0=C$。$u$ 关联的两条边都未染色，所以极大 $u$ 扇只有 $v_0$ 一个顶点；$c_l\\leftarrow 1$ 号色、$c_u\\leftarrow 1$ 号色，不存在 $v_k$（第 5 行的条件不成立），走第 16~17 行得 $v_w=v_l=v_0$。旋转时第 18 行的 foreach 为空，直接对 $CF$ 染 $c_l=1$（图 9.8(c)）。\n**第 2 轮**　取 $AB$，$u=A$、$v_0=B$，$c_l\\leftarrow 3$、$c_u\\leftarrow 1$，无 $v_k$，对 $AB$ 染 3（图 9.8(e)）。\n**第 3 轮**　取 $DE$，$u=E$、$v_0=D$，$c_l\\leftarrow 1$、$c_u\\leftarrow 1$，无 $v_k$，对 $DE$ 染 1（图 9.8(g)）。\n**第 4 轮**　取 $AE$，$u=E$。极大 $u$ 扇为 $v_0=A$、$v_1=D$（$E$ 关联的已染色边只有 $DE$，而 $A$ 关联的边没有染过 $DE$ 的色 1）。$c_l\\leftarrow 2$、$c_u\\leftarrow 2$，无 $v_k$。旋转 $u$ 扇 $v_0,v_1$：把 $DE$ 的色 1 搬到 $AE$，$DE$ 变为未染色；再对 $ED$ 染 $c_l=2$（图 9.8(i)）。此时 $AB=3$、$AE=1$、$CF=1$、$DE=2$。\n**第 5 轮**　取 $BE$，$u=E$。极大 $u$ 扇为 $v_0=B$、$v_1=A$、$v_2=D$；$c_l\\leftarrow 1$、$c_u\\leftarrow 3$，且 $v_k=v_1=A$（$AE$ 的色恰为 $c_l=1$）、$v_{k-1}=v_0=B$。极长路 $P=E-A-B$，经过的色依次为 $c_l=1$、$c_u=3$（图 9.8(j)）。$P$ 经过 $v_{k-1}=B$，故第 12 行成立，$v_w=v_l=v_2=D$。翻转 $P$ 后 $AB$ 由 3 变 1、$AE$ 由 1 变 3（图 9.8(k)）。旋转 $u$ 扇 $v_0,v_1,v_2$：$BE$ 取得 $AE$ 的色 3，$AE$ 取得 $DE$ 的色 2；再对 $ED$ 染 $c_l=1$。得到 $AB=1$、$AE=2$、$BE=3$、$DE=1$、$CF=1$（图 9.8(l)）。\n**第 6 轮**　只剩 $EF$ 未染色，$u=E$。极大 $u$ 扇为 $v_0=F$、$v_1=A$、$v_2=B$；$c_l\\leftarrow 2$、$c_u\\leftarrow 4$，$v_k=v_1=A$（$AE$ 的色为 $c_l=2$）、$v_{k-1}=v_0=F$。极长路 $P$ 只有一条边 $E-A$（图 9.8(m)）。$P$ 不经过 $v_{k-1}=F$，故走第 14~15 行，$v_w=v_{k-1}=v_0=F$。翻转后 $AE$ 由 2 变 4（图 9.8(n)）。旋转时第 18 行的 foreach 为空（$w=0$），直接对 $EF$ 染 $c_l=2$。\n\n**结论**　最终染色为 $AB=1$、$AE=4$、$BE=3$、$DE=1$、$EF=2$、$CF=1$（图 9.8(o)），是正常的 4 边染色。这里用色数 4 恰好等于 $\\Delta(G)=4$，所以是最优的；但这只是运气——第 6 轮用到的 $c_u=4$ 已经是 $\\Delta+1$ 号色，若 $v_k$ 的选择不同，算法完全可能用到 $\\Delta+1$ 种色。',
      source: { tag: 'textbook', page: 143, bookRef: '图 9.8' },
      graph: G98,
      marks: { vertices: { E: ['highlight'] }, edges: { 'A-B': ['path'], 'A-E': ['path'], 'B-E': ['path'] } },
    },
    {
      kind: 'table',
      caption: '图 9.8 米什拉-格赖斯算法 6 轮 while 循环的关键取值（按原书子图 (b)–(o)）',
      headers: ['轮次', '$u$', '极大 $u$ 扇', '$c_l$', '$c_u$', '$v_k$ / $v_{k-1}$', '本轮结果'],
      rows: [
        ['1（b→c）', '$F$', '$v_0=C$', '1', '1', '无', '$CF\\leftarrow 1$'],
        ['2（d→e）', '$A$', '$v_0=B$', '3', '1', '无', '$AB\\leftarrow 3$'],
        ['3（f→g）', '$E$', '$v_0=D$', '1', '1', '无', '$DE\\leftarrow 1$'],
        ['4（h→i）', '$E$', '$v_0=A,v_1=D$', '2', '2', '无', '旋转后 $AE\\leftarrow 1$、$DE\\leftarrow 2$'],
        ['5（j→l）', '$E$', '$v_0=B,v_1=A,v_2=D$', '1', '3', '$v_1$ / $v_0$', '翻转 $P=E$-$A$-$B$，$v_w=v_2=D$；旋转后 $BE\\leftarrow 3$、$AE\\leftarrow 2$、$DE\\leftarrow 1$'],
        ['6（m→o）', '$E$', '$v_0=F,v_1=A,v_2=B$', '2', '4', '$v_1$ / $v_0$', '翻转 $P=E$-$A$（$AE\\leftarrow 4$），$v_w=v_0=F$；$EF\\leftarrow 2$'],
      ],
      source: { tag: 'textbook', page: 143, bookRef: '图 9.8' },
    },
    {
      kind: 'lab',
      lab: {
        id: 'lab-9-1-matching',
        kind: 'select-set',
        title: '动手实验：一个色类就是一个边独立集（匹配）',
        question:
          '正常边染色的每个色类都是边独立集，也就是[[def-matching|匹配]]。在图 9.1(b) 里最多能选出多少条两两不相邻的边？先自己点选并「提交」，再点「在图上显示一个最优解」核对：答案是 5，而 $\\Delta=5$、$\\chi\'=5$，这说明「用 $\\Delta$ 种色」时每个色类都必须是最大匹配。',
        graph: G91B,
        allowed: ALLOWED_SIMPLE,
        params: { property: 'matching' },
        source: { tag: 'supplement', page: 133, bookRef: '9.1 节导言' },
      },
    },
    {
      kind: 'errata',
      items: [
        {
          page: 141,
          location: '第 8 行（$u$ 扇的定义）',
          applicable: true,
          printed: '邻点序列',
          corrected: '不同邻点的序列',
          affects: ['def-9-1-fan（u 扇的定义）'],
          status: 'verified',
        },
        {
          page: 141,
          location: '倒数第 10 行（极大 $u$ 扇的说明）',
          applicable: true,
          printed: '子序列',
          corrected: '前缀',
          affects: ['9.1.2 正文「极大 u 扇」的说明'],
          status: 'verified',
        },
        {
          page: 141,
          location: '倒数第 3 行（第二种可能之后的处理）',
          applicable: true,
          printed: '不可直接旋转该极大 u 扇，但可旋转该极大 u 扇的子序列',
          corrected: '顶点 vl 和 vk−1 关联的边都没有染过色 cl = ck−1，为简化分析，可旋转该极大 u 扇的前缀',
          affects: ['9.1.2 正文「第二种可能」之后的一段'],
          status: 'verified',
        },
      ],
    },
    {
      kind: 'list',
      ordered: false,
      items: [
        '课后练习 9.1（印刷页 144）：某地举办经贸洽谈会，邀请 $2n+1$ 家企业参加，若干对企业申请开展一次一对一洽谈，每次洽谈需要一整天。若每家企业都开展 $k$ 次（$k\\ge1$）一对一洽谈，则本届洽谈会的最短会期是多少天？答：$k+1$ 天。把企业看成顶点、洽谈看成边，得到一个 $2n+1$ 阶的 $k$-正则图（握手定理要求 $k$ 为偶数）。每种色是一个匹配，至多含 $n$ 条边，而边数为 $(2n+1)k/2=kn+k/2>kn$，故 $\\chi\'\\ge k+1$；又由[[thm-9-1-vizing|维宰定理]] $\\chi\'\\le\\Delta+1=k+1$，所以恰好 $k+1$ 天。（教材未给出解答，此处为补充讲解。）',
        '课后练习 9.2（印刷页 144）：若每家企业至多开展 $k$ 次一对一洽谈，且所有企业开展一对一洽谈的总次数超过 $kn$，则最短会期是多少天？答：$k+1$ 天。此时边数 $m>kn$，每种色至多 $n$ 条边，故 $\\chi\'\\ge\\lceil m/n\\rceil\\ge k+1$；又 $\\Delta\\le k$，由维宰定理 $\\chi\'\\le\\Delta+1\\le k+1$，所以恰好 $k+1$ 天。（教材未给出解答，此处为补充讲解。）',
        '课后练习 9.3（印刷页 144）：请编程实现计算二分图正常 $\\Delta$ 边染色的分治算法。参考实现见[[algo-9-1-dcec|算法 9.1]] 的 Python 代码。',
        '课后练习 9.4（印刷页 144）：请编程实现米什拉-格赖斯算法。参考实现见[[algo-9-1-mg|算法 9.4]] 的 Python 代码。',
      ],
      source: { tag: 'textbook', page: 144, bookRef: '课后练习 9.1–9.4' },
    },
    {
      kind: 'heading',
      level: 3,
      text: '自测练习',
      anchor: 'practice',
    },
    {
      kind: 'exercise',
      exercise: {
        id: 'ex-9-1-a',
        kind: 'derive',
        level: 1,
        prompt: '完全图的边色数：$\\chi\'(K_6)$ 与 $\\chi\'(K_7)$ 分别是多少？',
        options: [
          {
            text: '5 和 7',
            correct: true,
            explain: '正确。$K_6$ 是偶数阶完全图，$\\chi\'=n-1=5=\\Delta$；$K_7$ 是奇数阶非平凡完全图，$\\chi\'=n=7=\\Delta+1$。',
          },
          {
            text: '6 和 7',
            explain: '错。$K_6$ 的最大度是 5，而 $\\chi\'\\ge\\Delta$ 只给出下界 5；偶数阶完全图是第一类图，恰好取到下界 $\\chi\'=5$，不是 6。',
          },
          {
            text: '5 和 6',
            explain: '错。$K_7$ 有 21 条边，每种色至多是一个匹配、最多 3 条边，所以至少要 7 种色；维宰定理又给出 $\\chi\'\\le\\Delta+1=7$，故 $\\chi\'=7$。',
          },
          {
            text: '6 和 8',
            explain: '错。两个值都超过了维宰上界 $\\Delta+1$（$K_6$ 为 6，$K_7$ 为 7），维宰定理保证这种情况不可能发生。',
          },
        ],
        hints: [
          '先用维宰定理把答案框在 $\\{\\Delta,\\Delta+1\\}$ 里：$\\Delta(K_6)=5$、$\\Delta(K_7)=6$。',
          '奇数阶完全图为什么必须多用一种色？数一数：$K_7$ 有 21 条边，而每种色（匹配）最多 3 条边。',
        ],
        solution:
          '$\\Delta(K_6)=5$、$\\Delta(K_7)=6$，由维宰定理 $\\chi\'(K_n)\\in\\{\\Delta,\\Delta+1\\}$。$K_6$ 是偶数阶完全图，可以用 5 个完美匹配把 15 条边分完，故 $\\chi\'(K_6)=5$。$K_7$ 有 21 条边，而 7 个顶点上的匹配最多 3 条边，所以 $\\chi\'(K_7)\\ge\\lceil 21/3\\rceil=7$；结合维宰上界得 $\\chi\'(K_7)=7$。一般地：$n$ 为偶数时 $\\chi\'(K_n)=n-1$，$n\\ge3$ 为奇数时 $\\chi\'(K_n)=n$。',
        graph: G_K5,
        source: { tag: 'original' },
      },
    },
    {
      kind: 'exercise',
      exercise: {
        id: 'ex-9-1-b',
        kind: 'understand',
        level: 2,
        multi: true,
        prompt: '下列关于边色数的说法中，**正确**的有哪些？（多选）',
        options: [
          {
            text: '若 $G$ 是二分图，则 $\\chi\'(G)=\\Delta(G)$。',
            correct: true,
            explain: '正确。这正是[[thm-9-1-konig|定理 9.1]]（Kőnig 线染色定理）。',
          },
          {
            text: '若 $\\chi\'(G)=\\Delta(G)$，则 $G$ 是二分图。',
            explain: '错。定理 9.1 只是充分条件：$K_4$ 含三角形、不是二分图，但 $\\chi\'(K_4)=3=\\Delta$；图 9.8 的图 $G$ 也是含三角形的第一类图。',
          },
          {
            text: '对任意图 $G$ 都有 $\\chi\'(G)\\le\\Delta(G)+1$。',
            correct: true,
            explain: '正确。这是[[thm-9-1-vizing|维宰定理 9.2]] 的右半边，其构造性证明就是米什拉-格赖斯算法（[[thm-9-1-mg|定理 9.4]]）。',
          },
          {
            text: '米什拉-格赖斯算法总能用 $\\chi\'(G)$ 种色完成染色。',
            explain: '错。定理 9.4 只保证 $k\\le\\Delta(G)+1$。在 $K_4$（$\\chi\'=3$）上它完全可能输出 4 色；第一类图的判定是 NP 完全问题，精确算法一般不存在。',
          },
        ],
        hints: [
          '想一想：定理 9.1 是「二分图 $\\Rightarrow$ 第一类图」，它的逆命题成立吗？找一个含奇圈但 $\\chi\'=\\Delta$ 的图。',
          '定理 9.4 保证的是 $k\\le\\Delta+1$，不是 $k=\\chi\'$。',
        ],
        solution:
          '正确的是第 1、3 条。第 1 条是定理 9.1；第 3 条是维宰定理。第 2 条是常见的「把充分条件当必要条件」的错误，$K_4$ 与图 9.8 的 $G$ 都是反例。第 4 条混淆了「Vizing 界」与「最优性」：米什拉-格赖斯算法是构造性证明，不是精确算法。',
        source: { tag: 'original' },
      },
    },
    {
      kind: 'exercise',
      exercise: {
        id: 'ex-9-1-c',
        kind: 'transfer',
        level: 2,
        prompt:
          '对阶为 $n$、边数为 $m$、最大度为 $\\Delta$ 的二分图（假设 $m\\in\\Omega(n)$），用教材的分治算法（[[algo-9-1-dcec|算法 9.1]]，其中 MDMatching 采用霍普克罗夫特-卡普算法）求正常 $\\Delta$ 边染色，时间复杂度是（　）。',
        options: [
          {
            text: '$O(\\sqrt{nm}\\log\\Delta)$',
            correct: true,
            explain: '正确。每层递归里 MDMatching 用 $O(\\sqrt{nm})$、EulerPartition 用 $O(m)$，递归深度 $O(\\log\\Delta)$，相乘即得。',
          },
          {
            text: '$O(mn)$',
            explain: '错。这是米什拉-格赖斯算法（[[algo-9-1-mg|算法 9.4]]）的复杂度，不是分治算法的。',
          },
          {
            text: '$O(\\sqrt{nm})$',
            explain: '错。漏掉了递归深度：$\\Delta$ 每次至少减半，所以要乘上 $O(\\log\\Delta)$ 层。',
          },
          {
            text: '$O(m\\log m)$',
            explain: '错。这是印刷页 139 课外阅读里「采用更好的方法实现 MDMatching」之后才能达到的复杂度，不是本节正文的算法复杂度。',
          },
        ],
        hints: [
          '把三块代价分开算：一层递归里的 MDMatching、EulerPartition，以及递归层数。',
          '递归每层把最大度至少减半，所以层数是 $O(\\log\\Delta)$ 而不是 $O(\\Delta)$。',
        ],
        solution:
          '一层递归中：MDMatching（霍普克罗夫特-卡普）$O(\\sqrt{nm})$，EulerPartition $O(m)$；由思考题 9.9，划分后子图最大度不超过 $\\Delta/2$，故递归深度为 $O(\\log\\Delta)$。总时间复杂度 $O(\\sqrt{nm}\\log\\Delta)$。课外阅读指出，若用更好的 MDMatching 实现可降到 $O(m\\log m)$ 或 $O(m\\log\\Delta)$。',
        source: { tag: 'original' },
      },
    },
    {
      kind: 'exercise',
      exercise: {
        id: 'ex-9-1-d',
        kind: 'proof',
        level: 3,
        prompt: '彼得森图（图 1.6(a)，3-正则、10 个顶点、15 条边）的边色数是多少？为什么？',
        options: [
          {
            text: '3，因为它是 3-正则图，最大度就是 3。',
            explain: '错。$\\chi\'\\ge\\Delta=3$ 只是下界；彼得森图是第二类图，$\\chi\'=4$。',
          },
          {
            text: '4：若 $\\chi\'=3$，三个色类都必须是完美匹配，而删去任一完美匹配后剩下的是两个 5-圈，无法用 2 种色染完。',
            correct: true,
            explain: '正确。3 种色染 15 条边，每色恰好 5 条边、覆盖 10 个顶点，即三个色类都是完美匹配；删去其中一个后剩下的 2-正则子图必须能 2 边染色（由偶圈组成），但彼得森图删去任一完美匹配后剩下的是两个 5-圈，矛盾。',
          },
          {
            text: '5，因为它的边数是 15、每种色最多 3 条边。',
            explain: '错。每种色是匹配，10 个顶点上最多 5 条边而不是 3 条；而且维宰定理保证 $\\chi\'\\le\\Delta+1=4$。',
          },
          {
            text: '2，因为彼得森图不含 $K_4$。',
            explain: '错。不含 $K_4$ 与边色数无关；而且 $\\chi\'\\ge\\Delta=3$ 已经排除 2。',
          },
        ],
        hints: [
          '先用维宰定理：$\\chi\'\\in\\{3,4\\}$。只需判断能不能用 3 种色。',
          '3 种色染 15 条边，每种色必须恰好 5 条边——这意味着每个色类都是完美匹配。删掉一个完美匹配后剩下的图必须能被剩下 2 种色交替染完。',
          '彼得森图有 6 个完美匹配，删去任意一个后剩下的都是两个 5-圈（可用程序枚举验证）。',
        ],
        solution:
          '由维宰定理，$\\chi\'\\in\\{3,4\\}$。假设 $\\chi\'=3$：15 条边分成 3 个色类，每个色类是匹配，5 条边恰好覆盖 10 个顶点，故都是完美匹配。取其中一个完美匹配 $M$ 删去，剩下的是一个 2-正则子图，并且必须能用剩下 2 种色正常染色——2 边染色的 2-正则图只能由偶圈组成。但彼得森图的 6 个完美匹配中，删去任意一个后剩下的都是两个 5-圈（奇圈），矛盾。所以 $\\chi\'=4$，彼得森图是第二类图。',
        selfCheck: [
          '是否先用了维宰定理把答案框在 $\\{3,4\\}$？',
          '是否说清「3 种色 $\\Rightarrow$ 每个色类都是完美匹配」这一步的计数理由？',
          '是否说明「删去完美匹配后剩下的必须由偶圈组成」，并指出彼得森图剩下的是两个 5-圈？',
        ],
        source: { tag: 'original' },
      },
    },
    {
      kind: 'heading',
      level: 3,
      text: '复习卡',
      anchor: 'cards',
    },
    {
      kind: 'cards',
      cards: [
        {
          id: 'card-9-1-1',
          front: '什么是 $k$ 边染色、正常 $k$ 边染色、边色数 $\\chi\'(G)$？',
          back:
            '$k$ 边染色是函数 $ec:E\\mapsto\\{1,2,\\cdots,k\\}$；若相邻的边（共享端点的两条边）的色都不同，则称它是**正常** $k$ 边染色；使 $G$ 是 $k$ 边色可染的最小 $k$ 就是边色数 $\\chi\'(G)$。空图的边色数是 0。',
          oneLine: '边色数 = 把边集划分成边独立集（匹配）所需的最少个数。',
          tags: ['定义', '必考'],
        },
        {
          id: 'card-9-1-2',
          front: '二分图的边色数是多少？依据哪条定理？',
          back: '$\\chi\'(G)=\\Delta(G)$，即二分图必为第一类图。依据定理 9.1（Kőnig 线染色定理），证明思路是对边数归纳 + 沿 $j$/$i$ 交错路交换两色。',
          oneLine: '二分图 $\\Rightarrow\\chi\'=\\Delta$（定理 9.1，充分不必要）。',
          tags: ['定理', '必考'],
        },
        {
          id: 'card-9-1-3',
          front: '维宰定理（定理 9.2）说了什么？什么是第一类图、第二类图？',
          back:
            '对任意图 $G$：$\\Delta(G)\\le\\chi\'(G)\\le\\Delta(G)+1$。$\\chi\'=\\Delta$ 的图叫第一类图（二分图、树、$K_{2n}$），$\\chi\'=\\Delta+1$ 的图叫第二类图（奇圈、$K_{2n+1}$、彼得森图）。',
          oneLine: '$\\chi\'$ 只有 $\\Delta$ 和 $\\Delta+1$ 两种可能。',
          tags: ['定理', '必考'],
        },
        {
          id: 'card-9-1-4',
          front: '完全图 $K_n$ 与圈 $C_n$ 的边色数分别是多少？',
          back:
            '$K_n$：$n$ 偶时 $\\chi\'=n-1=\\Delta$；$n\\ge3$ 奇时 $\\chi\'=n=\\Delta+1$。$C_n$：偶圈 $\\chi\'=2=\\Delta$，奇圈 $\\chi\'=3=\\Delta+1$。',
          oneLine: '奇数阶完全图与奇圈是第二类图的典型例子。',
          tags: ['结论', '计算'],
        },
        {
          id: 'card-9-1-5',
          front: '分治算法（算法 9.1）与米什拉-格赖斯算法（算法 9.4）各自适用什么图、复杂度多少？',
          back:
            '分治算法只适用于二分图，得到**精确**的正常 $\\Delta$ 边染色，时间复杂度 $O(\\sqrt{nm}\\log\\Delta)$（MDMatching 用霍普克罗夫特-卡普 $O(\\sqrt{nm})$，EulerPartition $O(m)$，递归深度 $O(\\log\\Delta)$）。米什拉-格赖斯算法适用于任意图，只保证正常 $k$ 边染色且 $k\\le\\Delta+1$（未必最优），时间复杂度 $O(mn)$。',
          oneLine: '二分图用分治（精确），一般图用米什拉-格赖斯（只到 Vizing 界）。',
          tags: ['算法', '复杂度'],
        },
        {
          id: 'card-9-1-6',
          front: '为什么「计算正常 $\\chi\'$ 边染色」是 NP 难的？',
          back:
            '因为「判定一个图是不是第一类图」是 NP 完全问题，而知道 $\\chi\'$ 就能立刻判定第一类/第二类。所以除非 P=NP，不存在求 $\\chi\'$ 的多项式时间算法；米什拉-格赖斯算法只是 Vizing 界的构造性证明。',
          oneLine: '第一类图判定 NP 完全 $\\Rightarrow$ 精确边染色 NP 难。',
          tags: ['复杂度', '易错'],
        },
      ],
    },
  ],
  labs: ['lab-9-1-color-assign', 'lab-9-1-greedy', 'lab-9-1-matching'],
  exercises: ['ex-9-1-a', 'ex-9-1-b', 'ex-9-1-c', 'ex-9-1-d'],
  cards: ['card-9-1-1', 'card-9-1-2', 'card-9-1-3', 'card-9-1-4', 'card-9-1-5', 'card-9-1-6'],
  requires: ['sec-1-1', 'sec-3-2', 'sec-5-1', 'sec-8-1'],
  usedBy: [],
  terms: [
    { zh: '边染色', en: 'edge coloring', aliases: ['k 边染色'] },
    { zh: '正常边染色', en: 'proper edge coloring' },
    { zh: '边色数', en: 'edge chromatic number', aliases: ['χ′(G)', '边色数 χ′'] },
    { zh: '第一类图', en: 'class 1 graph' },
    { zh: '第二类图', en: 'class 2 graph' },
    { zh: '维宰定理', en: "Vizing's theorem", aliases: ['定理 9.2'] },
    { zh: 'Kőnig 线染色定理', en: "König's line coloring theorem", aliases: ['定理 9.1'] },
    { zh: '欧拉划分', en: 'Euler partition' },
    { zh: 'u 扇', en: 'fan', aliases: ['扇'] },
    { zh: '旋转', en: 'rotate', aliases: ['扇的旋转'] },
    { zh: '翻转', en: 'invert' },
    { zh: '米什拉-格赖斯算法', en: 'Misra-Gries algorithm', aliases: ['算法 9.4'] },
    { zh: '分治边染色算法', en: 'divide-and-conquer edge coloring', aliases: ['DCEC', '算法 9.1'] },
    { zh: '边独立集', en: 'edge independent set', aliases: ['匹配'] },
  ],
};
