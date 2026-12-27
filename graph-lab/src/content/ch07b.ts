// 第 7 章后半：7.4 有向图的距离（印刷页 104–105）、7.5 流网络和最大流（印刷页 105–113）。
// 事实来源：../materials/notes/07b-ch7-p104-114.md（覆盖到印刷页 108），
//           以及本地页图 materials/pages/pdf128.png–pdf133.png（印刷页 109–114）逐页阅读。
// 7.1–7.3 的要点取自 ../materials/notes/07a-ch7-p92-103.md 与页图 pdf120.png–pdf122.png（印刷页 101–103）。
// 教材记号：边独立数 α′、边覆盖数 β′、边支配数 γ′；点独立数 α、点覆盖数 β、点支配数 γ；
//           ν(G) 是**阶**（顶点数），ε(G) 是弧数；7.5 复杂度里的 𝒱 是**最大流的值**，不是阶。
import type { CheatRow, GraphSpec, Section } from './types';

// ================================================================ 重绘的图

/** 图 7.1(a)：有向图。4 个顶点、7 条弧；a1/a2、a3/a4 互为反向弧。 */
const G71A: GraphSpec = {
  directed: true,
  vertices: [
    { label: 'v1', x: 400, y: 110 },
    { label: 'v2', x: 230, y: 260 },
    { label: 'v4', x: 600, y: 260 },
    { label: 'v3', x: 230, y: 440 },
  ],
  // 书写顺序即教材的 a1…a7
  edges: [
    { u: 'v1', v: 'v2' }, // a1 = ⟨v1, v2⟩
    { u: 'v2', v: 'v1' }, // a2 = ⟨v2, v1⟩（a1 的反向弧）
    { u: 'v2', v: 'v3' }, // a3 = ⟨v2, v3⟩
    { u: 'v3', v: 'v2' }, // a4 = ⟨v3, v2⟩（a3 的反向弧）
    { u: 'v1', v: 'v4' }, // a5 = ⟨v1, v4⟩
    { u: 'v4', v: 'v2' }, // a6 = ⟨v4, v2⟩
    { u: 'v3', v: 'v4' }, // a7 = ⟨v3, v4⟩
  ],
};

/** 原创图：7 个顶点、8 条弧；从 1 出发有 2 个顶点（6、7）不可达。 */
const G74_UNREACH: GraphSpec = {
  directed: true,
  vertices: [
    { label: '1', x: 150, y: 280 },
    { label: '2', x: 320, y: 160 },
    { label: '3', x: 320, y: 400 },
    { label: '5', x: 500, y: 160 },
    { label: '4', x: 500, y: 400 },
    { label: '6', x: 660, y: 280 },
    { label: '7', x: 760, y: 120 },
  ],
  edges: [
    { u: '1', v: '2' },
    { u: '2', v: '3' },
    { u: '3', v: '1' },
    { u: '3', v: '4' },
    { u: '2', v: '5' },
    { u: '5', v: '4' },
    { u: '6', v: '5' },
    { u: '7', v: '6' },
  ],
};

const ALLOWED_DIRECTED = {
  selfLoops: false,
  multiEdges: false,
  negativeWeights: false,
  disconnected: true,
  directed: true,
};

/** 图 7.6(b) 的输油网络，保留相反方向各自的容量。
 *  并且把「正向弧」写在它的反向弧之前，这样 [[fig-7-6b]] 的标记能落到正确的弧上。 */
const G76B: GraphSpec = {
  directed: true,
  vertices: [
    { label: 's', x: 110, y: 280 },
    { label: 'v1', x: 290, y: 150 },
    { label: 'v3', x: 290, y: 410 },
    { label: 'v2', x: 510, y: 150 },
    { label: 'v4', x: 510, y: 410 },
    { label: 't', x: 690, y: 280 },
  ],
  // w 即容量 c(a)
  edges: [
    { u: 's', v: 'v1', w: 2 },
    { u: 's', v: 'v3', w: 4 },
    { u: 'v1', v: 'v3', w: 3 },
    { u: 'v3', v: 'v1', w: 3 },
    { u: 'v1', v: 'v2', w: 3 },
    { u: 'v2', v: 'v1', w: 3 },
    { u: 'v3', v: 'v4', w: 2 },
    { u: 'v4', v: 'v2', w: 4 },
    { u: 'v2', v: 't', w: 4 },
    { u: 'v4', v: 't', w: 6 },
  ],
};

/** 图 7.11：与图 7.6(b) 同构、所有容量都是 1 的流网络；最大流的值为 2。 */
const G711: GraphSpec = {
  directed: true,
  vertices: [
    { label: 's', x: 110, y: 280 },
    { label: 'v1', x: 290, y: 150 },
    { label: 'v3', x: 290, y: 410 },
    { label: 'v2', x: 510, y: 150 },
    { label: 'v4', x: 510, y: 410 },
    { label: 't', x: 690, y: 280 },
  ],
  edges: [
    { u: 's', v: 'v1', w: 1 },
    { u: 's', v: 'v3', w: 1 },
    { u: 'v1', v: 'v3', w: 1 },
    { u: 'v3', v: 'v1', w: 1 },
    { u: 'v1', v: 'v2', w: 1 },
    { u: 'v2', v: 'v1', w: 1 },
    { u: 'v3', v: 'v4', w: 1 },
    { u: 'v4', v: 'v2', w: 1 },
    { u: 'v2', v: 't', w: 1 },
    { u: 'v4', v: 't', w: 1 },
  ],
};

/** 图 7.13。各源出弧容量总和为 8，替代四条理论上容量无限的弧。 */
const G713: GraphSpec = {
  directed: true,
  vertices: [
    { label: 's*', x: 55, y: 280 },
    { label: 's1', x: 190, y: 140 }, { label: 's2', x: 190, y: 420 },
    { label: 'v1', x: 330, y: 140 }, { label: 'v3', x: 330, y: 420 },
    { label: 'v2', x: 470, y: 140 }, { label: 'v4', x: 470, y: 420 },
    { label: 't1', x: 610, y: 140 }, { label: 't2', x: 610, y: 420 },
    { label: 't*', x: 745, y: 280 },
  ],
  edges: [
    { u: 's*', v: 's1', w: 8 }, { u: 's*', v: 's2', w: 8 },
    { u: 's1', v: 'v1', w: 2 }, { u: 's1', v: 'v3', w: 2 }, { u: 's2', v: 'v3', w: 4 },
    ...G76B.edges.filter(({ u, v }) => u !== 's' && v !== 't'),
    { u: 'v2', v: 't1', w: 4 }, { u: 'v4', v: 't1', w: 2 }, { u: 'v4', v: 't2', w: 6 },
    { u: 't1', v: 't*', w: 8 }, { u: 't2', v: 't*', w: 8 },
  ],
};

/** 原创小流网络：4 个顶点、5 条弧，最大流的值为 4。 */
const G75_ORIG: GraphSpec = {
  directed: true,
  vertices: [
    { label: 's', x: 130, y: 280 },
    { label: 'a', x: 380, y: 160 },
    { label: 'b', x: 380, y: 400 },
    { label: 't', x: 650, y: 280 },
  ],
  edges: [
    { u: 's', v: 'a', w: 3 },
    { u: 's', v: 'b', w: 2 },
    { u: 'a', v: 'b', w: 1 },
    { u: 'a', v: 't', w: 2 },
    { u: 'b', v: 't', w: 2 },
  ],
};

/** 原创二分图：X={x1,x2,x3}、Y={y1,y2,y3}，最大匹配数为 3（练习 7.21 的对照图）。 */
const G75_BIP: GraphSpec = {
  vertices: [
    { label: 'x1', x: 160, y: 150 },
    { label: 'x2', x: 160, y: 280 },
    { label: 'x3', x: 160, y: 410 },
    { label: 'y1', x: 480, y: 150 },
    { label: 'y2', x: 480, y: 280 },
    { label: 'y3', x: 480, y: 410 },
  ],
  edges: [
    { u: 'x1', v: 'y1' },
    { u: 'x1', v: 'y2' },
    { u: 'x2', v: 'y2' },
    { u: 'x3', v: 'y1' },
    { u: 'x3', v: 'y3' },
  ],
};

/** 由上面的同一张二分图生成网络。每个 x 和 y 都只有一个配额。 */
const G75_BIP_FLOW: GraphSpec = {
  directed: true,
  vertices: [
    { label: 's', x: 65, y: 280 },
    ...G75_BIP.vertices.map(v => ({ ...v, x: v.label.startsWith('x') ? 260 : 540 })),
    { label: 't', x: 735, y: 280 },
  ],
  edges: [
    ...G75_BIP.edges.map(e => ({ ...e, w: 1 })),
    ...G75_BIP.vertices.map(({ label }) => label.startsWith('x')
      ? { u: 's', v: label, w: 1 }
      : { u: label, v: 't', w: 1 }),
  ],
};

const ALLOWED_UNDIRECTED = {
  selfLoops: false,
  multiEdges: false,
  negativeWeights: false,
  disconnected: false,
};

// ================================================================ 伪代码与 Python 参考实现

/** 补充算法：有向图 BFS（教材 7.4.2 节只给一句说明，伪代码按其扩展方式补写）。 */
const DIR_BFS_PSEUDOCODE = [
  '1  Q ← {s}; dist[s] ← 0;',
  '2  foreach v ∈ V \\ {s} do dist[v] ← ∞;',
  '3  while Q ≠ ∅ do',
  '4  |   u ← 出队 (Q);',
  '5  |   输出 u;',
  '6  |   foreach ⟨u, v⟩ ∈ A do',
  '7  |   |   if dist[v] = ∞ then',
  '8  |   |   |   dist[v] ← dist[u] + 1;',
  '9  |   |   |   入队 (Q, v);',
  '10 输出 (dist);',
];

const DIR_BFS_PYTHON = `from collections import deque


def directed_bfs(adj, start):
    """adj: {顶点: [出邻点, ...]}，只存出邻点。
    返回 (访问顺序, 距离字典)；从 start 不可达的顶点不出现在距离字典里，
    按教材 7.4 节的规定，它们的距离是 ∞。"""
    dist = {start: 0}
    order = [start]
    q = deque([start])
    while q:
        u = q.popleft()
        for v in adj.get(u, []):
            if v not in dist:
                dist[v] = dist[u] + 1
                order.append(v)
                q.append(v)
    return order, dist


if __name__ == '__main__':
    # 图 7.1(a)：a1=<v1,v2>, a2=<v2,v1>, a3=<v2,v3>, a4=<v3,v2>,
    #            a5=<v1,v4>, a6=<v4,v2>, a7=<v3,v4>
    adj = {
        'v1': ['v2', 'v4'],
        'v2': ['v1', 'v3'],
        'v3': ['v2', 'v4'],
        'v4': ['v2'],
    }
    order, dist = directed_bfs(adj, 'v1')
    print('访问顺序：', order)
    print('距离：', dist)
    assert order == ['v1', 'v2', 'v4', 'v3']
    assert dist == {'v1': 0, 'v2': 1, 'v4': 1, 'v3': 2}

    # 距离矩阵：每个顶点各跑一次 BFS，应与教材公式 (7.7) 一致
    vs = ['v1', 'v2', 'v3', 'v4']
    mat = [[directed_bfs(adj, u)[1].get(v, float('inf')) for v in vs] for u in vs]
    for row in mat:
        print(row)
    assert mat == [
        [0, 1, 2, 1],
        [1, 0, 1, 2],
        [2, 1, 0, 1],
        [2, 1, 2, 0],
    ]

    # 不可达：6、7 从 1 不可达
    adj2 = {
        '1': ['2'], '2': ['3', '5'], '3': ['1', '4'],
        '5': ['4'], '6': ['5'], '7': ['6'],
    }
    _, d2 = directed_bfs(adj2, '1')
    print('从 1 可达：', sorted(d2))
    assert sorted(d2) == ['1', '2', '3', '4', '5']
    print('样例测试全部通过')
`;

/** 算法 7.4 福特-法尔克森算法。第 4 行按勘误表（印刷页 110，组 A）新增「r′′ ← r;」，第 7、9 行按勘误表（印刷页 110，组 B）写成 r′′，避免覆盖共用的 r。 */
const FF_PSEUDOCODE = [
  '输入：流网络 G = ⟨V, A, c, s, t⟩',
  '初值：流 f 初值为零流',
  '1  while G_f 含 f 增广路 P do',
  '2  |   r ← min{ r(u,v) : ⟨u,v⟩ 是 P 经过的弧 };',
  '3  |   foreach ⟨u,v⟩ ∈ P 经过的所有弧 do',
  '4  |   |   r′′ ← r;',
  '5  |   |   if ⟨v,u⟩ ∈ A then',
  '6  |   |   |   r′ ← min{ f(⟨v,u⟩), r };',
  '7  |   |   |   f(⟨v,u⟩) ← f(⟨v,u⟩) − r′;',
  '8  |   |   |   r′′ ← r − r′;',
  '9  |   |   if ⟨u,v⟩ ∈ A then',
  '10 |   |   |   f(⟨u,v⟩) ← f(⟨u,v⟩) + r′′;',
  '11 输出 ⟨f⟩;',
];

const FF_PYTHON = `def residual(cap, f, u, v):
    """剩余容量 r(u,v)：正向弧的剩余量 + 反向弧的已流量（缺哪一项就按 0 算）。"""
    r = 0
    if (u, v) in cap:
        r += cap[(u, v)] - f[(u, v)]
    if (v, u) in cap:
        r += f[(v, u)]
    return r


def residual_neighbors(vertices, cap):
    # 即使原图只有 u→v，也要为撤回旧流预留 v→u 的搜索入口。
    adj = {v: {} for v in vertices}
    for u, v in cap:
        adj[u][v] = adj[v][u] = None
    return adj


def ford_fulkerson(vertices, cap, s, t):
    """按教材算法 7.4（勘误后的写法）实现福特-法尔克森算法。
    cap: {(u, v): 容量}，只含原弧集 A；返回 (最大流的值, 流量字典 f)。"""
    f = {a: 0 for a in cap}
    adj = residual_neighbors(vertices, cap)
    while True:
        # 第 1 行：在剩余网络 G_f 上用 DFS 找一条 s-t 增广路 P
        parent = {s: None}
        stack = [s]
        while stack and t not in parent:
            u = stack.pop()
            for v in adj[u]:
                if v in parent:
                    continue
                if residual(cap, f, u, v) > 0:
                    parent[v] = u
                    stack.append(v)
        if t not in parent:
            break

        # 第 2 行：可增量 r = P 上各弧剩余容量的最小值
        path = []
        v = t
        while parent[v] is not None:
            path.append((parent[v], v))
            v = parent[v]
        path.reverse()
        r = min(residual(cap, f, u, v) for (u, v) in path)

        # 第 3~10 行：先减反向弧，再把剩下的加到正向弧上
        # 注意：r 在整条增广路上是同一个值，不能被原书第 7 行覆盖（印刷页 110 的勘误）；
        # 勘误后第 4 行先把 r2 置为 r，第 8 行才按需改成 r − r1。
        for (u, v) in path:
            r2 = r  # 第 4 行：r′′ ← r;
            if (v, u) in cap:
                r1 = min(f[(v, u)], r)
                f[(v, u)] -= r1
                r2 = r - r1  # 第 8 行：r′′ ← r − r′;
            if (u, v) in cap:
                f[(u, v)] += r2  # 第 10 行：f(⟨u,v⟩) ← f(⟨u,v⟩) + r′′;

    value = sum(f[a] for a in cap if a[0] == s) - sum(f[a] for a in cap if a[1] == s)
    return value, f


def check_feasible(vertices, cap, f, s, t):
    """核对容量约束 (7.8) 与守恒约束 (7.9)。"""
    for a in cap:
        assert 0 <= f[a] <= cap[a], ('容量约束被破坏', a, f[a], cap[a])
    for v in vertices:
        if v in (s, t):
            continue
        inflow = sum(f[a] for a in cap if a[1] == v)
        outflow = sum(f[a] for a in cap if a[0] == v)
        assert inflow == outflow, ('守恒约束被破坏', v, inflow, outflow)


def min_cut(vertices, cap, f, s):
    """返回 (S, T, 割弧, 割的容量)。S 取 G_f 中从 s 可达的全体顶点。"""
    seen = {s}
    adj = residual_neighbors(vertices, cap)
    stack = [s]
    while stack:
        u = stack.pop()
        for v in adj[u]:
            if v not in seen and residual(cap, f, u, v) > 0:
                seen.add(v)
                stack.append(v)
    S = [v for v in vertices if v in seen]
    T = [v for v in vertices if v not in seen]
    cut_arcs = [a for a in cap if a[0] in seen and a[1] not in seen]
    return S, T, cut_arcs, sum(cap[a] for a in cut_arcs)


if __name__ == '__main__':
    # 图 7.6(b)
    V = ['s', 'v1', 'v2', 'v3', 'v4', 't']
    cap = {
        ('s', 'v1'): 2, ('s', 'v3'): 4,
        ('v1', 'v3'): 3, ('v3', 'v1'): 3,
        ('v1', 'v2'): 3, ('v2', 'v1'): 3,
        ('v3', 'v4'): 2, ('v4', 'v2'): 4,
        ('v2', 't'): 4, ('v4', 't'): 6,
    }
    value, f = ford_fulkerson(V, cap, 's', 't')
    check_feasible(V, cap, f, 's', 't')
    print('最大流的值 =', value)
    print('流量 =', {a: f[a] for a in cap if f[a] > 0})
    assert value == 5
    S, T, arcs, c = min_cut(V, cap, f, 's')
    print('最小割 S =', S, ' T =', T, ' 割弧 =', arcs, ' 容量 =', c)
    assert c == value, '最大流最小割定理应成立'

    # 图 7.11：所有容量都是 1
    cap1 = {a: 1 for a in cap}
    v1, f1 = ford_fulkerson(V, cap1, 's', 't')
    check_feasible(V, cap1, f1, 's', 't')
    print('图 7.11 最大流的值 =', v1)
    assert v1 == 2

    # 原创小网络
    V2 = ['s', 'a', 'b', 't']
    cap2 = {('s', 'a'): 3, ('s', 'b'): 2, ('a', 'b'): 1, ('a', 't'): 2, ('b', 't'): 2}
    v2, f2 = ford_fulkerson(V2, cap2, 's', 't')
    check_feasible(V2, cap2, f2, 's', 't')
    print('原创小网络最大流的值 =', v2)
    assert v2 == 4
    print('样例测试全部通过')
`;

// ================================================================ 7.4 有向图的距离

const sec74: Section = {
  id: 'sec-7-4',
  chapter: 7,
  number: '7.4',
  title: '有向图的距离',
  page: 104,
  opening:
    '有向图里「多远」这件事不再对称：从 A 到 B 一步就到，反过来可能要绕三步。教材这一节很短，判据只有一条——把 BFS 的邻接表换成只存出邻点。',
  subsections: [
    { number: '7.4.1', title: '理论：最短有向路与距离', page: 104 },
    { number: '7.4.2', title: '算法：扩展 BFS', page: 104 },
  ],
  blocks: [
    {
      kind: 'callout',
      tone: 'tip',
      title: '考点速览',
      items: [
        '距离只在**有向路**上定义：$\\mathrm{dist}(u,v)$ 是从 $u$ 到 $v$ 的最短有向路的长度；$v$ 从 $u$ 不可达时规定 $\\mathrm{dist}(u,v)=\\infty$（[[def-directed-distance]]）。',
        '方向一反距离可能改变：教材公式 (7.7) 的距离矩阵**不对称**，$\\mathrm{dist}(v_1,v_4)=1$ 而 $\\mathrm{dist}(v_4,v_1)=2$，所以有向图的距离**不满足对称性**（[[thm-7-4-triangle|补充定理]]）。',
        '三角不等式仍然成立：只要 $\\mathrm{dist}(u,v)$ 与 $\\mathrm{dist}(v,w)$ 都有限，就有 $\\mathrm{dist}(u,w)\\le\\mathrm{dist}(u,v)+\\mathrm{dist}(v,w)$。',
        '怎么算：教材 7.4.2 节只写了一句「可以通过扩展 BFS 算法解决，作为练习留给读者」，实现上就是把邻接表换成**只存出邻点**，其余与无向图 BFS 完全一样，$O(n+m)$（[[algo-7-4-bfs|补充算法]]）。',
        '邻接矩阵的幂：$A^k$ 第 $i$ 行第 $j$ 列是长度为 $k$ 的 $v_i$-$v_j$ **有向路线**的条数（思考题 7.7）；距离要取「使该元素非零的最小非负整数 $k$」。',
        '易错：不可达必须写 $\\infty$，不能写 0、也不能写「不存在」；算距离时不能沿反向弧走。',
        '易错：$\\mathrm{dist}(u,u)=0$（长度为 0 的平凡有向路），但「$v$ 从 $u$ 可达」不蕴含「$u$ 从 $v$ 可达」，别把无向图的对称直觉带进来。',
        '易错：赋权有向图要换算法——迪杰斯特拉、贝尔曼-福特、弗洛伊德-沃舍尔，7.4 节的 BFS 只管不带权的图。',
      ],
    },
    {
      kind: 'p',
      text: '同一张街区图，从家到学校走一站，放学回家却得绕两站，这并不矛盾。第 2.3 节的 BFS 仍能逐层数距离，只须确保每次从路口出发时，仅查看箭头朝外的街道。',
      source: { tag: 'supplement', page: 104 },
    },
    {
      kind: 'definition',
      id: 'def-directed-distance',
      label: '定义 最短有向路 / 距离',
      text: '在有向图中，对于顶点 $u$ 和 $v$，长度最小的 $u$-$v$ 有向路称作从 $u$ 到 $v$ 的**最短有向路**（shortest directed path）。从 $u$ 到 $v$ 的最短有向路的长度称作从 $u$ 到 $v$ 的**距离**，记作 $\\mathrm{dist}(u,v)$。若 $v$ 从 $u$ 不可达，则定义 $\\mathrm{dist}(u,v)=\\infty$。',
      counterexample:
        '「$u$-$v$ 有向路」里的方向不能省：图 7.1(a) 中 $v_1\\to v_4$ 有弧 $a_5$，所以 $\\mathrm{dist}(v_1,v_4)=1$；反过来从 $v_4$ 出发只有 $a_6$ 到 $v_2$、再由 $a_2$ 到 $v_1$，所以 $\\mathrm{dist}(v_4,v_1)=2$。同一个「两点间」的距离，方向一换就变了。',
      requires: ['sec-7-3'],
      source: { tag: 'textbook', page: 104, bookRef: '7.4.1 节距离定义' },
    },
    {
      kind: 'p',
      text: '把两两顶点间的距离写成矩阵的形式，第 $i$ 行第 $j$ 列元素表示从顶点 $v_i$ 到 $v_j$ 的距离。图 7.1(a) 的距离矩阵如下：',
      source: { tag: 'textbook', page: 104 },
    },
    {
      kind: 'formula',
      tex: '\\left(\\begin{array}{cccc}0&1&2&1\\\\1&0&1&2\\\\2&1&0&1\\\\2&1&2&0\\end{array}\\right)',
      label: '公式 (7.7)',
      source: { tag: 'textbook', page: 104 },
    },
    {
      kind: 'figure',
      id: 'fig-7-1a',
      caption: '图 7.1(a)　有向图（4 个顶点、7 条弧）；本节所有距离结论都在这张图上核对',
      source: { tag: 'textbook', page: 92, bookRef: '图 7.1(a)' },
      graph: G71A,
      note: '原书图 7.1 含 (a)(b) 两个子图，(b) 在每条弧旁多标了限行人数（$a_1$:3、$a_2$:4、$a_5$:4、$a_3$:3、$a_4$:4、$a_6$:3、$a_7$:5），本图只重绘 (a)。弧的方向按教材正文与邻接矩阵 (7.3) 核对；$a_1$/$a_2$、$a_3$/$a_4$ 互为反向弧，画布上会画成两条方向相反的弧。',
    },
    {
      kind: 'theorem',
      id: 'thm-7-4-triangle',
      label: '补充定理 有向图距离的三角不等式（思考题 7.20）',
      problem:
        '无向图里距离既对称又满足三角不等式，可以当「度量」用。有向图引入方向之后，这两条还剩几条？',
      statement:
        '对于有向图 $G$ 中任意三个顶点 $u,v,w$：若 $\\mathrm{dist}(u,v)<\\infty$ 且 $\\mathrm{dist}(v,w)<\\infty$，则 $\\mathrm{dist}(u,w)\\le\\mathrm{dist}(u,v)+\\mathrm{dist}(v,w)$。但**对称性一般不成立**：存在有向图使 $\\mathrm{dist}(u,v)\\ne\\mathrm{dist}(v,u)$。',
      idea: '把 $u\\to v$ 的最短有向路和 $v\\to w$ 的最短有向路首尾相接，就是一条 $u\\to w$ 有向路线；路线里若出现重复顶点，把两个重复顶点之间的那一段整段删掉，方向不受影响、长度只减不增，最后得到的就是有向路。',
      proof: [
        {
          text: '设 $P$ 是长度为 $\\mathrm{dist}(u,v)$ 的 $u$-$v$ 最短有向路，$Q$ 是长度为 $\\mathrm{dist}(v,w)$ 的 $v$-$w$ 最短有向路。把 $P$ 与 $Q$ 首尾相接，得到长度为 $\\mathrm{dist}(u,v)+\\mathrm{dist}(v,w)$ 的 $u$-$w$ **有向路线** $W$。',
          basis: '[[def-directed-distance|距离定义]] + 有向路线的定义',
        },
        {
          text: '若 $W$ 上有重复顶点，取两个重复顶点之间的那一段整段删掉，剩下的仍是一条 $u$-$w$ 有向路线（删掉的是一段完整的「顶点—弧—顶点」，前后仍然首尾相接），长度不增。反复做下去，直到没有重复顶点。',
          basis: '有向路线的定义（弧的尾、头与顶点序列一一对应）',
        },
        {
          text: '此时得到的 $W\'$ 顶点不重复，是一条 $u$-$w$ **有向路**，长度 $|W\'|\\le\\mathrm{dist}(u,v)+\\mathrm{dist}(v,w)$。而 $\\mathrm{dist}(u,w)$ 是所有 $u$-$w$ 有向路长度的最小值，所以 $\\mathrm{dist}(u,w)\\le|W\'|\\le\\mathrm{dist}(u,v)+\\mathrm{dist}(v,w)$。',
          basis: '距离是「最短有向路的长度」',
        },
        {
          text: '对称性反例：图 7.1(a) 中 $\\mathrm{dist}(v_1,v_4)=1$（弧 $a_5$），而从 $v_4$ 出发只能先走 $a_6$ 到 $v_2$、再走 $a_2$ 到 $v_1$，所以 $\\mathrm{dist}(v_4,v_1)=2$。两者不等，对称性不成立。',
          basis: '图 7.1(a) 的弧集 + 公式 (7.7)',
        },
      ],
      proofSource: { tag: 'supplement' },
      necessity:
        '若中转的两段距离都有限，就可以实际拼出一条路线。若其中一段不可达，按扩展非负实数的约定，右侧为 $\\infty$，不等式仍成立，但它不再提供有用的有限上界。',
      logicalForm: '充分',
      figure: {
        graph: G71A,
        marks: { edges: { 'v1-v4': ['path'], 'v4-v2': ['path'] } },
        caption:
          '高亮的两条弧：$v_1\\to v_4$（$a_5$，一步到位）与 $v_4\\to v_2$（$a_6$，反向只能绕）。$v_4\\to v_1$ 还要再接 $a_2$，所以 $\\mathrm{dist}(v_1,v_4)=1\\ne2=\\mathrm{dist}(v_4,v_1)$。',
      },
      source: { tag: 'supplement' },
    },
    {
      kind: 'p',
      text: '**思考题 7.19 的答案**　若 $1\\le d<\\infty$，所有低于 $d$ 的幂在该格都是 0，$(A^d)_{ij}$ 则恰好是最短有向路的条数。恰走 $d$ 步的路线不能再含有绕行，否则可以缩成更短的路。若 $i=j$，从 $A^0=I$ 就能读出距离为 0。若不可达，所有有限次幂的该格都为 0。',
      source: { tag: 'supplement' },
    },
    {
      kind: 'heading',
      level: 3,
      text: '算法：把 BFS 扩展到有向图',
      anchor: 'sec-7-4-algo',
    },
    {
      kind: 'p',
      text: '如何计算有向图中两个顶点间的距离？如何计算有向图中一个顶点和所有顶点间的距离？这些问题可以通过扩展 BFS 算法解决，作为练习留给读者自己编程实现（练习 7.14–7.16）。**原书 7.4.2 节没有给带编号的伪代码**，下面按这句话补一个参考实现，标注为补充内容。',
      source: { tag: 'supplement', page: 104 },
    },
    {
      kind: 'algorithm',
      id: 'algo-7-4-bfs',
      label: '补充算法 有向图 BFS（对应 7.4.2 节说明与练习 7.14）',
      input: '有向图 $G=\\langle V,A\\rangle$ 与起点 $s\\in V$',
      output: '顶点的访问顺序，以及每个顶点 $v$ 的距离 $\\mathrm{dist}(s,v)$（不可达记为 $\\infty$）',
      preconditions: [
        '有向图；邻接表只存每个顶点的**出邻点**，入邻点不参与 BFS',
        '起点 $s$ 必须属于 $V$',
        '只处理不带权的图；赋权有向图要改用迪杰斯特拉 / 贝尔曼-福特 / 弗洛伊德-沃舍尔（教材 7.4 节「课外阅读」）',
      ],
      invariant:
        '队列中顶点的距离单调不减；一个顶点出队时它的 $\\mathrm{dist}$ 已经是最终值；从未入队的顶点距离保持 $\\infty$。',
      pseudocode: DIR_BFS_PSEUDOCODE,
      correctness:
        '对 $k$ 归纳：所有距离为 $k$ 的顶点都在队列中距离为 $k-1$ 的顶点全部出队之后才被访问到，且它们一定在此时被访问（否则它们的某个距离为 $k-1$ 的入邻点已出队并会扫描到它）。因此第 8 行写进 $\\mathrm{dist}[v]$ 的值恰为 $\\mathrm{dist}(s,v)$；从未被扫描到的顶点即从 $s$ 不可达，$\\mathrm{dist}$ 保持 $\\infty$。',
      complexity:
        '每个顶点入队、出队各一次，每条弧被扫描一次，所以时间复杂度为 $O(n+m)$（$n=\\nu(G)$ 是阶，$m=\\epsilon(G)$ 是弧数），与无向图 BFS 相同；额外空间 $O(n)$。',
      storage: '邻接表（每个顶点一个出邻点列表）；额外只需一个 $dist$ 表和一个队列，不需要度数表。',
      python: DIR_BFS_PYTHON,
      lab: 'lab-7-4-bfs',
      source: { tag: 'supplement' },
    },
    {
      kind: 'lab',
      lab: {
        id: 'lab-7-4-bfs',
        kind: 'algo-player',
        title: '① 在图 7.1(a) 上跑有向 BFS：对照公式 (7.7) 的第 1 行',
        question:
          '起点选 v1，单步跑一遍有向 BFS，核对结论表里的「距离」一行是不是 v1:0、v2:1、v3:2、v4:1。再切到第二张图，看哪两个顶点永远拿不到距离（结论表里列在「不可达」一行）。',
        graph: G71A,
        allowed: ALLOWED_DIRECTED,
        start: 'v1',
        params: {
          algorithm: 'directed-bfs',
          variants: [
            { label: '图 7.1(a)', graph: G71A, start: 'v1' },
            { label: '含不可达顶点', graph: G74_UNREACH, start: '1' },
          ],
        },
        algorithmId: 'algo-7-4-bfs',
        source: { tag: 'original' },
      },
    },
    {
      kind: 'lab',
      lab: {
        id: 'lab-7-4-reach',
        kind: 'algo-player',
        title: '② 只问「谁可达」：把 DFS 搬到有向图上',
        question:
          '练习 7.16 只要求判定两个顶点是否可达，用 DFS 就够。切换起点，观察「可达」一行怎么变；再用第一张实验的 BFS 对照，可达集合一样，但 BFS 还多给出一个距离。',
        graph: G74_UNREACH,
        allowed: ALLOWED_DIRECTED,
        start: '1',
        params: { algorithm: 'reachability', method: 'bfs' },
        source: { tag: 'original' },
      },
    },
    {
      kind: 'example',
      id: 'ex-7-4-main',
      label: '例 用有向 BFS 读出图 7.1(a) 的整张距离矩阵',
      text: '对图 7.1(a) 的每个顶点各跑一次有向 BFS，得到的距离矩阵正是公式 (7.7)。以 $v_1$ 为例：出邻点是 $v_2$（经 $a_1$）和 $v_4$（经 $a_5$），所以 $\\mathrm{dist}(v_1,v_2)=\\mathrm{dist}(v_1,v_4)=1$；$v_3$ 只能由 $v_2$ 经 $a_3$ 到达，所以 $\\mathrm{dist}(v_1,v_3)=2$。第 1 行就是 $0,1,2,1$。其余三行同理：$\\mathrm{dist}(v_2,v_4)=2$（走 $v_2\\to v_3\\to v_4$ 或 $v_2\\to v_1\\to v_4$）、$\\mathrm{dist}(v_3,v_1)=2$（走 $v_3\\to v_2\\to v_1$）、$\\mathrm{dist}(v_4,v_3)=2$（走 $v_4\\to v_2\\to v_3$）。**这张矩阵不对称**，正是有向图距离与无向图距离最直观的区别。',
      source: { tag: 'textbook', page: 104, bookRef: '公式 (7.7)' },
      graph: G71A,
      marks: { edges: { 'v1-v4': ['path'], 'v4-v2': ['path'] } },
    },
    {
      kind: 'heading',
      level: 3,
      text: '本节自测',
      anchor: 'sec-7-4-ex',
    },
    {
      kind: 'exercise',
      exercise: {
        id: 'ex-7-4-a',
        kind: 'understand',
        level: 1,
        multi: true,
        prompt: '关于有向图中的距离，下列说法哪些正确？（多选）',
        options: [
          {
            text: '有向图中 $\\mathrm{dist}(u,v)=\\mathrm{dist}(v,u)$ 恒成立',
            correct: false,
            explain:
              '不正确。图 7.1(a) 中 $\\mathrm{dist}(v_1,v_4)=1$ 而 $\\mathrm{dist}(v_4,v_1)=2$，公式 (7.7) 的矩阵也不对称。',
          },
          {
            text: '若 $\\mathrm{dist}(u,v)$ 与 $\\mathrm{dist}(v,w)$ 都有限，则 $\\mathrm{dist}(u,w)\\le\\mathrm{dist}(u,v)+\\mathrm{dist}(v,w)$',
            correct: true,
            explain: '正确。这是 [[thm-7-4-triangle|补充定理]]给出的三角不等式。',
          },
          {
            text: '$v$ 从 $u$ 不可达时，$\\mathrm{dist}(u,v)=0$',
            correct: false,
            explain: '不正确。教材 7.4 节规定不可达时 $\\mathrm{dist}(u,v)=\\infty$；写 0 会和「$u$ 到自己」的距离撞车。',
          },
          {
            text: '有向图 BFS 的时间复杂度仍是 $O(n+m)$',
            correct: true,
            explain: '正确。每个顶点入队出队各一次、每条弧扫描一次，与无向图 BFS 相同。',
          },
          {
            text: '邻接矩阵的幂 $A^k$ 的第 $i$ 行第 $j$ 列等于 $\\mathrm{dist}(v_i,v_j)$',
            correct: false,
            explain:
              '不正确。$(A^k)_{i,j}$ 是长度为 $k$ 的 $v_i$-$v_j$ 有向路线的条数；距离是使该元素非零的**最小** $k$。',
          },
        ],
        hints: [
          '先回忆 [[def-directed-distance]]：不可达写 $\\infty$，方向不能省。',
          '三角不等式来自「两条最短有向路首尾相接再删掉重复段」；对称性在图 7.1(a) 上就反例了。',
          '$A^k$ 数的是「长度恰为 $k$ 的有向路线条数」，不是距离。',
        ],
        solution:
          '正确的是第 2 条和第 4 条。距离在有向图里不对称（图 7.1(a) 的 $v_1,v_4$ 就是反例），不可达要写 $\\infty$ 而不是 0，而 $A^k$ 的元素是长度为 $k$ 的有向路线条数，只有「使它非零的最小 $k$」才是距离。三角不等式在两项距离都有限时成立，有向 BFS 的复杂度仍是 $O(n+m)$。',
        source: { tag: 'original' },
      },
    },
    {
      kind: 'exercise',
      exercise: {
        id: 'ex-7-4-b',
        kind: 'derive',
        level: 2,
        prompt: '在图 7.1(a) 中，$\\mathrm{dist}(v_4,v_1)$ 是多少？请输入一个整数。',
        graph: G71A,
        validator: 'number',
        validatorParams: { expect: 2 },
        answer: '2',
        hints: [
          '从 $v_4$ 出发只有一条出弧 $a_6=\\langle v_4,v_2\\rangle$。',
          '到了 $v_2$ 之后，走 $a_2=\\langle v_2,v_1\\rangle$ 就到 $v_1$ 了。',
          '注意 $a_5=\\langle v_1,v_4\\rangle$ 是反向的，不能用它。',
        ],
        solution:
          '$\\mathrm{dist}(v_4,v_1)=2$：最短有向路是 $v_4\\xrightarrow{a_6}v_2\\xrightarrow{a_2}v_1$，长度 2。长度 1 不可能，因为 $v_4$ 的唯一出弧指向 $v_2$ 而不是 $v_1$。这也正是公式 (7.7) 第 4 行第 1 列的 2，与第 1 行第 4 列的 1 不相等。',
        source: { tag: 'original' },
      },
    },
    {
      kind: 'exercise',
      exercise: {
        id: 'ex-7-4-c',
        kind: 'transfer',
        level: 2,
        prompt:
          '在下面这张原创有向图上，从顶点 1 出发运行有向 BFS。有几个顶点从 1 不可达（即距离为 $\\infty$）？请输入一个整数。',
        graph: G74_UNREACH,
        validator: 'number',
        validatorParams: { expect: 2 },
        answer: '2',
        hints: [
          'BFS 只会沿弧的方向走：1→2、2→3、2→5、3→1、3→4、5→4。',
          '注意 6→5 和 7→6 的方向：是从 6 指向 5、从 7 指向 6。',
          '从 1 能到的是 1、2、3、4、5；剩下的顶点呢？',
        ],
        solution:
          '从 1 出发可到 1、2、3、4、5。想沿 $5,6,7$ 走出去，第一步便被 $6\\to5$ 的方向挡住。6 和 7 都能沿箭头进入可达区域，但从区域内无法逆行出去。因此有 2 个点不可达。',
        source: { tag: 'original' },
      },
    },
    {
      kind: 'heading',
      level: 3,
      text: '复习卡',
      anchor: 'sec-7-4-cards',
    },
    {
      kind: 'cards',
      cards: [
        {
          id: 'card-7-4-1',
          front: '有向图里的「距离」怎么定义？不可达怎么办？',
          back: '$\\mathrm{dist}(u,v)$ 是从 $u$ 到 $v$ 的**最短有向路**的长度；$v$ 从 $u$ 不可达时规定 $\\mathrm{dist}(u,v)=\\infty$。',
          oneLine: '最短有向路的长度，不可达记 $\\infty$——方向不能省。',
          tags: ['距离', '最短有向路', '7.4'],
        },
        {
          id: 'card-7-4-2',
          front: '有向图的距离满足对称性吗？满足三角不等式吗？',
          back: '**不满足对称性**（图 7.1(a)：$\\mathrm{dist}(v_1,v_4)=1$、$\\mathrm{dist}(v_4,v_1)=2$）；**满足三角不等式**：两项都有限时 $\\mathrm{dist}(u,w)\\le\\mathrm{dist}(u,v)+\\mathrm{dist}(v,w)$。',
          oneLine: '距离一般不对称。中转的两段都有限时，三角不等式给出一条有限上界。',
          tags: ['三角不等式', '对称性', '思考题 7.20'],
        },
        {
          id: 'card-7-4-3',
          front: '有向图 BFS 与无向图 BFS 的唯一区别是什么？',
          back: '邻接表只存**出邻点**（不存入邻点），其余完全一样；时间复杂度仍是 $O(n+m)$。教材 7.4.2 节只给了一句说明，伪代码留给练习 7.14。',
          oneLine: '把邻接表换成「只存出邻点」，别的都不变。',
          tags: ['BFS', '算法', '7.4'],
        },
      ],
    },
  ],
  labs: ['lab-7-4-bfs', 'lab-7-4-reach'],
  exercises: ['ex-7-4-a', 'ex-7-4-b', 'ex-7-4-c'],
  cards: ['card-7-4-1', 'card-7-4-2', 'card-7-4-3'],
  requires: ['sec-7-3', 'sec-2-3'],
  usedBy: ['sec-7-5'],
  terms: [
    { zh: '最短有向路', en: 'shortest directed path' },
    { zh: '有向距离', en: 'directed distance', aliases: ['距离', 'dist'] },
    { zh: '可达', en: 'reachable' },
  ],
};

// ================================================================ 7.5 流网络和最大流

const sec75: Section = {
  id: 'sec-7-5',
  chapter: 7,
  number: '7.5',
  title: '流网络和最大流',
  page: 105,
  opening:
    '桥上能同时走多少人、输油管道一天能送多少油——这类问题都可以写成「流网络」。整节只有一条主线：不断找增广路，直到剩余网络里没有路为止；没路的那一时刻，最大流和最小割同时出现。',
  subsections: [
    { number: '7.5.1', title: '理论', page: 105 },
    { number: '7.5.2', title: '算法', page: 109 },
  ],
  blocks: [
    {
      kind: 'callout',
      tone: 'tip',
      title: '考点速览',
      items: [
        '流网络是五元组 $G=\\langle V,A,c,s,t\\rangle$；可行流要同时满足**容量约束** $0\\le f(a)\\le c(a)$ 和**守恒约束**（除源汇外每个顶点 $f^-(v)=f^+(v)$）（[[def-flow-network]]、[[def-feasible-flow]]）。',
        '流的值 $\\mathrm{val}(f)=f^-(t)-f^+(t)$，也就是源的净流出量；值最大的可行流是最大流（[[def-flow-value]]）。最大流一般不唯一，但值唯一。',
        '剩余容量 $r(u,v)=\\bigl(c(\\langle u,v\\rangle)-f(\\langle u,v\\rangle)\\bigr)+f(\\langle v,u\\rangle)$，两项只在对应弧存在时才计入；$r(u,v)>0$ 才有剩余弧（[[def-residual-network]]）。',
        '判最大流只看剩余网络：$f$ 是最大流 $\\iff$ $G_f$ 不含 $f$ 增广路（[[thm-7-6|定理 7.6]]）；最大流的值 = 最小源汇割的容量（[[thm-7-7|定理 7.7]]）。',
        '福特–法尔克森用邻接表时每轮 $O(n+m)$。整数容量下，成功增广至多 $\\mathcal V$ 轮，$\\mathcal V$ 是最大流值。实验用 BFS 选最少弧数的增广路，即 Edmonds–Karp 算法，时间上界 $O(nm^2)$，实数容量下也保证终止。',
        '易错：教材第 1 次印刷的算法 7.4 第 7 行把整条增广路共用的可增量 $r$ 覆盖成了 `r ← r − r′`，第 9 行又拿这个被改小的值去加流量，会算出**不守恒**的流；勘误表改为 `r′′ ← r − r′` 与 `+ r′′`，本站讲义与参考实现都按勘误后的写法。',
        '易错　剩余弧集 $A_f$ 与原弧集 $A$ 未必相同（思考题 7.25）。若双向都有管道，每个方向的剩余权都要加两项，即本方向的空位与反方向可撤回的流量。',
        '易错：割的容量 $c(S,T)$ **只算尾在 $S$、头在 $T$ 的弧**，反向弧不算；而且必须 $s\\in S$、$t\\in T$ 才叫源汇割。',
      ],
    },
    {
      kind: 'p',
      text: '图 7.1(b) 给每座桥标了限行人数，图 7.6(a) 则把城市间的输油管道标上每日运力。两题都要找单位时间内能送到终点的最大数量。把城市换成顶点、单向管道换成弧，双向管道换成一对反向弧，就得到图 7.6(b)。',
      source: { tag: 'textbook', page: 105 },
    },
    {
      kind: 'figure',
      id: 'fig-7-6b',
      caption: '图 7.6(b)　流网络（6 个顶点、10 条弧，弧旁数字是容量）',
      source: { tag: 'textbook', page: 105, bookRef: '图 7.6(b)' },
      graph: G76B,
      note: '沿上方和下方的通道分别看，$v_1\\to v_2$ 每天最多运 300 万桶，$v_3\\to v_4$ 最多运 200 万桶。这两条弧合起来限制了从左到右的总运力。',
    },
    {
      kind: 'heading',
      level: 3,
      text: '理论：流网络、可行流与流的值',
      anchor: 'sec-7-5-theory',
    },
    {
      kind: 'definition',
      id: 'def-flow-network',
      label: '定义 流网络',
      text: '**流网络**（flow network）是一个五元组 $G=\\langle V,A,c,s,t\\rangle$，其中 $V$ 是顶点的有限集合，$A$ 是弧的有限集合，$c:A\\mapsto\\mathbf{R}_{\\geqslant 0}$ 是**容量函数**（$c(a)$ 称作弧 $a$ 的**容量**），$s\\in V$ 是**源**（source），$t\\in V$ 是**汇**（sink），且 $t\\ne s$。',
      counterexample:
        '双向管道必须画成**一对方向相反的弧**，不能画成一条无向边：图 7.6(b) 中 $v_1$ 与 $v_2$ 之间有 $\\langle v_1,v_2\\rangle$（容量 3）和 $\\langle v_2,v_1\\rangle$（容量 3）两条弧，它们各自的流量可以不同。',
      source: { tag: 'textbook', page: 106, bookRef: '流网络的定义' },
    },
    {
      kind: 'definition',
      id: 'def-feasible-flow',
      label: '定义 流 / 零流 / 可行流',
      text: '在流网络 $G$ 中，**流**（flow）是函数 $f:A\\mapsto\\mathbf{R}$，$f(a)$ 称作弧 $a$ 的**流量**；所有弧流量都是 0 的流是**零流**。满足下面两条约束的流称作**可行流**：① **容量约束**（公式 (7.8)）$\\forall a\\in A,\\ 0\\le f(a)\\le c(a)$；② **守恒约束**（公式 (7.9)）$\\forall v\\in V\\setminus\\{s,t\\},\\ f^-(v)=f^+(v)$，其中 $f^-(v)$ 是流入 $v$ 的流量、$f^+(v)$ 是从 $v$ 流出的流量（公式 (7.10)）。',
      counterexample:
        '零流永远是可行流，所以「流网络里有没有可行流」不需要额外条件；但零流一般不是最大流。守恒约束只对**除源汇以外**的顶点要求，源和汇允许「入不敷出」和「入大于出」。',
      source: { tag: 'textbook', page: 106, bookRef: '流与可行流的定义' },
    },
    {
      kind: 'definition',
      id: 'def-flow-value',
      label: '定义 流的值 / 最大流',
      text: '对于流网络 $G$ 的可行流 $f$，汇的净流入量 $f^-(t)-f^+(t)$ 称作 $f$ 的**值**（value），记作 $\\mathrm{val}(f)$。$G$ 中值最大的可行流称作 $G$ 的**最大流**（maximum flow）。例如图 7.7 中两个可行流的值分别是 2 和 5，其中图 7.7(b) 是最大流。',
      counterexample:
        '最大流一般**不唯一**：在图 7.6(b) 上，除了图 7.7(b) 的那个最大流，还可以取 $f(s\\to v_1)=2$、$f(s\\to v_3)=3$、$f(v_1\\to v_3)=1$、$f(v_3\\to v_1)=2$、$f(v_1\\to v_2)=3$、$f(v_3\\to v_4)=2$、$f(v_2\\to t)=3$、$f(v_4\\to t)=2$，其余弧为 0——它同样满足容量与守恒约束，值也是 5，但与图 7.7(b) 不是同一个流。',
      source: { tag: 'textbook', page: 107, bookRef: '流的值与最大流的定义' },
    },
    {
      kind: 'heading',
      level: 3,
      text: '理论：剩余网络与增广路',
      anchor: 'sec-7-5-residual',
    },
    {
      kind: 'definition',
      id: 'def-residual-network',
      label: '定义 剩余容量 / 剩余网络',
      text: '对于流网络 $G$ 和可行流 $f$，**剩余容量**是函数 $r:V\\times V\\mapsto\\mathbf{R}_{\\geqslant 0}$，$r(u,v)$ 表示从 $u$ 到 $v$ 的流量的可增量，由下面两项相加得到：① $c(\\langle u,v\\rangle)-f(\\langle u,v\\rangle)$，**仅当**弧 $\\langle u,v\\rangle\\in A$ 存在时计入；② $f(\\langle v,u\\rangle)$，**仅当**弧 $\\langle v,u\\rangle\\in A$ 存在时计入。**剩余网络**是赋权有向图 $G_f=\\langle V,A_f,r\\rangle$，其中 $\\langle u,v\\rangle\\in A_f$ 当且仅当 $r(u,v)>0$。',
      counterexample:
        '图 7.8(b) 中 $s\\to v_1$ 已送满 2，反向又没有原流可撤，所以 $r(s,v_1)=0$。反过来，可以撤掉刚送的 2，故 $r(v_1,s)=2$。这个例子说明剩余弧集与原弧集可以不同（思考题 7.25）。',
      source: { tag: 'textbook', page: 107, bookRef: '剩余容量与剩余网络的定义' },
    },
    {
      kind: 'formula',
      tex: 'r(v_1,v_3)=(3-0)+1=4,\\qquad r(v_3,v_1)=(3-1)+0=2,\\qquad r(s,v_3)=4-3=1,\\qquad r(v_3,s)=3',
      label: '公式 (7.11)',
      source: { tag: 'textbook', page: 107 },
    },
    {
      kind: 'definition',
      id: 'def-augmenting-path',
      label: '定义 增广路 / 可增量',
      text: '在剩余网络 $G_f$ 中，$s$-$t$ 有向路称作 $f$ **增广路**（augmenting path），其经过的弧的最小权称作这条增广路的**可增量**（tolerance）。例如图 7.8(a) 中有向路 $s,v_3,v_1,v_2,t$ 是一条可增量为 3 的 $f$ 增广路（弧权依次为 4、5、3、4）。',
      source: { tag: 'textbook', page: 108, bookRef: '增广路与可增量的定义' },
    },
    {
      kind: 'p',
      text: '下面三块（源汇割、引理 7.4、推论 7.2）在原书里排在定理 7.6 之后；为了讲清定理 7.6 的（⇐）方向，这里把它们提前。',
      source: { tag: 'supplement' },
    },
    {
      kind: 'definition',
      id: 'def-source-sink-cut',
      label: '定义 源汇割 / 割的容量',
      text: '在流网络 $G$ 中，$V$ 的划分 $S$ 和 $T$（即 $S\\cup T=V$ 且 $S\\cap T=\\varnothing$）若满足 $s\\in S$ 且 $t\\in T$，则称作 $G$ 的一个**源汇割**（source-sink cut），记作 $C_{S,T}$。尾在 $S$ 中、头在 $T$ 中的所有弧的容量之和称作源汇割 $C_{S,T}$ 的**容量**，记作 $c(S,T)$。例如对于图 7.6(b)，$S=\\{s,v_1,v_3\\}$、$T=\\{t,v_2,v_4\\}$ 构成一个源汇割，割弧是 $\\langle v_1,v_2\\rangle$ 和 $\\langle v_3,v_4\\rangle$，容量为 $3+2=5$。',
      counterexample:
        '只数从 $S$ 到 $T$ 的容量。图 7.6(b) 中 $v_2\\to v_1$ 虽然也越过边界，却是回程，不计入 $c(S,T)$。$v_3$ 与 $v_4$ 之间则只有一条正向原弧。',
      source: { tag: 'textbook', page: 108, bookRef: '源汇割与割的容量的定义' },
    },
    {
      kind: 'theorem',
      id: 'lem-7-4',
      label: '引理 7.4',
      problem: '要把「源点的净流出量」和「任意一个把 $s$、$t$ 分开的划分」联系起来，用什么恒等式？',
      statement:
        '对于流网络 $G$、可行流 $f$、顶点集 $V$ 的划分 $S$ 和 $T$（$s\\in S$，$t\\in T$），把尾在 $S$ 中、头在 $T$ 中的弧的流量之和记作 $f^{+}(S)$，把尾在 $T$ 中、头在 $S$ 中的弧的流量之和记作 $f^{-}(S)$，则 $f^{+}(s)-f^{-}(s)=\\sum_{v\\in S}\\bigl(f^{+}(v)-f^{-}(v)\\bigr)=f^{+}(S)-f^{-}(S)$（公式 (7.12)）。',
      idea: '把 $S$ 里每个顶点的「流出减流入」加起来：$S$ 内部弧的流量一正一负正好抵消，只剩下跨越 $S$/$T$ 边界的弧；而 $S$ 中除 $s$ 以外的顶点由守恒约束贡献 0。',
      proof: [
        {
          text: '对每个 $v\\in S$ 写出 $f^{+}(v)-f^{-}(v)$ 并求和。',
          basis: '公式 (7.10)',
        },
        {
          text: '$S$ 内部的每条弧 $\\langle x,y\\rangle$（$x,y\\in S$）在 $f^{+}(x)$ 里贡献 $+f(\\langle x,y\\rangle)$，在 $f^{-}(y)$ 里贡献 $-f(\\langle x,y\\rangle)$，两项恰好抵消。',
          basis: '求和的线性性',
        },
        {
          text: '剩下的正是「尾在 $S$、头在 $T$」的弧（贡献 $+f$）与「尾在 $T$、头在 $S$」的弧（贡献 $-f$），即 $f^{+}(S)-f^{-}(S)$。',
          basis: '$f^{+}(S)$、$f^{-}(S)$ 的定义',
        },
        {
          text: '另一方面，$S$ 中除 $s$ 以外的顶点都满足守恒约束 $f^{+}(v)-f^{-}(v)=0$，所以整个求和只剩下 $f^{+}(s)-f^{-}(s)$。',
          basis: '守恒约束（公式 (7.9)）',
        },
      ],
      proofSource: { tag: 'supplement' },
      necessity:
        '引理本身对**任意**划分都成立，不需要「$S$ 是最小割」之类的额外假设；但要用它推出推论 7.2，就必须有 $s\\in S$ 且 $t\\in T$，否则 $\\mathrm{val}(f)$ 那一端接不上。',
      logicalForm: '充分',
      source: { tag: 'textbook', page: 108, bookRef: '引理 7.4' },
    },
    {
      kind: 'theorem',
      id: 'cor-7-2',
      label: '推论 7.2',
      problem: '一个流的「值」和一条割的「容量」谁大谁小？',
      statement:
        '对于流网络 $G$、可行流 $f$ 和源汇割 $C_{S,T}$，有 $\\mathrm{val}(f)\\le c(S,T)$。',
      idea: '从 $S$ 流到 $T$ 的流量不会超过从 $S$ 指向 $T$ 的弧的容量之和；由引理 7.4，$\\mathrm{val}(f)$ 恰好等于净流出 $S$ 的流量，而净流出不会超过 $c(S,T)$。',
      proof: [
        {
          text: '由引理 7.4，$\\mathrm{val}(f)=f^{+}(s)-f^{-}(s)=f^{+}(S)-f^{-}(S)$。',
          basis: '[[lem-7-4|引理 7.4]]',
        },
        {
          text: '由容量约束，$f^{-}(S)\\ge 0$，所以 $\\mathrm{val}(f)\\le f^{+}(S)$。',
          basis: '容量约束 (7.8) 的下界 $f(a)\\ge 0$',
        },
        {
          text: '对每条尾在 $S$、头在 $T$ 的弧都有 $f(a)\\le c(a)$，求和得 $f^{+}(S)\\le c(S,T)$。',
          basis: '容量约束 (7.8) 的上界 + 割的容量定义',
        },
        {
          text: '合起来：$\\mathrm{val}(f)\\le f^{+}(S)\\le c(S,T)$。',
          basis: '前两步',
        },
      ],
      proofSource: { tag: 'supplement' },
      necessity:
        '推论只给不等式。等号成立当且仅当这条割被当前流「用满」：尾在 $S$、头在 $T$ 的弧全部饱和，且尾在 $T$、头在 $S$ 的弧流量全为 0。至于「等号一定能取到」则要靠定理 7.7。',
      logicalForm: '必要',
      source: { tag: 'textbook', page: 108, bookRef: '推论 7.2' },
    },
    {
      kind: 'theorem',
      id: 'thm-7-6',
      label: '定理 7.6',
      problem: '拿到一个可行流，怎么判断它是不是最大流？总不能把比它值更大的流一个一个试出来。',
      statement:
        '对于流网络 $G$ 和可行流 $f$，$f$ 是最大流当且仅当剩余网络 $G_f$ 不含 $f$ 增广路。',
      idea: '增广路就是「还有余量可以再推」的路：沿它推可增量，值就变大。反过来，若剩余网络里已经没有 $s$-$t$ 有向路，就把「$G_f$ 中从 $s$ 可达的顶点」当作 $S$、其余当作 $T$，这条割的容量恰好等于 $f$ 的值；再由推论 7.2，任何流的值都不超过任何割的容量，所以 $f$ 已经是最大流。',
      proof: [
        {
          text: '（⇒）设 $f$ 是最大流。若 $G_f$ 含 $f$ 增广路 $P$，设可增量为 $r>0$。沿 $P$ 把每条弧按「先减反向弧、再加正向弧」调整 $r$，得到新的可行流 $f\'$，且 $\\mathrm{val}(f\')=\\mathrm{val}(f)+r>\\mathrm{val}(f)$，与 $f$ 最大矛盾。',
          basis: '[[def-augmenting-path|增广路与可增量]] + 容量/守恒约束',
        },
        {
          text: '（⇐）设 $G_f$ 不含 $f$ 增广路。令 $S=\\{v:\\ v$ 在 $G_f$ 中从 $s$ 可达$\\}$，$T=V\\setminus S$。显然 $s\\in S$；又因为 $G_f$ 中没有 $s$-$t$ 有向路，所以 $t\\notin S$，即 $t\\in T$。',
          basis: '可达性 + 增广路定义',
        },
        {
          text: '对任意 $u\\in S$、$v\\in T$：若 $\\langle u,v\\rangle\\in A$，则 $r(u,v)=0$（否则 $\\langle u,v\\rangle\\in A_f$，$v$ 也从 $s$ 可达），于是 $f(\\langle u,v\\rangle)=c(\\langle u,v\\rangle)$，即这条弧饱和。',
          basis: '[[def-residual-network|剩余容量定义]]',
        },
        {
          text: '对任意 $v\\in T$、$u\\in S$：若 $\\langle v,u\\rangle\\in A$，则 $f(\\langle v,u\\rangle)=0$（否则 $r(u,v)\\ge f(\\langle v,u\\rangle)>0$，$v$ 也从 $s$ 可达）。',
          basis: '[[def-residual-network|剩余容量定义]]',
        },
        {
          text: '于是 $f^{+}(S)=c(S,T)$ 且 $f^{-}(S)=0$，由引理 7.4 得 $\\mathrm{val}(f)=f^{+}(s)-f^{-}(s)=f^{+}(S)-f^{-}(S)=c(S,T)$。',
          basis: '[[lem-7-4|引理 7.4]]',
        },
        {
          text: '再由推论 7.2，任意可行流 $g$ 都满足 $\\mathrm{val}(g)\\le c(S,T)=\\mathrm{val}(f)$，所以 $f$ 是最大流。',
          basis: '[[cor-7-2|推论 7.2]]',
        },
      ],
      proofSource: { tag: 'supplement' },
      necessity:
        '只看部分弧是否饱和无法判定流是否最大。从剩余图中的源点开始搜索，取全部可达点能直接构造一个取等的割。任意选一个源汇割只能保证 $\\mathrm{val}(f)\\le c(S,T)$，未必取等。',
      logicalForm: '充要',
      figure: {
        graph: G76B,
        marks: {
          vertices: { s: ['source'], t: ['sink'], v1: ['selected'], v3: ['selected'] },
          edges: { 'v1-v2': ['cut'], 'v3-v4': ['cut'] },
        },
        caption:
          '图 7.8(b) 对应的结论：$G_f$ 中从 $s$ 可达的是 $\\{s,v_1,v_3\\}$，割弧 $\\langle v_1,v_2\\rangle$（3）与 $\\langle v_3,v_4\\rangle$（2）都饱和，容量 5 恰等于流的值。',
      },
      source: { tag: 'textbook', page: 108, bookRef: '定理 7.6' },
    },
    {
      kind: 'theorem',
      id: 'thm-7-7',
      label: '定理 7.7（最大流最小割定理）',
      problem: '最大流的值到底是多少？能不能不去枚举所有流、只算割？',
      statement: '对于任意一个流网络，最大流的值等于所有源汇割的容量的最小值。',
      idea: '推论 7.2 已经给出「任何流的值 $\\le$ 任何割的容量」，所以只要找到一条流和一条割使等号成立，最大流和最小割就同时被确定。定理 7.6 的（⇐）方向正好构造了这样一对：取 $S$ 为 $G_f$ 中从 $s$ 可达的顶点。',
      proof: [
        {
          text: '取最大流 $f$。它一定存在，因为有限容量下可行流组成非空闭有界集，流值是连续函数（思考题 7.23）。由定理 7.6，剩余图中没有增广路。设从 $s$ 可达的点集为 $S$，令 $T=V\\setminus S$。',
          basis: '极值定理与 [[thm-7-6|定理 7.6]]',
        },
        {
          text: '由定理 7.6 的（⇐）证明，$\\mathrm{val}(f)=c(S,T)$。',
          basis: '[[thm-7-6|定理 7.6]] 的（⇐）证明',
        },
        {
          text: '对任意源汇割 $C_{S\',T\'}$，由推论 7.2 有 $\\mathrm{val}(f)\\le c(S\',T\')$。',
          basis: '[[cor-7-2|推论 7.2]]',
        },
        {
          text: '所以 $\\min_{S\'}c(S\',T\')=c(S,T)=\\mathrm{val}(f)$，即最大流的值等于最小源汇割的容量。',
          basis: '前两步',
        },
      ],
      proofSource: { tag: 'supplement' },
      necessity:
        '「源汇割」必须满足 $s\\in S$、$t\\in T$；不满足这个条件的划分不是源汇割，定理对它不成立（它的容量可能小于最大流的值）。另外注意：最小割一般也不唯一，而最大流的值是唯一确定的。',
      logicalForm: '充要',
      figure: {
        graph: G76B,
        marks: {
          vertices: { s: ['source'], t: ['sink'], v1: ['selected'], v3: ['selected'] },
          edges: { 'v1-v2': ['cut'], 'v3-v4': ['cut'] },
        },
        caption:
          '图 7.6(b) 的最小割：$S=\\{s,v_1,v_3\\}$、$T=\\{t,v_2,v_4\\}$，割弧 $\\langle v_1,v_2\\rangle$（容量 3）与 $\\langle v_3,v_4\\rangle$（容量 2），容量 5 = 最大流的值。',
      },
      source: { tag: 'textbook', page: 109, bookRef: '定理 7.7' },
    },
    {
      kind: 'heading',
      level: 3,
      text: '算法：福特-法尔克森算法',
      anchor: 'sec-7-5-algo',
    },
    {
      kind: 'p',
      text: '福特–法尔克森算法从零流开始，反复在剩余网络中寻找增广路。每轮都允许撤销一部分已经安排的运输。选路次序可能影响最终的运送方案，但不会改变最大流值。',
      source: { tag: 'textbook', page: 109 },
    },
    {
      kind: 'algorithm',
      id: 'algo-7-4-ff',
      label: '算法 7.4 福特-法尔克森算法（伪代码按勘误修正）',
      input: '流网络 $G=\\langle V,A,c,s,t\\rangle$',
      output: '最大流 $f$（每条弧的流量）',
      preconditions: [
        '流网络是简单有向图，$s\\ne t$，容量 $c(a)\\ge 0$',
        '初值：流 $f$ 初值为零流（零流一定是可行流）',
        '教材用**适用于有向图的 DFS** 在剩余网络 $G_f$ 中找增广路；本站实验里的 `max-flow` 是 BFS 版本（Edmonds–Karp），见印刷页 111「课外阅读」',
        '第 1 次印刷的第 7、9 行有勘误：整条增广路共用同一个可增量 $r$，不能被第 7 行覆盖；本讲义与参考实现都写成 $r\'\'$，并在第 4 行先令 $r\'\'\\leftarrow r$',
      ],
      invariant:
        '每轮 while 循环开始前 $f$ 都是可行流；每轮结束后 $f$ 仍是可行流，且 $\\mathrm{val}(f)$ 严格增加，增加量等于该轮增广路的可增量。',
      pseudocode: FF_PSEUDOCODE,
      correctness:
        '每轮 while 循环开始前只有两种情况：要么 $G_f$ 不含 $f$ 增广路，由定理 7.6 最大流已找到，算法输出即可；要么 $G_f$ 含 $f$ 增广路，则本轮把流的值增加这条路的可增量。因此算法运行结束时输出的流是最大流。**这一论证要求同一条增广路上的每条弧都用同一个 $r$**，这正是勘误要修的地方。',
      complexity:
        '用邻接表时，找一条增广路并调整流量需要 $O(n+m)$ 时间。整数容量下每次成功至少增 1，算上最后一次失败的搜索，总时间为 $O((n+m)(1+\\mathcal V))$。实验中的 Edmonds–Karp 每轮用 BFS 取最短增广路，时间上界 $O(nm^2)$，实数容量下也终止。教材另列的 $O(n^2m)$ 界对应分层图上批量增广的做法。',
      storage: '参考实现用字典保存原始容量和流量。邻接表列出每条弧的两个方向，用于正送及撤回。搜索时按需计算剩余容量。总空间 $O(n+m)$。',
      python: FF_PYTHON,
      lab: 'lab-7-5-flow',
      source: {
        tag: 'textbook',
        page: 110,
        bookRef: '算法 7.4',
        errata: '第 1 次印刷第 7 行「r ← r − r′」应为「r′′ ← r − r′」，第 9 行「+ r」应为「+ r′′」；另按勘误在第 4 行上方新增「r′′ ← r;」。详见本节勘误块。',
      },
    },
    {
      kind: 'errata',
      items: [
        {
          page: 109,
          location: '7.5.2 节算法说明段（该页倒数第 9 行）',
          applicable: true,
          printed:
            '先将 r 用于减少反向弧 ⟨v,u⟩ 的流量（第 4~7 行），再将剩余的 r 用于增加弧 ⟨u,v⟩ 的流量（第 8~9 行）',
          corrected:
            '先将 r 用于减少反向弧 ⟨v,u⟩ 的流量（第 5~7 行），再将剩余的 r 用于增加弧 ⟨u,v⟩ 的流量（第 4、8~10 行）',
          affects: ['本节算法 7.4 的行号引用'],
          status: 'verified',
        },
        {
          page: 110,
          location: '算法 7.4 第 7 行与第 9 行（原书第 1 次印刷的行号）',
          applicable: true,
          printed: '第 7 行「r ← r − r′;」，第 9 行「f(⟨u,v⟩) ← f(⟨u,v⟩) + r;」',
          corrected: '第 7 行「r′′ ← r − r′;」，第 9 行「f(⟨u,v⟩) ← f(⟨u,v⟩) + r′′;」',
          affects: [
            '本节算法 7.4 的伪代码（新增第 4 行后，这两行在本站伪代码中位于第 8 行与第 10 行）',
            '本节 Python 参考实现',
            '本节考点速览的易错条',
          ],
          status: 'verified',
        },
        {
          page: 110,
          location: '算法 7.4 第 4 行上方（新增一行）',
          applicable: true,
          printed: '第 4 行是「if ⟨v,u⟩ ∈ A then」，其上方没有「r′′ ← r;」这一行',
          corrected: '在第 4 行上方增加一行「r′′ ← r;」',
          affects: ['本节算法 7.4 的伪代码（第 4 行新增，已按勘误书写）', '本节 Python 参考实现', '本节印刷页 109 说明段引用的行号（第 5~7 行、第 4、8~10 行）'],
          status: 'verified',
        },
      ],
    },
    {
      kind: 'p',
      text: '图 7.9 第 2 轮沿 $s\\to v_3\\to v_1\\to v_2\\to t$ 增广 3。到 $v_3\\to v_1$ 这段，先撤回反向流 2，再正送 1。若照初印把全路的 $r$ 改成 1，后两段也会各只送 1。此时 $v_1$ 收到来自 $s$ 的 2 和来自 $v_3$ 的 1，却只向 $v_2$ 送出 1，积压了 2。按勘误，局部余量 $r^{\\prime\\prime}=1$ 仅用于这一段，下一段重新从 $r=3$ 开始。于是 $v_1$ 收 3、送 3，和图 7.9(e) 一致。',
      source: { tag: 'supplement' },
    },
    {
      kind: 'lab',
      lab: {
        id: 'lab-7-5-flow',
        kind: 'algo-player',
        title: '① 找到限制总运力的两条管道',
        question:
          '从 $s$ 到 $t$ 跑一遍，先猜哪两条弧会决定上限，再看结论表中的最小割。切到图 7.11，把所有容量都改为 1。再切到图 7.13，用超源和超汇连接两个供给点、两个目的地。哪一组弧仍然限制了总运力？',
        graph: G76B,
        allowed: ALLOWED_DIRECTED,
        start: 's',
        params: {
          algorithm: 'max-flow',
          variants: [
            { label: '图 7.6(b)', graph: G76B, start: 's', target: 't' },
            { label: '图 7.11（容量全 1）', graph: G711, start: 's', target: 't' },
            { label: '原创小网络', graph: G75_ORIG, start: 's', target: 't' },
            { label: '图 7.13（多源多汇）', graph: G713, start: 's*', target: 't*' },
          ],
        },
        algorithmId: 'algo-7-4-ff',
        source: { tag: 'supplement' },
      },
    },
    {
      kind: 'lab',
      lab: {
        id: 'lab-7-5-bipartite',
        kind: 'algo-player',
        title: '② 同一张二分图，分别算最大匹配和最大流',
        question:
          '先用[[lab-5-1-augment|第 5 章的增广路]]选配对，再切换到单位容量网络。每条边由左部指向右部。源到每个 $x_i$、每个 $y_j$ 到汇各加一条容量为 1 的弧。一单位流经过 $s\\to x_i\\to y_j\\to t$，就表示选中了这对。两端的容量为何恰好能防止重复选人？对比「匹配大小」和「最大流值」验证你的判断。',
        graph: G75_BIP,
        allowed: ALLOWED_UNDIRECTED,
        params: {
          algorithm: 'bipartite-matching',
          variants: [
            { label: '二分图匹配', graph: G75_BIP, algorithm: 'bipartite-matching' },
            { label: '转成单位容量网络', graph: G75_BIP_FLOW, algorithm: 'max-flow', start: 's', target: 't' },
          ],
        },
        source: { tag: 'supplement' },
      },
    },
    {
      kind: 'heading',
      level: 3,
      text: '整数流与多源多汇',
      anchor: 'sec-7-5-integer',
    },
    {
      kind: 'definition',
      id: 'def-integer-flow',
      label: '定义 整数流 / 单位路径流',
      text: '对于所有弧的容量都是整数的流网络 $G$，所有弧的流量都是整数的流称作**整数流**（integer flow）。作为一种特殊的整数流，所有弧的流量为 0 或 1、且所有流量为 1 的弧恰组成 $G$ 中一条 $s$-$t$ 有向路的可行流，称作**单位路径流**（unit path flow），其值为 1。',
      source: { tag: 'textbook', page: 111, bookRef: '整数流与单位路径流的定义' },
    },
    {
      kind: 'theorem',
      id: 'thm-7-8',
      label: '定理 7.8',
      problem: '容量都是整数，能否找到一个达到最大流值、又能拆成若干趟单位运输的方案？',
      statement:
        '对于所有弧的容量都是整数的流网络：最大流的值是整数，存在一个最大流是整数流，且该最大流可表示为若干单位路径流的和。',
      idea: '先用整数增广保证最终流量为整数，再把每条正流量弧拆成单位弧。逐圈去掉原地打转的运输后，顺着箭头就能逐条取出源到汇的路线。',
      proof: [
        {
          text: '零流是整数流。归纳假设：某轮开始时 $f$ 是整数流，则剩余容量 $r(u,v)$ 的两项 $c(\\langle u,v\\rangle)-f(\\langle u,v\\rangle)$ 与 $f(\\langle v,u\\rangle)$ 都是整数，所以 $G_f$ 中每条弧的权都是整数。',
          basis: '零流定义 + [[def-residual-network|剩余容量定义]]',
        },
        {
          text: '增广路的可增量 $r$ 是若干整数的最小值，仍是整数；于是第 4~10 行的 $r\'$、$r\'\'$ 也都是整数，更新后的 $f$ 仍是整数流。',
          basis: '[[def-augmenting-path|可增量定义]] + [[algo-7-4-ff|算法 7.4]]',
        },
        {
          text: '每次成功增广都让流值至少增加 1，源出弧容量总和有限，所以必然终止。由定理 7.6，算法给出整数最大流 $f$，其值 $F$ 是整数。',
          basis: '[[thm-7-6|定理 7.6]]',
        },
        {
          text: '用 $f(a)$ 条同向单位弧表示每条弧 $a$ 上的运输。每发现一个有向圈，逐段各删去一条单位弧。圈上各点的入度、出度同时减 1，守恒和源汇的净流量都不变。重复至无圈，得到同值的整数最大流 $g$。',
          basis: '第 191 页公式 (B.20) 上方的勘误与流量守恒',
        },
        {
          text: '只要还剩正的净流，就能从源出发。中间点有入必有出，无圈又保证不会重访，故一路可走到汇。每次取走一条这样的路，净流减 1。取满 $F$ 次后，各点出入平衡且无圈，若仍有弧就能不断沿弧前进直至成圈，矛盾。故 $g$ 恰是这些单位路径流的和。',
          basis: '[[def-integer-flow|单位路径流定义]] 与思考题 7.36',
        },
      ],
      proofSource: { tag: 'supplement' },
      necessity:
        '只有一条容量为 $1/2$ 的 $s\\to t$ 弧时，最大流值为 $1/2$，可见不能去掉整数容量前提。还要注意，增广路可能撤回旧流，不能把历轮增广路原样相加。应从最终运输方案出发，先去圈再分解。',
      logicalForm: '充分',
      figure: {
        graph: G76B,
        caption:
          '图 7.10 的三个单位路径流：$f_1$ 走 $s\\to v_1\\to v_2\\to t$，$f_2$ 走 $s\\to v_3\\to v_1\\to v_2\\to t$，$f_3$ 走 $s\\to v_3\\to v_4\\to t$；图 7.7(b) 的最大流 $=2f_1+f_2+2f_3$。',
      },
      source: { tag: 'textbook', page: 111, bookRef: '定理 7.8' },
    },
    {
      kind: 'p',
      text: '**图 7.13 中的无穷大怎么输入？**　图 7.12 中两处源头对外总运力是 $2+2+4=8$，因此把四条新增弧容量都设为 8 已经足够。回到 [[lab-7-5-flow|多源多汇实验]]，选择「图 7.13」。左半边跨向右半边的弧仍然只有 $v_1\\to v_2$ 和 $v_3\\to v_4$，运力合计 $3+2=5$。从 $s_1$ 经上方送 2，从 $s_2$ 经 $v_3,v_1,v_2$ 送 1，再经下方送 2，正好送满这道割。',
      source: { tag: 'supplement', page: 113, bookRef: '图 7.12、7.13' },
    },
    {
      kind: 'p',
      text: '**与门格尔定理的接口**：对于所有弧的容量都是 1 的流网络，其最大流对应数量最多的一组两两无公共弧的 $s$-$t$ 有向路（图 7.11 的最大流的值为 2），从而与门格尔定理建立了联系。这也是课后练习 7.17–7.20 的出发点：用最大流最小割定理证明面向边连通度和面向点连通度的门格尔定理。',
      source: { tag: 'textbook', page: 111 },
    },
    {
      kind: 'figure',
      id: 'fig-7-11',
      caption: '图 7.11　所有弧的容量都是 1 的流网络，最大流的值为 2',
      source: { tag: 'textbook', page: 112, bookRef: '图 7.11' },
      graph: G711,
      note: '两条无公共弧的 $s$-$t$ 有向路是 $s\\to v_1\\to v_2\\to t$ 与 $s\\to v_3\\to v_4\\to t$；第三条路必须复用弧，而容量都是 1，所以推不动。',
    },
    {
      kind: 'p',
      text: '**多源多汇**：前面讨论的都是只有一个源和一个汇的**单源单汇流网络**。实际问题里常有多个源和多个汇（图 7.12）。办法是加一个**超源** $s^*$，从 $s^*$ 到每个源连一条容量为 $\\infty$ 的弧；再加一个**超汇** $t^*$，从每个汇到 $t^*$ 连一条容量为 $\\infty$ 的弧（图 7.13）。这样得到的单源单汇流网络的最大流的值，就是原多源多汇流网络的最大流的值。',
      source: { tag: 'textbook', page: 112 },
    },
    {
      kind: 'example',
      id: 'ex-7-5-main',
      label: '例 图 7.6(b) 的最大流与最小割',
      text: '在图 7.6(b) 的流网络上跑福特-法尔克森。第 1 轮沿 $s\\to v_1\\to v_3\\to v_4\\to t$ 推 2 个单位（可增量 $\\min\\{2,3,2,6\\}=2$）；第 2 轮沿 $s\\to v_3\\to v_1\\to v_2\\to t$ 推 3 个单位（可增量 $\\min\\{4,5,3,4\\}=3$）；第 3 轮开始时剩余网络（图 7.8(b)）已不含增广路，算法停止。输出即图 7.7(b)：$f(\\langle s,v_1\\rangle)=2$、$f(\\langle s,v_3\\rangle)=3$、$f(\\langle v_3,v_1\\rangle)=1$、$f(\\langle v_1,v_2\\rangle)=3$、$f(\\langle v_3,v_4\\rangle)=2$、$f(\\langle v_2,t\\rangle)=3$、$f(\\langle v_4,t\\rangle)=2$，其余弧流量为 0，$\\mathrm{val}(f)=5$。对应的最小割是 $S=\\{s,v_1,v_3\\}$、$T=\\{t,v_2,v_4\\}$，割弧为 $\\langle v_1,v_2\\rangle$（容量 3）与 $\\langle v_3,v_4\\rangle$（容量 2），容量 5，与定理 7.7 一致。',
      source: { tag: 'textbook', page: 107, bookRef: '图 7.7(b)' },
      graph: G76B,
      marks: {
        vertices: { s: ['source'], t: ['sink'] },
        edges: { 's-v1': ['saturated'], 'v1-v2': ['saturated'], 'v3-v4': ['saturated'] },
      },
    },
    {
      kind: 'heading',
      level: 3,
      text: '本节自测',
      anchor: 'sec-7-5-ex',
    },
    {
      kind: 'exercise',
      exercise: {
        id: 'ex-7-5-a',
        kind: 'understand',
        level: 1,
        multi: true,
        prompt: '关于流网络与最大流，下列说法哪些正确？（多选）',
        options: [
          {
            text: '零流一定是可行流',
            correct: true,
            explain: '正确。所有弧流量为 0，既满足容量约束也满足守恒约束。',
          },
          {
            text: '任取一个可行流，剩余网络的弧集 $A_f$ 一定与原弧集 $A$ 相同',
            correct: false,
            explain:
              '不正确。$A_f$ 只含剩余容量大于 0 的弧：图 7.8(b) 中 $s$ 与 $v_1$ 之间只有 $v_1\\to s$，因为 $r(s,v_1)=2-2=0$。',
          },
          {
            text: '$f$ 是最大流当且仅当剩余网络 $G_f$ 不含 $f$ 增广路',
            correct: true,
            explain: '正确，这是 [[thm-7-6|定理 7.6]]。',
          },
          {
            text: '割的容量 $c(S,T)$ 要把 $S$、$T$ 之间**两个方向**的弧的容量都加起来',
            correct: false,
            explain:
              '不正确。$c(S,T)$ 只算尾在 $S$、头在 $T$ 的弧；从 $T$ 指向 $S$ 的弧不计入。',
          },
          {
            text: '所有弧容量都是整数的流网络，一定存在一个整数最大流',
            correct: true,
            explain: '正确，这是 [[thm-7-8|定理 7.8]]。',
          },
        ],
        hints: [
          '先回忆 [[def-feasible-flow]]：容量约束 + 守恒约束；零流两者都满足。',
          '[[def-residual-network]] 只保留剩余容量为正的弧。原弧全部有正容量时，分别试试零流与饱和的单向弧。',
          '[[def-source-sink-cut]]：割的容量只看一个方向。',
        ],
        solution:
          '正确的是第 1、3、5 条。零流总是可行流；最大流 ⇔ 剩余网络无增广路（定理 7.6）；整数容量下存在整数最大流（定理 7.8）。剩余网络的弧集与原弧集未必相同（$r=0$ 的弧不在 $A_f$ 里），割的容量也只算尾在 $S$、头在 $T$ 的弧。',
        source: { tag: 'original' },
      },
    },
    {
      kind: 'exercise',
      exercise: {
        id: 'ex-7-5-b',
        kind: 'derive',
        level: 2,
        prompt:
          '在图 7.6(b) 的流网络上，最小源汇割的容量是多少？请输入一个整数。（提示：先想最大流的值。）',
        graph: G76B,
        validator: 'number',
        validatorParams: { expect: 5 },
        answer: '5',
        hints: [
          '由 [[thm-7-7|定理 7.7]]，最小割的容量等于最大流的值。',
          '从 $s$ 出发一共能推出多少？$s$ 的两条出弧容量是 2 和 4，但下游还有瓶颈。',
          '取 $S=\\{s,v_1,v_3\\}$，割弧是 $\\langle v_1,v_2\\rangle$（3）与 $\\langle v_3,v_4\\rangle$（2）。',
        ],
        solution:
          '最小源汇割的容量是 5。图 7.6(b) 的最大流的值为 5（图 7.7(b)），由定理 7.7 最小割容量也是 5；具体地取 $S=\\{s,v_1,v_3\\}$、$T=\\{t,v_2,v_4\\}$，割弧为 $\\langle v_1,v_2\\rangle$（容量 3）和 $\\langle v_3,v_4\\rangle$（容量 2），容量 $3+2=5$。',
        source: { tag: 'original' },
      },
    },
    {
      kind: 'exercise',
      exercise: {
        id: 'ex-7-5-c',
        kind: 'transfer',
        level: 3,
        prompt:
          '下面这张原创流网络（弧旁数字是容量）的最大流的值是多少？请输入一个整数。',
        graph: G75_ORIG,
        validator: 'number',
        validatorParams: { expect: 4 },
        answer: '4',
        hints: [
          '汇 $t$ 只有两条入弧，容量分别是 2 和 2，这是一个上界。',
          '源 $s$ 的两条出弧容量是 3 和 2，上界是 5，所以瓶颈不在源。',
          '沿 $s\\to a\\to t$ 推 2、沿 $s\\to b\\to t$ 推 2，看能不能再推第 5 个单位。',
        ],
        solution:
          '最大流的值为 4。上界：$t$ 的两条入弧 $\\langle a,t\\rangle$、$\\langle b,t\\rangle$ 容量都是 2，所以任何流的值不超过 4。下界：取 $f(\\langle s,a\\rangle)=2$、$f(\\langle a,t\\rangle)=2$、$f(\\langle s,b\\rangle)=2$、$f(\\langle b,t\\rangle)=2$、$f(\\langle a,b\\rangle)=0$，这是可行流且值为 4。由定理 7.7，最小割是 $S=\\{s,a,b\\}$、$T=\\{t\\}$，容量 $2+2=4$。本方案没有使用 $a\\to b$。若把 $s\\to b$ 的 1 个单位改由 $s\\to a\\to b$ 运送，仍能得到同样大的流。',
        source: { tag: 'original' },
      },
    },
    {
      kind: 'heading',
      level: 3,
      text: '复习卡',
      anchor: 'sec-7-5-cards',
    },
    {
      kind: 'cards',
      cards: [
        {
          id: 'card-7-5-1',
          front: '可行流要满足哪两条约束？流的值怎么定义？',
          back: '① **容量约束** $0\\le f(a)\\le c(a)$；② **守恒约束** $f^-(v)=f^+(v)$（$v\\notin\\{s,t\\}$）。流的值 $\\mathrm{val}(f)=f^-(t)-f^+(t)$，即源的净流出量。',
          oneLine: '容量约束 + 守恒约束；值 = 源的净流出量。',
          tags: ['流网络', '可行流', '7.5'],
        },
        {
          id: 'card-7-5-2',
          front: '最大流的两个判据是什么？',
          back: '① 定理 7.6：$f$ 是最大流 $\\iff$ 剩余网络 $G_f$ 不含 $f$ 增广路；② 定理 7.7：最大流的值 = 所有源汇割容量的最小值。由推论 7.2，任意流的值 $\\le$ 任意割的容量。',
          oneLine: '无增广路 ⇔ 最大流；最大流的值 = 最小割容量。',
          tags: ['定理 7.6', '定理 7.7', '最大流最小割'],
        },
        {
          id: 'card-7-5-3',
          front: '福特-法尔克森算法的复杂度和终止性？',
          back: '邻接表 DFS 每轮 $O(n+m)$。整数容量下成功增广至多 $\\mathcal V$ 轮，有理容量可先统一分母。任意选路在无理容量下可能不停。每轮用 BFS 选最短增广路的 Edmonds–Karp 时间上界为 $O(nm^2)$，总能终止。',
          oneLine: '整数容量时成功增广至多 $\\mathcal V$ 轮，Edmonds–Karp 为 $O(nm^2)$。',
          tags: ['算法 7.4', '复杂度', '福特-法尔克森'],
        },
      ],
    },
  ],
  labs: ['lab-7-5-flow', 'lab-7-5-bipartite'],
  exercises: ['ex-7-5-a', 'ex-7-5-b', 'ex-7-5-c'],
  cards: ['card-7-5-1', 'card-7-5-2', 'card-7-5-3'],
  requires: ['sec-7-4'],
  usedBy: ['sec-8-1'],
  terms: [
    { zh: '流网络', en: 'flow network' },
    { zh: '可行流', en: 'feasible flow' },
    { zh: '剩余网络', en: 'residual network' },
    { zh: '增广路', en: 'augmenting path' },
    { zh: '可增量', en: 'tolerance' },
    { zh: '源汇割', en: 'source-sink cut' },
    { zh: '最大流最小割定理', en: 'max-flow min-cut theorem' },
    { zh: '单位路径流', en: 'unit path flow' },
    { zh: '超源', en: 'super source' },
    { zh: '超汇', en: 'super sink' },
  ],
};

export const ch07bSections: Section[] = [sec74, sec75];

// ================================================================ 章末速查表（覆盖 7.1–7.5）

export const ch07Cheatsheet: CheatRow[] = [
  // ---------- 7.1 有向图 ----------
  {
    item: '有向图 $G=\\langle V,A\\rangle$',
    condition: '弧是有序对 $\\langle u,v\\rangle$：$u$ 是**尾**，$v$ 是**头**；$a$ 是 $v$ 的**入弧**、$v$ 的**出弧**',
    pitfall: '易错：入邻点/出邻点别写反；弧—顶点之间才说「关联」，顶点—顶点、弧—弧之间才说「相邻」。',
  },
  {
    item: '阶与弧数',
    condition: '$\\nu(G)=|V|$ 是**阶**（顶点数），$\\epsilon(G)=|A|$ 是弧数',
    pitfall: '易错：$\\nu(G)$ 是顶点数，**不是**匹配数；7.5 复杂度里的 $\\mathcal{V}$ 才是最大流的值。',
  },
  {
    item: '定理 7.1（有向握手定理）',
    condition: '$\\sum_{v\\in V}d^-(v)=\\sum_{v\\in V}d^+(v)=\\epsilon(G)$',
    pitfall: '推论 7.1 是 $\\sum_{v\\in V}d(v)=2\\epsilon(G)$，与无向图形式一致，但 $\\epsilon$ 数的是**弧**。',
  },
  {
    item: '入度 / 出度 / 度',
    condition: '$d(v)=d^-(v)+d^+(v)$；完全有向图每对顶点恰有一对反向弧，弧数 $n(n-1)$',
    pitfall: '易错：简单有向图弧数上界是 $n(n-1)$（思考题 7.1），不是 $\\binom{n}{2}$。',
  },
  {
    item: '重弧 / 自环 / 反向弧',
    condition: '同尾同头是多条弧即**重弧**（平行弧）；头尾相同即**自环**；互为反向弧指 $\\langle u,v\\rangle$ 与 $\\langle v,u\\rangle$',
    pitfall: '易错：自环对入度和出度各贡献 1；无重弧无自环才叫**简单有向图**。',
  },
  {
    item: '底图与定向',
    condition: '把每条弧改成无向边得到**底图**；反过来给每条边定方向得到**定向**',
    pitfall: '易错：底图唯一，定向一般不唯一（思考题 7.4、7.5）；7.3 节的定理都建立在底图之上。',
  },
  // ---------- 7.2 有向图的表示 ----------
  {
    item: '邻接矩阵 $A(G)$',
    condition: '$A_{i,j}$ = 以 $v_i$ 为尾、$v_j$ 为头的弧数；第 $i$ **列**和 $=d^-(v_i)$，第 $i$ **行**和 $=d^+(v_i)$（公式 7.4）',
    pitfall: '易错：行和是出度、列和是入度，别记反。',
  },
  {
    item: '关联矩阵 $M(G)$',
    condition: '弧尾 $M_{i,j}=+1$，弧头 $M_{i,j}=-1$，自环记 $2$。横查 $m$ 列求绝对值和得该点的度，竖查 $n$ 行求绝对值和得 2。',
    pitfall: '勘误：第 1 次印刷第 95 页公式 (7.4)、(7.5) 下方有 4 处把弧写成「$e_j$」，应为「$a_j$」。',
  },
  {
    item: '邻接表',
    condition: '外层数组按顶点下标排，内层列表存该顶点的**出邻点**（表 7.1）',
    pitfall: '易错：只存出邻点时，要问「谁指向我」必须另建反向表或另存入邻点表。',
  },
  // ---------- 7.3 有向图中的路线、迹、路、圈与连通性 ----------
  {
    item: '有向路线 / 迹 / 路 / 闭路线 / 闭迹（有向回路）/ 圈',
    condition: '弧的方向与顶点序列一致；迹 = 弧不重复；路 = 顶点不重复；有向闭迹即**有向回路**',
    pitfall: '勘误：第 98 页思考题 7.15 的「浓缩含**圈**吗」应为「浓缩含**有向圈**吗」。',
  },
  {
    item: '弱连通 / 可达 / 强连通',
    condition: '底图连通 = **弱连通**；$v$ 从 $u$ 可达指有 $u$-$v$ 有向路；任意两点互相可达 = **强连通**',
    pitfall: '易错：强连通 $\\Rightarrow$ 弱连通，反之不成立；可达关系**不对称**。',
  },
  {
    item: '定理 7.2（强连通判据）',
    condition: '至少两个顶点时，$G$ 强连通 $\\iff$ $G$ 中存在经过 $V$ 中所有顶点的**有向闭路线**',
    pitfall: '非平凡强连通图中每条弧都在某个有向圈上，但未必有一个圈经过所有顶点。两有向三角形共用一个点就是反例。',
  },
  {
    item: '罗宾斯定理（定理 7.3）',
    condition: '连通图有**强连通定向** $\\iff$ 该图没有割边',
    pitfall: '易错：「连通」和「无割边」两个条件都要，缺一不可；结论是「存在」强连通定向，不是「任意」定向都强连通。',
  },
  {
    item: '弱连通分支 / 强连通分支 / 浓缩',
    condition: '互相可达关系把 $V$ 划分成强连通分支；浓缩 $H=\\langle C,A\'\\rangle$ 以强连通分支为顶点',
    pitfall: '易错：一个顶点只属于一个强连通分支；浓缩是有向无圈图（思考题 7.15 勘误后为「有向圈」）。',
  },
  {
    item: '算法 7.1 计算强连通定向',
    condition: '输入无割边的连通图；DFS 树边取「父 $\\to$ 子」，后向边取「后代 $\\to$ 祖先」',
    algorithm: 'DFS 一次',
    complexity: '$O(n+m)$',
    pitfall: '易错：后向边的方向是**后代指向祖先**，与 DFS 树的走向相反，写反就得不到强连通定向。',
  },
  {
    item: '算法 7.2 / 7.3 塔尔真强连通分支',
    condition: 'DFSSCC 维护 $u.d$、$u.low$ 与栈 $S$；当 $u.low=u.d$ 时出栈输出一个强连通分支',
    algorithm: 'DFS 一次',
    complexity: '$O(n+m)$（与 DFS 相同）',
    pitfall: '易错：只有 `v ∈ S`（仍在栈中）时才用 $v.d$ 更新 $u.low$；已出栈的顶点不能再算。',
  },
  // ---------- 7.4 有向图的距离 ----------
  {
    item: '有向图的距离 $\\mathrm{dist}(u,v)$',
    condition: '从 $u$ 到 $v$ 的**最短有向路**的长度；$v$ 从 $u$ 不可达时规定为 $\\infty$',
    algorithm: '有向 BFS（邻接表只存出邻点）',
    complexity: '$O(n+m)$',
    pitfall: '距离一般不对称。图 7.1(a) 中 $v_1$ 到 $v_4$ 只要 1 步，反向要 2 步。三角不等式仍成立。带权时先看权值条件再选择算法。',
  },
  {
    item: '邻接矩阵的幂 $A^k$',
    condition: '$(A^k)_{i,j}$ = 长度为 $k$ 的 $v_i$-$v_j$ **有向路线**的条数（思考题 7.7）',
    pitfall: '易错：它数的是路线条数，不是距离；距离是「使该元素非零的最小 $k$」（思考题 7.19）。',
  },
  // ---------- 7.5 流网络和最大流 ----------
  {
    item: '流网络 $G=\\langle V,A,c,s,t\\rangle$',
    condition: '容量函数 $c:A\\to\\mathbf{R}_{\\geqslant 0}$，源 $s$、汇 $t$ 且 $s\\ne t$',
    pitfall: '易错：双向管道要画成**一对方向相反的弧**，不能画成一条无向边。',
  },
  {
    item: '可行流',
    condition: '**容量约束** $0\\le f(a)\\le c(a)$（7.8）+ **守恒约束** $f^-(v)=f^+(v)$，$v\\notin\\{s,t\\}$（7.9）',
    pitfall: '易错：守恒约束只对**除源汇以外**的顶点要求；零流一定可行。',
  },
  {
    item: '流的值与最大流',
    condition: '$\\mathrm{val}(f)=f^-(t)-f^+(t)$（= 源的净流出量）；值最大的可行流是最大流',
    pitfall: '易错：最大流一般**不唯一**，但值唯一；图 7.7(b) 只是一个代表。',
  },
  {
    item: '剩余容量与剩余网络',
    condition: '$r(u,v)=\\bigl(c(\\langle u,v\\rangle)-f(\\langle u,v\\rangle)\\bigr)+f(\\langle v,u\\rangle)$；$A_f$ 只含 $r>0$ 的弧',
    pitfall: '$A_f$ 和 $A$ 可能相同，也可能不同（思考题 7.25）。原弧的容量总和总等于剩余弧的权和（思考题 7.26）。',
  },
  {
    item: '增广路与可增量',
    condition: '$G_f$ 中的 $s$-$t$ 有向路；可增量 = 该路上弧权的最小值',
    pitfall: '易错：增广后流的值**恰好**增加可增量；可增量一定大于 0。',
  },
  {
    item: '定理 7.6',
    condition: '$f$ 是最大流 $\\iff$ $G_f$ 不含 $f$ 增广路',
    pitfall: '易错：这是**充要**条件；只看「某些弧是否饱和」不够，必须在 $G_f$ 里找 $s$-$t$ 有向路。',
  },
  {
    item: '推论 7.2',
    condition: '任意可行流、任意源汇割：$\\mathrm{val}(f)\\le c(S,T)$',
    pitfall: '易错：等号成立 $\\iff$ 该割被当前流「用满」（正向弧全饱和、反向弧全为 0）。',
  },
  {
    item: '定理 7.7（最大流最小割定理）',
    condition: '最大流的值 = 所有源汇割容量的最小值',
    pitfall: '易错：$c(S,T)$ **只算尾在 $S$、头在 $T$ 的弧**；源汇割必须 $s\\in S$ 且 $t\\in T$。',
  },
  {
    item: '算法 7.4 福特-法尔克森',
    condition: '零流起步；DFS 在 $G_f$ 找增广路，可增量 $r$；对路上每条弧**先减反向弧、再加正向弧**',
    algorithm: 'DFS 找增广路（本站实验为 BFS 版）',
    complexity: '$O((n+m)(1+\\mathcal V))$（整数容量）。Edmonds–Karp 为 $O(nm^2)$。',
    pitfall: '勘误：第 1 次印刷第 7 行「$r\\leftarrow r-r\'$」、第 9 行「$+r$」会破坏流守恒，应为 $r\'\'$；容量含无理数时可能不终止。',
  },
  {
    item: '定理 7.8（整数流定理）',
    condition: '所有弧容量都是整数 $\\Rightarrow$ 最大流的值是整数、存在整数最大流、且可表示为若干**单位路径流**之和',
    pitfall: '易错：容量全为 1 时，最大流的值 = 两两无公共弧的 $s$-$t$ 有向路的最大条数（图 7.11 的值为 2），这是与门格尔定理的接口。',
  },
  {
    item: '多源多汇 $\\to$ 单源单汇',
    condition: '加超源 $s^*$（到每个源一条 $\\infty$ 弧）与超汇 $t^*$（每个汇到它一条 $\\infty$ 弧）',
    pitfall: '无穷大表示不再增加瓶颈。实际计算时可用足够大的有限上界，例如所有原弧容量之和。图 7.13 仅用源点出弧总容量 8 就够了。',
  },
];
