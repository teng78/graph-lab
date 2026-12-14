// 第 11 章：往年卷——问题求解（三）2024 秋期末。
// 原题部分逐字转写（source.tag = 'exam'）；参考解答、实验、练习、复习卡均为本站自撰。
// 所有数值断言已在 materials/scratch/ 下的临时脚本中用穷举验算。
import type { Chapter, GraphSpec, Section, SourceInfo } from './types';

// ---------------------------------------------------------------------------
// 来源标注
// ---------------------------------------------------------------------------

const EXAM = (q: string): SourceInfo => ({
  tag: 'exam',
  bookRef: `问题求解（三）2024 秋期末 · 第${q}题`,
  verified: true,
});
const SUP: SourceInfo = { tag: 'supplement' };
const ORI: SourceInfo = { tag: 'original' };

const ALLOWED = { selfLoops: false, multiEdges: false, negativeWeights: false, disconnected: false };
const ALLOWED_W = { selfLoops: false, multiEdges: false, negativeWeights: false, disconnected: false };

// ---------------------------------------------------------------------------
// 本章用到的图
// ---------------------------------------------------------------------------

/** 卷一实验用：1×2 盘面（两个格子，黑先手、轮流落子）的状态图。 */
const G_STATE_1X2: GraphSpec = {
  vertices: [
    { label: '∅', x: 400, y: 90 },
    { label: '黑1', x: 200, y: 250 },
    { label: '黑2', x: 600, y: 250 },
    { label: '黑1白2', x: 200, y: 430 },
    { label: '黑2白1', x: 600, y: 430 },
  ],
  edges: [
    { u: '∅', v: '黑1' },
    { u: '∅', v: '黑2' },
    { u: '黑1', v: '黑1白2' },
    { u: '黑2', v: '黑2白1' },
  ],
};

/** 卷二：F_3（3 个三角形共用中心 c）的平面嵌入。 */
const G_F3: GraphSpec = {
  vertices: [
    { label: 'c', x: 400, y: 280 },
    { label: 'a1', x: 308, y: 149 },
    { label: 'b1', x: 492, y: 149 },
    { label: 'a2', x: 559, y: 266 },
    { label: 'b2', x: 468, y: 425 },
    { label: 'a3', x: 332, y: 425 },
    { label: 'b3', x: 241, y: 266 },
  ],
  edges: [
    { u: 'c', v: 'a1' },
    { u: 'c', v: 'b1' },
    { u: 'a1', v: 'b1' },
    { u: 'c', v: 'a2' },
    { u: 'c', v: 'b2' },
    { u: 'a2', v: 'b2' },
    { u: 'c', v: 'a3' },
    { u: 'c', v: 'b3' },
    { u: 'a3', v: 'b3' },
  ],
};

/** 卷二：F_3 的对偶图骨架（每条画出的边代表 3 条平行边）。 */
const G_F3_DUAL: GraphSpec = {
  vertices: [
    { label: 'f0', x: 400, y: 280 },
    { label: 'f1', x: 400, y: 110 },
    { label: 'f2', x: 560, y: 370 },
    { label: 'f3', x: 240, y: 370 },
  ],
  edges: [
    { u: 'f0', v: 'f1' },
    { u: 'f0', v: 'f2' },
    { u: 'f0', v: 'f3' },
  ],
};

/** 卷二练习：F_2 再在中心 c 上挂一个叶子 d。 */
const G_F2_PENDANT: GraphSpec = {
  vertices: [
    { label: 'c', x: 400, y: 250 },
    { label: 'a1', x: 300, y: 130 },
    { label: 'b1', x: 500, y: 130 },
    { label: 'a2', x: 300, y: 380 },
    { label: 'b2', x: 500, y: 380 },
    { label: 'd', x: 620, y: 250 },
  ],
  edges: [
    { u: 'c', v: 'a1' },
    { u: 'c', v: 'b1' },
    { u: 'a1', v: 'b1' },
    { u: 'c', v: 'a2' },
    { u: 'c', v: 'b2' },
    { u: 'a2', v: 'b2' },
    { u: 'c', v: 'd' },
  ],
};

/** 卷二练习：钻石图（两个三角形共用一条边，即 K_4 去掉一条边）。 */
const G_DIAMOND: GraphSpec = {
  vertices: [
    { label: '1', x: 400, y: 110 },
    { label: '2', x: 400, y: 430 },
    { label: '3', x: 230, y: 270 },
    { label: '4', x: 570, y: 270 },
  ],
  edges: [
    { u: '1', v: '2' },
    { u: '1', v: '3' },
    { u: '1', v: '4' },
    { u: '2', v: '3' },
    { u: '2', v: '4' },
  ],
};

const G_K4: GraphSpec = {
  vertices: [
    { label: '1', x: 400, y: 110 },
    { label: '2', x: 590, y: 280 },
    { label: '3', x: 400, y: 450 },
    { label: '4', x: 210, y: 280 },
  ],
  edges: [
    { u: '1', v: '2' },
    { u: '1', v: '3' },
    { u: '1', v: '4' },
    { u: '2', v: '3' },
    { u: '2', v: '4' },
    { u: '3', v: '4' },
  ],
};

const G_K5: GraphSpec = {
  vertices: [
    { label: '1', x: 400, y: 90 },
    { label: '2', x: 610, y: 240 },
    { label: '3', x: 530, y: 470 },
    { label: '4', x: 270, y: 470 },
    { label: '5', x: 190, y: 240 },
  ],
  edges: [
    { u: '1', v: '2' },
    { u: '1', v: '3' },
    { u: '1', v: '4' },
    { u: '1', v: '5' },
    { u: '2', v: '3' },
    { u: '2', v: '4' },
    { u: '2', v: '5' },
    { u: '3', v: '4' },
    { u: '3', v: '5' },
    { u: '4', v: '5' },
  ],
};

/** 卷四：X={x1,x2,x3}、Y={y1,y2,y3}，边 x1y1、x2y1、x2y2、x3y2（y3 是孤立点）。 */
const G_BIP: GraphSpec = {
  vertices: [
    { label: 'x1', x: 220, y: 110 },
    { label: 'x2', x: 220, y: 280 },
    { label: 'x3', x: 220, y: 450 },
    { label: 'y1', x: 580, y: 110 },
    { label: 'y2', x: 580, y: 280 },
    { label: 'y3', x: 580, y: 450 },
  ],
  edges: [
    { u: 'x1', v: 'y1' },
    { u: 'x2', v: 'y1' },
    { u: 'x2', v: 'y2' },
    { u: 'x3', v: 'y2' },
  ],
};

/** 卷四练习：X={a,b,c}、Y={d,e,f}，边 a–d、a–e、b–e、c–f。 */
const G_BIP_EX: GraphSpec = {
  vertices: [
    { label: 'a', x: 220, y: 130 },
    { label: 'b', x: 220, y: 280 },
    { label: 'c', x: 220, y: 430 },
    { label: 'd', x: 580, y: 130 },
    { label: 'e', x: 580, y: 280 },
    { label: 'f', x: 580, y: 430 },
  ],
  edges: [
    { u: 'a', v: 'd' },
    { u: 'a', v: 'e' },
    { u: 'b', v: 'e' },
    { u: 'c', v: 'f' },
  ],
};

/** 卷五例 1：终端 a、b、c、d，Steiner 点 p、q，诱饵边 b–c（权 4）。 */
const G_STEINER_GOOD: GraphSpec = {
  vertices: [
    { label: 'a', x: 150, y: 200 },
    { label: 'b', x: 150, y: 380 },
    { label: 'c', x: 650, y: 380 },
    { label: 'd', x: 650, y: 200 },
    { label: 'p', x: 330, y: 290 },
    { label: 'q', x: 480, y: 290 },
  ],
  edges: [
    { u: 'a', v: 'p', w: 1 },
    { u: 'b', v: 'p', w: 1 },
    { u: 'p', v: 'q', w: 2 },
    { u: 'q', v: 'c', w: 1 },
    { u: 'q', v: 'd', w: 1 },
    { u: 'b', v: 'c', w: 4 },
  ],
};

/** 卷五例 2：终端 a、b、c、d，Steiner 点 m，诱饵边 a–b（权 1.5）。 */
const G_STEINER_BAD: GraphSpec = {
  vertices: [
    { label: 'a', x: 200, y: 130 },
    { label: 'b', x: 600, y: 130 },
    { label: 'c', x: 660, y: 400 },
    { label: 'd', x: 140, y: 400 },
    { label: 'm', x: 400, y: 280 },
  ],
  edges: [
    { u: 'm', v: 'a', w: 1 },
    { u: 'm', v: 'b', w: 1 },
    { u: 'm', v: 'c', w: 1 },
    { u: 'm', v: 'd', w: 1 },
    { u: 'a', v: 'b', w: 1.5 },
  ],
};

/** 卷六：P4（路 1–2–3–4）。 */
const G_P4: GraphSpec = {
  vertices: [
    { label: '1', x: 180, y: 280 },
    { label: '2', x: 330, y: 280 },
    { label: '3', x: 480, y: 280 },
    { label: '4', x: 630, y: 280 },
  ],
  edges: [
    { u: '1', v: '2' },
    { u: '2', v: '3' },
    { u: '3', v: '4' },
  ],
};

/** 卷六：C4（四边形）。 */
const G_C4: GraphSpec = {
  vertices: [
    { label: '1', x: 250, y: 130 },
    { label: '2', x: 550, y: 130 },
    { label: '3', x: 550, y: 430 },
    { label: '4', x: 250, y: 430 },
  ],
  edges: [
    { u: '1', v: '2' },
    { u: '2', v: '3' },
    { u: '3', v: '4' },
    { u: '4', v: '1' },
  ],
};

/** 卷六：C4 再在两个相对的顶点 1、3 上各挂一个叶子 5、6（|Aut| = 4，≅ C2×C2）。 */
const G_C4_PENDANTS: GraphSpec = {
  vertices: [
    { label: '1', x: 250, y: 160 },
    { label: '2', x: 550, y: 160 },
    { label: '3', x: 550, y: 400 },
    { label: '4', x: 250, y: 400 },
    { label: '5', x: 100, y: 60 },
    { label: '6', x: 700, y: 500 },
  ],
  edges: [
    { u: '1', v: '2' },
    { u: '2', v: '3' },
    { u: '3', v: '4' },
    { u: '4', v: '1' },
    { u: '1', v: '5' },
    { u: '3', v: '6' },
  ],
};

/** 卷七实验用：6 点非对称图（|Aut| = 1），三角形 1–3–4，1 上挂 6，3 上挂 2，2 上再挂 5。 */
const G_ASYM: GraphSpec = {
  vertices: [
    { label: '1', x: 250, y: 130 },
    { label: '3', x: 420, y: 130 },
    { label: '4', x: 335, y: 260 },
    { label: '6', x: 130, y: 240 },
    { label: '2', x: 570, y: 240 },
    { label: '5', x: 690, y: 340 },
  ],
  edges: [
    { u: '1', v: '3' },
    { u: '1', v: '4' },
    { u: '3', v: '4' },
    { u: '1', v: '6' },
    { u: '3', v: '2' },
    { u: '2', v: '5' },
  ],
};

// ---------------------------------------------------------------------------
// 伪代码与 Python 参考实现（原题伪代码逐行照抄；行号由渲染层自动编号）
// ---------------------------------------------------------------------------

const EXAM4_PSEUDOCODE = [
  'M = G 的最大匹配',
  'U = {x | x ∈ X, x 未被 M 饱和}',
  'Z = {x | x ∈ X ∪ Y, ∃u ∈ U, 存在 u-x M 交替路}',
  'return (X ∩ Z) ∪ (Y \\ Z)',
];

const EXAM4_PYTHON = `from collections import deque

def max_independent_set(adj, X):
    """adj: {顶点: [邻点]}；X: 二分图的左侧顶点集。返回 (最大点独立集, 最大匹配, Z)"""
    match = {}                      # Y 侧顶点 -> 它的配偶（X 侧）

    def augment(u, seen):           # Kuhn 增广路
        for v in adj[u]:
            if v in seen:
                continue
            seen.add(v)
            if v not in match or augment(match[v], seen):
                match[v] = u
                return True
        return False

    for u in X:                     # 第 1 行：求最大匹配
        augment(u, set())

    U = [x for x in X if x not in set(match.values())]   # 第 2 行
    Z, q = set(U), deque(U)                             # 第 3 行：交替路 BFS
    while q:
        u = q.popleft()
        if u in X:                  # X 侧只走非匹配边
            for v in adj[u]:
                if match.get(v) == u or v in Z:
                    continue
                Z.add(v); q.append(v)
        else:                       # Y 侧只走匹配边
            v = match.get(u)
            if v is not None and v not in Z:
                Z.add(v); q.append(v)

    Y = [v for v in adj if v not in X]                   # 第 4 行
    return sorted([x for x in X if x in Z] + [y for y in Y if y not in Z]), match, sorted(Z)


adj = {'x1': ['y1'], 'x2': ['y1', 'y2'], 'x3': ['y2'],
       'y1': ['x1', 'x2'], 'y2': ['x2', 'x3'], 'y3': []}
print(max_independent_set(adj, ['x1', 'x2', 'x3']))
# (['x1', 'x2', 'x3', 'y3'], {'y1': 'x1', 'y2': 'x2'}, ['x1', 'x2', 'x3', 'y1', 'y2'])`;

const EXAM5_PSEUDOCODE = [
  '任取 G 中一点 v_1，初始化 V_1 ← {v_1}, E_1 ← ∅',
  'for i = 2, 3, …, k:',
  '    v_i = 在 S \\ V_{i-1} 中，使得 dist(V_{i-1}, v_i) 最小的结点',
  '    V_i = V_{i-1} ∪ {SP(V_{i-1}, v_i) 中的结点}',
  '    E_i = E_{i-1} ∪ {SP(V_{i-1}, v_i) 中的边}',
  'return (V_k, E_k)',
];

const EXAM5_PYTHON = `import heapq

def steiner_approx(n, edges, S, v1):
    """edges: [(u, v, w)]，权非负；S: 终端列表；v1: 起点（必须属于 S）。
    返回 (顶点集, 边集, 权值和, 每轮的 (i, v_i, SP))。"""
    adj = {i: [] for i in range(n)}
    for u, v, w in edges:
        adj[u].append((v, w))
        adj[v].append((u, w))

    V, E, total, rounds = {v1}, [], 0.0, []
    for i in range(2, len(S) + 1):                 # 第 2 行：共 k-1 轮
        cand = [s for s in S if s not in V]
        if not cand:
            break
        dist = {v: float('inf') for v in range(n)}  # 第 3 行：多源 Dijkstra
        prev = {v: None for v in range(n)}
        pq = [(0.0, v) for v in V]
        heapq.heapify(pq)
        for v in V:
            dist[v] = 0.0
        while pq:
            d, u = heapq.heappop(pq)
            if d > dist[u]:
                continue
            for w, wt in adj[u]:
                if d + wt < dist[w]:
                    dist[w], prev[w] = d + wt, u
                    heapq.heappush(pq, (dist[w], w))
        target = min(cand, key=lambda s: dist[s])   # v_i
        path, cur = [], target
        while cur is not None and cur not in V:     # SP(V_{i-1}, v_i)
            path.append(cur); cur = prev[cur]
        path.append(cur); path.reverse()
        for a, b in zip(path, path[1:]):            # 第 4、5 行
            for e in edges:
                if {e[0], e[1]} == {a, b} and e not in E:
                    E.append(e)
        for p in path:
            V.add(p)
        total += dist[target]
        rounds.append((i, target, path))
    return V, E, total, rounds                      # 第 6 行


edges = [(0, 4, 1), (1, 4, 1), (2, 4, 1), (3, 4, 1), (0, 1, 1.5)]   # 0=a 1=b 2=c 3=d 4=m
V, E, total, rounds = steiner_approx(5, edges, [0, 1, 2, 3], 0)
print(total, rounds)   # 4.5 [(2, 1, [0, 1]), (3, 2, [0, 4, 2]), (4, 3, [4, 3])]（最优值是 4）`;

// ---------------------------------------------------------------------------
// 整卷审阅
// ---------------------------------------------------------------------------

const sec0: Section = {
  id: 'exam-2024-0',
  chapter: 11,
  number: '整卷',
  title: '整卷审阅：结构、考点分布与复习路线',
  page: 1,
  opening:
    '这一页是整张卷子的总览：先看结构判断哪几题不会，再按考点回到讲义补概念，最后进每题精讲。卷面共 2 页、7 道大题，第四、五题给了伪代码并要求分析复杂度与正确性。',
  blocks: [
    {
      kind: 'callout',
      tone: 'tip',
      title: '考点速览',
      text: '整卷 2 页、7 道大题，卷面未印分值；官方答案未公开，所有参考解答均为本站自撰并已用穷举脚本验算。',
      items: [
        '**考点分布**：一 = 1.1／3.2／3.3（度、二分、欧拉）；二 = 2.2、4.2、5.1、5.2、8.1、8.2、9.1、9.2、10.1（$F_n$ 全套参数）；三 = 5.1、8.1（$K_n$ 的三个边参数）；四 = 5.1、8.1、8.2（二分图最大点独立集）；五 = 6.1、6.2、6.4（Steiner 树近似）；六、七 = 1.3 加群论补充。',
        '**记号判据**：本章按试卷习惯——边独立数写作 $\\nu$（教材 $\\alpha\'$）、边覆盖数写作 $\\rho$（教材 $\\beta\'$）、边支配数 $\\gamma\'$ 是最小极大匹配的大小；无孤立点时 $\\rho=|V|-\\nu$，恒有 $\\alpha+\\beta=|V|$，Vizing 定理给出 $\\Delta\\le\\chi\'\\le\\Delta+1$。',
        '**每题一句话结论**：一 $\\Delta=225$、非正则、二分、非欧拉；二 $|V|=2n+1$、$|E|=3n$、半径 $1$ 直径 $2$；三 $\\nu=\\gamma\'=\\lfloor n/2\\rfloor$、$\\rho=\\lceil n/2\\rceil$；四 $O(m\\sqrt{n})$ 且靠 König 定理证正确性；五 $O(k(m+n\\log n))$、近似比不优于 $\\frac{2(k-1)}{k}$；六 $|\\mathrm{Aut}(K_n)|=n!$；七 阶小于 6 的群全部交换。',
        '**易错点**：卷二半径是 $1$（中心离心率为 $1$）、直径才是 $2$，且 $\\alpha=n$、$\\beta=n+1$；卷三 $n=1$ 时 $K_1$ 有孤立点、$\\rho$ 无定义；卷四第 1 行必须是**最大**匹配而不只是极大匹配。',
        '**易错点**：卷五必须取 $v_1\\in S$，否则输出连可行解都不是；卷六阶 4 的群只有 $C_4$ 与 $C_2\\times C_2$；卷七阶 1、2、3、5 必循环、阶 4 两类都交换，所以不存在阶小于 6 的非交换群。',
      ],
    },
    {
      kind: 'callout',
      tone: 'tip',
      title: '这一页怎么用',
      items: [
        '第一步看「试卷结构」表，30 秒圈出自己不会的题号。',
        '第二步按「考点分布」回到讲义对应小节补概念，不要直接背答案。',
        '第三步进每题精讲，顺序固定：原题逐字转写 → 考点 → 参考解答 → 互动实验 → 练习 → 复习卡。',
        '卷面**没有印分值**，本站不编造分值；官方答案未公开，所有参考解答均为本站自撰，并已用穷举脚本逐条验算。',
        '原题部分逐字转写，不做任何改写；只有解答、实验、练习、复习卡是本站自撰（来源标注为「补充」或「原创」）。',
      ],
    },
    {
      kind: 'heading',
      level: 3,
      text: '试卷结构',
      anchor: 'exam-2024-0-structure',
    },
    {
      kind: 'table',
      caption: '问题求解（三）(2024 秋) 期末 · 授课教师 程龚 · 卷面未印分值',
      headers: ['题号', '题目要点', '小问数', '涉及讲义', '精讲'],
      rows: [
        ['一', '15×15 五子棋状态图：最大度、是否正则／二分／欧拉', '2', '1.1、3.2、3.3', '[[exam-2024-1|第一题]]'],
        ['二', '$F_n$（$n$ 个 $C_3$ 共点）的全套参数，外加平面图、对偶图与删点完美匹配', '9', '2.2、4.1、5.1、5.2、8.1、8.2、9.1、9.2、10.1', '[[exam-2024-2|第二题]]'],
        ['三', '完全图 $K_n$ 的边独立数、边覆盖数、边支配数', '3', '5.1、8.2', '[[exam-2024-3|第三题]]'],
        ['四', '二分图最大点独立集算法：分析复杂度、证明正确性', '2', '5.1、8.1、8.2', '[[exam-2024-4|第四题]]'],
        ['五', 'Steiner 树近似算法：正例、反例、复杂度、近似比下界', '4', '6.1、6.2、6.4', '[[exam-2024-5|第五题]]'],
        ['六', '自同构群：成群、是否循环、$K_n$ 的群阶、群阶 2／4／8 是否可实现', '6', '1.3 + 群论补充', '[[exam-2024-6|第六题]]'],
        ['七', '是否存在阶小于 6 的非交换群', '1', '群论补充', '[[exam-2024-7|第七题]]'],
      ],
      source: EXAM('整卷'),
    },
    {
      kind: 'callout',
      tone: 'intuition',
      title: '记号对照：教材记号与本章记号',
      items: [
        '边独立数：教材记作 $\\alpha\'$，本章按试卷习惯写作 $\\nu$（最大匹配的大小）。',
        '边覆盖数：教材记作 $\\beta\'$，本章写作 $\\rho$；无孤立点时 $\\rho=|V|-\\nu$。',
        '边支配数 $\\gamma\'$：最小极大匹配的大小（注意是「极大」不是「最大」）。',
        '点独立数 $\\alpha$、点覆盖数 $\\beta$、点支配数 $\\gamma$；恒有 $\\alpha+\\beta=|V|$。',
        '边色数 $\\chi\'$、点色数 $\\chi$；Vizing 定理给出 $\\Delta\\le\\chi\'\\le\\Delta+1$。',
      ],
    },
    {
      kind: 'heading',
      level: 3,
      text: '考点分布：按讲义小节反查',
      anchor: 'exam-2024-0-map',
    },
    {
      kind: 'table',
      caption: '每道题考到哪些讲义小节（链接直达对应小节）',
      headers: ['讲义小节', '出现在', '本卷考到的要点'],
      rows: [
        ['[[sec-1-1|1.1 图的定义]]', '一、二', '度、度序列、最大度 $\\Delta$、正则图、握手定理'],
        ['[[sec-1-3|1.3 图的关系]]', '六、七', '同构与自同构（保邻接的双射）'],
        ['[[sec-2-2|2.2 割点和割边]]', '二', '中心是割点，这决定了周长'],
        ['[[sec-3-2|3.2 二分图]]', '一', '按「已落子数的奇偶性」二染色'],
        ['[[sec-3-3|3.3 欧拉图]]', '一', '判定条件：连通且所有顶点度为偶数'],
        ['[[sec-5-1|5.1 匹配和最大匹配]]', '二、三、四', '边独立数、增广路、$M$ 交替路、极大与最大匹配的区别'],
        ['[[sec-5-2|5.2 完美匹配]]', '二', '第 (9) 问：$\\forall v$，$F_n-v$ 是否有完美匹配'],
        ['[[sec-6-1|6.1 赋权图和距离]]', '五', '多源 Dijkstra（把已接入顶点同时作起点）'],
        ['[[sec-6-2|6.2 最小生成树]]', '五', 'Steiner 树允许使用非终端顶点，与生成树的区别'],
        ['[[sec-6-4|6.4 赋权哈密尔顿图]]', '五', '近似算法与近似比，以及构造最劣实例证明下界'],
        ['[[sec-4-2|4.2 割集和连通度]]', '二', '点连通度 $\\kappa$、边连通度 $\\kappa\'$ 与 $\\kappa\\le\\kappa\'\\le\\delta$'],
        ['[[sec-8-1|8.1 边的独立、覆盖和支配]]', '二、三', '边独立数、边覆盖数、边支配数'],
        [
          '[[sec-8-2|8.2 顶点的独立、覆盖和支配]]',
          '二、四',
          '点独立数 $\\alpha=|V|-\\beta$、点覆盖数、点支配数，以及 König 定理 $\\nu=\\beta$',
        ],
        ['[[sec-9-1|9.1 边的染色]]／[[sec-9-2|9.2 顶点的染色]]', '二', '点色数 $\\chi$、边色数 $\\chi\'$ 与 Vizing 定理'],
        ['[[sec-10-1|10.1 可平面图]]', '二', '欧拉公式、对偶图（面 $\\leftrightarrow$ 点、割边 $\\leftrightarrow$ 自环）'],
        ['群论补充（课堂内容，本站在第六、七题内讲）', '六、七', '群的定义与阶、循环群与循环子群、Lagrange 定理、阶 4 的分类'],
      ],
      source: SUP,
    },
    {
      kind: 'heading',
      level: 3,
      text: '每题一句话结论',
      anchor: 'exam-2024-0-answers',
    },
    {
      kind: 'list',
      ordered: true,
      items: [
        '一：最大度 $\\Delta=225$（空盘），不是正则图，是二分图，不是欧拉图。见 [[exam-2024-1|第一题精讲]]。',
        '二：$|V|=2n+1$、$|E|=3n$、围长 = 周长 = 3、半径 1、直径 2；$\\nu=\\gamma\'=n$、$\\rho=\\beta=n+1$、$\\alpha=n$、$\\gamma=1$；$\\chi=3$、$\\chi\'=2n$（$n\\ge2$）。见 [[exam-2024-2|第二题精讲]]。',
        '三：$\\nu(K_n)=\\lfloor n/2\\rfloor$、$\\rho(K_n)=\\lceil n/2\\rceil$（$n\\ge2$）、$\\gamma\'(K_n)=\\lfloor n/2\\rfloor$。见 [[exam-2024-3|第三题精讲]]。',
        '四：复杂度由最大匹配主导，二部图用 Hopcroft–Karp 为 $O(m\\sqrt{n})$；正确性靠「$Z\\cap Y$ 全被饱和，否则就是增广路」与 König 定理。见 [[exam-2024-4|第四题精讲]]。',
        '五：复杂度 $O(k(m+n\\log n))$；必须取 $v_1\\in S$；最劣近似比不优于 $\\frac{2(k-1)}{k}$。见 [[exam-2024-5|第五题精讲]]。',
        '六：自同构在复合下成群；「非循环但含循环子群」存在（$C_4$ 加两个对角叶子，$\\mathrm{Aut}\\cong C_2\\times C_2$）；$|\\mathrm{Aut}(K_n)|=n!$；群阶 2（$P_4$）、4、8（$C_4$，$\\mathrm{Aut}\\cong D_4$）都可实现。见 [[exam-2024-6|第六题精讲]]。',
        '七：不存在——阶小于 6 的群全部交换，最小非交换群是 $S_3$（阶 6）。见 [[exam-2024-7|第七题精讲]]。',
      ],
      source: SUP,
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: '这份卷子最容易失分的地方',
      items: [
        '卷二：半径是 1 不是 2——中心的离心率是 1，直径才是 2；点独立数 $\\alpha=n$、点覆盖数 $\\beta=n+1$，因为叶子之间有边，全叶子不是独立集，$\\{c\\}$ 也覆盖不了 $a_ib_i$。',
        '卷二第 (9) 问：删掉中心 $c$ 后是 $n$ 条独立的 $K_2$，有完美匹配；删掉某个叶子后必须重新配对，不能一句「显然」带过。',
        '卷三：$n=1$ 时 $K_1$ 有孤立点，没有边覆盖，$\\rho$ 无定义；$n\\ge2$ 才有 $\\rho=\\lceil n/2\\rceil$。完全图里极大匹配自动是最大匹配，所以 $\\gamma\'=\\nu$。',
        '卷四：第 1 行必须拿到**最大**匹配而不只是极大匹配；$Z\\cap Y$ 必须全部被 $M$ 饱和，否则就存在增广路，与最大性矛盾。',
        '卷五：伪代码第 1 行写的是「任取 $G$ 中一点 $v_1$」，但只有取 $v_1\\in S$ 才能保证输出包含全部终端；近似比下界用「星边权 1 + 终端间边权 $2-\\varepsilon$」构造。',
        '卷六：阶 4 的群只有 $C_4$ 与 $C_2\\times C_2$ 两类；$\\mathrm{Aut}(C_4)\\cong D_4$ 阶 8，非循环但含 4 阶循环子群。',
        '卷七：阶 1、2、3、5 是素数阶或平凡群，必循环；阶 4 只有两类且都交换；所以阶小于 6 没有非交换群。',
      ],
    },
    {
      kind: 'heading',
      level: 3,
      text: '按考点打包的四条复习路线',
      anchor: 'exam-2024-0-routes',
    },
    {
      kind: 'list',
      items: [
        '**路线 A（参数计算）**：1.1 度 → 5.1 匹配 → 8.1／8.2 独立·覆盖·支配 → 9.1／9.2 染色 → 卷二、卷三。适合先把「数得出来」的结论练熟。',
        '**路线 B（算法与证明）**：5.1 增广路与交替路 → 8.2 König 定理 → 卷四；6.1 多源 Dijkstra → 6.4 近似比 → 卷五。适合练「写复杂度 + 写正确性」。',
        '**路线 C（结构与群）**：1.3 同构与自同构 → 群论补充 → 卷六、卷七。适合把群论与图论接起来。',
        '**路线 D（连通与平面）**：2.2 割点 → 4.2 割集和连通度 → 10.1 平面图与对偶 → 卷二第 (3)(4)(8) 问。',
      ],
      source: SUP,
    },
    {
      kind: 'cards',
      cards: [
        {
          id: 'card-2024-0-1',
          front: '2024 秋期末卷的七道大题各考什么？',
          back: '一 = 1.1／3.2／3.3（度、正则性、二分性、欧拉性，建模成 $15\\times15$ 五子棋状态图）；二 = 2.2、4.2、5.1、5.2、8.1、8.2、9.1、9.2、10.1（友谊图 $F_n$ 的全套参数与对偶）；三 = 5.1、8.1（$K_n$ 的 $\\nu$、$\\rho$、$\\gamma\'$）；四 = 5.1、8.1、8.2（二分图最大点独立集伪代码的复杂度与正确性）；五 = 6.1、6.2、6.4（Steiner 树近似算法的正例、反例、复杂度与近似比）；六、七 = 1.3 加群论补充（自同构群、阶小于 6 的非交换群）。',
          oneLine: '卷面 2 页 7 题、未印分值；主线是参数计算、算法证明、结构与群。',
          tags: ['整卷', '考点'],
        },
        {
          id: 'card-2024-0-2',
          front: '本卷的记号与教材有什么不同？常用的换算式有哪些？',
          back: '卷面把边独立数写作 $\\nu$（教材 $\\alpha\'$）、边覆盖数写作 $\\rho$（教材 $\\beta\'$），边支配数 $\\gamma\'$ 是最小极大匹配的大小；无孤立点时 $\\rho=|V|-\\nu$；恒有 $\\alpha+\\beta=|V|$；$\\kappa\\le\\kappa\'\\le\\delta$；Vizing 定理给出 $\\Delta\\le\\chi\'\\le\\Delta+1$。',
          oneLine: '卷面 ν/ρ 对教材 α′/β′；ρ=|V|−ν 只在无孤立点时成立。',
          tags: ['整卷', '记号'],
        },
        {
          id: 'card-2024-0-3',
          front: '这份卷子最容易失分的地方有哪些？',
          back: '① 卷二半径是 1、直径才是 2，且 $\\alpha=n$、$\\beta=n+1$（叶子之间有边，全叶子不是独立集）；② 卷二第 (9) 问删掉叶子后必须显式重新配对；③ 卷三 $n=1$ 时 $K_1$ 有孤立点、$\\rho$ 无定义；④ 卷四第 1 行必须是最大匹配，且 $Z\\cap Y$ 全被饱和；⑤ 卷五必须取 $v_1\\in S$；⑥ 卷六阶 4 的群只有 $C_4$ 与 $C_2\\times C_2$；⑦ 卷七阶 1、2、3、5 必循环、阶 4 两类都交换。',
          oneLine: '半径与直径、ρ 无定义、最大匹配、v_1∈S、阶 4 分两类，是高频失分点。',
          tags: ['整卷', '易错点'],
        },
      ],
    },
  ],
  labs: [],
  exercises: [],
  cards: ['card-2024-0-1', 'card-2024-0-2', 'card-2024-0-3'],
  requires: ['sec-1-1', 'sec-1-3', 'sec-2-2', 'sec-3-2', 'sec-3-3', 'sec-5-1', 'sec-5-2', 'sec-6-1', 'sec-6-2', 'sec-6-4'],
  usedBy: [],
  terms: [
    { zh: '整卷审阅', en: 'paper overview' },
    { zh: '考点分布', en: 'topic coverage' },
  ],
};

// ---------------------------------------------------------------------------
// 第一题
// ---------------------------------------------------------------------------

const sec1: Section = {
  id: 'exam-2024-1',
  chapter: 11,
  number: '一',
  title: '五子棋状态图：度、正则性、二分性与欧拉性',
  page: 1,
  blocks: [
    {
      kind: 'callout',
      tone: 'tip',
      title: '考点速览',
      text: '这一题是「状态为点、差一步为边」的标准建模题：第 (1) 问算最大度，第 (2) 问连判正则、二分、欧拉三条。',
      items: [
        '**判据 1**：一个状态的度 = 该状态下的空格数 = $225-(\\text{已落子数})$，最大度在空盘处取到，等于 $225$。',
        '**判据 2**：不是正则图——度随状态变化（空盘 $225$、已落一子 $224$、满盘 $0$），举两个不同度的状态就够了。',
        '**判据 3**：是二分图——每条边恰好差一枚棋子，按「已落子数的奇偶性」二染色（等价于「轮到黑方还是白方走」），每条边都横跨两侧。',
        '**判据 4**：不是欧拉图——欧拉图要求连通且所有顶点度为偶数，而空盘度 $225$、只剩一格的状态度 $1$ 都是奇数。',
        '**易错点**：度是「空格数」不是「格数」；否定正则图不必去枚举全部 $226$ 种度数；判否欧拉图抓到奇度顶点即可、不必再查连通性；二染色分的是状态（已落子数奇偶），与黑子白子无关。',
      ],
    },
    {
      kind: 'heading',
      level: 3,
      text: '原题（逐字转写）',
      anchor: 'exam-2024-1-exam',
    },
    {
      kind: 'p',
      text: '在 15 × 15 的盘面上玩五子棋，黑方先手。建图如下：点集为所有可能状态，所有差一步的状态之间连边。',
      source: EXAM('一'),
    },
    {
      kind: 'list',
      ordered: true,
      items: ['这个图的最大度是？', '这个图是否是正则图？是否是二分图？是否是欧拉图？'],
      source: EXAM('一'),
    },
    {
      kind: 'heading',
      level: 3,
      text: '考点',
      anchor: 'exam-2024-1-points',
    },
    {
      kind: 'list',
      items: [
        '[[sec-1-1|1.1 图的定义]]：度、度序列、最大度 $\\Delta$、正则图，以及定理 1.1（握手定理）。',
        '[[sec-3-2|3.2 二分图]]：找一种二染色，使每条边都横跨两侧（这里是「已落子数的奇偶性」）。',
        '[[sec-3-3|3.3 欧拉图]]：判定条件是「连通且所有顶点的度都是偶数」。',
      ],
      source: SUP,
    },
    {
      kind: 'heading',
      level: 3,
      text: '思路',
      anchor: 'exam-2024-1-idea',
    },
    {
      kind: 'p',
      text: '先想清楚「一步」是什么：从一个状态出发能走到哪些状态？只能是在某个空格上落一枚自己的棋子，所以一个状态的度就是该状态下的空格数，最大度在空盘处取到。正则性看「度是否随状态变化」；二分性去找一个「每走一步就翻转」的二值标签（已落子数的奇偶性）；欧拉性直接套判定条件，抓一个奇度顶点即可。',
      source: SUP,
    },
    {
      kind: 'heading',
      level: 3,
      text: '参考解答（本站自撰）',
      anchor: 'exam-2024-1-sol',
    },
    {
      kind: 'p',
      text: '把「一步」理解为：轮到走的一方在某个空格上落一枚自己的棋子。于是从一个状态出发，可走的一步恰好是「在每个空格上落子」，所以**一个状态的度 = 该状态下空格的个数** = $225 - (\\text{已落子数})$。',
      source: SUP,
    },
    {
      kind: 'list',
      ordered: true,
      items: [
        '**最大度是 $225$。** 空盘是一个合法状态（黑方先手，第一步还没走），它的度是 $225$；任何状态每走一步都要占掉一个空格，所以度不会超过 $225$。',
        '**不是正则图。** 度随状态变化：空盘 $225$、已落一子 $224$、……、只剩一个空格 $1$、满盘 $0$，不可能所有顶点同度。',
        '**是二分图。** 把状态按「已落子数的奇偶性」分成两类。一条边连接的两个状态恰好差一步，也就是恰好差一枚棋子，所以已落子数相差 $1$、奇偶性翻转，每条边都横跨两类。',
        '**不是欧拉图。** 欧拉图要求连通且所有顶点的度都是偶数。这里空盘状态的度是 $225$（奇数），只剩一个空格的状态度是 $1$（奇数），条件不成立。',
      ],
      source: SUP,
    },
    {
      kind: 'formula',
      tex: 'd(s)=225-|\\text{已落子数}|,\\qquad \\Delta=225',
      label: '状态图的度与最大度',
      source: SUP,
    },
    {
      kind: 'callout',
      tone: 'tip',
      title: '为什么奇偶性就是二分结构',
      text: '也可以把两类状态读成「轮到黑方走」和「轮到白方走」：黑方落一子后轮到白方，白方落一子后轮到黑方，所以每条边都连接「黑方回合」与「白方回合」的状态。这正是二分图的定义。',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: '易错点',
      items: [
        '**度是「空格数」不是「格数」**：已落一子的状态度是 $224$、满盘度是 $0$，所以最大度只在空盘处取到，等于 $225$。',
        '**否定正则图只需两个不同度的状态**：空盘 $225$ 与满盘 $0$ 就够了，不必去枚举全部 $226$ 种度数。',
        '**欧拉图要「连通 + 全为偶度」**：空盘度 $225$、只剩一格的状态度 $1$ 都是奇数，直接判否，不必再检查连通性。',
        '**二分图分的是状态不是棋子颜色**：二染色依据是「已落子数的奇偶性」，与黑子白子无关。',
      ],
    },
    {
      kind: 'lab',
      lab: {
        id: 'lab-2024-1-board',
        kind: 'custom',
        title: '① 状态图：空盘度最大，奇偶分层成二分图',
        question:
          '下面这张图是 1×2 盘面（两个格子）的状态图：黑方先手、双方轮流落子，5 个状态分别是空盘、黑 1、黑 2、黑 1 白 2、黑 2 白 1，差一步的两个状态之间连边。空盘的度是 2（两个空格），落了一子的状态度是 1，落满的状态度是 0——度随状态变化，所以不是正则图；把状态按已落子数的奇偶性染色，两侧之间才有边，所以是二分图。切换到更大的盘面继续观察。',
        graph: G_STATE_1X2,
        allowed: ALLOWED,
        start: '∅',
        params: { component: 'board-states', sizes: [2, 3] },
        source: ORI,
      },
    },
    {
      kind: 'heading',
      level: 3,
      text: '本节练习',
      anchor: 'exam-2024-1-ex',
    },
    {
      kind: 'exercise',
      exercise: {
        id: 'ex-2024-1-a',
        kind: 'transfer',
        level: 1,
        prompt: '把盘面换成 9 × 9（围棋），按同样的方式建状态图。这张状态图的最大度是多少？请输入一个整数。',
        validator: 'number',
        validatorParams: { expect: 81 },
        answer: '81',
        hints: ['度 = 空格数。', '哪个状态的空格最多？'],
        solution: '最大度在空盘处取到，等于盘面格数 $9 \\times 9 = 81$。',
        source: ORI,
      },
    },
    {
      kind: 'exercise',
      exercise: {
        id: 'ex-2024-1-b',
        kind: 'understand',
        level: 2,
        prompt: '关于 15 × 15 五子棋状态图，下列哪些说法正确？（可多选）',
        multi: true,
        options: [
          {
            text: '每个状态的度等于该状态下的空格数',
            correct: true,
            explain: '正确：每一步只能落在一个空格上，所以度 = 空格数。',
          },
          {
            text: '状态图是二分图',
            correct: true,
            explain: '正确：按已落子数的奇偶性二染色，每条边都跨侧。',
          },
          {
            text: '状态图是欧拉图',
            correct: false,
            explain: '不正确：空盘状态的度是 225，是奇数，而欧拉图要求所有顶点的度都是偶数。',
          },
          {
            text: '落满 225 枚棋子的状态，其度为 0',
            correct: true,
            explain: '正确：没有空格就没有可走的下一步，度为 0。',
          },
        ],
        hints: ['先问「一步」有几种走法。', '再问欧拉图对度数的要求。'],
        solution: '正确的是第一、二、四条。度 = 空格数；奇偶性给出二分结构；满盘度为 0；因为存在奇数度的顶点（空盘 225、剩一格 1），所以不是欧拉图。',
        source: ORI,
      },
    },
    {
      kind: 'exercise',
      exercise: {
        id: 'ex-2024-1-c',
        kind: 'derive',
        level: 2,
        prompt: '下图是 1×2 盘面的状态图。请写出一个二分划分的一侧（把该侧的所有顶点标签用空格隔开输入，例如：∅ 黑1）。',
        graph: G_STATE_1X2,
        validator: 'bipartite-side',
        answer: '∅ 黑1白2 黑2白1',
        hints: ['一侧内部不能有边。', '空盘与「落了一子」的状态分属两侧。'],
        solution:
          '一种取法是把「已落子数为偶数」的状态放在一侧：∅、黑1白2、黑2白1，另一侧是 黑1、黑2。校验器只要求每条边都横跨两侧，所以写成另一侧也对。',
        source: ORI,
      },
    },
    {
      kind: 'heading',
      level: 3,
      text: '复习卡',
      anchor: 'exam-2024-1-cards',
    },
    {
      kind: 'cards',
      cards: [
        {
          id: 'card-2024-1-1',
          front: '在「状态为点、差一步为边」的图里，一个状态的度等于什么？',
          back: '等于该状态下的空格数：每一步只能落在一个空格上。所以 $15 \\times 15$ 盘面的最大度是空盘处的 $225$。',
          oneLine: '度 = 空格数，最大度在空盘处取到。',
          tags: ['度', '状态图'],
        },
        {
          id: 'card-2024-1-2',
          front: '为什么这类状态图一定是二分图？',
          back: '每条边恰好多一枚棋子，所以已落子数的奇偶性沿每条边翻转；按奇偶性把顶点分成两类，每条边都横跨两类。',
          oneLine: '奇偶性翻转 $\\Rightarrow$ 二染色可行 $\\Rightarrow$ 二分图。',
          tags: ['二分图', '奇偶性'],
        },
        {
          id: 'card-2024-1-3',
          front: '欧拉图的判定条件是什么？这张状态图为什么不是欧拉图？',
          back: '连通且所有顶点的度都是偶数。状态图里空盘的度是 $225$、只剩一格的状态度是 $1$，都是奇数，所以不是欧拉图。',
          oneLine: '有一个奇度顶点就够了：空盘度 225 是奇数。',
          tags: ['欧拉图', '易错'],
        },
      ],
    },
  ],
  labs: ['lab-2024-1-board'],
  exercises: ['ex-2024-1-a', 'ex-2024-1-b', 'ex-2024-1-c'],
  cards: ['card-2024-1-1', 'card-2024-1-2', 'card-2024-1-3'],
  requires: ['sec-1-1', 'sec-3-2', 'sec-3-3'],
  usedBy: [],
  terms: [
    { zh: '状态图', en: 'state graph' },
    { zh: '度', en: 'degree' },
    { zh: '最大度', en: 'maximum degree', aliases: ['Δ'] },
    { zh: '正则图', en: 'regular graph' },
    { zh: '二分图', en: 'bipartite graph' },
    { zh: '欧拉图', en: 'Eulerian graph' },
  ],
};

// ---------------------------------------------------------------------------
// 第二题
// ---------------------------------------------------------------------------

const sec2: Section = {
  id: 'exam-2024-2',
  chapter: 11,
  number: '二',
  title: '友谊图（n 个三角形共用一个点）的全套参数',
  page: 1,
  blocks: [
    {
      kind: 'callout',
      tone: 'tip',
      title: '考点速览',
      text: '把 $F_n$ 读成「中心 $c$ + $n$ 个三角形」，九个量几乎都能由两条事实直接算：$c$ 与所有叶子相邻，且每个三角形的两个叶子之间有边。',
      items: [
        '**判据 1**：$|V|=2n+1$、$|E|=3n$；半径 $1$、直径 $2$（$n\\ge 2$）；围长 = 周长 = $3$——$c$ 是割点，任何圈都困在单个三角形里。',
        '**判据 2**：$\\kappa=1$（$n\\ge 2$，删 $c$ 即断开）、$\\kappa\'=2$（$\\delta=2$ 给出上界，删任意一条边仍连通），符合 $\\kappa\\le\\kappa\'\\le\\delta$；$n=1$ 时 $F_1=K_3$，半径 = 直径 = $1$、$\\kappa=2$、$\\chi\'=3$，通式里的「$n\\ge 2$」不能省。',
        '**判据 3**：$\\nu=n$（每个三角形至多出一条匹配边）、$\\rho=n+1$（无孤立点时 $\\rho=|V|-\\nu$）、$\\gamma\'=n$（$n$ 条叶–叶边构成最小极大匹配）；$\\alpha=n$、$\\beta=n+1$、$\\gamma=1$。',
        '**判据 4**：$\\chi=3$（含三角形）、$\\chi\'=2n=\\Delta$（$n\\ge 2$）；$F_3$ 有 $7$ 点 $9$ 边，由欧拉公式面数 $f=4$，对偶图 4 点 9 边、无自环、$f_0$ 与每个 $f_i$ 之间恰有 3 条平行边。',
        '**易错点**：别把 $F_n$ 当成星图 $K_{1,2n}$——$a_i$、$b_i$ 之间有边，所以 $\\alpha=n$ 不是 $2n$、$\\beta=n+1$ 不是 $1$；第 (9) 问删叶子时要显式写出「用 $cb_i$ 配对中心、其余三角形用叶–叶边 $a_jb_j$」的构造，不能「显然」带过。',
      ],
    },
    {
      kind: 'heading',
      level: 3,
      text: '原题（逐字转写）',
      anchor: 'exam-2024-2-exam',
    },
    {
      kind: 'p',
      text: '$n$ 个 $C_3$ 交于同一点形成的图记作 $F_n$，求 $F_n$ 的：',
      source: EXAM('二'),
    },
    {
      kind: 'list',
      ordered: true,
      items: [
        '点数、边数。',
        '半径、直径。',
        '围长、周长。',
        '点连通度、边连通度。',
        '边独立数、边覆盖数、边支配数。',
        '点独立数、点覆盖数、点支配数。',
        '边色数、点色数。',
        '画出 $F_3$ 的平面图、对偶图。',
        '证明或证伪：$\\forall v \\in V(F_n)$，$F_n - v$ 存在完美匹配。',
      ],
      source: EXAM('二'),
    },
    {
      kind: 'heading',
      level: 3,
      text: '考点',
      anchor: 'exam-2024-2-points',
    },
    {
      kind: 'list',
      items: [
        '[[sec-2-2|2.2 割点和割边]]：中心是割点，这决定了「周长」。',
        '[[sec-4-2|4.2 割集和连通度]]：点连通度 $\\kappa$、边连通度 $\\kappa\'$，以及 $\\kappa \\le \\kappa\' \\le \\delta$。',
        '[[sec-5-1|5.1 匹配和最大匹配]]：边独立数（教材记作 $\\alpha\'$，即最大匹配大小；本章也写作 $\\nu$）、极大匹配与最大匹配的区别。',
        '[[sec-5-2|5.2 完美匹配]]：第 (9) 问要证明删去任意一点后仍存在完美匹配。',
        '[[sec-8-2|8.2 顶点的独立、覆盖和支配]]：点独立数 $\\alpha$、点覆盖数 $\\beta$、点支配数 $\\gamma$，以及 $\\alpha + \\beta = |V|$。',
        '[[sec-8-1|8.1 边的独立、覆盖和支配]]：边独立数 $\\nu$、边覆盖数 $\\rho$、边支配数 $\\gamma\'$（最小极大匹配的大小），以及无孤立点时 $\\rho = |V| - \\nu$。',
        '[[sec-9-2|9.2 顶点的染色]]：点色数 $\\chi$。',
        '[[sec-9-1|9.1 边的染色]]：边色数 $\\chi\'$ 与 Vizing 定理 $\\Delta \\le \\chi\' \\le \\Delta + 1$。',
        '[[sec-10-1|10.1 可平面图]]：欧拉公式与对偶图（面 $\\leftrightarrow$ 点、边 $\\leftrightarrow$ 边、割边 $\\leftrightarrow$ 自环）。',
      ],
      source: SUP,
    },
    {
      kind: 'heading',
      level: 3,
      text: '思路',
      anchor: 'exam-2024-2-idea',
    },
    {
      kind: 'p',
      text: '把 $F_n$ 写成「中心 $c$ + $n$ 个三角形」，九个量几乎都能用两条事实直接算：$c$ 与所有叶子相邻，且每个三角形的两个叶子之间有边。点数边数按三角形个数数；半径直径看离心率；周长用「$c$ 是割点」把圈限制在单个三角形内；连通度看删 $c$ 与删一条边；六个集合参数先在单个三角形内部定界，再用 $\\alpha+\\beta=|V|$、$\\rho=|V|-\\nu$ 换算；染色数用「$c$ 的度最大」与「图含三角形」；对偶图先用欧拉公式数面。',
      source: SUP,
    },
    {
      kind: 'heading',
      level: 3,
      text: '参考解答（本站自撰）',
      anchor: 'exam-2024-2-sol',
    },
    {
      kind: 'p',
      text: '记公共点为 $c$，第 $i$ 个三角形的另外两个顶点为 $a_i$、$b_i$。于是 $V(F_n)=\\{c\\}\\cup\\{a_1,b_1,\\dots,a_n,b_n\\}$，$E(F_n)=\\{ca_i,\\ cb_i,\\ a_ib_i : 1\\le i\\le n\\}$。下面所有数值都按这个记号推。',
      source: SUP,
    },
    {
      kind: 'list',
      ordered: true,
      items: [
        '**点数 $2n+1$、边数 $3n$。** 中心 $c$ 加 $2n$ 个叶子；每个三角形贡献 3 条边，各三角形除 $c$ 外不共享顶点，所以边数是 $3n$。',
        '**半径 $1$、直径 $2$（$n\\ge 2$）；$n=1$ 时 $F_1=K_3$，半径与直径都是 $1$。** $c$ 与其余所有顶点相邻，所以 $ecc(c)=1$；任一叶子 $a_i$ 到另一个三角形的叶子 $a_j$ 必须经过 $c$，距离是 $2$，故 $ecc(a_i)=2$。离心率的最小值是 $1$、最大值是 $2$。',
        '**围长 $3$、周长 $3$。** 图里有三角形，围长是 $3$。$n\\ge 2$ 时 $c$ 是割点，删掉 $c$ 后各三角形互不连通，所以任何圈都只能落在某一个三角形内部（一个圈若经过两个三角形，就必须两次经过 $c$），因此最长的圈也只有 3 条边，周长是 $3$。',
        '**点连通度 $\\kappa=1$（$n\\ge 2$），$n=1$ 时 $\\kappa=2$；边连通度 $\\kappa\'=2$。** 删掉 $c$ 图就断开，所以 $\\kappa=1$；$F_1=K_3$ 删一个点仍连通、删两个点才断，故 $\\kappa=2$。最小度 $\\delta=2$ 给出 $\\kappa\'\\le 2$；而每条边都在一个三角形上，删掉任意一条边图仍连通（三角形去掉一条边仍是连通路，其余三角形经 $c$ 相连），所以 $\\kappa\'\\ge 2$，即 $\\kappa\'=2$。',
        '**边独立数 $\\nu=n$、边覆盖数 $\\rho=n+1$、边支配数 $\\gamma\'=n$。** 一个三角形里任意两条边都共享顶点，所以每个三角形至多给匹配贡献一条边，$\\nu\\le n$；取全部 $n$ 条叶–叶边 $a_ib_i$ 即达到 $n$。无孤立点时 $\\rho=|V|-\\nu=2n+1-n=n+1$。这 $n$ 条叶–叶边还是极大匹配（其余每条边都与本三角形的 $a_ib_i$ 相邻），故 $\\gamma\'\\le n$；反过来，若某个边支配集在第 $i$ 个三角形里一条边都没有，则 $a_ib_i$ 与集合中任何边都不相邻，矛盾，所以每个三角形至少出一条，$\\gamma\'\\ge n$。',
        '**点独立数 $\\alpha=n$、点覆盖数 $\\beta=n+1$、点支配数 $\\gamma=1$。** 独立集不能同时含 $c$ 与任何叶子；若不含 $c$，每个三角形里 $a_i$、$b_i$ 相邻、至多取一个，所以 $\\alpha\\le n$，取 $\\{a_1,\\dots,a_n\\}$ 达到 $n$。点覆盖必须覆盖每条 $a_ib_i$，所以每个三角形至少要选 $a_i$、$b_i$ 之一；若不选 $c$，则两个 $c$ 边 $ca_i$、$cb_i$ 都要靠 $a_i$、$b_i$ 覆盖，代价是 $2n$；选 $c$ 再加每三角形一个叶子，代价是 $n+1$，所以 $\\beta=n+1$。$\\{c\\}$ 支配所有顶点（每个叶子都与 $c$ 相邻），故 $\\gamma=1$。',
        '**边色数 $\\chi\'=2n$（$n\\ge 2$），$n=1$ 时 $\\chi\'=3$；点色数 $\\chi=3$。** 中心 $c$ 的度是 $2n$，它的关联边必须两两异色，所以 $\\chi\'\\ge 2n$；显式构造 $2n$ 色：把 $ca_i$ 染 $2i-1$、$cb_i$ 染 $2i$、$a_ib_i$ 染 $((2i)\\bmod 2n)+1$，三种颜色在 $a_i$、$b_i$ 处两两不同，$c$ 处的 $2n$ 条边也两两不同，故 $\\chi\'=2n$。图含三角形，所以 $\\chi\\ge 3$；给 $c$ 染 1、每个三角形的两个叶子分别染 2 和 3，即得 $\\chi=3$。',
        '**$F_3$ 的平面图与对偶图。** $F_3$ 有 $7$ 个顶点、$9$ 条边，由欧拉公式面数 $f=2-7+9=4$：三个三角形面 $f_1,f_2,f_3$ 加外部面 $f_0$。对偶图有 $4$ 个顶点、$9$ 条边；$F_3$ 没有割边，所以对偶图没有自环；三角形 $i$ 的 3 条边都分隔 $f_i$ 与 $f_0$，所以对偶图中 $f_0$ 与每个 $f_i$ 之间恰有 3 条平行边。',
        '**（9）为真。** 若删的是 $c$：$F_n-c$ 恰好是 $n$ 条互不相交的边 $a_ib_i$，本身就是完美匹配。若删的是某个叶子 $a_i$（所在三角形为 $c,a_i,b_i$）：用边 $cb_i$ 匹配 $c$ 与 $b_i$，其余 $n-1$ 个三角形各用叶–叶边 $a_jb_j$（$j\\ne i$），共 $n$ 条边、覆盖全部 $2n$ 个剩余顶点，是完美匹配。删 $b_i$ 同理。',
      ],
      source: SUP,
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: '两个容易答错的量',
      text: '① **半径不是 2**：半径是离心率的最小值，中心 $c$ 与所有点相邻、离心率为 $1$，所以半径是 $1$，直径才是 $2$。② **$\\alpha$ 不是 $2n$、$\\beta$ 不是 1**：每个三角形的两个非中心顶点 $a_i$、$b_i$ 之间有边，所以「全部叶子」不是独立集，$\\alpha=n$；同理 $\\{c\\}$ 覆盖不了边 $a_ib_i$，$\\beta=n+1$。把 $F_n$ 误当成星图 $K_{1,2n}$ 才会得到 $\\alpha=2n$、$\\beta=1$。',
    },
    {
      kind: 'table',
      caption: '友谊图的参数速查（数值列由穷举脚本验算）',
      headers: ['量', '通式', '$F_3$', '$F_4$'],
      rows: [
        ['点数', '$2n+1$', '7', '9'],
        ['边数', '$3n$', '9', '12'],
        ['半径', '$1$（$n\\ge 2$）', '1', '1'],
        ['直径', '$2$（$n\\ge 2$）', '2', '2'],
        ['围长', '$3$', '3', '3'],
        ['周长', '$3$', '3', '3'],
        ['点连通度 $\\kappa$', '$1$（$n\\ge 2$）', '1', '1'],
        ['边连通度 $\\kappa\'$', '$2$', '2', '2'],
        ['边独立数 $\\nu$', '$n$', '3', '4'],
        ['边覆盖数 $\\rho$', '$n+1$', '4', '5'],
        ['边支配数 $\\gamma\'$', '$n$', '3', '4'],
        ['点独立数 $\\alpha$', '$n$', '3', '4'],
        ['点覆盖数 $\\beta$', '$n+1$', '4', '5'],
        ['点支配数 $\\gamma$', '$1$', '1', '1'],
        ['边色数 $\\chi\'$', '$2n$（$n\\ge 2$）', '6', '8'],
        ['点色数 $\\chi$', '$3$', '3', '3'],
      ],
      source: SUP,
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: '易错点',
      items: [
        '**$n=1$ 要单独说**：$F_1=K_3$，半径 = 直径 = $1$、$\\kappa=2$、$\\chi\'=3$，通式里的「$n\\ge 2$」条件不能省。',
        '**边支配数 $\\gamma\'$ 是最小极大匹配**：$n$ 条叶–叶边 $a_ib_i$ 构成极大匹配，所以 $\\gamma\'=n$；别把它和边覆盖数 $\\rho=n+1$ 混掉。',
        '**对偶图要先数对面**：$F_3$ 有 $7$ 个点、$9$ 条边，欧拉公式给出 $f=4$（3 个三角形面 + 外部面），对偶图是 4 个点、9 条边，$f_0$ 与每个 $f_i$ 之间有 3 条平行边。',
        '**第 (9) 问删叶子时不能「显然」**：要显式写出「用 $cb_i$ 配对中心、其余三角形用叶–叶边 $a_jb_j$」的构造。',
      ],
    },
    {
      kind: 'figure',
      id: 'fig-2024-2-f3',
      caption: '三个三角形共用中心 c 的平面嵌入：面 f1、f2、f3 是三个三角形内部，f0 是外部面（含三角形之间的缝隙）。',
      graph: G_F3,
      marks: { vertices: { c: ['highlight'] } },
      source: SUP,
    },
    {
      kind: 'figure',
      id: 'fig-2024-2-dual',
      caption: '它的对偶图：4 个顶点（对应 4 个面）、9 条边。',
      graph: G_F3_DUAL,
      source: SUP,
      note: '图中画出的每条边代表 **3 条平行边**：三角形 $i$ 的 3 条边都分隔 $f_i$ 与外部面 $f_0$，所以对偶图里 $f_0$–$f_i$ 之间有 3 条平行边，合计 9 条。$F_3$ 没有割边，所以对偶图没有自环。',
    },
    {
      kind: 'lab',
      lab: {
        id: 'lab-2024-2-alpha',
        kind: 'set-select',
        title: '① 在 $F_3$ 上验证点独立数 $\\alpha = 3$',
        question: '点选一个最大的独立集。注意每个三角形的两个叶子 a_i、b_i 之间有边，所以每个三角形最多只能选一个叶子；选了 c 就一个叶子都不能选。',
        graph: G_F3,
        allowed: ALLOWED,
        params: { property: 'independent-set', goal: 'max' },
        source: ORI,
      },
    },
    {
      kind: 'lab',
      lab: {
        id: 'lab-2024-2-beta',
        kind: 'set-select',
        title: '② 在 $F_3$ 上验证点覆盖数 $\\beta = 4$',
        question: '点选一个最小的点覆盖。边 a_i b_i 不与 c 关联，所以光选 c 覆盖不了它。',
        graph: G_F3,
        allowed: ALLOWED,
        params: { property: 'vertex-cover', goal: 'min' },
        source: ORI,
      },
    },
    {
      kind: 'lab',
      lab: {
        id: 'lab-2024-2-gamma',
        kind: 'set-select',
        title: '③ 在 $F_3$ 上验证点支配数 $\\gamma = 1$',
        question: '点选一个最小的支配集。中心 c 与其余 6 个顶点都相邻。',
        graph: G_F3,
        allowed: ALLOWED,
        params: { property: 'dominating-set', goal: 'min' },
        source: ORI,
      },
    },
    {
      kind: 'lab',
      lab: {
        id: 'lab-2024-2-nu',
        kind: 'set-select',
        title: '④ 在 $F_3$ 上验证边独立数 $\\nu = 3$',
        question: '点选一个最大匹配。三角形里任意两条边共享顶点，所以每个三角形最多贡献一条边。',
        graph: G_F3,
        allowed: ALLOWED,
        params: { property: 'matching', goal: 'max' },
        source: ORI,
      },
    },
    {
      kind: 'lab',
      lab: {
        id: 'lab-2024-2-rho',
        kind: 'set-select',
        title: '⑤ 在 $F_3$ 上验证边覆盖数 $\\rho = 4$',
        question: '点选一个最小边覆盖：无孤立点时 ρ = |V| − ν = 7 − 3 = 4。',
        graph: G_F3,
        allowed: ALLOWED,
        params: { property: 'edge-cover', goal: 'min' },
        source: ORI,
      },
    },
    {
      kind: 'lab',
      lab: {
        id: 'lab-2024-2-kappa',
        kind: 'compare-runs',
        title: '⑥ 连通度：κ = 1 与 κ′ = 2 并排对照',
        question: '同一张 $F_3$ 上跑两个算法：点连通度给出 $\\kappa = 1$（最小点割是 $\\{c\\}$），边连通度给出 $\\kappa\' = 2$（最小边割是某个叶子的两条关联边）。',
        graph: G_F3,
        allowed: ALLOWED,
        params: { algorithms: ['vertex-connectivity', 'edge-connectivity'] },
        source: ORI,
      },
    },
    {
      kind: 'heading',
      level: 3,
      text: '本节练习',
      anchor: 'exam-2024-2-ex',
    },
    {
      kind: 'exercise',
      exercise: {
        id: 'ex-2024-2-a',
        kind: 'derive',
        level: 1,
        prompt: '在 $F_3$ 上删去中心 $c$，剩下几个连通分支？请输入一个整数。',
        graph: G_F3,
        validator: 'components-after-delete',
        validatorParams: { delete: ['c'] },
        answer: '3',
        hints: ['删掉 c 之后，剩下的边只有 a_i b_i。', '三个三角形各剩一条边。'],
        solution: '删掉 $c$ 后剩下 6 个顶点和 3 条互不相交的边 $a_1b_1$、$a_2b_2$、$a_3b_3$，所以是 3 个连通分支——这正是「$c$ 是割点」的含义。',
        source: ORI,
      },
    },
    {
      kind: 'exercise',
      exercise: {
        id: 'ex-2024-2-b',
        kind: 'transfer',
        level: 2,
        prompt: '下图是钻石图（两个三角形共用一条边，即 $K_4$ 去掉一条边）。它的边色数 $\\chi\'$ 是多少？请输入一个整数。',
        graph: G_DIAMOND,
        validator: 'number',
        validatorParams: { expect: 3 },
        answer: '3',
        hints: ['最大度 Δ = 3，所以 χ\' ≥ 3。', '试着给 5 条边染 3 种颜色，注意公共边两端各有一个三角形。'],
        solution: '$\\Delta=3$ 给出下界 3；取边 1–2 染 1、1–3 染 2、1–4 染 3、2–3 染 3、2–4 染 2，每个顶点处的三条边颜色两两不同，所以 $\\chi\'=3$。',
        source: ORI,
      },
    },
    {
      kind: 'exercise',
      exercise: {
        id: 'ex-2024-2-c',
        kind: 'transfer',
        level: 2,
        prompt: '下图是 $F_2$ 再在中心 c 上挂一个叶子 d。请写出这张图的全部割点（用空格隔开顶点标签）。',
        graph: G_F2_PENDANT,
        validator: 'cut-vertices',
        answer: 'c',
        hints: ['删掉 c 之后，d 和两个三角形分别怎么办？', '删掉 d 或某个叶子，图还连通吗？'],
        solution: '只有 $c$ 是割点：删掉 $c$ 后图分成 $\\{a_1,b_1\\}$、$\\{a_2,b_2\\}$、$\\{d\\}$ 三个分支；删掉 $d$ 剩下 $F_2$ 仍连通；删掉任一叶子，剩下的图仍通过 $c$ 连通。',
        source: ORI,
      },
    },
    {
      kind: 'heading',
      level: 3,
      text: '复习卡',
      anchor: 'exam-2024-2-cards',
    },
    {
      kind: 'cards',
      cards: [
        {
          id: 'card-2024-2-1',
          front: '$F_n$ 的点数、边数、围长、周长各是多少？',
          back: '点数 $2n+1$、边数 $3n$；围长 $3$、周长 $3$。中心 $c$ 是割点（$n\\ge 2$），任何圈都困在单个三角形里，所以最长的圈也只有 3 条边。',
          oneLine: '中心是割点 → 圈跨不过两个三角形 → 围长 = 周长 = 3。',
          tags: ['F_n', '周长', '割点'],
        },
        {
          id: 'card-2024-2-2',
          front: '$F_n$ 的匹配 / 覆盖 / 支配参数：$\\nu$、$\\rho$、$\\gamma\'$、$\\alpha$、$\\beta$、$\\gamma$。',
          back: '$\\nu=n$（每个三角形至多一条匹配边）、$\\rho=n+1$、$\\gamma\'=n$（叶–叶边构成最小极大匹配）；$\\alpha=n$、$\\beta=n+1$、$\\gamma=1$。',
          oneLine: '叶–叶边给出 ν = γ\' = n；中心给出 γ = 1，但覆盖不了 a_i b_i。',
          tags: ['F_n', '匹配', '覆盖', '支配'],
        },
        {
          id: 'card-2024-2-3',
          front: '$F_n$ 的染色数是多少？$F_3$ 的对偶图长什么样？',
          back: '点色数 $\\chi=3$（含三角形）；边色数 $\\chi\'=\\Delta=2n$（$n\\ge 2$，$n=1$ 时为 3）。F_3 有 7 点 9 边 4 个面，对偶图 4 点 9 边、无自环、含 3 组平行边。',
          oneLine: '$\\chi = 3$，$\\chi\' = 2n$；$F_3$ 的对偶是「一个中心 + 3 组三重边」。',
          tags: ['F_n', '染色', '对偶图'],
        },
      ],
    },
  ],
  labs: [
    'lab-2024-2-alpha',
    'lab-2024-2-beta',
    'lab-2024-2-gamma',
    'lab-2024-2-nu',
    'lab-2024-2-rho',
    'lab-2024-2-kappa',
  ],
  exercises: ['ex-2024-2-a', 'ex-2024-2-b', 'ex-2024-2-c'],
  cards: ['card-2024-2-1', 'card-2024-2-2', 'card-2024-2-3'],
  requires: ['sec-2-2', 'sec-4-1', 'sec-5-1', 'sec-5-2', 'sec-8-1', 'sec-8-2', 'sec-9-1', 'sec-9-2', 'sec-10-1'],
  usedBy: [],
  terms: [
    { zh: '友谊图', en: 'friendship graph', aliases: ['F_n', '风车图'] },
    { zh: '半径', en: 'radius' },
    { zh: '直径', en: 'diameter' },
    { zh: '离心率', en: 'eccentricity' },
    { zh: '围长', en: 'girth' },
    { zh: '周长', en: 'circumference' },
    { zh: '点连通度', en: 'vertex connectivity', aliases: ['κ'] },
    { zh: '边连通度', en: 'edge connectivity', aliases: ['κ′', 'λ'] },
    { zh: '边独立数', en: 'edge independence number', aliases: ['匹配数', 'ν', "α'"] },
    { zh: '边覆盖数', en: 'edge covering number', aliases: ['ρ'] },
    { zh: '边支配数', en: 'edge domination number', aliases: ["γ'"] },
    { zh: '点独立数', en: 'independence number', aliases: ['α'] },
    { zh: '点覆盖数', en: 'vertex covering number', aliases: ['β'] },
    { zh: '点支配数', en: 'domination number', aliases: ['γ'] },
    { zh: '边色数', en: 'edge chromatic number', aliases: ["χ'", '边染色数'] },
    { zh: '点色数', en: 'chromatic number', aliases: ['χ'] },
    { zh: '对偶图', en: 'dual graph' },
    { zh: '完美匹配', en: 'perfect matching' },
  ],
};

// ---------------------------------------------------------------------------
// 第三题
// ---------------------------------------------------------------------------

const sec3: Section = {
  id: 'exam-2024-3',
  chapter: 11,
  number: '三',
  title: '完全图的边独立数、边覆盖数、边支配数',
  page: 1,
  blocks: [
    {
      kind: 'callout',
      tone: 'tip',
      title: '考点速览',
      text: '三个量都是「先定界、再构造」：$\\nu$ 用「每条边占两个顶点」定上界，$\\rho$ 套无孤立点时的换算式，$\\gamma\'$ 靠 $K_n$ 的结构。',
      items: [
        '**判据 1**：$\\nu(K_n)=\\lfloor n/2\\rfloor$——匹配里每条边占用两个不同顶点给出上界，顺序配对 $(1,2),(3,4),\\dots$ 达到。',
        '**判据 2**：$\\rho(K_n)=\\lceil n/2\\rceil$（$n\\ge 2$）——无孤立点时 $\\rho=|V|-\\nu=n-\\lfloor n/2\\rfloor$。',
        '**判据 3**：$\\gamma\'(K_n)=\\lfloor n/2\\rfloor$——若匹配 $M$ 留下两个未饱和顶点 $u$、$v$，边 $uv$ 与 $M$ 中任何边都不相邻、$M$ 还能再加一条，所以 $K_n$ 的极大匹配自动是最大匹配，$\\gamma\'=\\nu$。',
        '**易错点**：$n=1$ 时 $K_1$ 有孤立点、不存在边覆盖，$\\rho$ 无定义，换算式 $\\rho=|V|-\\nu$ 只在无孤立点时成立。',
        '**易错点**：$\\gamma\'\\le\\nu$ 恒成立（任何极大匹配都是匹配），$\\gamma\'=\\nu$ 只是 $K_n$ 这类「极大匹配自动最大」的图的特殊现象，不要写成恒等式；$n$ 为奇数时 $\\nu$ 向下取整、$\\rho$ 向上取整，两者差 $1$。',
      ],
    },
    {
      kind: 'heading',
      level: 3,
      text: '原题（逐字转写）',
      anchor: 'exam-2024-3-exam',
    },
    {
      kind: 'p',
      text: '计算完全图 $K_n$ 的：',
      source: EXAM('三'),
    },
    {
      kind: 'list',
      ordered: true,
      items: ['边独立数。', '边覆盖数。', '边支配数。'],
      source: EXAM('三'),
    },
    {
      kind: 'heading',
      level: 3,
      text: '考点',
      anchor: 'exam-2024-3-points',
    },
    {
      kind: 'list',
      items: [
        '[[sec-5-1|5.1 匹配和最大匹配]]：边独立数（教材记作 $\\alpha\'$）就是最大匹配的大小，$\\nu(K_n)=\\lfloor n/2\\rfloor$。',
        '[[sec-8-1|8.1 边的独立、覆盖和支配]]：无孤立点时 $\\rho=|V|-\\nu$，于是 $\\rho(K_n)=\\lceil n/2\\rceil$（$n\\ge 2$）；边支配数 $\\gamma\'$ 是最小极大匹配的大小，而 $K_n$ 里极大匹配自动是最大匹配。',
      ],
      source: SUP,
    },
    {
      kind: 'heading',
      level: 3,
      text: '思路',
      anchor: 'exam-2024-3-idea',
    },
    {
      kind: 'p',
      text: '三个量都是「先定界、再构造」：$\\nu$ 用「每条边占两个顶点」定上界，再用 $(1,2),(3,4),\\dots$ 达到；$\\rho$ 直接套无孤立点时的换算式 $\\rho=|V|-\\nu$；$\\gamma\'$ 的关键在 $K_n$ 的结构——只要还剩两个未饱和顶点，它们之间的那条边就与匹配不相邻，所以极大匹配自动饱和到只剩至多一个顶点，于是 $\\gamma\'=\\nu$。',
      source: SUP,
    },
    {
      kind: 'heading',
      level: 3,
      text: '参考解答（本站自撰）',
      anchor: 'exam-2024-3-sol',
    },
    {
      kind: 'list',
      ordered: true,
      items: [
        '**边独立数 $\\nu(K_n)=\\lfloor n/2\\rfloor$。** 匹配里每条边占用两个不同顶点，所以至多 $\\lfloor n/2\\rfloor$ 条；把顶点编号 $1,\\dots,n$，取 $(1,2),(3,4),\\dots$ 即可达到这个下界。',
        '**边覆盖数 $\\rho(K_n)=\\lceil n/2\\rceil$（$n\\ge 2$）。** 无孤立点时 $\\rho=|V|-\\nu=n-\\lfloor n/2\\rfloor=\\lceil n/2\\rceil$。$n=1$ 时 $K_1$ 有孤立点，不存在边覆盖。',
        '**边支配数 $\\gamma\'(K_n)=\\lfloor n/2\\rfloor$。** 在 $K_n$ 中，若匹配 $M$ 留下两个未饱和顶点 $u$、$v$，则边 $uv$ 与 $M$ 中任何边都不相邻，$M$ 还能再加一条边——所以 $K_n$ 的每个极大匹配都饱和了除至多一个顶点以外的所有顶点，大小恰为 $\\lfloor n/2\\rfloor$。而最大匹配本身是极大匹配，故 $\\gamma\'=\\nu=\\lfloor n/2\\rfloor$。',
      ],
      source: SUP,
    },
    {
      kind: 'table',
      caption: '完全图的三个边参数（数值由穷举脚本验算）',
      headers: ['$n$', '$\\nu$', '$\\rho$', "$\\gamma'$"],
      rows: [
        ['3', '1', '2', '1'],
        ['4', '2', '2', '2'],
        ['5', '2', '3', '2'],
        ['6', '3', '3', '3'],
      ],
      source: SUP,
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: '易错点',
      items: [
        '**$n=1$ 时 $\\rho$ 无定义**：$K_1$ 有孤立点，不存在边覆盖；换算式 $\\rho=|V|-\\nu$ 只在无孤立点时成立。',
        '**$\\gamma\'$ 与 $\\nu$ 一般不相等**：只有像 $K_n$ 这种「极大匹配自动最大」的特殊图才相等，不要写成恒等式。',
        '**$\\lceil n/2\\rceil$ 与 $\\lfloor n/2\\rfloor$ 别写反**：$n$ 为奇数时 $\\nu$ 向下取整、$\\rho$ 向上取整，两者差 $1$。',
      ],
    },
    {
      kind: 'lab',
      lab: {
        id: 'lab-2024-3-nu',
        kind: 'set-select',
        title: '① 边独立数：$K_4$ 与 $K_5$',
        question: '在 $K_4$ 上选出最大匹配（$\\nu = 2$），再切到 $K_5$（$\\nu = 2$）：奇数个顶点时总会剩下一个未饱和顶点。',
        graph: G_K4,
        allowed: ALLOWED,
        params: {
          property: 'matching',
          goal: 'max',
          variants: [
            { label: 'K4', graph: G_K4 },
            { label: 'K5', graph: G_K5 },
          ],
        },
        source: ORI,
      },
    },
    {
      kind: 'lab',
      lab: {
        id: 'lab-2024-3-rho',
        kind: 'set-select',
        title: '② 边覆盖数：$K_4$ 与 $K_5$',
        question: '在 $K_4$ 上选出最小边覆盖（$\\rho = 2$），再切到 $K_5$（$\\rho = 3$）。注意 $\\rho = n - \\nu$。',
        graph: G_K4,
        allowed: ALLOWED,
        params: {
          property: 'edge-cover',
          goal: 'min',
          variants: [
            { label: 'K4', graph: G_K4 },
            { label: 'K5', graph: G_K5 },
          ],
        },
        source: ORI,
      },
    },
    {
      kind: 'lab',
      lab: {
        id: 'lab-2024-3-gamma',
        kind: 'set-select',
        title: '③ 边支配数：$K_4$ 与 $K_5$',
        question: '在 $K_4$、$K_5$ 上选出最小边支配集（都等于 2）。在完全图里，「不能再加边」的极大匹配与最大匹配是一回事。',
        graph: G_K4,
        allowed: ALLOWED,
        params: {
          property: 'edge-dominating-set',
          goal: 'min',
          variants: [
            { label: 'K4', graph: G_K4 },
            { label: 'K5', graph: G_K5 },
          ],
        },
        source: ORI,
      },
    },
    {
      kind: 'heading',
      level: 3,
      text: '本节练习',
      anchor: 'exam-2024-3-ex',
    },
    {
      kind: 'exercise',
      exercise: {
        id: 'ex-2024-3-a',
        kind: 'derive',
        level: 1,
        prompt: '$K_6$ 的边覆盖数 $\\rho$ 是多少？请输入一个整数。',
        validator: 'number',
        validatorParams: { expect: 3 },
        answer: '3',
        hints: ['无孤立点时 $\\rho = n - \\nu$。', '$K_6$ 的最大匹配有 3 条边。'],
        solution: '$\\rho(K_6)=6-\\nu(K_6)=6-3=3$：把 6 个顶点两两配对即可。',
        source: ORI,
      },
    },
    {
      kind: 'exercise',
      exercise: {
        id: 'ex-2024-3-b',
        kind: 'derive',
        level: 1,
        prompt: '$K_7$ 的边独立数 $\\nu$ 是多少？请输入一个整数。',
        validator: 'number',
        validatorParams: { expect: 3 },
        answer: '3',
        hints: ['每条匹配边占用两个顶点。', '7 个顶点最多配成几对？'],
        solution: '$\\nu(K_7)=\\lfloor 7/2\\rfloor=3$，总会剩下一个未饱和顶点。',
        source: ORI,
      },
    },
    {
      kind: 'exercise',
      exercise: {
        id: 'ex-2024-3-c',
        kind: 'understand',
        level: 2,
        prompt: '关于匹配、边覆盖与边支配，下列哪些说法正确？（可多选）',
        multi: true,
        options: [
          {
            text: '无孤立点的图满足 ρ = n − ν',
            correct: true,
            explain: '正确：从最大匹配出发，每给每个未饱和顶点补一条关联边，就得到最小边覆盖。',
          },
          {
            text: '任何极大匹配都是边支配集',
            correct: true,
            explain: '正确：极大匹配意味着没有边能再加进来，即每条未选边都与某条已选边相邻。',
          },
          {
            text: '边支配数 γ\' 可能大于最大匹配的大小 ν',
            correct: false,
            explain: '不正确：每个极大匹配都是匹配，所以 γ\' ≤ ν。',
          },
          {
            text: '图中有孤立点时不存在边覆盖',
            correct: true,
            explain: '正确：边覆盖要求每个顶点至少关联一条所选边，孤立点做不到。',
          },
        ],
        hints: ['边支配集就是「极大匹配」，而极大匹配一定是匹配。', '孤立点能不能被边覆盖？'],
        solution: '正确的是第一、二、四条。$\\gamma\'$ 是最小极大匹配的大小，而任何极大匹配都是匹配，所以 $\\gamma\'\\le\\nu$ 恒成立。',
        source: ORI,
      },
    },
    {
      kind: 'heading',
      level: 3,
      text: '复习卡',
      anchor: 'exam-2024-3-cards',
    },
    {
      kind: 'cards',
      cards: [
        {
          id: 'card-2024-3-1',
          front: '$K_n$ 的边独立数是多少？',
          back: '$\\nu(K_n)=\\lfloor n/2\\rfloor$：匹配边两两不共享顶点，至多配成 $\\lfloor n/2\\rfloor$ 对；顺序配对 $(1,2),(3,4),\\dots$ 达到这个值。',
          oneLine: '最多配成 ⌊n/2⌋ 对顶点。',
          tags: ['K_n', '匹配'],
        },
        {
          id: 'card-2024-3-2',
          front: '无孤立点时边覆盖数与最大匹配的关系是什么？',
          back: '$\\rho=|V|-\\nu$。所以 $\\rho(K_n)=\\lceil n/2\\rceil$（$n\\ge 2$）；$n=1$ 时有孤立点，边覆盖不存在。',
          oneLine: 'ρ = n − ν，再补每个未饱和顶点一条边。',
          tags: ['K_n', '边覆盖'],
        },
        {
          id: 'card-2024-3-3',
          front: '为什么 $K_n$ 的边支配数等于最大匹配数？',
          back: '若匹配留下两个未饱和顶点 $u,v$，边 $uv$ 不被支配，匹配还能扩大；所以 $K_n$ 的每个极大匹配都饱和除至多一个顶点外的全部顶点，大小 $\\lfloor n/2\\rfloor$。',
          oneLine: '完全图里「不能再加边」等价于「已经最大」。',
          tags: ['K_n', '边支配'],
        },
      ],
    },
  ],
  labs: ['lab-2024-3-nu', 'lab-2024-3-rho', 'lab-2024-3-gamma'],
  exercises: ['ex-2024-3-a', 'ex-2024-3-b', 'ex-2024-3-c'],
  cards: ['card-2024-3-1', 'card-2024-3-2', 'card-2024-3-3'],
  requires: ['sec-5-1', 'sec-8-2'],
  usedBy: [],
  terms: [
    { zh: '完全图', en: 'complete graph', aliases: ['K_n'] },
    { zh: '边独立数', en: 'edge independence number', aliases: ['ν', "α'"] },
    { zh: '边覆盖数', en: 'edge covering number', aliases: ['ρ'] },
    { zh: '边支配数', en: 'edge domination number', aliases: ["γ'"] },
    { zh: '极大匹配', en: 'maximal matching' },
    { zh: '最大匹配', en: 'maximum matching' },
  ],
};

// ---------------------------------------------------------------------------
// 第四题
// ---------------------------------------------------------------------------

const sec4: Section = {
  id: 'exam-2024-4',
  chapter: 11,
  number: '四',
  title: '二分图最大点独立集：复杂度与正确性',
  page: 1,
  blocks: [
    {
      kind: 'callout',
      tone: 'tip',
      title: '考点速览',
      text: '把伪代码读成三步：先求最大匹配 $M$；再从 $X$ 侧未被饱和的顶点出发、沿 $M$ 交替路标出可达集 $Z$；最后输出 $(X\\cap Z)\\cup(Y\\setminus Z)$。',
      items: [
        '**判据 1**：复杂度由第 1 行的最大匹配主导——二部图用 Hopcroft–Karp 为 $O(m\\sqrt{n})$（最朴素的逐条增广路为 $O(nm)$），第 2 行 $O(n)$、第 3 行交替路 BFS $O(n+m)$，总时间 $O(m\\sqrt{n})$、空间 $O(n+m)$。',
        '**判据 2**：$Z\\cap Y$ 中的顶点全被 $M$ 饱和——否则存在从未饱和的 $u\\in U$ 到未饱和 $y\\in Y$ 的交替路，即增广路，与 $M$ 最大矛盾。',
        '**判据 3**：$C=(X\\setminus Z)\\cup(Y\\cap Z)$ 是点覆盖且 $|X\\setminus Z|+|Y\\cap Z|=|M|$，由 König 定理 $\\beta=\\nu=|M|$ 知它是最小点覆盖，故输出 $(X\\cap Z)\\cup(Y\\setminus Z)$ 是最大点独立集，大小 $|V|-|M|$。',
        '**易错点**：第 1 行必须是**最大**匹配——只拿极大匹配时 $Z\\cap Y$ 里可能还有未饱和顶点，等式 $|C|=|M|$ 直接塌掉；交替路从 $U$ 出发首条边必须是非匹配边。',
        '**易错点**：输出是 $(X\\cap Z)\\cup(Y\\setminus Z)$，$Y$ 侧取的是**不在** $Z$ 里的点，写反就变成最小点覆盖了；复杂度别只写 $O(n+m)$。',
      ],
    },
    {
      kind: 'heading',
      level: 3,
      text: '原题（逐字转写）',
      anchor: 'exam-2024-4-exam',
    },
    {
      kind: 'p',
      text: '计算二分图 $G = (X \\cup Y, E)$ 的最大点独立集的过程如下：',
      source: EXAM('四'),
    },
    {
      kind: 'algorithm',
      id: 'algo-2024-4',
      label: '试卷第四题的算法（最大点独立集）',
      input: '二分图 $G=(X\\cup Y,E)$，其中 $X$、$Y$ 是已知的二划分',
      output: '$G$ 的一个最大点独立集 $(X\\cap Z)\\cup(Y\\setminus Z)$',
      preconditions: [
        '输入必须是二分图，且 $X$、$Y$ 两个部分已知（算法第 2、4 行直接用到 $X$、$Y$）',
        '第 1 行得到的 $M$ 必须是**最大**匹配，而不只是极大匹配',
        '第 3 行的交替路从 $U$ 出发，首条边是非匹配边，此后非匹配边与匹配边交替',
      ],
      invariant:
        '第 3 行结束后，$Z$ 恰好是从 $U$ 沿 $M$ 交替路可达的顶点集；此时 $(X\\setminus Z)\\cup(Y\\cap Z)$ 是最小点覆盖，$Z$ 中 $X$ 侧顶点的配对顶点全在 $Z\\cap Y$ 中。',
      pseudocode: EXAM4_PSEUDOCODE,
      correctness:
        '见下方「参考解答」第 (2) 问：$Z\\cap Y$ 中的顶点都被 $M$ 饱和（否则有增广路）；$X\\setminus Z$ 中的顶点都被 $M$ 饱和且其配偶不在 $Z$ 中；于是 $M$ 给出 $|X\\setminus Z|+|Y\\cap Z|=|M|$。又不存在 $X\\cap Z$ 到 $Y\\setminus Z$ 的边（否则沿交替路可把该边接上），所以 $(X\\setminus Z)\\cup(Y\\cap Z)$ 是点覆盖且大小等于 $|M|$，由 König 定理它是最小点覆盖，其补集 $(X\\cap Z)\\cup(Y\\setminus Z)$ 就是最大点独立集。',
      complexity:
        '主导项是第 1 行的最大匹配：二部图用 Hopcroft–Karp 为 $O(m\\sqrt{n})$（若用最简单的逐条增广路算法则为 $O(nm)$）。第 2 行扫一遍 $X$ 是 $O(n)$，第 3 行的交替路 BFS 是 $O(n+m)$。总时间 $O(m\\sqrt{n})$。',
      storage: '邻接表 $O(n+m)$；匹配数组 $O(n)$；BFS 队列与访问标记 $O(n)$。',
      python: EXAM4_PYTHON,
      lab: 'lab-2024-4-match',
      source: EXAM('四'),
    },
    {
      kind: 'list',
      ordered: true,
      items: ['分析该算法的复杂度。', '证明这个算法的正确性。'],
      source: EXAM('四'),
    },
    {
      kind: 'heading',
      level: 3,
      text: '考点',
      anchor: 'exam-2024-4-points',
    },
    {
      kind: 'list',
      items: [
        '[[sec-5-1|5.1 匹配和最大匹配]]：二部图最大匹配（Hopcroft–Karp / 增广路）、$M$ 交替路与增广路。',
        '[[sec-8-2|8.2 顶点的独立、覆盖和支配]]：$\\alpha=|V|-\\beta$，所以二部图的最大点独立集大小是 $|V|-\\nu$。',
        '[[sec-8-2|8.2 顶点的独立、覆盖和支配]]：定理 8.12（柯尼希-艾盖尔瓦里定理）——二部图中最大匹配大小等于最小点覆盖数，即 $\\nu=\\beta$。',
      ],
      source: SUP,
    },
    {
      kind: 'heading',
      level: 3,
      text: '思路',
      anchor: 'exam-2024-4-idea',
    },
    {
      kind: 'p',
      text: '把伪代码读成三步：先求最大匹配 $M$；再从 $X$ 侧未被 $M$ 饱和的顶点出发、沿 $M$ 交替路标出可达集 $Z$；最后输出 $(X\\cap Z)\\cup(Y\\setminus Z)$。复杂度由第 1 行主导；正确性反过来证：$Z\\cap Y$ 中的顶点必须全部被 $M$ 饱和（否则存在增广路，与 $M$ 的最大性矛盾），于是 $M$ 恰好匹配了 $(X\\setminus Z)\\cup(Y\\cap Z)$，由 König 定理它是最小点覆盖，其补集就是最大点独立集。',
      source: SUP,
    },
    {
      kind: 'heading',
      level: 3,
      text: '参考解答（本站自撰）',
      anchor: 'exam-2024-4-sol',
    },
    {
      kind: 'p',
      text: '**(1) 复杂度。** 第 1 行求最大匹配是主导项：二部图用 Hopcroft–Karp 为 $O(m\\sqrt{n})$，用最简单的逐条增广路算法为 $O(nm)$。第 2 行只需扫一遍 $X$，$O(n)$；第 3 行从 $U$ 出发做一次交替路 BFS/DFS，每条边、每个顶点至多访问一次，$O(n+m)$。所以总复杂度 $O(m\\sqrt{n})$，空间 $O(n+m)$。',
      source: SUP,
    },
    {
      kind: 'p',
      text: '**(2) 正确性。** 设 $M$ 是最大匹配，$U$ 是 $X$ 中未被 $M$ 饱和的顶点，$Z$ 是从 $U$ 出发沿 $M$ 交替路（首边非匹配）可达的顶点集。先记三条性质：',
      source: SUP,
    },
    {
      kind: 'list',
      ordered: true,
      items: [
        '$Z\\cap Y$ 中的顶点都被 $M$ 饱和。否则存在从未饱和的 $u\\in U$ 到未饱和的 $y\\in Y$ 的交替路，两端都未饱和且首尾边都非匹配，这是增广路，与 $M$ 最大矛盾。',
        '$(X\\cap Z)\\setminus U$ 中的顶点都被 $M$ 饱和，且其配偶在 $Z\\cap Y$ 中：交替路进入 $X$ 侧顶点的最后一条边必是匹配边。',
        '$X\\setminus Z$ 中的顶点都被 $M$ 饱和（否则它属于 $U\\subseteq Z$），且其配偶不在 $Z$ 中（否则沿「到配偶的交替路 + 匹配边」就能到达它）。',
      ],
      source: SUP,
    },
    {
      kind: 'p',
      text: '由后两条，$M$ 给出 $(X\\cap Z)\\setminus U$ 与 $Z\\cap Y$ 之间、以及 $X\\setminus Z$ 与「$Y\\setminus Z$ 中被饱和的顶点」之间的两个双射，于是',
      source: SUP,
    },
    {
      kind: 'formula',
      tex: '|X\\setminus Z|+|Y\\cap Z|=(|X\\cap Z|-|U|)+|X\\setminus Z|=|M|',
      label: '最小点覆盖的大小恰为 |M|',
      source: SUP,
    },
    {
      kind: 'p',
      text: '再证 $(X\\cap Z)\\cup(Y\\setminus Z)$ 是独立集。二分图里 $X$ 内部、$Y$ 内部都没有边，只需排除 $x\\in X\\cap Z$、$y\\in Y\\setminus Z$ 之间有边：若 $xy\\notin M$，则从 $u$ 到 $x$ 的交替路接上 $xy$（仍交替）就到达了 $y$，与 $y\\notin Z$ 矛盾；若 $xy\\in M$，则由性质 2，$x$ 的配偶必在 $Z$ 中，即 $y\\in Z$，也矛盾。所以 $C=(X\\setminus Z)\\cup(Y\\cap Z)$ 是点覆盖（其补集是独立集），且 $|C|=|M|$。由 König 定理 $\\beta=\\nu=|M|$，故 $C$ 是最小点覆盖，输出就是最大点独立集，大小 $|V|-|M|$。',
      source: SUP,
    },
    {
      kind: 'callout',
      tone: 'tip',
      title: '在本章实验图上跑一遍',
      text: '$X=\\{x_1,x_2,x_3\\}$、$Y=\\{y_1,y_2,y_3\\}$，边 $x_1y_1$、$x_2y_1$、$x_2y_2$、$x_3y_2$（$y_3$ 是孤立点）。最大匹配 $M=\\{x_1y_1,x_2y_2\\}$，所以 $U=\\{x_3\\}$；交替路 $x_3\\to y_2\\to x_2\\to y_1\\to x_1$ 给出 $Z=\\{x_1,x_2,x_3,y_1,y_2\\}$，输出 $(X\\cap Z)\\cup(Y\\setminus Z)=\\{x_1,x_2,x_3\\}\\cup\\{y_3\\}$，大小 $4=6-2$。',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: '易错点',
      items: [
        '**第 1 行必须是最大匹配**：只拿极大匹配时 $Z\\cap Y$ 里可能还有未饱和顶点，$|M|$ 不再等于 $|(X\\setminus Z)\\cup(Y\\cap Z)|$，正确性证明直接塌掉。',
        '**交替路首条边是非匹配边**：从 $U$ 出发只能先走非匹配边，此后非匹配边与匹配边交替，方向不能反。',
        '**输出是 $(X\\cap Z)\\cup(Y\\setminus Z)$**：$Y$ 侧取的是**不在** $Z$ 里的点，写反就变成最小点覆盖了。',
        '**复杂度别只写 $O(n+m)$**：主导项是最大匹配，二部图用 Hopcroft–Karp 是 $O(m\\sqrt{n})$，最朴素的逐条增广路是 $O(nm)$。',
      ],
    },
    {
      kind: 'lab',
      lab: {
        id: 'lab-2024-4-independent',
        kind: 'set-select',
        title: '① 在二分图上选最大点独立集',
        question: '点选一个最大的独立集（答案大小为 4）。孤立点 y_3 一定在最大独立集里；$X$ 内部的顶点两两不相邻，所以整侧都可以选。',
        graph: G_BIP,
        allowed: { selfLoops: false, multiEdges: false, negativeWeights: false, disconnected: true },
        params: { property: 'independent-set', goal: 'max' },
        source: ORI,
      },
    },
    {
      kind: 'lab',
      lab: {
        id: 'lab-2024-4-match',
        kind: 'algo-player',
        title: '② 二部图最大匹配：算法第 1 行的真实运行',
        question: '观察最大匹配是怎么一步步增广出来的（最终 |M| = 2，$x_3$ 未饱和，这就是第 2 行的 U）。',
        graph: G_BIP,
        allowed: { selfLoops: false, multiEdges: false, negativeWeights: false, disconnected: true },
        params: { algorithm: 'bipartite-matching' },
        source: ORI,
      },
    },
    {
      kind: 'heading',
      level: 3,
      text: '本节练习',
      anchor: 'exam-2024-4-ex',
    },
    {
      kind: 'exercise',
      exercise: {
        id: 'ex-2024-4-a',
        kind: 'derive',
        level: 2,
        prompt: '在本章实验图（$X=\\{x_1,x_2,x_3\\}$，边 $x_1y_1$、$x_2y_1$、$x_2y_2$、$x_3y_2$，$y_3$ 孤立）上，该算法输出的集合有多大？请输入一个整数。',
        graph: G_BIP,
        validator: 'number',
        validatorParams: { expect: 4 },
        answer: '4',
        hints: ['先求最大匹配 M 的大小。', '二部图里 α = |V| − ν。'],
        solution: '$|M|=2$、$|V|=6$，所以最大点独立集大小为 $6-2=4$，正是 $\\{x_1,x_2,x_3,y_3\\}$。',
        source: ORI,
      },
    },
    {
      kind: 'exercise',
      exercise: {
        id: 'ex-2024-4-b',
        kind: 'understand',
        level: 3,
        prompt: '关于算法中的集合 $Z$，下列哪些说法正确？（可多选）',
        multi: true,
        options: [
          {
            text: '$Z\\cap Y$ 中的顶点一定被 $M$ 饱和',
            correct: true,
            explain: '正确：否则从 U 到这个顶点就是一条增广路，与 M 最大矛盾。',
          },
          {
            text: '若 $U=\\varnothing$，则算法返回 $Y$',
            correct: true,
            explain: '正确：此时 Z = ∅，输出 (X ∩ ∅) ∪ (Y \\ ∅) = Y，而 Y 本身就是独立集。',
          },
          {
            text: '$Z$ 中不会出现 $M$ 里某条边的两个端点',
            correct: false,
            explain: '不正确：交替路正是沿着匹配边走的，所以匹配边的两个端点可以同时在 Z 中。',
          },
          {
            text: '$X\\setminus Z$ 中的顶点都被 $M$ 饱和',
            correct: true,
            explain: '正确：X 中未饱和的顶点都属于 U，而 U ⊆ Z。',
          },
        ],
        hints: ['交替路在 X 侧走非匹配边、在 Y 侧走匹配边。', 'U 是 X 中未饱和的顶点。'],
        solution: '正确的是第一、二、四条。$Z$ 完全可能同时包含一条匹配边的两个端点——这正是交替路能继续向前走的原因。',
        source: ORI,
      },
    },
    {
      kind: 'exercise',
      exercise: {
        id: 'ex-2024-4-c',
        kind: 'transfer',
        level: 1,
        prompt: '下图是一张二分图（$X=\\{a,b,c\\}$、$Y=\\{d,e,f\\}$）。请写出它的一个二分划分的一侧（用空格隔开顶点标签）。',
        graph: G_BIP_EX,
        validator: 'bipartite-side',
        answer: 'a b c',
        hints: ['一侧内部不能有边。', '直接取 X 那一侧即可。'],
        solution: '$\\{a,b,c\\}$ 是一侧、$\\{d,e,f\\}$ 是另一侧（校验器只要求每条边都横跨两侧，所以写另一侧也对）。',
        source: ORI,
      },
    },
    {
      kind: 'heading',
      level: 3,
      text: '复习卡',
      anchor: 'exam-2024-4-cards',
    },
    {
      kind: 'cards',
      cards: [
        {
          id: 'card-2024-4-1',
          front: '二部图的最大点独立集与最大匹配有什么关系？',
          back: 'König 定理给出 $\\nu=\\beta$，又 $\\alpha=|V|-\\beta$，所以 $\\alpha=|V|-\\nu$。',
          oneLine: '二部图里 α = |V| − ν。',
          tags: ['König 定理', '独立集'],
        },
        {
          id: 'card-2024-4-2',
          front: '交替路可达集 $Z$ 有哪三条关键性质？',
          back: '① $Z\\cap Y$ 全被 $M$ 饱和；② $(X\\cap Z)\\setminus U$ 全被饱和且配偶在 $Z\\cap Y$；③ $X\\setminus Z$ 全被饱和且配偶不在 $Z$ 中。由此 $|X\\setminus Z|+|Y\\cap Z|=|M|$。',
          oneLine: 'Z 内部按匹配配对，Z 之外也按匹配配对，两边数量相等。',
          tags: ['交替路', 'Z'],
        },
        {
          id: 'card-2024-4-3',
          front: '这个算法的复杂度由哪一步决定？',
          back: '第 1 行的最大匹配：Hopcroft–Karp 为 $O(m\\sqrt{n})$；第 3 行的交替路 BFS 只是 $O(n+m)$，总复杂度 $O(m\\sqrt{n})$。',
          oneLine: '匹配主导：O(m√n)；交替路只是线性的一遍扫描。',
          tags: ['复杂度', 'Hopcroft–Karp'],
        },
      ],
    },
  ],
  labs: ['lab-2024-4-independent', 'lab-2024-4-match'],
  exercises: ['ex-2024-4-a', 'ex-2024-4-b', 'ex-2024-4-c'],
  cards: ['card-2024-4-1', 'card-2024-4-2', 'card-2024-4-3'],
  requires: ['sec-5-1', 'sec-8-1', 'sec-8-2'],
  usedBy: [],
  terms: [
    { zh: '二分图', en: 'bipartite graph' },
    { zh: '最大匹配', en: 'maximum matching' },
    { zh: '交替路', en: 'alternating path', aliases: ['M 交替路'] },
    { zh: '增广路', en: 'augmenting path' },
    { zh: 'König 定理', en: "König's theorem", aliases: ['柯尼希-艾盖尔瓦里定理', '定理 8.12'] },
    { zh: '饱和', en: 'saturated' },
    { zh: '点独立集', en: 'independent set' },
    { zh: 'Hopcroft–Karp 算法', en: 'Hopcroft–Karp algorithm' },
  ],
};

// ---------------------------------------------------------------------------
// 第五题
// ---------------------------------------------------------------------------

const sec5: Section = {
  id: 'exam-2024-5',
  chapter: 11,
  number: '五',
  title: 'Steiner 树近似算法：正例、反例、复杂度与近似比',
  page: 2,
  blocks: [
    {
      kind: 'callout',
      tone: 'tip',
      title: '考点速览',
      text: '一句话读懂伪代码：「每轮把离当前树最近的未接入终端沿一条最短路接进来」。四问分别考正例、反例、复杂度与近似比下界。',
      items: [
        '**判据 1**：每轮以 $V_{i-1}$ 为多源起点（距离初始化为 $0$）跑一次 Dijkstra，把最近的未接入终端沿最短路接进来；共 $k-1$ 轮，总时间 $O(k(m+n\\log n))$，空间 $O(n+m)$。',
        '**判据 2**：正例（$k=4$）取 $v_1=a$，三轮依次走 $a\\text{–}p\\text{–}b(2)$、$p\\text{–}q\\text{–}c(3)$、$q\\text{–}d(1)$，合计 $6$ 恰等于最优值；反例是星形 $m$ 加诱饵边 $a\\text{–}b(1.5)$，算法付 $1.5+2+1=4.5$，而最优的星形只有 $4$。',
        '**判据 3**：近似比不优于 $\\frac{2(k-1)}{k}$ 的紧例——星边权 $1$、终端两两连边权 $2-\\varepsilon$：最优是星形 $\\mathrm{OPT}=k$，算法每轮都走终端间的直接边、共付 $(k-1)(2-\\varepsilon)$，$\\varepsilon\\to0^+$ 时比值趋于 $\\frac{2(k-1)}{k}$。',
        '**易错点**：伪代码第 1 行写的是「任取 $G$ 中一点 $v_1$」，但只有取 $v_1\\in S$ 才能保证输出包含全部终端，否则连可行解都不是；两个例子都必须满足 $k>3$。',
        '**易错点**：第 (4) 问证的是「不优于」的下界（比值随 $\\varepsilon\\to0^+$ 逼近），不是证明算法恰好达到该比值；近似比是 $2(k-1)/k=2-2/k$，不等于 2。',
      ],
    },
    {
      kind: 'heading',
      level: 3,
      text: '原题（逐字转写）',
      anchor: 'exam-2024-5-exam',
    },
    {
      kind: 'p',
      text: 'Steiner 树问题：给定权非负的图 $G = (V, E, w)$ 和 $S \\subseteq V$，求 $G$ 中包含 $S$ 所有点的权值和最小的连通子图。记 $|S| = k$，记 $dist(W, v) = \\min_{w \\in W} dist(w, v)$，对应的最短路是 $SP(W, v)$，一个近似算法如下：',
      source: EXAM('五'),
    },
    {
      kind: 'algorithm',
      id: 'algo-2024-5',
      label: '试卷第五题的算法（Steiner 树近似）',
      input: '权非负的图 $G=(V,E,w)$，终端集 $S\\subseteq V$，$|S|=k$，以及起点 $v_1$',
      output: '一个包含 $S$ 的连通子图 $(V_k,E_k)$（Steiner 树的近似解）',
      preconditions: [
        '边权非负（否则第 3 行的 Dijkstra 不适用）',
        '必须取 $v_1\\in S$：循环只跑 $k-1$ 轮、每轮加入一个终端，若 $v_1\\notin S$ 则输出不包含 $S$ 的全部点',
        '最短路不唯一时结果依赖具体实现，但下面的例子与结论对任何选择都成立',
      ],
      invariant:
        '$(V_i,E_i)$ 始终是一棵包含 $V_i$ 中所有终端的树；每轮把离当前树最近的未接入终端沿一条最短路接进来。',
      pseudocode: EXAM5_PSEUDOCODE,
      correctness:
        '第 4、5 行把最短路 $SP(V_{i-1},v_i)$ 的点与边并入，所以 $V_i$ 连通、$E_i$ 无圈（每次都接一个新点）。当 $v_1\\in S$ 时，$k-1$ 轮之后 $S\\subseteq V_k$，输出是合法的 Steiner 树。但它只是近似：下面第 (2) 问给出它严格劣于最优解的例子。',
      complexity:
        '第 3 行的 $dist(V_{i-1},\\cdot)$ 是一次以 $V_{i-1}$ 为多源起点的 Dijkstra，$O(m+n\\log n)$；循环共 $k-1$ 轮，所以总时间 $O(k(m+n\\log n))$（用二叉堆写成 $O(k(m+n)\\log n)$ 也可以）。',
      storage: '邻接表 $O(n+m)$；优先队列 $O(n)$；距离与前驱数组 $O(n)$。',
      python: EXAM5_PYTHON,
      lab: 'lab-2024-5-good',
      source: EXAM('五'),
    },
    {
      kind: 'list',
      ordered: true,
      items: [
        '举一个 $k > 3$ 且上述算法能够得到正确结果的例子，描述此时算法的运行过程（至少写出每一轮的 $v_i$ 和 $SP(V_{i-1}, v_i)$）。',
        '举一个 $k > 3$ 且上述算法不能得到正确结果的例子，描述此时算法的运行过程（至少写出每一轮的 $v_i$ 和 $SP(V_{i-1}, v_i)$）。',
        '分析算法的时间复杂度。',
        '证明：在最劣情况下，该算法的近似比不优于 $\\frac{2(k-1)}{k}$。',
      ],
      source: EXAM('五'),
    },
    {
      kind: 'heading',
      level: 3,
      text: '考点',
      anchor: 'exam-2024-5-points',
    },
    {
      kind: 'list',
      items: [
        '[[sec-6-1|6.1 赋权图和距离]]：迪杰斯特拉算法（6.1.2）与「多源」最短路（把所有已接入顶点同时作为起点、距离初始化为 0）。',
        '[[sec-6-4|6.4 赋权哈密尔顿图]]：近似算法与近似比的定义（6.4.1），以及「构造最劣实例证明下界」的思路。',
        '[[sec-6-2|6.2 最小生成树]]：Steiner 树与生成树的区别（Steiner 树允许使用非终端顶点）。',
      ],
      source: SUP,
    },
    {
      kind: 'heading',
      level: 3,
      text: '思路',
      anchor: 'exam-2024-5-idea',
    },
    {
      kind: 'p',
      text: '先把伪代码读成一句话：「每轮把离当前树最近的未接入终端沿一条最短路接进来」。第 (1)(2) 问只要逐轮写出 $v_i$ 与 $SP(V_{i-1},v_i)$ 并累计代价，再与最优解对比；第 (3) 问数一下每轮那一次多源 Dijkstra 的代价与轮数；第 (4) 问要造一个「直接连终端比借道 Steiner 点便宜」的实例，让算法每一轮都走终端之间的边，而最优解却是一棵星形。',
      source: SUP,
    },
    {
      kind: 'heading',
      level: 3,
      text: '参考解答（本站自撰）',
      anchor: 'exam-2024-5-sol',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: '先注意第 1 行的写法',
      text: '原题写的是「任取 $G$ 中一点 $v_1$」，但第 2 行的循环只执行 $k-1$ 轮、每轮接入一个终端。若 $v_1\\notin S$，则 $V_k$ 里只有 $k-1$ 个终端，输出甚至不是一个可行解。所以要让算法有意义，必须取 $v_1\\in S$；下面的例子与最劣分析都在这个前提下讨论。',
    },
    {
      kind: 'p',
      text: '**(1) 算法得到正确结果的例子（$k=4$）。** 终端 $S=\\{a,b,c,d\\}$，另有 Steiner 点 $p$、$q$。边与权：$a\\text{–}p(1)$、$b\\text{–}p(1)$、$p\\text{–}q(2)$、$q\\text{–}c(1)$、$q\\text{–}d(1)$，再加一条「诱饵」边 $b\\text{–}c(4)$。取 $v_1=a$。',
      source: SUP,
    },
    {
      kind: 'list',
      ordered: true,
      items: [
        '第 2 轮：$S\\setminus V_1=\\{b,c,d\\}$，$dist(V_1,b)=2$（$a\\text{–}p\\text{–}b$）、$dist(V_1,c)=4$、$dist(V_1,d)=4$，故 $v_2=b$，$SP(V_1,v_2)=a\\text{–}p\\text{–}b$，$V_2=\\{a,p,b\\}$，代价 $2$。',
        '第 3 轮：$dist(V_2,c)=3$（$p\\text{–}q\\text{–}c$）、$dist(V_2,d)=3$（$p\\text{–}q\\text{–}d$），取 $v_3=c$（取 $d$ 结论相同），$SP(V_2,v_3)=p\\text{–}q\\text{–}c$，$V_3=\\{a,p,b,q,c\\}$，代价 $3$。',
        '第 4 轮：$dist(V_3,d)=1$（$q\\text{–}d$），$v_4=d$，$SP(V_3,v_4)=q\\text{–}d$，代价 $1$。',
      ],
      source: SUP,
    },
    {
      kind: 'p',
      text: '输出 $E_4=\\{a\\text{–}p,\\ p\\text{–}b,\\ p\\text{–}q,\\ q\\text{–}c,\\ q\\text{–}d\\}$，权值和 $2+3+1=6$。最优值也是 $6$：$a$、$d$ 在图中度为 1（$a$ 只连 $p$、$d$ 只连 $q$），所以边 $a\\text{–}p$、$q\\text{–}d$ 必须入选（代价 2）；剩下要把 $p,b,c,q$ 连起来，最便宜的是 $p\\text{–}b(1)+q\\text{–}c(1)+p\\text{–}q(2)=4$，合计 6。诱饵边 $b\\text{–}c$ 权 4，算法没有被它骗走。',
      source: SUP,
    },
    {
      kind: 'p',
      text: '**(2) 算法不能得到正确结果的例子（$k=4$）。** 终端 $S=\\{a,b,c,d\\}$，Steiner 点 $m$。边与权：$m\\text{–}a(1)$、$m\\text{–}b(1)$、$m\\text{–}c(1)$、$m\\text{–}d(1)$，再加一条诱饵边 $a\\text{–}b(1.5)$。取 $v_1=a$。',
      source: SUP,
    },
    {
      kind: 'list',
      ordered: true,
      items: [
        '第 2 轮：$dist(a,b)=\\min\\{1.5,\\ 2\\}=1.5$，故 $v_2=b$，$SP(V_1,v_2)$ 是直接边 $a\\text{–}b$，$V_2=\\{a,b\\}$（注意 $m$ 还没进来），代价 $1.5$。',
        '第 3 轮：$dist(V_2,c)=2$、$dist(V_2,d)=2$（都要经过 $m$），取 $v_3=c$，$SP(V_2,v_3)=a\\text{–}m\\text{–}c$（取 $b\\text{–}m\\text{–}c$ 代价相同），$V_3=\\{a,b,m,c\\}$，代价 $2$。',
        '第 4 轮：$dist(V_3,d)=1$（$m\\text{–}d$），$v_4=d$，$SP(V_3,v_4)=m\\text{–}d$，代价 $1$。',
      ],
      source: SUP,
    },
    {
      kind: 'p',
      text: '输出权值和 $1.5+2+1=4.5$。而最优解是星形 $\\{m\\text{–}a,m\\text{–}b,m\\text{–}c,m\\text{–}d\\}$，权值和 $4$（任何含全部 4 个终端的连通子图，若不用 $a\\text{–}b$ 就必须用 4 条星边；若用 $a\\text{–}b$，至少还要 3 条权 1 的边，代价 $\\ge 4.5$）。所以算法多付了 $0.5$，不是最优。',
      source: SUP,
    },
    {
      kind: 'p',
      text: '**(3) 时间复杂度。** 每一轮的第 3 行都要计算 $dist(V_{i-1},\\cdot)$，即把当前树的所有顶点同时作为源点（距离初始化为 0）跑一次 Dijkstra，代价 $O(m+n\\log n)$；循环共 $k-1$ 轮，所以总时间 $O(k(m+n\\log n))$（用二叉堆实现则写作 $O(k(m+n)\\log n)$）。空间 $O(n+m)$。',
      source: SUP,
    },
    {
      kind: 'p',
      text: '**(4) 最劣近似比不优于 $\\frac{2(k-1)}{k}$。** 给定 $k\\ge 4$ 与 $0<\\varepsilon<\\tfrac12$，构造图 $G_k(\\varepsilon)$：顶点为终端 $s_1,\\dots,s_k$ 和一个 Steiner 点 $c$；边为星边 $c\\text{–}s_i$（权 $1$，$1\\le i\\le k$）以及任意两个终端之间的边 $s_i\\text{–}s_j$（权 $2-\\varepsilon$）。',
      source: SUP,
    },
    {
      kind: 'list',
      ordered: true,
      items: [
        '**最优值 $\\mathrm{OPT}=k$。** 若连通子图不含 $c$，只能用终端之间的边，连接 $k$ 个终端至少要 $k-1$ 条边，权值和 $\\ge (k-1)(2-\\varepsilon)>k$。若含 $c$，把它换成自己的一棵生成树不会更贵，而树有 $k+1$ 个顶点、恰 $k$ 条边；设其中 $a$ 条是星边、其余 $k-a$ 条是终端间的边，代价 $a+(k-a)(2-\\varepsilon)=2k-\\varepsilon k-a(1-\\varepsilon)$，这是 $a$ 的减函数，最小值在 $a=k$ 处取到，等于 $k$。',
        '**算法输出 $(k-1)(2-\\varepsilon)$。** 取 $v_1=s_1$。第 2 轮：$dist(s_1,s_j)=\\min\\{2-\\varepsilon,\\ 2\\}=2-\\varepsilon$，故 $v_2=s_2$，$SP(V_1,v_2)$ 是单条边 $s_1\\text{–}s_2$，$V_2=\\{s_1,s_2\\}$，$c$ 没有进来。此后每一轮 $V_{i-1}=\\{s_1,\\dots,s_{i-1}\\}$ 只含终端，$dist(V_{i-1},s_i)=2-\\varepsilon$（直接边比经 $c$ 的 $2$ 便宜），$SP(V_{i-1},v_i)$ 是单条边 $s_1\\text{–}s_i$，$v_i=s_i$，$V_i=\\{s_1,\\dots,s_i\\}$，每轮代价 $2-\\varepsilon$，共 $k-1$ 轮。',
        '**结论。** 近似比 $\\dfrac{(k-1)(2-\\varepsilon)}{k}$，当 $\\varepsilon\\to 0^+$ 时趋于 $\\dfrac{2(k-1)}{k}$，所以该算法的近似比不可能优于 $\\frac{2(k-1)}{k}$。若允许 $\\varepsilon=0$ 并规定并列时取直接边，则比值恰为 $\\frac{2(k-1)}{k}$。',
      ],
      source: SUP,
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: '易错点',
      items: [
        '**伪代码第 1 行写的是「任取 $G$ 中一点 $v_1$」**：只有取 $v_1\\in S$ 才能保证输出包含全部终端，否则连可行解都不是。',
        '**$k>3$ 是硬要求**：例子必须至少 4 个终端，$k=2$、$k=3$ 的例子不得分。',
        '**第 (3) 问的「多源」要写清楚**：把 $V_{i-1}$ 中所有顶点同时作为起点、距离初始化为 $0$，再跑一次 Dijkstra，单轮 $O(m+n\\log n)$，共 $k-1$ 轮。',
        '**第 (4) 问证的是「不优于」的下界**：要说比值随 $\\varepsilon\\to0^+$ 逼近 $\\frac{2(k-1)}{k}$，而不是证明算法恰好达到这个比值。',
      ],
    },
    {
      kind: 'lab',
      lab: {
        id: 'lab-2024-5-good',
        kind: 'custom',
        title: '① 正确例子：算法恰好得到最优解',
        question:
          '终端 a、b、c、d，Steiner 点 p、q，诱饵边 b–c 权 4。取 v_1 = a：第 2 轮 v_2 = b（走 a–p–b，代价 2），第 3 轮 v_3 = c（走 p–q–c，代价 3），第 4 轮 v_4 = d（走 q–d，代价 1），合计 6，等于最优值。',
        graph: G_STEINER_GOOD,
        allowed: ALLOWED_W,
        start: 'a',
        params: { component: 'steiner-approx', terminals: ['a', 'b', 'c', 'd'], start: 'a' },
        source: ORI,
      },
    },
    {
      kind: 'lab',
      lab: {
        id: 'lab-2024-5-bad',
        kind: 'custom',
        title: '② 反例：算法多付 0.5',
        question:
          '同样的星形结构，但诱饵边 a–b 权 1.5。取 v_1 = a：第 2 轮 v_2 = b（直接边，代价 1.5），第 3 轮 v_3 = c（走 a–m–c，代价 2），第 4 轮 v_4 = d（走 m–d，代价 1），合计 4.5，而最优的星形只有 4。',
        graph: G_STEINER_BAD,
        allowed: ALLOWED_W,
        start: 'a',
        params: { component: 'steiner-approx', terminals: ['a', 'b', 'c', 'd'], start: 'a' },
        source: ORI,
      },
    },
    {
      kind: 'lab',
      lab: {
        id: 'lab-2024-5-dijkstra',
        kind: 'algo-player',
        title: '③ 第 3 行的最短路：从 a 出发',
        question: '在反例图上从 a 跑一次 Dijkstra：到 b 的距离是 1.5（直接边），到 c、d 是 2（经 m），到 m 是 1。这正是第 2 轮算法选择 v_2 = b 的原因。',
        graph: G_STEINER_BAD,
        allowed: ALLOWED_W,
        start: 'a',
        params: { algorithm: 'dijkstra' },
        source: ORI,
      },
    },
    {
      kind: 'heading',
      level: 3,
      text: '本节练习',
      anchor: 'exam-2024-5-ex',
    },
    {
      kind: 'exercise',
      exercise: {
        id: 'ex-2024-5-a',
        kind: 'derive',
        level: 2,
        prompt: '在反例图（星形 $m$ 加诱饵边 $a\\text{–}b(1.5)$）上，取 $v_1=a$ 运行该算法，输出子图的权值和是多少？请输入一个数（例如 4.5）。',
        graph: G_STEINER_BAD,
        validator: 'number',
        validatorParams: { expect: 4.5 },
        answer: '4.5',
        hints: ['第 2 轮先接 b，直接边 1.5。', '第 3、4 轮都要经过 m。'],
        solution: '$1.5+2+1=4.5$。',
        source: ORI,
      },
    },
    {
      kind: 'exercise',
      exercise: {
        id: 'ex-2024-5-b',
        kind: 'derive',
        level: 2,
        prompt: '同一张反例图的最优 Steiner 树权值和是多少？请输入一个数。',
        graph: G_STEINER_BAD,
        validator: 'number',
        validatorParams: { expect: 4 },
        answer: '4',
        hints: ['4 条星边各权 1。', '用了诱饵边 a–b 就至少还要 3 条权 1 的边。'],
        solution: '最优是星形 $m\\text{–}a$、$m\\text{–}b$、$m\\text{–}c$、$m\\text{–}d$，权值和 $4$；任何用上 $a\\text{–}b$ 的方案至少要 $1.5+3=4.5$。',
        source: ORI,
      },
    },
    {
      kind: 'exercise',
      exercise: {
        id: 'ex-2024-5-c',
        kind: 'understand',
        level: 3,
        prompt: '关于这个 Steiner 树近似算法，下列哪些说法正确？（可多选）',
        multi: true,
        options: [
          {
            text: '若 $v_1$ 取在 $S$ 之外，输出可能不包含 $S$ 的全部点',
            correct: true,
            explain: '正确：循环只有 k−1 轮、每轮接入一个终端，v_1 不在 S 时会漏掉一个终端。',
          },
          {
            text: '每一轮都要做一次以 $V_{i-1}$ 为多源起点的 Dijkstra',
            correct: true,
            explain: '正确：dist(V_{i-1}, v) = min_{w∈V_{i-1}} dist(w, v)，正是多源最短路。',
          },
          {
            text: '该算法的近似比是 2',
            correct: false,
            explain: '不正确：最劣近似比是 2(k−1)/k = 2 − 2/k，随 k 增大趋于 2 但不等于 2。',
          },
          {
            text: '算法输出的子图一定是连通的',
            correct: true,
            explain: '正确：每一轮都把新终端沿一条从当前树出发的最短路接进来，所以始终连通。',
          },
        ],
        hints: ['先看第 2 行的循环次数。', '2(k−1)/k 与 2 差多少？'],
        solution: '正确的是第一、二、四条。近似比是 $2(k-1)/k$，只有当 $k\\to\\infty$ 时才趋于 2。',
        source: ORI,
      },
    },
    {
      kind: 'heading',
      level: 3,
      text: '复习卡',
      anchor: 'exam-2024-5-cards',
    },
    {
      kind: 'cards',
      cards: [
        {
          id: 'card-2024-5-1',
          front: '这个 Steiner 近似算法每轮做什么？总复杂度是多少？',
          back: '每轮以当前树 $V_{i-1}$ 为多源起点跑一次 Dijkstra，把最近的未接入终端沿最短路接进来；共 $k-1$ 轮，总时间 $O(k(m+n\\log n))$。',
          oneLine: '一轮一次多源 Dijkstra，共 k−1 轮。',
          tags: ['Steiner 树', '复杂度'],
        },
        {
          id: 'card-2024-5-2',
          front: '证明近似比不优于 $2(k-1)/k$ 的紧例怎么构造？',
          back: '终端 $s_1,\\dots,s_k$ 加一个 Steiner 点 $c$：星边权 1，终端之间两两连边权 $2-\\varepsilon$。最优是星形，$\\mathrm{OPT}=k$；算法每轮都走终端间的直接边，共付 $(k-1)(2-\\varepsilon)$，比值趋于 $2(k-1)/k$。',
          oneLine: '星边权 1、终端间边权 2−ε：OPT = k，算法付 (k−1)(2−ε)。',
          tags: ['近似比', '紧例'],
        },
        {
          id: 'card-2024-5-3',
          front: '为什么必须取 $v_1\\in S$？',
          back: '循环只执行 $k-1$ 轮、每轮接入一个终端；若 $v_1\\notin S$，最终只接进 $k-1$ 个终端，输出连可行解都不是。',
          oneLine: 'v_1 不在 S 里，输出会漏掉一个终端。',
          tags: ['易错', 'Steiner 树'],
        },
      ],
    },
  ],
  labs: ['lab-2024-5-good', 'lab-2024-5-bad', 'lab-2024-5-dijkstra'],
  exercises: ['ex-2024-5-a', 'ex-2024-5-b', 'ex-2024-5-c'],
  cards: ['card-2024-5-1', 'card-2024-5-2', 'card-2024-5-3'],
  requires: ['sec-6-1', 'sec-6-2', 'sec-6-4'],
  usedBy: [],
  terms: [
    { zh: 'Steiner 树', en: 'Steiner tree' },
    { zh: '终端', en: 'terminal', aliases: ['终端集 S'] },
    { zh: '多源最短路', en: 'multi-source shortest path' },
    { zh: 'Dijkstra 算法', en: "Dijkstra's algorithm" },
    { zh: '近似算法', en: 'approximation algorithm' },
    { zh: '近似比', en: 'approximation ratio' },
  ],
};

// ---------------------------------------------------------------------------
// 第六题
// ---------------------------------------------------------------------------

const sec6: Section = {
  id: 'exam-2024-6',
  chapter: 11,
  number: '六',
  title: '自同构群：成群、阶数与循环子群',
  page: 2,
  blocks: [
    {
      kind: 'callout',
      tone: 'tip',
      title: '考点速览',
      text: '六问的顺序是：先验群的四个条件，再构造「非循环但含循环子群」的例子，最后用 $K_n$、$P_n$、$C_n$ 凑出群阶 2、4、8。',
      items: [
        '**判据 1**：自同构在复合下成群——复合封闭（保邻接的双射复合后仍保邻接）、复合满足结合律、恒等映射是自同构、逆映射仍保邻接（由 $\\{u,v\\}\\in E\\iff\\{\\sigma(u),\\sigma(v)\\}\\in E$ 换元得到）。',
        '**判据 2**：$|\\mathrm{Aut}(K_n)|=n!$——$K_n$ 中任意两个不同顶点都相邻，所以顶点集上的**任何**置换都保邻接，$\\mathrm{Aut}(K_n)=S_n$；而 $|\\mathrm{Aut}(C_n)|=2n$、$|\\mathrm{Aut}(P_n)|=2$。',
        '**判据 3**：群阶 2、4、8 都可实现——$P_4$（度序列 $1,2,2,1$ 只允许整体翻转）、$C_4$ 加两个对角叶子（恰 4 个自同构）、$C_4$（4 个旋转加 4 个反射，$\\mathrm{Aut}(C_4)\\cong D_4$）。',
        '**判据 4**：非循环但含非平凡循环子群——$C_4$ 加两个对角叶子的 $\\mathrm{Aut}\\cong C_2\\times C_2$（阶 4、非循环，却有三个 2 阶循环子群）；$C_4$ 本身 $\\mathrm{Aut}\\cong D_4$ 也行，含 4 阶循环子群。',
        '**易错点**：$|\\mathrm{Aut}(C_4)|=8$ 不是 4；「非平凡的循环子群」不等于「群不是循环群」，例子要同时说明两点；$K_n$ 不要只数 $n$ 个轮换。',
      ],
    },
    {
      kind: 'heading',
      level: 3,
      text: '原题（逐字转写）',
      anchor: 'exam-2024-6-exam',
    },
    {
      kind: 'list',
      ordered: true,
      items: [
        '证明：图 $G$ 的所有自同构在复合关系下构成群。称其为 $G$ 的自同构群。',
        '证明或证伪：存在图 $G$，使得其自同构群不是循环群，但存在非平凡的循环子群。',
        '写出 $K_n$ 的自同构群阶数。',
        '证明或证伪：存在图 $G$，使得其自同构群阶为 2。',
        '证明或证伪：存在图 $G$，使得其自同构群阶为 4。',
        '证明或证伪：存在图 $G$，使得其自同构群阶为 8。',
      ],
      source: EXAM('六'),
    },
    {
      kind: 'heading',
      level: 3,
      text: '考点',
      anchor: 'exam-2024-6-points',
    },
    {
      kind: 'list',
      items: [
        '[[sec-1-3|1.3 图的关系]]：同构与自同构的定义（保邻接的双射），以及「从 $G$ 到自身的同构」这一特殊情形。',
        '群的基本概念（课堂补充）：封闭性、结合律、单位元、逆元；循环群与循环子群；群的阶。',
        '置换群：自同构是顶点集上的置换，$\\mathrm{Aut}(G)\\le S_n$；完全图、路、圈的自同构群。',
      ],
      source: SUP,
    },
    {
      kind: 'heading',
      level: 3,
      text: '思路',
      anchor: 'exam-2024-6-idea',
    },
    {
      kind: 'p',
      text: '第 (1) 问逐条验群的四个条件（封闭性、结合律、单位元、逆元）。第 (2) 问要找「非循环但含非平凡循环子群」，最省事的是构造一个自同构群同构于 $C_2\\times C_2$ 或 $D_4$ 的图。第 (3) 问用「$K_n$ 中任意置换都保邻接」。第 (4)(5)(6) 问分别找 $|\\mathrm{Aut}(G)|=2,4,8$ 的图：先用度序列把候选顶点固定住，再数剩下的置换。',
      source: SUP,
    },
    {
      kind: 'heading',
      level: 3,
      text: '参考解答（本站自撰）',
      anchor: 'exam-2024-6-sol',
    },
    {
      kind: 'list',
      ordered: true,
      items: [
        '**（1）证明成群。** 逐条验证群的四个条件。① 封闭性：设 $\\sigma,\\tau\\in\\mathrm{Aut}(G)$，则 $\\sigma\\circ\\tau$ 仍是 $V$ 上的双射，且 $\\{u,v\\}\\in E\\iff\\{\\tau(u),\\tau(v)\\}\\in E\\iff\\{\\sigma(\\tau(u)),\\sigma(\\tau(v))\\}\\in E$，所以 $\\sigma\\circ\\tau\\in\\mathrm{Aut}(G)$。② 结合律：映射复合本身满足结合律。③ 单位元：恒等映射 $id$ 保持邻接，是自同构。④ 逆元：自同构是双射，逆映射存在；由 $\\{u,v\\}\\in E\\iff\\{\\sigma(u),\\sigma(v)\\}\\in E$ 令 $u\'=\\sigma^{-1}(u)$、$v\'=\\sigma^{-1}(v)$，得 $\\{u\',v\'\\}\\in E\\iff\\{\\sigma(u\'),\\sigma(v\')\\}\\in E$，即 $\\sigma^{-1}$ 也保邻接，故 $\\sigma^{-1}\\in\\mathrm{Aut}(G)$。所以 $\\mathrm{Aut}(G)$ 在复合下构成群。',
        '**（2）真。** 取 $C_4$（顶点 $1,2,3,4$ 依次相连），再在两个相对的顶点 $1$、$3$ 上各挂一个叶子 $5$、$6$。自同构必须把 $\\{1,3\\}$ 映到自身、$\\{2,4\\}$ 映到自身、$\\{5,6\\}$ 映到自身，且叶子必须跟着它的邻点走，所以恰有 4 个自同构：恒等、$2\\leftrightarrow 4$、$1\\leftrightarrow 3$ 且 $5\\leftrightarrow 6$、$1\\leftrightarrow 3$ 且 $2\\leftrightarrow 4$ 且 $5\\leftrightarrow 6$。它们除恒等外都是 2 阶元，故 $\\mathrm{Aut}(G)\\cong C_2\\times C_2$，不是循环群，但有三个 2 阶循环子群。（另一个例子：$\\mathrm{Aut}(C_4)\\cong D_4$，阶 8，非循环，却含 4 阶循环子群。）',
        '**（3）$|\\mathrm{Aut}(K_n)|=n!$。** $K_n$ 中任意两个不同顶点都相邻，所以顶点集上的**任何**置换都保邻接，即 $\\mathrm{Aut}(K_n)=S_n$，阶为 $n!$。',
        '**（4）真。** 取 $P_4$（路 $1\\text{–}2\\text{–}3\\text{–}4$）。度序列是 $1,2,2,1$，自同构必须把 $\\{1,4\\}$ 映到自身、$\\{2,3\\}$ 映到自身，并保持相邻关系，于是只有恒等与翻转 $1\\leftrightarrow 4$、$2\\leftrightarrow 3$，$|\\mathrm{Aut}(P_4)|=2$。',
        '**（5）真。** 第 (2) 问中的图（$C_4$ 加两个对角叶子）自同构群阶为 4。',
        '**（6）真。** 取 $C_4$：它的自同构是 4 个旋转与 4 个反射，$\\mathrm{Aut}(C_4)\\cong D_4$，阶为 8。',
      ],
      source: SUP,
    },
    {
      kind: 'figure',
      id: 'fig-2024-6-c4p',
      caption: '自同构群阶为 4 的图：四边形 1–2–3–4，再在相对的顶点 1、3 上各挂一个叶子 5、6。自同构群是 Klein 四元群（阶 4，非循环）。',
      graph: G_C4_PENDANTS,
      source: SUP,
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: '易错点',
      items: [
        '**「非平凡的循环子群」不等于「群不是循环群」**：例子要同时说明两点——$C_2\\times C_2$ 里每个 2 阶子群都是循环子群，而群本身不是循环群。',
        '**$|\\mathrm{Aut}(C_4)|=8$ 不是 4**：4 个旋转加 4 个反射，且 $\\mathrm{Aut}(C_4)\\cong D_4$ 不是循环群。',
        '**$|\\mathrm{Aut}(P_4)|=2$**：度序列 $1,2,2,1$ 只允许「整体翻转」这一个非恒等自同构。',
        '**$|\\mathrm{Aut}(K_n)|=n!$**：$K_n$ 中**任何**置换都保邻接，不要只数 $n$ 个轮换。',
      ],
    },
    {
      kind: 'lab',
      lab: {
        id: 'lab-2024-6-p4',
        kind: 'custom',
        title: '① P4：|Aut| = 2',
        question: '只有两个自同构：恒等，以及把路整体翻转（1↔4、2↔3）。',
        graph: G_P4,
        allowed: ALLOWED,
        start: '1',
        params: { component: 'automorphism' },
        source: ORI,
      },
    },
    {
      kind: 'lab',
      lab: {
        id: 'lab-2024-6-c4',
        kind: 'custom',
        title: '② C4：|Aut| = 8（≅ D4）',
        question: '4 个旋转加 4 个反射，共 8 个自同构。它不是循环群，但有 4 阶循环子群（由旋转 90° 生成）。',
        graph: G_C4,
        allowed: ALLOWED,
        start: '1',
        params: { component: 'automorphism' },
        source: ORI,
      },
    },
    {
      kind: 'lab',
      lab: {
        id: 'lab-2024-6-order4',
        kind: 'custom',
        title: '③ C4 加两个对角叶子：|Aut| = 4',
        question: '数一数：把 {1,3} 与 {2,4} 各自映到自身、叶子跟着邻点走，恰有 4 个自同构，且除恒等外都是 2 阶元，所以 Aut ≅ C2 × C2。',
        graph: G_C4_PENDANTS,
        allowed: ALLOWED,
        start: '1',
        params: { component: 'automorphism' },
        source: ORI,
      },
    },
    {
      kind: 'heading',
      level: 3,
      text: '本节练习',
      anchor: 'exam-2024-6-ex',
    },
    {
      kind: 'exercise',
      exercise: {
        id: 'ex-2024-6-a',
        kind: 'derive',
        level: 1,
        prompt: '路 $P_5$（5 个顶点依次相连）的自同构群阶数是多少？请输入一个整数。',
        validator: 'number',
        validatorParams: { expect: 2 },
        answer: '2',
        hints: ['路只有「翻转」这一个非平凡对称。', '两个端点可以互换。'],
        solution: '$P_n$（$n\\ge 2$）只有恒等与整体翻转两个自同构，所以 $|\\mathrm{Aut}(P_5)|=2$。',
        source: ORI,
      },
    },
    {
      kind: 'exercise',
      exercise: {
        id: 'ex-2024-6-b',
        kind: 'derive',
        level: 2,
        prompt: '圈 $C_5$ 的自同构群阶数是多少？请输入一个整数。',
        validator: 'number',
        validatorParams: { expect: 10 },
        answer: '10',
        hints: ['圈的自同构 = 旋转 + 反射。', '$C_n$ 的自同构群是二面体群 $D_n$，阶 $2n$。'],
        solution: '$\\mathrm{Aut}(C_5)\\cong D_5$，5 个旋转加 5 个反射，阶为 $2\\times 5=10$。',
        source: ORI,
      },
    },
    {
      kind: 'exercise',
      exercise: {
        id: 'ex-2024-6-c',
        kind: 'proof',
        level: 3,
        prompt: '证明：若 $n$ 阶图 $G$ 满足 $|\\mathrm{Aut}(G)|=n!$，则 $G$ 是完全图 $K_n$ 或空图（没有边）。',
        hints: [
          '自同构是顶点置换，所以 Aut(G) 是 S_n 的子群。',
          '阶相同意味着 Aut(G) = S_n：每一个顶点置换都保邻接。',
          '如果图里既有边又有非边，会发生什么？',
        ],
        solution:
          '自同构是顶点集上的置换，故 $\\mathrm{Aut}(G)\\le S_n$；又 $|\\mathrm{Aut}(G)|=n!=|S_n|$，所以 $\\mathrm{Aut}(G)=S_n$，即**任意**顶点置换都保邻接。设图中有边 $\\{u,v\\}$。对任意两个不同顶点 $x,y$，存在置换把 $u$ 映到 $x$、把 $v$ 映到 $y$，于是 $\\{x,y\\}$ 也是边，所以所有点对都是边，$G=K_n$。若图中没有边，则 $G$ 是空图。',
        selfCheck: [
          '用到「Aut(G) 是 S_n 的子群」',
          '用到「阶相等 ⇒ 子群等于整个群」',
          '用到「存在置换把一条边的两个端点送到任意两个顶点」',
          '结论分成「有边 ⇒ 完全图」与「无边 ⇒ 空图」两种情况',
        ],
        source: ORI,
      },
    },
    {
      kind: 'heading',
      level: 3,
      text: '复习卡',
      anchor: 'exam-2024-6-cards',
    },
    {
      kind: 'cards',
      cards: [
        {
          id: 'card-2024-6-1',
          front: '为什么自同构的集合在复合下构成群？',
          back: '四个条件：复合封闭（保邻接的双射复合后仍保邻接）、复合满足结合律、恒等映射是自同构、自同构是双射且其逆映射仍保邻接。',
          oneLine: '封闭、结合、单位元、逆元——逆元来自「保邻接的等价刻画」。',
          tags: ['自同构群', '群'],
        },
        {
          id: 'card-2024-6-2',
          front: '常见图的自同构群阶数：$K_n$、$C_n$、$P_n$。',
          back: '$|\\mathrm{Aut}(K_n)|=n!$；$|\\mathrm{Aut}(C_n)|=2n$（$n\\ge 3$，二面体群）；$|\\mathrm{Aut}(P_n)|=2$（$n\\ge 2$，只有翻转）。',
          oneLine: '$K_n$ 是 $n!$，圈是 $2n$，路是 2。',
          tags: ['自同构群', '阶数'],
        },
        {
          id: 'card-2024-6-3',
          front: '给一个「自同构群不是循环群、但有非平凡循环子群」的例子。',
          back: '$C_4$ 加两个对角叶子：$\\mathrm{Aut}\\cong C_2\\times C_2$，阶 4、非循环，但有三个 2 阶循环子群。$C_4$ 本身也行：$\\mathrm{Aut}(C_4)\\cong D_4$，阶 8，含 4 阶循环子群。',
          oneLine: 'C2×C2 非循环，却满是 2 阶循环子群。',
          tags: ['循环群', '易错'],
        },
      ],
    },
  ],
  labs: ['lab-2024-6-p4', 'lab-2024-6-c4', 'lab-2024-6-order4'],
  exercises: ['ex-2024-6-a', 'ex-2024-6-b', 'ex-2024-6-c'],
  cards: ['card-2024-6-1', 'card-2024-6-2', 'card-2024-6-3'],
  requires: ['sec-1-3'],
  usedBy: ['exam-2024-7'],
  terms: [
    { zh: '自同构', en: 'automorphism' },
    { zh: '自同构群', en: 'automorphism group', aliases: ['Aut(G)'] },
    { zh: '群', en: 'group' },
    { zh: '群的阶', en: 'order of a group' },
    { zh: '循环群', en: 'cyclic group' },
    { zh: '置换群', en: 'permutation group', aliases: ['S_n'] },
    { zh: 'Klein 四元群', en: 'Klein four-group', aliases: ['C2×C2'] },
    { zh: '二面体群', en: 'dihedral group', aliases: ['D_n'] },
  ],
};

// ---------------------------------------------------------------------------
// 第七题
// ---------------------------------------------------------------------------

const sec7: Section = {
  id: 'exam-2024-7',
  chapter: 11,
  number: '七',
  title: '是否存在阶小于 6 的非交换群',
  page: 2,
  blocks: [
    {
      kind: 'callout',
      tone: 'tip',
      title: '考点速览',
      text: '按群的阶分类讨论：阶 1 是平凡群，阶 2、3、5 是素数阶，阶 4 只有两类；结论是原命题为假。',
      items: [
        '**判据 1**：结论是**证伪**——不存在阶小于 6 的非交换群；阶 6 才是第一个出现非交换群的阶，$S_3$（阶 6）非交换，例如 $(12)(23)\\ne(23)(12)$。',
        '**判据 2**：阶 2、3、5 是素数阶——由 Lagrange 定理，非单位元的阶整除群阶、只能等于群阶本身，于是 $\\langle a\\rangle$ 就是整个群，群循环因而交换；阶 1 只有平凡群。',
        '**判据 3**：阶 4 只有两类——有 4 阶元则 $G=\\langle a\\rangle\\cong C_4$；否则所有非单位元都是 2 阶，$G=\\{e,a,b,ab\\}\\cong C_2\\times C_2$，两者都交换。',
        '**易错点**：阶 4 必须分两类讨论，不能只说「阶 4 的群是循环群」——$C_2\\times C_2$ 就不是循环群；素数阶群必循环的依据是 Lagrange 定理。',
        '**易错点**：最小非交换群是 $S_3$（阶 6），不要举 $A_4$（阶 12）或 $D_4$（阶 8）；与图论的联系是 $|\\mathrm{Aut}(G)|=1$ 的非对称图对应的正是阶 1 的平凡群。',
      ],
    },
    {
      kind: 'heading',
      level: 3,
      text: '原题（逐字转写）',
      anchor: 'exam-2024-7-exam',
    },
    {
      kind: 'p',
      text: '证明或证伪：存在阶 < 6 的非交换群。',
      source: EXAM('七'),
    },
    {
      kind: 'heading',
      level: 3,
      text: '考点',
      anchor: 'exam-2024-7-points',
    },
    {
      kind: 'list',
      items: [
        '群的基本概念（课堂补充）：群的定义、元素的阶、交换群与非交换群。',
        'Lagrange 定理：元素的阶整除群的阶；素数阶群是循环群。',
        '阶为 4 的群的分类：$C_4$ 与 $C_2\\times C_2$；最小非交换群是 $S_3$（阶 6）。',
        '[[sec-1-3|1.3 图的关系]]：上一题的自同构群就是群，平凡群对应非对称图。',
      ],
      source: SUP,
    },
    {
      kind: 'heading',
      level: 3,
      text: '思路',
      anchor: 'exam-2024-7-idea',
    },
    {
      kind: 'p',
      text: '按群的阶分类讨论：阶 1 是平凡群；阶 2、3、5 是素数阶，由 Lagrange 定理必循环，因而交换；阶 4 只有 $C_4$ 与 $C_2\\times C_2$ 两类，也都交换。所以阶小于 6 的群全部交换，原命题为假，最后举 $S_3$ 说明阶 6 才是第一个出现非交换群的阶。',
      source: SUP,
    },
    {
      kind: 'heading',
      level: 3,
      text: '参考解答（本站自撰）',
      anchor: 'exam-2024-7-sol',
    },
    {
      kind: 'p',
      text: '**结论：证伪——不存在阶小于 6 的非交换群。** 阶小于 6 只有 1、2、3、4、5 五种，逐个看：',
      source: SUP,
    },
    {
      kind: 'list',
      ordered: true,
      items: [
        '**阶 1：** 只有平凡群 $\\{e\\}$，显然交换。',
        '**阶 2、3、5：** 都是素数阶。任取非单位元 $a$，由 Lagrange 定理 $a$ 的阶整除群的阶，只能等于群阶本身，于是 $\\langle a\\rangle$ 就是整个群，群是循环群，因而交换。',
        '**阶 4：** 由 Lagrange 定理，非单位元的阶只能是 2 或 4。若存在 4 阶元 $a$，则 $G=\\langle a\\rangle\\cong C_4$，交换。否则所有非单位元都是 2 阶：取 $a\\ne e$，再取 $b\\notin\\{e,a\\}$，则 $b$ 的阶是 2，且 $ab\\notin\\{e,a,b\\}$（否则分别推出 $b=a^{-1}=a$、$b=e$、$a=e$，都矛盾），$ab$ 也只能是 2 阶，于是 $G=\\{e,a,b,ab\\}\\cong C_2\\times C_2$，仍然交换。',
      ],
      source: SUP,
    },
    {
      kind: 'p',
      text: '所以阶小于 6 的群全部是交换群，原命题为假。阶 6 是第一个出现非交换群的阶：$S_3$（阶 6）不是交换群，例如 $(12)(23)\\ne(23)(12)$。',
      source: SUP,
    },
    {
      kind: 'callout',
      tone: 'intuition',
      title: '和图论的联系',
      text: '上一题的 $\\mathrm{Aut}(G)$ 就是群。这里的「阶 1 的群」在图论里很常见：非对称图（$|\\mathrm{Aut}(G)|=1$）的自同构群就是平凡群。下面的实验给出一张 6 个顶点的非对称图。',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: '易错点',
      items: [
        '**结论是「命题为假」**：原题问「阶小于 6 的群是否都是交换群」，反例必须给阶恰为 6 的 $S_3$，不能写成「成立」。',
        '**阶 4 要分两类讨论**：必须同时处理 $C_4$（有 4 阶元）与 $C_2\\times C_2$（所有非单位元都是 2 阶），不能只说「阶 4 的群是循环群」——$C_2\\times C_2$ 就不是循环群。',
        '**素数阶群必循环的依据是 Lagrange 定理**：非单位元的阶整除群阶，只能等于群阶本身。',
        '**最小非交换群是 $S_3$（阶 6）**：不要举 $A_4$（阶 12）或 $D_4$（阶 8）这类更大的例子。',
      ],
    },
    {
      kind: 'lab',
      lab: {
        id: 'lab-2024-7-asym',
        kind: 'custom',
        title: '① 平凡群：一张 6 点的非对称图',
        question:
          '这张图由三角形 1–3–4 加上三条「尾巴」组成：1 上挂 6，3 上挂 2，2 上再挂 5。度序列是 3,2,3,2,1,1，两个度为 1 的顶点 5、6 的邻点度数不同（2 与 3），所以它们不能互换，于是所有顶点都被逐个固定，自同构群只有恒等元——阶 1 的平凡群。',
        graph: G_ASYM,
        allowed: ALLOWED,
        start: '1',
        params: { component: 'automorphism' },
        source: ORI,
      },
    },
    {
      kind: 'heading',
      level: 3,
      text: '本节练习',
      anchor: 'exam-2024-7-ex',
    },
    {
      kind: 'exercise',
      exercise: {
        id: 'ex-2024-7-a',
        kind: 'understand',
        level: 2,
        prompt: '关于小阶群，下列哪些说法正确？（可多选）',
        multi: true,
        options: [
          {
            text: '素数阶群一定是循环群',
            correct: true,
            explain: '正确：任一非单位元的阶整除群阶，只能等于群阶，所以它生成整个群。',
          },
          {
            text: '阶为 4 的群按同构只有两类：$C_4$ 与 $C_2\\times C_2$',
            correct: true,
            explain: '正确：有 4 阶元就是 C4，否则所有非单位元都是 2 阶，就是 C2×C2。',
          },
          {
            text: '阶为 6 的群一定交换',
            correct: false,
            explain: '不正确：S3 是阶 6 的非交换群。',
          },
          {
            text: '阶为 1 的群是平凡群，交换',
            correct: true,
            explain: '正确：只有一个元素，没有可交换的对象。',
          },
        ],
        hints: ['Lagrange 定理怎么用？', '阶 6 有没有熟悉的非交换例子？'],
        solution: '正确的是第一、二、四条。$S_3$ 说明阶 6 已经可以非交换，所以「阶 < 6 才必然交换」是紧的。',
        source: ORI,
      },
    },
    {
      kind: 'exercise',
      exercise: {
        id: 'ex-2024-7-b',
        kind: 'derive',
        level: 2,
        prompt: '阶为 4 的群（按同构分类）一共有几个？请输入一个整数。',
        validator: 'number',
        validatorParams: { expect: 2 },
        answer: '2',
        hints: ['看非单位元的阶是 4 还是 2。', '有 4 阶元与没有 4 阶元各对应一类。'],
        solution: '两类：$C_4$（存在 4 阶元）与 $C_2\\times C_2$（所有非单位元都是 2 阶）。两者都是交换群。',
        source: ORI,
      },
    },
    {
      kind: 'exercise',
      exercise: {
        id: 'ex-2024-7-c',
        kind: 'proof',
        level: 2,
        prompt: '证明：阶为 5 的群是循环群。',
        hints: ['Lagrange 定理说元素的阶整除 5。', '5 是素数，非单位元的阶只能是几？'],
        solution:
          '设 $|G|=5$。任取非单位元 $a\\ne e$，由 Lagrange 定理 $a$ 的阶整除 5，而 $a\\ne e$ 所以其阶不是 1，只能是 5。于是 $\\langle a\\rangle$ 有 5 个元素，等于 $G$，故 $G$ 是循环群。',
        selfCheck: ['用到 Lagrange 定理', '说明非单位元的阶只能是 5', '由 ⟨a⟩ 的阶等于群阶推出 ⟨a⟩ = G'],
        source: ORI,
      },
    },
    {
      kind: 'heading',
      level: 3,
      text: '复习卡',
      anchor: 'exam-2024-7-cards',
    },
    {
      kind: 'cards',
      cards: [
        {
          id: 'card-2024-7-1',
          front: 'Lagrange 定理说了什么？有什么直接推论？',
          back: '群中元素的阶整除群的阶。推论：素数阶群是循环群（任一非单位元都生成整个群）。',
          oneLine: '元素的阶整除群阶 ⇒ 素数阶群必循环。',
          tags: ['Lagrange 定理', '循环群'],
        },
        {
          id: 'card-2024-7-2',
          front: '阶为 4 的群有哪几类？',
          back: '只有 $C_4$（有 4 阶元）与 $C_2\\times C_2$（所有非单位元都是 2 阶），两者都交换。',
          oneLine: 'C4 与 C2×C2，都交换。',
          tags: ['小阶群'],
        },
        {
          id: 'card-2024-7-3',
          front: '最小的非交换群是哪一个？阶是多少？',
          back: '$S_3$，阶 6。所以「阶 < 6 的群都交换」是紧的结论。',
          oneLine: 'S3（阶 6）是最小的非交换群。',
          tags: ['非交换群', 'S3'],
        },
      ],
    },
  ],
  labs: ['lab-2024-7-asym'],
  exercises: ['ex-2024-7-a', 'ex-2024-7-b', 'ex-2024-7-c'],
  cards: ['card-2024-7-1', 'card-2024-7-2', 'card-2024-7-3'],
  requires: ['sec-1-3', 'exam-2024-6'],
  usedBy: [],
  terms: [
    { zh: '交换群', en: 'abelian group' },
    { zh: '非交换群', en: 'non-abelian group' },
    { zh: 'Lagrange 定理', en: "Lagrange's theorem" },
    { zh: '元素的阶', en: 'order of an element' },
    { zh: '素数阶群', en: 'group of prime order' },
    { zh: '对称群', en: 'symmetric group', aliases: ['S_3', 'S_n'] },
    { zh: '非对称图', en: 'asymmetric graph' },
  ],
};

// ---------------------------------------------------------------------------
// 章节
// ---------------------------------------------------------------------------

export const exam2024: Chapter = {
  number: 11,
  title: '往年卷：问题求解（三）2024 秋期末',
  page: 1,
  opening:
    '本章是《问题求解（三）》2024 年秋季学期期末试卷的完整转写与参考解答，授课教师：程龚。**本站未获得官方答案**，所有解答、实验、练习与复习卡均为本站自撰，并已用穷举脚本逐条验算；原题部分逐字转写，不做任何改写。',
  sections: [sec0, sec1, sec2, sec3, sec4, sec5, sec6, sec7],
  cheatsheet: [
    {
      item: '五子棋状态图的最大度',
      condition: '度 = 空格数 $=225-(\\text{已落子数})$',
      pitfall: '最大度在空盘处取到；度随状态变化所以不是正则图',
    },
    {
      item: '状态图的二分性',
      condition: '按已落子数的奇偶性二染色',
      pitfall: '欧拉图要求所有度为偶，而空盘度 225 是奇数',
    },
    {
      item: '$F_n$ 的规模与圈',
      condition: '$|V|=2n+1$、$|E|=3n$、围长 = 周长 = 3',
      pitfall: '半径是 1（中心离心率为 1），直径才是 2',
    },
    {
      item: '$F_n$ 的匹配 / 覆盖 / 支配',
      condition: '$\\nu=\\gamma\'=n$、$\\rho=\\beta=n+1$、$\\alpha=n$、$\\gamma=1$',
      pitfall: '叶子之间有边：全部叶子不是独立集，{c} 也覆盖不了 a_i b_i',
    },
    {
      item: '$F_n$ 的染色',
      condition: '$\\chi=3$、$\\chi\'=2n$（$n\\ge 2$）',
      pitfall: '$n=1$ 时 $F_1=K_3$，$\\chi\'=3$；边染色要给出显式 $2n$ 染色',
    },
    {
      item: '$K_n$ 的三个边参数',
      condition: '$\\nu=\\lfloor n/2\\rfloor$、$\\rho=\\lceil n/2\\rceil$（$n\\ge2$）、$\\gamma\'=\\lfloor n/2\\rfloor$',
      pitfall: 'n=1 有孤立点，没有边覆盖；完全图的极大匹配就是最大匹配',
    },
    {
      item: '二部图最大点独立集',
      condition: '$\\alpha=|V|-\\nu$（König 定理）',
      algorithm: '最大匹配 + 交替路可达集 Z',
      complexity: '$O(m\\sqrt{n})$',
      pitfall: 'Z∩Y 必须全被饱和，否则就是增广路',
    },
    {
      item: 'Steiner 树近似算法',
      condition: '每轮一次多源 Dijkstra，共 k−1 轮',
      complexity: '$O(k(m+n\\log n))$',
      pitfall: '必须取 v_1∈S；最劣近似比 2(k−1)/k 由「星边 1 + 终端间边 2−ε」构造',
    },
    {
      item: '自同构群',
      condition: '$|\\mathrm{Aut}(K_n)|=n!$、$|\\mathrm{Aut}(C_n)|=2n$、$|\\mathrm{Aut}(P_n)|=2$',
      pitfall: '非循环但含循环子群：C2×C2（C4 加两个对角叶子）',
    },
    {
      item: '小阶群',
      condition: '素数阶群循环；阶 4 只有 C4 与 C2×C2',
      pitfall: '阶 < 6 都交换，最小非交换群是 S3（阶 6）',
    },
  ],
};
