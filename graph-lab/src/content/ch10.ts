// 第 10 章：平面（10.1 可平面图 / 10.2 面的染色）。
// 数值结论（面数、欧拉公式、面长和、对偶图、面色数、DMP 轨迹）均由
// materials/scratch/verify_ch10.py 与 materials/scratch/verify_python_snippets.py 验算。
import type { Chapter, GraphSpec, Section } from './types';

/**
 * 教材图 10.1(b)/(c)、图 10.3(a)：K5 去掉边 v1–v3。
 * ν = 5、ε = 9、ϕ = 6，六个面全是三角形；本站用直线画法，交叉数为 0。
 */
export const G101: GraphSpec = {
  vertices: [
    { label: '1', x: 200, y: 460 },
    { label: '2', x: 200, y: 100 },
    { label: '3', x: 420, y: 240 },
    { label: '4', x: 330, y: 280 },
    { label: '5', x: 620, y: 280 },
  ],
  edges: [
    { u: '1', v: '2' },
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

/** 教材图 10.3(b)：非连通平面图，ν = 8、ε = 8、ϕ = 3、w = 2；无限面 f3 的长度 l = 5 而边界只有 4 条边。 */
const G103B: GraphSpec = {
  vertices: [
    { label: '1', x: 180, y: 420 },
    { label: '2', x: 400, y: 90 },
    { label: '3', x: 400, y: 230 },
    { label: '4', x: 300, y: 330 },
    { label: '5', x: 500, y: 330 },
    { label: '6', x: 620, y: 420 },
    { label: '7', x: 680, y: 150 },
    { label: '8', x: 740, y: 230 },
  ],
  edges: [
    { u: '1', v: '2' },
    { u: '2', v: '3' },
    { u: '3', v: '4' },
    { u: '3', v: '5' },
    { u: '4', v: '5' },
    { u: '2', v: '6' },
    { u: '1', v: '6' },
    { u: '7', v: '8' },
  ],
};

/** 教材图 10.4：非极大可平面图（正方形加一条对角线），ν = 4、ε = 5、ϕ = 3。 */
const G104: GraphSpec = {
  vertices: [
    { label: '1', x: 180, y: 130 },
    { label: '2', x: 620, y: 130 },
    { label: '3', x: 180, y: 430 },
    { label: '4', x: 620, y: 430 },
  ],
  edges: [
    { u: '1', v: '2' },
    { u: '1', v: '3' },
    { u: '2', v: '4' },
    { u: '3', v: '4' },
    { u: '3', v: '2' },
  ],
};

/** 教材图 10.5：极大可平面图 K4，ν = 4、ε = 6 = 3·4 − 6、ϕ = 4，对偶图也是 K4，面色数 4。 */
const K4: GraphSpec = {
  vertices: [
    { label: '1', x: 400, y: 90 },
    { label: '2', x: 180, y: 400 },
    { label: '3', x: 620, y: 400 },
    { label: '4', x: 400, y: 270 },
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

/** K5（不可平面）：圆形布局，5 个顶点、10 条边。 */
const K5: GraphSpec = {
  vertices: [{ label: '1' }, { label: '2' }, { label: '3' }, { label: '4' }, { label: '5' }],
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

/** 教材图 10.2：完全二分图 K3,3（不可平面），外圈六边形加三条对角线。 */
const K33: GraphSpec = {
  vertices: [{ label: '1' }, { label: '2' }, { label: '3' }, { label: '4' }, { label: '5' }, { label: '6' }],
  edges: [
    { u: '1', v: '2' },
    { u: '2', v: '3' },
    { u: '3', v: '4' },
    { u: '4', v: '5' },
    { u: '5', v: '6' },
    { u: '6', v: '1' },
    { u: '1', v: '4' },
    { u: '2', v: '5' },
    { u: '3', v: '6' },
  ],
};

/** 教材图 10.6：彼得森图（不可平面），顶点与边的编号照原书。 */
const PETERSEN: GraphSpec = {
  vertices: [
    { label: '1', x: 400, y: 70 },
    { label: '2', x: 250, y: 440 },
    { label: '3', x: 550, y: 440 },
    { label: '4', x: 200, y: 180 },
    { label: '5', x: 400, y: 230 },
    { label: '6', x: 600, y: 180 },
    { label: '7', x: 330, y: 330 },
    { label: '8', x: 470, y: 330 },
    { label: '9', x: 150, y: 500 },
    { label: '10', x: 650, y: 500 },
  ],
  edges: [
    { u: '1', v: '4' },
    { u: '1', v: '6' },
    { u: '1', v: '5' },
    { u: '4', v: '7' },
    { u: '4', v: '9' },
    { u: '6', v: '8' },
    { u: '6', v: '10' },
    { u: '5', v: '2' },
    { u: '5', v: '3' },
    { u: '7', v: '3' },
    { u: '8', v: '2' },
    { u: '9', v: '2' },
    { u: '10', v: '3' },
    { u: '7', v: '8' },
    { u: '9', v: '10' },
  ],
};

/** 原创：三角形 1-2-3 挂一条悬挂边 1-4。1-4 是桥，对偶图在 f2 上出现自环，因而不存在正常面染色。 */
const T_BRIDGE: GraphSpec = {
  vertices: [
    { label: '1', x: 400, y: 90 },
    { label: '2', x: 180, y: 400 },
    { label: '3', x: 620, y: 400 },
    { label: '4', x: 400, y: 250 },
  ],
  edges: [
    { u: '1', v: '2' },
    { u: '2', v: '3' },
    { u: '3', v: '1' },
    { u: '1', v: '4' },
  ],
};

/** 教材图 10.9(c)：图 10.9(b) 的对偶图（教材图面画出的是简单化的 7 条边），点色数 = 面色数 = 3。 */
const G109_DUAL: GraphSpec = {
  vertices: [
    { label: 'f1', x: 150, y: 280 },
    { label: 'f3', x: 380, y: 150 },
    { label: 'f4', x: 380, y: 410 },
    { label: 'f2', x: 580, y: 280 },
    { label: 'f5', x: 700, y: 280 },
  ],
  edges: [
    { u: 'f1', v: 'f3' },
    { u: 'f1', v: 'f4' },
    { u: 'f3', v: 'f4' },
    { u: 'f3', v: 'f2' },
    { u: 'f4', v: 'f2' },
    { u: 'f3', v: 'f5' },
    { u: 'f4', v: 'f5' },
  ],
};

/** 原创练习用图：正六边形加一条对角弦，ν = 6、ε = 7、ϕ = 3。 */
const HEX_CHORD: GraphSpec = {
  vertices: [
    { label: '1', x: 400, y: 80 },
    { label: '2', x: 630, y: 210 },
    { label: '3', x: 630, y: 420 },
    { label: '4', x: 400, y: 500 },
    { label: '5', x: 170, y: 420 },
    { label: '6', x: 170, y: 210 },
  ],
  edges: [
    { u: '1', v: '2' },
    { u: '2', v: '3' },
    { u: '3', v: '4' },
    { u: '4', v: '5' },
    { u: '5', v: '6' },
    { u: '6', v: '1' },
    { u: '1', v: '4' },
  ],
};

const ALLOWED = { selfLoops: false, multiEdges: false, negativeWeights: false, disconnected: false };
const ALLOWED_DISCONNECTED = { selfLoops: false, multiEdges: false, negativeWeights: false, disconnected: true };

// ---------------------------------------------------------------------------
// 10.1 的伪代码与 Python 参考实现
// ---------------------------------------------------------------------------

/** 教材算法 10.1（DMP 算法伪代码，印刷页 155），行号与原书一致。 */
const DMP_PSEUDOCODE = [
  'H = ⟨V_H, E_H⟩ ← G 中任意一个圈;',
  '将 H 映射到平面上;',
  'while H ≠ G do',
  '|   foreach B_i ∈ G 的所有 H 片段 do',
  '|   |   B_i.F ← ∅;',
  '|   |   foreach f_j ∈ H 的平面图的所有面 do',
  '|   |   |   if f_j 的边界含 B_i 的所有固定点 then',
  '|   |   |   |   B_i.F ← B_i.F ∪ {f_j};',
  '|   |   if B_i.F = ∅ then',
  '|   |   |   输出 (G 是不可平面图);',
  '|   |   else if |B_i.F| = 1 then',
  '|   |   |   B ← B_i;',
  '|   if B = null then',
  '|   |   B ← G 的任意一个 H 片段;',
  '|   P ← B 中任意两个固定点间的一条路;',
  '|   f ← B.F 中任意一个面;',
  '|   将 P 映射到平面上的 f 内;',
  '|   V_H ← V_H ∪ P 经过的顶点的集合;',
  '|   E_H ← E_H ∪ P 经过的边的集合;',
  '输出 (G 是可平面图);',
];

const DMP_PYTHON = `from collections import deque


def _cycle(adj):
    """BFS 找一个圈（教材第 1 行「G 中任意一个圈」）。"""
    for s in sorted(adj):
        dist, par = {s: 0}, {s: None}
        dq = deque([s])
        while dq:
            u = dq.popleft()
            for w in sorted(adj[u]):
                if w not in dist:
                    dist[w] = dist[u] + 1
                    par[w] = u
                    dq.append(w)
                elif par[u] != w:
                    pu, pw = [u], [w]
                    while par[pu[-1]] is not None:
                        pu.append(par[pu[-1]])
                    while par[pw[-1]] is not None:
                        pw.append(par[pw[-1]])
                    a = next(x for x in pu if x in pw)
                    return pu[:pu.index(a) + 1] + pw[:pw.index(a)][::-1]
    return None


def _faces(rot):
    """由环绕顺序 rot[v]（v 的邻点环绕列表）求面：每个面给出一串顶点。"""
    nxt = {}
    for v, lst in rot.items():
        for i, w in enumerate(lst):
            nxt[(v, w)] = lst[(i + 1) % len(lst)]
    seen, faces = set(), []
    for v in rot:
        for w in rot[v]:
            if (v, w) in seen:
                continue
            cv, cw, walk = v, w, []
            while (cv, cw) not in seen:
                seen.add((cv, cw))
                walk.append(cv)
                cv, cw = cw, nxt[(cw, cv)]
            faces.append(walk)
    return faces


def _fragments(V, adj, in_V, in_E):
    """G 的所有 H 片段：(顶点集, 固定点集, 片段自己的边)。"""
    frags, used = [], set()
    for u in V:                                   # 情形一：两端都在 V_H 里的一条边
        if u not in in_V:
            continue
        for v in sorted(adj[u]):
            key = tuple(sorted((u, v)))
            if v in in_V and key not in in_E and key not in used:
                used.add(key)
                frags.append(({u, v}, {u, v}, [(u, v)]))
    seen = set()
    for s in V:                                   # 情形二：G − V_H 的一个分支 + 关联边
        if s in in_V or s in seen:
            continue
        comp, dq = set(), deque([s])
        seen.add(s)
        while dq:
            x = dq.popleft()
            comp.add(x)
            for w in adj[x]:
                if w not in in_V and w not in seen:
                    seen.add(w)
                    dq.append(w)
        es, attach = [], set()
        for x in sorted(comp):
            for w in adj[x]:
                if w in in_V:
                    attach.add(w)
                if w in comp or w in in_V:
                    es.append((x, w))
        frags.append((comp | attach, attach, es))
    return frags


def dmp(adj):
    """DMP 算法（教材算法 10.1）。adj: {顶点: 邻点列表}，要求简单 2 连通。
    返回 (可平面?, 各顶点的环绕顺序, 每轮轨迹)。"""
    V = sorted(adj)
    E = sorted({tuple(sorted((u, v))) for u in adj for v in adj[u] if u != v})
    cyc = _cycle(adj)
    if cyc is None:                               # 没有圈：树或森林，天然可平面
        return True, {v: list(adj[v]) for v in V}, []

    rot = {v: [] for v in V}
    in_V, in_E = set(cyc), set()
    k = len(cyc)
    for i in range(k):                            # 第 1–2 行
        rot[cyc[i]] = [cyc[i - 1], cyc[(i + 1) % k]]
        in_E.add(tuple(sorted((cyc[i], cyc[(i + 1) % k]))))

    trace = []
    while len(in_E) < len(E):                     # 第 3 行
        faces = _faces({v: rot[v] for v in V if rot[v]})
        frags = _fragments(V, adj, in_V, in_E)
        if not frags:
            break
        # 第 4–8 行：F 属性值 = 边界含该片段所有固定点的面
        F = [[j for j, f in enumerate(faces) if att and att <= set(f)] for _, att, _ in frags]
        if any(len(x) == 0 for x in F):           # 第 9–10 行
            trace.append(('nonplanar', sorted(in_V)))
            return False, rot, trace
        B = next((i for i, x in enumerate(F) if len(x) == 1), 0)   # 第 11–14 行
        att, es = frags[B][1], frags[B][2]
        nbr = {}
        for (u, v) in es:
            nbr.setdefault(u, []).append(v)
            nbr.setdefault(v, []).append(u)
        a0, b0 = sorted(att)[0], sorted(att)[-1]
        prev, dq = {a0: None}, deque([a0])        # 第 15 行：片段内两个固定点间的一条路
        while dq:
            x = dq.popleft()
            if x == b0:
                break
            for w in sorted(nbr.get(x, [])):
                if w not in prev:
                    prev[w] = x
                    dq.append(w)
        path, x = [], b0
        while x is not None:
            path.append(x)
            x = prev[x]
        path.reverse()
        f = faces[F[B][0]]                        # 第 16 行
        ia, ib = f.index(a0), f.index(b0)
        for v, i, nb in ((a0, ia, path[1]), (b0, ib, path[-2])):
            rot[v].insert(rot[v].index(f[i - 1]) + 1, nb)   # 第 17 行：把 P 画进 f 内
        for i in range(1, len(path) - 1):
            rot[path[i]] = [path[i - 1], path[i + 1]]
        for i in range(len(path) - 1):            # 第 18–19 行
            in_E.add(tuple(sorted((path[i], path[i + 1]))))
        in_V.update(path)
        trace.append(('round', sorted(att), path, len(faces)))
    return True, rot, trace                       # 第 20 行


G = {'1': ['2', '4', '5'], '2': ['1', '3', '4', '5'], '3': ['2', '4', '5'],
     '4': ['1', '2', '3', '5'], '5': ['1', '2', '3', '4']}
print('图 10.1(b) 可平面 =', dmp(G)[0])
for t in dmp(G)[2]:
    print('   ', t)
K5 = {str(i): [str(j) for j in range(1, 6) if j != i] for i in range(1, 6)}
print('K5 可平面 =', dmp(K5)[0])
K33 = {'1': ['4', '5', '6'], '2': ['4', '5', '6'], '3': ['4', '5', '6'],
       '4': ['1', '2', '3'], '5': ['1', '2', '3'], '6': ['1', '2', '3']}
print('K3,3 可平面 =', dmp(K33)[0])`;

// ---------------------------------------------------------------------------
// 10.2 的伪代码与 Python 参考实现
// ---------------------------------------------------------------------------

const FACE_COLOR_PSEUDOCODE = [
  '由旋转系统求面：每个面是半边遍历得到的一个闭游走;',
  '构造对偶图：每个面一个顶点，每条原边一条对偶边;',
  '若某条原边是桥，它两侧是同一个面，对偶图出现自环 → 不存在正常面染色;',
  '面按「相邻面个数」降序排列，加速回溯;',
  'k 从 1 递增，逐一尝试用 k 种颜色给对偶图做正常点染色;',
  '最小的可行 k 就是面色数（平面图不超过 4，四色定理）;',
];

const FACE_COLOR_PYTHON = `def faces_from_rotation(rot):
    """rot[v] = v 的邻点环绕顺序。返回每个面的顶点游走列表。"""
    nxt = {}
    for v, lst in rot.items():
        for i, w in enumerate(lst):
            nxt[(v, w)] = lst[(i + 1) % len(lst)]
    seen, faces = set(), []
    for v in rot:
        for w in rot[v]:
            if (v, w) in seen:
                continue
            cv, cw, walk = v, w, []
            while (cv, cw) not in seen:
                seen.add((cv, cw))
                walk.append(cv)
                cv, cw = cw, nxt[(cw, cv)]
            faces.append(walk)
    return faces


def dual_edges(faces):
    """对偶图的边：每条原边两侧的两个面；桥两侧是同一个面，得到 (i, i) 自环。"""
    owner = {}
    for i, walk in enumerate(faces):
        for j, v in enumerate(walk):
            owner[(v, walk[(j + 1) % len(walk)])] = i
    return [(i, owner[(w, v)]) for (v, w), i in owner.items() if v < w]


def face_chromatic_number(faces, dual):
    """回溯求面色数。对偶图有自环（原图有桥）时面与自己相邻，返回 None。"""
    n = len(faces)
    nbr = [set() for _ in range(n)]
    for a, b in dual:
        if a == b:
            return None
        nbr[a].add(b)
        nbr[b].add(a)
    order = sorted(range(n), key=lambda i: -len(nbr[i]))
    for k in range(1, n + 1):
        color = [0] * n

        def bt(i):
            if i == n:
                return True
            v = order[i]
            used = {color[u] for u in nbr[v] if color[u]}
            for c in range(1, k + 1):
                if c in used:
                    continue
                color[v] = c
                if bt(i + 1):
                    return True
                color[v] = 0
            return False

        if bt(0):
            return k, color
    return None


# 教材图 10.5：K4 的平面嵌入（v1 上、v2 左下、v3 右下、v4 在内部）
K4 = {'1': ['4', '2', '3'], '2': ['1', '4', '3'], '3': ['1', '2', '4'], '4': ['3', '2', '1']}
f = faces_from_rotation(K4)
d = dual_edges(f)
print('K4 面数 =', len(f), ' 对偶边数 =', len(d), ' 面色数 =', face_chromatic_number(f, d))

# 三角形 1-2-3 挂一条悬挂边 1-4：1-4 是桥，对偶图有自环
T = {'1': ['2', '4', '3'], '2': ['1', '3'], '3': ['1', '2'], '4': ['1']}
f = faces_from_rotation(T)
d = dual_edges(f)
print('挂桥的面数 =', len(f), ' 对偶边 =', d)
print('面色数 =', face_chromatic_number(f, d))`;

// ---------------------------------------------------------------------------
// 10.1 可平面图
// ---------------------------------------------------------------------------

const sec101: Section = {
  id: 'sec-10-1',
  chapter: 10,
  number: '10.1',
  title: '可平面图',
  page: 150,
  opening:
    '某电路版图如图 10.1(a) 所示，用线路连接了若干器件。若仅用单层电路板制作该电路，则需要优化电路版图的设计，使线路间不交叉。',
  subsections: [
    { number: '10.1.1', title: '理论', page: 150 },
    { number: '10.1.2', title: '算法', page: 154 },
  ],
  blocks: [
    {
      kind: 'p',
      text: '把器件表示为顶点、连接器件的线路表示为边，就得到图 10.1(b)。问题是：**这个图是否存在一种在平面上的画法，使任意两条边不交叉？** 图 10.1(c) 给出了这样的一种画法。但一般情况下怎么判定？这就是本节要解决的全部问题：先建立「可平面图 / 面 / 欧拉公式」这套语言，再用极大可平面图的边数上界和库拉托夫斯基、瓦格纳两个充要条件刻画它，最后给出可执行的判定算法 DMP。',
      source: { tag: 'textbook', page: 150 },
    },
    {
      kind: 'callout',
      tone: 'tip',
      title: '考点速览',
      items: [
        '**欧拉公式**：连通图的平面图满足 $\\nu-\\varepsilon+\\phi=2$；有 $w$ 个连通分支时 $\\nu-\\varepsilon+\\phi=w+1$（推论 10.1）。面数 $\\phi$ 是**平面图**的属性，不是图的属性——同一个图换一种画法，$\\phi$ 可能变。',
        '**面长恒等式**：$\\sum_i l(f_i)=2\\varepsilon$（定理 10.2）。它和欧拉公式合起来是所有计数题的两把钥匙。',
        '**边数上界**：阶 $n\\ge 3$ 的极大可平面图 $\\varepsilon=3n-6$（定理 10.3）；简单可平面图 $\\varepsilon\\le 3n-6$（推论 10.2）。由此推出「必有顶点度 $\\le 5$」，$n\\le 11$ 时还可加强到「必有顶点度 $\\le 4$」。',
        '**两个充要条件**：不含 $K_5$ 或 $K_{3,3}$ 的**边剖分**子图（库拉托夫斯基，定理 10.4）；不含可**边收缩**成 $K_5$ 或 $K_{3,3}$ 的子图（瓦格纳，定理 10.5）。',
        '**DMP 算法**：从任意一个圈出发，每轮把一个 $H$ 片段里的一条路画进某个面内；一旦某个片段的 $F$ 属性值为空集就判定不可平面（算法 10.1）。复杂度 $O(n^2)$。',
        '易错①：**面的长度 $l(f)$ 不等于面的边界边数**。边界可能由多条闭路线组成（图 10.3(b) 的 $f_3$ 边界只有 4 条边，$l(f_3)=5$），一条桥还会在同一个面的边界里出现两次。',
        '易错②：**非连通图的无限面只有一个**。各分支的外部区域合并成同一个面，所以 $\\phi$ 要按 $\\nu-\\varepsilon+\\phi=w+1$ 算，而不是把各分支的面数直接相加。',
        '易错③：$3n-6$ 只对**简单**图成立。带重边或自环的图要先删掉它们（自环和重边不影响可平面性）再用上界。',
      ],
    },
    {
      kind: 'heading',
      level: 3,
      text: '定义、欧拉公式与面长',
      anchor: 'sec-10-1-def',
    },
    {
      kind: 'definition',
      id: 'def-planar',
      label: '定义 可平面图 / 平面嵌入 / 平面图 / 不可平面图',
      text: '对于图 $G=\\langle V,E\\rangle$，将 $G$ 画在平面上的**画法**（drawing）是一个单射函数 $dr$：将每个顶点 $v\\in V$ 映射到平面上的一个坐标点 $dr(v)$，将每条边 $(u,v)\\in E$ 映射到平面上的一条 $dr(u)$-$dr(v)$ 曲线。若边集 $E$ 中任意两条边映射到的平面曲线不交叉，即没有除端点外的公共坐标点，则 $G$ 称作**可平面图**（planar graph），$dr$ 称作 $G$ 的**平面嵌入**（planar embedding），映射到平面上的结果称作 $G$ 的**平面图**（plane graph）；否则 $G$ 称作**不可平面图**（non-planar graph）。',
      counterexample:
        '「可平面图」是**图**的性质，「平面图」是**画法**的结果，两者不能混用：同一个可平面图可以有多种平面图，它们的面数 $\\phi$ 与面的边界都可能不同。本章若无特殊说明，讨论的图包括非简单图。',
      source: { tag: 'textbook', page: 150, bookRef: '定义 10.1（可平面图）', errata: '原书未给该定义编号，正文中以黑体术语给出' },
    },
    {
      kind: 'definition',
      id: 'def-face',
      label: '定义 面 / 无限面 / 有限面 / 面数',
      text: '平面图 $H$ 将平面分隔出的**极大相连区域**（不含平面图自身）称作 $H$ 的**面**（face）。面积无限的面称作**无限面**（unbounded face），又称**外部面**（outer face）；面积有限的面称作**有限面**（bounded face），又称**内部面**（inner face）。平面图 $H$ 的面的数量称作 $H$ 的**面数**（number of faces），记作 $\\phi(H)$。',
      counterexample:
        '面是「极大相连区域」，所以**非连通平面图的各分支的外部区域连成同一个面**：图 10.3(b) 有 2 个连通分支、2 个有限面，但只有 1 个无限面，$\\phi=3$。把两个分支各自的面数直接相加会得到 4，是错的。',
      source: { tag: 'textbook', page: 151 },
    },
    {
      kind: 'figure',
      id: 'fig-10-3a',
      caption: '图 10.3(a)：面数为 6 的平面图（本站用直线画法，交叉数为 0；六个面全是三角形，与原书的面划分一致）',
      source: { tag: 'textbook', page: 151 },
      graph: G101,
      note: '原书把边 {v2, v5}、{v1, v5} 画成绕行的大弧线，本站画布只画直线段，因此顶点位置与原书不同，但图与面结构相同。',
    },
    {
      kind: 'theorem',
      id: 'thm-10-1',
      label: '定理 10.1（欧拉公式）',
      problem: '不实际去数面，能不能由阶和边数直接算出平面图的面数？',
      statement: '对于任意一个连通图 $G$ 的平面图 $H$：$\\nu(G)-\\varepsilon(G)+\\phi(H)=2$。',
      idea: '对边数归纳。树的面数是 1，公式成立；每加一条不产生新分支的边，要么把一个面一分为二（$\\varepsilon$ 加 1、$\\phi$ 加 1），要么是桥（$\\varepsilon$ 加 1、$\\phi$ 不变）——两种情形都保持 $\\nu-\\varepsilon+\\phi$ 不变。',
      proof: [
        { text: '连通图 $G$ 有生成树 $T$。$T$ 的平面图没有圈，平面被分成 1 个面，且 $\\nu(T)-\\varepsilon(T)=\\nu-(n-1)=1$，故 $\\nu-\\varepsilon+\\phi=1+1=2$，公式对 $T$ 成立。', basis: '树的性质与面的定义' },
        { text: '把 $G$ 的边按「先 $T$ 的边、后非树边」的顺序逐条加入。每加入一条非树边 $e$，它的两个端点在当前子图中已连通，故 $e$ 落在当前某个面 $f$ 的内部，并把 $f$ 分成两个面：$\\varepsilon$ 加 1，$\\phi$ 加 1，$\\nu$ 不变。', basis: '连通性与面的定义' },
        { text: '于是每一步 $\\nu-\\varepsilon+\\phi$ 都不变，始终等于 2，即 $\\nu(G)-\\varepsilon(G)+\\phi(H)=2$。', basis: '归纳不变式' },
      ],
      proofSource: { tag: 'supplement' },
      necessity:
        '「连通」是必要的：非连通图有 $w$ 个分支时公式变成 $\\nu-\\varepsilon+\\phi=w+1$（推论 10.1）。若直接把 $\\nu-\\varepsilon+\\phi=2$ 用到非连通图上，会少算 $w-1$ 个面。',
      logicalForm: '必要',
      source: { tag: 'textbook', page: 152, bookRef: '定理 10.1' },
    },
    {
      kind: 'theorem',
      id: 'cor-10-1',
      label: '推论 10.1',
      problem: '图不连通时欧拉公式怎么改？',
      statement: '对于任意一个有 $w$ 个连通分支的图 $G$ 的平面图 $H$：$\\nu(G)-\\varepsilon(G)+\\phi(H)=w+1$。',
      idea: '把各分支的平面图分开数：第 $i$ 个分支自身满足 $\\nu_i-\\varepsilon_i+\\phi_i=2$；但把它们画在同一个平面上时，各分支的外部面会合并成一个面，面数共减少 $w-1$。',
      proof: [
        { text: '设 $G$ 的连通分支为 $G_1,\\dots,G_w$，各自平面图的面数为 $\\phi_i$。由定理 10.1，$\\nu_i-\\varepsilon_i+\\phi_i=2$。', basis: '定理 10.1' },
        { text: '把它们画在同一个平面上后，每个分支的外部面都与「其余所有分支所在的外部区域」相连，于是这 $w$ 个外部面合并成 1 个面：$\\phi=\\sum_i\\phi_i-(w-1)$。', basis: '面的定义（极大相连区域）' },
        { text: '相加得 $\\nu-\\varepsilon+\\sum_i\\phi_i=2w$，代入上式得 $\\nu-\\varepsilon+\\phi=2w-(w-1)=w+1$。', basis: '代数整理' },
      ],
      proofSource: { tag: 'supplement' },
      logicalForm: '必要',
      source: { tag: 'textbook', page: 152, bookRef: '推论 10.1' },
    },
    {
      kind: 'definition',
      id: 'def-face-boundary',
      label: '定义 面的边界',
      text: '对于图 $G$ 的平面图的面 $f$，与 $f$ 在平面上相邻的坐标点对应的 $G$ 的顶点和边形成的子图称作 $f$ 的**边界**（boundary）。',
      counterexample:
        '边界是一个**子图**，它的边数与面的长度是两个不同的量。图 10.3(b) 的 $f_3$ 边界含 4 条边 $(v_1,v_2),(v_2,v_6),(v_6,v_1),(v_7,v_8)$，但分隔出 $f_3$ 的闭路线是 $v_1,v_2,v_6,v_1$ 与 $v_7,v_8,v_7$，$l(f_3)=3+2=5$。',
      source: { tag: 'textbook', page: 152 },
    },
    {
      kind: 'definition',
      id: 'def-face-length',
      label: '定义 面的长度',
      text: '图 $G$ 的平面图的面 $f$ 的**长度**（length）是从平面分隔出 $f$ 的 $G$ 中闭路线的长度的和，记作 $l(f)$。',
      counterexample:
        '面的长度 $\\ge$ 边界边数，等号只在「边界恰由一条简单闭路线组成、且没有桥在边界里出现两次」时成立。$K_2$ 的两个面长度都是 2、边界都只有 1 条边，就是最小的反例。',
      source: { tag: 'textbook', page: 152, errata: '按勘误补入「⋯⋯长度的和，即经过 f 的边界中所有顶点和边的一组闭路线的长度和的最小值，记作 l(f)⋯⋯」' },
    },
    {
      kind: 'errata',
      items: [
        {
          page: 152,
          location: '「面的长度」定义处（思考题 10.14 下方第 2 行）',
          applicable: true,
          printed: '图 G 的平面图的面 f 的长度（length）是从平面分隔出 f 的 G 中闭路线的长度的和，记作 l(f)。',
          corrected: '在「⋯⋯长度的和」之前增加一句：「⋯⋯长度的和，即经过 f 的边界中所有顶点和边的一组闭路线的长度和的最小值，记作 l(f)⋯⋯」（致谢：贺龄瑞）',
          affects: ['本节 def-face-length 的讲义表述', '思考题 10.15 的结论'],
          status: 'verified',
        },
      ],
    },
    {
      kind: 'theorem',
      id: 'thm-10-2',
      label: '定理 10.2',
      problem: '所有面的长度加起来是多少？能不能不逐个面去数？',
      statement: '对于任意一个图 $G$ 的平面图 $H$，$H$ 的所有面的长度的和等于 $G$ 的边数的 2 倍：$\\sum_{i=1}^{\\phi(H)} l(f_i)=2\\cdot\\varepsilon(G)$。',
      idea: '每条边恰有两个「侧」。非桥的两个侧分属两个面，各贡献 1；桥的两个侧都在同一个面里，在那个面的闭路线中这条边被走两次，仍贡献 2。',
      proof: [
        { text: '把每条边 $e$ 看成两条有向的半边（dart）。平面图的每个面 $f$ 的闭路线恰好用掉 $l(f)$ 条半边。', basis: '面的长度的定义' },
        { text: '对所有面求和，$\\sum_i l(f_i)$ 等于半边的总数。而半边总数恰好是 $2\\varepsilon(G)$：每条边提供两条方向相反的半边。', basis: '半边计数' },
        { text: '故 $\\sum_{i=1}^{\\phi(H)} l(f_i)=2\\varepsilon(G)$。', basis: '代数整理' },
      ],
      proofSource: { tag: 'supplement' },
      necessity:
        '这个恒等式对**任何**平面图都成立，不需要连通、简单或阶 $\\ge 3$ 之类的假设；但它对**非平面图**没有意义——「面」只在平面图上才有定义。',
      logicalForm: '必要',
      source: { tag: 'textbook', page: 152, bookRef: '定理 10.2' },
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: '面的长度 ≠ 面的边界边数（思考题 10.15）',
      text: '不相等。两个来源：① 面的边界可能由**多条**闭路线组成（图 10.3(b) 的 $f_3$ 由 $v_1,v_2,v_6,v_1$ 与 $v_7,v_8,v_7$ 两条闭路线围成，边界 4 条边、长度 5）；② **桥**在同一个面的边界里出现两次，贡献长度 2 但只算 1 条边。所以做题时一定要区分「$l(f)$」和「边界边数」。',
    },
    {
      kind: 'lab',
      lab: {
        id: 'lab-10-1-embedding',
        kind: 'algo-player',
        title: '① 数面并验欧拉公式',
        question:
          '切换下面四张图，先自己数一遍面数 $\\phi$，再对照算法算出的面数与欧拉公式是否成立。$K_5$、$K_{3,3}$ 会被判定为不可平面——注意此时「面数」根本不存在。',
        graph: G101,
        allowed: ALLOWED,
        params: {
          algorithm: 'planar-embedding',
          variants: [
            { label: '图 10.1(b)：K5 去一条边', graph: G101 },
            { label: '图 10.5：K4', graph: K4 },
            { label: 'K5（不可平面）', graph: K5 },
            { label: '图 10.2：K3,3（不可平面）', graph: K33 },
          ],
        },
        source: { tag: 'original' },
      },
    },
    {
      kind: 'heading',
      level: 3,
      text: '极大可平面图与两个充要条件',
      anchor: 'sec-10-1-maximal',
    },
    {
      kind: 'definition',
      id: 'def-maximal-planar',
      label: '定义 极大可平面图',
      text: '若简单可平面图 $G$ 不是任何简单可平面图的生成真子图，则 $G$ 称作**极大可平面图**（maximal planar graph）。',
      counterexample:
        '「极大」是**边数**意义下的极大，不是阶数意义下的极大，而且只在**简单可平面图**里比较。图 10.4（正方形加一条对角线）可平面，但补上边 $\\{v_1,v_4\\}$ 后仍是可平面图，所以它不是极大可平面图；图 10.5（$K_4$）才是。',
      source: { tag: 'textbook', page: 153 },
    },
    {
      kind: 'figure',
      id: 'fig-10-4',
      caption: '图 10.4：非极大可平面图（ν = 4、ε = 5、ϕ = 3；补上边 1–4 就得到图 10.5）',
      source: { tag: 'textbook', page: 153 },
      graph: G104,
    },
    {
      kind: 'figure',
      id: 'fig-10-5',
      caption: '图 10.5：极大可平面图 K4（ν = 4、ε = 6 = 3·4 − 6、ϕ = 4，四个面全是三角形）',
      source: { tag: 'textbook', page: 153 },
      graph: K4,
    },
    {
      kind: 'theorem',
      id: 'thm-10-3',
      label: '定理 10.3',
      problem: '边数最多的可平面图到底有多少条边？',
      statement: '对于任意一个阶为 $n$（$n\\ge 3$）的极大可平面图 $G$：$\\varepsilon(G)=3n-6$。',
      idea: '极大可平面图的每个面都是三角形（否则可以把面的两个不相邻顶点连起来而不破坏可平面性）。于是 $3\\phi=2\\varepsilon$，与欧拉公式联立解出 $\\varepsilon$。',
      proof: [
        { text: '阶 $\\ge 3$ 的极大可平面图连通且 2 连通，故没有桥，每个面的边界是一条长度 $\\ge 3$ 的闭路线。', basis: '极大可平面图的结构（思考题 10.18、10.19）' },
        { text: '若某个面 $f$ 的边界长度 $\\ge 4$，取边界上不相邻的两个顶点 $u,v$。它们在 $G$ 中不相邻（否则这条边会把这个面再分开），于是 $G+uv$ 仍是简单可平面图，与极大性矛盾。故每个面的长度恰为 3。', basis: '极大性的定义' },
        { text: '由定理 10.2，$3\\phi=\\sum_i l(f_i)=2\\varepsilon$。由定理 10.1，$n-\\varepsilon+\\phi=2$。', basis: '定理 10.1、定理 10.2' },
        { text: '把 $\\phi=2\\varepsilon/3$ 代入欧拉公式：$n-\\varepsilon+2\\varepsilon/3=2$，即 $\\varepsilon=3n-6$。', basis: '代数整理' },
      ],
      proofSource: { tag: 'supplement' },
      necessity:
        '$n\\ge 3$ 是必要的：$n=1$ 时 $\\varepsilon=0\\ne 3-6$；$n=2$ 时 $K_2$ 的 $\\varepsilon=1\\ne 0$。另外「极大」不能换成「可平面」——图 10.4 是可平面图，$\\varepsilon=5\\ne 3\\cdot 4-6$。',
      logicalForm: '必要',
      source: { tag: 'textbook', page: 153, bookRef: '定理 10.3' },
    },
    {
      kind: 'theorem',
      id: 'cor-10-2',
      label: '推论 10.2',
      problem: '一般的简单可平面图，边数上界是多少？',
      statement: '对于任意一个阶为 $n$（$n\\ge 3$）的简单可平面图 $G$：$\\varepsilon(G)\\le 3n-6$。',
      idea: '任何简单可平面图都能通过不断加边补成同阶的极大可平面图，边数只增不减。',
      proof: [
        { text: '若 $G$ 还不是极大可平面图，就取一条不在 $G$ 中、加入后仍保持简单可平面性的边加进去；边数有限，过程必终止于某个极大可平面图 $G^*$。', basis: '极大可平面图的定义' },
        { text: '$\\varepsilon(G)\\le\\varepsilon(G^*)=3n-6$。', basis: '定理 10.3' },
      ],
      proofSource: { tag: 'supplement' },
      necessity:
        '「简单」是必要的。带 $k$ 条平行边的两点图是平面图，$\\varepsilon=k$ 可以任意大，而 $3n-6=0$。做题前若图里有自环或重边，先删掉它们（思考题 10.5：自环和重边不影响可平面性）再用这条上界。',
      logicalForm: '必要',
      source: { tag: 'textbook', page: 153, bookRef: '推论 10.2' },
    },
    {
      kind: 'callout',
      tone: 'intuition',
      title: '由推论 10.2 立刻得到的两条常用结论',
      text: '① 平均度 $2\\varepsilon/n\\le 6-12/n<6$，所以**任何阶 $\\ge 3$ 的简单可平面图都有度 $\\le 5$ 的顶点**（课后练习 10.3）。② 若所有顶点度都 $\\ge 5$，则 $\\varepsilon\\ge 5n/2$，与 $\\varepsilon\\le 3n-6$ 联立得 $n\\ge 12$；所以**阶 $\\le 11$ 的简单可平面图必有度 $\\le 4$ 的顶点**（课后练习 10.4）。$n=12$ 时 $5n/2=3n-6=30$，恰好不矛盾——正十二面体就是取等号的例子。',
    },
    {
      kind: 'theorem',
      id: 'thm-10-4',
      label: '定理 10.4（库拉托夫斯基定理）',
      problem: '不可平面性能不能用「含有某个固定的小图」来刻画？',
      statement: '图 $G$ 是可平面图当且仅当 $G$ 不含这样的子图：可通过对 $K_5$ 或 $K_{3,3}$ 进行若干次**边剖分**得到。',
      idea: '边剖分（把一条边换成一条长度为 2 的路）不改变可平面性，所以 $K_5$、$K_{3,3}$ 的剖分图都不可平面；反过来，任何不可平面图都含这样一个子图。',
      proof: [
        { text: '（⇒）设 $G$ 可平面，则 $G$ 的任何子图都可平面（删点删边不破坏可平面性）。而 $K_5$、$K_{3,3}$ 不可平面，边剖分也不改变可平面性，所以 $G$ 不可能含这样的子图。', basis: '子图单调性、边剖分保可平面性' },
        { text: '（⇐）逆否地，若 $G$ 不可平面，则 $G$ 含一个不可平面的**边极小**子图；可以证明任何这样的极小子图必是 $K_5$ 或 $K_{3,3}$ 的边剖分。', basis: '库拉托夫斯基定理的必要性部分（原书未给证明）' },
      ],
      proofSource: { tag: 'supplement' },
      necessity:
        '注意是「**子图**」而不是「导出子图」，而且必须是**边剖分**后的图，不是原图本身。只检查「$G$ 含不含 $K_5$、$K_{3,3}$」是常见错误：彼得森图既不含 $K_5$ 也不含 $K_{3,3}$，却不可平面——它含的是 $K_{3,3}$ 的 4 次边剖分（图 10.6(a)）。',
      logicalForm: '充要',
      source: { tag: 'textbook', page: 153, bookRef: '定理 10.4' },
    },
    {
      kind: 'theorem',
      id: 'thm-10-5',
      label: '定理 10.5（瓦格纳定理）',
      problem: '把「边剖分」换成「边收缩」，刻画还成立吗？',
      statement: '图 $G$ 是可平面图当且仅当 $G$ 不含这样的子图：可通过若干次**边收缩**得到 $K_5$ 或 $K_{3,3}$。',
      idea: '边收缩与边剖分互为对偶操作：把剖分点收缩回去就还原成原图。瓦格纳证明了「不含 $K_5$、$K_{3,3}$ 的收缩子图」与「不含 $K_5$、$K_{3,3}$ 的剖分子图」等价。',
      proof: [
        { text: '（⇒）可平面图收缩一条边后仍可平面（把收缩后的边画成原来那条曲线的收缩像），而 $K_5$、$K_{3,3}$ 不可平面，故 $G$ 不含这样的子图。', basis: '边收缩保可平面性' },
        { text: '（⇐）若 $G$ 含可收缩成 $K_5$ 或 $K_{3,3}$ 的子图，则 $G$ 含对应的边剖分子图（把被收缩的边展开成路），由定理 10.4 知 $G$ 不可平面。', basis: '定理 10.4' },
      ],
      proofSource: { tag: 'supplement' },
      necessity:
        '与定理 10.4 一样，判据是「存在这样的子图」，而不是「$G$ 本身能收缩成 $K_5$」。彼得森图自身可通过 5 次边收缩得到 $K_5$（图 10.6(b)），这是它不可平面的另一个证据。',
      logicalForm: '充要',
      source: { tag: 'textbook', page: 153, bookRef: '定理 10.5' },
    },
    {
      kind: 'figure',
      id: 'fig-10-6',
      caption: '图 10.6：彼得森图（不可平面）。它含 $K_{3,3}$ 的 4 次边剖分作子图，自身也可通过 5 次边收缩得到 $K_5$',
      source: { tag: 'textbook', page: 154 },
      graph: PETERSEN,
      note: '原书（a）用粗实线标出 13 条子图边、灰点标出 4 个剖分顶点 v7–v10；（b）用粗实线标出 5 条被收缩的边 {v1,v5}、{v4,v7}、{v6,v8}、{v9,v2}、{v10,v3}，收缩后恰为 K5 的 10 条边。',
    },
    {
      kind: 'lab',
      lab: {
        id: 'lab-10-1-planarity',
        kind: 'algo-player',
        title: '② 平面性判定与库拉托夫斯基子图',
        question:
          '切换四张图，先判断「可平面 / 不可平面」，再看算法给出的结论。判定为不可平面时，算法会标出一条**边极小**的不可平面子图——它就是 $K_5$ 或 $K_{3,3}$ 的边剖分（库拉托夫斯基定理）。',
        graph: G101,
        allowed: ALLOWED,
        params: {
          algorithm: 'planarity-test',
          variants: [
            { label: '图 10.1(b)：K5 去一条边', graph: G101 },
            { label: 'K5', graph: K5 },
            { label: '图 10.2：K3,3', graph: K33 },
            { label: '图 10.6：彼得森图', graph: PETERSEN },
          ],
        },
        source: { tag: 'original' },
      },
    },
    {
      kind: 'heading',
      level: 3,
      text: '算法 10.1：DMP',
      anchor: 'sec-10-1-dmp',
    },
    {
      kind: 'definition',
      id: 'def-fragment',
      label: '定义 H 片段 / 固定点',
      text: '对于图 $G$ 的子图 $H=\\langle V_H,E_H\\rangle$，若 $G$ 的子图 $B$ 恰由不在边集 $E_H$ 中但端点在顶点集 $V_H$ 中的一条边组成，或恰由图 $G-V_H$ 的一个连通分支以及端点分别在该连通分支和 $V_H$ 中的所有边组成，则 $B$ 称作 $G$ 的 **$H$ 片段**（fragment），$B$ 和 $H$ 的公共顶点称作 $B$ 的**固定点**（vertex of attachment）。',
      counterexample:
        '片段的两种情形不能混：一条「两端都在 $V_H$ 里但不在 $E_H$ 里」的边自成一个片段；而 $G-V_H$ 的一个分支会把「它连到 $V_H$ 的所有边」一并算进来，成为一个更大的片段。图 10.7 中，$\\{v_1,v_4\\}$ 与 $\\{v_2,v_5\\}$ 各是第一种，$\\{v_2,v_3,v_4,v_5\\}$（含 $v_3$ 及边 $v_2v_3,v_3v_4,v_3v_5$）是第二种。',
      source: { tag: 'textbook', page: 154 },
    },
    {
      kind: 'table',
      caption: '教材图 10.7：子图 H = ⟨{v1,v2,v4,v5}, {v1v2, v2v4, v4v5, v1v5}⟩ 的 3 个 H 片段',
      headers: ['片段', '顶点集', '边集', '固定点集合', '属于定义的哪种情形'],
      rows: [
        ['B₁', '{v1, v4}', '{v1v4}', '{v1, v4}', '两端都在 V_H 里的一条边'],
        ['B₂', '{v2, v5}', '{v2v5}', '{v2, v5}', '两端都在 V_H 里的一条边'],
        ['B₃', '{v2, v3, v4, v5}', '{v2v3, v3v4, v3v5}', '{v2, v4, v5}', 'G − V_H 的分支 {v3} 及关联边'],
      ],
      source: { tag: 'textbook', page: 154 },
    },
    {
      kind: 'algorithm',
      id: 'algo-10-1',
      label: '算法 10.1 DMP',
      input: '2 连通图 $G=\\langle V,E\\rangle$',
      output: '「$G$ 是可平面图」或「$G$ 是不可平面图」；可平面时同时得到一个平面嵌入（各顶点的环绕顺序）',
      preconditions: [
        '输入是 **2 连通**图。对非 2 连通图，先按块分别判定：$G$ 可平面当且仅当它的每个块都可平面（思考题 10.26）',
        '自环和重边不影响可平面性（思考题 10.5），实现里可以先删掉它们；下面的 Python 参考实现按**简单**图书写',
        '第 1 行的「任意一个圈」必须真的存在：2 连通且阶 $\\ge 3$ 时一定有圈；阶 $\\le 2$ 的图没有圈，天然可平面',
      ],
      invariant:
        '每轮 while 循环条件判定前，$H$ 的平面图都可以扩展为 $G$ 的平面图（定理 10.6）。因此一旦某个片段的 $F$ 属性值为空集，就说明无论怎么画下去都完不成，可以立刻判定不可平面。',
      pseudocode: DMP_PSEUDOCODE,
      correctness:
        '第 4–8 行按定义计算每个片段 $B_i$ 的 $F$ 属性值：只有当 $H$ 的某个面 $f_j$ 的边界含 $B_i$ 的**所有**固定点时，$B_i$ 才可能画进 $f_j$。第 9–10 行是提前终止：$F=\\emptyset$ 意味着这个片段无处可放，由定理 10.6 的不变式知 $G$ 不可平面。第 11–12 行优先选 $|F|=1$ 的片段，是因为它的落点唯一，选它不会丧失任何可能性；若所有片段都有多个候选面（第 13–14 行），任选其一即可——算法构造的平面嵌入本身不确定，但「可平面 / 不可平面」的结论不依赖这些选择。',
      complexity:
        '对于阶为 $n$、边数为 $m\\in O(n)$ 的图，while 循环的轮数为 $O(n)$（每轮至少加入一条新边），每轮的时间复杂度为 $O(n)$（枚举片段、枚举面、找路）。因此 DMP 算法的时间复杂度为 $O(n^2)$。',
      storage:
        '邻接表；另需为每个顶点维护一个环绕顺序（rotation），以及当前 $H$ 的面表（每个面一条半边游走）。空间 $O(n+m)$。',
      python: DMP_PYTHON,
      lab: 'lab-10-1-planarity',
      source: { tag: 'textbook', page: 155, bookRef: '算法 10.1' },
    },
    {
      kind: 'theorem',
      id: 'thm-10-6',
      label: '定理 10.6',
      problem: 'DMP 为什么可以「局部贪心」地选片段和面，而不会错过一个本来可平面的图？',
      statement: '对于可平面图 $G$，DMP 算法每轮 while 循环条件判定前，子图 $H$ 的平面图可以扩展为 $G$ 的平面图。',
      idea: '反证。假设当前 $H$ 的平面图已经无法扩展成 $G$ 的平面图，取「$H$ 的平面图还能扩展、但再加一条边就不能」的极大状态，考察某个无法安放的片段，矛盾。',
      proof: [
        { text: '设 $G$ 可平面，取它的一个平面图 $G^*$。初始时 $H$ 是一个圈，$G^*$ 中这个圈把平面分成两个面，$H$ 的平面图显然可以扩展为 $G^*$。', basis: '初始情形的构造' },
        { text: '归纳地，设当前 $H$ 的平面图可以扩展为 $G$ 的某个平面图 $G^*$。对 $G$ 的任一 $H$ 片段 $B$，它在 $G^*$ 中位于 $H$ 的某一个面 $f$ 的内部，因此 $f$ 的边界必含 $B$ 的所有固定点，即 $B.F\\ne\\emptyset$。', basis: '片段的定义与面的定义' },
        { text: '所以只要 $G$ 可平面，就永远不会出现 $B_i.F=\\emptyset$；反过来说，一旦出现 $B_i.F=\\emptyset$，$G$ 就不可平面。', basis: '逆否命题' },
        { text: '而被选中的片段 $B$ 与面 $f\\in B.F$ 都可以在 $G^*$ 中找到对应的落点，把路 $P$ 画进 $f$ 内后新的 $H$ 仍可扩展为 $G^*$，不变式保持。', basis: '归纳步骤' },
      ],
      proofSource: { tag: 'supplement' },
      necessity:
        '「可平面」这个前提不能去掉：不可平面图上不变式不成立，第 9–10 行的提前终止正是靠「不变式在可平面图上恒成立」来保证不会误判。',
      logicalForm: '必要',
      source: { tag: 'textbook', page: 157, bookRef: '定理 10.6' },
    },
    {
      kind: 'example',
      id: 'ex-10-1',
      label: '例 10.1（教材图 10.8：图 10.1(b) 上的 DMP 全过程）',
      text: '对图 10.1(b)（$K_5$ 去掉边 $v_1v_3$，$\\nu=5$、$\\varepsilon=9$）运行 DMP。取初始圈 $H=\\langle\\{v_1,v_2,v_4,v_5\\},\\{v_1v_2,v_2v_4,v_4v_5,v_1v_5\\}\\rangle$，它的平面图有 2 个面 $f_1$（内）、$f_2$（外），两个面的边界都是同一个 4 圈 $v_1\\to v_2\\to v_4\\to v_5\\to v_1$。第 1 轮三个片段的固定点分别是 $\\{v_1,v_4\\}$、$\\{v_2,v_5\\}$、$\\{v_2,v_4,v_5\\}$，都被 $f_1$、$f_2$ 的边界包含，故 $F$ 属性值全是 $\\{f_1,f_2\\}$；此时没有 $|F|=1$ 的片段，按第 13–14 行任选 $B\\leftarrow B_3$，取路 $P=v_2,v_3,v_4$ 画进 $f_1$。此后 4 轮都是 $|F|=1$ 的强制选择，轨迹见下表；第 5 轮判定时 $H=G$，输出「$G$ 是可平面图」。',
      graph: G101,
      marks: { vertices: { '3': ['current'] }, edges: { '2-3': ['tree'], '3-4': ['tree'] } },
      source: { tag: 'textbook', page: 156, bookRef: '图 10.8' },
    },
    {
      kind: 'table',
      caption: '教材图 10.8 的 DMP 轨迹（初始圈 v1–v2–v4–v5–v1；每轮的「面」编号按教材图 10.8）',
      headers: ['轮次', 'H 的面（面长）', '各片段的 F 属性值', '选中的 B 与路 P'],
      rows: [
        ['（a）第 1 轮', 'f1(4)、f2(4)', 'B₁.F={f₁,f₂}、B₂.F={f₁,f₂}、B₃.F={f₁,f₂}', '自由选择 B←B₃，P = v2, v3, v4'],
        ['（b）第 2 轮', 'f1(4)、f2(3)、f3(5)', 'B₁.F={f₁,f₃}、B₂.F={f₁,f₃}、B₃.F={f₃}', '强制 B←B₃，P = v3, v5'],
        ['（c）第 3 轮', 'f1(4)、f2(3)、f3(3)、f4(4)', 'B₁.F={f₁}、B₂.F={f₁,f₄}', '强制 B←B₁，P = v1, v4'],
        ['（d）第 4 轮', 'f1(3)、f2(3)、f3(3)、f4(4)、f5(3)', 'B₁.F={f₄}', '强制 B←B₁，P = v2, v5'],
        ['（e）第 5 轮', 'ϕ = 6，H = G', '—', 'while 条件不成立，输出「G 是可平面图」'],
      ],
      source: { tag: 'textbook', page: 156, bookRef: '图 10.8' },
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'DMP 的结论不唯一，但判定结果唯一',
      text: '教材明确指出：对于可平面图，DMP 构造的平面嵌入是**不确定**的，取决于初始的圈、片段 $B$、路 $P$、面 $f$ 的选择。上表是教材图 10.8 那一组选择下的轨迹；上面的 Python 参考实现取的是 BFS 找到的最短圈（第 1 轮得到三角形 $v_1v_2v_4$），因此轨迹不同，但四张图的判定结果完全一致：$K_5$、$K_{3,3}$、彼得森图不可平面，图 10.1(b)、$K_4$ 可平面。',
    },
    {
      kind: 'heading',
      level: 3,
      text: '本节练习',
      anchor: 'sec-10-1-ex',
    },
    {
      kind: 'exercise',
      exercise: {
        id: 'ex-10-1-a',
        kind: 'understand',
        level: 1,
        prompt: '关于可平面图与平面图的面，下列哪些说法正确？（可多选）',
        multi: true,
        options: [
          {
            text: '同一个可平面图的不同平面图，面数 $\\phi$ 一定相同',
            correct: true,
            explain: '正确。面数由欧拉公式唯一确定：连通时 $\\phi=2-\\nu+\\varepsilon$，有 $w$ 个分支时 $\\phi=w+1-\\nu+\\varepsilon$，都只依赖 $\\nu$、$\\varepsilon$、$w$，与画法无关。**但面的边界会变**——同一个可平面图的不同平面图，面数相同、面的形状与边界却可以完全不同。',
          },
          {
            text: '面的长度 l(f) 一定等于面的边界边数',
            correct: false,
            explain: '不正确。边界可能由多条闭路线组成，桥还会在同一个面的边界里出现两次。图 10.3(b) 的 f₃ 边界只有 4 条边，但 l(f₃)=5。',
          },
          {
            text: '非连通平面图的无限面恰有 1 个',
            correct: true,
            explain: '正确。面是极大相连区域，各分支的外部区域连成同一个无界区域，所以无限面只有 1 个（思考题 10.9）。',
          },
          {
            text: '若简单图 G 的阶 n ≥ 3 且 ε(G) > 3n − 6，则 G 一定不可平面',
            correct: true,
            explain: '正确。这是推论 10.2 的逆否命题。注意前提是「简单」，有重边时这条判据失效。',
          },
        ],
        hints: [
          '面数到底由什么决定？把欧拉公式和推论 10.1 摆出来看。',
          '想一个「边界边数 < 面长」的最小例子：一条桥，或者两个不连通的分支。',
        ],
        solution:
          '正确的是第 1、3、4 条。面数由 $\\nu$、$\\varepsilon$、$w$ 通过欧拉公式唯一确定，与画法无关（但面的边界会变）；面的长度可能大于边界边数；非连通平面图只有 1 个无限面；$\\varepsilon>3n-6$ 是不可平面的充分条件。',
        source: { tag: 'original' },
      },
    },
    {
      kind: 'exercise',
      exercise: {
        id: 'ex-10-1-b',
        kind: 'derive',
        level: 2,
        prompt:
          '一个阶为 6 的简单可平面图 G，其平面图的每个面都是三角形或四边形，且三角形面恰有 2 个。求 G 的边数 $\\varepsilon$（并顺带求出面数 $\\phi$，判断 G 是否一定是极大可平面图）。请输入 $\\varepsilon$ 的值。',
        graph: HEX_CHORD,
        validator: 'number',
        validatorParams: { expect: 9 },
        answer: '9',
        hints: [
          '设三角形面有 $a$ 个、四边形面有 $b$ 个，则 $3a+4b=2\\varepsilon$（定理 10.2）。',
          '再用欧拉公式 $6-\\varepsilon+\\phi=2$，其中 $\\phi=a+b$。',
          '解出 $\\varepsilon$ 与 $\\phi$ 后，比较 $\\varepsilon$ 与 $3\\cdot 6-6=12$：$\\varepsilon=9<12$，所以 G 不是极大可平面图。',
        ],
        solution:
          '设三角形面 $a=2$ 个、四边形面 $b$ 个，则 $\\phi=2+b$。由定理 10.2，$3\\cdot 2+4b=2\\varepsilon$，即 $\\varepsilon=3+2b$。由欧拉公式 $6-\\varepsilon+\\phi=2$，代入得 $6-(3+2b)+(2+b)=2$，即 $5-b=2$，$b=3$。于是 **$\\varepsilon=3+6=9$**，$\\phi=5$。$\\varepsilon=9<3\\cdot 6-6=12$，所以 G **不是**极大可平面图（还能再加 3 条边）。',
        source: { tag: 'original' },
      },
    },
    {
      kind: 'exercise',
      exercise: {
        id: 'ex-10-1-c',
        kind: 'proof',
        level: 3,
        prompt:
          '设 G 是阶 n ≥ 3 的简单可平面图，H 是它的任一平面图。证明：若 H 中每个面的长度都恰好是 3，则 G 是极大可平面图。',
        selfCheck: [
          '是否用到了「简单」？',
          '是否证明了「加入任一条缺失边后都不可平面」？',
          '是否排除了「边界长度 3 但边界上有重复顶点」的情形？',
        ],
        hints: [
          '先由定理 10.2 与欧拉公式算出 ε = 3n − 6。',
          '再证明：若 G 不是极大可平面图，就存在一条边 uv 不在 G 中，且 G + uv 仍简单可平面。',
          'G + uv 的阶仍是 n，但边数变成 3n − 5 > 3n − 6，与推论 10.2 矛盾。',
        ],
        solution:
          '由定理 10.2，3ϕ = Σl(fᵢ) = 2ε；由欧拉公式 n − ε + ϕ = 2。两式消去 ϕ 得 ε = 3n − 6。反设 G 不是极大可平面图，则存在一对不相邻的顶点 u、v，使 G′ = G + uv 仍是简单可平面图（G′ 的阶仍为 n）。但 ε(G′) = 3n − 6 + 1 = 3n − 5 > 3n − 6，与推论 10.2 矛盾。因此 G 是极大可平面图。',
        source: { tag: 'original' },
      },
    },
    {
      kind: 'heading',
      level: 3,
      text: '复习卡',
      anchor: 'sec-10-1-cards',
    },
    {
      kind: 'cards',
      cards: [
        {
          id: 'card-10-1-1',
          front: '欧拉公式与它的非连通版本分别是什么？',
          back: '连通图：$\\nu-\\varepsilon+\\phi=2$（定理 10.1）。有 $w$ 个连通分支：$\\nu-\\varepsilon+\\phi=w+1$（推论 10.1）。面数由 $\\nu$、$\\varepsilon$、$w$ 唯一确定，与画法无关。',
          oneLine: '面数不是画出来的，是算出来的。',
          tags: ['欧拉公式', '面数'],
        },
        {
          id: 'card-10-1-2',
          front: '面的长度 $l(f)$ 与面的边界边数有什么区别？',
          back: '$l(f)$ 是分隔出 $f$ 的**所有闭路线的长度之和**；边界边数是边界这个子图的边数。边界由多条闭路线组成、或边界里有桥时，$l(f)$ 更大。图 10.3(b) 的 $f_3$：边界 4 条边，$l(f_3)=5$。',
          oneLine: '桥在同一个面里走两次；非连通图的外面由多条闭路线围成。',
          tags: ['易错', '面长'],
        },
        {
          id: 'card-10-1-3',
          front: '库拉托夫斯基定理与瓦格纳定理各用什么操作刻画可平面性？',
          back: '库拉托夫斯基（定理 10.4）：$G$ 可平面 ⟺ $G$ 不含 $K_5$ 或 $K_{3,3}$ 的**边剖分**子图。瓦格纳（定理 10.5）：$G$ 可平面 ⟺ $G$ 不含可**边收缩**成 $K_5$ 或 $K_{3,3}$ 的子图。两者都是「子图」而不是「导出子图」。',
          oneLine: '剖分看「拉长」，收缩看「压扁」，都是充要条件。',
          tags: ['库拉托夫斯基', '瓦格纳'],
        },
      ],
    },
  ],
  labs: ['lab-10-1-embedding', 'lab-10-1-planarity'],
  exercises: ['ex-10-1-a', 'ex-10-1-b', 'ex-10-1-c'],
  cards: ['card-10-1-1', 'card-10-1-2', 'card-10-1-3'],
  requires: [],
  usedBy: ['sec-10-2'],
  terms: [
    { zh: '可平面图', en: 'planar graph' },
    { zh: '平面嵌入', en: 'planar embedding' },
    { zh: '平面图', en: 'plane graph' },
    { zh: '不可平面图', en: 'non-planar graph' },
    { zh: '面', en: 'face', aliases: ['无限面', '外部面', '有限面', '内部面'] },
    { zh: '面数', en: 'number of faces', aliases: ['ϕ'] },
    { zh: '面的边界', en: 'boundary of a face' },
    { zh: '面的长度', en: 'length of a face', aliases: ['l(f)'] },
    { zh: '极大可平面图', en: 'maximal planar graph' },
    { zh: '边剖分', en: 'edge subdivision' },
    { zh: '边收缩', en: 'edge contraction' },
    { zh: 'H 片段', en: 'fragment', aliases: ['片段'] },
    { zh: '固定点', en: 'vertex of attachment' },
    { zh: 'DMP 算法', en: 'Demoucron-Malgrange-Pertuiset algorithm', aliases: ['算法 10.1'] },
    { zh: '欧拉公式', en: "Euler's formula" },
    { zh: '库拉托夫斯基定理', en: "Kuratowski's theorem" },
    { zh: '瓦格纳定理', en: "Wagner's theorem" },
  ],
};

// ---------------------------------------------------------------------------
// 10.2 面的染色
// ---------------------------------------------------------------------------

const sec102: Section = {
  id: 'sec-10-2',
  chapter: 10,
  number: '10.2',
  title: '面的染色',
  page: 158,
  opening:
    '图 10.9(a) 呈现了一幅地图，需要对地图中的区域染色，使相邻的区域不同色，至多需要多少种色？',
  blocks: [
    {
      kind: 'p',
      text: '把区域的边界线段表示为边、交点表示为顶点、区域表示为面，就得到平面图 10.9(b)；再把面表示为顶点、面的相邻关系表示为边，就得到**对偶图** 10.9(c)。于是「地图染色要几种色」变成「这个图要几种点色」。对图 10.9(b) 试一下会发现至多需要 3 种色。一般情况下至多需要几种？可以证明至多 4 种——这就是四色定理。本节按「对偶图 → 面染色的定义 → 五色定理 → 四色定理」的顺序走。',
      source: { tag: 'textbook', page: 158 },
    },
    {
      kind: 'callout',
      tone: 'tip',
      title: '考点速览',
      items: [
        '**对偶图**：顶点集是平面图的所有面；原图每条边对应一条对偶边——两侧是两个不同面时连这两个面，两侧是同一个面（**桥**）时成一条**自环**。所以对偶图可能有自环和重边，不一定是简单图。',
        '**面染色 ⇔ 对偶图点染色**：正常 $k$ 面染色就是「忽略自环和重边后」对偶图的正常 $k$ 点染色；面色数 = 简化后对偶图的点色数。',
        '**有桥 ⇒ 不能面染色**：桥让某个面与自身相邻，对偶图出现自环，任何面染色都不正常。',
        '**五色定理**：平面图是 5 面色可染（定理 10.7）⟺ 简单可平面图 $\\chi(G)\\le 5$（定理 10.8）。**四色定理**：平面图是 4 面色可染（定理 10.9）⟺ 简单可平面图 $\\chi(G)\\le 4$（定理 10.10）。',
        '**为什么面染色能转成点染色**：对偶图是可平面图，而简单可平面图的点色数上界正好就是四色定理的内容；两条定理互为等价表述。',
        '易错①：**对偶图依赖于具体的平面图**，不只依赖于原图。同一图的不同平面图，其对偶图**不同构**（思考题 10.38）；但同一个平面图的不同对偶图同构（思考题 10.37）。',
        '易错②：**面色数与点色数不是一回事**。$K_4$ 的面色数是 4（对偶图也是 $K_4$），但 $K_5-e$ 的面色数只有 3（对偶图是八面体图）。',
        '易错③：教材图 10.9(c) 把对偶图画成了**简单图**（只画了 7 条边）。按定义，图 10.9(b) 中分隔 $f_3$ 与 $f_4$ 的边有 3 条，对偶图应有 3 条平行边 $(f_3,f_4)$，总边数应为 9。',
      ],
    },
    {
      kind: 'heading',
      level: 3,
      text: '对偶图',
      anchor: 'sec-10-2-dual',
    },
    {
      kind: 'definition',
      id: 'def-dual',
      label: '定义 对偶图',
      text: '可平面图 $G=\\langle V_G,E_G\\rangle$ 的平面图 $H$ 的**对偶图**（dual graph）是以 $H$ 的所有面的集合为顶点集的图，记作 $H^*$：对于每条边 $e\\in E_G$，若 $e$ 在 $H$ 的两个面 $f_i,f_j$ 的边界中，则对应 $H^*$ 中的一条边 $(f_i,f_j)$；若 $e$ 只在 $H$ 的一个面 $f_i$ 的边界中，则对应 $H^*$ 中的一条自环 $(f_i,f_i)$。',
      counterexample:
        '对偶图**不是简单图**：原图的桥对应自环（图 10.10(a) 的两条割边 $v_1v_4$、$v_1v_5$ 分别给出 $f_1$、$f_2$ 处的自环），同一对相邻面之间的多条边对应**重边**（图 10.10(a) 中分隔 $f_2$ 与 $f_3$ 的边有 3 条，对偶图有 3 条平行边）。做点染色题时要先忽略自环和重边。',
      source: { tag: 'textbook', page: 158, errata: '原书未给该定义编号，正文中以黑体术语给出' },
    },
    {
      kind: 'figure',
      id: 'fig-10-9c',
      caption: '图 10.9(c)：图 10.9(b) 的对偶图（教材图面画出的简单化版本，5 个顶点、7 条边；点色数 = 面色数 = 3）',
      source: { tag: 'textbook', page: 158 },
      graph: G109_DUAL,
      note: '按对偶图的定义，f3 与 f4 之间应有 3 条平行边（对应图 10.9(b) 中的 v1v2、v3v4、v5v6），故完整的对偶图是 9 条边；教材图面只画了 1 条，本图照原书图面转写。',
    },
    {
      kind: 'theorem',
      id: 'thm-dual-basic',
      label: '定理 对偶图的三个基本性质（补充讲解）',
      problem: '对偶图和原图之间有哪些「一一对应」的关系？',
      statement:
        '设 $H$ 是平面图，$H^*$ 是它的对偶图。① $H^*$ 连通（思考题 10.33，按勘误与 10.32 互换后的题号）。② $H$ 的边 $e$ 是桥当且仅当 $e$ 对应的对偶边是自环。③ $H$ 中一个圈所经过的所有边，对应的对偶边集合是 $H^*$ 的一个**割集**（思考题 10.35）。',
      idea: '①② 直接由定义读出；③ 是「圈-割对偶」：圈把平面分成内部与外部两部分，圈上每条边恰连接一个内部面和一个外部面，删掉这些对偶边就把 $H^*$ 切成两块。',
      proof: [
        { text: '② 若 $e$ 只在一个面 $f$ 的边界中，则 $e$ 的两个侧都属于 $f$，按定义对偶边是 $(f,f)$ 自环。反之自环说明 $e$ 两侧同面，即 $e$ 不是任何两个面的分界，删掉 $e$ 不改变面数，故 $e$ 是桥。', basis: '对偶图的定义与桥的刻画' },
        { text: '① 在 $H^*$ 中任取两个面 $f_i,f_j$。在 $H$ 的平面上取一条从 $f_i$ 内部到 $f_j$ 内部的曲线，它穿过的边依次把相邻的面连起来，对应对偶图中的一条 $f_i$–$f_j$ 路。故 $H^*$ 连通。', basis: '面的相邻关系' },
        { text: '③ 设 $C$ 是 $H$ 的一个圈，它把平面分成内部与外部。$C$ 上每条边两侧的面分居内部与外部，故删掉这些对偶边后 $H^*$ 分成「内部面」与「外部面」两部分；且 $C$ 是极小的（去掉任一条边就不再分隔平面），故这组对偶边是割集。', basis: '圈与割集的对偶' },
      ],
      proofSource: { tag: 'supplement' },
      necessity:
        '「$H^*$ 连通」不需要 $H$ 连通：即使 $H$ 有多个分支，各分支的外部区域已经合并成一个面，$H^*$ 仍然是连通的。',
      logicalForm: '必要',
      source: { tag: 'supplement' },
    },
    {
      kind: 'definition',
      id: 'def-face-coloring',
      label: '定义 k 面染色 / 正常 k 面染色 / k 面色可染 / 面色数',
      text: '对于平面图 $H$ 和正整数 $k$，**$k$ 面染色**（$k$-face-coloring）是一个函数 $fc:F\\mapsto\\{1,2,\\cdots,k\\}$，定义域是 $H$ 的所有面的集合 $F$，值域是正整数集的子集 $\\{1,2,\\cdots,k\\}$，代表 $k$ 种**色**（color），$fc(f)$ 称作面 $f$ 的**色**。对于 $k$ 面染色 $fc$，若相邻（即边界含公共边）的面的色都不同，则 $fc$ 称作 $H$ 的**正常 $k$ 面染色**（proper $k$-face-coloring）。若存在 $H$ 的正常 $k$ 面染色，则称 $H$ 是 **$k$ 面色可染**（$k$-face-colorable）。使 $H$ 是 $k$ 面色可染的最小 $k$ 值称作 $H$ 的**面色数**（face chromatic number）。',
      counterexample:
        '「$k$ 面染色」只要求用 $1\\sim k$ 的色，**不要求用满**，也不要求相邻面异色；只有「正常 $k$ 面染色」才要求相邻面异色。教材图 10.11(a) 是一个 2 面染色（$f_1=1,f_2=1,f_3=2,f_4=2,f_5=1$），但 $f_3$ 与 $f_4$ 同为 2 且相邻，所以它**不是**正常 2 面染色。',
      source: { tag: 'textbook', page: 159 },
    },
    {
      kind: 'example',
      id: 'ex-10-2',
      label: '例 10.2（教材图 10.11：图 10.9(b) 的三个面染色）',
      text: '图 10.9(b) 有 5 个面：$f_1$ 是 $v_2$–$v_3$ 之间的透镜，$f_2$ 是 $v_4$–$v_5$ 之间的透镜，$f_3$ 是链的上方区域，$f_4$ 是链的下方区域，$f_5$ 是两条大弧线之外的无界面。相邻关系是 $f_1$ 与 $f_3,f_4$ 相邻，$f_2$ 与 $f_3,f_4$ 相邻，$f_3$ 与 $f_4,f_5$ 相邻，$f_4$ 与 $f_5$ 相邻（$f_1,f_2,f_5$ 两两不相邻）。教材图 10.11 给出三个染色：（a）$f_1=1,f_2=1,f_3=2,f_4=2,f_5=1$ 是 2 面染色但不是正常的（$f_3,f_4$ 同色且相邻）；（b）$f_1=1,f_2=4,f_3=2,f_4=3,f_5=1$ 是正常 4 面染色；（c）$f_1=1,f_2=1,f_3=2,f_4=3,f_5=1$ 是正常 3 面染色。因为 $f_3,f_4,f_5$ 两两相邻构成三角形，面色数 $\\ge 3$，结合（c）得**面色数 = 3**。',
      graph: G109_DUAL,
      marks: { vertices: { f1: ['selected'], f2: ['selected'], f5: ['selected'], f3: ['highlight'], f4: ['highlight'] } },
      source: { tag: 'textbook', page: 159, bookRef: '图 10.11' },
    },
    {
      kind: 'lab',
      lab: {
        id: 'lab-10-2-dual',
        kind: 'custom',
        title: '① 亲手给对偶图染色',
        question:
          '这张图是图 10.9(b) 的对偶图（每个顶点是一个面）。点顶点循环切换颜色编号，染出一个**正常**染色，并让用色数尽量少。染完系统会告诉你用色数是否等于对偶图的点色数——那个数就是图 10.9(b) 的面色数。',
        graph: G109_DUAL,
        allowed: ALLOWED,
        params: { component: 'color-assign', mode: 'vertex', colors: 4 },
        source: { tag: 'original' },
      },
    },
    {
      kind: 'heading',
      level: 3,
      text: '五色定理与四色定理',
      anchor: 'sec-10-2-theorems',
    },
    {
      kind: 'theorem',
      id: 'thm-10-7',
      label: '定理 10.7（五色定理）',
      problem: '地图染色至多需要几种色？（第一个可证明的界）',
      statement: '平面图是 5 面色可染。',
      idea: '平面图的面染色可以转换成其对偶图（忽略自环和重边）的点染色，而对偶图是可平面图，所以只需证明简单可平面图 $\\chi\\le 5$。证明用归纳法：删去一个度 $\\le 5$ 的顶点，对剩下的图归纳染色，再把该顶点的色补上；困难只在它恰好有 5 个邻点且 5 色用满，此时用「肯普链交换」把两种色对调腾出一色。',
      proof: [
        { text: '设 $G$ 是简单可平面图，对阶 $n$ 归纳。$n\\le 5$ 时显然成立。', basis: '归纳基础' },
        { text: '由推论 10.2，$G$ 有度 $\\le 5$ 的顶点 $v$。$G-v$ 仍是简单可平面图，由归纳假设有正常 5 点染色。', basis: '推论 10.2 与归纳假设' },
        { text: '若 $d(v)\\le 4$，则 $v$ 的邻点至多用 4 种色，必有一色空出，给 $v$ 染上即可。', basis: '鸽巢原理' },
        { text: '若 $d(v)=5$ 且 5 个邻点颜色两两不同，把 5 个邻点按环绕顺序记作 $v_1,\\dots,v_5$。若不存在 $v_1$–$v_3$ 的 1-2 色交替链，就把 1、2 两色在含 $v_1$ 的连通分支里对调，$v_1$ 变成 2 色、$v_3$ 仍是 3 色，于是色 1 空出给 $v$；若存在这样的链，则它与 $v_1v_2v_3$ 一起围住 $v_4$、$v_5$，于是不存在 $v_2$–$v_4$ 的 2-4 色交替链，对调 2、4 两色即可腾出色 2。', basis: '肯普链交换与平面性（若两条链都存在，它们必在平面上相交）' },
      ],
      proofSource: { tag: 'supplement' },
      necessity:
        '这条定理对**任意**平面图成立，包括有自环、重边和非连通的平面图——因为自环和重边不影响面染色（重边不产生新的相邻面，自环只出现在桥上，而有桥时根本不存在正常面染色），非连通图可以逐个分支染。',
      logicalForm: '充分',
      source: { tag: 'textbook', page: 160, bookRef: '定理 10.7' },
    },
    {
      kind: 'theorem',
      id: 'thm-10-8',
      label: '定理 10.8',
      problem: '把五色定理翻译成点染色的语言是什么？',
      statement: '对于任意一个简单可平面图 $G$：$\\chi(G)\\le 5$。',
      idea: '与定理 10.7 互为等价：平面图的面染色 $\\Longleftrightarrow$ 对偶图的点染色，而对偶图是简单可平面图（忽略自环和重边后）。',
      logicalForm: '充分',
      source: { tag: 'textbook', page: 160, bookRef: '定理 10.8' },
    },
    {
      kind: 'theorem',
      id: 'thm-10-9',
      label: '定理 10.9（四色定理）',
      problem: '地图染色至多需要几种色？（最优的界）',
      statement: '平面图是 4 面色可染。',
      idea: '沿用肯普的思路：寻找由若干**可约构形**（reducible configuration）组成的**不可避免集**（unavoidable set），从而证明不存在极小反例。阿佩尔与哈肯在计算机辅助下找到了由 1936 个可约构形组成的不可避免集。',
      proof: [
        { text: '反设存在不可 4 面色染的平面图，取其中阶最小者（极小反例）。', basis: '极小反例法' },
        { text: '证明任何平面图都必含「不可避免集」中的某个构形；再证明该集合中的每个构形都是可约的，即若极小反例含它，就能构造出一个更小的反例。', basis: '可约构形与不可避免集' },
        { text: '阿佩尔与哈肯 1976 年宣布找到由 1936 个可约构形组成的不可避免集，1977 年发表，1989 年完成错误修订；计算机负责验证每个构形的可约性。', basis: '教材的人物简介与史实' },
      ],
      proofSource: { tag: 'supplement' },
      necessity:
        '「4」不能再小：$K_4$ 的平面图有 4 个面且两两相邻（对偶图也是 $K_4$），面色数恰为 4。所以四色定理的界是**紧**的。',
      logicalForm: '充分',
      source: { tag: 'textbook', page: 160, bookRef: '定理 10.9' },
    },
    {
      kind: 'theorem',
      id: 'thm-10-10',
      label: '定理 10.10',
      problem: '四色定理的点染色版本是什么？',
      statement: '对于任意一个简单可平面图 $G$：$\\chi(G)\\le 4$。',
      idea: '与定理 10.9 互为等价：证明四色定理即证明定理 10.10。',
      necessity:
        '「简单」不能去掉：带自环的图 $\\chi$ 无定义（顶点与自身相邻）。另外 $\\chi\\le 4$ 对简单可平面图是紧的（$K_4$ 取等号），而对一般平面图（允许重边）点色数仍不超过 4，因为重边不增加新的相邻关系。',
      logicalForm: '充分',
      source: { tag: 'textbook', page: 160, bookRef: '定理 10.10' },
    },
    {
      kind: 'callout',
      tone: 'intuition',
      title: '四色定理是计算机辅助证明的第一个重要定理',
      text: '1879 年肯普给出一个证明，1890 年希伍德指出其中的错误并证明了五色定理。20 世纪六七十年代希什提出构造不可避免集的方法并设计了计算机验证可约性的算法。1976 年阿佩尔与哈肯宣布在计算机辅助下找到由 1936 个可约构形组成的不可避免集，相关论文 1977 年发表，1989 年完成错误修订。',
    },
    {
      kind: 'algorithm',
      id: 'algo-10-2',
      label: '算法 面染色（对偶图 + 回溯，补充讲解）',
      input: '平面图 $H$ 的一个旋转系统（每个顶点的邻点环绕顺序）',
      output: '面色数，以及一个用色最少的正常面染色；若不存在正常面染色则报告「不可行」',
      preconditions: [
        '必须先给出旋转系统：同一个可平面图的不同画法面结构不同，面色数也可能不同',
        '原图有桥时对偶图出现自环，面与自己相邻，不存在正常面染色，函数会明确报告',
        '回溯是指数级的，只适合小规模图；四色定理保证平面图的面色数 $\\le 4$，但本算法不依赖四色定理，是精确求解',
      ],
      invariant:
        '回溯到第 $i$ 个面时，前 $i$ 个面已正常染色（任意两个相邻面异色）；由于 $k$ 从 1 递增枚举，第一个可行的 $k$ 就是面色数。',
      pseudocode: FACE_COLOR_PSEUDOCODE,
      correctness:
        '第 1–2 行由半边遍历求面并构造对偶图，对偶图的顶点集就是面集、边集就是「边界含公共边」这一相邻关系，因此对偶图的正常点染色与 $H$ 的正常面染色一一对应。第 3 行处理自环：自环说明某个面与自己相邻，任何染色都不正常，直接判不可行。第 5–6 行对 $k=1,2,\\dots$ 逐一尝试，第一个成功的就是最小值，故输出即面色数。',
      complexity:
        '求面与构造对偶图是 $O(n+m)$；回溯求精确面色数最坏是指数级的（面数 $f$ 的 $k$ 着色方案数 $k^f$）。实际使用时先由四色定理把 $k$ 的上界压到 4，并在面按相邻面个数降序排列后剪枝。',
      storage:
        '邻接表存原图；另需旋转系统（每顶点一个环绕列表）、面表（每个面一条半边游走）、对偶图邻接表。空间 $O(n+m)$。',
      python: FACE_COLOR_PYTHON,
      lab: 'lab-10-2-facecolor',
      source: { tag: 'supplement' },
    },
    {
      kind: 'lab',
      lab: {
        id: 'lab-10-2-facecolor',
        kind: 'algo-player',
        title: '② 按当前画法求面色数',
        question:
          '切换两张图：$K_4$（图 10.5）与「三角形挂一条悬挂边」。先猜面色数，再看算法按**当前画法**算出的面色数。第二张图会报告「不可行」——想一想为什么（提示：悬挂边是桥）。',
        graph: K4,
        allowed: ALLOWED,
        params: {
          algorithm: 'face-coloring',
          variants: [
            { label: '图 10.5：K4', graph: K4 },
            { label: '三角形挂一条悬挂边（有桥）', graph: T_BRIDGE },
          ],
        },
        source: { tag: 'original' },
      },
    },
    {
      kind: 'errata',
      items: [
        {
          page: 158,
          location: '思考题 10.32（印刷页 158 末）与思考题 10.33（印刷页 159 首）',
          applicable: true,
          printed: '10.32：二分图的平面图的对偶图有什么特征？　10.33：对偶图连通吗？',
          corrected: '两道题的内容互换：10.32 应为「对偶图连通吗？」，10.33 应为「二分图的平面图的对偶图有什么特征？」',
          affects: ['本节 thm-dual-basic 的表述与证明', '考点速览中的题号引用'],
          status: 'verified',
        },
      ],
    },
    {
      kind: 'heading',
      level: 3,
      text: '本节练习',
      anchor: 'sec-10-2-ex',
    },
    {
      kind: 'exercise',
      exercise: {
        id: 'ex-10-2-a',
        kind: 'understand',
        level: 1,
        prompt: '关于对偶图与面染色，下列哪些说法正确？（可多选）',
        multi: true,
        options: [
          {
            text: '平面图 H 的对偶图 H* 一定是简单图',
            correct: false,
            explain: '不正确。原图的桥对应自环，同一对相邻面之间的多条边对应重边。图 10.10(a) 的对偶图有 2 条自环和 6 条平行边。',
          },
          {
            text: '若平面图 H 有桥，则 H 不存在正常面染色',
            correct: true,
            explain: '正确。桥的两侧是同一个面，对偶图出现自环，即该面与自身相邻，任何面染色都不正常。',
          },
          {
            text: '同一个图的不同平面图的对偶图一定同构',
            correct: false,
            explain: '不正确。对偶图依赖于具体的平面图，同一图的不同平面图的对偶图一般不同构（思考题 10.38）；同一个平面图的不同对偶图才同构（思考题 10.37）。',
          },
          {
            text: '面色数等于「忽略自环和重边后」对偶图的点色数',
            correct: true,
            explain: '正确。正常 k 面染色与对偶图的正常 k 点染色一一对应，而重边不改变点色数。',
          },
        ],
        hints: [
          '先想一条桥在对偶图里长什么样。',
          '再想「两个面之间有 3 条公共边」在对偶图里长什么样。',
        ],
        solution:
          '正确的是第 2、4 条。对偶图可以有自环（桥）和重边（同一对面之间的多条公共边）；有桥时面与自身相邻，不存在正常面染色；面色数等于简化后对偶图的点色数；同一图的不同平面图的对偶图一般不同构。',
        source: { tag: 'original' },
      },
    },
    {
      kind: 'exercise',
      exercise: {
        id: 'ex-10-2-b',
        kind: 'derive',
        level: 2,
        prompt:
          '下图是一个正六边形加一条对角弦 1–4（ν = 6、ε = 7）。它的平面图有 3 个面。求它的面色数，并说明理由。请输入一个整数。',
        graph: HEX_CHORD,
        validator: 'number',
        validatorParams: { expect: 3 },
        answer: '3',
        hints: [
          '先把 3 个面找出来：弦 1–4 把六边形内部一分为二，加上外部面，共 3 个面。',
          '设内部两个面为 A、B，外部面为 C。A 与 C 相邻、B 与 C 相邻、A 与 B 也相邻（它们共用弦 1–4）。',
          '三个面两两相邻，对偶图是三角形 K3，所以面色数 = 3。',
        ],
        solution:
          '弦 1–4 把六边形内部切成两个面 A（1-2-3-4 一侧）与 B（1-4-5-6 一侧），加上外部面 C，共 ϕ = 3（验算：6 − 7 + 3 = 2 ✓）。A 与 B 共用弦 1–4，A 与 C 共用边 1–2、2–3、3–4，B 与 C 共用边 4–5、5–6、6–1，所以三个面两两相邻，对偶图是 K3，面色数 = 3。',
        source: { tag: 'original' },
      },
    },
    {
      kind: 'exercise',
      exercise: {
        id: 'ex-10-2-c',
        kind: 'proof',
        level: 3,
        prompt: '证明：若 G 是二分图，H 是 G 的任一平面图，则 H 的对偶图 H* 是欧拉图（连通且每个顶点度为偶数）。',
        selfCheck: [
          '是否先说明了 H* 连通？',
          '是否把「H* 中顶点 f 的度」翻译成「f 的边界长度 l(f)」？',
          '是否用到了「二分图没有奇圈」？',
        ],
        hints: [
          'H* 中顶点 f 的度 = f 的边界长度 l(f)（每条在 f 边界上的边给 f 贡献 1 度）。',
          '二分图的平面图里，每个面的边界闭路线长度都是偶数（否则会含奇圈）。',
          '再补上连通性：对偶图总是连通的。',
        ],
        solution:
          '先证连通性：对偶图总是连通的（thm-dual-basic 的性质①）。再证每个顶点度为偶数：H* 中顶点 f 的度等于 H 中面 f 的长度 l(f)（f 的边界上每条边给 f 贡献 1 度；桥在 f 的边界里出现两次，恰好贡献 2 度，与「同一条对偶边算两次」一致）。因为 G 是二分图，G 没有奇圈，而 f 的每条边界闭路线都是 G 的一个闭路线，长度必为偶数；若干个偶数之和仍是偶数，故 l(f) 为偶数。于是 H* 连通且所有顶点度为偶数，H* 是欧拉图。',
        source: { tag: 'original' },
      },
    },
    {
      kind: 'heading',
      level: 3,
      text: '复习卡',
      anchor: 'sec-10-2-cards',
    },
    {
      kind: 'cards',
      cards: [
        {
          id: 'card-10-2-1',
          front: '对偶图的顶点和边分别是什么？桥对应什么？',
          back: '顶点集 = 平面图的所有面；原图每条边对应一条对偶边：两侧是两个不同面时连这两个面，两侧是同一个面（桥）时是一条**自环**。同一对相邻面之间的多条公共边对应**重边**。',
          oneLine: '面变点、边变边；桥变自环，多公共边变重边。',
          tags: ['对偶图', '易错'],
        },
        {
          id: 'card-10-2-2',
          front: '面色数和对偶图的点色数是什么关系？',
          back: '面色数 = 忽略自环和重边后对偶图的点色数。正常 $k$ 面染色与对偶图的正常 $k$ 点染色一一对应；有桥时对偶图有自环，不存在正常面染色。',
          oneLine: '面染色就是对偶图点染色。',
          tags: ['面染色', '对偶图'],
        },
        {
          id: 'card-10-2-3',
          front: '五色定理与四色定理的面染色版本和点染色版本各是什么？',
          back: '五色定理（定理 10.7）：平面图是 5 面色可染；等价于定理 10.8：简单可平面图 $\\chi\\le 5$。四色定理（定理 10.9）：平面图是 4 面色可染；等价于定理 10.10：简单可平面图 $\\chi\\le 4$。界 4 是紧的（$K_4$ 的面色数就是 4）。',
          oneLine: '面染色 4 色够用，翻译过来就是简单可平面图 χ ≤ 4。',
          tags: ['四色定理', '五色定理'],
        },
      ],
    },
  ],
  labs: ['lab-10-2-dual', 'lab-10-2-facecolor'],
  exercises: ['ex-10-2-a', 'ex-10-2-b', 'ex-10-2-c'],
  cards: ['card-10-2-1', 'card-10-2-2', 'card-10-2-3'],
  requires: ['sec-10-1'],
  usedBy: [],
  terms: [
    { zh: '对偶图', en: 'dual graph', aliases: ['H*'] },
    { zh: '面染色', en: 'face coloring', aliases: ['k 面染色', '正常 k 面染色'] },
    { zh: '面色数', en: 'face chromatic number' },
    { zh: 'k 面色可染', en: 'k-face-colorable' },
    { zh: '五色定理', en: 'five color theorem' },
    { zh: '四色定理', en: 'four color theorem' },
    { zh: '可约构形', en: 'reducible configuration' },
    { zh: '不可避免集', en: 'unavoidable set' },
  ],
};

export const ch10 = {
  number: 10,
  title: '平面',
  page: 150,
  opening:
    '某电路版图如图 10.1(a) 所示，用线路连接了若干器件。若仅用单层电路板制作该电路，则需要优化电路版图的设计，使线路间不交叉。本章共分 2 节：10.1 节介绍图的可平面性；10.2 节介绍平面图的面的染色。',
  sections: [sec101, sec102],
  cheatsheet: [
    {
      item: '欧拉公式',
      condition: '连通图 $G$ 的平面图 $H$：$\\nu-\\varepsilon+\\phi=2$',
      algorithm: '直接代数',
      pitfall: '非连通时要改成 $\\nu-\\varepsilon+\\phi=w+1$（推论 10.1）；面数由 $\\nu$、$\\varepsilon$、$w$ 决定，与画法无关',
    },
    {
      item: '面长恒等式',
      condition: '$\\sum_{i=1}^{\\phi}l(f_i)=2\\varepsilon$（定理 10.2）',
      algorithm: '与欧拉公式联立解 $\\phi$ 或 $\\varepsilon$',
      pitfall: '$l(f)$ 是闭路线长度之和，不等于边界边数；桥在同一个面里走两次',
    },
    {
      item: '极大可平面图',
      condition: '阶 $n\\ge 3$：$\\varepsilon=3n-6$（定理 10.3），每个面都是三角形',
      algorithm: '欧拉公式 + 定理 10.2',
      pitfall: '$n\\ge 3$ 与「极大」都不能省；$K_2$、$K_1$ 不满足',
    },
    {
      item: '简单可平面图边数上界',
      condition: '阶 $n\\ge 3$：$\\varepsilon\\le 3n-6$（推论 10.2）',
      algorithm: '逆否用于判不可平面',
      pitfall: '只对**简单**图成立；有自环/重边先删掉再算',
    },
    {
      item: '度 $\\le 5$ / 度 $\\le 4$ 的顶点',
      condition: '平均度 $<6$ ⇒ 有度 $\\le 5$ 的顶点；$n\\le 11$ 时有度 $\\le 4$ 的顶点',
      algorithm: '推论 10.2 + 鸽巢原理',
      pitfall: '$n=12$ 时 $5n/2=3n-6=30$，结论不成立（正十二面体取等号）',
    },
    {
      item: '不可平面的判定',
      condition: '含 $K_5$ 或 $K_{3,3}$ 的边剖分子图（定理 10.4）；或含可收缩成它们的子图（定理 10.5）',
      algorithm: 'planarity-test（left-right 判定）',
      complexity: '$O(n)$',
      pitfall: '是「子图」不是「导出子图」；只查 $K_5$、$K_{3,3}$ 本身会漏掉彼得森图',
    },
    {
      item: 'DMP 算法',
      condition: '2 连通图；每轮把一个 $H$ 片段的一条路画进某个面内',
      algorithm: '算法 10.1',
      complexity: '$O(n^2)$',
      pitfall: '片段的 $F$ 属性值为空集 ⇒ 立刻判不可平面；初始圈、片段、路、面的选择会让轨迹不同，但判定结果不变',
    },
    {
      item: '对偶图',
      condition: '顶点 = 面；原图每条边对应一条对偶边，桥 ⇒ 自环，多公共边 ⇒ 重边',
      algorithm: '半边遍历求面 + 构造对偶图',
      complexity: '$O(n+m)$',
      pitfall: '对偶图依赖具体平面图；同一图的不同平面图的对偶图一般不同构',
    },
    {
      item: '面色数',
      condition: '面色数 = 忽略自环和重边后对偶图的点色数',
      algorithm: '对偶图 + 回溯（algo-10-2）',
      complexity: '求面 $O(n+m)$，回溯最坏指数级',
      pitfall: '有桥 ⇒ 对偶图有自环 ⇒ 不存在正常面染色',
    },
    {
      item: '五色 / 四色定理',
      condition: '平面图是 5 面色可染（定理 10.7）、4 面色可染（定理 10.9）；等价于简单可平面图 $\\chi\\le 5$、$\\chi\\le 4$',
      algorithm: '肯普链交换 / 可约构形 + 不可避免集',
      pitfall: '界 4 是紧的（$K_4$ 的面色数为 4）；四色定理是计算机辅助证明的',
    },
  ],
} satisfies Chapter;
