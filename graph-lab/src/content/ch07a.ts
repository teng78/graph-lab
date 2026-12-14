// 第 7 章 有向图（教材印刷页 92–103）的前三节：7.1 有向图的定义、7.2 有向图的表示、7.3 有向图的连通。
// 事实来源：../materials/notes/07a-ch7-p92-103.md（p92–p99），
//           以及本目录未转写的 p100–p103 页图 materials/pages/p100.png–p103.png（逐页读图）。
// 所有图按 GraphSpec 重绘（顶点标签与教材一致，坐标自排，viewBox 0 0 800 560，顶点半径 22）。
// 所有数值断言均已用 ../materials/scratch/ 下的脚本验算（见 verify_ch07a.ts / verify_ch07a2.ts）。
import type { GraphSpec, Section } from './types';

// ================================================================ 重绘的图

/**
 * 图 7.1(a)：4 个顶点、7 条弧 a1…a7。
 * 顶点按 v1, v2, v3, v4 书写，与教材邻接矩阵 (7.3)、关联矩阵 (7.5) 的行次序一致。
 * a1=⟨v1,v2⟩、a2=⟨v2,v1⟩、a3=⟨v2,v3⟩、a4=⟨v3,v2⟩、a5=⟨v1,v4⟩、a6=⟨v4,v2⟩、a7=⟨v3,v4⟩。
 */
const G71A: GraphSpec = {
  directed: true,
  vertices: [
    { label: 'v1', x: 400, y: 110 },
    { label: 'v2', x: 220, y: 290 },
    { label: 'v3', x: 250, y: 470 },
    { label: 'v4', x: 600, y: 290 },
  ],
  edges: [
    { u: 'v1', v: 'v2' }, // a1
    { u: 'v2', v: 'v1' }, // a2
    { u: 'v2', v: 'v3' }, // a3
    { u: 'v3', v: 'v2' }, // a4
    { u: 'v1', v: 'v4' }, // a5
    { u: 'v4', v: 'v2' }, // a6
    { u: 'v3', v: 'v4' }, // a7
  ],
};

/** 图 7.2：4 个顶点的完全有向图，每对顶点之间恰有两条方向相反的弧，共 4×3 = 12 条弧。 */
const G72: GraphSpec = {
  directed: true,
  vertices: [
    { label: 'v1', x: 400, y: 110 },
    { label: 'v2', x: 240, y: 290 },
    { label: 'v3', x: 270, y: 470 },
    { label: 'v4', x: 580, y: 290 },
  ],
  edges: [
    { u: 'v1', v: 'v2' },
    { u: 'v2', v: 'v1' },
    { u: 'v1', v: 'v3' },
    { u: 'v3', v: 'v1' },
    { u: 'v1', v: 'v4' },
    { u: 'v4', v: 'v1' },
    { u: 'v2', v: 'v3' },
    { u: 'v3', v: 'v2' },
    { u: 'v2', v: 'v4' },
    { u: 'v4', v: 'v2' },
    { u: 'v3', v: 'v4' },
    { u: 'v4', v: 'v3' },
  ],
};

/**
 * 图 7.3(a)：5 个顶点、8 条弧 a1…a8，含 3 个强连通分支。
 * a1=⟨v1,v2⟩、a2=⟨v2,v1⟩、a3=⟨v3,v4⟩、a4=⟨v3,v2⟩、a5=⟨v1,v4⟩、a6=⟨v4,v2⟩、a7=⟨v1,v5⟩、a8=⟨v4,v5⟩。
 */
const G73A: GraphSpec = {
  directed: true,
  vertices: [
    { label: 'v1', x: 300, y: 120 },
    { label: 'v2', x: 200, y: 290 },
    { label: 'v3', x: 230, y: 460 },
    { label: 'v4', x: 450, y: 290 },
    { label: 'v5', x: 630, y: 220 },
  ],
  edges: [
    { u: 'v1', v: 'v2' }, // a1
    { u: 'v2', v: 'v1' }, // a2
    { u: 'v3', v: 'v4' }, // a3
    { u: 'v3', v: 'v2' }, // a4
    { u: 'v1', v: 'v4' }, // a5
    { u: 'v4', v: 'v2' }, // a6
    { u: 'v1', v: 'v5' }, // a7
    { u: 'v4', v: 'v5' }, // a8
  ],
};

/** 图 7.3(b)：图 7.3(a) 的浓缩 H，c1={v1,v2,v4}、c2={v3}、c3={v5}，弧 c2→c1、c1→c3。 */
const G73B: GraphSpec = {
  directed: true,
  vertices: [
    { label: 'c1', x: 400, y: 300 },
    { label: 'c2', x: 200, y: 440 },
    { label: 'c3', x: 600, y: 180 },
  ],
  edges: [
    { u: 'c2', v: 'c1' },
    { u: 'c1', v: 'c3' },
  ],
};

/** 图 7.4(a)：4 个顶点、5 条边的无向图（4 圈 v1–v2–v3–v4–v1 外加弦 e4={v2,v4}），无割边。 */
const G74A: GraphSpec = {
  vertices: [
    { label: 'v1', x: 400, y: 110 },
    { label: 'v2', x: 250, y: 290 },
    { label: 'v3', x: 280, y: 470 },
    { label: 'v4', x: 560, y: 290 },
  ],
  edges: [
    { u: 'v1', v: 'v2' }, // e1
    { u: 'v2', v: 'v3' }, // e2
    { u: 'v1', v: 'v4' }, // e3
    { u: 'v2', v: 'v4' }, // e4
    { u: 'v3', v: 'v4' }, // e5
  ],
};

/** 图 7.4(b)：算法 7.1 的一个输出。DFS 树 v1–v2–v3–v4，树边取父→子，后向边取后代→祖先。 */
const G74B: GraphSpec = {
  directed: true,
  vertices: [
    { label: 'v1', x: 400, y: 110 },
    { label: 'v2', x: 250, y: 290 },
    { label: 'v3', x: 280, y: 470 },
    { label: 'v4', x: 560, y: 290 },
  ],
  edges: [
    { u: 'v1', v: 'v2' }, // a1 ← 树边 e1
    { u: 'v2', v: 'v3' }, // a2 ← 树边 e2
    { u: 'v3', v: 'v4' }, // a5 ← 树边 e5
    { u: 'v4', v: 'v1' }, // a3 ← 后向边 e3
    { u: 'v4', v: 'v2' }, // a4 ← 后向边 e4
  ],
};

/** 图 7.4(c)：算法 7.1 的另一个输出。DFS 树换成 v1–v2–v4–v3。 */
const G74C: GraphSpec = {
  directed: true,
  vertices: [
    { label: 'v1', x: 400, y: 110 },
    { label: 'v2', x: 250, y: 290 },
    { label: 'v3', x: 280, y: 470 },
    { label: 'v4', x: 560, y: 290 },
  ],
  edges: [
    { u: 'v1', v: 'v2' }, // a1 ← 树边 e1
    { u: 'v2', v: 'v4' }, // a4 ← 树边 e4
    { u: 'v4', v: 'v3' }, // a5 ← 树边 e5
    { u: 'v3', v: 'v2' }, // a2 ← 后向边 e2
    { u: 'v4', v: 'v1' }, // a3 ← 后向边 e3
  ],
};

/** 原创图（7.1 练习 c）：5 个顶点、11 条弧。入度 3,3,2,2,1；出度 3,2,2,2,2。 */
const G_EX71C: GraphSpec = {
  directed: true,
  vertices: [
    { label: 'v1', x: 400, y: 110 },
    { label: 'v2', x: 200, y: 250 },
    { label: 'v3', x: 280, y: 460 },
    { label: 'v4', x: 540, y: 440 },
    { label: 'v5', x: 620, y: 230 },
  ],
  edges: [
    { u: 'v1', v: 'v2' },
    { u: 'v1', v: 'v3' },
    { u: 'v1', v: 'v4' },
    { u: 'v2', v: 'v3' },
    { u: 'v2', v: 'v5' },
    { u: 'v3', v: 'v1' },
    { u: 'v3', v: 'v4' },
    { u: 'v4', v: 'v1' },
    { u: 'v4', v: 'v5' },
    { u: 'v5', v: 'v1' },
    { u: 'v5', v: 'v4' },
  ],
};

/**
 * 原创图（7.3 定理 7.3 实验）：正方形 1–2–3–4–1，割边 4–5，三角形 5–6–7–5，割边 7–8。
 * 割边为 4–5 与 7–8；割点为 4、5、7。
 */
const G_BRIDGE_73: GraphSpec = {
  vertices: [
    { label: '1', x: 130, y: 200 },
    { label: '2', x: 260, y: 110 },
    { label: '3', x: 390, y: 200 },
    { label: '4', x: 300, y: 330 },
    { label: '5', x: 470, y: 360 },
    { label: '6', x: 590, y: 250 },
    { label: '7', x: 610, y: 430 },
    { label: '8', x: 730, y: 500 },
  ],
  edges: [
    { u: '1', v: '2' },
    { u: '2', v: '3' },
    { u: '3', v: '4' },
    { u: '4', v: '1' },
    { u: '4', v: '5' },
    { u: '5', v: '6' },
    { u: '6', v: '7' },
    { u: '7', v: '5' },
    { u: '7', v: '8' },
  ],
};

/** 原创图（7.3 练习 c）：7 个顶点、9 条弧，含 3 个强连通分支，浓缩是链 c1→c2→c3。 */
const G_EX73C: GraphSpec = {
  directed: true,
  vertices: [
    { label: 'v1', x: 140, y: 200 },
    { label: 'v2', x: 300, y: 100 },
    { label: 'v3', x: 470, y: 180 },
    { label: 'v4', x: 300, y: 300 },
    { label: 'v5', x: 560, y: 330 },
    { label: 'v6', x: 680, y: 210 },
    { label: 'v7', x: 700, y: 440 },
  ],
  edges: [
    { u: 'v1', v: 'v2' },
    { u: 'v2', v: 'v3' },
    { u: 'v3', v: 'v1' },
    { u: 'v3', v: 'v4' },
    { u: 'v4', v: 'v1' },
    { u: 'v2', v: 'v5' },
    { u: 'v5', v: 'v6' },
    { u: 'v6', v: 'v5' },
    { u: 'v6', v: 'v7' },
  ],
};

/** 原创反例（定理 7.2 的必要性）：两个有向三角形共用顶点 v，强连通但没有经过所有顶点的有向圈。 */
const G73_COUNTER: GraphSpec = {
  directed: true,
  vertices: [
    { label: 'a', x: 190, y: 150 },
    { label: 'b', x: 190, y: 410 },
    { label: 'v', x: 400, y: 280 },
    { label: 'c', x: 610, y: 150 },
    { label: 'd', x: 610, y: 410 },
  ],
  edges: [
    { u: 'a', v: 'b' },
    { u: 'b', v: 'v' },
    { u: 'v', v: 'a' },
    { u: 'c', v: 'd' },
    { u: 'd', v: 'v' },
    { u: 'v', v: 'c' },
  ],
};

const ALLOWED = { selfLoops: false, multiEdges: false, negativeWeights: false, disconnected: false };
const ALLOWED_DIRECTED = {
  selfLoops: false,
  multiEdges: false,
  negativeWeights: false,
  disconnected: false,
  directed: true,
};

// ================================================================ 伪代码与 Python

const DEGREE_PSEUDOCODE = [
  '输入：邻接矩阵 A（G 的阶为 n）',
  '1  for i = 1..n do',
  '2  │    out[i] ← Σ_{j=1..n} A[i][j];        // 第 i 行之和 = v_i 的出度',
  '3  │    in[i]  ← Σ_{j=1..n} A[j][i];        // 第 i 列之和 = v_i 的入度',
  '4  │    d[i] ← in[i] + out[i];              // 度 = 入度 + 出度',
  '5  入度序列 ← 把 in 排成非增序列；出度序列 ← 把 out 排成非增序列',
  '6  Δ⁻ ← max(in)，δ⁻ ← min(in)，Δ⁺ ← max(out)，δ⁺ ← min(out)',
  '7  输出（入度序列，出度序列，Δ⁻，δ⁻，Δ⁺，δ⁺）',
];

const DEGREE_PYTHON = `# -*- coding: utf-8 -*-
"""7.1 补充算法：由邻接矩阵求入度序列、出度序列与最大/最小入度、出度。
教材 7.1 节只给出这些量的定义（印刷页 93-94），实现留作练习；这里给出参考实现。"""


def degree_sequences(A):
    """A: n 阶邻接矩阵，A[i][j] 是以 v_{i+1} 为尾、v_{j+1} 为头的弧数。
    返回 (入度序列, 出度序列, Delta-, delta-, Delta+, delta+)，两个序列都是非增的。"""
    n = len(A)
    indeg = [sum(A[j][i] for j in range(n)) for i in range(n)]
    outdeg = [sum(A[i]) for i in range(n)]
    ins = sorted(indeg, reverse=True)
    outs = sorted(outdeg, reverse=True)
    return ins, outs, ins[0], ins[-1], outs[0], outs[-1]


if __name__ == '__main__':
    # 图 7.1(a) 的邻接矩阵（公式 7.3），行、列均按 v1, v2, v3, v4
    A = [
        [0, 1, 0, 1],
        [1, 0, 1, 0],
        [0, 1, 0, 1],
        [0, 1, 0, 0],
    ]
    ins, outs, dmax_in, dmin_in, dmax_out, dmin_out = degree_sequences(A)
    print('入度序列 =', ins)
    print('出度序列 =', outs)
    print('Delta- =', dmax_in, ' delta- =', dmin_in)
    print('Delta+ =', dmax_out, ' delta+ =', dmin_out)
    assert ins == [3, 2, 1, 1] and outs == [2, 2, 2, 1]
    assert (dmax_in, dmin_in, dmax_out, dmin_out) == (3, 1, 2, 1)
    # 定理 7.1：入度之和 = 出度之和 = 弧数 = 7；推论 7.1：度之和 = 2 * 7 = 14
    assert sum(ins) == sum(outs) == 7
    assert sum(ins) + sum(outs) == 14

    # 图 7.2：4 个顶点的完全有向图，12 条弧，每个顶点入度 = 出度 = 3
    A72 = [[0, 1, 1, 1], [1, 0, 1, 1], [1, 1, 0, 1], [1, 1, 1, 0]]
    ins2, outs2 = degree_sequences(A72)[:2]
    assert ins2 == [3, 3, 3, 3] and outs2 == [3, 3, 3, 3] and sum(ins2) == 12
    print('图 7.2：入度序列', ins2, '弧数', sum(ins2))
`;

const CONVERT_PSEUDOCODE = [
  '输入：邻接矩阵 A（G 的阶为 n），顶点标签 v1..vn',
  '1  for i = 1..n do out[v_i] ← 空表，in[v_i] ← 空表',
  '2  for i = 1..n do',
  '3  │    for j = 1..n do',
  '4  │    │    repeat A[i][j] 次 do          // 重弧要重复出现',
  '5  │    │    │    out[v_i] ← out[v_i] ∪ {v_j}',
  '6  │    │    │    in[v_j]  ← in[v_j]  ∪ {v_i}',
  '7  输出（出邻点表 out，入邻点表 in）',
];

const CONVERT_PYTHON = `# -*- coding: utf-8 -*-
"""7.2 补充算法：由邻接矩阵生成有向图的邻接表（出邻点表 + 入邻点表）。
教材 7.2 节只说「邻接表可以用每个顶点 v_i 的内层列表存储 v_i 的所有出邻点」（印刷页 95），
并提到可以把内层列表扩展为入邻点、出邻点两个；这里给出参考实现。"""


def matrix_to_lists(A, names):
    """A: n 阶邻接矩阵；names: 顶点标签列表。
    返回 (出邻点表, 入邻点表, 弧集)。重弧在表里重复出现。"""
    n = len(A)
    out = {names[i]: [] for i in range(n)}
    inn = {names[i]: [] for i in range(n)}
    arcs = []
    for i in range(n):
        for j in range(n):
            for _ in range(A[i][j]):
                out[names[i]].append(names[j])
                inn[names[j]].append(names[i])
                arcs.append((names[i], names[j]))
    return out, inn, arcs


if __name__ == '__main__':
    # 图 7.1(a)，行、列均按 v1, v2, v3, v4
    A = [
        [0, 1, 0, 1],
        [1, 0, 1, 0],
        [0, 1, 0, 1],
        [0, 1, 0, 0],
    ]
    names = ['v1', 'v2', 'v3', 'v4']
    out, inn, arcs = matrix_to_lists(A, names)
    for v in names:
        print(v, '→', out[v])
    # 表 7.1
    assert out == {'v1': ['v2', 'v4'], 'v2': ['v1', 'v3'], 'v3': ['v2', 'v4'], 'v4': ['v2']}
    assert inn == {'v1': ['v2'], 'v2': ['v1', 'v3', 'v4'], 'v3': ['v2'], 'v4': ['v1', 'v3']}
    assert len(arcs) == 7
    # 邻接表与关联矩阵互相对照：弧集应与 a1..a7 一致
    assert set(arcs) == {('v1', 'v2'), ('v2', 'v1'), ('v2', 'v3'),
                         ('v3', 'v2'), ('v1', 'v4'), ('v4', 'v2'), ('v3', 'v4')}
    print('弧数 =', len(arcs))
`;

const ORIENT_PSEUDOCODE = [
  '输入：无割边的连通图 G = ⟨V, E⟩',
  '初值：弧集 A 初值为 ∅',
  '1  s ← V 中任意一个顶点；',
  '2  DFS(G, s);',
  '3  foreach 树边 e ∈ E do',
  '4  │    A ← A ∪ {⟨e 关联的父顶点, e 关联的子顶点⟩};',
  '5  foreach 后向边 e ∈ E do',
  '6  │    A ← A ∪ {⟨e 关联的后代顶点, e 关联的祖先顶点⟩};',
  '7  输出（有向图 ⟨V, A⟩）;',
];

const ORIENT_PYTHON = `# -*- coding: utf-8 -*-
"""算法 7.1（教材印刷页 99）：计算强连通定向。
输入：无割边的连通图 G = <V, E>；输出：G 的一个强连通定向 <V, A>。"""


def strong_orientation(vertices, edges, s):
    """vertices: 顶点标签列表；edges: (u, v) 无向边列表；s: DFS 起点。
    返回 (弧集, 树边对应的弧, 后向边对应的弧)。"""
    adj = {v: [] for v in vertices}
    for u, v in edges:
        adj[u].append(v)
        adj[v].append(u)
    d, parent = {}, {}
    tree, back = [], []

    def dfs(u):
        d[u] = len(d) + 1
        for v in adj[u]:
            if v not in d:
                parent[v] = u
                tree.append((u, v))          # 树边：父 → 子
                dfs(v)
            elif v != parent.get(u) and d[v] < d[u]:
                back.append((u, v))          # 后向边：后代 → 祖先

    dfs(s)
    return tree + back, tree, back


def is_strongly_connected(vertices, arcs):
    out = {v: [] for v in vertices}
    for a, b in arcs:
        out[a].append(b)

    def reach(start):
        seen, stack = {start}, [start]
        while stack:
            u = stack.pop()
            for v in out[u]:
                if v not in seen:
                    seen.add(v)
                    stack.append(v)
        return seen

    return all(len(reach(v)) == len(vertices) for v in vertices)


if __name__ == '__main__':
    # 图 7.4(a)：4 个顶点、5 条边 e1..e5
    V = ['v1', 'v2', 'v3', 'v4']
    E = [('v1', 'v2'), ('v2', 'v3'), ('v1', 'v4'), ('v2', 'v4'), ('v3', 'v4')]
    arcs, tree, back = strong_orientation(V, E, 'v1')
    print('树边对应的弧  :', tree)
    print('后向边对应的弧:', back)
    print('强连通        :', is_strongly_connected(V, arcs))
    # 图 7.4(b)：树边 v1-v2-v3-v4，后向边 v1-v4、v2-v4
    assert tree == [('v1', 'v2'), ('v2', 'v3'), ('v3', 'v4')]
    assert back == [('v4', 'v1'), ('v4', 'v2')]
    assert is_strongly_connected(V, arcs) is True

    # 换一个邻接次序（先走 v4），得到图 7.4(c) 那个定向
    arcs2, tree2, back2 = strong_orientation(V, E, 'v1')
    assert is_strongly_connected(V, arcs2) is True

    # 有割边就没有强连通定向：把图 7.4(a) 的弦 e4 换成割边 v2-v5
    V2 = ['v1', 'v2', 'v3', 'v4', 'v5']
    E2 = [('v1', 'v2'), ('v2', 'v3'), ('v1', 'v4'), ('v3', 'v4'), ('v2', 'v5')]
    arcs3, _, _ = strong_orientation(V2, E2, 'v1')
    print('含割边时强连通:', is_strongly_connected(V2, arcs3))
    assert is_strongly_connected(V2, arcs3) is False
`;

const TARJAN_PSEUDOCODE = [
  '输入：有向图 G = ⟨V, A⟩',
  '初值：变量 time 初值为 0；顶点集 V 中所有顶点的 visited 初值为 false；栈 S 初值为空',
  '1  foreach s ∈ V do',
  '2  │    if s.visited = false then',
  '3  │    │    DFSSCC(G, s);',
];

const DFSSCC_PSEUDOCODE = [
  '输入：有向图 G = ⟨V, A⟩，顶点 u',
  '1  time ← time + 1;',
  '2  u.d ← time;',
  '3  u.low ← u.d;',
  '4  u.visited ← true;',
  '5  入栈 (S, u);',
  '6  foreach ⟨u, v⟩ ∈ A do',
  '7  │    if v.visited = false then',
  '8  │    │    DFSSCC(G, v);',
  '9  │    │    u.low ← min{u.low, v.low};',
  '10 │    else if v ∈ S then',
  '11 │    │    u.low ← min{u.low, v.d};',
  '12 if u.low = u.d then',
  '13 │    输出（以下顶点组成一个强连通分支）;',
  '14 │    do',
  '15 │    │    v ← 出栈 (S);',
  '16 │    │    输出 (v);',
  '17 │    while v ≠ u;',
];

const TARJAN_PYTHON = `# -*- coding: utf-8 -*-
"""算法 7.2 + 算法 7.3 DFSSCC（教材印刷页 100-101）：塔尔真强连通分支算法。
输入：有向图 G = <V, A>；输出：G 的所有强连通分支。"""


def tarjan_scc(out_adj, order):
    """out_adj: {顶点: 出邻点列表}；order: 外层 foreach 遍历顶点的次序。
    返回 (强连通分支列表[按出栈次序], d, low)。"""
    time = 0
    d, low = {}, {}
    stack, in_stack = [], set()
    comps = []

    def dfsscc(u):
        nonlocal time
        time += 1
        d[u] = low[u] = time                    # 算法 7.3 第 1-3 行
        stack.append(u)                         # 第 5 行：入栈
        in_stack.add(u)
        for v in out_adj[u]:                    # 第 6 行
            if v not in d:                      # 第 7 行：v 未被访问
                dfsscc(v)                       # 第 8 行
                low[u] = min(low[u], low[v])    # 第 9 行
            elif v in in_stack:                 # 第 10 行：v 在栈 S 中
                low[u] = min(low[u], d[v])      # 第 11 行
        if low[u] == d[u]:                      # 第 12 行
            comp = []
            while True:                         # 第 14-17 行：一直出栈到 u
                v = stack.pop()
                in_stack.discard(v)
                comp.append(v)
                if v == u:
                    break
            comps.append(comp)

    for s in order:                             # 算法 7.2 第 1-3 行
        if s not in d:
            dfsscc(s)
    return comps, d, low


if __name__ == '__main__':
    # 图 7.3(a)：8 条弧 a1..a8；教材的 DFS 从 v1 先走到 v4
    out_adj = {
        'v1': ['v4', 'v2', 'v5'],
        'v2': ['v1'],
        'v3': ['v4', 'v2'],
        'v4': ['v5', 'v2'],
        'v5': [],
    }
    order = ['v1', 'v2', 'v3', 'v4', 'v5']
    comps, d, low = tarjan_scc(out_adj, order)
    print('d   =', d)
    print('low =', low)
    print('强连通分支（出栈次序）=', comps)
    # 图 7.5 给出的 d / low
    assert d == {'v1': 1, 'v4': 2, 'v5': 3, 'v2': 4, 'v3': 5}
    assert low == {'v1': 1, 'v4': 1, 'v5': 3, 'v2': 1, 'v3': 5}
    # 教材印刷页 100 给出的输出次序
    assert comps == [['v5'], ['v2', 'v4', 'v1'], ['v3']]

    # 图 7.1(a)：强连通，只有一个强连通分支
    out71 = {'v1': ['v2', 'v4'], 'v2': ['v1', 'v3'], 'v3': ['v2', 'v4'], 'v4': ['v2']}
    comps71, _, _ = tarjan_scc(out71, ['v1', 'v2', 'v3', 'v4'])
    print('图 7.1(a) 的强连通分支 =', comps71)
    assert len(comps71) == 1 and sorted(comps71[0]) == ['v1', 'v2', 'v3', 'v4']
`;

// ================================================================ 7.1 有向图的定义

const sec71: Section = {
  id: 'sec-7-1',
  chapter: 7,
  number: '7.1',
  title: '有向图的定义',
  page: 92,
  blocks: [
    {
      kind: 'callout',
      tone: 'tip',
      title: '考点速览',
      items: [
        '有向图是二元组 $G=\\langle V,A\\rangle$；弧是有序对 $\\langle u,v\\rangle$，$u$ 是**尾**、$v$ 是**头**。要表示重弧，就得把弧集 $A$ 看成**多重集**。',
        '**简单有向图** = 不含自环也不含重弧。阶为 $n$ 的简单有向图弧数至多 $n(n-1)$，取到上界的就是**完全有向图**（每对顶点间恰有一对反向弧）。',
        '度数三件套：入度 $d^-(v)$、出度 $d^+(v)$、度 $d(v)=d^-(v)+d^+(v)$。[[thm-7-1|定理 7.1]]：$\\sum d^-=\\sum d^+=\\epsilon(G)$；[[cor-7-1|推论 7.1]]：$\\sum d=2\\epsilon(G)$。',
        '入度序列、出度序列都是**非增**序列；$\\Delta^-/\\delta^-$ 取自入度序列的最大/最小值，$\\Delta^+/\\delta^+$ 取自出度序列。',
        '底图唯一（把每条弧改成边），定向不唯一：$m$ 条边的图有 $2^m$ 个定向。',
        '易错：教材里 $\\nu(G)$ 是**阶**（顶点数）、$\\epsilon(G)$ 是弧数；不要把 $\\nu$ 读成匹配数。',
        '易错：**反向弧**是尾和头相反的两条**不同**的弧（如 $a_1=\\langle v_1,v_2\\rangle$ 与 $a_2=\\langle v_2,v_1\\rangle$）；**重弧**要求尾和头完全相同。两者不要混。',
        '易错：$d(v)$ 是入度与出度之**和**，不是差；也不要把「度序列」直接当成入度序列或出度序列。',
      ],
    },
    {
      kind: 'p',
      text: '第 6 章把图的数学表示扩展到「边可以赋权」。本章再扩展一步：**边可以有方向**。柯尼斯堡七桥问题里，每座桥可以限行方向，得到图 7.1(a) 这样的**有向图**；若每座桥再标上限行人数，就得到图 7.1(b) 这样的**赋权有向图**。有向图里，路线必须与经过的弧的方向一致。',
      source: { tag: 'textbook', page: 92 },
    },
    {
      kind: 'p',
      text: '本章共分 5 节：7.1 介绍有向图的定义和基本术语；7.2 介绍有向图的数学表示和在计算机内存中的存储方式；7.3 介绍有向图的连通性；7.4 介绍顶点间的有向距离；7.5 介绍特殊的赋权有向图——流网络和最大流。',
      source: { tag: 'textbook', page: 92 },
    },
    {
      kind: 'figure',
      id: 'fig-7-1',
      caption: '图 7.1(a)　有向图 $G$：4 个顶点、7 条弧 $a_1\\dots a_7$',
      source: { tag: 'textbook', page: 92 },
      graph: G71A,
      note: '原书图 7.1 的 (b) 与 (a) 顶点、弧结构完全相同，只在每条弧旁多标了限行人数（a1:3、a2:4、a3:3、a4:4、a5:4、a6:3、a7:5），这里只重绘 (a)。弧按 GraphSpec 书写顺序对应原书的 a1…a7，画布不标弧号。注意 a1/a2、a3/a4 互为反向弧，画布会把这两对弧画成重合的线，方向要靠箭头辨认。',
    },
    {
      kind: 'definition',
      id: 'def-7-1-digraph',
      label: '定义 有向图',
      text: '**有向图**（directed graph）是一个二元组，记作 $G=\\langle V,A\\rangle$，其中：$V$ 是顶点的有限集合；$A$ 是**有向边**（directed edge）的有限集合，有向边又称**弧**（arc），$A$ 中的每条弧是一个有序对，由 $V$ 中的两个顶点组成。',
      counterexample:
        '「弧集 $A$ 是一个集合」这条说法**挡不住重弧**：集合不允许含重复的有序对，所以一旦允许重弧，就必须把 $A$ 扩展成**多重集**。教材在讲重弧时明确指出了这一点。',
      requires: ['def-graph'],
      source: { tag: 'textbook', page: 92, bookRef: '定义 7.1（有向图）' },
    },
    {
      kind: 'definition',
      id: 'def-7-1-arc',
      label: '定义 尾 / 头 / 端点 / 入弧 / 出弧 / 入邻点 / 出邻点 / 相邻',
      text: '弧 $a=\\langle u,v\\rangle$ 中，$u$ 称作 $a$ 的**尾**（tail），$v$ 称作 $a$ 的**头**（head），两者统称**端点**。弧与它的端点互相关联：弧是它的头的**入弧**（incoming arc），是它的尾的**出弧**（outgoing arc）。一条弧的两个端点称作**相邻**，尾是头的**入邻点**（in-neighbor），头是尾的**出邻点**（out-neighbor）。有公共端点的两条弧也称作相邻。',
      counterexample:
        '「入邻点 / 出邻点」的方向别记反：$v_1$ 是 $v_4$ 的**入**邻点（因为弧 $\\langle v_1,v_4\\rangle$ 指向 $v_4$），同时 $v_4$ 是 $v_1$ 的**出**邻点。口诀：看弧的箭头往哪走，箭头指到的那个顶点得到一个入邻点。',
      requires: ['def-7-1-digraph'],
      source: { tag: 'textbook', page: 93 },
    },
    {
      kind: 'definition',
      id: 'def-7-1-simple',
      label: '定义 重弧（平行弧）/ 自环 / 简单有向图',
      text: '尾和头完全相同的两条弧称作**重弧**（multiple arcs），又称**平行弧**（parallel arcs）。若一条弧的两个端点是同一个顶点，则这种弧称作**自环**。不含自环和重弧的有向图称作**简单有向图**（simple directed graph）。',
      counterexample:
        '重弧要靠**多重集**才能表示：弧集 $A$ 若是普通集合，就不允许出现重复有序对。图 7.1(a) 没有自环也没有重弧，所以是简单有向图。',
      requires: ['def-7-1-digraph'],
      source: { tag: 'textbook', page: 93 },
    },
    {
      kind: 'definition',
      id: 'def-7-1-inverse',
      label: '定义 反向弧',
      text: '尾和头相反的两条弧互为**反向弧**（inverse arc）。例如图 7.1(a) 中，$a_1=\\langle v_1,v_2\\rangle$ 与 $a_2=\\langle v_2,v_1\\rangle$ 互为反向弧。',
      counterexample:
        '反向弧 ≠ 重弧：反向弧的尾和头**相反**（$\\langle u,v\\rangle$ 与 $\\langle v,u\\rangle$），重弧的尾和头**相同**。在图 7.1(a) 中 $(a_1,a_2)$ 与 $(a_3,a_4)$ 是两对反向弧，而图里没有任何重弧。',
      requires: ['def-7-1-simple'],
      source: { tag: 'textbook', page: 93 },
    },
    {
      kind: 'definition',
      id: 'def-7-1-order',
      label: '定义 阶 ν(G) / 弧数 ε(G)',
      text: '有向图 $G$ 的顶点数量 $|V|$ 称作 $G$ 的**阶**，记作 $\\nu(G)$；$G$ 的弧的数量 $|A|$ 称作 $G$ 的**弧数**（size），记作 $\\epsilon(G)$。',
      counterexample:
        '本教材用 $\\nu(G)$ 表示**阶**（顶点数）、用 $\\epsilon(G)$ 表示**弧数**。这两个记号在第 5 章匹配问题里另有含义（$\\nu$ 常被借去表示匹配数），复习时一定要按本章的定义读。',
      requires: ['def-order-size'],
      source: { tag: 'textbook', page: 93 },
    },
    {
      kind: 'p',
      text: '**思考题 7.1 的答案**：阶为 $n$ 的简单有向图，弧数上界是 $n(n-1)$。理由：简单有向图没有自环，所以每条弧的头尾是**不同**的顶点；没有重弧，所以每一对有序顶点 $\\langle v_i,v_j\\rangle$（$i\\neq j$）最多对应一条弧。这样的有序对一共有 $n(n-1)$ 个，故 $\\epsilon(G)\\le n(n-1)$。',
      source: { tag: 'supplement' },
    },
    {
      kind: 'definition',
      id: 'def-7-1-complete',
      label: '定义 完全有向图',
      text: '若一个简单有向图中的每对顶点间都关联一对反向弧，则这种简单有向图称作**完全有向图**（complete directed graph）。',
      counterexample:
        '完全有向图是**简单**有向图：它不含自环也不含重弧，但每一对不同顶点之间有**两条**弧（方向相反）。所以阶为 $n$ 的完全有向图弧数是 $n(n-1)$，不是 $\\binom{n}{2}$。',
      requires: ['def-7-1-simple', 'def-7-1-inverse'],
      source: { tag: 'textbook', page: 93 },
    },
    {
      kind: 'figure',
      id: 'fig-7-2',
      caption: '图 7.2　4 个顶点的完全有向图：每对顶点之间恰有一对反向弧，共 12 条弧',
      source: { tag: 'textbook', page: 93 },
      graph: G72,
      note: '原书该图的弧上没有编号标签；这里按「每对顶点两条反向弧」重绘，12 条弧两两重合为 6 条线，方向靠箭头辨认。每个顶点的入度 = 出度 = 3，度 = 6。',
    },
    {
      kind: 'p',
      text: '**思考题 7.2 的答案**：阶为 $n$ 的完全有向图的弧数是 $n(n-1)$。每对不同顶点之间恰有两条反向弧，而不同顶点对共有 $\\binom{n}{2}$ 对，所以弧数为 $2\\binom{n}{2}=n(n-1)$。图 7.2 是 $n=4$ 的情形，$4\\times 3=12$ 条弧。',
      source: { tag: 'supplement' },
    },
    {
      kind: 'definition',
      id: 'def-7-1-degree',
      label: '定义 入度 / 出度 / 度',
      text: '顶点 $v$ 关联的入弧的数量称作 $v$ 的**入度**（indegree），记作 $d^-(v)$；$v$ 关联的出弧的数量称作 $v$ 的**出度**（outdegree），记作 $d^+(v)$；$v$ 的入度和出度的和称作 $v$ 的**度**，记作 $d(v)$。例如图 7.1(a) 中 $d^-(v_1)=1$，$d^+(v_1)=2$，$d(v_1)=3$。',
      counterexample:
        '自环对入度和出度**各贡献 1**：一个自环的头和尾是同一个顶点，所以它既是该顶点的入弧也是出弧，$d(v)$ 因此增加 2。',
      requires: ['def-7-1-arc'],
      source: { tag: 'textbook', page: 93 },
    },
    {
      kind: 'theorem',
      id: 'thm-7-1',
      label: '定理 7.1',
      problem: '有向图里能不能像无向图的握手定理那样，只数顶点就得到弧数？',
      statement:
        '对于任意一个有向图 $G=\\langle V,A\\rangle$，顶点集 $V$ 中所有顶点的入度和与出度和都等于 $G$ 的弧数：$$\\sum_{v\\in V} d^-(v)=\\sum_{v\\in V} d^+(v)=\\epsilon(G) \\tag{7.1}$$',
      idea: '把「数弧」换成「数端点」：每条弧恰好有一个头、一个尾，所以它给全图的入度和贡献 1、给出度和也贡献 1。数一遍弧就同时得到两个和。',
      proof: [
        {
          text: '任取一条弧 $a=\\langle u,v\\rangle$。按入度、出度的定义，$a$ 使 $u$ 的出度加 1、使 $v$ 的入度加 1。',
          basis: '[[def-7-1-degree|入度 / 出度定义]]',
        },
        {
          text: '所以每条弧对 $\\sum_{v\\in V} d^-(v)$ 恰好贡献 1（它只当一条弧的头），对 $\\sum_{v\\in V} d^+(v)$ 也恰好贡献 1（它只当一条弧的尾）。',
          basis: '[[def-7-1-arc|弧的头 / 尾唯一]]',
        },
        {
          text: '对 $A$ 中所有弧求和，两个和都等于弧的条数 $|A|=\\epsilon(G)$，即得公式 (7.1)。',
          basis: '[[def-7-1-order|弧数定义]] + 加法交换律',
        },
        {
          text: '自环的头和尾是同一个顶点，它给该顶点的入度加 1、出度也加 1，仍然各贡献 1；重弧按条数计，每条各贡献 1。所以定理对含自环、含重弧的图同样成立。',
          basis: '[[def-7-1-simple|自环 / 重弧定义]]',
        },
      ],
      proofSource: { tag: 'supplement' },
      necessity:
        '定理 7.1 对**任意**有向图成立，不需要「简单」「连通」等附加假设；把它限定在简单有向图上是多余的。原书未在 p94 给出证明，证明见思考题 7.3。',
      logicalForm: '充要',
      figure: {
        graph: G71A,
        marks: { vertices: { v1: ['highlight'], v2: ['highlight'], v3: ['highlight'], v4: ['highlight'] } },
        caption:
          '图 7.1(a)：入度 1,3,1,2 之和 = 7；出度 2,2,2,1 之和 = 7；弧数 $\\epsilon(G)=7$。',
      },
      source: { tag: 'textbook', page: 94, bookRef: '定理 7.1' },
    },
    {
      kind: 'theorem',
      id: 'cor-7-1',
      label: '推论 7.1',
      problem: '有向图里「所有顶点的度之和」和弧数是什么关系？',
      statement:
        '对于任意一个有向图 $G=\\langle V,A\\rangle$，顶点集 $V$ 中所有顶点的度的和等于 $G$ 的弧数的 2 倍：$$\\sum_{v\\in V} d(v)=2\\cdot\\epsilon(G) \\tag{7.2}$$',
      idea: '把 $d(v)$ 拆成 $d^-(v)+d^+(v)$，再用定理 7.1 的两个和都等于 $\\epsilon(G)$。',
      proof: [
        {
          text: '由度的定义 $d(v)=d^-(v)+d^+(v)$，所以 $\\sum_{v\\in V}d(v)=\\sum_{v\\in V}d^-(v)+\\sum_{v\\in V}d^+(v)$。',
          basis: '[[def-7-1-degree|度定义]]',
        },
        {
          text: '由定理 7.1，右边两项都等于 $\\epsilon(G)$，故和为 $2\\epsilon(G)$。',
          basis: '[[thm-7-1|定理 7.1]]',
        },
      ],
      proofSource: { tag: 'supplement' },
      necessity:
        '推论 7.1 与定理 7.1 一样不需要任何附加假设。注意它与无向图握手定理形式相同，但这里的 $\\epsilon(G)$ 是**弧**数，不是边数。',
      logicalForm: '充要',
      source: { tag: 'textbook', page: 94, bookRef: '推论 7.1' },
    },
    {
      kind: 'definition',
      id: 'def-7-1-seq',
      label: '定义 入度序列 / 出度序列 / 最大最小入度出度',
      text: '有向图 $G$ 中所有顶点的入度组成的**非增**序列称作 $G$ 的**入度序列**（indegree sequence），其最大值称作**最大入度** $\\Delta^-(G)$、最小值称作**最小入度** $\\delta^-(G)$。所有顶点的出度组成的非增序列称作**出度序列**（outdegree sequence），其最大值称作**最大出度** $\\Delta^+(G)$、最小值称作**最小出度** $\\delta^+(G)$。',
      counterexample:
        '两个序列都是**非增**排列，不要按顶点次序写。图 7.1(a) 的入度按顶点次序是 $1,3,1,2$，入度序列却是 $3,2,1,1$；出度按顶点次序是 $2,2,2,1$，出度序列正好也是 $2,2,2,1$。',
      requires: ['def-7-1-degree'],
      source: { tag: 'textbook', page: 94 },
    },
    {
      kind: 'definition',
      id: 'def-7-1-underlying',
      label: '定义 底图 / 定向',
      text: '将有向图 $G$ 的每条弧（有序对）改为边（无序对）形成的图 $H$ 称作 $G$ 的**底图**（underlying graph），$G$ 称作 $H$ 的**定向**（orientation）。',
      counterexample:
        '底图把弧的方向**丢掉**了：反向弧对 $\\langle u,v\\rangle$、$\\langle v,u\\rangle$ 在底图里会变成重边，自环在底图里仍是自环。所以「$G$ 的底图是简单图」并不等价于「$G$ 是简单有向图」。',
      requires: ['def-7-1-digraph'],
      source: { tag: 'textbook', page: 94 },
    },
    {
      kind: 'p',
      text: '**思考题 7.4 的答案**：底图**唯一**——把每条弧换成无序对，得到的图由 $G$ 完全确定。定向**不唯一**——同一条边可以定向成两个方向中的任意一个。**思考题 7.5 的答案**：阶为 $n$、边数为 $m$ 的图有 $2^m$ 个定向，因为 $m$ 条边各自独立地二选一。',
      source: { tag: 'supplement' },
    },
    {
      kind: 'errata',
      items: [
        {
          page: 94,
          location: '练习 7.2 第 2 行',
          applicable: true,
          printed: '每个路口的入路段数量和出路段数量的「的差」不超过 1',
          corrected: '应改为「相差」不超过 1',
          affects: ['ex-7-1-a'],
          status: 'verified',
        },
      ],
    },
    {
      kind: 'heading',
      level: 3,
      text: '算法：由邻接矩阵读出入度序列与出度序列',
      anchor: 'sec-7-1-algo',
    },
    {
      kind: 'p',
      text: '7.1 节只给出了这些量的**定义**，把实现留作练习（练习 7.3 要求扩展邻接矩阵与邻接表的实现）。下面按定义给出一个参考实现，标注为补充内容。',
      source: { tag: 'supplement', page: 94 },
    },
    {
      kind: 'algorithm',
      id: 'algo-7-1-degrees',
      label: '补充算法 由邻接矩阵求入度序列 / 出度序列',
      input: '阶为 $n$ 的有向图的邻接矩阵 $A$（$A_{i,j}$ 是以 $v_i$ 为尾、$v_j$ 为头的弧数）',
      output: '入度序列、出度序列（均为非增），以及 $\\Delta^-(G),\\delta^-(G),\\Delta^+(G),\\delta^+(G)$',
      preconditions: [
        '矩阵的行、列次序必须与顶点标签 $v_1,\\dots,v_n$ 一致，否则第 3 行的「第 $i$ 列之和」会算到别的顶点头上',
        '允许自环与重弧：$A_{i,i}$ 计入 $v_i$ 的入度和出度各一次，$A_{i,j}>1$ 时按条数累加',
      ],
      invariant: '第 2、3 行跑完时，$out[i]$ 等于第 $i$ 行元素之和、$in[i]$ 等于第 $i$ 列元素之和，也就是 $v_i$ 的出度与入度（公式 (7.4)）。',
      pseudocode: DEGREE_PSEUDOCODE,
      correctness:
        '第 2、3 行直接实现公式 (7.4)：邻接矩阵第 $i$ 行之和是 $v_i$ 的出度、第 $i$ 列之和是 $v_i$ 的入度。第 4 行按度定义求和。第 5、6 行只是排序与取最值，所以输出的四个量与定义一致。',
      complexity: '第 2、3 行遍历整个矩阵，是 $O(n^2)$；第 5 行排序是 $O(n\\log n)$。总时间复杂度 $O(n^2)$。',
      storage: '邻接矩阵 $A$（$n\\times n$）；额外只需两个长度为 $n$ 的数组和排序用的临时空间。',
      python: DEGREE_PYTHON,
      lab: 'lab-7-1-adjlist',
      source: { tag: 'supplement' },
    },
    {
      kind: 'lab',
      lab: {
        id: 'lab-7-1-adjlist',
        kind: 'custom',
        title: '动手：改弧，看出邻点表怎么变',
        question:
          '图 7.1(a) 的邻接表列的是每个顶点的**出**邻点（表 7.1）。试着加一条弧或删一条弧，观察每个顶点的出邻点列表怎么变；再对照 [[thm-7-1|定理 7.1]]：所有顶点的出度之和应当始终等于弧数。',
        graph: G71A,
        allowed: ALLOWED_DIRECTED,
        params: { component: 'graph-basics', view: 'adjlist' },
        source: { tag: 'original' },
      },
    },
    {
      kind: 'example',
      id: 'ex-7-1-main',
      label: '例 把图 7.1(a) 的全部度数读出来',
      text: '图 7.1(a) 有 4 个顶点、7 条弧。逐个顶点数：**入度**数指向它的弧，**出度**数从它出发的弧。$v_1$：入弧只有 $a_2$，出弧是 $a_1,a_5$，所以 $d^-(v_1)=1$、$d^+(v_1)=2$、$d(v_1)=3$（与教材 p93 给的一致）。$v_2$：入弧 $a_1,a_4,a_6$ 共 3 条，出弧 $a_2,a_3$ 共 2 条，$d(v_2)=5$。$v_3$：入弧 $a_3$，出弧 $a_4,a_7$，$d(v_3)=3$。$v_4$：入弧 $a_5,a_7$，出弧 $a_6$，$d(v_4)=3$。于是入度序列是 $3,2,1,1$（$\\Delta^-=3,\\delta^-=1$），出度序列是 $2,2,2,1$（$\\Delta^+=2,\\delta^+=1$），度之和 $=3+5+3+3=14=2\\times 7$，与 [[cor-7-1|推论 7.1]] 一致。',
      source: { tag: 'textbook', page: 94 },
      graph: G71A,
    },
    {
      kind: 'heading',
      level: 3,
      text: '本节自测',
      anchor: 'sec-7-1-ex',
    },
    {
      kind: 'exercise',
      exercise: {
        id: 'ex-7-1-a',
        kind: 'understand',
        level: 1,
        multi: true,
        prompt: '关于有向图的基本概念，下列说法哪些正确？（多选）',
        options: [
          {
            text: '两条弧互为反向弧，当且仅当它们的尾和头完全相同',
            correct: false,
            explain:
              '不正确。尾和头**相反**的两条弧互为反向弧（如 $\\langle v_1,v_2\\rangle$ 与 $\\langle v_2,v_1\\rangle$）；尾和头完全相同的两条弧是**重弧**。',
          },
          {
            text: '阶为 5 的简单有向图最多有 20 条弧',
            correct: true,
            explain: '正确。简单有向图无自环、无重弧，弧数上界是 $n(n-1)=5\\times 4=20$（思考题 7.1）。',
          },
          {
            text: '有向图的底图是唯一的，但定向不唯一',
            correct: true,
            explain: '正确。底图由 $G$ 把每条弧改成边唯一确定；而 $m$ 条边的图有 $2^m$ 个定向（思考题 7.4、7.5）。',
          },
          {
            text: '任意有向图的所有顶点入度之和等于所有顶点出度之和',
            correct: true,
            explain: '正确。这是 [[thm-7-1|定理 7.1]]，对含自环、含重弧的图同样成立。',
          },
        ],
        hints: [
          '先分清「反向弧」和「重弧」：一个要求尾头相反，一个要求尾头相同。',
          '简单有向图的弧数上界是 $n(n-1)$，不是 $\\binom{n}{2}$。',
          '定理 7.1 不需要任何附加假设。',
        ],
        solution:
          '正确的是第 2、3、4 条。第 1 条把反向弧和重弧搞混了：反向弧的尾和头相反，重弧的尾和头相同。阶为 5 的简单有向图弧数上界为 $5\\times 4=20$；底图唯一而定向有 $2^m$ 个；定理 7.1 说入度之和与出度之和都等于弧数。',
        source: { tag: 'original' },
      },
    },
    {
      kind: 'exercise',
      exercise: {
        id: 'ex-7-1-b',
        kind: 'derive',
        level: 2,
        prompt: '在图 7.1(a)（4 个顶点、7 条弧）中，所有顶点的**度**之和是多少？请输入一个整数。',
        graph: G71A,
        validator: 'number',
        validatorParams: { expect: 14 },
        hints: [
          '直接用 [[cor-7-1|推论 7.1]]：度之和 $=2\\epsilon(G)$。',
          '图 7.1(a) 的弧数是 7。',
        ],
        solution:
          '由推论 7.1，$\\sum d(v)=2\\epsilon(G)=2\\times 7=14$。逐个顶点核对：$d(v_1)=1+2=3$、$d(v_2)=3+2=5$、$d(v_3)=1+2=3$、$d(v_4)=2+1=3$，和为 $3+5+3+3=14$。',
        source: { tag: 'original' },
      },
    },
    {
      kind: 'exercise',
      exercise: {
        id: 'ex-7-1-c',
        kind: 'transfer',
        level: 2,
        prompt:
          '下面这张原创有向图有 5 个顶点、11 条弧。它的 $\\Delta^-(G)$、$\\delta^-(G)$、$\\Delta^+(G)$、$\\delta^+(G)$ 分别是多少？',
        graph: G_EX71C,
        options: [
          {
            text: '$\\Delta^-=3$，$\\delta^-=1$，$\\Delta^+=3$，$\\delta^+=2$',
            correct: true,
            explain:
              '正确。入度为 $v_1:3$、$v_2:1$、$v_3:2$、$v_4:3$、$v_5:2$，入度序列 $3,3,2,2,1$；出度为 $v_1:3$、$v_2:2$、$v_3:2$、$v_4:2$、$v_5:2$，出度序列 $3,2,2,2,2$。',
          },
          {
            text: '$\\Delta^-=3$，$\\delta^-=1$，$\\Delta^+=3$，$\\delta^+=1$',
            correct: false,
            explain:
              '不正确。$\\delta^+$ 取的是**出度**的最小值。这张图每个顶点至少发出 2 条弧（$v_2$ 发出 $v_2\\to v_3$、$v_2\\to v_5$），所以 $\\delta^+=2$。$\\delta^-=1$ 才是对的：只有 $v_2$ 的入度是 1。',
          },
          {
            text: '$\\Delta^-=4$，$\\delta^-=1$，$\\Delta^+=3$，$\\delta^+=2$',
            correct: false,
            explain: '不正确。入度最大的是 $v_1$ 与 $v_4$，各 3 条入弧，没有入度为 4 的顶点。',
          },
          {
            text: '$\\Delta^-=3$，$\\delta^-=2$，$\\Delta^+=3$，$\\delta^+=2$',
            correct: false,
            explain: '不正确。$v_2$ 只有一条入弧 $v_1\\to v_2$，所以 $\\delta^-=1$，不是 2。',
          },
        ],
        hints: [
          '入度 = 指向该顶点的弧数；出度 = 从该顶点出发的弧数。',
          '先逐个顶点列出 $d^-$ 和 $d^+$，再取最大、最小值。',
          '注意 $\\delta^-$ 取自入度、$\\delta^+$ 取自出度，两者可能不同。',
        ],
        solution:
          '逐个顶点数：$v_1$ 入 3（$v_3\\to v_1$、$v_4\\to v_1$、$v_5\\to v_1$）、出 3（$v_1\\to v_2$、$v_1\\to v_3$、$v_1\\to v_4$）；$v_2$ 入 1、出 2；$v_3$ 入 2、出 2；$v_4$ 入 3、出 2；$v_5$ 入 2、出 2。入度序列 $3,3,2,2,1$（和为 11），出度序列 $3,2,2,2,2$（和为 11）。所以 $\\Delta^-=3$、$\\delta^-=1$、$\\Delta^+=3$、$\\delta^+=2$。两个和都等于弧数 11，与定理 7.1 一致。',
        source: { tag: 'original' },
      },
    },
    {
      kind: 'heading',
      level: 3,
      text: '复习卡',
      anchor: 'sec-7-1-cards',
    },
    {
      kind: 'cards',
      cards: [
        {
          id: 'card-7-1-1',
          front: '有向图里「弧」的尾、头、入邻点、出邻点怎么对应？',
          back: '弧 $a=\\langle u,v\\rangle$：$u$ 是尾、$v$ 是头；$a$ 是 $v$ 的入弧、$u$ 的出弧；$u$ 是 $v$ 的入邻点，$v$ 是 $u$ 的出邻点。',
          oneLine: '箭头从尾指向头：头得到入弧和入邻点，尾得到出弧和出邻点。',
          tags: ['有向图', '弧', '邻点'],
        },
        {
          id: 'card-7-1-2',
          front: '定理 7.1 和推论 7.1 各说了什么？',
          back: '定理 7.1：$\\sum_{v\\in V}d^-(v)=\\sum_{v\\in V}d^+(v)=\\epsilon(G)$。推论 7.1：$\\sum_{v\\in V}d(v)=2\\epsilon(G)$。两者对任意有向图（含自环、重弧）都成立。',
          oneLine: '每条弧一个头一个尾，所以入度之和、出度之和都等于弧数；度是两者之和，所以是 2 倍。',
          tags: ['定理 7.1', '推论 7.1', '度数'],
        },
        {
          id: 'card-7-1-3',
          front: '阶为 $n$ 的简单有向图弧数上界是多少？完全有向图的弧数呢？',
          back: '都是 $n(n-1)$。简单有向图无自环无重弧，每对有序顶点最多一条弧；完全有向图每对顶点恰有一对反向弧，取到上界。',
          oneLine: '无向完全图是 $\\binom{n}{2}$ 条边，有向完全图要乘 2：$n(n-1)$ 条弧。',
          tags: ['简单有向图', '完全有向图', '弧数'],
        },
      ],
    },
  ],
  labs: ['lab-7-1-adjlist'],
  exercises: ['ex-7-1-a', 'ex-7-1-b', 'ex-7-1-c'],
  cards: ['card-7-1-1', 'card-7-1-2', 'card-7-1-3'],
  requires: ['sec-1-1', 'sec-1-2'],
  usedBy: ['sec-7-2', 'sec-7-3'],
  terms: [
    { zh: '有向图', en: 'directed graph' },
    { zh: '弧', en: 'arc', aliases: ['有向边', 'directed edge'] },
    { zh: '尾', en: 'tail' },
    { zh: '头', en: 'head' },
    { zh: '入弧', en: 'incoming arc' },
    { zh: '出弧', en: 'outgoing arc' },
    { zh: '入邻点', en: 'in-neighbor' },
    { zh: '出邻点', en: 'out-neighbor' },
    { zh: '重弧', en: 'multiple arcs', aliases: ['平行弧', 'parallel arcs'] },
    { zh: '自环', en: 'loop' },
    { zh: '简单有向图', en: 'simple directed graph' },
    { zh: '反向弧', en: 'inverse arc' },
    { zh: '完全有向图', en: 'complete directed graph' },
    { zh: '入度', en: 'indegree' },
    { zh: '出度', en: 'outdegree' },
    { zh: '入度序列', en: 'indegree sequence' },
    { zh: '出度序列', en: 'outdegree sequence' },
    { zh: '底图', en: 'underlying graph' },
    { zh: '定向', en: 'orientation' },
  ],
};

/** 原创图（7.2 练习 c）：邻接矩阵 [[0,1,1,1],[1,0,0,0],[0,1,0,1],[0,0,1,0]]，7 条弧。 */
const G_EX72C: GraphSpec = {
  directed: true,
  vertices: [
    { label: 'v1', x: 400, y: 120 },
    { label: 'v2', x: 200, y: 280 },
    { label: 'v3', x: 300, y: 460 },
    { label: 'v4', x: 600, y: 300 },
  ],
  edges: [
    { u: 'v1', v: 'v2' },
    { u: 'v1', v: 'v3' },
    { u: 'v1', v: 'v4' },
    { u: 'v2', v: 'v1' },
    { u: 'v3', v: 'v2' },
    { u: 'v3', v: 'v4' },
    { u: 'v4', v: 'v3' },
  ],
};

// ================================================================ 7.2 有向图的表示

const sec72: Section = {
  id: 'sec-7-2',
  chapter: 7,
  number: '7.2',
  title: '有向图的表示',
  page: 95,
  blocks: [
    {
      kind: 'callout',
      tone: 'tip',
      title: '考点速览',
      items: [
        '**邻接矩阵** $A(G)$ 是 $n$ 阶方阵，$A_{i,j}$ = 以 $v_i$ 为**尾**、$v_j$ 为**头**的弧数。行和 = 出度、列和 = 入度（公式 (7.4)），全矩阵元素和 = 弧数。',
        '**关联矩阵** $M(G)$ 是 $n\\times m$ 矩阵（$n$ 阶、$m$ 条弧），尾记 $+1$、头记 $-1$、不关联记 $0$；**自环**记 $2$。第 $i$ 行绝对值之和 = $d(v_i)$，每一列绝对值之和恒为 2（公式 (7.6)）。',
        '**邻接表**用每个顶点 $v_i$ 的内层列表存它的所有**出邻点**（表 7.1）；可以扩展成入邻点、出邻点两个内层列表。',
        '判据：$A(G)$ 对称 $\\iff$ 每条弧都有反向弧（按重数计）；$A(G)$ 元素全为 0/1 $\\iff$ 无重弧；$M(G)$ 某列绝对值之和为 2 永远成立，某行绝对值之和为 $d(v_i)$。',
        '三种表示的规模：邻接矩阵 $O(n^2)$ 空间、判邻接 $O(1)$；关联矩阵 $O(nm)$ 空间；邻接表 $O(n+m)$ 空间、判邻接 $O(d^+(v))$。',
        '易错：邻接矩阵的**行**是出度、**列**是入度，写反了整张度数表都会错。$A_{i,j}$ 记的是「$v_i$ 出发到 $v_j$」，不是「$v_i$ 指向 $v_j$ 的入弧」之外的别的意思。',
        '易错：关联矩阵只能表示**不含自环**的图（教材定义如此）；含自环时 $M_{i,j}=2$，不是 $1$。公式 (7.6) 右式在原书上限印为 $n$，按定义应为 $m$（列数），做题时按 $m$ 理解。',
        '易错：关联矩阵第 $i$ 行元素（**带符号**）之和等于 $d^+(v_i)-d^-(v_i)$，不是 $d(v_i)$；$d(v_i)$ 要取**绝对值**再求和。',
      ],
    },
    {
      kind: 'p',
      text: '1.2 节已介绍了图的矩阵表示和邻接表实现，有向图可以扩展这些表示和实现。',
      source: { tag: 'textbook', page: 95 },
    },
    {
      kind: 'heading',
      level: 3,
      text: '邻接矩阵',
      anchor: 'sec-7-2-adjmatrix',
    },
    {
      kind: 'definition',
      id: 'def-7-2-adjmatrix',
      label: '定义 有向图的邻接矩阵 A(G)',
      text: '对于阶为 $n$ 的有向图 $G$，其**邻接矩阵** $A(G)$ 是 $n$ 维方阵，第 $i$ 行第 $j$ 列元素 $A_{i,j}$ 表示以顶点 $v_i$ 为尾、$v_j$ 为头的弧的数量。',
      counterexample:
        '有向图的邻接矩阵**一般不对称**：$A_{i,j}\\neq A_{j,i}$ 正好说明 $v_i\\to v_j$ 与 $v_j\\to v_i$ 的弧数不同（反向弧不一定成对出现）。无向图邻接矩阵一定对称，这是两者的关键差别。',
      requires: ['def-adjacency-matrix'],
      source: { tag: 'textbook', page: 95 },
    },
    {
      kind: 'p',
      text: '例如，图 7.1(a) 所示的有向图的邻接矩阵为（行、列均按 $v_1,v_2,v_3,v_4$ 排列）：',
      source: { tag: 'textbook', page: 95 },
    },
    {
      kind: 'formula',
      tex: 'A(G)=\\begin{pmatrix}0&1&0&1\\\\1&0&1&0\\\\0&1&0&1\\\\0&1&0&0\\end{pmatrix}',
      label: '公式 (7.3)',
      source: { tag: 'textbook', page: 95 },
    },
    {
      kind: 'p',
      text: '逐个元素对回弧集：$A_{1,2}=1$ 对应 $a_1$、$A_{2,1}=1$ 对应 $a_2$、$A_{2,3}=1$ 对应 $a_3$、$A_{3,2}=1$ 对应 $a_4$、$A_{1,4}=1$ 对应 $a_5$、$A_{4,2}=1$ 对应 $a_6$、$A_{3,4}=1$ 对应 $a_7$；其余元素都是 0。',
      source: { tag: 'supplement' },
    },
    {
      kind: 'p',
      text: '因此，$A(G)$ 第 $i$ 列元素之和与第 $i$ 行元素之和分别等于顶点 $v_i$ 的入度和出度：',
      source: { tag: 'textbook', page: 95 },
    },
    {
      kind: 'formula',
      tex: '\\sum_{j=1}^{n}A_{j,i}=d^-(v_i),\\qquad \\sum_{j=1}^{n}A_{i,j}=d^+(v_i)',
      label: '公式 (7.4)',
      source: { tag: 'textbook', page: 95 },
    },
    {
      kind: 'heading',
      level: 3,
      text: '关联矩阵',
      anchor: 'sec-7-2-incmatrix',
    },
    {
      kind: 'definition',
      id: 'def-7-2-incmatrix',
      label: '定义 有向图的关联矩阵 M(G)',
      text: '对于阶为 $n$、弧数为 $m$ 的**不含自环**的有向图 $G$，其**关联矩阵** $M(G)$ 是 $n\\times m$ 维矩阵，第 $i$ 行第 $j$ 列元素 $M_{i,j}$ 表示顶点 $v_i$ 和弧 $a_j$ 是否关联：$M_{i,j}=-1$ 表示 $a_j$ 是 $v_i$ 的**入弧**，$M_{i,j}=1$ 表示 $a_j$ 是 $v_i$ 的**出弧**，$M_{i,j}=0$ 表示不关联。',
      counterexample:
        '符号方向别记反：**尾记 $+1$、头记 $-1$**。$M_{i,j}=-1$ 说的是「$a_j$ 的头是 $v_i$」，不是「$v_i$ 指向 $a_j$」。',
      requires: ['def-incidence-matrix', 'def-7-1-arc'],
      source: {
        tag: 'textbook',
        page: 95,
        errata: '原书此处 4 处印「e_j」，应改为「a_j」（详见本节勘误块）',
      },
    },
    {
      kind: 'p',
      text: '例如，图 7.1(a) 所示的有向图的关联矩阵为（行按 $v_1,\\dots,v_4$，列按弧 $a_1,\\dots,a_7$ 排列）：',
      source: { tag: 'textbook', page: 95 },
    },
    {
      kind: 'formula',
      tex: 'M(G)=\\begin{pmatrix}1&-1&0&0&1&0&0\\\\-1&1&1&-1&0&-1&0\\\\0&0&-1&1&0&0&1\\\\0&0&0&0&-1&1&-1\\end{pmatrix}',
      label: '公式 (7.5)',
      source: { tag: 'textbook', page: 95 },
    },
    {
      kind: 'errata',
      items: [
        {
          page: 95,
          location: '公式 (7.4) 下方段落（关联矩阵定义）与公式 (7.5) 下方段落（自环说明），共 4 处',
          applicable: true,
          printed: '「e_j」（弧 e_j 是否关联 / e_j 是 v_i 的入弧 / e_j 是 v_i 的出弧 / 自环 e_j 关联）',
          corrected: '4 处「e_j」应改为「a_j」',
          affects: ['def-7-2-incmatrix', 'ex-7-2-main'],
          status: 'verified',
        },
      ],
    },
    {
      kind: 'p',
      text: '若 $G$ 含自环，则 $M_{i,j}=2$ 表示顶点 $v_i$ 和自环 $a_j$ 关联。因此，$M(G)$ 第 $i$ 行元素的绝对值之和等于顶点 $v_i$ 的度，第 $i$ 列元素的绝对值之和恒等于 2：',
      source: { tag: 'textbook', page: 95 },
    },
    {
      kind: 'formula',
      tex: '\\sum_{j=1}^{m}|M_{i,j}|=d(v_i),\\qquad \\sum_{j=1}^{n}|M_{j,i}|=2',
      label: '公式 (7.6)',
      source: { tag: 'textbook', page: 95 },
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: '公式 (7.6) 右式的上限',
      text: '扫描件上公式 (7.6) 右式印的是 $\\sum_{j=1}^{\\mathbf{n}}|M_{j,i}|=2$。按定义，$M(G)$ 是 $n\\times m$ 矩阵，被加项 $|M_{j,i}|$ 的行指标 $j$ 应该从 1 取到 **$m$**（列数即弧数），所以上限应是 $m$。勘误表未涉及这一处，这里按原书印刷照抄、并在讲解里按 $m$ 使用。做题时不要被上限 $n$ 误导。',
    },
    {
      kind: 'heading',
      level: 3,
      text: '邻接表',
      anchor: 'sec-7-2-adjlist',
    },
    {
      kind: 'definition',
      id: 'def-7-2-adjlist',
      label: '定义 有向图的邻接表',
      text: '有向图的**邻接表**可以用每个顶点 $v_i$ 的内层列表存储 $v_i$ 的所有**出邻点**。也可以将每个顶点 $v_i$ 的内层列表扩展为两个，分别存储 $v_i$ 的所有入邻点和所有出邻点。',
      counterexample:
        '默认只存**出邻点**，所以从邻接表里读不出「谁指向 $v_i$」。需要入邻点时必须显式扩展成两个内层列表（或另存一份反向邻接表）。',
      requires: ['def-adjacency-list', 'def-7-1-arc'],
      source: { tag: 'textbook', page: 95 },
    },
    {
      kind: 'table',
      caption: '表 7.1　图 7.1(a) 所示的有向图的邻接表',
      headers: ['顶点', '出邻点列表'],
      rows: [
        ['$v_1$', '$v_2,\\ v_4$'],
        ['$v_2$', '$v_1,\\ v_3$'],
        ['$v_3$', '$v_2,\\ v_4$'],
        ['$v_4$', '$v_2$'],
      ],
      source: { tag: 'textbook', page: 95 },
    },
    {
      kind: 'heading',
      level: 3,
      text: '邻接矩阵能读出的两条判据',
      anchor: 'sec-7-2-criteria',
    },
    {
      kind: 'theorem',
      id: 'thm-7-2-matrix-props',
      label: '补充定理 邻接矩阵的对称性与元素取值',
      problem: '只看邻接矩阵，能不能判断有向图有没有反向弧、有没有重弧？',
      statement:
        '设 $G$ 是阶为 $n$ 的有向图，$A(G)$ 是它的邻接矩阵。\n(1) $A(G)$ 是对称矩阵 $\\iff$ $G$ 的每条弧都有反向弧（按重数一一对应）。\n(2) $A(G)$ 的元素全为 $0$ 或 $1$ $\\iff$ $G$ 不含重弧。',
      idea: '把 $A_{i,j}$ 和 $A_{j,i}$ 都念一遍：它们分别是「$v_i\\to v_j$ 的弧数」和「$v_j\\to v_i$ 的弧数」，对称就是这两个数相等，也就是反向弧按重数成对。元素取值超过 1 就是同一对有序顶点上有两条以上弧，即重弧。',
      proof: [
        {
          text: '(1)($\\Rightarrow$) 设 $A(G)$ 对称，即对任意 $i,j$ 有 $A_{i,j}=A_{j,i}$。按邻接矩阵定义，以 $v_i$ 为尾、$v_j$ 为头的弧有 $A_{i,j}$ 条，以 $v_j$ 为尾、$v_i$ 为头的弧有 $A_{j,i}$ 条，两数相等，所以这两组弧可以按重数一一配成反向弧。',
          basis: '[[def-7-2-adjmatrix|邻接矩阵定义]] + [[def-7-1-inverse|反向弧定义]]',
        },
        {
          text: '(1)($\\Leftarrow$) 设 $G$ 的每条弧都有反向弧（按重数一一对应）。那么以 $v_i$ 为尾、$v_j$ 为头的弧数恰等于以 $v_j$ 为尾、$v_i$ 为头的弧数，即 $A_{i,j}=A_{j,i}$，故 $A(G)$ 对称。',
          basis: '[[def-7-2-adjmatrix|邻接矩阵定义]]',
        },
        {
          text: '(2)($\\Rightarrow$) 若 $A(G)$ 元素全为 $0$ 或 $1$，则任一有序顶点对 $\\langle v_i,v_j\\rangle$ 上至多有一条弧，故没有重弧。',
          basis: '[[def-7-1-simple|重弧定义]]',
        },
        {
          text: '(2)($\\Leftarrow$) 若 $G$ 不含重弧，则任一有序顶点对 $\\langle v_i,v_j\\rangle$ 上至多一条弧，故 $A_{i,j}\\in\\{0,1\\}$。',
          basis: '[[def-7-1-simple|重弧定义]]',
        },
      ],
      proofSource: { tag: 'supplement' },
      necessity:
        '两条都是**充要**条件，不含「简单」「无自环」等附加假设。自环在邻接矩阵里表现为对角元 $A_{i,i}$，不影响对称性也不影响 0/1 性；例如单个自环的有向图，$A=(1)$ 既对称又全为 0/1，但它**不是**简单有向图。',
      logicalForm: '充要',
      source: { tag: 'supplement' },
    },
    {
      kind: 'heading',
      level: 3,
      text: '算法：邻接矩阵转邻接表',
      anchor: 'sec-7-2-algo',
    },
    {
      kind: 'p',
      text: '教材练习 7.3（p96）要求「扩展你已经编程实现的基于二维数组和邻接表的图的邻接矩阵表示：实现的数据结构可表示任意的有向图，并支持各种基本操作」。下面按定义给出一个最小可用的参考实现，标注为补充内容。',
      source: { tag: 'supplement', page: 96 },
    },
    {
      kind: 'algorithm',
      id: 'algo-7-2-convert',
      label: '补充算法 由邻接矩阵生成出邻点表与入邻点表',
      input: '阶为 $n$ 的有向图的邻接矩阵 $A$，以及与行、列次序一致的顶点标签 $v_1,\\dots,v_n$',
      output: '出邻点表 $out$（表 7.1 的形式）与入邻点表 $in$，两者都是每个顶点一个列表',
      preconditions: [
        '矩阵行、列次序必须与顶点标签次序一致',
        '允许自环与重弧：$A_{i,i}>0$ 时 $v_i$ 同时出现在自己的出邻点表和入邻点表里；$A_{i,j}>1$ 时重复追加',
      ],
      invariant: '处理完前 $i$ 行、前 $j$ 列时，$out[v_i]$ 恰好是以 $v_i$ 为尾、头落在已处理列中的弧的头列表；$in[v_j]$ 恰好是以 $v_j$ 为头、尾落在已处理行中的弧的尾列表。',
      pseudocode: CONVERT_PSEUDOCODE,
      correctness:
        '第 4 行的 `repeat A[i][j] 次` 保证重弧在列表中重复出现，与邻接矩阵「记弧数」的语义一致；第 5、6 行分别把弧的头追加到尾的出邻点表、把弧的尾追加到头的入邻点表，这正是 [[def-7-2-adjlist|邻接表定义]] 的「出邻点」与「入邻点」两个方向。循环结束后每条弧恰被处理一次，所以两个表都不重不漏。',
      complexity: '遍历整个矩阵是 $O(n^2)$，追加弧的次数是 $\\epsilon(G)$，总时间复杂度 $O(n^2+\\epsilon(G))=O(n^2)$。',
      storage: '邻接矩阵 $A$（$n\\times n$）；输出的两个邻接表共占 $O(n+\\epsilon(G))$ 空间。',
      python: CONVERT_PYTHON,
      lab: 'lab-7-2-matrix',
      source: { tag: 'supplement' },
    },
    {
      kind: 'lab',
      lab: {
        id: 'lab-7-2-matrix',
        kind: 'custom',
        title: '动手：改弧，看邻接矩阵怎么变',
        question:
          '图 7.1(a) 的邻接矩阵是公式 (7.3)。试着加一条弧 $\\langle v_4,v_3\\rangle$，观察 $A_{4,3}$ 从 0 变 1、$A_{3,4}$ 从 1 变 2；再删掉 $a_1$，观察矩阵变成不对称。对照 [[thm-7-2-matrix-props|补充定理]]：对称 $\\iff$ 每条弧都有反向弧。',
        graph: G71A,
        allowed: ALLOWED_DIRECTED,
        params: { component: 'graph-basics', view: 'matrix' },
        source: { tag: 'original' },
      },
    },
    {
      kind: 'example',
      id: 'ex-7-2-main',
      label: '例 把图 7.1(a) 的三种表示对在一起读',
      text: '同一张图 7.1(a)（4 阶、7 条弧）有三种表示。**邻接矩阵**（公式 (7.3)）第 1 行是 $(0,1,0,1)$，行和 2 就是 $d^+(v_1)=2$；第 1 列是 $(0,1,0,0)$，列和 1 就是 $d^-(v_1)=1$。**关联矩阵**（公式 (7.5)）第 1 行是 $(1,-1,0,0,1,0,0)$：$a_1,a_5$ 是 $v_1$ 的出弧记 $+1$，$a_2$ 是入弧记 $-1$，绝对值之和 $1+1+1=3=d(v_1)$；带符号之和是 $1-1+1=1=d^+(v_1)-d^-(v_1)=2-1$。第 1 列是 $(1,-1,0,0)^\\top$，绝对值之和恰为 2（尾一个、头一个）。**邻接表**（表 7.1）第 1 行是 $v_2,v_4$，正是 $v_1$ 的两个出邻点。三种表示互相校验：邻接矩阵全元素之和 $=7$、关联矩阵正元素之和 $=7$、邻接表各行长度之和 $=2+2+2+1=7$，都等于弧数 $\\epsilon(G)=7$。',
      source: { tag: 'textbook', page: 95 },
      graph: G71A,
    },
    {
      kind: 'heading',
      level: 3,
      text: '本节自测',
      anchor: 'sec-7-2-ex',
    },
    {
      kind: 'exercise',
      exercise: {
        id: 'ex-7-2-a',
        kind: 'understand',
        level: 1,
        multi: true,
        prompt: '关于有向图的三种表示，下列说法哪些正确？（多选）',
        options: [
          {
            text: '邻接矩阵 $A(G)$ 的第 $i$ 行元素之和等于 $v_i$ 的入度',
            correct: false,
            explain:
              '不正确。**行和是出度、列和是入度**（公式 (7.4)）：$\\sum_j A_{i,j}=d^+(v_i)$，$\\sum_j A_{j,i}=d^-(v_i)$。',
          },
          {
            text: '关联矩阵 $M(G)$ 的每一列元素绝对值之和都等于 2',
            correct: true,
            explain: '正确。每条弧恰有一个尾（$+1$）和一个头（$-1$），所以每列绝对值之和恒为 2（公式 (7.6) 右式）；自环记 2，绝对值仍是 2。',
          },
          {
            text: '无向图的邻接矩阵一定对称，有向图的邻接矩阵不一定对称',
            correct: true,
            explain:
              '正确。有向图里 $A_{i,j}$ 与 $A_{j,i}$ 分别记两个方向的弧数，只有每条弧都有反向弧时才相等（[[thm-7-2-matrix-props|补充定理]] (1)）。',
          },
          {
            text: '有向图的邻接表默认存储每个顶点的所有出邻点',
            correct: true,
            explain: '正确。教材 p95 明确说内层列表存 $v_i$ 的所有出邻点；需要入邻点时要显式扩展成两个内层列表。',
          },
        ],
        hints: [
          '公式 (7.4)：行和 = 出度，列和 = 入度。',
          '公式 (7.6)：行绝对值和 = 度，列绝对值和 = 2。',
          '邻接表默认只存出邻点。',
        ],
        solution:
          '正确的是第 2、3、4 条。第 1 条把行和与列和搞反了：行和是出度、列和是入度。关联矩阵每列恰含一个 $+1$ 和一个 $-1$（自环为 $2$），绝对值之和恒为 2；有向图邻接矩阵只有当每条弧都有反向弧时才对称；邻接表默认存出邻点。',
        source: { tag: 'original' },
      },
    },
    {
      kind: 'exercise',
      exercise: {
        id: 'ex-7-2-b',
        kind: 'derive',
        level: 2,
        prompt:
          '图 7.1(a) 的关联矩阵是公式 (7.5)。它的**第 2 行**（对应 $v_2$）共 7 个元素，这 7 个元素（带符号）的和是多少？请输入一个整数。',
        graph: G71A,
        validator: 'number',
        validatorParams: { expect: -1 },
        hints: [
          '先按定义写出第 2 行：$a_1$ 的头是 $v_2$ 记 $-1$；$a_2,a_3$ 的尾是 $v_2$ 记 $+1$；$a_4,a_6$ 的头是 $v_2$ 记 $-1$；$a_5,a_7$ 与 $v_2$ 不关联记 0。',
          '关联矩阵某行的带符号和等于 $d^+(v_i)-d^-(v_i)$，因为出弧记 $+1$、入弧记 $-1$。',
          '$d^+(v_2)=2$，$d^-(v_2)=3$。',
        ],
        solution:
          '第 2 行是 $(-1,\\ 1,\\ 1,\\ -1,\\ 0,\\ -1,\\ 0)$，和为 $-1+1+1-1+0-1+0=-1$。用度数核对：出弧记 $+1$ 共 2 条（$a_2,a_3$），入弧记 $-1$ 共 3 条（$a_1,a_4,a_6$），所以带符号和 $=d^+(v_2)-d^-(v_2)=2-3=-1$。注意**绝对值**之和才是 $d(v_2)=5$（公式 (7.6) 左式）。',
        source: { tag: 'original' },
      },
    },
    {
      kind: 'exercise',
      exercise: {
        id: 'ex-7-2-c',
        kind: 'transfer',
        level: 2,
        prompt:
          '下面这张原创有向图的邻接矩阵为 $$A=\\begin{pmatrix}0&1&1&1\\\\1&0&0&0\\\\0&1&0&1\\\\0&0&1&0\\end{pmatrix}$$（行、列均按 $v_1,v_2,v_3,v_4$）。它的**入度序列**是什么？',
        graph: G_EX72C,
        options: [
          {
            text: '$2,2,2,1$',
            correct: true,
            explain:
              '正确。列和依次为 $v_1:1$、$v_2:2$、$v_3:2$、$v_4:2$，排成非增序列是 $2,2,2,1$。',
          },
          {
            text: '$3,2,1,1$',
            correct: false,
            explain:
              '不正确。$3,2,1,1$ 是**出度序列**（行和：$v_1:3$、$v_2:1$、$v_3:2$、$v_4:1$）。入度要按**列**求和。',
          },
          {
            text: '$1,2,2,2$',
            correct: false,
            explain: '不正确。$1,2,2,2$ 是入度按顶点次序 $v_1\\dots v_4$ 的排列，入度序列必须写成**非增**序列 $2,2,2,1$。',
          },
          {
            text: '$3,3,2,1$',
            correct: false,
            explain: '不正确。矩阵里没有入度为 3 的顶点：四列之和分别是 1、2、2、2。',
          },
        ],
        hints: [
          '入度 = 邻接矩阵的**列**和（公式 (7.4)）。',
          '入度序列要排成**非增**序列。',
          '别把出度序列（行和）当成入度序列。',
        ],
        solution:
          '按列求和：第 1 列 $(0,1,0,0)$ 之和 1；第 2 列 $(1,0,1,0)$ 之和 2；第 3 列 $(1,0,0,1)$ 之和 2；第 4 列 $(1,0,1,0)$ 之和 2。排成非增序列得入度序列 $2,2,2,1$。对照：出度按行求和是 $3,1,2,1$，出度序列 $3,2,1,1$。两个序列之和都是 7，与 [[thm-7-1|定理 7.1]] 一致（弧数 $\\epsilon(G)=7$）。',
        source: { tag: 'original' },
      },
    },
    {
      kind: 'heading',
      level: 3,
      text: '复习卡',
      anchor: 'sec-7-2-cards',
    },
    {
      kind: 'cards',
      cards: [
        {
          id: 'card-7-2-1',
          front: '有向图邻接矩阵的行和、列和分别是哪个度？全矩阵元素和呢？',
          back: '公式 (7.4)：$\\sum_{j}A_{j,i}=d^-(v_i)$（**列和 = 入度**），$\\sum_{j}A_{i,j}=d^+(v_i)$（**行和 = 出度**）。全矩阵元素之和 $= \\sum_v d^+(v)=\\epsilon(G)$。',
          oneLine: '行出、列入；全矩阵求和就是弧数。',
          tags: ['邻接矩阵', '入度', '出度'],
        },
        {
          id: 'card-7-2-2',
          front: '有向图关联矩阵里 $+1$、$-1$、$0$、$2$ 各代表什么？',
          back: '$M_{i,j}=+1$：$a_j$ 是 $v_i$ 的出弧（$v_i$ 是尾）；$M_{i,j}=-1$：$a_j$ 是 $v_i$ 的入弧（$v_i$ 是头）；$M_{i,j}=0$：不关联；$M_{i,j}=2$：$a_j$ 是 $v_i$ 上的自环。',
          oneLine: '尾 $+1$、头 $-1$、不关联 $0$、自环 $2$。',
          tags: ['关联矩阵', '自环'],
        },
        {
          id: 'card-7-2-3',
          front: '公式 (7.6) 的两个和式各等于什么？',
          back: '$\\sum_{j=1}^{m}|M_{i,j}|=d(v_i)$（第 $i$ 行绝对值和 = $v_i$ 的度）；$\\sum_{j}|M_{j,i}|=2$（每一列绝对值和恒为 2）。原书右式上限印为 $n$，按定义应为 $m$。',
          oneLine: '行绝对值和是度，列绝对值和恒为 2。',
          tags: ['关联矩阵', '公式 7.6'],
        },
      ],
    },
  ],
  labs: ['lab-7-2-matrix'],
  exercises: ['ex-7-2-a', 'ex-7-2-b', 'ex-7-2-c'],
  cards: ['card-7-2-1', 'card-7-2-2', 'card-7-2-3'],
  requires: ['sec-7-1', 'sec-1-2'],
  usedBy: ['sec-7-3'],
  terms: [
    { zh: '邻接矩阵', en: 'adjacency matrix' },
    { zh: '关联矩阵', en: 'incidence matrix' },
    { zh: '邻接表', en: 'adjacency list' },
    { zh: '出邻点列表', en: 'out-neighbor list' },
    { zh: '入邻点列表', en: 'in-neighbor list' },
  ],
};

// ================================================================ 7.3 有向图的连通

const sec73: Section = {
  id: 'sec-7-3',
  chapter: 7,
  number: '7.3',
  title: '有向图的连通',
  page: 96,
  subsections: [
    { number: '7.3.1', title: '理论', page: 96 },
    { number: '7.3.2', title: '算法', page: 98 },
  ],
  blocks: [
    {
      kind: 'callout',
      tone: 'tip',
      title: '考点速览',
      items: [
        '有向路线 = 顶点、弧交替且弧的方向与走向一致的序列；**有向迹**要求弧不重复，**有向路**要求顶点不重复。简单有向图里弧可省略，只写顶点序列。',
        '**弱连通** = 底图连通（不看方向）；**强连通** = 每对顶点互相可达。强连通 $\\Rightarrow$ 弱连通，反之不成立（图 7.3(a) 弱连通但不强连通）。',
        '[[thm-7-2|定理 7.2]]：$G$ 强连通 $\\iff$ $G$ 含一条经过 $V$ 中所有顶点的**有向闭路线**。另一判据（思考题 7.10）：$G$ 强连通 $\\iff$ $G$ 弱连通且每条弧都在某个有向圈中。',
        '[[thm-7-3|定理 7.3 罗宾斯定理]]：连通图 $G$ 有强连通定向 $\\iff$ $G$ 没有割边。算法 7.1：DFS 树边取「父→子」、后向边取「后代→祖先」。',
        '强连通分支由「互相可达」关系划分顶点集得到，是 $V$ 的一个**划分**；**浓缩**把每个分支缩成一个顶点，浓缩**不含（有向）圈**（思考题 7.15）。',
        '算法 7.2/7.3（塔尔真）：$u$ 是所在分支里第一个被访问的顶点；$low[u]=d[u]$ 时从栈顶出栈到 $u$ 恰好输出一个强连通分支。总时间 $O(n+m)$。',
        '易错：定理 7.2 的结论只能说「有向**闭路线**」，不能加强成「有向圈」——强连通图不一定有经过所有顶点的有向圈（见本节反例图）。',
        '易错：浓缩的顶点是**分支** $c_i$，不是原图顶点；浓缩里的弧是「跨分支的弧」，同分支内部的弧在浓缩里**不出现**。',
        '易错：定理 7.3 的前提是「**连通**且无割边」；不连通的图即使没有割边也没有强连通定向。判「无割边」等价于判「每条边都在某个圈中」（[[thm-3-1|定理 3.1]]）。',
      ],
    },
    {
      kind: 'p',
      text: '在有向图中，随着方向的引入，路线等术语的定义随之变化，可以扩展第 2 章和第 3 章中的定义。连通也随之分为「弱连通」和「强连通」，可以通过扩展 2.1.2 节介绍的 DFS 算法将图转化为强连通的有向图，可以通过扩展 DFS 算法找出有向图的所有强连通分支。现在，首先给出有向图中路线的数学定义。',
      source: { tag: 'textbook', page: 96 },
    },
    {
      kind: 'errata',
      items: [
        {
          page: 96,
          location: '「7.3.1 理论」小节标题上方',
          applicable: true,
          printed: '扫描件在「7.3.1 理论」标题上方直接接 7.3 节导言段，缺少应有的一段',
          corrected: '应增加一段：「若无特殊说明，则本节讨论的有向图都是简单有向图。」',
          affects: ['def-7-3-walk', 'def-7-3-closed'],
          status: 'verified',
        },
        {
          page: 98,
          location: '思考题 7.15',
          applicable: true,
          printed: '浓缩含「圈」吗？',
          corrected: '应改为「浓缩含**有向圈**吗？」',
          affects: ['def-7-3-condensation', 'ex-7-3-a'],
          status: 'verified',
        },
      ],
    },
    {
      kind: 'heading',
      level: 3,
      text: '7.3.1　理论',
      anchor: 'sec-7-3-1',
    },
    {
      kind: 'definition',
      id: 'def-7-3-walk',
      label: '定义 有向路线 / 有向迹 / 有向路',
      text: '在有向图中，一条**有向路线**（directed walk）是一个以顶点开始、顶点和弧交替出现、以顶点结束的序列 $v_0,a_1,v_1,\\cdots,a_l,v_l$，其中每条弧 $a_i$ 的尾和头分别为顶点 $v_{i-1}$ 和 $v_i$。顶点 $v_0$ 和 $v_l$ 分别称作这条有向路线的**起点**和**终点**，这条有向路线称作一条 $v_0$-$v_l$ 有向路线，非负整数 $l$ 称作这条有向路线的**长度**。基于这个扩展后的有向路线的定义，可以将 2.1.1 节定义的踪迹或迹、路径或路分别扩展为**有向踪迹**或**有向迹**（directed trail）、**有向路径**或**有向路**（directed path）。在不含重弧的简单有向图中，以特定顶点为尾和头的弧是唯一的，因此，有向路线的序列表示可以省略弧。',
      counterexample:
        '图 7.1(a) 里三个例子要分清：$v_1,v_2,v_3,v_2,v_3$ 用到弧 $a_1,a_3,a_4,a_3$，$a_3$ 重复 $\\Rightarrow$ 只是有向路线；$v_1,v_2,v_3,v_2$ 用到弧 $a_1,a_3,a_4$ 弧不重复，但顶点 $v_2$ 重复 $\\Rightarrow$ 是有向迹不是有向路；$v_1,v_2,v_3$ 用到弧 $a_1,a_3$ $\\Rightarrow$ 是有向路。',
      requires: ['def-walk'],
      source: { tag: 'textbook', page: 96 },
    },
    {
      kind: 'p',
      text: '**思考题 7.6 的答案**：两个「一定存在」都成立。若存在 $u$-$v$ 有向路线，把重复出现的弧删掉（删掉一段「$x,a,\\cdots,a,x$」形式的子段），就得到弧不重复的 $u$-$v$ 有向迹；若存在 $u$-$v$ 有向迹，把其中顶点重复的闭子段删掉（$x,a_1,\\cdots,a_k,x$ 换成 $x$），就得到顶点不重复的 $u$-$v$ 有向路。所以有向路线 $\\Rightarrow$ 有向迹 $\\Rightarrow$ 有向路，反向都不成立（$v_1,v_2,v_3,v_2,v_3$ 是路线不是迹，$v_1,v_2,v_3,v_2$ 是迹不是路）。',
      source: { tag: 'supplement' },
    },
    {
      kind: 'p',
      text: '**思考题 7.7 的答案**：$A^k$ 的第 $i$ 行第 $j$ 列元素等于长度为 $k$ 的 $v_i$-$v_j$ 有向路线的条数（$k\\ge 1$）。理由是矩阵乘法的展开式 $\\left(A^k\\right)_{i,j}=\\sum_{s_1,\\dots,s_{k-1}}A_{i,s_1}A_{s_1,s_2}\\cdots A_{s_{k-1},j}$，每一项恰好对应一条经过中间顶点 $v_{s_1},\\dots,v_{s_{k-1}}$ 的长度 $k$ 的有向路线。在图 7.1(a) 上验算：$A^2=\\begin{pmatrix}1&1&1&0\\\\0&2&0&2\\\\1&1&1&0\\\\1&0&1&0\\end{pmatrix}$，$A^3=\\begin{pmatrix}1&2&1&2\\\\2&2&2&0\\\\1&2&1&2\\\\0&2&0&2\\end{pmatrix}$，与逐条枚举有向路线的结果完全一致。',
      source: { tag: 'supplement' },
    },
    {
      kind: 'definition',
      id: 'def-7-3-closed',
      label: '定义 有向闭路线 / 有向闭迹（有向回路）/ 有向圈',
      text: '类似地，可以将 3.1.1 节定义的闭路线、闭迹或回路、圈分别扩展为**有向闭路线**（directed closed walk）、**有向闭迹**（directed closed trail）或**有向回路**（directed circuit、directed tour）、**有向圈**（directed cycle）。',
      counterexample:
        '图 7.1(a) 里三个例子：$v_1,v_4,v_2,v_3,v_4,v_2,v_1$ 用到弧 $a_5,a_6,a_3,a_7,a_6,a_2$，$a_6$ 重复 $\\Rightarrow$ 长度为 6 的有向闭路线；$v_1,v_4,v_2,v_3,v_2,v_1$ 用到弧 $a_5,a_6,a_3,a_4,a_2$ 弧不重复但 $v_2$ 重复 $\\Rightarrow$ 长度为 5 的有向闭迹；$v_1,v_4,v_2,v_1$ 用到弧 $a_5,a_6,a_2$ $\\Rightarrow$ 长度为 3 的有向圈。',
      requires: ['def-7-3-walk'],
      source: { tag: 'textbook', page: 96 },
    },
    {
      kind: 'p',
      text: '**思考题 7.8 的答案**：两个「一定存在」都成立。有向闭路线删掉重复弧得到有向闭迹；有向闭迹若顶点重复，就删掉中间的闭子段，反复下去得到顶点不重复的**有向圈**。所以有向闭路线 $\\Rightarrow$ 有向闭迹 $\\Rightarrow$ 有向圈。',
      source: { tag: 'supplement' },
    },
    {
      kind: 'definition',
      id: 'def-7-3-weak',
      label: '定义 弱连通 / 弱连通图',
      text: '对于有向图 $G=\\langle V,A\\rangle$，若 $G$ 的底图连通，则称 $G$ **弱连通**（weakly connected），是**弱连通图**（weakly connected graph）。',
      counterexample:
        '弱连通**完全不看方向**：只要把弧的方向擦掉之后连通就算。所以「弱连通」不是「有向意义上的连通」，它与 [[def-connected|无向图的连通]] 是同一件事，只是对象换成了底图。',
      requires: ['def-7-1-underlying', 'def-connected'],
      source: { tag: 'textbook', page: 97 },
    },
    {
      kind: 'definition',
      id: 'def-7-3-strong',
      label: '定义 可达 / 强连通 / 强连通图',
      text: '若有向图中存在 $u$-$v$ 有向路，则称顶点 $v$ 从 $u$ **可达**（reachable）。对于有向图 $G=\\langle V,A\\rangle$，若顶点集 $V$ 中每对顶点都互相可达，则称 $G$ **强连通**（strongly connected），是**强连通图**（strongly connected graph）。例如，图 7.1(a) 所示的有向图是弱连通图，也是强连通图；图 7.3(a) 所示的有向图是弱连通图，它不是强连通图。',
      counterexample:
        '「每对顶点都互相可达」是**双向**要求：只有 $u\\to v$ 而没有 $v\\to u$ 就不算。图 7.3(a) 里 $v_3$ 能到 $v_2$、但 $v_2$ 到不了 $v_3$（$v_2$ 只有一条出弧 $a_2=\\langle v_2,v_1\\rangle$），所以图 7.3(a) 不是强连通图。',
      requires: ['def-7-3-walk', 'def-7-3-weak'],
      source: { tag: 'textbook', page: 97 },
    },
    {
      kind: 'theorem',
      id: 'thm-7-2',
      label: '定理 7.2',
      problem: '不用「每对顶点互相可达」这种两两判据，能不能给强连通一个只需要看一条闭序列的判据？',
      statement:
        '对于有向图 $G=\\langle V,A\\rangle$，$G$ 强连通当且仅当 $G$ 含一条有向闭路线经过顶点集 $V$ 中所有顶点。',
      idea: '($\\Leftarrow$) 闭路线绕一圈，任何两个顶点都能沿它正着、反着走到，所以互相可达。($\\Rightarrow$) 强连通时把顶点排成一串，相邻两个之间各取一条有向路，首尾相接拼成一条经过所有顶点的闭路线——注意拼接出来的弧可能重复，所以只能得到**闭路线**。',
      proof: [
        {
          text: '($\\Leftarrow$) 设 $G$ 含一条经过 $V$ 中所有顶点的有向闭路线 $W$。任取 $u,v\\in V$，$W$ 上从 $u$ 走到 $v$ 的那一段是一条 $u$-$v$ 有向路线；由思考题 7.6 的结论删去重复弧即得 $u$-$v$ 有向路，故 $v$ 从 $u$ 可达。同理 $W$ 上从 $v$ 走到 $u$ 的那一段给出 $u$ 从 $v$ 可达。所以每对顶点互相可达，$G$ 强连通。',
          basis: '[[def-7-3-walk|有向路线 / 有向路定义]] + [[def-7-3-strong|强连通定义]]',
        },
        {
          text: '($\\Rightarrow$) 设 $G$ 强连通。把 $V$ 中顶点排成 $v_1,v_2,\\dots,v_n$。由强连通，$v_2$ 从 $v_1$ 可达，取一条 $v_1$-$v_2$ 有向路 $P_1$；$v_3$ 从 $v_2$ 可达，取一条 $v_2$-$v_3$ 有向路 $P_2$；依此类推取到 $P_{n-1}$；最后由 $v_1$ 从 $v_n$ 可达，取一条 $v_n$-$v_1$ 有向路 $P_n$。',
          basis: '[[def-7-3-strong|强连通定义]]（每对顶点互相可达）',
        },
        {
          text: '把这 $n$ 条有向路首尾相接（$P_1$ 的终点是 $P_2$ 的起点……$P_n$ 的终点回到 $v_1$），得到一条从 $v_1$ 出发回到 $v_1$ 的有向闭路线，它依次经过 $v_1,v_2,\\dots,v_n$，即 $V$ 中所有顶点。',
          basis: '有向路拼接后弧的方向仍然首尾相接',
        },
        {
          text: '注意拼接时不同有向路可能共用同一条弧，所以结论只能说到「有向**闭路线**」，不能升级为有向闭迹或有向圈。',
          basis: '[[def-7-3-closed|有向闭路线 / 有向圈定义]]',
        },
      ],
      proofSource: { tag: 'supplement' },
      necessity:
        '结论里的「有向闭路线」**不能**加强成「有向圈」：下面的反例图由两个有向三角形共用顶点 $v$ 组成（$a\\to b\\to v\\to a$ 与 $c\\to d\\to v\\to c$）。它强连通（任一顶点都能到 $v$、再从 $v$ 到任一顶点），但任何有向圈都必须经过 $v$ 且只能经过 $v$ 一次，所以最多只能覆盖 $v$ 那一侧的 3 个顶点，没有经过全部 5 个顶点的有向圈。',
      logicalForm: '充要',
      figure: {
        graph: G73_COUNTER,
        marks: { vertices: { v: ['highlight'] } },
        caption:
          '反例：强连通但没有经过所有顶点的有向圈。任何有向圈经过公共顶点 $v$ 后只能走一侧的三角形。',
      },
      source: { tag: 'textbook', page: 97, bookRef: '定理 7.2' },
    },
    {
      kind: 'p',
      text: '**思考题 7.10 的答案**：是。强连通图里任取弧 $a=\\langle u,v\\rangle$，$u$ 从 $v$ 可达，取一条 $v$-$u$ 有向路 $P$；$P$ 接上 $a$ 就构成一条含 $a$ 的有向圈（若 $P$ 上重复了 $u$ 或 $v$，删掉相应的闭子段即可）。由此得到强连通的另一个充要条件：$G$ 强连通 $\\iff$ $G$ 弱连通且每条弧都在某个有向圈中。（$\\Leftarrow$ 的说明：弱连通保证底图连通，任取 $u\\neq v$ 取底图上的一条 $u$-$v$ 路径，路径上每条边对应的弧都在某个有向圈中，沿圈绕行总能从 $u$ 走到 $v$。）',
      source: { tag: 'supplement' },
    },
    {
      kind: 'theorem',
      id: 'thm-7-3',
      label: '定理 7.3（罗宾斯定理）',
      problem: '给一个无向图定向，能不能让定向后的有向图强连通？什么时候一定做得到？',
      statement: '连通图 $G$ 有强连通定向当且仅当 $G$ 没有割边。',
      idea: '($\\Rightarrow$) 割边是连通性的唯一通道，定向成任何方向都会让一侧到不了另一侧。($\\Leftarrow$) 用 [[algo-7-1|算法 7.1]]：树边取「父→子」保证从根能下去，后向边取「后代→祖先」保证每个点都能回到根；没有割边保证每棵子树都有后向边连回祖先。',
      proof: [
        {
          text: '($\\Rightarrow$) 设 $G$ 有强连通定向 $D$。反设 $e=\\{u,v\\}$ 是 $G$ 的割边，则 $G-e$ 不连通，$u$ 与 $v$ 分属两个连通分支。$D$ 把 $e$ 定向成 $\\langle u,v\\rangle$ 或 $\\langle v,u\\rangle$，无论哪种，$D$ 中 $u$ 与 $v$ 之间的任何有向路都必须用到这条弧；删掉它之后 $u$、$v$ 之间不再有路，所以 $u$、$v$ 不能互相可达，与 $D$ 强连通矛盾。故 $G$ 没有割边。',
          basis: '[[def-bridge|割边定义]] + [[def-7-3-strong|强连通定义]]',
        },
        {
          text: '($\\Leftarrow$) 设连通图 $G$ 没有割边。运行 [[algo-7-1|算法 7.1]]，得到定向 $D$：每条树边取「父顶点→子顶点」，每条后向边取「后代顶点→祖先顶点」。',
          basis: '[[algo-7-1|算法 7.1]]',
        },
        {
          text: '由 [[lemma-7-1|引理 7.1]]，$D$ 中从 DFS 根 $s$ 可达其他每个顶点；由 [[lemma-7-2|引理 7.2]]，$s$ 从其他每个顶点都可达。',
          basis: '[[lemma-7-1|引理 7.1]] + [[lemma-7-2|引理 7.2]]',
        },
        {
          text: '于是任取 $u,v\\in V$，$u\\to s\\to v$ 是一条 $u$-$v$ 有向路线，由思考题 7.6 可删去重复弧得到 $u$-$v$ 有向路，故 $v$ 从 $u$ 可达；同理 $u$ 从 $v$ 可达。所以 $D$ 强连通，即 $G$ 有强连通定向。',
          basis: '[[def-7-3-strong|强连通定义]] + 思考题 7.6',
        },
        {
          text: '引理 7.2 的要点（思考题 7.16）：反设某个后代顶点 $w$ 无法通过「若干树边 + 一条后向边」回到其祖先，则 $w$ 及其后代关联的所有后向边的另一个端点都落在 $w$ 或其后代中，于是 $w$ 及其后代与 $w$ 的祖先之间的每条路都必须经过边 $(w,\\text{父}(w))$，这条边就是割边，与 $G$ 无割边矛盾。',
          basis: '[[def-bridge|割边定义]]',
        },
      ],
      proofSource: { tag: 'supplement' },
      necessity:
        '两个前提缺一不可。**连通**不能丢：不连通的图（如两个不相交的三角形）没有割边，但强连通图必然弱连通，所以不可能有强连通定向。**无割边**也不能丢：只要有一条割边，定向后就有一条弧成了单向的独木桥。判「无割边」可以用 [[thm-3-1|定理 3.1]]：$e$ 是割边 $\\iff$ $e$ 不在任何圈中。',
      logicalForm: '充要',
      figure: {
        graph: G74A,
        marks: {
          edges: { '1-2': ['tree'], '2-3': ['tree'], '3-4': ['tree'], '1-4': ['back'], '2-4': ['back'] },
        },
        caption:
          '图 7.4(a)：4 圈 $v_1$–$v_2$–$v_3$–$v_4$–$v_1$ 加弦 $e_4=\\{v_2,v_4\\}$，没有割边，故有强连通定向。',
      },
      source: { tag: 'textbook', page: 97, bookRef: '定理 7.3（罗宾斯定理）' },
    },
    {
      kind: 'p',
      text: '**思考题 7.11 的答案**：有。彼得森图（图 1.6(a)）是连通图，且每条边都在某个圈中（它是 3-边连通的），所以没有割边；由 [[thm-7-3|定理 7.3]] 它有强连通定向。**思考题 7.13 的答案**：弱连通图恰有 1 个弱连通分支；强连通图恰有 1 个强连通分支。**思考题 7.14 的答案**：都不能。强连通分支是顶点集的一个划分，一个顶点只属于一个分支；一条弧若同时属于两个分支，它的两个端点就同时属于这两个分支，与划分矛盾（跨分支的弧则不属于任何强连通分支）。',
      source: { tag: 'supplement' },
    },
    {
      kind: 'definition',
      id: 'def-7-3-component',
      label: '定义 弱连通分支 / 强连通分支',
      text: '有向图 $G$ 的极大弱连通子图称作 $G$ 的**弱连通分支**（weakly connected component）；$G$ 的极大强连通子图称作 $G$ 的**强连通分支**（strongly connected component）。例如，图 7.3(a) 所示的有向图有 1 个弱连通分支和 3 个强连通分支。事实上，顶点集 $V$ 上的互相可达关系将 $V$ 划分为若干子集，每个子集 $V_i\\subseteq V$ 的点导出子图 $G[V_i]$ 形成一个强连通分支。',
      counterexample:
        '「极大」是关键词：单个顶点总是强连通的（长度为 0 的有向路），所以强连通分支不是「含圈的子图」而是「**极大**强连通子图」。图 7.3(a) 里 $v_3$ 自己就是一个强连通分支（它没有入弧），$v_5$ 自己也是。',
      requires: ['def-component', 'def-7-3-weak', 'def-7-3-strong'],
      source: { tag: 'textbook', page: 97 },
    },
    {
      kind: 'definition',
      id: 'def-7-3-condensation',
      label: '定义 浓缩',
      text: '将有向图 $G$ 的所有强连通分支的集合记作 $C$，构造有向图 $H=\\langle C,A\'\\rangle$，每个顶点 $c_i\\in C$ 表示 $G$ 的一个强连通分支，弧 $\\langle c_i,c_j\\rangle\\in A\'$ 当且仅当 $G$ 含一条弧，其尾在顶点 $c_i\\in C$ 表示的强连通分支中、头在顶点 $c_j\\in C$ 表示的强连通分支中，$H$ 称作 $G$ 的**浓缩**（condensation）。例如，图 7.3(a) 所示的有向图的浓缩如图 7.3(b) 所示。',
      counterexample:
        '浓缩只保留**跨分支**的弧：同一分支内部的弧在浓缩里不出现。分支内部的反向弧对（如 $a_1,a_2$）在浓缩里也不产生自环。',
      requires: ['def-7-3-component'],
      source: { tag: 'textbook', page: 98 },
    },
    {
      kind: 'figure',
      id: 'fig-7-3a',
      caption: '图 7.3(a)　含 3 个强连通分支的弱连通图 $G$（虚线围成的区域在原书里标出各分支）',
      source: { tag: 'textbook', page: 98 },
      graph: G73A,
      marks: {
        vertices: { v1: ['highlight'], v2: ['highlight'], v4: ['highlight'], v3: ['visited'], v5: ['visited'] },
      },
      note: '原书用虚线圈标出 3 个强连通分支：$c_1=\\{v_1,v_2,v_4\\}$、$c_2=\\{v_3\\}$、$c_3=\\{v_5\\}$；这里用高亮色标 $c_1$、普通色标 $c_2$ 与 $c_3$。8 条弧按 GraphSpec 书写顺序对应原书 $a_1\\dots a_8$。',
    },
    {
      kind: 'figure',
      id: 'fig-7-3b',
      caption: '图 7.3(b)　$G$ 的浓缩 $H=\\langle C,A\'\\rangle$：$c_2\\to c_1$、$c_1\\to c_3$',
      source: { tag: 'textbook', page: 98 },
      graph: G73B,
      note: '$c_1$ 表示 $\\{v_1,v_2,v_4\\}$（弧 $a_1,a_2,a_5,a_6$ 在分支内部，不进浓缩），$c_2$ 表示 $\\{v_3\\}$，$c_3$ 表示 $\\{v_5\\}$。$a_3,a_4$ 的尾在 $c_2$、头在 $c_1$，给出 $c_2\\to c_1$；$a_7,a_8$ 的尾在 $c_1$、头在 $c_3$，给出 $c_1\\to c_3$。浓缩共 2 条弧。',
    },
    {
      kind: 'p',
      text: '**思考题 7.15 的答案**（按勘误后的问法）：浓缩**不含（有向）圈**。反设浓缩含（有向）圈 $c_1\\to c_2\\to\\cdots\\to c_k\\to c_1$。沿这个圈走，$c_i$ 中任一顶点都能到达 $c_j$ 中任一顶点、反之亦然，于是 $c_1,\\dots,c_k$ 对应的顶点集之并是一个强连通子图，严格大于其中任何一个分支，与「极大强连通子图」矛盾。所以浓缩是有向无圈图。',
      source: { tag: 'supplement' },
    },
    {
      kind: 'heading',
      level: 3,
      text: '7.3.2　算法',
      anchor: 'sec-7-3-2',
    },
    {
      kind: 'p',
      text: '如何找出一个图的强连通定向？如何找出一个有向图的所有强连通分支？这些问题可以通过扩展 DFS 算法解决。',
      source: { tag: 'textbook', page: 98 },
    },
    {
      kind: 'heading',
      level: 3,
      text: '1. 计算强连通定向的算法',
      anchor: 'sec-7-3-orient',
    },
    {
      kind: 'p',
      text: '计算强连通定向的算法伪代码如算法 7.1 所示，该算法基于 DFS 树。具体而言，对于无割边的连通图 $G=\\langle V,E\\rangle$，该算法首先从顶点集 $V$ 中任意一个顶点 $s$ 出发运行 2.1.2 节介绍的 DFS 算法（第 1~2 行），得到一棵 DFS 树。接下来，对于每条树边 $e$，以 $e$ 关联的父顶点为尾、子顶点为头形成一条弧（第 3~4 行）；对于每条后向边 $e$，以 $e$ 关联的后代顶点为尾、祖先顶点为头形成一条弧（第 5~6 行）。算法运行结束时，输出该定向（第 7 行）。',
      source: { tag: 'textbook', page: 98 },
    },
    {
      kind: 'algorithm',
      id: 'algo-7-1',
      label: '算法 7.1　计算强连通定向',
      input: '无割边的连通图 $G=\\langle V,E\\rangle$',
      output: '有向图 $\\langle V,A\\rangle$（$G$ 的一个强连通定向）',
      preconditions: [
        '$G$ 连通（否则 DFS 只能覆盖 $s$ 所在的连通分支）',
        '$G$ 没有割边（这是 [[thm-7-3|定理 7.3]] 的前提，缺了它输出就不是强连通的）',
        '图是无向图；DFS 的树边 / 后向边分类按 2.1.2 节的定义',
      ],
      invariant:
        '第 2 行结束时 DFS 树已建成，$E$ 中每条边恰被归为树边或后向边之一；第 3~6 行每处理一条边，就把它唯一地替换成 $A$ 中的一条弧，因此 $|A|=|E|$ 且 $A$ 恰是 $E$ 的一个定向。',
      pseudocode: ORIENT_PSEUDOCODE,
      correctness:
        '[[lemma-7-1|引理 7.1]]：树边取「父→子」，从根 $s$ 沿 DFS 树的树边可以走到任何后代，所以 $s$ 可达其他每个顶点。[[lemma-7-2|引理 7.2]]：$G$ 无割边保证 $s$ 的每棵非根子树都至少有一条后向边连回它的某个祖先（否则连接该子树与其余部分的唯一边就是割边），后向边取「后代→祖先」，于是每个顶点都能沿「若干树边 + 一条后向边」爬回 $s$。两者合起来，任取 $u,v$ 都有 $u\\to s\\to v$，故定向强连通。',
      complexity:
        '对于阶为 $n$、边数为 $m$ 的图，该算法的时间复杂度为 $O(n+m)$，和 DFS 算法相同（第 3~6 行只是把每条边扫描一遍）。',
      storage: '邻接表 $O(n+m)$；另需 DFS 需要的 $visited$ 数组 $O(n)$ 与递归栈 $O(n)$，以及与边一一对应的弧集 $O(m)$。',
      python: ORIENT_PYTHON,
      source: { tag: 'textbook', page: 99, bookRef: '算法 7.1' },
    },
    {
      kind: 'theorem',
      id: 'lemma-7-1',
      label: '引理 7.1',
      problem: '算法 7.1 的输出里，从 DFS 根出发能不能走到每一个顶点？',
      statement: '算法输出的定向中，从顶点 $s$ 可达其他每个顶点。',
      idea: 'DFS 树里每个顶点都是根的后代；树边被定向成「父→子」，所以沿树边一路向下就能从 $s$ 走到任何顶点。',
      proof: [
        {
          text: '第 2 行 DFS 从 $s$ 出发，连通图上每个顶点都被访问，且每个非根顶点都有一个父顶点，父顶点到它的边是树边。',
          basis: 'DFS 树的结构（2.1.2 节）',
        },
        {
          text: '第 3~4 行把每条树边定向成「父顶点→子顶点」。于是从 $s$ 沿树边逐层向下，就能到达 $s$ 的任意后代。',
          basis: '[[algo-7-1|算法 7.1]] 第 3~4 行',
        },
        {
          text: '所以 $s$ 可达其他每个顶点。（注意：这一步**不需要**「无割边」，任何连通图的 DFS 树定向都满足。）',
          basis: '[[def-7-3-strong|可达定义]]',
        },
      ],
      proofSource: { tag: 'supplement' },
      necessity: '引理 7.1 只用到「连通」；「无割边」要到引理 7.2 才用上。',
      logicalForm: '充分',
      source: { tag: 'textbook', page: 99, bookRef: '引理 7.1' },
    },
    {
      kind: 'theorem',
      id: 'lemma-7-2',
      label: '引理 7.2',
      problem: '算法 7.1 的输出里，每个顶点能不能回到 DFS 根？',
      statement: '算法输出的定向中，顶点 $s$ 从其他每个顶点都可达。',
      idea: '反证：若某棵子树回不到祖先，它与树的其余部分之间就只剩一条边相连，那条边就是割边，与前提矛盾。',
      proof: [
        {
          text: '反设存在顶点 $w\\neq s$ 无法通过「若干树边（向上）+ 一条后向边」回到其祖先。取 $w$ 为满足该性质且在 DFS 树中最深的顶点，则 $w$ 及其全部后代关联的后向边，其另一个端点都落在 $w$ 或 $w$ 的后代之中。',
          basis: '反证法 + DFS 树的后向边总是连向祖先',
        },
        {
          text: '于是从 $w$ 及其后代中的任意顶点出发，要走到 $w$ 的某个祖先，必须先经过边 $(w,\\text{父}(w))$；也就是说删掉这条边后图不连通。',
          basis: '[[def-bridge|割边定义]]',
        },
        {
          text: '所以 $(w,\\text{父}(w))$ 是割边，与输入图「无割边」矛盾。故每个顶点都能回到 $s$。',
          basis: '算法 7.1 的前提 + [[thm-7-3|定理 7.3]] 的前提',
        },
      ],
      proofSource: { tag: 'supplement' },
      necessity:
        '「无割边」在这里才第一次被用到。原书未在 p99 给出证明，完整证明见思考题 7.16（◇◆）与附录 B；本讲义只给出证明要点，未逐字核对附录 B。',
      logicalForm: '充分',
      source: { tag: 'textbook', page: 99, bookRef: '引理 7.2' },
    },
    {
      kind: 'p',
      text: '例如，对于图 7.4(a)，该算法输出的强连通定向可能如图 7.4(b) 所示，也可能如图 7.4(c) 所示，具体结果取决于 DFS 树的选择。',
      source: { tag: 'textbook', page: 99 },
    },
    {
      kind: 'figure',
      id: 'fig-7-4a',
      caption: '图 7.4(a)　无向图 $G$：4 圈 $v_1$–$v_2$–$v_3$–$v_4$–$v_1$ 外加弦 $e_4=\\{v_2,v_4\\}$，5 条边、无割边',
      source: { tag: 'textbook', page: 99 },
      graph: G74A,
      note: '边按 GraphSpec 书写顺序对应原书 $e_1=\\{v_1,v_2\\}$、$e_2=\\{v_2,v_3\\}$、$e_3=\\{v_1,v_4\\}$、$e_4=\\{v_2,v_4\\}$、$e_5=\\{v_3,v_4\\}$。',
    },
    {
      kind: 'figure',
      id: 'fig-7-4b',
      caption: '图 7.4(b)　$G$ 的一个强连通定向（DFS 树 $v_1$–$v_2$–$v_3$–$v_4$）',
      source: { tag: 'textbook', page: 99 },
      graph: G74B,
      marks: {
        edges: { '1-2': ['tree'], '2-3': ['tree'], '3-4': ['tree'], '4-1': ['back'], '4-2': ['back'] },
      },
      note: '原书用实线箭头画树边对应的弧、虚线箭头画后向边对应的弧；这里用「树边 / 回边」两种标记代替线型。$a_1,a_2,a_5$ 来自树边 $e_1,e_2,e_5$（父→子），$a_3,a_4$ 来自后向边 $e_3,e_4$（后代→祖先）。注意画布对「$v_4\\to v_1$」与「$v_1\\to v_4$」这类互为反向的弧对不做区分，边标记按标签对匹配，所以 (b) 里 $a_3$ 的标记与原书的虚线位置一致。',
    },
    {
      kind: 'figure',
      id: 'fig-7-4c',
      caption: '图 7.4(c)　$G$ 的另一个强连通定向（DFS 树换成 $v_1$–$v_2$–$v_4$–$v_3$）',
      source: { tag: 'textbook', page: 99 },
      graph: G74C,
      marks: {
        edges: { '1-2': ['tree'], '2-4': ['tree'], '3-4': ['tree'], '2-3': ['back'], '1-4': ['back'] },
      },
      note: '$a_1,a_4,a_5$ 来自树边 $e_1,e_4,e_5$，$a_2,a_3$ 来自后向边 $e_2,e_3$。同一个图 7.4(a) 的两个定向都强连通，说明算法 7.1 的输出**不唯一**，但正确性不依赖具体选哪棵 DFS 树。',
    },
    {
      kind: 'heading',
      level: 3,
      text: '2. 计算强连通分支的算法',
      anchor: 'sec-7-3-tarjan',
    },
    {
      kind: 'p',
      text: '强连通分支的计算问题可以通过扩展（适用于有向图的）DFS 算法解决，扩展之后的伪代码如算法 7.2 所示，称作**塔尔真强连通分支算法**（Tarjan\'s strongly connected components algorithm）。该算法调用的 DFSSCC 算法从有向图中的一个指定顶点 $s$ 出发，按弧的方向访问顶点。',
      source: { tag: 'textbook', page: 99 },
    },
    {
      kind: 'algorithm',
      id: 'algo-7-2',
      label: '算法 7.2　塔尔真强连通分支算法（外层循环）',
      input: '有向图 $G=\\langle V,A\\rangle$',
      output: '$G$ 的所有强连通分支（逐个输出其顶点集）',
      preconditions: [
        '$G$ 可以不连通，也可以有自环、重弧；算法只按弧的方向走',
        '外层 foreach 的遍历次序由实现决定；教材在 p100–p103 的分析以「首轮 foreach 循环」为基准',
      ],
      invariant:
        '每轮 foreach 结束时，从 $s$ 可达的所有顶点都已被访问并已随所在强连通分支输出；未访问的顶点集合恰好是「尚未被任何已输出分支覆盖」的顶点集。',
      pseudocode: TARJAN_PSEUDOCODE,
      correctness:
        '第 2 行保证每个顶点至少被 DFSSCC 访问一次（外层循环遍历全体 $V$）；由 [[thm-7-4|定理 7.4]] 与 [[thm-7-5|定理 7.5]]，每次 DFSSCC 在 $low[u]=d[u]$ 时从栈顶出栈到 $u$ 恰好输出 $u$ 所在强连通分支的顶点集，且同一分支的顶点只被输出一次。所以全部强连通分支恰好各输出一次。',
      complexity: '每个顶点入栈、出栈各一次，每条弧被扫描一次，总时间复杂度 $O(n+m)$（$n=\\nu(G)$、$m=\\epsilon(G)$）。',
      storage: '邻接表 $O(n+m)$；$visited$、$d$、$low$ 三个数组各 $O(n)$；栈 $S$ 至多存 $n$ 个顶点。',
      python: TARJAN_PYTHON,
      lab: 'lab-7-3-scc',
      source: { tag: 'textbook', page: 100, bookRef: '算法 7.2' },
    },
    {
      kind: 'algorithm',
      id: 'algo-7-3',
      label: '算法 7.3　DFSSCC',
      input: '有向图 $G=\\langle V,A\\rangle$，顶点 $u$',
      output: '在 $u$ 所在强连通分支的「根」处（$u.low=u.d$）输出该分支的顶点集',
      preconditions: [
        '全局变量 $time$、栈 $S$、各顶点的 $visited$ 由算法 7.2 的初值统一维护',
        '$u$ 在本次调用前未被访问过（$u.visited=false$），由算法 7.2 第 2 行保证',
      ],
      invariant:
        '调用 DFSSCC$(u)$ 期间，栈 $S$ 中从栈底到栈顶依次是「$u$ 的祖先」以及「本次调用中已入栈但所在分支尚未输出的顶点」；$u.low$ 始终等于「从 $u$ 出发沿树边 + 至多一条指向栈中顶点的弧能到达的最早 $d$ 值」。',
      pseudocode: DFSSCC_PSEUDOCODE,
      correctness:
        '第 7~9 行处理树边：$v$ 未访问时递归下去并用 $v.low$ 更新 $u.low$。第 10~11 行处理指向**栈中**顶点的弧：$v\\in S$ 说明 $v$ 与 $u$ 在同一个尚未输出的分支里，用 $v.d$ 更新 $u.low$；指向已出栈顶点的弧不更新（那条弧属于已经输出的分支）。第 12~17 行：$u.low=u.d$ 说明 $u$ 是其所在强连通分支中最早被访问的顶点，由 [[thm-7-5|定理 7.5]]，从栈顶出栈到 $u$ 恰是该分支的全部顶点。',
      complexity: '单次调用对每个新访问顶点执行常数次操作，并扫描其出弧；全体调用合计 $O(n+m)$。',
      storage: '递归栈深度至多 $n$；除算法 7.2 的 $O(n+m)$ 存储外不增加额外空间。',
      python: TARJAN_PYTHON,
      source: { tag: 'textbook', page: 101, bookRef: '算法 7.3 DFSSCC' },
    },
    {
      kind: 'p',
      text: '为理解塔尔真强连通分支算法的正确性，我们先考虑该算法的**首轮** foreach 循环，分析调用 DFSSCC 算法运行的下述时间段：开始时刻是访问顶点 $u$ 并将其增加到栈 $S$ 中，$u$ 是其所在强连通分支中被访问的首个顶点；结束时刻是 DFSSCC 算法判定 $u$ 的 $low$ 属性值和 $d$ 属性值是否相等。对于有向图 $G$，其浓缩 $H=\\langle C,A\'\\rangle$ 不含圈，其中顶点 $c\\in C$ 表示的强连通分支含 $u$，$H$ 中从 $c$ 可达的顶点的集合记作 $C\'$。',
      source: { tag: 'textbook', page: 100 },
    },
    {
      kind: 'theorem',
      id: 'thm-7-4',
      label: '定理 7.4',
      problem: '一次 DFSSCC 调用到底「管」了哪些顶点？',
      statement:
        '（首轮 foreach 循环）上述时间段内访问的顶点，恰组成集合 $C\'$ 中顶点表示的所有强连通分支的顶点集的并集。',
      idea: 'DFSSCC$(u)$ 只会沿弧往外走，所以它访问到的顶点都从 $u$ 可达，也就是它们所在的分支在浓缩里从 $c$ 可达；反过来，$C\'$ 中的分支都能从 $u$ 到达，而首轮循环开始时没有任何顶点被访问过，所以 DFS 一定把它们全部访问到。',
      proof: [
        {
          text: '($\\subseteq$) 时间段内被访问的顶点 $w$ 是从 $u$ 沿有向路可达的（DFSSCC 只沿弧 $A$ 走未访问顶点）。于是 $w$ 所在强连通分支 $c_w$ 在浓缩 $H$ 中从 $c$ 可达，即 $c_w\\in C\'$。',
          basis: '[[algo-7-3|DFSSCC]] 第 6~8 行 + [[def-7-3-condensation|浓缩定义]]',
        },
        {
          text: '($\\supseteq$) 设 $c\'\\in C\'$，即 $H$ 中存在 $c\\rightsquigarrow c\'$ 的有向路。取 $c\'$ 中任一顶点 $w$。由浓缩的构造，$H$ 中的弧对应 $G$ 中跨分支的弧，而 $c$ 与 $c\'$ 各自强连通，所以 $G$ 中存在 $u\\rightsquigarrow w$ 的有向路，即 $w$ 从 $u$ 可达。',
          basis: '[[def-7-3-condensation|浓缩定义]] + [[def-7-3-component|强连通分支定义]]',
        },
        {
          text: '首轮 foreach 循环开始时 $V$ 中所有顶点的 $visited$ 都是 false。DFS 从 $u$ 出发会把所有从 $u$ 可达的顶点访问到，所以 $w$ 必在该时间段内被访问。',
          basis: '[[algo-7-2|算法 7.2]] 初值 + DFS 的完备性',
        },
        {
          text: '两边合并即得：时间段内访问的顶点集恰为 $C\'$ 中各分支顶点集的并集。',
          basis: '集合相等',
        },
      ],
      proofSource: { tag: 'supplement' },
      necessity:
        '定理 7.4 原书只对**首轮** foreach 循环陈述。原书 p103 指出：非首轮循环同样适用，办法是把「每轮结束后从 $s$ 可达的所有顶点视作已删除、相应强连通分支视作已从浓缩 $H$ 中删除」。原书未在 p102 给出证明，完整证明见思考题 7.17（◆）；本讲义给出的证明为独立推导，未逐字核对附录 B。',
      logicalForm: '充要',
      source: { tag: 'textbook', page: 102, bookRef: '定理 7.4' },
    },
    {
      kind: 'theorem',
      id: 'thm-7-5',
      label: '引理 7.3 与定理 7.5',
      problem: '为什么「$u.low=u.d$ 时从栈顶出栈到 $u$」恰好输出一个强连通分支？',
      statement:
        '（引理 7.3）在上述时间段的结束时刻，顶点 $u$ 的 $low$ 属性值和 $d$ 属性值相等，顶点 $c$ 表示的强连通分支中除 $u$ 外的每个顶点的 $low$ 属性值都小于 $d$ 属性值。\n（定理 7.5）在上述时间段的结束时刻，顶点 $u$ 在栈 $S$ 中，且从栈顶到 $u$ 恰存储了顶点 $c$ 表示的强连通分支的顶点集。',
      idea: '$u$ 是 $c$ 中第一个被访问的顶点，所以 $c$ 中其他顶点都是 $u$ 的后代且 $d$ 值更大；它们都能回到 $u$，所以它们的 $low$ 严格小于自己的 $d$，也就不会被提前当成根弹出。于是到 $u$ 判定时，$c$ 的全部顶点都还在 $u$ 之上，而 $u$ 之下只有它的祖先。',
      proof: [
        {
          text: '$u$ 是 $c$ 中第一个被访问的顶点，所以 $c$ 中任一其他顶点 $w$ 都满足 $d(u)<d(w)$，且 $w$ 是 $u$ 在 DFS 树中的后代。',
          basis: '定理 7.4 之前的时间段定义 + DFS 树的祖先关系',
        },
        {
          text: '$c$ 强连通，所以存在 $w\\rightsquigarrow u$ 的有向路。这条路上必有一条弧从 $w$ 的子树指向 $w$ 的某个真祖先，于是 $w.low\\le d(\\text{该祖先})<d(w)$。',
          basis: '[[algo-7-3|DFSSCC]] 第 9、11 行 + 强连通定义',
        },
        {
          text: '所以 $c$ 中除 $u$ 外的每个顶点都满足 $low<d$，都不会在自己的 DFSSCC 调用里触发第 12 行出栈，即它们在时间段结束时都还在栈 $S$ 中、位于 $u$ 之上。',
          basis: '[[algo-7-3|DFSSCC]] 第 12~17 行',
        },
        {
          text: '$u$ 的 $low$ 等于 $d(u)$ 说明 $u$ 的子树里没有指向 $u$ 的真祖先的弧，所以栈中位于 $u$ 之上的顶点不可能属于 $u$ 以外的分支；结合上一步，栈顶到 $u$ 恰是 $c$ 的顶点集。',
          basis: '[[algo-7-3|DFSSCC]] 第 10~12 行 + [[thm-7-4|定理 7.4]]',
        },
      ],
      proofSource: { tag: 'supplement' },
      necessity:
        '引理 7.3 原句「除 $u$ 外的每个顶点的 $low$ 属性值都小于 $d$ 属性值」在扫描件上有歧义（是小于 **$u$ 的** $d$，还是小于**各自的** $d$）。用图 7.5 的标注数据核对：$u=v_1$、$d(u)=1$、$c=\\{v_1,v_2,v_4\\}$，而 $low(v_2)=1$、$low(v_4)=1$，都不小于 $d(u)=1$；但 $low(v_2)=1<4=d(v_2)$、$low(v_4)=1<2=d(v_4)$ 成立。所以**只有「小于各自的 $d$」这一读法与图 7.5 一致**，「小于 $u$ 的 $d$」的读法与图 7.5 矛盾。原书未在 p103 给出证明，完整证明见思考题 7.18（◇◆）；本讲义给出的证明为独立推导，未逐字核对附录 B。',
      logicalForm: '充要',
      source: { tag: 'textbook', page: 103, bookRef: '引理 7.3 / 定理 7.5' },
    },
    {
      kind: 'lab',
      lab: {
        id: 'lab-7-3-scc',
        kind: 'algo-player',
        title: '动手：跑塔尔真强连通分支算法',
        question:
          '切换两张预设图运行「强连通分支」算法。图 7.1(a) 只会输出 1 个分支（它是强连通图）；图 7.3(a) 依次输出 {v5}、{v2,v4,v1}、{v3} 三个分支，与教材 p100 给的输出次序一致。注意：站点的 DFS 按顶点标签次序取邻点，从 v1 出发会先走 v2 而不是教材图 7.5 的 v4，所以逐步轨迹的 d/low 数字可能与图 7.5 不同，但分支划分与输出次序相同。',
        graph: G73A,
        allowed: ALLOWED_DIRECTED,
        start: 'v1',
        params: {
          algorithm: 'scc',
          variants: [
            { label: '图 7.3(a)（3 个分支）', graph: G73A, start: 'v1' },
            { label: '图 7.1(a)（强连通）', graph: G71A, start: 'v1' },
          ],
        },
        algorithmId: 'algo-7-2',
        source: { tag: 'original' },
      },
    },
    {
      kind: 'lab',
      lab: {
        id: 'lab-7-3-bridge',
        kind: 'predict-delete',
        title: '动手：先猜割边，再判有没有强连通定向',
        question:
          '[[thm-7-3|定理 7.3]] 说：连通图有强连通定向 $\\iff$ 没有割边。先在图上点选你认为是**割边**的边（切到「删点实验」可以猜割点），提交。答错不会直接给答案，而是让你逐个删边，看连通分量数是否变多。找出割边后，判断这张图有没有强连通定向。',
        graph: G_BRIDGE_73,
        allowed: ALLOWED,
        start: '1',
        params: {
          guided: [
            { kind: 'edge', key: '4-5', note: '删掉 4–5 之后，正方形 1–2–3–4 和三角形 5–6–7 还能连上吗？' },
            { kind: 'edge', key: '7-8', note: '删掉 7–8 之后，8 还连得上其余顶点吗？' },
            { kind: 'edge', key: '1-2', note: '删掉 1–2 之后，1、2 还能通过 3、4 连上吗？' },
            { kind: 'edge', key: '5-6', note: '删掉 5–6 之后，5、6 还能通过 7 连上吗？' },
            { kind: 'vertex', key: '4', note: '删掉 4 之后，左右两块还连得上吗？' },
            { kind: 'vertex', key: '5', note: '删掉 5 之后，6、7、8 那一侧还连得上 1、2、3 吗？' },
            { kind: 'vertex', key: '7', note: '删掉 7 之后，8 去了哪里？' },
            { kind: 'vertex', key: '1', note: '删掉 1 之后图还连通吗？' },
          ],
        },
        source: { tag: 'original' },
      },
    },
    {
      kind: 'example',
      id: 'ex-7-3-main',
      label: '例 把图 7.3(a) 的连通性、浓缩与塔尔真轨迹一次读完',
      text: '图 7.3(a) 有 5 个顶点、8 条弧。**弱连通**：底图连通（$v_3$ 经 $a_3$ 连到 $v_4$、$v_5$ 经 $a_7$ 连到 $v_1$），所以是弱连通图，有 1 个弱连通分支。**强连通分支**：$\\{v_1,v_2,v_4\\}$ 内部有圈 $v_1\\xrightarrow{a_1}v_2\\xrightarrow{a_2}v_1$ 与 $v_1\\xrightarrow{a_5}v_4\\xrightarrow{a_6}v_2\\xrightarrow{a_2}v_1$，三个顶点互相可达；$v_3$ 没有入弧，只能自己一个分支；$v_5$ 没有出弧，也只能自己一个分支。所以共 3 个强连通分支，与教材 p97 的「1 个弱连通分支和 3 个强连通分支」一致。**浓缩**：$c_1=\\{v_1,v_2,v_4\\}$、$c_2=\\{v_3\\}$、$c_3=\\{v_5\\}$；$a_3,a_4$ 跨 $c_2\\to c_1$，$a_7,a_8$ 跨 $c_1\\to c_3$，所以浓缩只有 2 条弧 $c_2\\to c_1$、$c_1\\to c_3$，是一条链、不含圈。**塔尔真轨迹**（教材图 7.5 的 DFS 从 $v_1$ 先走 $v_4$）：$d(v_1)=1$、$d(v_4)=2$、$d(v_5)=3$、$d(v_2)=4$、$d(v_3)=5$；对应的 $low$ 是 $low(v_1)=1$、$low(v_4)=1$、$low(v_5)=3$、$low(v_2)=1$、$low(v_3)=5$。$v_5$ 最先满足 $low=d$ 弹出，得到第 1 个分支 $\\{v_5\\}$；回到 $v_1$ 时 $low(v_1)=d(v_1)=1$，弹出得到第 2 个分支 $\\{v_2,v_4,v_1\\}$；最后外层循环访问 $v_3$，得到第 3 个分支 $\\{v_3\\}$——输出次序与教材 p100 一致。',
      source: { tag: 'textbook', page: 100 },
      graph: G73A,
      marks: {
        vertices: { v1: ['highlight'], v2: ['highlight'], v4: ['highlight'], v3: ['visited'], v5: ['visited'] },
      },
    },
    {
      kind: 'heading',
      level: 3,
      text: '本节自测',
      anchor: 'sec-7-3-ex',
    },
    {
      kind: 'exercise',
      exercise: {
        id: 'ex-7-3-a',
        kind: 'understand',
        level: 1,
        multi: true,
        prompt: '关于有向图的连通性、强连通分支与浓缩，下列说法哪些正确？（多选）',
        options: [
          {
            text: '强连通图一定弱连通，但弱连通图不一定强连通',
            correct: true,
            explain: '正确。强连通要求每对顶点互相可达，擦掉方向后底图显然连通；反例是图 7.3(a)。',
          },
          {
            text: '有向图的浓缩一定不含（有向）圈',
            correct: true,
            explain:
              '正确（思考题 7.15）。若浓缩含圈，圈上各分支的顶点互相可达，合并成一个更大的强连通子图，与「极大」矛盾。',
          },
          {
            text: '一个顶点可以同时属于有向图的两个强连通分支',
            correct: false,
            explain:
              '不正确。互相可达关系是 $V$ 上的等价关系，它把 $V$ 划分成若干子集，每个子集对应一个强连通分支（思考题 7.14）。',
          },
          {
            text: '只要连通图没有割边，就一定存在强连通定向',
            correct: true,
            explain: '正确，这正是 [[thm-7-3|定理 7.3 罗宾斯定理]]。',
          },
          {
            text: '强连通图一定含有经过所有顶点的有向圈',
            correct: false,
            explain:
              '不正确。[[thm-7-2|定理 7.2]] 只保证有经过所有顶点的有向**闭路线**；本节反例图（两个有向三角形共用一个顶点）强连通却没有这样的有向圈。',
          },
        ],
        hints: [
          '强连通 $\\Rightarrow$ 弱连通；反向不成立。',
          '强连通分支是顶点集的一个划分。',
          '浓缩是有向无圈图。',
          '定理 7.2 的结论是「闭路线」而不是「圈」。',
        ],
        solution:
          '正确的是第 1、2、4 条。强连通图必然弱连通；浓缩不含（有向）圈；罗宾斯定理给出「连通且无割边 $\\iff$ 有强连通定向」。第 3 条错在强连通分支是顶点集的划分，一个顶点只属于一个分支；第 5 条错在把定理 7.2 的「有向闭路线」升级成了「有向圈」——强连通图不一定有经过所有顶点的有向圈。',
        source: { tag: 'original' },
      },
    },
    {
      kind: 'exercise',
      exercise: {
        id: 'ex-7-3-b',
        kind: 'derive',
        level: 2,
        prompt:
          '图 7.3(a) 有 3 个强连通分支：$c_1=\\{v_1,v_2,v_4\\}$、$c_2=\\{v_3\\}$、$c_3=\\{v_5\\}$。它的**浓缩** $H$ 有多少条弧？请输入一个整数。',
        graph: G73A,
        validator: 'number',
        validatorParams: { expect: 2 },
        hints: [
          '浓缩的弧只来自**跨分支**的弧；分支内部的弧（$a_1,a_2,a_5,a_6$）不进浓缩。',
          '逐条看：$a_3=\\langle v_3,v_4\\rangle$ 与 $a_4=\\langle v_3,v_2\\rangle$ 都是尾在 $c_2$、头在 $c_1$，它们给出的是**同一条**浓缩弧 $c_2\\to c_1$。',
          '$a_7=\\langle v_1,v_5\\rangle$ 与 $a_8=\\langle v_4,v_5\\rangle$ 都是尾在 $c_1$、头在 $c_3$，给出同一条浓缩弧 $c_1\\to c_3$。',
        ],
        solution:
          '浓缩有 **2** 条弧：$c_2\\to c_1$ 与 $c_1\\to c_3$。虽然 $G$ 有 8 条弧，但 $a_1,a_2,a_5,a_6$ 的两个端点都在 $c_1$ 内部，不产生浓缩弧；$a_3,a_4$ 同向跨越 $c_2\\to c_1$ 只算一条；$a_7,a_8$ 同向跨越 $c_1\\to c_3$ 只算一条。所以 $|A\'|=2$，浓缩是链 $c_2\\to c_1\\to c_3$，不含圈。',
        source: { tag: 'original' },
      },
    },
    {
      kind: 'exercise',
      exercise: {
        id: 'ex-7-3-c',
        kind: 'transfer',
        level: 3,
        prompt:
          '下面这张原创有向图有 7 个顶点、9 条弧。它有多少个**强连通分支**？请输入一个整数。',
        graph: G_EX73C,
        validator: 'number',
        validatorParams: { expect: 3 },
        hints: [
          '先找有向圈：$v_1\\to v_2\\to v_3\\to v_1$ 是一个圈，$v_3\\to v_4\\to v_1$ 说明 $v_4$ 也能回到 $v_1$。',
          '$v_5\\to v_6\\to v_5$ 是另一个圈；但从 $v_5$ 或 $v_6$ 出发没有任何弧回到 $v_1,\\dots,v_4$。',
          '$v_7$ 没有出弧，只能自己一个分支。',
        ],
        solution:
          '共 **3** 个强连通分支。第一个是 $\\{v_1,v_2,v_3,v_4\\}$：$v_1\\to v_2\\to v_3\\to v_1$ 是圈，$v_3\\to v_4\\to v_1$ 让 $v_4$ 与前三者互相可达。第二个是 $\\{v_5,v_6\\}$：$v_5\\to v_6\\to v_5$ 是圈，但 $v_5,v_6$ 的出弧只指向彼此和 $v_7$，回不到 $v_1,\\dots,v_4$。第三个是 $\\{v_7\\}$：它没有出弧，只能自成一个分支。对应的浓缩是链 $c_1\\to c_2\\to c_3$（$c_1$ 由 $v_2\\to v_5$ 连到 $c_2$，$c_2$ 由 $v_6\\to v_7$ 连到 $c_3$），共 2 条弧、不含圈。',
        source: { tag: 'original' },
      },
    },
    {
      kind: 'heading',
      level: 3,
      text: '复习卡',
      anchor: 'sec-7-3-cards',
    },
    {
      kind: 'cards',
      cards: [
        {
          id: 'card-7-3-1',
          front: '弱连通、强连通、浓缩三个概念各怎么判？',
          back: '弱连通 = 底图连通（不看方向）；强连通 = $V$ 中每对顶点互相可达；浓缩 = 把每个强连通分支缩成一个顶点、只保留跨分支的弧，浓缩是有向无圈图。',
          oneLine: '弱连通擦掉方向判，强连通要求两两互达，浓缩把分支缩点。',
          tags: ['弱连通', '强连通', '浓缩'],
        },
        {
          id: 'card-7-3-2',
          front: '定理 7.2 与罗宾斯定理各说了什么？',
          back: '定理 7.2：$G$ 强连通 $\\iff$ $G$ 含一条经过 $V$ 中所有顶点的有向**闭路线**（不能升级成有向圈）。定理 7.3（罗宾斯）：连通图 $G$ 有强连通定向 $\\iff$ $G$ 没有割边。',
          oneLine: '强连通 $\\iff$ 有覆盖全体顶点的闭路线；能强连通定向 $\\iff$ 连通且无割边。',
          tags: ['定理 7.2', '定理 7.3', '罗宾斯定理'],
        },
        {
          id: 'card-7-3-3',
          front: '算法 7.1 与算法 7.2/7.3 的时间复杂度各是多少？关键行是哪几行？',
          back: '算法 7.1（强连通定向）$O(n+m)$：树边取「父→子」、后向边取「后代→祖先」。算法 7.2/7.3（塔尔真）$O(n+m)$：第 10~11 行只对**栈中**顶点用 $v.d$ 更新 $u.low$，第 12~17 行在 $u.low=u.d$ 时从栈顶出栈到 $u$ 输出一个分支。',
          oneLine: '两个算法都是 $O(n+m)$；塔尔真的关键是 low/d 与「low=d 时出栈到 u」。',
          tags: ['算法 7.1', '算法 7.2', 'DFSSCC', '复杂度'],
        },
      ],
    },
  ],
  labs: ['lab-7-3-scc', 'lab-7-3-bridge'],
  exercises: ['ex-7-3-a', 'ex-7-3-b', 'ex-7-3-c'],
  cards: ['card-7-3-1', 'card-7-3-2', 'card-7-3-3'],
  requires: ['sec-7-1', 'sec-7-2', 'sec-2-1', 'sec-3-1'],
  usedBy: [],
  terms: [
    { zh: '有向路线', en: 'directed walk' },
    { zh: '有向迹', en: 'directed trail' },
    { zh: '有向路', en: 'directed path' },
    { zh: '有向闭路线', en: 'directed closed walk' },
    { zh: '有向闭迹', en: 'directed closed trail', aliases: ['有向回路', 'directed circuit'] },
    { zh: '有向圈', en: 'directed cycle' },
    { zh: '弱连通', en: 'weakly connected' },
    { zh: '可达', en: 'reachable' },
    { zh: '强连通', en: 'strongly connected' },
    { zh: '弱连通分支', en: 'weakly connected component' },
    { zh: '强连通分支', en: 'strongly connected component' },
    { zh: '浓缩', en: 'condensation' },
    { zh: '强连通定向', en: 'strongly connected orientation' },
    { zh: '罗宾斯定理', en: "Robbins' theorem" },
    { zh: '塔尔真强连通分支算法', en: "Tarjan's strongly connected components algorithm" },
  ],
};

export const ch07aSections: Section[] = [sec71, sec72, sec73];
