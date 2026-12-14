// 第 2 章：连通和遍历。包含 2.1 连通和 DFS、2.2 割点和割边、2.3 距离和 BFS 三节。
import type { Chapter, GraphSpec, Section } from './types';

/** 本节主图（原创简单无向图）：顶点 1–6，边 12、23、31、34、45、53、56。 */
export const G22: GraphSpec = {
  vertices: [
    { label: '1', x: 200, y: 150 },
    { label: '2', x: 380, y: 110 },
    { label: '3', x: 380, y: 300 },
    { label: '4', x: 560, y: 380 },
    { label: '5', x: 200, y: 430 },
    { label: '6', x: 90, y: 300 },
  ],
  edges: [
    { u: '1', v: '2' },
    { u: '2', v: '3' },
    { u: '3', v: '1' },
    { u: '3', v: '4' },
    { u: '4', v: '5' },
    { u: '5', v: '3' },
    { u: '5', v: '6' },
  ],
};

/** 自测用图（原创）：两个三角形被一条边相连，再挂一个叶子。 */
const G22_QUIZ: GraphSpec = {
  vertices: [
    { label: '1', x: 150, y: 150 },
    { label: '2', x: 300, y: 90 },
    { label: '3', x: 330, y: 260 },
    { label: '4', x: 480, y: 320 },
    { label: '5', x: 570, y: 190 },
    { label: '6', x: 690, y: 290 },
    { label: '7', x: 700, y: 90 },
  ],
  edges: [
    { u: '1', v: '2' },
    { u: '2', v: '3' },
    { u: '3', v: '1' },
    { u: '3', v: '4' },
    { u: '4', v: '5' },
    { u: '5', v: '6' },
    { u: '6', v: '4' },
    { u: '5', v: '7' },
  ],
};

/** 练习用图（原创）：一条路接一个圈。 */
const G22_EX: GraphSpec = {
  vertices: [
    { label: '1', x: 120, y: 280 },
    { label: '2', x: 260, y: 220 },
    { label: '3', x: 400, y: 280 },
    { label: '4', x: 540, y: 180 },
    { label: '5', x: 680, y: 280 },
    { label: '6', x: 540, y: 400 },
  ],
  edges: [
    { u: '1', v: '2' },
    { u: '2', v: '3' },
    { u: '3', v: '4' },
    { u: '4', v: '5' },
    { u: '5', v: '6' },
    { u: '6', v: '4' },
    { u: '3', v: '5' },
  ],
};

const ALLOWED = { selfLoops: false, multiEdges: false, negativeWeights: false, disconnected: false };
/** 允许非连通图（DFS/BFS 森林演示用）。 */
const ALLOWED_DISC = { selfLoops: false, multiEdges: false, negativeWeights: false, disconnected: true };

// ───────────── 2.1 / 2.3 共用图与参考实现 ─────────────

/**
 * 教材图 2.2（印刷页 14）：5 个顶点 v1–v5、6 条边 e1–e6，布局照原书。
 * 2.1 的 DFS 例题与 2.3 的 BFS 例题都在这张图上，数值已由脚本验算。
 */
const G_FIG22: GraphSpec = {
  vertices: [
    { label: 'v1', x: 430, y: 110 },
    { label: 'v2', x: 380, y: 300 },
    { label: 'v3', x: 220, y: 450 },
    { label: 'v4', x: 620, y: 280 },
    { label: 'v5', x: 170, y: 130 },
  ],
  edges: [
    { u: 'v1', v: 'v2' }, // e1
    { u: 'v2', v: 'v3' }, // e2
    { u: 'v1', v: 'v4' }, // e3
    { u: 'v2', v: 'v4' }, // e4
    { u: 'v3', v: 'v4' }, // e5
    { u: 'v2', v: 'v5' }, // e6
  ],
};

/** 教材图 2.11(a)（印刷页 27）：7 个顶点、9 条边，用于对比 DFS 树与 BFS 树。 */
const G_FIG211: GraphSpec = {
  vertices: [
    { label: 'v1', x: 400, y: 90 },
    { label: 'v2', x: 570, y: 250 },
    { label: 'v3', x: 660, y: 430 },
    { label: 'v4', x: 480, y: 430 },
    { label: 'v5', x: 300, y: 430 },
    { label: 'v6', x: 120, y: 430 },
    { label: 'v7', x: 230, y: 250 },
  ],
  edges: [
    { u: 'v1', v: 'v7' },
    { u: 'v1', v: 'v2' },
    { u: 'v6', v: 'v7' },
    { u: 'v7', v: 'v5' },
    { u: 'v2', v: 'v4' },
    { u: 'v2', v: 'v3' },
    { u: 'v5', v: 'v6' },
    { u: 'v4', v: 'v5' },
    { u: 'v3', v: 'v4' },
  ],
};

/** 2.1 DFS 森林用图（原创）：3 个连通分支，其中顶点 6 是孤立点。 */
const G21_DISC: GraphSpec = {
  vertices: [
    { label: '1', x: 150, y: 150 },
    { label: '2', x: 300, y: 90 },
    { label: '3', x: 300, y: 260 },
    { label: '4', x: 480, y: 150 },
    { label: '5', x: 620, y: 150 },
    { label: '6', x: 500, y: 380 },
  ],
  edges: [
    { u: '1', v: '2' },
    { u: '2', v: '3' },
    { u: '3', v: '1' },
    { u: '4', v: '5' },
  ],
};

/** 练习 ex-2-1-b 用图（原创）：三角形 2–4–5–6–2 外挂一个三角形 1–2–3。 */
const G21_EX: GraphSpec = {
  vertices: [
    { label: '1', x: 150, y: 250 },
    { label: '2', x: 330, y: 150 },
    { label: '3', x: 330, y: 380 },
    { label: '4', x: 500, y: 150 },
    { label: '5', x: 650, y: 250 },
    { label: '6', x: 500, y: 380 },
  ],
  edges: [
    { u: '1', v: '2' },
    { u: '1', v: '3' },
    { u: '2', v: '4' },
    { u: '4', v: '5' },
    { u: '5', v: '6' },
    { u: '6', v: '2' },
  ],
};

/** 2.3 BFS 森林用图（原创）：2 个连通分支。 */
const G23_DISC: GraphSpec = {
  vertices: [
    { label: '1', x: 140, y: 160 },
    { label: '2', x: 280, y: 300 },
    { label: '3', x: 420, y: 160 },
    { label: '4', x: 540, y: 300 },
    { label: '5', x: 680, y: 160 },
    { label: '6', x: 780, y: 300 },
  ],
  edges: [
    { u: '1', v: '2' },
    { u: '2', v: '3' },
    { u: '4', v: '5' },
    { u: '5', v: '6' },
  ],
};

/** 练习 ex-2-3-c 用图（原创）：路 1–2–3–4–5–6–7 外加弦 2–5。 */
const G23_EX: GraphSpec = {
  vertices: [
    { label: '1', x: 90, y: 280 },
    { label: '2', x: 210, y: 180 },
    { label: '3', x: 330, y: 280 },
    { label: '4', x: 450, y: 180 },
    { label: '5', x: 570, y: 280 },
    { label: '6', x: 690, y: 180 },
    { label: '7', x: 770, y: 280 },
  ],
  edges: [
    { u: '1', v: '2' },
    { u: '2', v: '3' },
    { u: '3', v: '4' },
    { u: '4', v: '5' },
    { u: '5', v: '6' },
    { u: '6', v: '7' },
    { u: '2', v: '5' },
  ],
};

/** 教材算法 2.1 的直接实现（只记 visited）。输出已与站内算法核对一致。 */
const DFS_PLAIN_PYTHON = `def dfs(adj, u, visited=None, order=None):
    """教材算法 2.1：adj 为 {顶点标签: 按标签升序排列的邻点列表}"""
    if visited is None:
        visited = set()
    if order is None:
        order = []
    visited.add(u)
    order.append(u)
    for v in adj[u]:
        if v not in visited:
            dfs(adj, v, visited, order)
    return visited, order


adj = {'v1': ['v2', 'v4'], 'v2': ['v1', 'v3', 'v4', 'v5'],
       'v3': ['v2', 'v4'], 'v4': ['v1', 'v2', 'v3'], 'v5': ['v2']}
visited, order = dfs(adj, 'v1')
print('访问顺序 =', ' → '.join(order))
print('访问到的顶点数 =', len(visited), '/', len(adj))
print('图连通 =', len(visited) == len(adj))`;

/** 补充实现：带 d/f 标号与 DFS 森林的 DFS。输出已与站内算法核对一致。 */
const DFS_FOREST_PYTHON = `def dfs_forest(adj):
    """adj: {顶点标签: 按标签升序排列的邻点列表}
    返回 (访问顺序, d, f, parent, 树边, 回边)"""
    time = 0
    d, f, parent = {}, {}, {}
    order, tree_edges, back_edges = [], [], []
    visited = set()

    def dfs(u):
        nonlocal time
        visited.add(u)
        time += 1
        d[u] = time          # 发现时刻
        order.append(u)
        for v in adj[u]:
            if v not in visited:
                parent[v] = u
                tree_edges.append(f"{u}-{v}")
                dfs(v)
            elif v != parent.get(u) and d[v] < d[u]:
                # 回边按端点标签排序记名，与站内实验显示的边名一致
                back_edges.append("-".join(sorted((u, v))))
        time += 1
        f[u] = time          # 结束时刻

    for s in adj:            # 非连通图：每个未访问顶点各起一棵 DFS 树
        if s not in visited:
            parent[s] = None
            dfs(s)
    return order, d, f, parent, tree_edges, back_edges


adj = {'v1': ['v2', 'v4'], 'v2': ['v1', 'v3', 'v4', 'v5'],
       'v3': ['v2', 'v4'], 'v4': ['v1', 'v2', 'v3'], 'v5': ['v2']}
order, d, f, parent, tree_edges, back_edges = dfs_forest(adj)
print('访问顺序 =', ' → '.join(order))
print('d =', ' '.join(f'{v}:{d[v]}' for v in adj))
print('f =', ' '.join(f'{v}:{f[v]}' for v in adj))
print('parent =', ' '.join(f'{v}:{parent[v]}' for v in adj))
print('树边 =', '、'.join(tree_edges))
print('回边 =', '、'.join(back_edges))`;

/** 补充实现：BFS（距离、parent、最短路树、层）。输出已与站内算法核对一致。 */
const BFS_PYTHON = `from collections import deque


def bfs(adj, s):
    """adj: {顶点标签: 按标签升序排列的邻点列表}
    返回 (访问顺序, dist, parent, 树边, 层)"""
    visited = {s}
    dist = {s: 0}
    parent = {s: None}
    order = [s]
    tree_edges = []
    q = deque([s])
    while q:
        u = q.popleft()
        for v in adj[u]:
            if v not in visited:
                visited.add(v)
                dist[v] = dist[u] + 1
                parent[v] = u
                tree_edges.append(f"{u}-{v}")
                order.append(v)
                q.append(v)
    layers = {}
    for v in order:
        layers.setdefault(dist[v], []).append(v)
    return order, dist, parent, tree_edges, [layers[k] for k in sorted(layers)]


adj = {'v1': ['v2', 'v4'], 'v2': ['v1', 'v3', 'v4', 'v5'],
       'v3': ['v2', 'v4'], 'v4': ['v1', 'v2', 'v3'], 'v5': ['v2']}
order, dist, parent, tree_edges, layers = bfs(adj, 'v1')
print('访问顺序 =', ' → '.join(order))
print('dist =', ' '.join(f'{v}:{dist[v]}' for v in adj))
print('parent =', ' '.join(f'{v}:{parent[v]}' for v in adj))
print('树边 =', '、'.join(tree_edges))
print('层 =', layers)`;

const DFSCV_PSEUDOCODE = [
  'time ← time + 1;',
  'u.d ← time;',
  'u.low ← u.d;',
  'u.visited ← true;',
  'foreach (u, v) ∈ E do',
  '  if v.visited = false then',
  '    v.parent ← u;',
  '    u.children ← u.children + 1;',
  '    DFSCV(G, v);',
  '    u.low ← min{u.low, v.low};',
  '    if u.parent = null 且 u.children ≥ 2 then',
  '      u.isCutVertex ← true;',
  '    else if u.parent ≠ null 且 v.low ≥ u.d then',
  '      u.isCutVertex ← true;',
  '  else if v ≠ u.parent then',
  '    u.low ← min{u.low, v.d};',
];

const DFSCV_PYTHON = `def cut_vertices(adj):
    """adj: {顶点标签: 按标签升序排列的邻点列表}；返回 (割点列表, d, low)"""
    time = 0
    d, low, parent = {}, {}, {}
    children = {v: 0 for v in adj}
    is_cut = {v: False for v in adj}
    visited = set()

    def dfs(u):
        nonlocal time
        time += 1
        d[u] = low[u] = time
        visited.add(u)
        for v in adj[u]:
            if v not in visited:
                parent[v] = u
                children[u] += 1
                dfs(v)
                low[u] = min(low[u], low[v])
                if parent.get(u) is None and children[u] >= 2:
                    is_cut[u] = True
                elif parent.get(u) is not None and low[v] >= d[u]:
                    is_cut[u] = True
            elif v != parent.get(u):
                low[u] = min(low[u], d[v])

    for s in adj:
        if s not in visited:
            dfs(s)
    return sorted(v for v in adj if is_cut[v]), d, low


adj = {'1': ['2', '3'], '2': ['1', '3'], '3': ['1', '2', '4', '5'],
       '4': ['3', '5'], '5': ['3', '4', '6'], '6': ['5']}
print(cut_vertices(adj))  # (['3', '5'], d={1:1,2:2,3:3,4:4,5:5,6:6}, low={1:1,2:1,3:1,4:3,5:3,6:6})`;

const sec21: Section = {
  id: 'sec-2-1',
  chapter: 2,
  number: '2.1',
  title: '连通和 DFS',
  page: 13,
  opening: '蚂蚁只看得见邻点，它凭什么知道自己能不能爬遍整张图？',
  blocks: [
    {
      kind: 'p',
      text: '站在顶点 $v_1$ 上的蚂蚁只看得见邻点，没有上帝视角。要判断自己能不能爬遍整张图，它只能靠一种有序的爬行纪律：**能深入就深入，走不通就回退**。这条纪律就是 DFS。本节要回答三件事：什么叫「连通」？DFS 为什么恰好能访问到所有可达顶点？一次 DFS 能顺带解决哪些问题？',
      source: { tag: 'supplement' },
    },
    {
      kind: 'callout',
      tone: 'tip',
      title: '考点速览',
      items: [
        '连通关系是等价关系（[[thm-2-1]]）：自反、对称、传递，所以顶点集被划分成若干互不相交的连通分支。',
        '从 $u$ 出发运行 DFS，恰能访问与 $u$ 连通的所有顶点（[[thm-2-2]]）；因此「访问了全部顶点」等价于「图连通」。',
        'DFS 只依赖每个顶点的局部结构（邻点），时间复杂度 $O(n+m)$。',
        '非连通图上对每个未访问顶点各调用一次 DFS，得到 **DFS 森林**，森林的树数等于连通分支数。',
        '易错：教材算法 2.1 只记 visited，不记 $d$、$f$；$d$/$f$ 标号与 DFS 森林是本站补充实现。2.2 节的 $d$ 是「访问次序」，2.3 节的 $d$ 是「距离」，同名不同义。',
        '易错：同一张图换一个邻点访问顺序，访问顺序和 DFS 树都会变（教材：可能是 $v_1,v_2,v_3,v_4,v_5$，也可能是 $v_1,v_2,v_5,v_4,v_3$），但连通分支数不变。',
        '易错：连通要求存在**路**，不是存在边；路线 ⊋ 迹 ⊋ 路，$u$ 与 $u$ 自己也算连通（平凡路线长度为 0）。',
      ],
    },
    {
      kind: 'figure',
      id: 'fig-2-2',
      caption: '图 2.2　连通图（教材印刷页 14）',
      graph: G_FIG22,
      note: '顶点 $v_1$–$v_5$；边 $e_1=\\{v_1,v_2\\}$、$e_2=\\{v_2,v_3\\}$、$e_3=\\{v_1,v_4\\}$、$e_4=\\{v_2,v_4\\}$、$e_5=\\{v_3,v_4\\}$、$e_6=\\{v_2,v_5\\}$。本章若无特殊说明，讨论的都是简单图。',
      source: { tag: 'textbook', page: 14, bookRef: '图 2.2' },
    },
    {
      kind: 'lab',
      lab: {
        id: 'lab-2-1-trace',
        kind: 'dfs-trace',
        title: '① 单步追踪：走一遍教材的图 2.2',
        question:
          '从顶点 $v_1$ 出发，按邻点标签升序做 DFS，对照教材表 2.1 逐步核对。走到两处会停下来提问：一处是 $v_4$ 看到回边 $v_1$–$v_4$，一处是从 $v_4$ 回溯到 $v_3$。',
        graph: G_FIG22,
        allowed: ALLOWED,
        start: 'v1',
        algorithmId: 'algo-2-1-df',
        params: {
          pauses: [
            {
              on: 'back-edge',
              u: 'v4',
              v: 'v1',
              question:
                '$v_4$ 看到邻点 $v_1$ 时，$v_1$ 早就被访问过了。这条边 $v_1$–$v_4$ 是树边还是回边？它对 $low[v_4]$ 有什么影响？',
              options: [
                {
                  text: '是回边：$d[v_1]=1<d[v_4]=4$，不能再递归下去；$low[v_4]$ 由 4 降到 1',
                  correct: true,
                  explain:
                    '正确。$v_1$ 的 visited 已是 true 且是 $v_4$ 的祖先，这条边按回边处理，并用 $d[v_1]=1$ 把 $low[v_4]$ 压到 1。',
                },
                {
                  text: '是树边：$v_4$ 还没访问过 $v_1$，所以要递归调用 DFS(G, $v_1$)',
                  correct: false,
                  explain: '不对。$v_1$ 的 visited 已经是 true，它正是 $v_4$ 的祖先，不会再递归下去。',
                },
                {
                  text: '是回边，但 $low[v_4]$ 不变，因为回边只影响祖先的 $low$',
                  correct: false,
                  explain: '不对。回边用 $d[v_1]=1$ 更新 $low[v_4]$，$low[v_4]$ 从 4 降到 1。',
                },
              ],
              onCorrect: {
                highlightVertices: ['v1', 'v4'],
                highlightEdges: ['v1-v4'],
                message: '这条边把 $v_4$ 的子树直接接回了根 $v_1$，所以 $low[v_4]=1$。',
              },
            },
            {
              on: 'return',
              u: 'v3',
              v: 'v4',
              question:
                '现在从 $v_4$ 回溯到 $v_3$。$low[v_4]=1<d[v_3]=3$，说明 $v_4$ 的子树能绕到 $v_3$ 的真祖先。接下来 $v_2$ 还会访问 $v_5$ 吗？$v_1$ 还会再处理一次边 $v_1$–$v_4$ 吗？',
              options: [
                {
                  text: '会访问 $v_5$（沿树边 $v_2$–$v_5$）；$v_1$ 不会再处理 $v_1$–$v_4$，这条边已在 $v_4$ 一侧归类',
                  correct: true,
                  explain:
                    '正确。回退到 $v_2$ 后才轮到它的下一个邻点 $v_5$；无向图每条边只处理一次，$v_1$ 再看到 $v_4$ 时这条边已经被处理过。',
                },
                {
                  text: '不会访问 $v_5$，因为 $v_5$ 已经在 $v_4$ 的子树里了',
                  correct: false,
                  explain: '不对。$v_5$ 是 $v_2$ 的邻点，此时还没被访问；$v_4$ 的子树只有 $v_4$ 自己。',
                },
                {
                  text: '$v_1$ 会把 $v_1$–$v_4$ 再当成一条回边记一次',
                  correct: false,
                  explain: '不对。无向图每条边只处理一次，回边 $v_1$–$v_4$ 已在 $v_4$ 处记录过。',
                },
              ],
              onCorrect: {
                highlightVertices: ['v2', 'v5'],
                highlightEdges: ['v2-v5'],
                message: 'DFS 的「回退」不是白走：回到 $v_2$ 之后才轮到它的下一个邻点 $v_5$。',
              },
            },
          ],
        },
        source: { tag: 'original' },
      },
    },
    {
      kind: 'heading',
      level: 3,
      text: '定义：路线、连通、连通分支',
      anchor: 'sec-2-1-def',
    },
    {
      kind: 'definition',
      id: 'def-walk',
      label: '定义 路线、迹、路',
      text: '**路线**（walk）是以顶点开始、顶点和边交替出现、以顶点结束的序列 $v_0, e_1, v_1, \\dots, e_l, v_l$，其中每条边 $e_i$ 的两个端点恰为 $v_{i-1}$ 和 $v_i$；$v_0$、$v_l$ 分别称作**起点**和**终点**，这条路线称作一条 $v_0$-$v_l$ 路线，非负整数 $l$ 称作它的**长度**。长度为 0 的路线（序列中只有一个顶点）称作**平凡路线**。边在序列中不重复出现的路线称作**踪迹**（trail），简称**迹**；顶点在序列中不重复出现的迹称作**路径**（path），简称**路**。路中除起点和终点外的其他顶点称作**内顶点**。',
      counterexample:
        '在 [[fig-2-2]] 中：$v_1$ 是平凡路线，它也是迹和路；$v_1,v_2,v_3,v_2$ 是长度为 3 的 $v_1$-$v_2$ 路线，它**不是迹**（边 $e_2$ 走了两次），更不是路；$v_1,v_2,v_3,v_4,v_2,v_5$ 是长度为 5 的 $v_1$-$v_5$ 迹，但它**不是路**（$v_2$ 出现两次）；$v_1,v_2,v_3,v_4$ 是长度为 3 的 $v_1$-$v_4$ 路，内顶点是 $v_2$ 和 $v_3$。',
      source: { tag: 'textbook', page: 13 },
    },
    {
      kind: 'definition',
      id: 'def-connected',
      label: '定义 连通、连通图',
      text: '若图中存在 $u$-$v$ 路，则称顶点 $u$ 和 $v$ **连通**（connected），否则称它们**不连通**（disconnected）。对于图 $G=\\langle V,E\\rangle$，若顶点集 $V$ 中每对顶点都连通，则称 $G$ **连通**，是**连通图**，否则称 $G$ **不连通**，是**不连通图**。',
      counterexample:
        '「有边相连」不等于「连通」：在 [[fig-2-2]] 中 $v_1$ 与 $v_4$ 之间没有边，但它们连通（$v_1,v_2,v_3,v_4$ 就是一条路）。反过来，教材图 2.3 中 $v_1$ 与 $v_6$ 之间没有任何路，它们不连通——不连通与「离得远」无关，只与有没有路有关。',
      source: { tag: 'textbook', page: 13 },
    },
    {
      kind: 'definition',
      id: 'def-component',
      label: '定义 连通分支',
      text: '图 $G$ 的**极大连通子图**称作 $G$ 的**连通分支**（connected component）：该子图连通，且不是 $G$ 的任何连通子图的真子图。阶为 1 的连通分支称作**平凡连通分支**。事实上，顶点集 $V$ 上的连通关系把 $V$ 划分成若干子集，每个子集 $V_i$ 的点导出子图 $G[V_i]$ 正好形成一个连通分支。',
      counterexample:
        '一个顶点不会同时出现在两个连通分支里，一条边也不会（思考题 2.12）：若 $v$ 同时属于两个分支，这两个分支就能通过 $v$ 互相到达，合起来是一个更大的连通子图，与「极大」矛盾。孤立点自己就是一个平凡连通分支。',
      source: { tag: 'textbook', page: 14 },
    },
    {
      kind: 'p',
      text: '教材把「存在 $u$-$v$ 路线 $\\Rightarrow$ 存在 $u$-$v$ 迹 $\\Rightarrow$ 存在 $u$-$v$ 路」留作思考题 2.1。它是定理 2.1 传递性的关键一步：路线里若重复经过某个顶点，就把两次出现之间的那一段整段删掉，边不会增加、长度只会变短，反复做下去就得到一条路。所以后面凡是要求「路」的地方，都可以先构造路线再整理成路。',
      source: { tag: 'supplement' },
    },
    {
      kind: 'theorem',
      id: 'thm-2-1',
      label: '定理 2.1',
      problem: '「连通」能不能把顶点集切成互不相交的几块？',
      statement: '连通关系是定义在顶点集上的等价关系。',
      idea: '自反靠长度为 0 的平凡路线，对称靠「把路倒过来走」，传递靠「两段路接起来再整理成路」。',
      proof: [
        { text: '自反性：长度为 0 的平凡路线 $u$ 本身就是一条 $u$-$u$ 路，所以 $u$ 与 $u$ 连通。', basis: '路线与路的定义（[[def-walk]]）' },
        { text: '对称性：若存在 $u$-$v$ 路 $u=v_0,v_1,\\dots,v_l=v$，把它倒过来写 $v=v_l,\\dots,v_0=u$ 仍是一条 $v$-$u$ 路。', basis: '无向图里路没有方向' },
        { text: '传递性：设存在 $u$-$v$ 路和 $v$-$w$ 路，把两条路首尾相接得到一条 $u$-$w$ 路线；由思考题 2.1，路线可以整理成路，故 $u$ 与 $w$ 连通。', basis: '思考题 2.1：存在路线 $\\Rightarrow$ 存在路' },
        { text: '三条性质都成立，于是连通关系把 $V$ 划分成若干互不相交的等价类，每个等价类的点导出子图就是一个连通分支。', basis: '等价关系与划分' },
      ],
      proofSource: { tag: 'supplement' },
      necessity:
        '三条性质缺一不可：只保留自反与对称（例如「有公共邻点」这种关系），顶点集就划分不成互不相交的块，后面的连通分支与 DFS 森林都会失去依据。',
      source: { tag: 'textbook', page: 13, bookRef: '定理 2.1' },
    },
    {
      kind: 'theorem',
      id: 'thm-2-2',
      label: '定理 2.2',
      problem: '一次 DFS(G, $u$) 到底能走多远？',
      statement: '从顶点 $u$ 出发运行 DFS 算法，恰能访问与 $u$ 连通的所有顶点。',
      idea: '「不会多」是因为算法只沿边走；「不会漏」是因为递归会穷尽 $u$ 的每一个邻点。',
      proof: [
        { text: '（不会多）算法只在 $v$ 是 $u$ 的邻点且未被访问时才递归调用 DFS(G, $v$)，所以被访问的顶点都能沿一串树边回到 $u$，即与 $u$ 连通。', basis: '算法 2.1 第 2–4 行' },
        { text: '（不会漏）反设存在与 $u$ 连通但未被访问的顶点，取其中与 $u$ 距离最小的一个 $w$，设 $x$ 是某条最短 $u$-$w$ 路上紧邻 $w$ 的顶点。', basis: '反证法 + 最短路' },
        { text: '$x$ 与 $u$ 的距离更小，故已被访问；而 $x$ 的邻点循环一定会检查到 $w$，$w$ 未被访问就会被递归访问，与假设矛盾。', basis: '算法 2.1 第 2–4 行' },
      ],
      proofSource: { tag: 'supplement' },
      necessity:
        '前提是「从 $u$ 出发」且只沿边走：不连通的图上一次调用只能覆盖 $u$ 所在的分支，必须对每个未访问顶点各调用一次，这就是 DFS 森林。',
      source: { tag: 'textbook', page: 16, bookRef: '定理 2.2' },
    },
    {
      kind: 'heading',
      level: 3,
      text: '算法 2.1：DFS',
      anchor: 'sec-2-1-algo',
    },
    {
      kind: 'p',
      text: '如何判定两个顶点是否连通？如何判定一个图是否连通？这些问题可以基于同一个算法解决，称作**深度优先搜索算法**（depth-first search algorithm），简称 **DFS 算法**。该算法从图中的一个指定顶点出发，有序地遍历和该顶点连通的所有顶点。之所以称作「深度优先」，是因为该算法遍历顶点的顺序是优先向图的「深处」访问，即倾向于远离出发点。',
      source: { tag: 'textbook', page: 14 },
    },
    {
      kind: 'algorithm',
      id: 'algo-2-1',
      label: '算法 2.1 DFS',
      input: '图 $G=\\langle V,E\\rangle$，顶点 $u$（起点）',
      output: '所有 visited 属性值为 true 的顶点，也就是与 $u$ 连通的全部顶点',
      preconditions: [
        '本章约定讨论简单图（无自环、无重边）',
        '初值：顶点集 $V$ 中所有顶点的 visited 初值为 false',
        '邻点的访问顺序需固定，结果才可复现（本站在实现中按邻点标签升序）',
      ],
      invariant:
        '递归调用 DFS(G, $v$) 返回时，$v$ 的每个邻点都已被访问：要么在本次调用中被递归访问，要么在更早的时候已经访问过。',
      pseudocode: [
        'u.visited ← true;',
        'foreach (u, v) ∈ E do',
        '  if v.visited = false then',
        '    DFS(G, v);',
      ],
      correctness:
        '由 [[thm-2-2]]，算法运行结束时和 $u$ 连通的所有顶点都被访问过。注意算法运行过程仅依赖于图中每个顶点的局部结构——邻点。',
      complexity: '对于阶为 $n$、边数为 $m$ 的图，DFS 算法的时间复杂度为 $O(n+m)$。',
      storage: '邻接表；每个顶点一个布尔型 visited 属性。',
      python: DFS_PLAIN_PYTHON,
      lab: 'lab-2-1-trace',
      source: { tag: 'textbook', page: 15, bookRef: '算法 2.1' },
    },
    {
      kind: 'algorithm',
      id: 'algo-2-1-df',
      label: '补充：带 d/f 标号与 DFS 森林的 DFS',
      input: '图 $G=\\langle V,E\\rangle$（允许非连通），可选起点 $s$',
      output: '每个顶点的 $d$（发现时刻）、$f$（结束时刻）、$parent$；树边集与回边集；DFS 森林的各个根',
      preconditions: [
        '无向图；每条边只处理一次，跳过父边按**边**而不是按顶点判断（有重边时两者不等价）',
        '邻点按标签升序访问，保证结果可复现',
        '时间变量 time 初值为 0，$d$ 与 $f$ 共用同一个 time',
      ],
      invariant:
        'time 单调递增；任一顶点 $u$ 的区间 $[d[u],f[u]]$ 包含它所有后代的区间（括号性质）；递归栈上顶点的区间两两嵌套。',
      pseudocode: [
        'DFS(u):',
        '  visited[u] ← true; time ← time + 1; d[u] ← time;',
        '  foreach (u, v) ∈ E do',
        '    if 边 (u,v) 已处理过 then continue',
        '    if v 未访问 then',
        '      parent[v] ← u; 记 (u,v) 为树边; DFS(v);',
        '    else if d[v] < d[u] then',
        '      记 (u,v) 为回边;',
        '  time ← time + 1; f[u] ← time;',
        '主过程：依次对每个未访问顶点 s 调用 DFS(s)，每个 s 是一棵 DFS 树的根',
      ],
      correctness:
        '括号性质保证「祖先的区间包含后代的区间」；无向图里非树边只可能是回边（[[lemma-2-1]]）；主过程遍历全部顶点，所以森林的树数正好等于连通分支数。',
      complexity: '$O(n+m)$：每个顶点入栈出栈各一次，每条边被检查常数次。',
      storage: '邻接表；每个顶点记 $d$、$f$、$parent$、visited；另需递归调用栈。',
      python: DFS_FOREST_PYTHON,
      lab: 'lab-2-1-forest',
      source: { tag: 'supplement' },
    },
    {
      kind: 'lab',
      lab: {
        id: 'lab-2-1-forest',
        kind: 'algo-player',
        title: '② DFS 森林：不连通图上会发生什么',
        question:
          '这张图有 3 个连通分支（顶点 6 是孤立点）。单步走一遍 DFS，观察「开始新连通分支」出现几次、三棵 DFS 树各由谁当根，以及回边只出现在哪个分支里。',
        graph: G21_DISC,
        allowed: ALLOWED_DISC,
        start: '1',
        algorithmId: 'algo-2-1-df',
        params: { algorithm: 'dfs' },
        source: { tag: 'original' },
      },
    },
    {
      kind: 'heading',
      level: 3,
      text: '例题：教材表 2.1 的完整运行过程',
      anchor: 'sec-2-1-example',
    },
    {
      kind: 'p',
      text: '表 2.1 是教材在 [[fig-2-2]] 上从 $v_1$ 出发的运行过程。按勘误补入两行后共 23 步（原书印了 21 步，缺的是「访问 $v_4$」和「访问 $v_5$」这两行，详见本节末勘误）。注意教材算法 2.1 不记录边是否处理过，所以最后还会再判断一次 $v_1$ 的邻点 $v_4$；本站实现按边去重，这一步不会出现。',
      source: { tag: 'supplement' },
    },
    {
      kind: 'table',
      caption: '表 2.1　DFS 算法运行过程示例（按勘误补入两行，编号顺延为 1–23）',
      headers: ['步骤', '主要操作'],
      rows: [
        ['1', '调用 DFS(G, $v_1$)'],
        ['2', '$v_1$.visited ← true'],
        ['3', '判断 $v_1$ 的邻点 $v_2$.visited 为 false，递归调用 DFS(G, $v_2$)'],
        ['4', '$v_2$.visited ← true'],
        ['5', '判断 $v_2$ 的邻点 $v_1$.visited 为 true'],
        ['6', '判断 $v_2$ 的邻点 $v_3$.visited 为 false，递归调用 DFS(G, $v_3$)'],
        ['7', '$v_3$.visited ← true'],
        ['8', '判断 $v_3$ 的邻点 $v_2$.visited 为 true'],
        ['9', '判断 $v_3$ 的邻点 $v_4$.visited 为 false，递归调用 DFS(G, $v_4$)'],
        ['10', '$v_4$.visited ← true（勘误补入）'],
        ['11', '判断 $v_4$ 的邻点 $v_1$.visited 为 true'],
        ['12', '判断 $v_4$ 的邻点 $v_2$.visited 为 true'],
        ['13', '判断 $v_4$ 的邻点 $v_3$.visited 为 true'],
        ['14', 'DFS(G, $v_4$) 结束'],
        ['15', 'DFS(G, $v_3$) 结束'],
        ['16', '判断 $v_2$ 的邻点 $v_4$.visited 为 true'],
        ['17', '判断 $v_2$ 的邻点 $v_5$.visited 为 false，递归调用 DFS(G, $v_5$)'],
        ['18', '$v_5$.visited ← true（勘误补入）'],
        ['19', '判断 $v_5$ 的邻点 $v_2$.visited 为 true'],
        ['20', 'DFS(G, $v_5$) 结束'],
        ['21', 'DFS(G, $v_2$) 结束'],
        ['22', '判断 $v_1$ 的邻点 $v_4$.visited 为 true'],
        ['23', 'DFS(G, $v_1$) 结束'],
      ],
      source: { tag: 'textbook', page: 15, bookRef: '表 2.1', errata: '按勘误在步骤 9、16 之后各补入一行 visited ← true' },
    },
    {
      kind: 'example',
      id: 'ex-2-1-main',
      label: '例 2.1（教材图 2.2 + 表 2.1）',
      text: '在 [[fig-2-2]] 上从 $v_1$ 出发运行 DFS（邻点按标签升序）：访问顺序为 $v_1\\to v_2\\to v_3\\to v_4\\to v_5$；树边为 $v_1$–$v_2$、$v_2$–$v_3$、$v_3$–$v_4$、$v_2$–$v_5$，回边为 $v_1$–$v_4$、$v_2$–$v_4$，与教材表 2.1、图 2.4 一致。补充实现的 $d$、$f$（共用同一个时钟）为 $d=[1,2,3,4,7]$、$f=[10,9,6,5,8]$：注意 $d[v_5]=7$ 而不是 5，因为 $v_4$ 结束时已经用掉了 5、6 两个时刻。在这张图上 $v_2$ 是唯一的割点，$v_2$–$v_5$ 是唯一的割边。',
      graph: G_FIG22,
      marks: {
        vertices: { v2: ['cut'] },
        edges: {
          'v1-v2': ['tree'],
          'v2-v3': ['tree'],
          'v3-v4': ['tree'],
          'v2-v5': ['tree'],
          'v1-v4': ['back'],
          'v2-v4': ['back'],
        },
      },
      source: { tag: 'textbook', page: 15, bookRef: '表 2.1、图 2.4' },
    },
    {
      kind: 'heading',
      level: 3,
      text: '本节练习',
      anchor: 'sec-2-1-ex',
    },
    {
      kind: 'exercise',
      exercise: {
        id: 'ex-2-1-a',
        kind: 'understand',
        level: 1,
        prompt: '关于连通与 DFS，下列哪些说法正确？（可多选）',
        multi: true,
        options: [
          {
            text: '连通关系是等价关系，因此一个顶点不会同时属于两个连通分支',
            correct: true,
            explain: '正确：等价关系把顶点集划分成互不相交的等价类，每个等价类对应一个连通分支。',
          },
          {
            text: '从任一顶点出发运行一次 DFS，若访问了图中所有顶点，则该图连通',
            correct: true,
            explain: '正确：由定理 2.2，访问到的恰好是与起点连通的所有顶点；访问了全部顶点就说明图连通。',
          },
          {
            text: 'DFS 的访问顺序只由图的结构决定，与邻点的访问顺序无关',
            correct: false,
            explain: '不正确：教材明确说访问顺序「取决于邻点的访问顺序」，例如可能是 $v_1,v_2,v_3,v_4,v_5$，也可能是 $v_1,v_2,v_5,v_4,v_3$。',
          },
          {
            text: '在非连通图上运行一次 DFS(G, $u$) 就能找出图的所有连通分支',
            correct: false,
            explain: '不正确：一次调用只覆盖 $u$ 所在的分支；要找出所有分支，必须对每个未访问顶点各调用一次。',
          },
        ],
        hints: [
          '先回想定理 2.1 的三条性质和「划分」的含义。',
          '教材在印刷页 15 明确指出访问顺序取决于邻点的访问顺序。',
        ],
        solution:
          '正确的是前两条。连通关系是等价关系 ⇒ 顶点集被划分成互不相交的连通分支；由定理 2.2，一次 DFS 访问了全部顶点 ⇔ 图连通。后两条错在：访问顺序依赖邻点顺序；非连通图必须跑成 DFS 森林才能得到全部分支。',
        source: { tag: 'original' },
      },
    },
    {
      kind: 'exercise',
      exercise: {
        id: 'ex-2-1-b',
        kind: 'derive',
        level: 2,
        prompt: '在下图上从顶点 1 出发运行 DFS（邻点按标签升序）。最后被发现的顶点是哪一个？请输入它的标签。',
        graph: G21_EX,
        validator: 'dfs-last',
        validatorParams: { start: '1' },
        answer: '3',
        hints: [
          '从 1 出发，1 的邻点按升序是 2、3，先深入 2。',
          '2 的邻点按升序是 1、4、6；1 已访问，接着沿树边走到 4，再从 4 走到 5，从 5 走到 6。',
          '6 的邻点 2 已访问且是祖先，记为回边后一路回退；回到 1 之后，1 还有一个邻点 3 没被访问。',
        ],
        solution:
          '访问顺序为 $1\\to2\\to4\\to5\\to6\\to3$，所以最后被发现的顶点是 3。树边为 1–2、2–4、4–5、5–6、1–3，回边为 6–2。',
        source: { tag: 'original' },
      },
    },
    {
      kind: 'exercise',
      exercise: {
        id: 'ex-2-1-c',
        kind: 'proof',
        level: 3,
        prompt: '证明定理 2.1：连通关系是定义在顶点集上的等价关系。',
        hints: [
          '等价关系要证三条：自反、对称、传递。',
          '自反用长度为 0 的平凡路线；对称把路倒过来写。',
          '传递时先拼出 $u$-$w$ 路线，再说明路线可以整理成路。',
        ],
        solution:
          '自反：平凡路线 $u$ 就是一条 $u$-$u$ 路，故 $u$ 与 $u$ 连通。对称：若 $u=v_0,v_1,\\dots,v_l=v$ 是一条 $u$-$v$ 路，则 $v=v_l,\\dots,v_0=u$ 是一条 $v$-$u$ 路。传递：把 $u$-$v$ 路与 $v$-$w$ 路首尾相接得到一条 $u$-$w$ 路线；由思考题 2.1，路线可整理成路，故 $u$ 与 $w$ 连通。三条性质成立，所以连通关系是等价关系。',
        selfCheck: [
          '是否分别验证了自反、对称、传递三条？',
          '自反是否用了长度为 0 的平凡路线？',
          '对称是否说明了「把路倒过来仍是路」？',
          '传递是否先拼出路线、再说明路线可以整理成路？',
        ],
        source: { tag: 'original' },
      },
    },
    {
      kind: 'heading',
      level: 3,
      text: '复习卡',
      anchor: 'sec-2-1-cards',
    },
    {
      kind: 'cards',
      cards: [
        {
          id: 'card-2-1-1',
          front: '路线、迹、路三者的区别是什么？',
          back: '路线只要求相邻顶点由边相连；迹要求边不重复；路要求顶点不重复（因而边也不重复）。长度为 0 的平凡路线既是迹也是路。',
          oneLine: '边不重复 → 迹；顶点不重复 → 路。',
          tags: ['路线', '迹', '路'],
        },
        {
          id: 'card-2-1-2',
          front: 'DFS 能解决哪些连通性问题？',
          back: '从 $u$ 出发运行一次 DFS：访问过 $v$ ⇔ $u$ 与 $v$ 连通；访问了全部顶点 ⇔ 图连通；对每个未访问顶点各调用一次即可找出所有连通分支（DFS 森林）。复杂度 $O(n+m)$。',
          oneLine: '一次 DFS 判两点连通；森林的树数就是连通分支数。',
          tags: ['DFS', '连通分支'],
        },
        {
          id: 'card-2-1-3',
          front: '教材算法 2.1 与带 $d$/$f$ 标号的 DFS 有什么区别？',
          back: '算法 2.1 只记 visited，输出「访问了哪些顶点」；补充实现再记发现时刻 $d$、结束时刻 $f$ 和 parent，从而得到树边、回边与 DFS 森林。$d$ 与 $f$ 共用同一个时钟，所以 $d$ 不一定连续。',
          oneLine: '算法 2.1 只判连通；$d$/$f$ 版本才给出 DFS 树。',
          tags: ['DFS', '易错'],
        },
      ],
    },
    {
      kind: 'errata',
      items: [
        {
          page: 15,
          location: '表 2.1 步骤 9 之后',
          applicable: true,
          printed:
            '步骤 9「判断 v₃ 的邻点 v₄.visited 为 false，递归调用 DFS(G, v₄)」之后直接是步骤 10「判断 v₄ 的邻点 v₁.visited 为 true」，中间没有「v₄.visited ← true」这一行。',
          corrected: '在步骤 9 下方增加一行「v₄.visited ← true」。',
          affects: ['本节表 2.1 已按 23 步给出', '例 2.1 的运行过程说明'],
          status: 'verified',
        },
        {
          page: 15,
          location: '表 2.1 步骤 16 之后',
          applicable: true,
          printed:
            '步骤 16「判断 v₂ 的邻点 v₅.visited 为 false，递归调用 DFS(G, v₅)」之后直接是步骤 17「判断 v₅ 的邻点 v₂.visited 为 true」，中间没有「v₅.visited ← true」这一行。',
          corrected: '在步骤 16 下方增加一行「v₅.visited ← true」。',
          affects: ['本节表 2.1 已按 23 步给出'],
          status: 'verified',
        },
      ],
    },
  ],
  labs: ['lab-2-1-trace', 'lab-2-1-forest'],
  exercises: ['ex-2-1-a', 'ex-2-1-b', 'ex-2-1-c'],
  cards: ['card-2-1-1', 'card-2-1-2', 'card-2-1-3'],
  requires: [],
  usedBy: ['sec-2-2', 'sec-2-3'],
  terms: [
    { zh: '路线', en: 'walk' },
    { zh: '迹', en: 'trail', aliases: ['踪迹'] },
    { zh: '路', en: 'path', aliases: ['路径'] },
    { zh: '连通', en: 'connected' },
    { zh: '连通图', en: 'connected graph' },
    { zh: '连通分支', en: 'connected component' },
    { zh: '平凡连通分支', en: 'trivial connected component' },
    { zh: '深度优先搜索', en: 'depth-first search', aliases: ['DFS'] },
    { zh: 'DFS 森林', en: 'DFS forest' },
    { zh: '发现时刻', en: 'discovery time' },
    { zh: '结束时刻', en: 'finishing time' },
  ],
};

const sec22: Section = {
  id: 'sec-2-2',
  chapter: 2,
  number: '2.2',
  title: '割点和割边',
  page: 17,
  opening: '一些图虽然连通，但连通得非常脆弱：仅删除某个顶点或某条边就不再连通。',
  blocks: [
    {
      kind: 'callout',
      tone: 'tip',
      title: '考点速览',
      items: [
        '两个定义先分清：[[def-cut-vertex|割点]]是删掉该顶点后连通分支数变多，[[def-bridge|割边]]是删掉该边后连通分支数变多；非连通图上必须用「分支数变多」这个广义说法，孤立点删掉后分支数反而减少。',
        '[[algo-2-2|算法 2.2 DFSCV]] 只多记两样东西：访问次序 $d[u]$ 与 $low[u]$（$u$ 及其后代通过后向边能到达的最小 $d$ 值，初值 $d[u]$）。更新规则只有两条——树边用 $low[v]$ 压 $low[u]$，后向边用 $d[v]$ 压 $low[u]$。',
        '割点判定分两种情形：非根顶点 $u$ 是割点 $\\iff$ 存在子顶点 $v$ 使 $low[v]\\ge d[u]$（[[thm-2-5|定理 2.5]]）；根顶点是割点 $\\iff$ 至少 2 个子顶点（[[thm-2-6|定理 2.6]]）。',
        '割边判定：树边 $(u,v)$ 是割边 $\\iff low[v]>d[u]$。与割点只差一个等号：$low[v]=d[u]$ 说明 $v$ 的子树能绕回 $u$ 自己，所以删 $u$ 会断（$u$ 是割点）、删边 $(u,v)$ 却不断。',
        '复杂度与 [[sec-2-1|2.1 的 DFS]] 相同：$O(n+m)$；存储上每个顶点多记 $d$、$low$、$parent$、$children$、$isCutVertex$。',
        '易错：教材伪代码按**顶点**判断父边（$v\\ne u.parent$），有重边时会漏掉平行于父边的那条回路，本站实现按**边**判断。',
        '易错：把 $low[v]\\ge d[u]$ 直接套到根上——根没有祖先，条件失效，必须单独用「至少 2 个子顶点」。',
        '易错：非连通图要对每个未访问顶点各调用一次 DFSCV，否则只判到起点所在的那个分支。',
        '易错：无向图里非树边一定是后向边，且关联祖先-后代（[[lemma-2-1|引理 2.1]]），所以不存在「横叉边」这种第三类边。',
        '本节例图的答案要能默写：割点 $\\{3,5\\}$、唯一割边 $5\\text{–}6$；加边 $2\\text{–}6$ 之后既无割点也无割边。',
      ],
    },
    {
      kind: 'p',
      text: '这一节要回答一个看似细小、却最容易记混的问题：**为什么判定割点用 $low[v] \\ge d[u]$，判定割边却要用 $low[v] > d[u]$？** 差的那一个等号，正好对应「能不能绕回 $u$ 自己」。下面按五步走：先猜、再追踪、再讲透、再改图、最后换图自测。',
      source: { tag: 'supplement' },
    },
    {
      kind: 'callout',
      tone: 'tip',
      title: '本节路线',
      text: '① 先猜割点/割边并用删点删边验证 → ② 单步追踪 DFS，在 4 返回 3 时暂停 → ③ 讲透 $low[4]=d[3]=3$ 推出两个判定条件 → ④ 预测加边 2–6 后答案是否改变并重跑 → ⑤ 换一张图自测并复习。',
    },
    {
      kind: 'lab',
      lab: {
        id: 'lab-2-2-guess',
        kind: 'predict-delete',
        title: '① 先猜：这张图的割点和割边',
        question:
          '先凭直觉在图上点选你认为是割点的顶点（切到「删边实验」选割边），提交。答错不会直接给答案，而是让你逐个删掉顶点/边，看连通分量数是否变多。',
        graph: G22,
        allowed: ALLOWED,
        start: '1',
        params: {
          guided: [
            { kind: 'vertex', key: '3', note: '删掉 3 之后，1、2 与 4、5、6 还能连上吗？' },
            { kind: 'vertex', key: '5', note: '删掉 5 之后，6 去了哪里？' },
            { kind: 'vertex', key: '1', note: '删掉 1 之后图还连通吗？' },
            { kind: 'edge', key: '5-6', note: '删掉 5–6 之后 6 还连得上吗？' },
            { kind: 'edge', key: '3-4', note: '删掉 3–4 之后，4 还能通过 4–5–3 回到 3 吗？' },
          ],
        },
        source: { tag: 'original' },
      },
    },
    {
      kind: 'heading',
      level: 3,
      text: '定义与充要条件',
      anchor: 'sec-2-2-def',
    },
    {
      kind: 'definition',
      id: 'def-cut-vertex',
      label: '定义 割点（cut vertex）',
      text: '狭义而言，对于**连通图** $G=\\langle V,E\\rangle$ 和顶点 $v\\in V$，若图 $G-v$ 不连通，则 $v$ 称作 $G$ 的**割点**，又称**关节点**（articulation point）。广义而言，对于图 $G$ 和顶点 $v\\in V$，若 $G-v$ 的连通分支数量大于 $G$ 的连通分支数量，则 $v$ 称作 $G$ 的割点。',
      counterexample:
        '「删掉它图就不连通」和「删掉它连通分支变多」在非连通图上并不等价：孤立点删掉后分支数反而减少，所以广义定义才用「分支数变多」。本节的图是连通的，两种说法一致。',
      source: { tag: 'textbook', page: 17 },
    },
    {
      kind: 'definition',
      id: 'def-bridge',
      label: '定义 割边（cut edge / bridge）',
      text: '对于图 $G=\\langle V,E\\rangle$ 和边 $e\\in E$，若图 $G-e$ 的连通分支数量大于 $G$ 的连通分支数量，则 $e$ 称作 $G$ 的**割边**，又称**桥**（bridge）。',
      source: { tag: 'textbook', page: 18 },
    },
    {
      kind: 'theorem',
      id: 'thm-2-3',
      label: '定理 2.3',
      problem: '不删点、只看结构：割点把图「卡」在哪里？',
      statement:
        '对于连通图 $G=\\langle V,E\\rangle$ 和顶点 $v\\in V$，$v$ 是 $G$ 的割点当且仅当存在顶点集 $V$ 的两个不相交的非空子集 $V_i$ 和 $V_j$，对于任意顶点 $u\\in V_i$ 和 $w\\in V_j$，每条 $u$-$w$ 路都经过 $v$。',
      idea: '割点就是「咽喉」：它把图分成两块，任何从一块到另一块的路都必须穿过它。',
      proof: [
        { text: '（⇒）设 $v$ 是割点，则 $G-v$ 至少有两个连通分支，取其中两个分支的顶点集作为 $V_i$、$V_j$。', basis: '割点定义' },
        { text: '若存在一条不经过 $v$ 的 $u$-$w$ 路，则它在 $G-v$ 中仍连通，与 $u$、$w$ 分属不同分支矛盾。' },
        { text: '（⇐）反设 $v$ 不是割点，则 $G-v$ 连通，于是 $V_i$ 中的 $u$ 与 $V_j$ 中的 $w$ 在 $G-v$ 中有一条路，它不经过 $v$，与条件矛盾。' },
      ],
      proofSource: { tag: 'supplement' },
      logicalForm: '充要',
      source: { tag: 'textbook', page: 18, bookRef: '定理 2.3' },
    },
    {
      kind: 'theorem',
      id: 'thm-2-4',
      label: '定理 2.4',
      problem: '同样的问题换成边：割边把图「卡」在哪里？',
      statement:
        '对于连通图 $G=\\langle V,E\\rangle$ 和边 $e\\in E$，$e$ 是 $G$ 的割边当且仅当存在顶点集 $V$ 的两个不相交的非空子集 $V_i$ 和 $V_j$，对于任意顶点 $u\\in V_i$ 和 $w\\in V_j$，每条 $u$-$w$ 路都经过 $e$。',
      idea: '与定理 2.3 完全平行，只是把「经过顶点 $v$」换成「经过边 $e$」。',
      logicalForm: '充要',
      source: { tag: 'textbook', page: 18, bookRef: '定理 2.4' },
    },
    {
      kind: 'heading',
      level: 3,
      text: '算法 2.2：DFSCV',
      anchor: 'sec-2-2-algo',
    },
    {
      kind: 'p',
      text: '如何判定一个顶点是否为割点？如何找出图中所有割点？这些问题可以通过扩展 DFS 算法解决，扩展之后的伪代码如算法 2.2 所示，记作 DFSCV 算法。该算法从连通图中任意一个指定顶点出发，按 DFS 的方式有序地遍历所有顶点，并找出所有割点。',
      source: { tag: 'textbook', page: 19 },
    },
    {
      kind: 'algorithm',
      id: 'algo-2-2',
      label: '算法 2.2 DFSCV',
      input: '连通图 $G=\\langle V,E\\rangle$，顶点 $u$（起点）',
      output: '每个顶点的 $d$、$low$、$parent$、$children$，以及割点标记 $isCutVertex$',
      preconditions: [
        '输入是连通无向图（教材伪代码假设连通；扩展到非连通图只需对每个未访问顶点各调用一次）',
        '邻接顺序固定（本站在实现中按邻点标签升序），结果才可复现',
      ],
      invariant:
        '$low[u]$ 在 $u$ 的调用结束时才达到最终值：它等于 $u$ 及其后代顶点通过后向边能到达的最小 $d$ 值。',
      pseudocode: DFSCV_PSEUDOCODE,
      correctness:
        '算法在回溯（第 9–10 行之后）才用子顶点 $v$ 的最终 $low[v]$ 更新 $u$，此时 $v$ 的子树已全部探明。第 11–12 行对应定理 2.6（根至少 2 个子顶点才是割点），第 13–14 行对应定理 2.5（非根的情形）。第 15–16 行保证后向边把 $u$ 的 $low$ 压到祖先的 $d$。',
      complexity: '对于阶为 $n$、边数为 $m$ 的图，DFSCV 算法的时间复杂度为 $O(n+m)$，和 DFS 算法相同。',
      storage: '邻接表；每个顶点多记 $d$、$low$、$parent$、$children$、$isCutVertex$ 五个属性。',
      python: DFSCV_PYTHON,
      lab: 'lab-2-2-trace',
      source: { tag: 'textbook', page: 19, bookRef: '算法 2.2' },
    },
    {
      kind: 'p',
      text: '相比 DFS 算法，DFSCV 的第一项扩展是记录每个顶点被访问的次序 $d$ 以及它的父顶点 $parent$；$u$ 的 $children$ 记录它的子顶点数量。$low$ 属性表示 $u$ 及其后代顶点通过后向边关联的邻点的最早访问次序（即最小的 $d$ 属性值），初值为 $u.d$。每发现一条后向边 $(u,v)$，就尝试用 $v.d$ 降低 $u.low$；每发现一条树边 $(u,v)$，就尝试用 $v.low$ 降低 $u.low$。',
      source: { tag: 'textbook', page: 20 },
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: '一个容易忽略的细节',
      text: '教材第 15 行写的是「$v \\ne u.parent$」，即按**顶点**判断父边。在有重边的图里，平行于父边的那条边会被误当成父边跳过，从而漏掉一条本该计入的回路。本站实现改为按**边**判断：只有与父边同一条边才跳过。',
    },
    {
      kind: 'lab',
      lab: {
        id: 'lab-2-2-trace',
        kind: 'dfs-trace',
        title: '② 再追踪：单步走一遍 DFS',
        question:
          '从顶点 1 出发，按邻点编号升序做 DFS。观察树边、回边、调用栈，以及每一步的 $d$、$low$。走到「从 4 回溯到 3」时会停下来问你一个问题。',
        graph: G22,
        allowed: ALLOWED,
        start: '1',
        algorithmId: 'algo-2-2',
        params: {
          pauses: [
            {
              on: 'return',
              u: '3',
              v: '4',
              question:
                '此刻 low[4] = 3，而 d[3] = 3。4 的子树（4、5、6）有一条后向边 5–3 回到 3。那么 3 是不是割点？树边 3–4 是不是割边？',
              options: [
                {
                  text: '3 是割点，3–4 不是割边',
                  correct: true,
                  explain:
                    '正确。low[4] = 3 ≥ d[3] = 3，说明 4 的子树绕不回 3 的真祖先，所以删掉 3 会让 4、5、6 与 1、2 断开，3 是割点；但 4 还能沿 4–5–3 回到 3，所以删掉边 3–4 图仍然连通，3–4 不是割边。',
                },
                {
                  text: '3 是割点，3–4 也是割边',
                  correct: false,
                  explain: '不对。删掉边 3–4 之后，4 仍然可以走 4–5–3 回到 3，图还是连通的。',
                },
                {
                  text: '3 不是割点，因为 4 的子树能回到 3',
                  correct: false,
                  explain:
                    '不对。「能回到 3」恰恰说明绕不过 3：删掉 3 之后这条路也断了，所以 3 是割点。',
                },
              ],
              onCorrect: {
                highlightVertices: ['3', '4', '5'],
                highlightEdges: ['4-5', '5-3'],
                message: '高亮的路 4–5–3 就是「绕过树边 3–4」的那条回路。',
              },
            },
          ],
        },
        source: { tag: 'original' },
      },
    },
    {
      kind: 'p',
      text: '在教材的图 2.8 中，树边用实线箭头表示、后向边用虚线表示；所有树边导出的子图称作 **DFS 树**。树边是「从父顶点访问子顶点经过的边」，其余边称作**后向边**。',
      source: { tag: 'textbook', page: 20 },
    },
    {
      kind: 'theorem',
      id: 'lemma-2-1',
      label: '引理 2.1',
      problem: '无向图里，非树边一定「往回」连吗？',
      statement:
        '后向边关联一对祖先-后代顶点。',
      idea:
        'DFS 树刻画了递归调用关系，对后代顶点的访问更晚、递归调用结束更早。因此当 $u$ 看到一条连向已访问顶点 $v$ 的边时，$v$ 只能是 $u$ 的祖先（若 $v$ 是后代，它一定还没结束，且这条边会作为树边被处理）。',
      source: { tag: 'textbook', page: 21, bookRef: '引理 2.1', errata: '按勘误补入「DFS 树刻画了递归调用关系……」一句' },
    },
    {
      kind: 'theorem',
      id: 'thm-2-5',
      label: '定理 2.5',
      problem: '非根顶点 $u$ 什么时候是割点？',
      statement:
        '若顶点 $u$ 不是根顶点，则 $u$ 是割点当且仅当 $u$ 有子顶点 $v$ 满足：不存在这样一条后向边，其一个端点是 $v$ 或其后代顶点，另一个端点是 $u$ 的祖先顶点。',
      idea:
        '把「不存在这样的后向边」翻译成 $low$ 的语言，就是 $low[v] \\ge d[u]$：$v$ 的子树里所有后向边最多回到 $u$ 自己，回不到 $u$ 的真祖先。',
      proof: [
        { text: '（⇒）设 $u$ 是割点且不是根，取 $u$ 的父顶点 $p$。$u$ 至少有一个子顶点 $v$，使得 $v$ 的子树与 $p$ 之间在 $G-u$ 中不连通。', basis: '割点定义与 DFS 树结构' },
        { text: '若存在后向边从 $v$ 的子树连到 $u$ 的祖先，则 $v$ 的子树可以绕过 $u$ 到达 $p$，矛盾。所以这样的后向边不存在。' },
        { text: '（⇐）若 $u$ 有子顶点 $v$ 满足条件，则 $v$ 的子树中任何顶点都只能通过 $u$ 才能到达 $u$ 的祖先；删去 $u$ 后，$v$ 的子树与其余部分断开，故 $u$ 是割点。' },
      ],
      proofSource: { tag: 'supplement' },
      logicalForm: '充要',
      source: { tag: 'textbook', page: 22, bookRef: '定理 2.5' },
    },
    {
      kind: 'theorem',
      id: 'thm-2-6',
      label: '定理 2.6',
      problem: '根顶点不能套用上面的条件，它什么时候是割点？',
      statement: '若顶点 $u$ 是根顶点，则 $u$ 是割点当且仅当 $u$ 有至少 2 个子顶点。',
      idea:
        '根没有祖先，所以「子树回不到祖先」这条理由对根失效。若根只有一个子顶点，删掉根后其余顶点仍通过这个子顶点连通；只有根有至少两个子顶点时，不同子树之间才只能靠根相连。',
      logicalForm: '充要',
      source: { tag: 'textbook', page: 22, bookRef: '定理 2.6' },
    },
    {
      kind: 'heading',
      level: 3,
      text: '把两个条件放在一起看',
      anchor: 'sec-2-2-why',
    },
    {
      kind: 'p',
      text: '设 $(u,v)$ 是 DFS 树边，回溯到 $u$ 时 $low[v]$ 已是最终值。此时只需要比较 $low[v]$ 和 $d[u]$：',
      source: { tag: 'supplement' },
    },
    {
      kind: 'formula',
      tex: '\\text{非根 }u\\text{ 是割点} \\iff \\exists\\text{ 子顶点 }v:\\ low[v] \\ge d[u]',
      label: '割点条件（由定理 2.5 改写）',
    },
    {
      kind: 'formula',
      tex: '\\text{树边 }(u,v)\\text{ 是割边} \\iff low[v] > d[u]',
      label: '割边条件（补充讲解）',
    },
    {
      kind: 'callout',
      tone: 'intuition',
      title: '差的那个等号到底差在哪',
      text: '$low[v] = d[u]$ 表示 $v$ 的子树**能回到 $u$ 自己**，但回不到 $u$ 的祖先。此时删掉 $u$ 图会断（$u$ 是割点），删掉边 $(u,v)$ 图却不断（因为还有路绕回 $u$）。$low[v] > d[u]$ 表示 $v$ 的子树**连 $u$ 都绕不回去**，这时删掉边 $(u,v)$ 图才会断。所以割点用 $\\ge$，割边用 $>$。',
    },
    {
      kind: 'table',
      caption: '本节主图从顶点 1 出发的 DFS 结果（表中数值由上方实验的算法运行得到，并已在自动测试 tests/dfs.test.ts 中固定）',
      headers: ['顶点', 'd', 'low', 'parent', '在 DFS 树中的角色'],
      rows: [
        ['1', '1', '1', 'null', '根，只有 1 个子顶点 → 不是割点'],
        ['2', '2', '1', '1', '子顶点 3 的 low[3]=1 < d[2]=2 → 2 不是割点'],
        ['3', '3', '1', '2', '子顶点 4 的 low[4]=3 ≥ d[3]=3 → 3 是割点'],
        ['4', '4', '3', '3', '树边 3–4：low[4]=3 不大于 d[3]=3 → 不是割边'],
        ['5', '5', '3', '4', '子顶点 6 的 low[6]=6 ≥ d[5]=5 → 5 是割点'],
        ['6', '6', '6', '5', '树边 5–6：low[6]=6 > d[5]=5 → 5–6 是割边'],
      ],
      source: { tag: 'supplement' },
    },
    {
      kind: 'lab',
      lab: {
        id: 'lab-2-2-why',
        kind: 'dfs-trace',
        title: '③ 讲透：≥ 与 > 的分界',
        question:
          '同一张图再走一遍，这次在两处回溯时提问：一处是 low[4] = d[3]（相等），一处是 low[6] > d[5]（严格大于）。对比这两处，就能看出割点与割边判定条件的差别。',
        graph: G22,
        allowed: ALLOWED,
        start: '1',
        algorithmId: 'algo-2-2',
        params: {
          pauses: [
            {
              on: 'return',
              u: '3',
              v: '4',
              question: 'low[4] = 3 = d[3]（相等）。此时 3 是割点吗？树边 3–4 是割边吗？',
              options: [
                {
                  text: '3 是割点，3–4 不是割边',
                  correct: true,
                  explain: '正确：相等说明 4 的子树能回到 3，但回不到 3 的祖先，所以 3 是割点；删掉边 3–4 后 4 还能走 4–5–3 回来，所以 3–4 不是割边。',
                },
                { text: '3 和 3–4 都是', correct: false, explain: '不对。删掉边 3–4 后 4 仍可经 4–5–3 回到 3。' },
                { text: '3 和 3–4 都不是', correct: false, explain: '不对。删掉顶点 3 后，4、5、6 与 1、2 断开。' },
              ],
              onCorrect: {
                highlightVertices: ['3', '4', '5'],
                highlightEdges: ['4-5', '5-3'],
                message: '这条 4–5–3 的回路，正是 3–4 不是割边的原因。',
              },
            },
            {
              on: 'return',
              u: '5',
              v: '6',
              question: 'low[6] = 6 > d[5] = 5（严格大于）。此时 5 是割点吗？树边 5–6 是割边吗？',
              options: [
                {
                  text: '5 是割点，5–6 是割边',
                  correct: true,
                  explain: '正确：6 的子树既回不到 5 的祖先，也回不到 5 自己，所以删掉 5 会断，删掉边 5–6 也会断。',
                },
                { text: '5 是割点，但 5–6 不是割边', correct: false, explain: '不对。6 没有任何回到 5 的回路，删掉 5–6 后 6 就孤立了。' },
                { text: '5 不是割点，5–6 是割边', correct: false, explain: '不对。删掉 5 之后 6 也会被孤立。' },
              ],
              onCorrect: {
                highlightVertices: ['5', '6'],
                highlightEdges: ['5-6'],
                message: '6 是叶子，没有任何后向边，所以 low[6] = d[6] = 6 > d[5]。',
              },
            },
          ],
        },
        source: { tag: 'original' },
      },
    },
    {
      kind: 'example',
      id: 'ex-2-2-main',
      label: '例 2.2（原创）',
      text: '在本节主图上从顶点 1 出发做 DFS：访问顺序为 $1\\to2\\to3\\to4\\to5\\to6$，$d=[1,2,3,4,5,6]$，$low=[1,1,1,3,3,6]$。割点为 $\\{3,5\\}$，割边只有 $5\\text{–}6$。注意 $low[4]=3=d[3]$：它同时解释了「3 是割点」和「3–4 不是割边」这两件事。',
      graph: G22,
      marks: { vertices: { '3': ['cut'], '5': ['cut'] }, edges: { '5-6': ['bridge'] } },
      source: { tag: 'original' },
    },
    {
      kind: 'lab',
      lab: {
        id: 'lab-2-2-modify',
        kind: 'custom',
        title: '④ 改一条边：加边 2–6 之后',
        question:
          '先预测：给这张图加一条边 2–6，割点集合和割边集合会不会改变？选好预测后点「加边并重跑」，再对照原图与新图的 $d$、$low$、树边。还可以把起点换成 3，观察根的判定规则。',
        graph: G22,
        allowed: ALLOWED,
        start: '1',
        params: {
          component: 'modify-edge',
          modification: { type: 'add-edge', u: '2', v: '6' },
          starts: ['1', '3'],
          notes: [
            '加边 2–6 后，6 有了回路 6–2–3–4–5–6，5–6 不再是割边；4 的子树也能经 5–6–2 绕回 2，low[4] 降到 2，于是 3 不再是割点。',
            '把起点换成 3：3 变成根，此时它有 2 个子顶点，按定理 2.6 它是割点——同一张图，起点不同，DFS 树不同，但「图本身的割点集合」不变。',
          ],
        },
        source: { tag: 'original' },
      },
    },
    {
      kind: 'lab',
      lab: {
        id: 'lab-2-2-selftest',
        kind: 'custom',
        title: '⑤ 换图自测并复习',
        question: '换一张图考自己一次。答错时系统会记下当时的图、起点和你选的答案，之后可以一键回到出错现场重做。',
        graph: G22_QUIZ,
        allowed: ALLOWED,
        start: '1',
        params: {
          component: 'self-test',
          quiz: {
            graph: G22_QUIZ,
            start: '1',
            ask: 'cut-vertices',
            prompt: '在这张新图上选出全部割点（再切换到「选割边」做一遍）。',
          },
          card: {
            front: '非根顶点 $u$ 是割点、树边 $(u,v)$ 是割边，条件分别是什么？',
            back: '割点：$low[v] \\ge d[u]$；割边：$low[v] > d[u]$。根顶点单独判断：DFS 树中孩子数 $\\ge 2$ 才是割点。',
            oneLine: '能回到 $u$ 自己 → 是割点但不是割边；连 $u$ 都回不去 → 也是割边。',
          },
        },
        source: { tag: 'original' },
      },
    },
    {
      kind: 'heading',
      level: 3,
      text: '本节练习',
      anchor: 'sec-2-2-ex',
    },
    {
      kind: 'exercise',
      exercise: {
        id: 'ex-2-2-a',
        kind: 'understand',
        level: 1,
        prompt: '关于割点与割边，下列哪些说法正确？（可多选）',
        multi: true,
        options: [
          {
            text: '删去一条割边，连通分支数恰好增加 1',
            correct: true,
            explain: '正确：删一条边最多让一个分支裂成两个，而割边恰好让它裂开。',
          },
          {
            text: '割点关联的边不一定是割边',
            correct: true,
            explain: '正确：本节主图里 3 是割点，但 3–4、3–1、3–2、3–5 都不是割边。',
          },
          {
            text: '割边的两个端点都是割点',
            correct: false,
            explain: '不正确：三角形 1–2–3 再挂一条边 3–4，则 3–4 是割边，但 4 不是割点（删掉 4 剩下的三角形仍连通）。',
          },
          {
            text: '有割点的图一定有割边',
            correct: false,
            explain: '不正确：两个三角形共用一个顶点时，该顶点是割点，但所有边都在圈上，没有割边。',
          },
        ],
        hints: ['先想一个「割边但端点不是割点」的最小例子。', '再想一个「有割点但没有割边」的例子。'],
        solution:
          '正确选项是前两条。割边的端点不一定是割点（叶子端点就不是）；有割点的图也不一定有割边（两个三角形共点时没有割边）。',
        source: { tag: 'original' },
      },
    },
    {
      kind: 'exercise',
      exercise: {
        id: 'ex-2-2-b',
        kind: 'derive',
        level: 2,
        prompt: '在本节主图上，同时删去顶点 3 和顶点 5，剩下几个连通分支？请输入一个整数。',
        graph: G22,
        validator: 'components-after-delete',
        validatorParams: { delete: ['3', '5'] },
        hints: ['删掉 3 和 5 之后，哪些边还留下？', '剩下顶点 1、2、4、6，边只剩 1–2。'],
        solution: '剩下顶点 1、2、4、6，只有边 1–2 还在，因此是 3 个连通分支：{1,2}、{4}、{6}。',
        source: { tag: 'original' },
      },
    },
    {
      kind: 'exercise',
      exercise: {
        id: 'ex-2-2-c',
        kind: 'transfer',
        level: 2,
        prompt: '对下图（一条路接一个圈），写出全部割边，用「顶点-顶点」的形式输入，例如 1-2 2-3。',
        graph: G22_EX,
        validator: 'bridges',
        hints: ['圈上的边删掉后图还连通吗？', '1–2 和 2–3 一旦删掉，图会分成几块？'],
        solution: '割边是 1–2 和 2–3。圈 3–4–5–6 上的边以及弦 3–5 删掉后图仍连通，都不是割边。',
        source: { tag: 'original' },
      },
    },
    {
      kind: 'heading',
      level: 3,
      text: '复习卡',
      anchor: 'sec-2-2-cards',
    },
    {
      kind: 'cards',
      cards: [
        {
          id: 'card-2-2-1',
          front: '非根顶点 $u$ 是割点的判定条件是什么？',
          back: '存在子顶点 $v$ 使 $low[v] \\ge d[u]$（等价于定理 2.5：$v$ 的子树没有后向边连到 $u$ 的祖先）。',
          oneLine: '子树回不到 $u$ 的真祖先，$u$ 就是割点。',
          tags: ['割点', 'low'],
        },
        {
          id: 'card-2-2-2',
          front: 'DFS 树边 $(u,v)$ 是割边的判定条件是什么？',
          back: '$low[v] > d[u]$：$v$ 的子树连 $u$ 自己都绕不回去。',
          oneLine: '删掉这条边，$v$ 的子树就彻底断开。',
          tags: ['割边', 'low'],
        },
        {
          id: 'card-2-2-3',
          front: '为什么割点用 $\\ge$ 而割边用 $>$？',
          back: '$low[v]=d[u]$ 说明 $v$ 的子树能回到 $u$ 但回不到 $u$ 的祖先：删掉 $u$ 图会断，删掉边 $(u,v)$ 图不断。只有 $low[v]>d[u]$ 时删边才会断。',
          oneLine: '等号对应「还能绕回 $u$」，大于号对应「连 $u$ 都绕不回去」。',
          tags: ['易错', '割点', '割边'],
        },
        {
          id: 'card-2-2-4',
          front: 'DFS 树的根顶点什么时候是割点？',
          back: '当且仅当它在 DFS 树中有至少 2 个子顶点（定理 2.6）。根没有祖先，不能用 $low$ 条件判断。',
          oneLine: '根只看孩子数：孩子数 $\\ge 2$ 才是割点。',
          tags: ['割点', '根'],
        },
      ],
    },
    {
      kind: 'errata',
      items: [
        {
          page: 21,
          location: '引理 2.1 上方段尾',
          applicable: true,
          printed: '（扫描件该段以「基于父顶点和子顶点可以分别递归定义祖先顶点和后代顶点。」结束，没有补充句）',
          corrected: '增加一句：「DFS 树刻画了递归调用关系，对后代顶点的访问更晚、递归调用结束更早。」',
          affects: ['本节引理 2.1 的讲义表述'],
          status: 'verified',
        },
      ],
    },
  ],
  labs: ['lab-2-2-guess', 'lab-2-2-trace', 'lab-2-2-why', 'lab-2-2-modify', 'lab-2-2-selftest'],
  exercises: ['ex-2-2-a', 'ex-2-2-b', 'ex-2-2-c'],
  cards: ['card-2-2-1', 'card-2-2-2', 'card-2-2-3', 'card-2-2-4'],
  requires: [],
  usedBy: [],
  terms: [
    { zh: '割点', en: 'cut vertex', aliases: ['关节点', 'articulation point'] },
    { zh: '割边', en: 'cut edge', aliases: ['桥', 'bridge'] },
    { zh: 'DFS 树', en: 'DFS tree' },
    { zh: '树边', en: 'tree edge' },
    { zh: '后向边', en: 'back edge' },
    { zh: '祖先顶点', en: 'ancestor' },
    { zh: '后代顶点', en: 'descendant' },
    { zh: '根顶点', en: 'root' },
    { zh: 'DFSCV 算法', en: 'DFSCV', aliases: ['算法 2.2'] },
  ],
};

const sec23: Section = {
  id: 'sec-2-3',
  chapter: 2,
  number: '2.3',
  title: '距离和 BFS',
  page: 23,
  opening: '两个顶点之间的路有很多条，真正有用的是最短的那一条——蚂蚁该怎么在只看见邻点的情况下算出来？',
  blocks: [
    {
      kind: 'p',
      text: '在连通图里，$u$ 到 $v$ 往往有多条长度不同的路，最值得关注的是最短的那一条：它决定「最少换几次车」「最少转几次机」。难点在于蚂蚁没有上帝视角，只看得见邻点，却要一次算出自己到所有顶点的最短路。答案是换一种爬行纪律：**先近后远，一层一层往外扩**，也就是 BFS。',
      source: { tag: 'supplement' },
    },
    {
      kind: 'callout',
      tone: 'tip',
      title: '考点速览',
      items: [
        '距离 $\\operatorname{dist}(u,v)$ 是最短 $u$-$v$ 路的长度；$u$ 与 $v$ 不连通时定义为 $\\infty$。',
        '$\\operatorname{ecc}(v)=\\max_u \\operatorname{dist}(v,u)$；$\\operatorname{rad}=\\min\\operatorname{ecc}$，$\\operatorname{diam}=\\max\\operatorname{ecc}$，且 $\\operatorname{rad}\\le\\operatorname{diam}\\le 2\\operatorname{rad}$（[[thm-2-7]]）。',
        '从 $s$ 出发运行 BFS，结束时每个顶点的 $d$ 恰为它与 $s$ 的距离（[[thm-2-9]]），同时得到一棵**最短路树**（BFS 树）。',
        'BFS 用先进先出队列，按层访问（[[lemma-2-3]]、[[lemma-2-4]]），时间复杂度 $O(n+m)$。',
        '易错：2.3 的 $d$ 是「距离」，2.2 的 $d$ 是「访问次序」，同一个符号两义；做综合题时先确认 $d$ 的含义。',
        '易错：BFS 树不唯一（取决于邻点顺序），但距离唯一；非连通图上要得到 BFS 森林，各分支的根 $d=0$，跨分支的距离按定义是 $\\infty$。',
        '易错：距离按**边数**计（无权图），不是按边权；带权图的最短路要用 Dijkstra 一类算法。',
      ],
    },
    {
      kind: 'definition',
      id: 'def-distance',
      label: '定义 最短路与距离',
      text: '对于顶点 $u$ 和 $v$，长度最小的 $u$-$v$ 路称作 $u$ 和 $v$ 间的**最短路**（shortest path）；最短路的长度称作 $u$ 和 $v$ 间的**距离**（distance），记作 $\\operatorname{dist}(u,v)$。若 $u$ 和 $v$ 不连通，则定义 $\\operatorname{dist}(u,v)=\\infty$。',
      counterexample:
        '最短路不唯一，但距离唯一：在 [[fig-2-2]] 中 $v_1$ 到 $v_3$ 有 $v_1,v_2,v_3$ 和 $v_1,v_4,v_3$ 两条最短路，长度都是 2。教材图 2.3 中 $v_1$ 与 $v_6$ 不连通，$\\operatorname{dist}(v_1,v_6)=\\infty$——不是「很大」，而是根本到不了。',
      source: { tag: 'textbook', page: 23 },
    },
    {
      kind: 'formula',
      tex: '\\begin{pmatrix} 0 & 1 & 2 & 1 & 2 \\\\ 1 & 0 & 1 & 1 & 1 \\\\ 2 & 1 & 0 & 1 & 2 \\\\ 1 & 1 & 1 & 0 & 2 \\\\ 2 & 1 & 2 & 2 & 0 \\end{pmatrix}',
      label: '公式 (2.1)：教材图 2.2 的距离矩阵，行列均按顶点编号排列',
      source: { tag: 'textbook', page: 23, bookRef: '公式 (2.1)' },
    },
    {
      kind: 'formula',
      tex: '\\forall u, v, w \\in V,\\ \\operatorname{dist}(u, v) + \\operatorname{dist}(v, w) \\geqslant \\operatorname{dist}(u, w)',
      label: '公式 (2.2)：三角不等式（思考题 2.35）',
      source: { tag: 'textbook', page: 23, bookRef: '公式 (2.2)' },
    },
    {
      kind: 'p',
      text: '课外阅读补充：距离还满足**非负性与同一性**（$\\operatorname{dist}(u,v)\\ge 0$，且等于 0 当且仅当 $u=v$）以及**对称性**（$\\operatorname{dist}(u,v)=\\operatorname{dist}(v,u)$）。加上三角不等式，对于连通图，距离是一种**度量**（metric）。',
      source: { tag: 'textbook', page: 23 },
    },
    {
      kind: 'definition',
      id: 'def-eccentricity',
      label: '定义 离心率',
      text: '对于图 $G=\\langle V,E\\rangle$，顶点 $v\\in V$ 和顶点集 $V$ 中所有顶点间的距离的最大值称作 $v$ 的**离心率**（eccentricity），记作 $\\operatorname{ecc}(v)=\\max_{u\\in V}\\operatorname{dist}(v,u)$。',
      counterexample:
        '离心率不是度：在 [[fig-2-2]] 中 $v_2$ 的度是 4、离心率是 1，$v_1$ 的度是 2、离心率是 2；离心率取的是「到最远顶点的距离」，与度没有直接关系。教材图 2.3 中所有顶点的离心率都是 $\\infty$。',
      source: { tag: 'textbook', page: 24 },
    },
    {
      kind: 'definition',
      id: 'def-radius-diameter',
      label: '定义 中心点、半径、边缘点、直径',
      text: '顶点集 $V$ 中离心率最小的顶点称作 $G$ 的**中心点**（central vertex），其离心率称作 $G$ 的**半径** $\\operatorname{rad}(G)=\\min_{u\\in V}\\operatorname{ecc}(u)$；所有中心点的集合称作 $G$ 的**中心**。$V$ 中离心率最大的顶点称作**边缘点**（peripheral vertex），其离心率称作 $G$ 的**直径** $\\operatorname{diam}(G)=\\max_{u\\in V}\\operatorname{ecc}(u)$。',
      counterexample:
        '中心点不一定唯一：奇圈 $C_{2k+1}$ 上每个顶点的离心率都是 $k$，全体顶点都是中心点。直径也不是「最长路」的长度，而是「最长的最短路」的长度（思考题 2.41）。',
      source: { tag: 'textbook', page: 24 },
    },
    {
      kind: 'theorem',
      id: 'thm-2-7',
      label: '定理 2.7',
      problem: '一个图的半径和直径之间能差多少？',
      statement: '对于连通图 $G$，$\\operatorname{rad}(G) \\leqslant \\operatorname{diam}(G) \\leqslant 2\\cdot\\operatorname{rad}(G)$。',
      idea: '左端是「最小值不超过最大值」；右端靠三角不等式：直径两端之间绕道中心点，最多走两段半径。',
      proof: [
        { text: '（$\\operatorname{rad}\\le\\operatorname{diam}$）取中心点 $c$ 与边缘点 $p$，则 $\\operatorname{rad}=\\operatorname{ecc}(c)\\le\\operatorname{ecc}(p)=\\operatorname{diam}$。', basis: '半径与直径的定义' },
        { text: '（$\\operatorname{diam}\\le 2\\operatorname{rad}$）设 $u,w$ 满足 $\\operatorname{dist}(u,w)=\\operatorname{diam}$，取中心点 $c$。', basis: '直径的定义' },
        { text: '由三角不等式 $\\operatorname{dist}(u,w)\\le\\operatorname{dist}(u,c)+\\operatorname{dist}(c,w)\\le\\operatorname{ecc}(c)+\\operatorname{ecc}(c)=2\\operatorname{rad}$。', basis: '公式 (2.2) + 离心率定义' },
        { text: '等号成立的例子：完全图 $K_n$（$n\\ge 2$）满足 $\\operatorname{rad}=\\operatorname{diam}=1$；三个顶点的路 $v_1$–$v_2$–$v_3$ 满足 $\\operatorname{rad}=1$、$\\operatorname{diam}=2=2\\operatorname{rad}$。', basis: '直接验算' },
      ],
      proofSource: { tag: 'supplement' },
      necessity:
        '前提是连通图：不连通时每个顶点的离心率都是 $\\infty$（教材图 2.3），半径与直径也都是 $\\infty$，不等式在 $\\infty$ 下失去意义。',
      source: { tag: 'textbook', page: 24, bookRef: '定理 2.7' },
    },
    {
      kind: 'heading',
      level: 3,
      text: '算法 2.3：BFS',
      anchor: 'sec-2-3-algo',
    },
    {
      kind: 'p',
      text: '如何计算两个顶点间的距离？如何计算一个顶点和图中所有顶点间的距离？这些问题可以基于同一算法解决，该算法称作**宽度优先搜索算法**（breadth-first search algorithm），简称 **BFS** 算法。和 DFS 算法类似，BFS 算法从图中的一个指定顶点出发，有序地遍历和该顶点连通的所有顶点。和 DFS 算法不同的是，BFS 算法遍历顶点的顺序是优先向图的「浅处」而非「深处」访问，即倾向于贴近而非远离出发点。',
      source: { tag: 'textbook', page: 25 },
    },
    {
      kind: 'algorithm',
      id: 'algo-2-3',
      label: '算法 2.3 BFS',
      input: '图 $G=\\langle V,E\\rangle$，顶点 $u$（起点）',
      output: '与 $u$ 连通的所有顶点 visited 为 true，且其 $d$ 属性值为它和 $u$ 间的距离',
      preconditions: [
        '初值：顶点集 $V$ 中所有顶点的 visited 初值为 false，$d$ 初值为 $\\infty$；队列 $Q$ 初值为空',
        '本章约定讨论简单图；邻点访问顺序固定，结果才可复现（本站在实现中按邻点标签升序）',
        '教材伪代码不记 parent；BFS 树、层次与 BFS 森林是本站补充实现（教材印刷页 25 的正文也用 parent 属性描述了 BFS 树）',
      ],
      invariant:
        '队列中所有顶点的 $d$ 属性值组成非减序列，且队首与队尾的 $d$ 相差至多 1（[[lemma-2-3]]），所以出队顺序就是「先近后远」。',
      pseudocode: [
        'u.visited ← true;',
        'u.d ← 0;',
        '入队列（Q, u）;',
        'while Q 非空 do',
        '  v ← 出队列（Q）;',
        '  foreach (v, w) ∈ E do',
        '    if w.visited = false then',
        '      w.visited ← true;',
        '      w.d ← v.d + 1;',
        '      入队列（Q, w）;',
      ],
      correctness:
        '由 [[thm-2-8]] 访问范围正确；由 [[lemma-2-2]] 每个 $d$ 都是距离的上界，再由 [[thm-2-9]] 结束时 $d$ 恰为距离。',
      complexity: '对于阶为 $n$、边数为 $m$ 的图，BFS 算法的时间复杂度为 $O(n+m)$。',
      storage: '邻接表；每个顶点记 visited 与 $d$；另需一个先进先出队列 $Q$（补充实现再记 parent 以得到 BFS 树）。',
      python: BFS_PYTHON,
      lab: 'lab-2-3-bfs',
      source: { tag: 'textbook', page: 25, bookRef: '算法 2.3' },
    },
    {
      kind: 'p',
      text: '教材在印刷页 25 指出：若仿照 DFSCV 算法，用 parent 属性表示每个顶点的父顶点，则所有树边的边导出子图称作 **BFS 树**。本站的 BFS 实现进一步给出**层次**（第 $k$ 层就是距离为 $k$ 的顶点集）和 **BFS 森林**：非连通图上每个分支各跑一次 BFS，各自的根 $d=0$——注意此时跨分支的距离按教材定义是 $\\infty$，不是 0。',
      source: { tag: 'supplement' },
    },
    {
      kind: 'theorem',
      id: 'thm-2-8',
      label: '定理 2.8',
      problem: '一次 BFS(G, $u$) 能走到多远？',
      statement: '从顶点 $u$ 出发运行 BFS 算法，恰能访问与 $u$ 连通的所有顶点。',
      idea: '和 DFS 一样只沿边走，所以不会访问到不连通的顶点；队列会把每个已访问顶点的所有未访问邻点都拉进来，所以与 $u$ 连通的顶点一个都漏不掉。',
      proof: [
        { text: '（不会多）顶点只有在作为已访问顶点的邻点时才入队，故每个被访问顶点都能沿一串树边回到 $u$，与 $u$ 连通。', basis: '算法 2.3 第 6–10 行' },
        { text: '（不会漏）反设存在与 $u$ 连通但未被访问的顶点，取其中与 $u$ 距离最小的 $w$，设 $x$ 是某条最短 $u$-$w$ 路上紧邻 $w$ 的顶点。', basis: '反证法 + 最短路' },
        { text: '$x$ 与 $u$ 的距离更小，故已被访问并已出队；$x$ 出队时会检查它的每个邻点，$w$ 未被访问就会入队，与假设矛盾。', basis: '算法 2.3 第 5–10 行' },
      ],
      proofSource: { tag: 'supplement' },
      necessity: '与 [[thm-2-2]] 相同：前提是「从 $u$ 出发」；非连通图必须对每个未访问顶点各跑一次 BFS，得到 BFS 森林。',
      source: { tag: 'textbook', page: 28, bookRef: '定理 2.8' },
    },
    {
      kind: 'theorem',
      id: 'lemma-2-2',
      label: '引理 2.2',
      problem: '运行结束时，$d$ 会比真实距离更小吗？',
      statement: 'BFS 算法运行结束时，每个顶点的 $d$ 属性值是其和出发点间的距离的上界。',
      idea: '$d[w]=d[v]+1$ 对应的正是一条从出发点经 $v$ 到 $w$ 的路，所以 $d$ 不可能比真实距离更小。',
      proof: [
        { text: '对入队顺序归纳：起点 $u$ 的 $d[u]=0=\\operatorname{dist}(u,u)$。', basis: '算法 2.3 第 2 行' },
        { text: '设 $w$ 由 $v$ 拉入队列，则 $d[w]=d[v]+1$；由归纳假设 $d[v]\\ge\\operatorname{dist}(u,v)$，而 $u$-$v$ 路接上边 $(v,w)$ 就是一条 $u$-$w$ 路，故 $\\operatorname{dist}(u,w)\\le d[w]$。', basis: '算法 2.3 第 9 行 + 最短路定义' },
      ],
      proofSource: { tag: 'supplement' },
      necessity:
        '只有上界还不够：要证明 $d$ 恰为距离，还得靠 [[lemma-2-3]]、[[lemma-2-4]] 的「先近后远」排除「顶点被更远的邻居抢先拉入」的可能，这正是定理 2.9 的另一半工作。',
      source: { tag: 'textbook', page: 28, bookRef: '引理 2.2' },
    },
    {
      kind: 'theorem',
      id: 'lemma-2-3',
      label: '引理 2.3',
      problem: '队列里的 $d$ 是按什么顺序排的？',
      statement: 'BFS 算法运行过程中，队列中所有顶点的 $d$ 属性值组成非减序列，且队首和队尾顶点的 $d$ 属性值相差至多 1。',
      idea: '出队一个 $d=k$ 的顶点时，入队的都是 $d=k+1$ 的顶点；它们排在所有 $d=k$ 的顶点之后，所以队列始终是「一段 $k$ 接一段 $k+1$」。',
      proof: [
        { text: '初始队列只有 $u$，$d[u]=0$，结论成立。', basis: '算法 2.3 第 2–3 行' },
        { text: '设队首为 $v$，$d[v]=k$；它拉入队列的每个新顶点 $w$ 都满足 $d[w]=k+1$，且被追加到队尾。', basis: '算法 2.3 第 9–10 行' },
        { text: '归纳可得队列中的 $d$ 始终非减，且任意时刻队首与队尾至多相差 1。', basis: '队列先进先出' },
      ],
      proofSource: { tag: 'supplement' },
      necessity: '若把队列换成栈（后进先出），队首与队尾的 $d$ 可以相差很大，访问顺序就不再按层——这正是 DFS 与 BFS 的分界。',
      source: { tag: 'textbook', page: 28, bookRef: '引理 2.3' },
    },
    {
      kind: 'theorem',
      id: 'lemma-2-4',
      label: '引理 2.4',
      problem: '按访问顺序看，$d$ 是怎么排的？',
      statement: 'BFS 算法运行结束时，按访问顺序，所有顶点的 $d$ 属性值组成非减序列。',
      idea: '访问顺序就是入队顺序，而入队顺序的 $d$ 由 [[lemma-2-3]] 决定：先是 0，再是 1，再是 2……',
      proof: [
        { text: '顶点被访问时即入队，所以访问顺序与入队顺序一致。', basis: '算法 2.3 第 8、10 行' },
        { text: '由 [[lemma-2-3]]，队列中的 $d$ 非减，因此入队顺序（也就是访问顺序）的 $d$ 也非减。', basis: '引理 2.3' },
      ],
      proofSource: { tag: 'supplement' },
      source: { tag: 'textbook', page: 28, bookRef: '引理 2.4' },
    },
    {
      kind: 'theorem',
      id: 'thm-2-9',
      label: '定理 2.9',
      problem: 'BFS 算出的 $d$ 到底是不是距离？',
      statement: 'BFS 算法运行结束时，每个顶点的 $d$ 属性值为其和出发点间的距离。',
      idea: '[[lemma-2-2]] 给出 $d\\ge\\operatorname{dist}$；再对距离归纳，用「先近后远」说明距离为 $k$ 的顶点一定在第 $k$ 层被拉入，于是 $d\\le\\operatorname{dist}$。两边夹出等号。',
      proof: [
        { text: '（$d\\ge$ 距离）由 [[lemma-2-2]] 直接得到。', basis: '引理 2.2' },
        { text: '（$d\\le$ 距离）对 $k=\\operatorname{dist}(u,w)$ 归纳：$k=0$ 时 $w=u$，$d[u]=0$。', basis: '算法 2.3 第 2 行' },
        { text: '设 $\\operatorname{dist}(u,w)=k\\ge 1$，取最短 $u$-$w$ 路上紧邻 $w$ 的顶点 $x$，则 $\\operatorname{dist}(u,x)=k-1$，由归纳假设 $d[x]=k-1$。', basis: '最短路定义 + 归纳假设' },
        { text: '$x$ 出队时会检查到 $w$：若 $w$ 未被访问，则 $d[w]=d[x]+1=k$；若 $w$ 已被访问，则它要么已出队（出队顺序的 $d$ 非减，故 $d[w]\\le d[x]=k-1$），要么仍在队列中（由引理 2.3，队尾与队首至多相差 1，故 $d[w]\\le k$）。', basis: '引理 2.3、引理 2.4 + 算法 2.3 第 9 行' },
        { text: '两种情形都有 $d[w]\\le k=\\operatorname{dist}(u,w)$，结合第一条得 $d[w]=\\operatorname{dist}(u,w)$。', basis: '夹逼' },
      ],
      proofSource: { tag: 'supplement' },
      necessity:
        '前提是「无权图 + 先进先出队列」：换成带权图，$d$ 只数边数就不再等于最短路长度；把队列换成栈，就退化成 DFS。',
      source: { tag: 'textbook', page: 28, bookRef: '定理 2.9' },
    },
    {
      kind: 'lab',
      lab: {
        id: 'lab-2-3-compare',
        kind: 'dfs-bfs',
        title: '① 同一张图：DFS 树 vs BFS 树',
        question:
          '这是教材图 2.11(a)。先看 DFS：树边连成一条哈密尔顿路 $v_1$–$v_2$–$v_3$–$v_4$–$v_5$–$v_6$–$v_7$，树「很深」；再切到 BFS：只有三层 $L_0=\\{v_1\\}$、$L_1=\\{v_2,v_7\\}$、$L_2=\\{v_3,v_4,v_5,v_6\\}$，树「很宽」。对照下方的访问顺序与生成树边两列。',
        graph: G_FIG211,
        allowed: ALLOWED,
        start: 'v1',
        source: { tag: 'supplement', page: 27, bookRef: '图 2.11' },
      },
    },
    {
      kind: 'lab',
      lab: {
        id: 'lab-2-3-bfs',
        kind: 'algo-player',
        title: '② BFS 森林：不连通图上的距离',
        question:
          '这张图有 2 个连通分支。从顶点 1 出发跑 BFS，观察站内实现如何给出 BFS 森林：两个分支各自以 1 和 4 为根，根的 $d=0$，于是显示的距离是 1:0、2:1、3:2、4:0、5:1、6:2。按教材定义，1 到 4 的距离其实是 $\\infty$——森林里的 0 不能当成「到起点的距离」。',
        graph: G23_DISC,
        allowed: ALLOWED_DISC,
        start: '1',
        algorithmId: 'algo-2-3',
        params: { algorithm: 'bfs' },
        source: { tag: 'original' },
      },
    },
    {
      kind: 'heading',
      level: 3,
      text: '例题：教材表 2.2 的完整运行过程',
      anchor: 'sec-2-3-example',
    },
    {
      kind: 'example',
      id: 'ex-2-3-main',
      label: '例 2.3（教材图 2.2 + 表 2.2 / 图 2.10）',
      text: '在 [[fig-2-2]] 上从 $v_1$ 出发运行 BFS：访问顺序为 $v_1\\to v_2\\to v_4\\to v_3\\to v_5$；$d=[0,1,2,1,2]$，parent 依次为 null、$v_1$、$v_2$、$v_1$、$v_2$；BFS 树边为 $v_1$–$v_2$、$v_1$–$v_4$、$v_2$–$v_3$、$v_2$–$v_5$，其他边为 $v_2$–$v_4$、$v_3$–$v_4$；层次为 $L_0=\\{v_1\\}$、$L_1=\\{v_2,v_4\\}$、$L_2=\\{v_3,v_5\\}$，与教材表 2.2、图 2.10 一致。由公式 (2.1) 的距离矩阵读出离心率：$\\operatorname{ecc}(v_2)=1$，其余顶点都是 2，所以 $v_2$ 是唯一中心点，半径为 1、直径为 2——这里 $\\operatorname{diam}=2\\cdot\\operatorname{rad}$，定理 2.7 的右端等号成立。',
      graph: G_FIG22,
      marks: {
        vertices: { v2: ['highlight'] },
        edges: {
          'v1-v2': ['tree'],
          'v1-v4': ['tree'],
          'v2-v3': ['tree'],
          'v2-v5': ['tree'],
          'v2-v4': ['cross'],
          'v3-v4': ['cross'],
        },
      },
      source: { tag: 'textbook', page: 26, bookRef: '表 2.2、图 2.10' },
    },
    {
      kind: 'heading',
      level: 3,
      text: '本节练习',
      anchor: 'sec-2-3-ex',
    },
    {
      kind: 'exercise',
      exercise: {
        id: 'ex-2-3-a',
        kind: 'understand',
        level: 1,
        prompt: '关于距离与 BFS，下列哪些说法正确？（可多选）',
        multi: true,
        options: [
          {
            text: '连通图上 $\\operatorname{rad}(G)\\le\\operatorname{diam}(G)\\le 2\\operatorname{rad}(G)$',
            correct: true,
            explain: '正确：这就是定理 2.7。',
          },
          {
            text: 'BFS 树不唯一，但每个顶点到起点的距离唯一',
            correct: true,
            explain: '正确：邻点顺序不同会得到不同的 BFS 树，但 $d$ 属性值始终等于距离（定理 2.9）。',
          },
          {
            text: 'BFS 结束时每个被访问顶点的 $d$ 属性值就是它和出发点的距离',
            correct: true,
            explain: '正确：由引理 2.2 的上界与引理 2.3、2.4 的按层访问，定理 2.9 给出 $d=\\operatorname{dist}$。',
          },
          {
            text: '在非连通图上从任一顶点跑一次 BFS，所有顶点的 $d$ 都等于它们到该起点的距离',
            correct: false,
            explain: '不正确：不可达顶点的距离按定义是 $\\infty$。本站实现会跑成 BFS 森林，各分支的根显示 $d=0$，那不是「到原起点的距离」。',
          },
        ],
        hints: [
          '先回想定理 2.7 与定理 2.9 的结论。',
          '注意「不连通时距离定义为 $\\infty$」这一条。',
        ],
        solution:
          '正确的是前三条。定理 2.7 给出 rad ≤ diam ≤ 2·rad；BFS 树依赖邻点顺序，但距离唯一，且由定理 2.9 结束时 $d$ 恰为距离。最后一条错在：不连通时跨分支的距离是 $\\infty$，森林里各分支的根 $d=0$ 只是「到它自己分支根的距离」。',
        source: { tag: 'original' },
      },
    },
    {
      kind: 'exercise',
      exercise: {
        id: 'ex-2-3-b',
        kind: 'derive',
        level: 2,
        prompt: '在教材图 2.11(a) 上从 $v_1$ 出发运行 BFS（邻点按标签升序）。$v_1$ 到 $v_6$ 的距离是多少？请输入一个整数。',
        graph: G_FIG211,
        validator: 'bfs-distance',
        validatorParams: { start: 'v1', target: 'v6' },
        answer: '2',
        hints: [
          '$v_1$ 的邻点是 $v_2$ 和 $v_7$，它们都在第 1 层。',
          '$v_6$ 的邻点是 $v_7$ 和 $v_5$。',
          '从 $v_7$ 再走一步就到 $v_6$；而 $v_1$ 与 $v_6$ 并不相邻。',
        ],
        solution:
          '$v_1\\to v_7\\to v_6$ 是一条长度为 2 的路，而 $v_1$ 与 $v_6$ 不相邻，所以 $\\operatorname{dist}(v_1,v_6)=2$。BFS 的层次为 $L_0=\\{v_1\\}$、$L_1=\\{v_2,v_7\\}$、$L_2=\\{v_3,v_4,v_5,v_6\\}$，$v_6$ 落在第 2 层，与答案一致。',
        source: { tag: 'original' },
      },
    },
    {
      kind: 'exercise',
      exercise: {
        id: 'ex-2-3-c',
        kind: 'transfer',
        level: 3,
        prompt: '下图是一条路 $1$–$2$–$3$–$4$–$5$–$6$–$7$ 再加一条弦 $2$–$5$。它的直径是多少？请输入一个整数。',
        graph: G23_EX,
        validator: 'number',
        validatorParams: { expect: 4 },
        answer: '4',
        hints: [
          '直径是最长的最短路，先找离心率最大的顶点。',
          '从 1 到 7 的最短路是 $1$–$2$–$5$–$6$–$7$，长度为 4。',
          '再确认没有更长的最短路：顶点 5 到任何顶点都至多 2 步。',
        ],
        solution:
          '离心率依次为 $\\operatorname{ecc}(1)=4$、$\\operatorname{ecc}(2)=3$、$\\operatorname{ecc}(3)=4$、$\\operatorname{ecc}(4)=3$、$\\operatorname{ecc}(5)=2$、$\\operatorname{ecc}(6)=3$、$\\operatorname{ecc}(7)=4$，所以直径为 4。半径为 2，唯一中心点是顶点 5，这里 $\\operatorname{diam}=2\\cdot\\operatorname{rad}$，定理 2.7 的右端等号成立。',
        source: { tag: 'original' },
      },
    },
    {
      kind: 'heading',
      level: 3,
      text: '复习卡',
      anchor: 'sec-2-3-cards',
    },
    {
      kind: 'cards',
      cards: [
        {
          id: 'card-2-3-1',
          front: '距离、离心率、半径、直径分别怎么定义？',
          back: '$\\operatorname{dist}(u,v)$ 是最短 $u$-$v$ 路的长度，不连通时为 $\\infty$；$\\operatorname{ecc}(v)=\\max_u \\operatorname{dist}(v,u)$；$\\operatorname{rad}(G)=\\min\\operatorname{ecc}$；$\\operatorname{diam}(G)=\\max\\operatorname{ecc}$。',
          oneLine: '半径看最「居中」的顶点，直径看最「偏远」的顶点。',
          tags: ['距离', '离心率'],
        },
        {
          id: 'card-2-3-2',
          front: '定理 2.7 说了什么？等号什么时候成立？',
          back: '$\\operatorname{rad}(G)\\le\\operatorname{diam}(G)\\le 2\\operatorname{rad}(G)$。左端是「最小值不超过最大值」，右端由三角不等式得到。完全图满足 $\\operatorname{rad}=\\operatorname{diam}$；三个顶点的路满足 $\\operatorname{diam}=2\\operatorname{rad}$。',
          oneLine: '半径与直径最多差一倍。',
          tags: ['定理 2.7', '半径', '直径'],
        },
        {
          id: 'card-2-3-3',
          front: 'BFS 为什么能算出最短路？',
          back: '先进先出队列保证按层访问（引理 2.3、2.4）：距离为 $k$ 的顶点一定在第 $k$ 层被拉入；再由引理 2.2 的上界夹出 $d=\\operatorname{dist}$（定理 2.9）。复杂度 $O(n+m)$。',
          oneLine: '先近后远 + 上界 = 恰好等于距离。',
          tags: ['BFS', '定理 2.9'],
        },
      ],
    },
    {
      kind: 'callout',
      tone: 'errata',
      title: '勘误核对',
      text: '勘误表两组条目中，落在本节范围（印刷页 23–29）内的为零：组 A 的页码为 49、50、63、73、95、98、109、110、129、185、189、191；组 B 中与第 2 章相关的 p15 条目已在 2.1 节处理、p21 条目已在 2.2 节处理，其余 p38、p48、p94、p96、p110、p141、p152、p158–159、p168、p174、p179、p180、p188、p196 均不在本节范围。因此本节正文按原书表述照录，未做勘误修正。',
    },
  ],
  labs: ['lab-2-3-compare', 'lab-2-3-bfs'],
  exercises: ['ex-2-3-a', 'ex-2-3-b', 'ex-2-3-c'],
  cards: ['card-2-3-1', 'card-2-3-2', 'card-2-3-3'],
  requires: ['sec-2-1'],
  usedBy: [],
  terms: [
    { zh: '最短路', en: 'shortest path' },
    { zh: '距离', en: 'distance', aliases: ['dist'] },
    { zh: '离心率', en: 'eccentricity' },
    { zh: '中心点', en: 'central vertex' },
    { zh: '中心', en: 'center' },
    { zh: '半径', en: 'radius' },
    { zh: '边缘点', en: 'peripheral vertex' },
    { zh: '直径', en: 'diameter' },
    { zh: '宽度优先搜索', en: 'breadth-first search', aliases: ['BFS'] },
    { zh: 'BFS 树', en: 'BFS tree', aliases: ['最短路树'] },
    { zh: '度量', en: 'metric' },
  ],
};

export const ch02 = {
  number: 2,
  title: '连通和遍历',
  page: 13,
  sections: [sec21, sec22, sec23],
  cheatsheet: [
    {
      item: '非根割点',
      condition: '存在子顶点 $v$ 使 $low[v] \\ge d[u]$',
      algorithm: 'DFSCV（算法 2.2）',
      complexity: '$O(n+m)$',
      pitfall: '根不能套这条规则；回溯时 $low[v]$ 才是最终值',
    },
    {
      item: '割边（桥）',
      condition: '树边 $(u,v)$ 满足 $low[v] > d[u]$',
      algorithm: 'DFS 扩展',
      complexity: '$O(n+m)$',
      pitfall: '有重边时父边要按边判断，否则会漏掉平行边',
    },
    {
      item: '根割点',
      condition: 'DFS 树中孩子数 $\\ge 2$',
      algorithm: 'DFSCV 第 11–12 行',
      complexity: '$O(n+m)$',
      pitfall: '起点换成别的顶点，根也跟着换，但割点集合不变',
    },
    {
      item: '连通性判定',
      condition: '从任一顶点出发的 DFS 访问了全部顶点',
      algorithm: 'DFS',
      complexity: '$O(n+m)$',
      pitfall: '非连通图要按分支分别调用，得到 DFS 森林',
    },
    {
      item: '两点连通判定',
      condition: '从 $u$ 出发运行 DFS，访问过 $v$',
      algorithm: 'DFS（算法 2.1）',
      complexity: '$O(n+m)$',
      pitfall: '访问顺序随邻点顺序变化，但连通关系不变',
    },
    {
      item: '连通分支',
      condition: 'DFS 森林的树数 = 连通分支数',
      algorithm: 'DFS',
      complexity: '$O(n+m)$',
      pitfall: '孤立点是一个平凡连通分支',
    },
    {
      item: '两点间距离',
      condition: '从 $u$ 出发运行 BFS，终点的 $d$ 属性值',
      algorithm: 'BFS（算法 2.3）',
      complexity: '$O(n+m)$',
      pitfall: '2.3 的 $d$ 是距离、2.2 的 $d$ 是访问次序；不连通时距离为 $\\infty$',
    },
    {
      item: '半径与直径',
      condition: '$\\operatorname{rad}=\\min\\operatorname{ecc}$，$\\operatorname{diam}=\\max\\operatorname{ecc}$',
      algorithm: '逐点 BFS',
      complexity: '$O(n(n+m))$',
      pitfall: '定理 2.7：$\\operatorname{rad}\\le\\operatorname{diam}\\le 2\\operatorname{rad}$；不连通图上三者都是 $\\infty$',
    },
  ],
} satisfies Chapter;
