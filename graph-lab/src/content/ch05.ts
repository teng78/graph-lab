// 第 5 章：匹配。包含 5.1 匹配和最大匹配（印刷页 58 起）与 5.2 完美匹配（印刷页 69 起）。
// 教材图、页码与题意另据第 1 版第 1 次印刷第 57–70 页核对，见 ../materials/notes/thinking05.md。
import type { Chapter, GraphSpec, Section } from './types';

/** 图 5.2(a)：表示过往搭档关系的图（12 个顶点、13 条边，按教材印刷页 58 的布局重绘）。 */
export const G52A: GraphSpec = {
  vertices: [
    { label: 'v1', x: 250, y: 160 },
    { label: 'v2', x: 350, y: 110 },
    { label: 'v3', x: 470, y: 110 },
    { label: 'v4', x: 590, y: 80 },
    { label: 'v5', x: 590, y: 270 },
    { label: 'v6', x: 470, y: 320 },
    { label: 'v7', x: 350, y: 320 },
    { label: 'v8', x: 220, y: 360 },
    { label: 'v9', x: 90, y: 360 },
    { label: 'v10', x: 90, y: 160 },
    { label: 'v11', x: 700, y: 80 },
    { label: 'v12', x: 700, y: 270 },
  ],
  edges: [
    { u: 'v1', v: 'v2' }, // e1
    { u: 'v2', v: 'v3' }, // e2
    { u: 'v3', v: 'v4' }, // e3
    { u: 'v4', v: 'v5' }, // e4
    { u: 'v3', v: 'v5' }, // e5
    { u: 'v6', v: 'v5' }, // e6
    { u: 'v7', v: 'v6' }, // e7
    { u: 'v1', v: 'v7' }, // e8
    { u: 'v8', v: 'v7' }, // e9
    { u: 'v8', v: 'v9' }, // e10
    { u: 'v9', v: 'v10' }, // e11
    { u: 'v4', v: 'v11' }, // e12
    { u: 'v11', v: 'v12' }, // e13
  ],
};

/** 图 5.1(b)：任务分配问题对应的二分图（左列 v1、v3、v5、v7，右列 v2、v4、v6）。 */
const G51B: GraphSpec = {
  vertices: [
    { label: 'v1', x: 260, y: 90 },
    { label: 'v2', x: 540, y: 110 },
    { label: 'v3', x: 260, y: 200 },
    { label: 'v4', x: 540, y: 240 },
    { label: 'v5', x: 260, y: 330 },
    { label: 'v6', x: 540, y: 430 },
    { label: 'v7', x: 260, y: 450 },
  ],
  edges: [
    { u: 'v1', v: 'v2' }, // e1
    { u: 'v3', v: 'v2' }, // e2
    { u: 'v5', v: 'v2' }, // e3
    { u: 'v3', v: 'v4' }, // e4
    { u: 'v5', v: 'v4' }, // e5
    { u: 'v5', v: 'v6' }, // e6
    { u: 'v7', v: 'v6' }, // e7
  ],
};

/** 图 5.5(a)：非二分图的匹配（8 个顶点、8 条边，按教材印刷页 66 的布局重绘）。 */
const G55A: GraphSpec = {
  vertices: [
    { label: 'v1', x: 100, y: 300 },
    { label: 'v2', x: 220, y: 300 },
    { label: 'v3', x: 340, y: 300 },
    { label: 'v4', x: 470, y: 420 },
    { label: 'v5', x: 590, y: 420 },
    { label: 'v6', x: 590, y: 250 },
    { label: 'v7', x: 470, y: 250 },
    { label: 'v8', x: 470, y: 130 },
  ],
  edges: [
    { u: 'v1', v: 'v2' }, // e1
    { u: 'v2', v: 'v3' }, // e2
    { u: 'v3', v: 'v4' }, // e3
    { u: 'v4', v: 'v5' }, // e4
    { u: 'v5', v: 'v6' }, // e5
    { u: 'v6', v: 'v7' }, // e6
    { u: 'v7', v: 'v8' }, // e7
    { u: 'v3', v: 'v7' }, // e8
  ],
};

/** 原创小图（6 个顶点、5 条边）：极大匹配 2 条、最大匹配 3 条，中间恰好隔一条长度 3 的增广路。 */
const G51_SMALL: GraphSpec = {
  vertices: [
    { label: '1', x: 120, y: 280 },
    { label: '2', x: 250, y: 160 },
    { label: '3', x: 380, y: 280 },
    { label: '4', x: 510, y: 160 },
    { label: '5', x: 640, y: 280 },
    { label: '6', x: 510, y: 420 },
  ],
  edges: [
    { u: '1', v: '2' },
    { u: '2', v: '3' },
    { u: '3', v: '4' },
    { u: '4', v: '5' },
    { u: '3', v: '6' },
  ],
};

/** 原创反例：星 K_{1,3}（中心 1）接一条路 4–5–6，6 阶但没有完美匹配。 */
const G52_NO: GraphSpec = {
  vertices: [
    { label: '1', x: 380, y: 250 },
    { label: '2', x: 200, y: 130 },
    { label: '3', x: 200, y: 380 },
    { label: '4', x: 560, y: 250 },
    { label: '5', x: 680, y: 380 },
    { label: '6', x: 560, y: 470 },
  ],
  edges: [
    { u: '1', v: '2' },
    { u: '1', v: '3' },
    { u: '1', v: '4' },
    { u: '4', v: '5' },
    { u: '5', v: '6' },
  ],
};

/** 原创反例：X = {1,2,3}、Y = {4,5}，N(X) = {4,5}，霍尔条件在 S = X 处被违反。 */
const G52_HALL: GraphSpec = {
  vertices: [
    { label: '1', x: 250, y: 150 },
    { label: '2', x: 250, y: 280 },
    { label: '3', x: 250, y: 410 },
    { label: '4', x: 550, y: 200 },
    { label: '5', x: 550, y: 360 },
  ],
  edges: [
    { u: '1', v: '4' },
    { u: '1', v: '5' },
    { u: '2', v: '4' },
    { u: '2', v: '5' },
    { u: '3', v: '4' },
  ],
};

const ALLOWED = { selfLoops: false, multiEdges: false, negativeWeights: false, disconnected: false };

// ---------------------------------------------------------------------------
// 算法 5.1–5.5 保留原书行号。末尾的完美匹配判定为本站补充。
// ---------------------------------------------------------------------------

const HUNGARIAN_PSEUDOCODE = [
  'do',
  '  foreach u ∈ (X ∪ Y) do',
  '    u.visited ← false;',
  '  foreach r ∈ X do',
  '    if r.visited = false 且 r 未被 M 饱和 then',
  '      P ← DFSAP(G, r, M);',
  '      if P ≠ null then',
  '        M ← P经过的边的集合 △ M;',
  '        中止 foreach 循环;',
  'while P ≠ null;',
  '输出 (M);',
];

const DFSAP_PSEUDOCODE = [
  'u.visited ← true;',
  'if u 未被 M 饱和 且 u ≠ DFS 树的根顶点 then',
  '  return DFS 树中从根顶点到 u 的路;',
  'else',
  '  foreach (u,v) ∈ E do',
  '    if v.visited = false 且 DFS 树中从根顶点到 v 的路是 M 交错路 then',
  '      P_v ← DFSAP(G, v, M);',
  '      if P_v ≠ null then',
  '        return P_v;',
  '  return null;',
];

const HK_PSEUDOCODE = [
  'do',
  '  Q ← HKInit(G, M);',
  '  Y′ ← HKBFS(G, M, Q);',
  '  𝒫 ← HKPaths(G, Y′);',
  '  foreach P ∈ 𝒫 do',
  '    M ← P经过的边的集合 △ M;',
  'while 𝒫 ≠ ∅;',
  '输出 (M);',
];

const HKINIT_PSEUDOCODE = [
  'foreach u ∈ (X ∪ Y) do',
  '  if u ∈ X 且 u 未被 M 饱和 then',
  '    u.visited ← true;',
  '    u.d ← 0;',
  '    入队列 (Q, u);',
  '  else',
  '    u.visited ← false;',
  '    u.d ← ∞;',
  'return Q;',
];

const HKBFS_PSEUDOCODE = [
  'while Q 非空 do',
  '  v ← 出队列 (Q);',
  '  if v.d > d′ then',
  '    中止 while 循环;',
  '  else if v 未被 M 饱和 且 v.d > 0 then',
  '    Y′ ← Y′ ∪ {v};',
  '    d′ ← v.d;',
  '  else',
  '    foreach (v, w) ∈ E do',
  '      if w.visited = false 且 BFS 树中从根顶点到 w 的路是 M 交错路 then',
  '        w.visited ← true;',
  '        w.d ← v.d + 1;',
  '        入队列 (Q, w);',
  'return Y′;',
];

const PERFECT_PSEUDOCODE = [
  'solve(尚待处理的顶点集 S):',
  '  if S = ∅ then return 0',
  '  if S 已缓存 then return memo[S]',
  '  v ← S 中编号最小的顶点',
  '  R ← S − {v}',
  '  best ← solve(R)                  // 留下 v 不配对',
  '  foreach w ∈ N(v) ∩ R do',
  '    best ← max(best, 1 + solve(R − {w}))',
  '  memo[S] ← best',
  '  return best',
  'return 2 · solve(V) = |V|',
];

// ---------------------------------------------------------------------------
// Python 参考实现（每个都在 ../materials/scratch/ 里真跑过，输出与注释一致）
// ---------------------------------------------------------------------------

const HUNGARIAN_PYTHON = `def dfsap(adj, u, match, visited, path, need_m):
    """算法 5.2。need_m 表示「下一条边必须属于 M」。"""
    visited.add(u)
    path.append(u)
    if len(path) > 1 and match[u] is None:
        return list(path)
    for v in adj[u]:
        if v in visited:
            continue
        in_m = match[u] == v
        if in_m != need_m:
            continue
        pv = dfsap(adj, v, match, visited, path, not in_m)
        if pv is not None:
            return pv
    path.pop()
    return None


def hungarian(adj, X):
    """算法 5.1：二分图最大匹配，返回匹配边集合。"""
    match = {v: None for v in adj}
    M = set()
    while True:
        visited = set()
        P = None
        for r in X:
            if r in visited or match[r] is not None:
                continue
            P = dfsap(adj, r, match, visited, [], False)
            if P is not None:
                break
        if P is None:
            break
        edges = [frozenset((P[i], P[i + 1])) for i in range(len(P) - 1)]
        out = [e for e in edges if e in M]
        inn = [e for e in edges if e not in M]
        for e in out:
            M.discard(e)
            a, b = tuple(e)
            match[a] = None
            match[b] = None
        for e in inn:
            M.add(e)
            a, b = tuple(e)
            match[a] = b
            match[b] = a
    return M


adj = {'v1': ['v2'], 'v2': ['v1', 'v3', 'v5'], 'v3': ['v2', 'v4'],
       'v4': ['v3', 'v5'], 'v5': ['v2', 'v4', 'v6'],
       'v6': ['v5', 'v7'], 'v7': ['v6']}
M = hungarian(adj, ['v1', 'v3', 'v5', 'v7'])
print(sorted(' '.join(sorted(e)) for e in M))
# ['v1 v2', 'v3 v4', 'v5 v6']  即教材图 5.1(b) 的 {e1, e4, e6}`;

const DFSAP_PYTHON = `def dfsap(adj, u, match, visited, path, need_m):
    """算法 5.2：返回一条 M 增广路（顶点序列），找不到返回 None。"""
    visited.add(u)
    path.append(u)
    if len(path) > 1 and match[u] is None:
        return list(path)
    for v in adj[u]:
        if v in visited:
            continue
        in_m = match[u] == v
        if in_m != need_m:
            continue
        pv = dfsap(adj, v, match, visited, path, not in_m)
        if pv is not None:
            return pv
    path.pop()
    return None


def make_match(adj, M):
    match = {v: None for v in adj}
    for a, b in M:
        match[a] = b
        match[b] = a
    return match


adj = {'v1': ['v2'], 'v2': ['v1', 'v3'], 'v3': ['v2', 'v4', 'v7'],
       'v4': ['v3', 'v5'], 'v5': ['v4', 'v6'], 'v6': ['v5', 'v7'],
       'v7': ['v3', 'v6', 'v8'], 'v8': ['v7']}
M = {('v2', 'v3'), ('v4', 'v5'), ('v6', 'v7')}      # 教材图 5.5(a) 的 M = {e2, e4, e6}

good = dict(adj)
good['v3'] = ['v2', 'v4', 'v7']                    # 在 v3 处先访问 v4
bad = dict(adj)
bad['v3'] = ['v2', 'v7', 'v4']                     # 在 v3 处先访问 v7
print(dfsap(good, 'v1', make_match(adj, M), set(), [], False))
print(dfsap(bad, 'v1', make_match(adj, M), set(), [], False))
# ['v1', 'v2', 'v3', 'v4', 'v5', 'v6', 'v7', 'v8']
# None            教材印刷页 66 的结论：先访问 v7 就找不到增广路`;

const HK_PYTHON = `def flip(M, match, path):
    """沿增广路翻转：先移出匹配边，再加入非匹配边。"""
    edges = [frozenset((path[i], path[i + 1])) for i in range(len(path) - 1)]
    out = [e for e in edges if e in M]
    inn = [e for e in edges if e not in M]
    for e in out:
        M.discard(e)
        a, b = tuple(e)
        match[a] = None
        match[b] = None
    for e in inn:
        M.add(e)
        a, b = tuple(e)
        match[a] = b
        match[b] = a


def hk_init(adj, X, match):
    """算法 5.4：用 -1 表示教材里的无穷。"""
    X = set(X)  # 按顶点遍历时，常数平均时间判断是否在左侧
    Q, visited, dist = [], {}, {}
    for u in adj:
        if u in X and match[u] is None:
            visited[u] = True
            dist[u] = 0
            Q.append(u)
        else:
            visited[u] = False
            dist[u] = -1
    return Q, visited, dist


def hk_bfs(adj, match, Q, visited, dist):
    """算法 5.5：返回 (Y', d')。"""
    Yp, dprime, head = [], -1, 0
    while head < len(Q):
        v = Q[head]
        head += 1
        if dprime >= 0 and dist[v] > dprime:
            break
        if match[v] is None and dist[v] > 0:
            Yp.append(v)
            dprime = dist[v]
        else:
            for w in adj[v]:
                if visited[w]:
                    continue
                in_m = match[v] == w
                if dist[v] % 2 == 0 and in_m:
                    continue
                if dist[v] % 2 == 1 and not in_m:
                    continue
                visited[w] = True
                dist[w] = dist[v] + 1
                Q.append(w)
    return Yp, dprime


def hk_paths(adj, match, Yp, dist):
    """从最短层倒走交错边。已选中的点和已证明走不通的点，本轮都不再用。"""
    blocked = set()
    paths = []
    for v in Yp:
        if match[v] is not None or v in blocked:
            continue
        path = [v]

        def walk(x):
            # 每次递归严格下降一层。失败后可用点只会更少，故也无须重搜。
            blocked.add(x)
            if dist[x] == 0:
                return True
            for w in adj[x]:
                if dist.get(w, -1) != dist[x] - 1 or w in blocked:
                    continue
                in_m = match[w] == x
                if dist[x] % 2 == 1 and in_m:
                    continue
                if dist[x] % 2 == 0 and not in_m:
                    continue
                path.append(w)
                if walk(w):
                    return True
                path.pop()
            return False

        if walk(v):
            path.reverse()
            paths.append(path)
    return paths


def hopcroft_karp(adj, X):
    """算法 5.3。"""
    match = {v: None for v in adj}
    M = set()
    rounds = []
    while True:
        Q, visited, dist = hk_init(adj, X, match)
        Yp, dprime = hk_bfs(adj, match, Q, visited, dist)
        if not Yp:
            break
        paths = hk_paths(adj, match, Yp, dist)
        assert paths  # 有最短终点，至少能沿一条路回到根

        rounds.append((dprime, paths))
        for p in paths:
            flip(M, match, p)
    return M, rounds


adj = {'v1': ['v2'], 'v2': ['v1', 'v3', 'v5'], 'v3': ['v2', 'v4'],
       'v4': ['v3', 'v5'], 'v5': ['v2', 'v4', 'v6'],
       'v6': ['v5', 'v7'], 'v7': ['v6']}
M, rounds = hopcroft_karp(adj, ['v1', 'v3', 'v5', 'v7'])
print(len(rounds), [(d, len(ps)) for d, ps in rounds])
print(sorted(' '.join(sorted(e)) for e in M))
# 1 [(1, 3)]                         这里仅记录成功轮，另有一轮未找到增广路。
# ['v1 v2', 'v3 v4', 'v5 v6']       即 {e1, e4, e6}`;

const HKINIT_PYTHON = `def hk_init(adj, X, match):
    """算法 5.4：把所有未被 M 饱和的 X 顶点入队，其余顶点 d 置为无穷（这里用 -1）。"""
    X = set(X)
    Q, visited, dist = [], {}, {}
    for u in adj:
        if u in X and match[u] is None:
            visited[u] = True
            dist[u] = 0
            Q.append(u)
        else:
            visited[u] = False
            dist[u] = -1
    return Q, visited, dist


adj = {'v1': ['v2'], 'v2': ['v1', 'v3', 'v5'], 'v3': ['v2', 'v4'],
       'v4': ['v3', 'v5'], 'v5': ['v2', 'v4', 'v6'],
       'v6': ['v5', 'v7'], 'v7': ['v6']}
X = ['v1', 'v3', 'v5', 'v7']
Q, visited, dist = hk_init(adj, X, {v: None for v in adj})
print(Q)
print(dist)
# ['v1', 'v3', 'v5', 'v7']
# {'v1': 0, 'v2': -1, 'v3': 0, 'v4': -1, 'v5': 0, 'v6': -1, 'v7': 0}`;

const HKBFS_PYTHON = `def hk_bfs(adj, match, Q, visited, dist):
    """算法 5.5：返回 (Y', d')。"""
    Yp, dprime, head = [], -1, 0
    while head < len(Q):
        v = Q[head]
        head += 1
        if dprime >= 0 and dist[v] > dprime:
            break
        if match[v] is None and dist[v] > 0:
            Yp.append(v)
            dprime = dist[v]
        else:
            for w in adj[v]:
                if visited[w]:
                    continue
                in_m = match[v] == w
                if dist[v] % 2 == 0 and in_m:
                    continue
                if dist[v] % 2 == 1 and not in_m:
                    continue
                visited[w] = True
                dist[w] = dist[v] + 1
                Q.append(w)
    return Yp, dprime


adj = {'v1': ['v2'], 'v2': ['v1', 'v3', 'v5'], 'v3': ['v2', 'v4'],
       'v4': ['v3', 'v5'], 'v5': ['v2', 'v4', 'v6'],
       'v6': ['v5', 'v7'], 'v7': ['v6']}
X = ['v1', 'v3', 'v5', 'v7']
Q = list(X)
visited = {v: (v in X) for v in adj}
dist = {v: (0 if v in X else -1) for v in adj}
print(hk_bfs(adj, {v: None for v in adj}, Q, visited, dist))
# (['v2', 'v4', 'v6'], 1)   即 Y' = {v2, v4, v6}，d' = 1`;

const PERFECT_PYTHON = `from functools import lru_cache


def max_matching_size(adj):
    """小图演示。用一个整数的第 i 位表示第 i 个顶点是否仍待处理。"""
    names = list(adj)
    index = {v: i for i, v in enumerate(names)}

    @lru_cache(maxsize=None)
    def solve(mask):
        if mask == 0:
            return 0
        first = mask & -mask         # 取最低位的 1
        v = names[first.bit_length() - 1]
        rest = mask ^ first          # 去掉 v
        best = solve(rest)           # 分支一：v 不配对
        for w in adj[v]:
            bit = 1 << index[w]
            if rest & bit:           # 分支二：v 配给剩余邻点 w
                best = max(best, 1 + solve(rest ^ bit))
        return best

    return solve((1 << len(names)) - 1)


def has_perfect_matching(adj):
    n = len(adj)
    if n % 2 == 1:
        return False
    return 2 * max_matching_size(adj) == n


G52A = {'v1': ['v2', 'v7'], 'v2': ['v1', 'v3'], 'v3': ['v2', 'v4', 'v5'],
        'v4': ['v3', 'v5', 'v11'], 'v5': ['v4', 'v3', 'v6'],
        'v6': ['v5', 'v7'], 'v7': ['v6', 'v1', 'v8'],
        'v8': ['v7', 'v9'], 'v9': ['v8', 'v10'], 'v10': ['v9'],
        'v11': ['v4', 'v12'], 'v12': ['v11']}
COUNTER = {'1': ['2', '3', '4'], '2': ['1'], '3': ['1'],
           '4': ['1', '5'], '5': ['4', '6'], '6': ['5']}
print(max_matching_size(G52A), has_perfect_matching(G52A))
print(max_matching_size(COUNTER), has_perfect_matching(COUNTER))
# 6 True      图 5.2(a) 有完美匹配
# 2 False     6 阶反例没有完美匹配`;

// ---------------------------------------------------------------------------
// 5.1 匹配和最大匹配
// ---------------------------------------------------------------------------

const sec51: Section = {
  id: 'sec-5-1',
  chapter: 5,
  number: '5.1',
  title: '匹配和最大匹配',
  page: 58,
  opening:
    '把人两两分组，没人能同时参加两组，这就是匹配。先在图上试试还能不能加一组，再追问能否通过换搭档多组一队。后一个问题会引出增广路。',
  subsections: [
    { number: '5.1.1', title: '理论', page: 58 },
    { number: '5.1.2', title: '算法', page: 59 },
  ],
  blocks: [
    {
      kind: 'callout',
      tone: 'tip',
      title: '考点速览',
      items: [
        '用 [[thm-5-1|贝尔热定理]] 判断一个匹配是否最大。只要存在 $M$ 增广路就能扩大 $M$，证明确实没有增广路就能断定 $M$ 最大。这个最优边数在 [[sec-8-1|第 8 章]] 记为边独立数 $\\alpha^{\\prime}(G)$。',
        '增广路的三个硬条件：非平凡的 $M$ 交错路，且起点和终点都未被 $M$ 饱和；于是它的边数是奇数、首尾两条边都**不在** $M$ 中，沿它翻转（取对称差 $M\\triangle E(P)$）后仍是匹配、$|M|$ 恰好 $+1$（[[sec-5-1#lem-augment|沿增广路翻转的引理]]）。',
        '极大 ≠ 最大：极大匹配 = 不是任何匹配的真子集（再也加不进边），最大匹配 = 边数最多；图 5.2(a) 上 $\\{e_5,e_8,e_{10},e_{12}\\}$ 极大却只有 4 条边，最大匹配有 6 条。贪心只能保证极大；任何极大匹配的大小至少是最大匹配的一半（$|M^*|\\le 2|M|$）。',
        '二分图可用 [[algo-5-1|匈牙利算法]]，总时间为 $O(n(n+m))$。[[algo-5-3|霍普克洛夫特-卡普算法]] 借助分层与批量增广，把轮数降到 $O(\\sqrt n)$，总时间为 $O(\\sqrt n(n+m))$。一般图可用花算法，教材给出 $O(n^2(n+m))$ 的分析，采用合适的数据结构可达 $O(n^3)$。',
        '霍普克洛夫特-卡普快在哪：每轮的 $\\mathcal{P}$ 是一组**两两不经过相同顶点**的 $M$ 增广路，可以互不干扰地与 $M$ 取对称差，所以一轮里 $|M|$ 的增幅可能超过 1；HKBFS 只把 $d$ 属性值等于 $d\'$ 的未被 $M$ 饱和的非根顶点收进 $Y\'$，即只留最短那一层。',
        '**极大**只排除了长度为 $1$ 的增广路，**最大**排除了全部增广路。沿任意顺序贪心加边直到加不进为止，一定得到极大匹配，也有可能恰好达到最大。',
        '在 [[sec-3-2|二分图]] 中，从同一侧到同一点的所有路长度同奇偶。若有奇圈，两条交错路可能以不同奇偶性抵达同一点，访问标记就可能误删可行路线，见 [[fig-5-5a|图 5.5(a)]]。',
        '从未饱和的 $X$ 点出发，DFSAP 每次从 $X$ 走非匹配边，从 $Y$ 走匹配边。这个方向规则与「从非匹配边开始交替」在二分图中等价。换成一般图，交错条件仍然需要检查，还要处理奇圈。',
      ],
    },
    {
      kind: 'p',
      text: '这一节从一个具体问题出发：班级要组队参加比赛，每两人一组，组内两人必须曾经搭档过，搭档关系如图 5.2(a) 所示。怎样分组才能让组数最多？先自己动手选一个「再也没法加组」的方案，再看算法怎样把它变大。',
      source: { tag: 'supplement' },
    },
    {
      kind: 'lab',
      lab: {
        id: 'lab-5-1-select',
        kind: 'select-set',
        title: '① 先动手：选一个极大匹配',
        question:
          '在图上点选边，先凑出一个「再也加不进任何一条边」的匹配（极大匹配）并提交，看系统怎么评价；然后再试着找出边数最多的那个（最大匹配）。点选时系统会实时标出共享端点的冲突边，提交后会告诉你选的是否达到最大值。',
        graph: G52A,
        allowed: ALLOWED,
        params: {
          property: 'matching',
          goal: 'max',
          variants: [
            { label: '图 5.2(a)（12 个顶点）', graph: G52A },
            { label: '图 5.1(b)（二分图）', graph: G51B },
            { label: '小图（6 个顶点）', graph: G51_SMALL },
          ],
        },
        source: { tag: 'original' },
      },
    },
    {
      kind: 'heading',
      level: 3,
      text: '5.1.1 理论：匹配、极大匹配与最大匹配',
      anchor: 'sec-5-1-theory',
    },
    {
      kind: 'p',
      text: '匹配是一组不相邻的边。我们通常感兴趣的是最大匹配，即包含边的数量最多的匹配。可以通过匈牙利算法或霍普克洛夫特-卡普算法找出二分图中的最大匹配，可以通过花算法找出非二分图中的最大匹配。',
      source: { tag: 'textbook', page: 58 },
    },
    {
      kind: 'definition',
      id: 'def-matching',
      label: '定义 匹配 / 饱和 / 极大匹配 / 最大匹配（原书无编号）',
      text: '对于图 $G=(V,E)$ 和边子集 $M\\subseteq E$，若 $M$ 中的边两两不相邻，则 $M$ 称作 $G$ 的**匹配**（matching），$M$ 中边的端点称作被 $M$ **饱和**（saturated），又称**已匹配**（matched）。对于匹配 $M$，若 $M$ 不是 $G$ 的任何匹配的真子集，则 $M$ 称作 $G$ 的**极大匹配**（maximal matching）。边的数量最多的匹配称作 $G$ 的**最大匹配**（maximum matching）。',
      counterexample:
        '「极大」只要求「再也加不进边」，「最大」要求「边数最多」，两者不是一回事。[[sec-5-1#lab-5-1-compare|下面的对照实验]]里的小图，贪心得到的极大匹配只有 2 条边，而最大匹配有 3 条：必须先撤销一条已选边，才能多出一条。',
      source: { tag: 'textbook', page: 58, bookRef: '定义（印刷页 58–59，正文行内定义，无编号）' },
    },
    {
      kind: 'figure',
      id: 'fig-5-2a',
      caption: '图 5.2(a)　表示过往搭档关系的图（12 个顶点、13 条边，按教材印刷页 58 的布局重绘）',
      source: { tag: 'textbook', page: 58, bookRef: '图 5.2(a)' },
      graph: G52A,
    },
    {
      kind: 'figure',
      id: 'fig-5-2b',
      caption: '图 5.2(b)　最佳团队：粗边 e1、e3、e6、e9、e11、e13 构成一个最大匹配，它同时饱和了全部 12 个顶点',
      source: { tag: 'textbook', page: 58, bookRef: '图 5.2(b)' },
      graph: G52A,
      marks: {
        edges: {
          'v1-v2': ['matched'],
          'v3-v4': ['matched'],
          'v6-v5': ['matched'],
          'v8-v7': ['matched'],
          'v9-v10': ['matched'],
          'v11-v12': ['matched'],
        },
      },
    },
    {
      kind: 'p',
      text: '例如，对于图 5.2(a) 所示的图，边子集 $\\{e_1,e_3\\}$ 是匹配，它不是极大匹配，更不是最大匹配；边子集 $\\{e_5,e_8,e_{10},e_{12}\\}$ 是极大匹配，它不是最大匹配；边子集 $\\{e_1,e_3,e_6,e_9,e_{11},e_{13}\\}$ 是最大匹配，如图 5.2(b) 所示。',
      source: { tag: 'textbook', page: 59 },
    },
    {
      kind: 'callout',
      tone: 'tip',
      title: '为什么 {e5, e8, e10, e12} 极大却不大',
      text: '极大匹配的定义是「不是任何匹配的真子集」，也就是每条没选的边都至少有一个端点已经被占用。$e_5,e_8,e_{10},e_{12}$ 恰好占用了 $v_3,v_5,v_1,v_7,v_8,v_9,v_4,v_{11}$ 这 8 个顶点，剩下 $v_2,v_6,v_{10},v_{12}$ 彼此不相邻，所以再也加不进边；但它只有 4 条边，而最大匹配有 6 条。',
    },
    {
      kind: 'definition',
      id: 'def-alternating-path',
      label: '定义 M 交错路 / M 增广路（原书无编号）',
      text: '对于图 $G=\\langle V,E\\rangle$ 和匹配 $M\\subseteq E$，若路 $P$ 交替经过集合 $M$ 和 $E\\setminus M$ 中的边，则 $P$ 称作 $M$ **交错路**（alternating path）。起点和终点未被 $M$ 饱和的非平凡 $M$ 交错路称作 $M$ **增广路**（augmenting path）。',
      counterexample:
        '交错路不一定是增广路：教材的例子中，$M=\\{e_1,e_3\\}$ 时，路 $v_7,e_8,v_1,e_1,v_2,e_2,v_3,e_3,v_4$ 是 $M$ 交错路，但它的终点 $v_4$ 已被 $e_3$ 饱和，所以不是增广路；再接上 $e_4$ 走到 $v_5$，两端 $v_7$、$v_5$ 都未饱和，才是增广路。还要注意「非平凡」三个字：只含一个顶点的路不算增广路。',
      requires: ['sec-5-1#def-matching'],
      source: { tag: 'textbook', page: 59, bookRef: '定义（印刷页 59，正文行内定义，无编号）' },
    },
    {
      kind: 'theorem',
      id: 'thm-5-1',
      label: '定理 5.1（贝尔热定理）',
      problem: '不比较边数、只看结构：怎么判定一个匹配已经是最大的？',
      statement:
        '对于图 $G=\\langle V,E\\rangle$ 和匹配 $M\\subseteq E$，$M$ 是最大匹配当且仅当 $G$ 不含 $M$ 增广路。',
      idea: '必要性用一次翻转就能证明。充分性把两份名单重叠，若另一份配得更多，差额必定来自某一条首尾都有新搭档的奇数长路。',
      proof: [
        {
          text: '（⇐）设 $G$ 不含 $M$ 增广路，反设 $M$ 不是最大匹配，则存在匹配 $M\'$ 使 $|M\'|>|M|$。',
          basis: '最大匹配的定义',
        },
        {
          text: '在 $M\\triangle M^{\\prime}$ 的边导出子图中，每点至多有一条来自 $M$ 的边和一条来自 $M^{\\prime}$ 的边，因此度为 $1$ 或 $2$。由于两种边交替出现，每个连通分支恰由一条路或一个偶圈组成。',
          basis: '思考题 5.7（两个匹配的对称差的结构）',
        },
        {
          text: '因为 $|M\'|>|M|$，$M\\triangle M\'$ 中属于 $M\'$ 的边比属于 $M$ 的边多，所以至少有一个分支里 $M\'$ 的边比 $M$ 的边多。偶圈上两者一样多，所以这个分支是一条路，并且它的两条端边都属于 $M\'$。',
        },
        {
          text: '看这条路的任一端点 $u$。若 $u$ 还关联一条 $M$ 边，这条边若留在对称差中，$u$ 就不再是端点。若被抵消，它也属于 $M^{\\prime}$，和端点上的新边冲突。因此两端都未被 $M$ 饱和。这条交错路恰为 $M$ 增广路，与假设矛盾。',
          basis: 'M 增广路的定义',
        },
        {
          text: '（⇒）设 $M$ 是最大匹配。若 $G$ 中存在 $M$ 增广路 $P$，由 [[sec-5-1#lem-augment|沿增广路翻转的引理]]，$M\\triangle E(P)$ 是比 $M$ 多一条边的匹配，与 $M$ 最大矛盾。',
          basis: '补充引理（沿增广路翻转）',
        },
      ],
      proofSource: { tag: 'supplement' },
      logicalForm: '充要',
      figure: {
        graph: G52A,
        marks: {
          vertices: { v7: ['path'], v5: ['path'] },
          edges: {
            'v1-v2': ['matched'],
            'v3-v4': ['matched'],
            'v1-v7': ['path'],
            'v2-v3': ['path'],
            'v4-v5': ['path'],
          },
        },
        caption: '教材印刷页 59 的例子：M = {e1, e3}，路 v7–v1–v2–v3–v4–v5 是一条 M 增广路',
      },
      source: { tag: 'textbook', page: 59, bookRef: '定理 5.1' },
    },
    {
      kind: 'theorem',
      id: 'lem-augment',
      label: '补充引理：沿增广路翻转（无教材编号）',
      problem: '找到一条增广路之后，为什么「翻转」就能得到一个更大的匹配，而且恰好大 1？',
      statement:
        '设 $M$ 是图 $G$ 的匹配，$P$ 是一条 $M$ 增广路，$E(P)$ 是 $P$ 经过的边的集合。则 $M\\triangle E(P)$ 仍是 $G$ 的匹配，且 $|M\\triangle E(P)|=|M|+1$。',
      idea: '增广路的边数是奇数，两端都未被 $M$ 饱和；路径上的边「非匹配边、匹配边」交替，首尾两条都是非匹配边，所以非匹配边比匹配边恰好多 1 条。',
      proof: [
        {
          text: '设 $P=v_0v_1\\dots v_k$。因为 $P$ 是 $M$ 交错路且首尾两条边都不是匹配边，所以 $k$ 是奇数，路径上有 $(k+1)/2$ 条非匹配边和 $(k-1)/2$ 条匹配边。',
          basis: 'M 增广路的定义',
        },
        {
          text: '翻转后，$P$ 上原来的匹配边被移出、原来的非匹配边被加入，所以 $|M\\triangle E(P)|=|M|-\\frac{k-1}{2}+\\frac{k+1}{2}=|M|+1$。',
        },
        {
          text: '还要验证它仍是匹配：$P$ 内部的顶点 $v_1,\\dots,v_{k-1}$ 在翻转前各关联 $P$ 上的一条匹配边和一条非匹配边，翻转后恰好换成另一条，仍只属于一条匹配边；端点 $v_0$、$v_k$ 原本未被 $M$ 饱和，翻转后各得到一条新边；$P$ 之外的顶点在 $P$ 上没有边，匹配关系不变。',
          basis: '匹配的定义（边两两不相邻）',
        },
        {
          text: '所以翻转后仍是匹配，当前匹配的边数恰好增加 $1$。',
        },
      ],
      proofSource: { tag: 'supplement' },
      source: { tag: 'supplement' },
    },
    {
      kind: 'formula',
      tex: '|M\\triangle E(P)|=|M|-\\frac{k-1}{2}+\\frac{k+1}{2}=|M|+1',
      label: '沿增广路翻转，当前匹配的边数恰好增加 1（路长 k 为奇数）',
    },
    {
      kind: 'lab',
      lab: {
        id: 'lab-5-1-augment',
        kind: 'algo-player',
        title: '② 看增广：沿增广路翻转为什么恰好 +1',
        question:
          '单步播放最大匹配算法。每次翻转时，分别数出撤下和新增的边。切换到「小图」，沿 $5-4-3-6$ 走一遍。虽然这次要改动三条边，当前匹配的大小仍只增加一。',
        graph: G51_SMALL,
        allowed: ALLOWED,
        params: {
          algorithm: 'max-matching',
          variants: [
            { label: '小图（增广路长度 3）', graph: G51_SMALL },
            { label: '图 5.5(a)（非二分图）', graph: G55A },
            { label: '图 5.2(a)（会出现花）', graph: G52A },
            { label: '图 5.1(b)（二分图）', graph: G51B },
          ],
        },
        source: { tag: 'original' },
      },
    },
    {
      kind: 'heading',
      level: 3,
      text: '5.1.2 算法：匈牙利算法与 DFSAP',
      anchor: 'sec-5-1-algo',
    },
    {
      kind: 'p',
      text: '如何找出图中的最大匹配？对于二分图，这个问题可以通过两种不同的算法解决：匈牙利算法，或更高效的霍普克洛夫特-卡普算法；对于非二分图，这个问题可以通过花算法解决。匈牙利算法逐步构造最大匹配，每步利用当前匹配的一条增广路得到一个更大的匹配。',
      source: { tag: 'textbook', page: 60 },
    },
    {
      kind: 'algorithm',
      id: 'algo-5-1',
      label: '算法 5.1 匈牙利算法',
      input: '二分图 $G=\\langle X\\cup Y,E\\rangle$',
      output: '最大匹配 $M$',
      preconditions: [
        '输入必须是**二分图** $G=\\langle X\\cup Y,E\\rangle$，并且已经给出二分划分 $X$、$Y$；对非二分图它可能输出不是最大的匹配（见 [[sec-5-1#fig-5-5a|图 5.5(a)]] 的反例），一般图请改用花算法',
        '若要复现同一组匹配边，需要同时固定选根顺序和各点的邻接表顺序。Python 示例按传入列表的顺序遍历。',
        '初值 $M=\\varnothing$。实现时在每轮开始令 $P$ 为空，表示这一轮尚未找到路。若所有左点都已饱和，第 6 行不会被执行，此时第 10 行应直接退出。',
      ],
      invariant:
        '每轮结束时 $M$ 都是合法匹配。每次成功增广使 $|M|$ 恰好增加 $1$。最后一轮没有增广，$M$ 保持不变，此时它已经最大。',
      pseudocode: HUNGARIAN_PSEUDOCODE,
      correctness:
        '见 [[sec-5-1#thm-5-2|定理 5.2]]：算法结束时不存在 $M$ 增广路，由贝尔热定理即得 $M$ 最大。第 8 行的对称差 $\\triangle$ 就是「沿增广路翻转」。',
      complexity:
        '对于阶为 $n$、边数为 $m$ 的图，do-while 循环的轮数为 $O(n)$；每轮 do-while 循环的时间复杂度为 $O(n+m)$，和 DFS 算法相同。因此，该算法的时间复杂度为 $O(n(n+m))$。',
      storage: '邻接表；每个顶点记录 visited 属性以及是否被 $M$ 饱和。',
      python: HUNGARIAN_PYTHON,
      lab: 'lab-5-1-bipartite',
      source: { tag: 'textbook', page: 60, bookRef: '算法 5.1' },
    },
    {
      kind: 'p',
      text: 'DFSAP 算法从图中的一个指定顶点 $u$ 出发，按 DFS 的方式有序地遍历图，并返回一条找到的 $M$ 增广路，或返回 null 表示未找到。相比于算法 2.1 所示的 DFS 算法，DFSAP 算法的第一项扩展是限制了可访问的邻点，使 DFS 树中以根顶点为起点的每条路都是 $M$ 交错路（第 6 行）。DFSAP 算法的第二项扩展是：若非根顶点 $u$ 未被 $M$ 饱和（第 2 行），则 DFS 树中从根顶点到 $u$ 的 $M$ 交错路是 $M$ 增广路，算法返回这条路（第 3 行）。',
      source: { tag: 'textbook', page: 61 },
    },
    {
      kind: 'algorithm',
      id: 'algo-5-2',
      label: '算法 5.2 DFSAP',
      input: '图 $G=\\langle X\\cup Y,E\\rangle$，顶点 $u$，匹配 $M$',
      output: '一条 $M$ 增广路（顶点序列），或 null',
      preconditions: [
        '最外层从未访问且未被 $M$ 饱和的根 $r\\in X$ 出发，递归调用时的当前点 $u$ 可以是已饱和点。匹配 $M$ 在整次搜索中固定。',
        '第 2 行的根指本次 DFS 树的起点 $r$，递归下探时不变。要求当前点不同于根，才能排除零长的平凡路。',
        '第 6 行只需检查新边。根处先走非匹配边，之后交替。在二分图上，从 $X$ 侧未饱和根出发，这正好等价于从 $X$ 走非匹配边、从 $Y$ 走匹配边。',
      ],
      invariant:
        '进入递归并压入当前点后，path 记录根到当前点的简单交错路。分支失败时弹出当前点，保留访问标记。成功时返回路径副本。',
      pseudocode: DFSAP_PSEUDOCODE,
      correctness:
        '第 2、3 行确认到达另一个未饱和点，第 6 行保证交错，得到的路可以增广。在二分图上，把非匹配边定向为 $X\\to Y$、匹配边定向为 $Y\\to X$，最外层返回空表示从根不能到达空闲右点。下方 Python 用图 5.5(a) 示范超出二分图条件时的失败。',
      complexity: '一次调用的时间复杂度为 $O(n+m)$，和 DFS 算法相同。',
      storage: '邻接表；每个顶点的 visited 属性；递归栈上维护的 path 数组。',
      python: DFSAP_PYTHON,
      source: { tag: 'textbook', page: 61, bookRef: '算法 5.2' },
    },
    {
      kind: 'example',
      id: 'ex-5-1-hungarian',
      label: '例 5.1（教材图 5.3 的运行过程）',
      text: '图 5.1(b) 的右侧只有三项任务。选择 $\\{e_1,e_4,e_6\\}$ 或 $\\{e_2,e_5,e_7\\}$ 都能完成三项，所以这两组匹配都最大。教材图 5.3 按第一种输出演示四轮搜索，过程见下表。',
      graph: G51B,
      marks: {
        edges: {
          'v1-v2': ['matched'],
          'v3-v4': ['matched'],
          'v5-v6': ['matched'],
        },
      },
      source: { tag: 'textbook', page: 61, bookRef: '例（印刷页 61）；运行过程见图 5.3（印刷页 62）' },
    },
    {
      kind: 'table',
      caption: '教材图 5.3（印刷页 62）读出的四轮 do-while 循环：粗实线为匹配 M，实线为增广路 P 经过的边',
      headers: ['轮次', '本轮开始前的 M', '本轮找到的增广路 P', '翻转后的 M'],
      rows: [
        ['第 1 轮', '$\\emptyset$', '$v_3,e_4,v_4$', '$\\{e_4\\}$'],
        ['第 2 轮', '$\\{e_4\\}$', '$v_5,e_5,v_4,e_4,v_3,e_2,v_2$', '$\\{e_2,e_5\\}$'],
        ['第 3 轮', '$\\{e_2,e_5\\}$', '$v_1,e_1,v_2,e_2,v_3,e_4,v_4,e_5,v_5,e_6,v_6$', '$\\{e_1,e_4,e_6\\}$'],
        ['第 4 轮', '$\\{e_1,e_4,e_6\\}$', '不存在', '算法结束，输出 $\\{e_1,e_4,e_6\\}$'],
      ],
      source: { tag: 'textbook', page: 62, bookRef: '图 5.3' },
    },
    {
      kind: 'p',
      text: '在算法 5.1 的 Python 示例中，按 $v_1,v_3,v_5,v_7$ 依次选根，前三次成功分别得到长度为 $1$ 的增广路 $v_1v_2,v_3v_4,v_5v_6$，第四次搜索失败。对照上表可见，访问顺序会影响中间路线和最终选边。只要每轮成功恰好增广一次，最后再检查一次，最大匹配有 $k$ 条边就总共运行 $k+1$ 轮。',
      source: { tag: 'supplement' },
    },
    {
      kind: 'theorem',
      id: 'thm-5-2',
      label: '定理 5.2',
      problem: '匈牙利算法会不会「提前停手」，输出一个并不是最大的匹配？',
      statement: '匈牙利算法输出的集合 $M$ 是图 $G$ 的最大匹配。',
      idea: '先确认每轮成功后匹配仍然合法。再将交错搜索看作 [[sec-7-3|有向可达性]] 问题，说明最后一轮确实检查了全部增广机会。',
      proof: [
        {
          text: '（准备）设 $P$ 是二分图 $G=\\langle X\\cup Y,E\\rangle$ 中的一条 $M$ 增广路。$P$ 的边数是奇数，顶点在 $X$、$Y$ 之间交替出现，所以它的两个端点一个在 $X$、一个在 $Y$。',
          basis: '二分图的每条边都横跨 X 与 Y；增广路的边数是奇数',
        },
        {
          text: '从空匹配起，每找到一条增广路，沿路翻转仍得到匹配，并使边数增加 $1$。总共至多成功 $\\min(|X|,|Y|)$ 次，最后一轮失败时匹配不变。',
          basis: '沿增广路翻转的引理及匹配大小的上界',
        },
        {
          text: '设算法结束时的匹配为 $M$，反设 $M$ 不是最大匹配。由 [[sec-5-1#thm-5-1|定理 5.1]]，$G$ 中存在 $M$ 增广路 $P$，由第 1 步可设它的端点 $r\\in X$。',
          basis: '贝尔热定理',
        },
        {
          text: '最后一轮固定匹配 $M$。非匹配边定向为 $X\\to Y$，匹配边定向为 $Y\\to X$。从未饱和左点出发的交错路恰对应沿箭头走的路。所有未饱和左点都没有入弧，所以根 $r$ 不会被其他根提前访问。',
          basis: '算法 5.1 第 4~10 行',
        },
        {
          text: '本轮所有搜索均失败，已访问区域的每条出弧都检查过，弧头也必在该区域内。因此这个区域包含从 $r$ 可达的所有点。若其中有未饱和右点，DFSAP 在到达它时就会返回增广路，矛盾。',
          basis: '算法 5.2 第 2~3、6 行',
        },
        {
          text: '这与「存在以 $r$ 为端点的 $M$ 增广路」矛盾。所以 $G$ 不含 $M$ 增广路，$M$ 是最大匹配。',
          basis: '定理 5.1',
        },
      ],
      proofSource: { tag: 'supplement' },
      logicalForm: '充分',
      necessity:
        '同一轮的各个根可以共用 visited，因为失败搜索已经查清了那片区域，没有可达的空闲右点。沿路翻转后匹配边和非匹配边互换，相应箭头倒转，下一轮必须重置标记。',
      source: { tag: 'textbook', page: 61, bookRef: '定理 5.2' },
    },
    {
      kind: 'p',
      text: '对于阶为 $n$、边数为 $m$ 的图，匈牙利算法 do-while 循环的轮数为 $O(n)$；每轮 do-while 循环的时间复杂度为 $O(n+m)$，和 DFS 算法相同。因此，该算法的时间复杂度为 $O(n(n+m))$。',
      source: { tag: 'textbook', page: 61 },
    },
    {
      kind: 'heading',
      level: 3,
      text: '霍普克洛夫特-卡普算法',
      anchor: 'sec-5-1-hk',
    },
    {
      kind: 'p',
      text: '霍普克洛夫特-卡普算法用扩展的 BFS 寻找最短增广路，每轮尝试同时找出多条可以一起翻转的增广路，从而减少搜索轮数。',
      source: { tag: 'textbook', page: 63 },
    },
    {
      kind: 'p',
      text: '把 [[sec-2-3|BFS 的分层]] 想成从所有空闲左点同时发出的波。水波只能沿交错规则允许的方向传播。第一次碰到空闲右点时，记下这一层的深度，继续收集同层的其他终点。再从这些终点倒着走，每轮尽量多找几条互不抢人的最短路线。单轮最坏时间仍为 $O(n+m)$，总时间的改进来自轮数的上界。',
      source: { tag: 'supplement' },
    },
    {
      kind: 'algorithm',
      id: 'algo-5-3',
      label: '算法 5.3 霍普克洛夫特-卡普算法',
      input: '二分图 $G=\\langle X\\cup Y,E\\rangle$',
      output: '最大匹配 $M$',
      preconditions: [
        '输入为已划分两侧的二分图，初始匹配 $M=\\varnothing$。',
        '调用 HKInit 与 HKBFS 分层，再由 HKPaths 从最短层沿交错边倒推。教材未列 HKPaths 的伪代码，Python 示例补出了一种实现。',
        '每轮选择一组点不交的最短增广路，直到不能再添加一条。可以按固定顺序贪心选取，无须求出条数最多的那一组。',
      ],
      invariant:
        '每轮 do-while 循环结束时 $M$ 仍是合法匹配；$\\mathcal{P}$ 中的增广路两两不经过相同顶点，所以它们可以互不干扰地与 $M$ 计算对称差，一轮里 $|M|$ 的增幅可能超过 1。',
      pseudocode: HK_PSEUDOCODE,
      correctness:
        '若有增广路，分层搜索一定能到达至少一个空闲右点。沿层次反向找路，至少能找出一条最短增广路。各条路点不交，所以同时翻转仍是匹配，大小增加 $|\\mathcal P|$。当本轮没有这样的路时，由贝尔热定理，匹配已最大。',
      complexity:
        '每轮只需 $O(n+m)$。反向搜索沿层数严格递减的边行走，将选中和已查明走不通的点都封住。其余点只会减少，失败的分支不会重新变通，可避免重复扫描。由 [[thm-5-3|定理 5.3]] 与 [[thm-5-4|定理 5.4]]，总时间为 $O(\\sqrt n(n+m))$。',
      storage: '邻接表；每个顶点的 visited 属性与 d 属性；队列 $Q$；增广路的集合 $\\mathcal{P}$。',
      python: HK_PYTHON,
      source: { tag: 'textbook', page: 63, bookRef: '算法 5.3' },
    },
    {
      kind: 'p',
      text: 'HKInit 算法伪代码如算法 5.4 所示。相比于算法 2.3 所示的 BFS 算法，HKInit 算法同时从顶点子集 $X$ 中所有未被匹配 $M$ 饱和的顶点 $u$ 出发（第 2~5 行）。相应地，顶点集 $X\\cup Y$ 中每个顶点的 d 属性的含义也有所扩展：表示该顶点和所有出发点 $u$ 间的最短的 $M$ 交错路的长度。',
      source: {
        tag: 'textbook',
        page: 63,
        errata: '原书此处印的是「最短距离」，按勘误表（第 63 页倒数第 5 行）改为「最短的 M 交错路的长度」',
      },
    },
    {
      kind: 'algorithm',
      id: 'algo-5-4',
      label: '算法 5.4 HKInit',
      input: '二分图 $G=\\langle X\\cup Y,E\\rangle$，匹配 $M$',
      output: '队列 $Q$（同时初始化每个顶点的 visited 与 d 属性）',
      preconditions: [
        '输入必须是二分图，且已给出二分划分 $X$、$Y$',
        '队列 $Q$ 初值为空；第 8 行的 $\\infty$ 在实现里用一个足够大的数或 -1 表示',
      ],
      invariant:
        '返回的 $Q$ 恰好是 $X$ 中所有未被 $M$ 饱和的顶点，这些顶点的 visited 为 true、d 为 0；其余顶点的 visited 为 false、d 为 $\\infty$。',
      pseudocode: HKINIT_PSEUDOCODE,
      correctness:
        '第 2~5 行把全部「出发点」入队并置 d=0，第 6~8 行把其余顶点置为未访问、距离无穷，这正是多源 BFS 的标准初始化。',
      complexity: '$O(n)$。',
      storage: '邻接表；每个顶点的 visited 与 d 属性；队列 $Q$。',
      python: HKINIT_PYTHON,
      source: { tag: 'textbook', page: 64, bookRef: '算法 5.4' },
    },
    {
      kind: 'p',
      text: 'HKBFS 算法沿用了 DFSAP 算法对 DFS 算法的两项扩展：限制了可访问的邻点（第 10 行）；将未被匹配 $M$ 饱和的非根顶点 $v$ 作为 $M$ 增广路的终点（第 5 行）。与 DFSAP 算法不同的是，HKBFS 算法并不立刻返回 BFS 树中从根顶点到 $v$ 的 $M$ 增广路，而是先用集合 $Y\'$ 存储这些终点 $v$（第 6 行）。HKBFS 算法的第三项扩展是有可能提前中止 BFS：引入初值为 $\\infty$ 的整数型变量 $d\'$，表示被访问的首个未被 $M$ 饱和的非根顶点的 d 属性值（第 7 行），即最短的 $M$ 增广路的长度；在访问 d 属性值不超过 $d\'$ 的所有顶点后，不再访问 d 属性值更大的顶点，算法提前中止（第 3~4 行）。最终，$Y\'$ 存储所有 d 属性值为 $d\'$ 的未被 $M$ 饱和的非根顶点。',
      source: { tag: 'textbook', page: 64 },
    },
    {
      kind: 'algorithm',
      id: 'algo-5-5',
      label: '算法 5.5 HKBFS',
      input: '二分图 $G=\\langle X\\cup Y,E\\rangle$，匹配 $M$，队列 $Q$（由 HKInit 返回）',
      output: '顶点子集 $Y\'$，即所有 d 属性值为 $d\'$ 的未被 $M$ 饱和的非根顶点',
      preconditions: [
        '输入必须是二分图',
        '先运行 HKInit 初始化 $Q$、$d$ 和 visited。每次调用 HKBFS 时，令 $Y^{\\prime}=\\varnothing$、$d^{\\prime}=\\infty$。Python 用 $-1$ 表示尚无有限值。',
        '第 3 行的比较是**严格大于**：只有 $v.d>d\'$ 时才中止 while 循环',
      ],
      invariant:
        '队列中的顶点按 d 属性值不减的顺序出队；一旦出现 d 属性值超过 $d\'$ 的顶点，BFS 立即中止，所以最终 $Y\'$ 中所有顶点的 d 属性值都等于同一个 $d\'$。',
      pseudocode: HKBFS_PSEUDOCODE,
      correctness:
        '第 5~7 行保证 $Y\'$ 只收集未被 $M$ 饱和的非根顶点；第 9~13 行保证 BFS 树中从根顶点到 $w$ 的路是 $M$ 交错路；第 3~4 行保证只保留最短的那一层。',
      complexity: '$O(n+m)$。',
      storage: '邻接表；每个顶点的 visited 与 d 属性；队列 $Q$；集合 $Y\'$。',
      python: HKBFS_PYTHON,
      source: { tag: 'textbook', page: 64, bookRef: '算法 5.5' },
    },
    {
      kind: 'p',
      text: 'HKPaths 算法的伪代码较简单，教材这里略去。该算法相继从集合 $Y\'$ 中的每个顶点出发，沿顶点 d 属性值递减的方向，找出并返回极多的一组 $M$ 增广路 $\\mathcal{P}$，满足这些增广路不经过相同顶点，即之后找到的增广路不允许经过先找到的增广路经过的顶点。由于这组 $M$ 增广路不经过相同顶点，它们经过的边的集合可以互不干扰地和匹配 $M$ 计算对称差，因此，霍普克洛夫特-卡普算法每轮 do-while 循环中 $M$ 的规模增幅有可能超过 1。',
      source: { tag: 'textbook', page: 65 },
    },
    {
      kind: 'callout',
      tone: 'tip',
      title: '为什么同一张图有时一轮就能增广三次',
      text: '图 5.4 第一轮先取 $e_2,e_6$，空闲的 $v_1,v_7$ 都连不到唯一剩下的空任务 $v_4$，已经加不进第三条单边路。下一轮就要靠三步换人。Python 示例换一种顺序，第一轮取 $e_1,e_4,e_6$，一次就配成三对。两种选择都符合算法。示例中的 rounds 仅记成功轮，教材还数最后一次空搜索。',
    },
    {
      kind: 'table',
      caption: '教材图 5.4（印刷页 65）读出的三轮 do-while 循环：灰色顶点为队列 Q，黑色顶点为 Y′，细实线为 𝒫 中的增广路经过的边',
      headers: ['轮次', '本轮开始前的 M', '初始队列 Q', 'Y′', '𝒫', '翻转后的 M'],
      rows: [
        [
          '第 1 轮',
          '$\\emptyset$',
          '$v_1,v_3,v_5,v_7$',
          '$v_2,v_4,v_6$',
          '$v_3,e_2,v_2$ 与 $v_5,e_6,v_6$',
          '$\\{e_2,e_6\\}$',
        ],
        [
          '第 2 轮',
          '$\\{e_2,e_6\\}$',
          '$v_1,v_7$',
          '$v_4$',
          '$v_1,e_1,v_2,e_2,v_3,e_4,v_4$',
          '$\\{e_1,e_4,e_6\\}$',
        ],
        [
          '第 3 轮',
          '$\\{e_1,e_4,e_6\\}$',
          '$v_7$',
          '空',
          '空集',
          '算法结束，输出 $\\{e_1,e_4,e_6\\}$',
        ],
      ],
      source: { tag: 'textbook', page: 65, bookRef: '图 5.4' },
    },
    {
      kind: 'theorem',
      id: 'thm-5-3',
      label: '定理 5.3',
      problem: '一轮只挑到一组不能再扩充的最短增广路。翻转后，下一轮为什么连一条同样短的路也找不到？',
      statement: '随着 do-while 循环轮数的增加，变量 $d\'$ 的值严格单调增。',
      idea: '假设下一轮又找到一条不长于本轮最短长度的路。把两轮合在一起数改动的边，会发现这条新路只能和本轮选出的路完全错开，那它本来就能加入本轮。',
      proof: [
        {
          text: '本轮开始时匹配为 $M$，最短增广路长为 $d$，选出 $k$ 条点不交的最短增广路 $P_1,\\ldots,P_k$。沿它们翻转得到 $N$，有 $|N|=|M|+k$。若已经没有增广路，下一轮记为 $\\infty$，结论成立。',
        },
        {
          text: '反设存在长度不超过 $d$ 的 $N$ 增广路 $Q$。再翻转一次得到 $L$，于是 $|L|-|M|=k+1$。在 $M\\triangle L$ 的边导出子图中，偶圈和偶数长路的差额为零，每条奇数长路至多贡献一条正差额。因此至少有 $k+1$ 条首尾都是 $L$ 边的奇数长路。',
          basis: '[[thm-5-1|贝尔热定理]] 证明中的对称差分解',
        },
        {
          text: '这些路都是 $M$ 增广路，每条至少有 $d$ 条边，所以 $(k+1)d\\le |M\\triangle L|$。而两次翻转总共只动了 $kd+|E(Q)|\\le(k+1)d$ 条边，重复翻转的还会抵消。要使两边相等，$Q$ 必须恰长 $d$，且与各 $P_i$ 没有共同边。',
        },
        {
          text: '也不能共用顶点。各 $P_i$ 上的点在 $N$ 中都由路内的边匹配。如果 $Q$ 经过其中一个点，该点必是 $Q$ 的内点，$Q$ 就必须用它在 $N$ 中的那条匹配边，从而出现共同边。',
        },
        {
          text: '既然 $Q$ 和各 $P_i$ 完全错开，它在本轮翻转以前也是一条长度为 $d$ 的 $M$ 增广路，原先就能一起选入。这与本轮已经选到无法再添加的条件矛盾。因此下一轮的最短长度严格增大。',
        },
      ],
      proofSource: { tag: 'supplement' },
      source: { tag: 'textbook', page: 66, bookRef: '定理 5.3' },
    },
    {
      kind: 'theorem',
      id: 'thm-5-4',
      label: '定理 5.4',
      problem: '变量 $d\'$ 一共能取多少种值？',
      statement:
        '对于阶为 $n$ 的图，所有 do-while 循环的变量 $d\'$ 有至多 $2\\left\\lfloor\\sqrt{\\dfrac{n}{2}}\\right\\rfloor+2$ 种值。',
      idea: '把成功轮分成两段。路短时，可取的奇数长度很少。路长时，与最大匹配相比，每差一条边都要占用一长串顶点，所以剩下能增加的边数很少。',
      proof: [
        {
          text: '令 $t=\\lfloor\\sqrt{n/2}\\rfloor$。增广路长为奇数，且由 [[thm-5-3|定理 5.3]] 知最短长度严格递增。在最短长度不超过 $2t+1$ 的阶段，候选值只有 $1,3,\\ldots,2t+1$，至多 $t+1$ 轮。',
        },
        {
          text: '若还有成功轮，取第一轮最短长度超过 $2t+1$ 时的匹配 $M$。令 $M^*$ 为最大匹配，差额为 $r=|M^*|-|M|$。由对称差分解，$M\\triangle M^*$ 至少包含 $r$ 条点不交的 $M$ 增广路。',
          basis: '每个分支至多贡献一条正差额，贡献正差额的分支本身就是增广路。',
        },
        {
          text: '每条这样的路都至少占用 $2(t+1)$ 个顶点，故 $2(t+1)r\\le n$。由 $n<2(t+1)^2$，得 $r<t+1$，即 $r\\le t$。每个成功轮至少增加一条匹配边，从这一轮起至多还需要 $t$ 个成功轮。',
        },
        {
          text: '最后再计入一次未找到增广路的检查，此时 $d^{\\prime}=\\infty$。一共至多 $(t+1)+t+1=2t+2$ 种值。若没有进入长路阶段，这个上界仍成立。',
        },
      ],
      proofSource: { tag: 'supplement' },
      source: { tag: 'textbook', page: 66, bookRef: '定理 5.4' },
    },
    {
      kind: 'callout',
      tone: 'tip',
      title: '怎样记住轮数为什么会降到平方根量级',
      text: '记住「短时数长度，长时数差额」。在图 5.4 里，最短增广路长度依次是 $1,3,\\infty$。很多点从始至终都可能配不上，例如图中有孤立点时。真正随路变长而受限的是当前匹配与最大匹配之间的边数差。两条定理的结论见教材第 66 页，展开的证明由本站补写。',
    },
    {
      kind: 'p',
      text: '因此，对于阶为 $n$、边数为 $m$ 的图，霍普克洛夫特-卡普算法 do-while 循环的轮数为 $O(\\sqrt{n})$；每轮 do-while 循环的时间复杂度为 $O(n+m)$，和匈牙利算法相同。因此，该算法的时间复杂度为 $O(\\sqrt{n}(n+m))$。',
      source: { tag: 'textbook', page: 66 },
    },
    {
      kind: 'heading',
      level: 3,
      text: '3. 花算法：非二分图怎么办',
      anchor: 'sec-5-1-blossom',
    },
    {
      kind: 'p',
      text: '匈牙利算法和霍普克洛夫特-卡普算法只适用于二分图。对于非二分图，这些算法未必能找到最大匹配。例如，对于图 5.5(a) 所示的非二分图，匈牙利算法某轮 do-while 循环结束后得到匹配 $M=\\{e_2,e_4,e_6\\}$，下轮 do-while 循环从未被 $M$ 饱和的顶点 $v_1$ 出发运行 DFSAP 算法。事实上，此时存在 $M$ 增广路 $v_1,v_2,v_3,v_4,v_5,v_6,v_7,v_8$。然而，当从顶点 $v_3$ 对其邻点 $v_4$ 和 $v_7$ 递归调用 DFSAP 算法时，若先访问 $v_7$ 而非 $v_4$，则匈牙利算法本轮 do-while 循环将找不到任何 $M$ 增广路，算法中止并输出的不是最大匹配。',
      source: { tag: 'textbook', page: 66 },
    },
    {
      kind: 'figure',
      id: 'fig-5-5a',
      caption: '图 5.5(a)　非二分图的匹配：粗边 e2、e4、e6 属于 M，v1 与 v8 未被 M 饱和；奇圈 v3–v4–v5–v6–v7–v3 是一个「花」',
      source: { tag: 'textbook', page: 66, bookRef: '图 5.5(a)' },
      graph: G55A,
      marks: {
        vertices: { v1: ['unmatched'], v8: ['unmatched'] },
        edges: {
          'v2-v3': ['matched'],
          'v4-v5': ['matched'],
          'v6-v7': ['matched'],
          'v3-v4': ['path'],
          'v5-v6': ['path'],
          'v3-v7': ['path'],
        },
      },
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: '二分图算法的适用范围（务必记住）',
      text: '从二分图的同一侧出发，到同一点的任意两条交错路长度同奇偶。图 5.5(a) 中，从 $v_1$ 到 $v_7$ 却可以走 $3$ 步或 $6$ 步。前者以非匹配边收尾，无法再走未匹配的 $v_7v_8$，后者恰好可以。若先走前者并标记 $v_7$，后者就可能被错误跳过。花算法能处理这种冲突。',
    },
    {
      kind: 'p',
      text: '花算法通过扩展匈牙利算法的 do-while 循环解决了这个问题，因而可适用于包括非二分图的任意图。注意到上述两条 $M$ 交错路形成一个奇圈 $v_3,v_4,v_5,v_6,v_7,v_3$，称作**花**（blossom）；两条 $M$ 交错路的公共子路 $v_1,v_2,v_3$ 称作**花梗**（stem），花梗的终点 $v_3$ 称作**花托**（base）。经过花梗从花托进入花时，确实难以在两条 $M$ 交错路间做出正确选择。此时，该算法先不做任何选择，而是将花中所有顶点收缩为一个新的顶点 $v_3\'$，如图 5.5(b) 所示，即这些顶点间的边被删除；这些顶点与其他顶点间的边被保留并重新关联到 $v_3\'$。在收缩后的新图上继续访问，当找到 $M$ 增广路后，再把 $v_3\'$ 还原为花，并从花中的两条路里选出能保持交替的那一条。',
      source: { tag: 'textbook', page: 67 },
    },
    {
      kind: 'figure',
      id: 'fig-5-6b',
      caption: '图 5.6(b) 重绘：第 6 轮 do-while 循环从 v1 出发识别出花梗 v1–v2–v3 与花 {v3, v4, v5}（高亮顶点为花内顶点，粗边 e2、e4、e7、e10、e13 为当时的匹配 M）',
      source: { tag: 'textbook', page: 68, bookRef: '图 5.6(b)' },
      graph: G52A,
      marks: {
        vertices: { v3: ['highlight'], v4: ['highlight'], v5: ['highlight'] },
        edges: {
          'v2-v3': ['matched'],
          'v4-v5': ['matched'],
          'v7-v6': ['matched'],
          'v8-v9': ['matched'],
          'v11-v12': ['matched'],
          'v3-v4': ['path'],
          'v3-v5': ['path'],
        },
      },
      note: '高亮的三角形先缩成 $v_3^{\\prime}$。随后 $v_1,v_2,v_3^{\\prime},v_6,v_7,v_1$ 形成外层花，花梗只有根 $v_1$。展开时先恢复外层，再恢复内层，得到增广路 $v_1,v_2,\\ldots,v_{10}$。沿路撤四条、加五条，加上未动的 $v_{11}v_{12}$，恰好配完十二人。',
    },
    {
      kind: 'p',
      text: '对于阶为 $n$、边数为 $m$ 的图，花算法 do-while 循环的轮数为 $O(n)$，和匈牙利算法相同；每轮 do-while 循环中花的收缩和还原可发生 $O(n)$ 次，时间复杂度为 $O(n(n+m))$。因此，该算法的时间复杂度为 $O(n^2(n+m))$。若采用合适的数据结构处理花的收缩，则花算法的时间复杂度可降为 $O(n^3)$。花算法的作者是埃德蒙兹（Jack Robert Edmonds），1934 年出生于美国。',
      source: { tag: 'textbook', page: 67 },
    },
    {
      kind: 'lab',
      lab: {
        id: 'lab-5-1-compare',
        kind: 'compare-runs',
        title: '③ 对照：极大匹配 vs 最大匹配',
        question:
          '在同一张小图上并排跑两个算法：贪心得到极大匹配，带花树得到最大匹配。观察贪心为什么只选到 2 条边，而最大匹配有 3 条——差别就在于那条长度为 3 的增广路 5–4–3–6。',
        graph: G51_SMALL,
        allowed: ALLOWED,
        params: { algorithms: ['maximal-matching', 'max-matching'] },
        source: { tag: 'original' },
      },
    },
    {
      kind: 'lab',
      lab: {
        id: 'lab-5-1-bipartite',
        kind: 'algo-player',
        title: '④ 适用范围：二分图算法遇到奇圈会怎样',
        question:
          '先在图 5.1(b) 上看二染色和增广过程，再切换到图 5.5(a) 与图 5.2(a)，找出阻止二染色的奇圈。动画会先检查二分性，遇到奇圈便停止。要观察忽略前提会怎样，请比较 [[algo-5-2|DFSAP 的两次试跑]]。',
        graph: G51B,
        allowed: ALLOWED,
        params: {
          algorithm: 'bipartite-matching',
          variants: [
            { label: '图 5.1(b)（二分图）', graph: G51B },
            { label: '图 5.5(a)（有奇圈）', graph: G55A },
            { label: '图 5.2(a)（有奇圈）', graph: G52A },
            { label: '小图（二分图）', graph: G51_SMALL },
          ],
        },
        source: { tag: 'original' },
      },
    },
    {
      kind: 'heading',
      level: 3,
      text: '本节练习',
      anchor: 'sec-5-1-ex',
    },
    {
      kind: 'exercise',
      exercise: {
        id: 'ex-5-1-a',
        kind: 'understand',
        level: 2,
        prompt: '关于匹配、极大匹配、最大匹配与增广路，下列哪些说法正确？（可多选）',
        multi: true,
        options: [
          {
            text: '极大匹配一定不是最大匹配',
            correct: false,
            explain:
              '不对。最大匹配当然也是极大的：图 5.2(a) 上的 {e1, e3, e6, e9, e11, e13} 既是最大匹配，也是极大匹配。',
          },
          {
            text: '若 M 是最大匹配，则 G 中不存在 M 增广路',
            correct: true,
            explain: '正确：这正是贝尔热定理（定理 5.1）的必要性方向。',
          },
          {
            text: '沿一条 M 增广路翻转后，当前匹配的边数恰好增加 1',
            correct: true,
            explain:
              '正确：增广路的长度是奇数，首尾两条都是非匹配边，所以路径上非匹配边比匹配边恰好多 1 条。',
          },
          {
            text: '任何极大匹配的大小都至少是最大匹配大小的一半',
            correct: true,
            explain:
              '正确。设 M 极大、M* 最大：M* 的每条边至少有一个端点被 M 饱和（否则它可以加入 M），而 M 的每条边只有两个端点、每个端点至多属于 M* 的一条边，所以 |M*| ≤ 2|M|。',
          },
          {
            text: '只要图中存在奇圈，匈牙利算法就一定输出不了最大匹配',
            correct: false,
            explain:
              '不对。奇圈只是让 DFS 可能选错交错路；教材图 5.5(a) 的反例说明的是「可能」出错，而不是「一定」出错。但二分图算法对非二分图没有正确性保证，正确做法是改用花算法。',
          },
        ],
        hints: [
          '先把「极大」和「最大」的定义各写一遍，再逐条对照。',
          '第 4 条可以数端点：极大匹配把最大匹配的每条边都「挡住」了。',
        ],
        solution:
          '正确的是第 2、3、4 条。极大匹配只保证加不进边，不保证边数最多；增广路翻转净增 1；极大匹配与最大匹配的大小至多差一倍。',
        source: { tag: 'original' },
      },
    },
    {
      kind: 'exercise',
      exercise: {
        id: 'ex-5-1-b',
        kind: 'derive',
        level: 2,
        prompt:
          '在下图上从空匹配出发，先把边 1–2 和 3–4 选入匹配，此时 $|M|=2$。路 5, 4, 3, 6 是一条 $M$ 增广路。沿它翻转之后，当前匹配的边数 $|M|$ 是多少？请输入一个整数。',
        graph: G51_SMALL,
        validator: 'number',
        validatorParams: { expect: 3 },
        hints: [
          '增广路上的三条边依次是 4–5（非匹配边）、3–4（匹配边）、3–6（非匹配边）。',
          '翻转就是移出路径上的匹配边、加入路径上的非匹配边：移出 1 条、加入 2 条。',
        ],
        solution:
          '翻转后 $M=\\{1\\text{-}2,\\ 4\\text{-}5,\\ 3\\text{-}6\\}$，$|M|=3$。这也是这张图的最大匹配：6 个顶点全部被饱和。',
        source: { tag: 'original' },
      },
    },
    {
      kind: 'exercise',
      exercise: {
        id: 'ex-5-1-c',
        kind: 'transfer',
        level: 3,
        prompt:
          '把匈牙利算法（算法 5.1）直接套到下图（图 5.5(a)）上：设某轮结束后 $M=\\{e_2,e_4,e_6\\}$，下一轮从未被饱和的顶点 $v_1$ 出发运行 DFSAP。若 DFSAP 在 $v_3$ 处**先访问** $v_7$（而不是先访问 $v_4$），本轮会得到什么结果？',
        graph: G55A,
        options: [
          {
            text: '找到增广路 v1, v2, v3, v7, v8，翻转后当前匹配的边数变为 4',
            correct: false,
            explain:
              '不对。$v_1,v_2,v_3,v_7,v_8$ 中最后两条边 $v_3v_7$ 与 $v_7v_8$ 都不是匹配边，它不是 $M$ 交错路。',
          },
          {
            text: '找不到任何 M 增广路，算法中止并输出 M = {e2, e4, e6}，它不是最大匹配',
            correct: true,
            explain:
              '正确。教材印刷页 66 明确给出这个结论：此时其实存在增广路 v1, v2, v3, v4, v5, v6, v7, v8，但 DFS 先走了 v3, v7 这条交错路；回溯时 visited 不会撤销，v4 已经在探索 v7 的子树时被标记过，回到 v3 时已经走不到它，于是本轮一条增广路也找不到。',
          },
          {
            text: '找到增广路 v1, v2, v3, v4, v5, v6, v7, v8，翻转后得到 {e1, e3, e5, e7}',
            correct: false,
            explain: '不对。这条增广路确实存在，但只有先访问 v4 时 DFSAP 才会走到它；先访问 v7 就会走进死路。',
          },
          {
            text: '算法会报告图不是二分图并终止',
            correct: false,
            explain:
              '不对。匈牙利算法的伪代码里没有二染色检查，它会照常运行并输出一个不是最大的匹配；「先检查二分性」是本站实验实现的做法。',
          },
        ],
        hints: [
          '先把 $M=\\{e_2,e_4,e_6\\}$ 标到图上：它饱和了 v2 到 v7，只留下 v1、v8 未饱和。',
          '从 v3 先走 v7 后，只能依次沿匹配边 v7–v6、非匹配边 v6–v5、匹配边 v5–v4 走到 v4。此时 v3 已访问，不能继续走。',
        ],
        solution:
          '选第 2 条。正确的做法是改用花算法：它遇到这种「两条交错路构成奇圈」的情况时，会先把花收缩成一个超顶点，等找到增广路再还原，从而不会选错。',
        source: { tag: 'original' },
      },
    },
    {
      kind: 'heading',
      level: 3,
      text: '复习卡',
      anchor: 'sec-5-1-cards',
    },
    {
      kind: 'cards',
      cards: [
        {
          id: 'card-5-1-1',
          front: '「极大匹配」和「最大匹配」差在哪里？',
          back: '极大匹配：不是任何匹配的真子集，也就是再也加不进边。最大匹配：边数最多。极大不一定是最大：图 5.2(a) 上 $\\{e_5,e_8,e_{10},e_{12}\\}$ 是极大匹配，只有 4 条边；最大匹配有 6 条。',
          oneLine: '极大是「加不进去了」，最大是「不可能更多了」。',
          tags: ['匹配', '易错'],
        },
        {
          id: 'card-5-1-2',
          front: '贝尔热定理（定理 5.1）说了什么？',
          back: '$M$ 是最大匹配，当且仅当 $G$ 不含 $M$ 增广路。这是所有增广路算法的正确性依据。',
          oneLine: '若能确认图中没有增广路，就能断定当前匹配已最大。',
          tags: ['定理', '增广路'],
        },
        {
          id: 'card-5-1-3',
          front: '沿一条 M 增广路翻转，为什么当前匹配恰好多一条边？',
          back: '增广路是奇数长，首尾都是非匹配边，路上非匹配边恰好多一条。翻转只调换这条路上各边的选取状态，所以净增一条。',
          oneLine: '奇数长度 + 首尾非匹配 ⇒ 非匹配边恰好多 1 条。',
          tags: ['增广路', '证明'],
        },
      ],
    },
    {
      kind: 'errata',
      items: [
        {
          page: 63,
          location: '倒数第 5 行，HKInit 算法说明段末句',
          applicable: true,
          printed: '……表示该顶点和所有出发点 u 间的最短距离。',
          corrected: '……表示该顶点和所有出发点 u 间的最短的 M 交错路的长度。',
          affects: ['本节算法 5.4 上方的说明段', '算法 5.4 的 d 属性含义'],
          status: 'verified',
        },
      ],
    },
  ],
  labs: ['lab-5-1-select', 'lab-5-1-augment', 'lab-5-1-compare', 'lab-5-1-bipartite'],
  exercises: ['ex-5-1-a', 'ex-5-1-b', 'ex-5-1-c'],
  cards: ['card-5-1-1', 'card-5-1-2', 'card-5-1-3'],
  requires: ['sec-2-1', 'sec-2-3', 'sec-3-2'],
  usedBy: ['sec-5-2', 'sec-7-5', 'sec-8-1', 'sec-9-1'],
  terms: [
    { zh: '匹配', en: 'matching' },
    { zh: '饱和', en: 'saturated', aliases: ['已匹配', 'matched'] },
    { zh: '极大匹配', en: 'maximal matching' },
    { zh: '最大匹配', en: 'maximum matching' },
    { zh: 'M 交错路', en: 'alternating path' },
    { zh: 'M 增广路', en: 'augmenting path' },
    { zh: '贝尔热定理', en: "Berge's theorem", aliases: ['定理 5.1'] },
    { zh: '匈牙利算法', en: 'Hungarian algorithm', aliases: ['算法 5.1'] },
    { zh: 'DFSAP 算法', en: 'DFSAP', aliases: ['算法 5.2'] },
    { zh: '霍普克洛夫特-卡普算法', en: 'Hopcroft–Karp algorithm', aliases: ['算法 5.3'] },
    { zh: '花', en: 'blossom' },
    { zh: '花梗', en: 'stem' },
    { zh: '花托', en: 'base' },
    { zh: '花算法', en: 'blossom algorithm', aliases: ['Edmonds 开花算法'] },
  ],
};

// ---------------------------------------------------------------------------
// 5.2 完美匹配
// ---------------------------------------------------------------------------

const sec52: Section = {
  id: 'sec-5-2',
  chapter: 5,
  number: '5.2',
  title: '完美匹配',
  page: 69,
  opening:
    '最多能配几对已经有了算法。现在要检查会不会有人落单。霍尔定理帮你在二分图中找出争用同一批岗位的人，塔特定理则把这个问题推广到一般图。',
  subsections: [{ number: '5.2.1', title: '理论', page: 69 }],
  blocks: [
    {
      kind: 'callout',
      tone: 'tip',
      title: '考点速览',
      items: [
        '[[def-perfect-matching|完美匹配]] 饱和 $V$ 中每一个点，一定是最大匹配。反过来，图 5.1(b) 的最大匹配有三条边，只能饱和七个点中的六个。例如选 $e_1,e_4,e_6$ 时留下 $v_7$。',
        '二分图判据（[[sec-5-2#thm-5-5|定理 5.5 霍尔定理]]）：$G=\\langle X\\cup Y,E\\rangle$ 有**饱和 $X$ 中所有顶点**的匹配，当且仅当对**任意** $S\\subseteq X$ 都有 $|N(S)|\\geqslant|S|$；它保证的只是饱和 $X$，要得到完美匹配还得 $|X|=|Y|$。',
        '一般图判据（[[sec-5-2#thm-5-6|定理 5.6 塔特定理]]）：$G$ 有完美匹配当且仅当对**任意** $S\\subseteq V$ 都有 $o(G-S)\\leqslant|S|$，其中 $o(G-S)$ 是删去 $S$ 之后**奇数阶连通分支**的个数。',
        '若已算出最大匹配 $M$，直接比较 $2|M|$ 和 $|V|$。相等就找到了完美匹配，小于则说明哪怕最优解也无法覆盖每个人。',
        '证明题中，想否定完美匹配只要找到一组违反条件的点。想证明存在，就要对任意子集论证，或直接给出配对方案。两条定理都能展开查看证明，塔特定理的证明由本站补充。',
        '易错：霍尔条件里的 $S$ **只取自 $X$**，而且「任意」不能少——只验 $S=X$ 会漏掉反例：$X=\\{1,2,3\\}$、$Y=\\{4,5,6\\}$、边为 1–4、2–4、3–5、3–6 时 $|N(X)|=|X|=3$ 成立，但取 $S=\\{1,2\\}$ 就有 $|N(S)|=1<2$。',
        '易错：$|X|\\ne|Y|$ 时霍尔条件成立也**不**保证完美匹配——霍尔定理只保证饱和 $X$；$X=\\{1,2\\}$、$Y=\\{3,4,5\\}$（边 1–3、1–4、2–4、2–5）霍尔条件成立，但图是 5 阶的，没有完美匹配。',
        '易错：塔特定理数的是 $G-S$ 的**奇数阶连通分支**个数，不是奇数阶顶点数、也不是连通分支总数；只验 $S=\\emptyset$ 远远不够——[[sec-5-2#ex-5-2-main|本节例题]]的 6 阶连通图在 $S=\\emptyset$ 时条件成立，取 $S=\\{1\\}$ 才出现 $o(G-\\{1\\})=3>1$。',
      ],
    },
    {
      kind: 'p',
      text: '这一节要回答的问题是：**能不能把图中每个顶点都配上对**？这样的匹配叫完美匹配。教材给了两个充要条件：二分图上的霍尔定理，和一般图上的塔特定理。',
      source: { tag: 'supplement' },
    },
    {
      kind: 'lab',
      lab: {
        id: 'lab-5-2-perfect',
        kind: 'select-set',
        title: '① 先试：能不能把 12 个人全部配上对',
        question:
          '在图 5.2(a) 上点选边，凑出一个把 12 个顶点全部饱和的匹配。系统会实时标出共享端点的冲突边；提交后会告诉你选的是否达到最大值（最大值为 6，恰好饱和全部顶点）。',
        graph: G52A,
        allowed: ALLOWED,
        params: { property: 'matching', goal: 'max' },
        source: { tag: 'original' },
      },
    },
    {
      kind: 'heading',
      level: 3,
      text: '5.2.1 理论：完美匹配与两个充要条件',
      anchor: 'sec-5-2-theory',
    },
    {
      kind: 'p',
      text: '完美匹配是一种特殊的匹配，它饱和图中所有顶点。对于二分图和非二分图，完美匹配的存在性分别有一些充要条件。',
      source: { tag: 'textbook', page: 69 },
    },
    {
      kind: 'definition',
      id: 'def-perfect-matching',
      label: '定义 完美匹配（原书无编号）',
      text: '对于图 $G=\\langle V,E\\rangle$ 和匹配 $M\\subseteq E$，若 $M$ 饱和顶点集 $V$ 中所有顶点，则 $M$ 称作 $G$ 的**完美匹配**（perfect matching）。例如，对于图 5.2(a)，匹配 $\\{e_1,e_3,e_6,e_9,e_{11},e_{13}\\}$ 是完美匹配，如图 5.2(b) 所示。',
      counterexample:
        '图 5.1(b) 有七个点，选 $e_1,e_4,e_6$ 留下 $v_7$，换成 $e_2,e_5,e_7$ 则留下 $v_1$。两个匹配都已最大，都无法饱和所有顶点。',
      requires: ['sec-5-1#def-matching'],
      source: { tag: 'textbook', page: 69, bookRef: '定义（印刷页 69，正文行内定义，无编号）' },
    },
    {
      kind: 'p',
      text: '对于顶点子集 $V\'\\subseteq V$，将 $V\'$ 中所有顶点的所有邻点的集合记作 $N(V\')$。例如，对于图 5.1(b)，顶点子集 $\\{v_1,v_3\\}$ 的邻点集是 $N(\\{v_1,v_3\\})=\\{v_2,v_4\\}$。邻点集和二分图的完美匹配有着紧密联系。',
      source: { tag: 'textbook', page: 69 },
    },
    {
      kind: 'theorem',
      id: 'thm-5-5',
      label: '定理 5.5（霍尔定理）',
      problem: '二分图上，什么时候存在一个把 $X$ 中所有顶点都配出去的匹配？',
      statement:
        '对于二分图 $G=\\langle X\\cup Y,E\\rangle$，$G$ 有饱和顶点子集 $X$ 中所有顶点的匹配当且仅当对于任意顶点子集 $S\\subseteq X$，$|N(S)|\\geqslant |S|$。',
      idea: '必要性靠数数：$S$ 里的每个顶点都要有一个互不相同的邻点。充分性靠反证：取最大匹配，若它没饱和 $X$，就沿交错路把「能到达的范围」圈成 $S$、$T$ 两块，得到 $|N(S)|=|S|-1$，与条件矛盾。',
      proof: [
        {
          text: '（必要性）设 $M$ 是饱和 $X$ 中所有顶点的匹配。对任意 $S\\subseteq X$，$M$ 中与 $S$ 中顶点关联的边共有 $|S|$ 条，它们的另一端都在 $N(S)$ 中。',
          basis: '匹配的定义：每个顶点至多属于一条匹配边',
        },
        {
          text: '因为 $M$ 是匹配，这 $|S|$ 条边的另一端两两不同，所以 $|N(S)|\\geqslant |S|$。',
        },
        {
          text: '（充分性）设任意 $S\\subseteq X$ 都有 $|N(S)|\\ge|S|$，取最大匹配 $M$。若有未饱和左点 $r$，把非匹配边定向为 $X\\to Y$，匹配边定向为 $Y\\to X$。从 $r$ 出发的有向路就是交错路。记可达点集为 $Z$，包含 $r$ 本身，令 $S=Z\\cap X$、$T=Z\\cap Y$。',
          basis: '有限图的匹配集合非空且有限，其中必有边数最多的匹配。',
        },
        {
          text: '证明 $N(S)=T$。任取 $x\\in S$ 的邻点 $y$，若 $xy\\notin M$，有弧 $x\\to y$，故 $y$ 可达。若 $xy\\in M$，则 $x\\ne r$，进入 $x$ 的唯一弧就是 $y\\to x$，故 $y$ 已经可达。两种情形都有 $y\\in T$。反过来，任何 $y\\in T$ 都由一个可达左点进入，因此属于 $N(S)$。',
          basis: '有向可达性的定义与边的定向规则',
        },
        {
          text: '若 $T$ 中有未饱和点，它与 $r$ 之间便有一条增广路，和 $M$ 最大矛盾。所以每个 $y\\in T$ 都有搭档，沿匹配边可达该搭档。反过来，$S$ 中除 $r$ 外的每一点都沿匹配边到达。匹配边将 $T$ 与 $S\\setminus\\{r\\}$ 一一对应，所以 $|S|=|T|+1$。',
          basis: '[[thm-5-1|贝尔热定理]] 与匹配边的唯一性',
        },
        {
          text: '于是 $|N(S)|=|T|=|S|-1<|S|$，与霍尔条件矛盾。因此 $M$ 饱和了 $X$ 中所有顶点。',
        },
      ],
      proofSource: { tag: 'supplement' },
      logicalForm: '充要',
      necessity:
        '「对**任意** $S\\subseteq X$」这个量词不能少。反例：$X=\\{1,2,3\\}$、$Y=\\{4,5,6\\}$，边为 1–4、2–4、3–5、3–6。此时 $N(X)=\\{4,5,6\\}$，$|N(X)|=|X|=3$ 成立，但取 $S=\\{1,2\\}$ 就有 $N(S)=\\{4\\}$，$|N(S)|=1<2$，霍尔条件被违反；这张图的最大匹配只有 2 条边，不存在饱和 $X$ 的匹配。',
      source: { tag: 'textbook', page: 69, bookRef: '定理 5.5' },
    },
    {
      kind: 'callout',
      tone: 'tip',
      title: '与第 8 章的联系：柯尼希-艾盖尔瓦里定理',
      text: '一组匹配边互不共用端点。要选顶点把所有边都覆盖，每条匹配边至少得分到一个不同的点。这就给出 [[thm-8-11|定理 8.11]] 中的 $\\beta(G)\\ge\\alpha^{\\prime}(G)$。在二分图中，[[thm-8-12|定理 8.12]] 用霍尔定理证明等号成立。看看图 5.1(b)，三条匹配边 $e_1,e_4,e_6$ 说明至少要选三点，取右侧 $\\{v_2,v_4,v_6\\}$ 就已覆盖全部边。',
    },
    {
      kind: 'p',
      text: '霍尔（Philip Hall），1904 年出生于英国。教材还留下两个思考题：非空 $r$ 正则二分图一定有完美匹配吗（思考题 5.31）；完全二分图 $K_{n,n}$ 一定有完美匹配吗（思考题 5.32）。',
      source: { tag: 'textbook', page: 70 },
    },
    {
      kind: 'p',
      text: '对于图 $G$，将 $G$ 中所有奇数阶连通分支的数量记作 $o(G)$。奇数阶连通分支的数量与图的完美匹配有着密切联系。',
      source: { tag: 'textbook', page: 70 },
    },
    {
      kind: 'theorem',
      id: 'thm-5-6',
      label: '定理 5.6（塔特定理）',
      problem: '一般图上，有没有一个可以直接检验的完美匹配充要条件？',
      statement:
        '对于图 $G=\\langle V,E\\rangle$，$G$ 有完美匹配当且仅当对于任意顶点子集 $S\\subseteq V$，$o(G-S)\\leqslant |S|$。',
      idea: '奇数阶分支内部配对总会剩人，必须向删掉的点集 $S$ 借搭档。反方向可以选一个恰好用满名额的 $S$，把每个奇数阶分支当成一项任务，用 [[thm-5-5|霍尔定理]] 为它安排一位不同的外援。',
      proof: [
        {
          text: '（必要性）设 $G$ 有完美匹配 $M$，任取 $S\\subseteq V$。考虑 $G-S$ 的一个奇数阶连通分支 $C$：$M$ 限制在 $C$ 内部的边只能饱和 $C$ 中偶数个顶点，而 $|C|$ 是奇数，所以 $C$ 中至少有一个顶点的匹配边连到 $S$ 中。',
          basis: '完美匹配饱和所有顶点；每条匹配边恰好饱和 2 个顶点',
        },
        {
          text: '不同的奇数阶分支对应的是 $M$ 中不同的边（它们的 $C$ 端分属不同分支），而 $M$ 是匹配，这些边的 $S$ 端也两两不同。',
          basis: '匹配的定义',
        },
        {
          text: '所以奇数阶分支的数量不超过 $|S|$，即 $o(G-S)\\leqslant |S|$。',
        },
        {
          text: '（充分性，本站补证）设每个 $S\\subseteq V$ 都有 $o(G-S)\\le |S|$，对顶点数归纳。无顶点时取空匹配。对非零图，取 $S=\\varnothing$ 知 $o(G)=0$，故所有分支都是偶数阶。选一个满足 $o(G-S)=|S|$ 且顶点数最多的 $S$，记 $s=|S|$。空集就满足等号，所以这样的选择存在。',
        },
        {
          text: '此时 $G-S$ 没有偶数阶分支。否则从一个偶数阶分支再删一点，剩余的总点数为奇数，必产生至少一个奇数阶分支。原有 $s$ 个奇数阶分支都没变。新删点集大小为 $s+1$，由题设恰好又取等号，与 $S$ 最大矛盾。',
        },
        {
          text: '现在 $G-S$ 恰有 $s$ 个分支，都是奇数阶。取其中一个 $C$ 和任意 $v\\in V(C)$，设 $H=C-v$。任取 $T\\subseteq V(H)$，对更大的删点集 $S\\cup\\{v\\}\\cup T$，不等式必须严格成立。其余 $s-1$ 个分支未变，故 $(s-1)+o(H-T)<s+1+|T|$。',
          basis: '若更大的删点集也取等号，就与选取 $S$ 的方式矛盾。',
        },
        {
          text: '因此 $o(H-T)<|T|+2$。图 $H$ 是偶数阶，$H-T$ 的总点数与 $|T|$ 同奇偶，而总点数与奇数阶分支个数也同奇偶。所以 $o(H-T)$ 不可能是 $|T|+1$，只能有 $o(H-T)\\le|T|$。归纳假设说明 $H$ 有完美匹配。也就是说，每个分支都能任选一个点留给外援，其余各点在内部配完。',
        },
        {
          text: '最后构造二分图。左侧是 $S$ 中的 $s$ 个点，右侧是这 $s$ 个分支。若左点在原图中与某分支有边，就把两者相连。对 $U\\subseteq S$，在原图中只删 $S\\setminus U$，与 $U$ 无边相连的 $s-|N(U)|$ 个分支仍各自独立且为奇数阶，故 $s-|N(U)|\\le o(G-(S\\setminus U))\\le s-|U|$。',
        },
        {
          text: '整理得 $|N(U)|\\ge|U|$。由霍尔定理，$S$ 中的点和各分支可以一一配对。每一对选一条真实的跨界边，接到分支内的点 $v$，再用上一步给 $C-v$ 做完美匹配。拼起来恰好覆盖原图的所有点。',
          basis: '[[thm-5-5|霍尔定理]] 及两侧等大的条件',
        },
      ],
      proofSource: { tag: 'supplement' },
      logicalForm: '充要',
      necessity:
        '「任意 $S$」同样不能少。[[sec-5-2#ex-5-2-main|本节例题]]里的图是连通的 6 阶图，取 $S=\\emptyset$ 时 $o(G)=0\\leqslant 0$，条件成立；但它没有完美匹配，取 $S=\\{1\\}$ 才有 $o(G-S)=3>1$。',
      source: { tag: 'textbook', page: 70, bookRef: '定理 5.6' },
    },
    {
      kind: 'callout',
      tone: 'tip',
      title: '把塔特条件里的等号画出来',
      text: '在六点路 $1-2-3-4-5-6$ 上，取 $S=\\{2,4,6\\}$，删后恰有 $3$ 个奇数阶分支 $\\{1\\},\\{3\\},\\{5\\}$。把每个分支看作一个岗位，用 $2$ 配 $1$、$4$ 配 $3$、$6$ 配 $5$，就还原出三对。教材第 70 页给出塔特定理的结论，展开的证明由本站补写。',
    },
    {
      kind: 'p',
      text: '门格尔定理、霍尔定理、塔特定理可以互相推导，感兴趣的读者可以自行尝试。',
      source: { tag: 'textbook', page: 70 },
    },
    {
      kind: 'heading',
      level: 3,
      text: '补充：怎样判定一个图有没有完美匹配',
      anchor: 'sec-5-2-algo',
    },
    {
      kind: 'p',
      text: '存在完美匹配，等价于最大匹配恰有 $|V|/2$ 条边。下面用小图演示如何递归求出最大边数。每次取剩余编号最小的点，试一遍让它单着，再试它的每个可用搭档。已经算过的剩余点集可以复用答案。规模较大时可按图的类型改用 [[algo-5-3|霍普克洛夫特-卡普算法]] 或花算法。',
      source: { tag: 'supplement' },
    },
    {
      kind: 'algorithm',
      id: 'algo-5-2-perfect',
      label: '补充算法 完美匹配判定（无教材编号）',
      input: '图 $G=\\langle V,E\\rangle$',
      output: '布尔值：$G$ 是否有完美匹配',
      preconditions: [
        '$G$ 是简单无向图',
        'Python 示例用整数的各个二进制位表示剩余点集，并缓存集合的计算结果。最坏情况下需要指数级空间，只适合小图。',
        '奇数阶的图可以直接判定为没有完美匹配（每条匹配边恰好饱和 2 个顶点）',
      ],
      invariant:
        '对任意剩余点集 $S$，solve 返回点导出子图 $G[S]$ 的最大匹配边数。缓存只记录已经完整算出的答案。',
      pseudocode: PERFECT_PSEUDOCODE,
      correctness:
        '任取 $v\\in S$，最优方案中它要么单着，要么和一个剩余邻点 $w$ 配对。前者删去 $v$，后者先计一条边再删去 $v,w$，两种情况都只需解规模更小的同类问题。空集答案为零，递推取最大值便覆盖所有可能。最后检查 $2\\cdot\\mathrm{solve}(V)=|V|$。',
      complexity:
        '至多有 $2^n$ 个剩余点集，每个状态至多检查 $n-1$ 个邻点。按一次集合位运算和查表为常数时间计，时间为 $O(n2^n)$，缓存至多 $O(2^n)$ 项。',
      storage: '邻接表、顶点编号、剩余顶点的位掩码和子问题缓存。',
      python: PERFECT_PYTHON,
      source: { tag: 'supplement' },
    },
    {
      kind: 'lab',
      lab: {
        id: 'lab-5-2-hall',
        kind: 'compare-runs',
        title: '② 霍尔条件被违反时会怎样',
        question:
          '这张二分图里 $X=\\{1,2,3\\}$、$Y=\\{4,5\\}$，$N(X)=\\{4,5\\}$，$|N(X)|=2<3$，霍尔条件在 $S=X$ 处就被违反。并排跑两个算法，看它们各自输出多大的匹配——无论怎么跑都到不了 3。',
        graph: G52_HALL,
        allowed: ALLOWED,
        params: { algorithms: ['bipartite-matching', 'max-matching'] },
        source: { tag: 'original' },
      },
    },
    {
      kind: 'lab',
      lab: {
        id: 'lab-5-2-tutte',
        kind: 'select-set',
        title: '③ 换图自测：哪些图有完美匹配',
        question:
          '两张图切换着做：先选一个尽量大的匹配，再看最大值能不能饱和全部顶点。第一张图的最大值是 2，6 个顶点里只饱和了 4 个——它没有完美匹配；第二张图（图 5.2(a)）的最大值是 6，恰好饱和全部 12 个顶点。',
        graph: G52_NO,
        allowed: ALLOWED,
        params: {
          property: 'matching',
          goal: 'max',
          variants: [
            { label: '反例：星加一条路（无完美匹配）', graph: G52_NO },
            { label: '图 5.2(a)（有完美匹配）', graph: G52A },
          ],
        },
        source: { tag: 'original' },
      },
    },
    {
      kind: 'example',
      id: 'ex-5-2-main',
      label: '例 5.2（原创）',
      text: '星图 $K_{1,3}$ 以 $1$ 为中心，叶子为 $2,3,4$，再从 $4$ 接出路 $4-5-6$。全图连通且有六个点，$o(G)=0$。删去 $1$ 后却留下 $\\{2\\},\\{3\\},\\{4,5,6\\}$ 三个奇数阶分支，$3>1$，所以没有完美匹配。最大匹配恰有两条边。选 $12,45$ 时留下 $3,6$，换成 $13,56$ 时留下 $2,4$。落单的人可以变，落单的人数无法再减少。',
      graph: G52_NO,
      marks: {
        vertices: { '3': ['unmatched'], '6': ['unmatched'] },
        edges: { '1-2': ['matched'], '4-5': ['matched'] },
      },
      source: { tag: 'original' },
    },
    {
      kind: 'heading',
      level: 3,
      text: '本节练习',
      anchor: 'sec-5-2-ex',
    },
    {
      kind: 'exercise',
      exercise: {
        id: 'ex-5-2-a',
        kind: 'understand',
        level: 2,
        prompt: '关于完美匹配，下列哪些说法正确？（可多选）',
        multi: true,
        options: [
          {
            text: '完美匹配一定是最大匹配',
            correct: true,
            explain: '正确。完美匹配饱和了所有顶点，任何匹配都不可能比它更多边。',
          },
          {
            text: '最大匹配一定是完美匹配',
            correct: false,
            explain: '图 5.1(b) 中选 $e_1,e_4,e_6$ 已经饱和全部三个右点，是最大匹配。此时 $v_7$ 仍未饱和。',
          },
          {
            text: '奇数阶的图一定没有完美匹配',
            correct: true,
            explain: '正确。每条匹配边恰好饱和 2 个顶点，所以完美匹配要求 $|V|$ 是偶数。',
          },
          {
            text: '偶数阶的图一定有完美匹配',
            correct: false,
            explain: '不对。[[sec-5-2#ex-5-2-main|本节例题]]里的图是 6 阶的，但没有完美匹配（塔特条件在 $S=\\{1\\}$ 处被违反）。',
          },
          {
            text: '在二分图上，只要 |X| = |Y| 且霍尔条件成立，就一定有完美匹配',
            correct: true,
            explain:
              '正确。霍尔定理给出饱和 $X$ 的匹配；又 $|X|=|Y|$，这样的匹配恰好也饱和 $Y$ 的全部顶点。',
          },
          {
            text: '只要霍尔条件成立，就一定有完美匹配',
            correct: false,
            explain:
              '不对。霍尔定理只保证存在饱和 $X$ 的匹配。反例：$X=\\{1,2\\}$、$Y=\\{3,4,5\\}$，边为 1–3、1–4、2–4、2–5，霍尔条件成立（$|N(\\{1\\})|=2$、$|N(\\{2\\})|=2$、$|N(X)|=3$），但图是 5 阶的，没有完美匹配。',
          },
        ],
        hints: [
          '先想清楚「饱和 $X$」和「饱和全部顶点」差在哪。',
          '第 6 条要构造一个 $|X|\\ne|Y|$ 的二分图，让霍尔条件成立却没有完美匹配。',
        ],
        solution:
          '正确的是第 1、3、5 条。完美匹配必最大；奇数阶必无完美匹配；$|X|=|Y|$ 时霍尔条件才是完美匹配的充要条件。',
        source: { tag: 'original' },
      },
    },
    {
      kind: 'exercise',
      exercise: {
        id: 'ex-5-2-b',
        kind: 'derive',
        level: 2,
        prompt:
          '在下图中取 $S=\\{1\\}$。删去顶点 1 之后，$G-S$ 中奇数阶连通分支的数量 $o(G-S)$ 是多少？请输入一个整数。',
        graph: G52_NO,
        validator: 'number',
        validatorParams: { expect: 3 },
        hints: [
          '删掉 1 之后剩下哪些顶点？它们分成几块？',
          '剩下的三块是 {2}、{3}、{4,5,6}，阶分别是 1、1、3。',
        ],
        solution:
          '$G-\\{1\\}$ 的连通分支是 $\\{2\\}$、$\\{3\\}$、$\\{4,5,6\\}$，阶分别为 1、1、3，全是奇数，所以 $o(G-\\{1\\})=3>1=|S|$，塔特条件被违反。',
        source: { tag: 'original' },
      },
    },
    {
      kind: 'exercise',
      exercise: {
        id: 'ex-5-2-c',
        kind: 'transfer',
        level: 2,
        prompt:
          '某公司有 3 名职员（顶点 1、2、3）和 2 项任务（顶点 4、5），边表示「该职员能承担该任务」。每项任务最多由一人承担，每个人最多承担一项任务。最多能安排几名职员承担任务？请输入一个整数。',
        graph: G52_HALL,
        validator: 'number',
        validatorParams: { expect: 2 },
        hints: [
          '任务只有 2 项，所以人数不会超过 2。',
          '具体的安排是：1 承担 4，2 承担 5。',
        ],
        solution:
          '最多 2 名。$N(\\{1,2,3\\})=\\{4,5\\}$，$|N(X)|=2<3$，由霍尔定理不存在饱和全部 3 名职员的安排；安排 1–4、2–5 即可达到 2。',
        source: { tag: 'original' },
      },
    },
    {
      kind: 'heading',
      level: 3,
      text: '复习卡',
      anchor: 'sec-5-2-cards',
    },
    {
      kind: 'cards',
      cards: [
        {
          id: 'card-5-2-1',
          front: '霍尔定理（定理 5.5）怎么表述？',
          back: '二分图 $G=\\langle X\\cup Y,E\\rangle$ 有饱和 $X$ 中所有顶点的匹配，当且仅当对任意 $S\\subseteq X$ 都有 $|N(S)|\\geqslant |S|$。',
          oneLine: '$X$ 的每个子集，邻点都不比它自己少。',
          tags: ['定理', '二分图'],
        },
        {
          id: 'card-5-2-2',
          front: '塔特定理（定理 5.6）怎么表述？',
          back: '$G$ 有完美匹配，当且仅当对任意 $S\\subseteq V$ 都有 $o(G-S)\\leqslant |S|$，其中 $o(G-S)$ 是 $G-S$ 的奇数阶连通分支数量。',
          oneLine: '删掉多少个点，就不能留下更多的奇数阶分支。',
          tags: ['定理', '完美匹配'],
        },
        {
          id: 'card-5-2-3',
          front: '完美匹配和最大匹配是什么关系？',
          back: '完美匹配一定是最大匹配；最大匹配不一定是完美匹配。奇数阶的图一定没有完美匹配。',
          oneLine: '完美 = 最大且饱和全部顶点。',
          tags: ['易错', '完美匹配'],
        },
      ],
    },
    {
      kind: 'heading',
      level: 3,
      text: '第 5 章速查表',
      anchor: 'sec-5-2-cheatsheet',
    },
    {
      kind: 'cheatsheet',
      rows: [
        {
          item: '判定匹配是否最大',
          condition: '$G$ 不含 $M$ 增广路（定理 5.1 贝尔热）',
          algorithm: '反复沿增广路翻转',
          complexity: '取决于找增广路的方式',
          pitfall: '极大只保证不能直接加边，仍可能通过换搭档增加组数。',
        },
        {
          item: '二分图最大匹配',
          condition: '输入必须是二分图 G = ⟨X ∪ Y, E⟩',
          algorithm: '匈牙利算法（算法 5.1）/ 霍普克洛夫特-卡普算法（算法 5.3）',
          complexity: 'O(n(n+m)) / O(√n(n+m))',
          pitfall: '二分图算法遇到奇圈可能漏掉增广路，一般图可用花算法。',
        },
        {
          item: '一般图最大匹配',
          condition: '任意简单无向图',
          algorithm: '花算法（Edmonds）',
          complexity: 'O(n²(n+m))，合适数据结构下 O(n³)',
          pitfall: '教材略去了花算法的伪代码；收缩花之后要记得还原并选对路',
        },
        {
          item: '二分图完美匹配',
          condition: '$|X|=|Y|$，且对任意 $S\\subseteq X$ 都有 $|N(S)|\\ge|S|$（定理 5.5）',
          algorithm: '先求最大匹配，再检查能否饱和两侧全部顶点。',
          complexity: '同最大匹配',
          pitfall: '只检查 S = X 不够；|X| ≠ |Y| 时霍尔条件并不保证完美匹配',
        },
        {
          item: '一般图完美匹配',
          condition: '对任意 $S\\subseteq V$，$o(G-S)\\leqslant |S|$（定理 5.6 塔特）',
          algorithm: '先求最大匹配，再看是否饱和 V',
          complexity: '同最大匹配',
          pitfall: '只检查空集不够。删点后只数奇数阶连通分支。',
        },
      ],
    },
  ],
  labs: ['lab-5-2-perfect', 'lab-5-2-hall', 'lab-5-2-tutte'],
  exercises: ['ex-5-2-a', 'ex-5-2-b', 'ex-5-2-c'],
  cards: ['card-5-2-1', 'card-5-2-2', 'card-5-2-3'],
  requires: ['sec-5-1'],
  usedBy: ['sec-8-2', 'sec-9-1'],
  terms: [
    { zh: '完美匹配', en: 'perfect matching' },
    { zh: '邻点集', en: 'neighborhood', aliases: ['N(V′)'] },
    { zh: '霍尔定理', en: "Hall's theorem", aliases: ['定理 5.5'] },
    { zh: '塔特定理', en: "Tutte's theorem", aliases: ['定理 5.6'] },
    { zh: '奇数阶连通分支数', en: 'number of odd components', aliases: ['o(G)'] },
  ],
};

export const ch05 = {
  number: 5,
  title: '匹配',
  page: 57,
  opening:
    '四名员工分三项任务，最多能让三项任务都有人做。十二名同学组双人队，还要看每个人能和谁搭档。本章默认讨论简单图。[[sec-5-1|5.1 节]] 从「能配几对」出发，用增广路解释如何换搭档。[[sec-5-2|5.2 节]] 再问「能否人人有份」，用霍尔定理和塔特定理找出阻碍全员配对的原因。',
  sections: [sec51, sec52],
  cheatsheet: [
    {
      item: '判定匹配是否最大',
      condition: '$G$ 不含 $M$ 增广路（定理 5.1 贝尔热）',
      algorithm: '反复沿增广路翻转',
      complexity: '取决于找增广路的方式',
      pitfall: '极大只保证不能直接加边，仍可能通过换搭档增加组数。',
    },
    {
      item: '二分图最大匹配',
      condition: '输入必须是二分图 G = ⟨X ∪ Y, E⟩',
      algorithm: '匈牙利算法（算法 5.1）/ 霍普克洛夫特-卡普算法（算法 5.3）',
      complexity: 'O(n(n+m)) / O(√n(n+m))',
      pitfall: '二分图算法遇到奇圈可能漏掉增广路，一般图可用花算法。',
    },
    {
      item: '一般图最大匹配',
      condition: '任意简单无向图',
      algorithm: '花算法（Edmonds）',
      complexity: 'O(n²(n+m))，合适数据结构下 O(n³)',
      pitfall: '教材略去了花算法的伪代码；收缩花之后要记得还原并选对路',
    },
    {
      item: '二分图完美匹配',
      condition: '$|X|=|Y|$，且对任意 $S\\subseteq X$ 都有 $|N(S)|\\ge|S|$（定理 5.5）',
      algorithm: '先求最大匹配，再检查能否饱和两侧全部顶点。',
      complexity: '同最大匹配',
      pitfall: '只检查 S = X 不够；|X| ≠ |Y| 时霍尔条件并不保证完美匹配',
    },
    {
      item: '一般图完美匹配',
      condition: '对任意 $S\\subseteq V$，$o(G-S)\\leqslant |S|$（定理 5.6 塔特）',
      algorithm: '先求最大匹配，再看是否饱和 V',
      complexity: '同最大匹配',
      pitfall: '只检查空集不够。删点后只数奇数阶连通分支。',
    },
  ],
} satisfies Chapter;
