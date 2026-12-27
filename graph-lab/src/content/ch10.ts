// 第 10 章：平面（10.1 可平面图 / 10.2 面的染色）。
// 见印刷页 150–161，思考题按第 1 次印刷勘误调整题号。
// 平面性示例采用简单图。对偶计数与地图染色所用的边集在 10.2 节分别说明。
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

/** 三角形 1-2-3 内挂 1-4。桥对应一条对偶自环。地图只需两色，实验的逐边异色规则无解。 */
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

/** 10.1 计数练习：三棱柱的内外两个三角形面和三个四边形面。 */
const PRISM: GraphSpec = {
  vertices: [
    { label: '1', x: 400, y: 60 }, { label: '2', x: 100, y: 480 },
    { label: '3', x: 700, y: 480 }, { label: '4', x: 400, y: 230 },
    { label: '5', x: 280, y: 395 }, { label: '6', x: 520, y: 395 },
  ],
  edges: [
    { u: '1', v: '2' }, { u: '2', v: '3' }, { u: '3', v: '1' },
    { u: '4', v: '5' }, { u: '5', v: '6' }, { u: '6', v: '4' },
    { u: '1', v: '4' }, { u: '2', v: '5' }, { u: '3', v: '6' },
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

/** 教材算法 10.1（印刷页 155）保留行号，补明每轮初始化、提前返回和选路条件。 */
const DMP_PSEUDOCODE = [
  'H = ⟨V_H, E_H⟩ ← G 中任意一个圈;',
  '将 H 映射到平面上;',
  'while H ≠ G do  // 每轮开始时令 B ← null',
  '|   foreach B_i ∈ G 的所有 H 片段 do',
  '|   |   B_i.F ← ∅;',
  '|   |   foreach f_j ∈ H 的平面图的所有面 do',
  '|   |   |   if f_j 的边界含 B_i 的所有固定点 then',
  '|   |   |   |   B_i.F ← B_i.F ∪ {f_j};',
  '|   |   if B_i.F = ∅ then',
  '|   |   |   返回「G 是不可平面图」;',
  '|   |   else if |B_i.F| = 1 then',
  '|   |   |   B ← B_i;',
  '|   if B = null then',
  '|   |   B ← G 的任意一个 H 片段;',
  '|   P ← B 中连接两个不同固定点、内部避开 H 的一条路;',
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
                if w in in_V or (w in comp and x < w):  # 无向的内部边只记一次
                    es.append((x, w))
        frags.append((comp | attach, attach, es))
    return frags


def dmp(adj):
    """教材算法 10.1。输入为简单 2 连通图的邻接表，顶点可排序且不用 None。
    返回 (可平面?, 各顶点的环绕顺序, 每轮轨迹)。"""
    V = sorted(adj)
    E = sorted({tuple(sorted((u, v))) for u in adj for v in adj[u] if u != v})
    if len(V) >= 3 and len(E) > 3 * len(V) - 6:    # 推论 10.2
        return False, {}, [('edge-bound', len(E))]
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
            raise ValueError('剩余的边没有对应片段，请检查输入')
        # 第 4–8 行：F 属性值 = 边界含该片段所有固定点的面
        # 只须分清 0 个、1 个或至少 2 个面。保留前两个候选即可。
        boundary = [set(f) for f in faces]
        F = []
        for _, att, _ in frags:
            if len(att) < 2:
                raise ValueError('请先按块分解，只输入简单 2 连通图')
            choices = []
            for j, ring in enumerate(boundary):
                if att <= ring:
                    choices.append(j)
                    if len(choices) == 2:
                        break
            F.append(choices)
        if any(len(x) == 0 for x in F):           # 第 9–10 行
            trace.append(('nonplanar', sorted(in_V)))
            return False, rot, trace
        B = next((i for i, x in enumerate(F) if len(x) == 1), 0)   # 第 11–14 行
        att, es = frags[B][1], frags[B][2]
        nbr = {}
        for (u, v) in es:
            nbr.setdefault(u, []).append(v)
            nbr.setdefault(v, []).append(u)
        a0, b0 = min(att), max(att)
        prev, dq = {a0: None}, deque([a0])        # 第 15 行：片段内两个固定点间的一条路
        while dq:
            x = dq.popleft()
            if x == b0:
                break
            for w in sorted(nbr.get(x, [])):
                # 中途碰到旧点就会提前离开面。除终点外都不走进 H。
                if w not in prev and (w == b0 or w not in in_V):
                    prev[w] = x
                    dq.append(w)
        if b0 not in prev:
            raise ValueError('找不到内部避开 H 的路，请检查输入')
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
  '对简单连通平面图，按环绕次序沿每条边的每侧走一遍，列出各面的边界;',
  '构造对偶图：每个面一个顶点，每条原边一条对偶边;',
  '本实验要求每条边两侧异色，若对偶中出现自环就判无解（地图染色则忽略自环）;',
  '面按「相邻面个数」降序排列，加速回溯;',
  'k 从 1 递增，逐一尝试用 k 种颜色给对偶图做正常点染色;',
  '最小的可行 k 就是面色数（平面图不超过 4，四色定理）;',
];

const FACE_COLOR_PYTHON = `def faces_from_rotation(rot):
    """简单连通平面图，rot[v] 是 v 的可排序邻点按环绕次序排成的列表。"""
    if len(rot) == 1:                  # 单点图只有一个面，没有边
        return [[]]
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


def face_chromatic_number(faces, dual, map_rule=False):
    """默认要求每条边两侧异色。map_rule=True 时按地图规则只约束不同面。"""
    n = len(faces)
    nbr = [set() for _ in range(n)]
    for a, b in dual:
        if a == b:
            if map_rule:
                continue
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
print('逐边异色 =', face_chromatic_number(f, d))
print('地图染色 =', face_chromatic_number(f, d, map_rule=True))`;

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
    '把一个路口画成点，把一段导线画成边。纸上两条导线交叉时，先试着把其中一条绕到外面。能找到一次成功的改画就足够，想证明无论如何都画不开，才需要本节的计数、障碍子图和 DMP 算法。',
  subsections: [
    { number: '10.1.1', title: '理论', page: 150 },
    { number: '10.1.2', title: '算法', page: 154 },
  ],
  blocks: [
    {
      kind: 'callout',
      tone: 'tip',
      title: '考点速览',
      items: [
        '**欧拉公式**　连通时 $\\nu-\\varepsilon+\\phi=2$；有 $w$ 个连通分支时 $\\nu-\\varepsilon+\\phi=w+1$（推论 10.1）。同一个图换一种平面画法，面的边界可能改变，面数不变。',
        '**面长求和**　每条边有两侧，因此 $\\sum_i l(f_i)=2\\varepsilon$（定理 10.2）。已知各类面的个数时，用它和欧拉公式联立求边数。',
        '**边数上界**：阶 $n\\ge 3$ 的极大可平面图 $\\varepsilon=3n-6$（定理 10.3）；简单可平面图 $\\varepsilon\\le 3n-6$（推论 10.2）。由此推出「必有顶点度 $\\le 5$」，$n\\le 11$ 时还可加强到「必有顶点度 $\\le 4$」。',
        '**两个充要条件**：不含 $K_5$ 或 $K_{3,3}$ 的**边剖分**子图（库拉托夫斯基，定理 10.4）；不含可**边收缩**成 $K_5$ 或 $K_{3,3}$ 的子图（瓦格纳，定理 10.5）。',
        '**DMP 算法**　对简单 2 连通图，从任意一个圈起步。先查有无片段无处可放，若有便判不可平面。否则优先处理只有一个候选面的片段，每轮只添一条内部避开旧图的路。教材按每轮线性时间分析，得到 $O(n^2)$。',
        '**易错点**　计面长时，桥的两侧都算在同一个面内。图 10.3(b) 的 $f_3$ 只有 4 条边界边，面长却是 5。',
        '非连通平面图也只有一个无限面。若把各分支单独画出后再把面数相加，会多算 $w-1$ 个面。',
        '上界 $3n-6$ 的前提是图简单且 $n\\ge 3$。判断可平面性时，可先去掉自环，把各组重边合并。',
      ],
    },
    {
      kind: 'p',
      text: '图 10.1(b) 的线路有交叉。把器件看成顶点、线路看成边，能不能只改变画法，就让各条线路互不交叉？图 10.1(c) 给出了一种排法。换一张图时，可以先用欧拉公式估计边数，再用库拉托夫斯基定理、瓦格纳定理或 DMP 算法判断可平面性。',
      source: { tag: 'textbook', page: 150 },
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
      text: '图 $G=\\langle V,E\\rangle$ 的一种**画法**（drawing）把各顶点放在不同位置，用连接相应端点的曲线表示每条边。若有一种画法使边的内部避开所有顶点，每条边自身无交叉，任意两条边也只可能在共同端点相遇，就称 $G$ 为**可平面图**（planar graph）。这种画法叫**平面嵌入**（planar embedding），得到的图叫**平面图**（plane graph）。若所有画法都无法满足这些条件，$G$ 是**不可平面图**（non-planar graph）。',
      counterexample:
        '**可平面**说的是能否画成边不交叉的图，**平面图**指已经这样画好的一幅图。同一个图可以有多种平面画法，面数相同，面的边界却可能不同。本章也讨论含重边、自环的图。',
      source: { tag: 'textbook', page: 150, bookRef: '可平面图与平面嵌入' },
    },
    {
      kind: 'definition',
      id: 'def-face',
      label: '定义 面 / 无限面 / 有限面 / 面数',
      text: '平面图 $H$ 将平面分隔出的**极大相连区域**（不含平面图自身）称作 $H$ 的**面**（face）。面积无限的面称作**无限面**（unbounded face），又称**外部面**（outer face）；面积有限的面称作**有限面**（bounded face），又称**内部面**（inner face）。平面图 $H$ 的面的数量称作 $H$ 的**面数**（number of faces），记作 $\\phi(H)$。',
      counterexample:
        '把整张图围在一个足够大的圆内。所有无界区域都与圆外相连，而圆外没有边，因此**无限面只有一个**：图 10.3(b) 有 2 个连通分支、2 个有限面，但只有 1 个无限面，$\\phi=3$。把两个分支各自的面数直接相加会得到 4，是错的。',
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
      idea: '先只保留一棵生成树，它只有一个面。再按原来的画法逐条补回其余边。每次补边都会把一个面分成两个，边数和面数各增加 1，$\\nu-\\varepsilon+\\phi$ 始终等于 2。',
      proof: [
        { text: '连通图 $G$ 有生成树 $T$。$T$ 的平面图没有圈，平面被分成 1 个面，且 $\\nu(T)-\\varepsilon(T)=\\nu-(\\nu-1)=1$，故 $\\nu-\\varepsilon+\\phi=1+1=2$，公式对 $T$ 成立。', basis: '树的性质与面的定义' },
        { text: '按原嵌入将非树边逐条画回。每条新边 $e$ 的内部落在当前一个面中。它与树上连接两端的路围成简单闭曲线，自环本身就围成这样的曲线。新边把这个面分成两个，因此 $\\varepsilon$ 加 1，$\\phi$ 加 1，$\\nu$ 不变。', basis: '连通性与面的定义' },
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
      idea: '先用桥把各分支连起来。每加一座桥，只减少一个连通分支，不会分割面。这样可以直接使用连通图的欧拉公式。',
      proof: [
        { text: '若还有多个分支，选取同一面边界上分属不同分支的两个顶点，在该面内连一条边。这样的面总能找到，例如从一个分支向另一个分支画一条曲线，观察它第一次进入不同分支前经过的面。', basis: '平面图中面的定义' },
        { text: '新增的边连接两个原本不连通的分支，是桥，不产生新面。重复 $w-1$ 次后，顶点数、面数均不变，边数变为 $\\varepsilon+w-1$，图已连通。', basis: '桥不在任何圈中' },
        { text: '对新图使用欧拉公式，$\\nu-(\\varepsilon+w-1)+\\phi=2$。整理得 $\\nu-\\varepsilon+\\phi=w+1$。', basis: '定理 10.1' },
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
      text: '按勘误，取一组闭路线覆盖面 $f$ 边界上的所有点和边，取总长度的最小值，称为**面长**（length），记作 $l(f)$。计算时可贴着该面沿边界走，边界若分成几块就分开走。边界上的孤立点另行标出，贡献 0 步。',
      counterexample:
        '$K_2$ 只有一个面。它的边界只有一条边，沿边界走一圈却要经过这条边两次，所以面长为 2。',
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
        { text: '沿边界走，让面 $f$ 始终贴在左手边。每个朝向 $f$ 的边侧都有唯一的后继和前驱，这样走就把所有朝向它的边侧分成一组闭路线。', basis: '面的长度的定义' },
        { text: '面边界上的非桥走一次，桥的两侧都朝向该面，要走两次。闭路线一旦经过一座桥就必须再跨回来，故这种走法已达最短。于是 $l(f)$ 正是朝向 $f$ 的边侧数。', basis: '半边计数' },
        { text: '所有面一起计数，每条边恰好供给两个边侧，故 $\\sum_{i=1}^{\\phi(H)}l(f_i)=2\\varepsilon(G)$。', basis: '代数整理' },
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
      title: '面长一定等于边界的边数吗？（思考题 10.15）',
      text: '不一定。图 10.3(b) 中，$f_3$ 的边界由 $v_1,v_2,v_6,v_1$ 和 $v_7,v_8,v_7$ 两条闭路线组成。前一条长 3，后一条沿同一座桥往返，长 2。因此边界有 4 条边，面长却是 $3+2=5$。',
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
        '锁定顶点集，只允许补上一条还没有的边。即使可以重画，补哪条边都会破坏可平面性，这才叫极大。图 10.4 已有一条对角线，仍能把另一条 $\\{v_1,v_4\\}$ 绕到正方形外面。补完得到图 10.5 的 $K_4$，这时才达到了极大。',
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
        { text: '阶至少为 3 的极大可平面图连通且没有割点，每个面的边界都是圈。若沿面走一周反复经过某点，就能在该面中画出一条仅在该点碰到图的闭曲线，分开它周围的两组边，使该点成为割点。', basis: '极大可平面图的结构（思考题 10.18、10.19）' },
        { text: '若某个面 $f$ 的边界长度 $\\ge 4$，按环绕次序取四个连续的边界顶点 $a,b,c,d$。弦 $ac$ 和 $bd$ 若都存在，只能在该面的另一侧，而端点交错使两弦必相交。因此至少缺一条弦，可在该面内补上，与极大性矛盾。故每个面的长度恰为 3。', basis: '极大性的定义' },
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
        '要看清「简单」这个前提。取一个三角形，在其中一条边旁再画一条平行边，仍能画在平面上，却有 $4>3\\times3-6$ 条边。判断可平面性时可以先去掉自环，合并重边（思考题 10.5）。',
      logicalForm: '必要',
      source: { tag: 'textbook', page: 153, bookRef: '推论 10.2' },
    },
    {
      kind: 'callout',
      tone: 'intuition',
      title: '由推论 10.2 立刻得到的两条常用结论',
      text: '① 对 $n\\ge3$ 的简单可平面图，平均度 $2\\varepsilon/n\\le6-12/n<6$。必有度至多为 5 的点（课后练习 10.3）。② 若每个点的度都至少为 5，则 $5n/2\\le\\varepsilon\\le3n-6$，推出 $n\\ge12$。所以当 $n\\le11$，必有度至多为 4 的点（课后练习 10.4）。这个分界恰好能达到。把正二十面体的棱投影成平面图，12 个顶点各接 5 条边，共 30 条，满足 $5n/2=3n-6=30$。',
    },
    {
      kind: 'theorem',
      id: 'thm-10-4',
      label: '定理 10.4（库拉托夫斯基定理）',
      problem: '不可平面性能不能用「含有某个固定的小图」来刻画？',
      statement: '图 $G$ 可平面当且仅当它不含 $K_5$ 或 $K_{3,3}$ 的**边剖分**作为子图。允许剖分零次。',
      idea: '边剖分（把一条边换成一条长度为 2 的路）不改变可平面性，所以 $K_5$、$K_{3,3}$ 的剖分图都不可平面；反过来，任何不可平面图都含这样一个子图。',
      proof: [
        { text: '（⇒）设 $G$ 可平面，则 $G$ 的任何子图都可平面（删点删边不破坏可平面性）。而 $K_5$、$K_{3,3}$ 不可平面，边剖分也不改变可平面性，所以 $G$ 不可能含这样的子图。', basis: '子图单调性、边剖分保可平面性' },
        { text: '（⇐）这个方向是库拉托夫斯基定理的主要内容，教材直接给出结论。使用它时，若已知 $G$ 不可平面，就可以断定其中有一个这样的剖分子图。这里只说明用法，不展开该方向的证明。', basis: '库拉托夫斯基定理的充分性方向' },
      ],
      proofSource: { tag: 'supplement' },
      necessity:
        '找障碍时可以删掉多余的边，只需一个子图。剖分零次就包括 $K_5$ 和 $K_{3,3}$ 本身，剖分多次则允许每条边变成一条路。只查原样的两个小图，会漏掉彼得森图。图 10.6(a) 中删去 $v_7v_8$ 与 $v_9v_{10}$ 就会露出 $K_{3,3}$ 的四次边剖分。',
      logicalForm: '充要',
      source: { tag: 'textbook', page: 153, bookRef: '定理 10.4' },
    },
    {
      kind: 'theorem',
      id: 'thm-10-5',
      label: '定理 10.5（瓦格纳定理）',
      problem: '把「边剖分」换成「边收缩」，刻画还成立吗？',
      statement: '图 $G$ 是可平面图当且仅当 $G$ 不含这样的子图：可通过若干次**边收缩**得到 $K_5$ 或 $K_{3,3}$。',
      idea: '先分清操作方向。平面图可以沿一条边把两端捏合，保持无交叉。要在不可平面图中找到能收缩的子图，可借用定理 10.4，把每条被拉长的边还原。',
      proof: [
        { text: '（⇒）若 $G$ 可平面，删点、删边得到的子图也可平面。用一条窄带包住要收缩的非自环边，把两端并成一点，其他边按原次序接回，仍无交叉。重复收缩也不可能得到不可平面的 $K_5$ 或 $K_{3,3}$。', basis: '边收缩保可平面性' },
        { text: '（⇐）用逆否命题。若 $G$ 不可平面，定理 10.4 保证有一个 $K_5$ 或 $K_{3,3}$ 的剖分子图。每条替代路若长为 $r$，就收缩它的前 $r-1$ 条边。各路内部互不相交，原来的端点彼此分开，最终恰好得到 $K_5$ 或 $K_{3,3}$。', basis: '定理 10.4' },
      ],
      proofSource: { tag: 'supplement' },
      necessity:
        '可平面性沿收缩方向保持，逆向会失败。例如 $K_5$ 收缩一条边得到带重边的 $K_4$，它可平面。也不能把任意一次收缩倒过来都当作边剖分。彼得森图可通过 5 次收缩得到 $K_5$，但每个点的度都只有 3，不可能含需要度为 4 的分支点的 $K_5$ 剖分。',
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
          '先判断四个例子能否无交叉画出，再核对算法给出的结论。若判为不可平面，观察标出的边。保留这些边和它们的端点，得到一个再删一条边就可平面的子图。沿度为 2 的点把路接回去，便能认出 $K_5$ 或 $K_{3,3}$。',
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
      input: '简化后至少三阶的 2 连通图 $G=\\langle V,E\\rangle$',
      output: '「$G$ 是可平面图」或「$G$ 是不可平面图」；可平面时同时得到一个平面嵌入（各顶点的环绕顺序）',
      preconditions: [
        '输入是 **2 连通**图。对非 2 连通图，先按块分别判定：$G$ 可平面当且仅当它的每个块都可平面（思考题 10.26）',
        '先去掉自环、将每组重边合并为一条。这不影响判定（思考题 10.5）。Python 示例用简单图的对称邻接表，点名应能排序。',
        '简单图中，孤立点和只含一条边的块可以直接画出。其余块都是至少三阶的 2 连通图，必有初始圈。',
      ],
      invariant:
        '若输入 $G$ 可平面，则每轮判断 while 条件前，$H$ 当前的画法都能扩展为 $G$ 的平面图（定理 10.6）。所以一旦有片段的候选面集为空，就能断定 $G$ 不可平面。',
      pseudocode: DMP_PSEUDOCODE,
      correctness:
        '每轮先清空上轮选中的 $B$。第 4–8 行找出边界含片段所有固定点的面。第 9–10 行一遇空集便返回失败。检查完所有片段，若有唯一候选，就优先处理这类片段。只有当所有片段各有至少两个候选面，才能自由选片段和面。第 15 行选的路要在两个不同固定点间直接穿过片段，内部避开 $H$。这样新路只切开一个面。每轮至少多画一条边，最后若 $H=G$ 就已经构造出无交叉的画法。',
      complexity:
        '先按 $m\\le3n-6$ 筛查简单图，进入算法的图只有 $O(n)$ 条边，至多扩展 $O(n)$ 轮。教材按每轮线性时间分析，得到 $O(n^2)$。下面的 Python 示例逐片段扫描各面，为便于对照伪代码，没有实现这一优化。按集合查询平均常数时间计，每轮最多做 $O(n^2)$ 次成员检查，整体上界为 $O(n^3)$。',
      storage:
        '用邻接表存图，并维护各点的环绕顺序与当前面表。Python 示例对每个片段只要记住前两个候选面，就能区分空集、唯一和多个候选，辅助空间为 $O(n+m)$。',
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
      idea: '用归纳法想象一张能把 $H$ 补完整的底稿。若算法选中的面和底稿不一样，就考察哪些片段会互相挡路，把必须一起移动的片段换到另一面。',
      proof: [
        { text: '把平面补成球面，任意初始圈在完整嵌入中都是一条简单闭曲线。将它变形成算法选定的圈，其他边一起变形即可。以后每轮加一条内部避开旧图的路，$H$ 始终 2 连通，各面都可看作圆盘。', basis: '归纳起点与思考题 10.28' },
        { text: '设 $H$ 现有一份完整底稿。每个片段除固定点外的部分连在一起，只能落在一个面内，故至少有一个候选面。若所选片段 $B$ 的候选面唯一，或算法选的正好是底稿中的面，直接沿底稿加路。', basis: '固定点与候选面' },
        { text: '若算法选面 $f$，底稿却把 $B$ 放在 $g\\ne f$，则本轮没有唯一候选的片段。两片段若共用至少三个固定点或在边界上有两对交错的固定点，就不能同居一个圆盘。前者会被三条辐条隔开，后者的两条路必交叉，称之为冲突。', basis: '选择规则与平面分隔' },
        { text: '标记 $B$ 移向 $f$。若面 $f$ 中的另一个片段 $C$ 与它冲突，$C$ 至少还有一个候选面 $h$。必有 $h=g$。否则在互不相交的 $g,h$ 内各画一组连接本片段固定点的辐条，便让这两个冲突片段的固定点在 $f$ 外侧圆盘里各自接通而互不干扰，产生矛盾。故标记 $C$ 反向移动，照此递推到没有新标记。', basis: '冲突片段必须一起换面' },
        { text: '两面共有的固定点沿边界的次序相同或相反，否则有两对点在一面交错、另一面却能用不交叉的弧接通，矛盾。一起搬走的片段原来能共存，搬到另一面仍不冲突。与留在原地的片段也不冲突，否则后者早已被标记。', basis: '检查标记的完整性' },
        { text: '把圆盘内每个片段压进其固定点围成的凸多边形，两点的片段用细弯带。无冲突时这些区域能分开，具体构造见思考题 10.29。这样可重画两面，让 $B$ 落在 $f$。再固定面边界，把底稿中的路变形成算法所画的弧。新 $H$ 仍能扩展，归纳完成。', basis: '圆盘中的重新排布' },
      ],
      proofSource: { tag: 'supplement' },
      necessity:
        '在四圈 $1,2,3,4,1$ 上补两条对角线，就得 $K_4$。两条对角线都能选内面或外面，却不能一起放到同一面。若想改动第一条的落点，就得让第二条一起换面。这也是为什么证明中需要调整底稿。',
      logicalForm: '必要',
      source: { tag: 'textbook', page: 157, bookRef: '定理 10.6' },
    },
    {
      kind: 'example',
      id: 'ex-10-1',
      label: '例 10.1（教材图 10.8：图 10.1(b) 上的 DMP 全过程）',
      text: '对图 10.1(b) 的 $K_5-v_1v_3$，按图 10.8 取初始圈 $1,2,4,5,1$。第一轮的三个片段都能选内面 $f_1$ 或外面 $f_2$。选 $B_3$，把路 $2,3,4$ 画在**外面 $f_2$**。原内面 $f_1$ 不变，外面被切成三角形 $f_2$ 和新外面 $f_3$。余下的 $35$ 只能画在 $f_3$，再依次补 $14,25$。共加路四次，第五次检查时 $H=G$。图中各轮会给剩余片段重新编号，最后的 $B_1$ 指边 $25$。',
      graph: G101,
      marks: { vertices: { '3': ['current'] }, edges: { '2-3': ['tree'], '3-4': ['tree'] } },
      source: { tag: 'textbook', page: 156, bookRef: '图 10.8' },
    },
    {
      kind: 'table',
      caption: '教材图 10.8 的 DMP 轨迹（初始圈 v1–v2–v4–v5–v1；每轮的「面」编号按教材图 10.8）',
      headers: ['轮次', 'H 的面（面长）', '各片段的 F 属性值', '选中的 B 与路 P'],
      rows: [
        ['（a）第 1 轮', 'f1(4)、f2(4)', 'B₁.F={f₁,f₂}、B₂.F={f₁,f₂}、B₃.F={f₁,f₂}', '选 B₃，在 f₂ 画 v2, v3, v4'],
        ['（b）第 2 轮', 'f1(4)、f2(3)、f3(5)', 'B₁.F={f₁,f₃}、B₂.F={f₁,f₃}、B₃.F={f₃}', '选 B₃，在 f₃ 画 v3, v5'],
        ['（c）第 3 轮', 'f1(4)、f2(3)、f3(3)、f4(4)', 'B₁.F={f₁}、B₂.F={f₁,f₄}', '选 B₁，在 f₁ 画 v1, v4'],
        ['（d）第 4 轮', 'f1(3)、f2(3)、f3(3)、f4(4)、f5(3)', 'B₁.F={f₄}', '选 B₁，在 f₄ 画 v2, v5'],
        ['（e）第 5 次检查', 'ϕ = 6，H = G', '—', 'while 条件不成立，输出「G 是可平面图」'],
      ],
      source: { tag: 'textbook', page: 156, bookRef: '图 10.8' },
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'DMP 可能画出不同的平面图，判定结果一致',
      text: '对图 10.1(b)，教材从四圈出发。Python 示例用 BFS 找到的第一个圈是三角形 $v_1v_2v_4$，所以后续轨迹不同。BFS 在这里找到一个圈就停，不保证它是整图中最短的圈。实验区则用另一种平面性判定算法，可用来核对结论。',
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
            explain: '正确。面数由欧拉公式唯一确定：连通时 $\\phi=2-\\nu+\\varepsilon$，有 $w$ 个分支时 $\\phi=w+1-\\nu+\\varepsilon$，都只依赖 $\\nu$、$\\varepsilon$、$w$，与画法无关。**但面的边界可能改变**——同一个可平面图的不同平面图，面数相同、面的形状与边界却可以完全不同。',
          },
          {
            text: '面的长度 l(f) 一定等于面的边界边数',
            correct: false,
            explain: '不正确。边界可能由多条闭路线组成，桥还会在同一个面的边界里出现两次。图 10.3(b) 的 f₃ 边界只有 4 条边，但 l(f₃)=5。',
          },
          {
            text: '非连通平面图的无限面恰有 1 个',
            correct: true,
            explain: '正确。在包住整张图的大圆外，任意两点都能绕开图而相连，所以只有一个无限面（思考题 10.9）。',
          },
          {
            text: '若简单图 G 的阶 n ≥ 3 且 ε(G) > 3n − 6，则 G 一定不可平面',
            correct: true,
            explain: '正确。这是推论 10.2 的逆否命题。注意前提是「简单」，有重边时这条判据失效。',
          },
        ],
        hints: [
          '面数到底由什么决定？把欧拉公式和推论 10.1 摆出来看。',
          '只画两个点和连接它们的一条边。沿着这个面的边界走一圈，这条边要走几次？',
        ],
        solution:
          '正确的是第 1、3、4 条。面数由 $\\nu$、$\\varepsilon$、$w$ 通过欧拉公式唯一确定，与画法无关（但面的边界可能改变）；面的长度可能大于边界边数；非连通平面图只有 1 个无限面；对 $n\\ge 3$ 的简单图，$\\varepsilon>3n-6$ 是不可平面的充分条件。',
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
          '一个阶为 6 的简单连通可平面图 G，其平面图的每个面都是三角形或四边形，且三角形面恰有 2 个。求 G 的边数 $\\varepsilon$（并顺带求出面数 $\\phi$，判断 G 是否一定是极大可平面图）。请输入 $\\varepsilon$ 的值。',
        graph: PRISM,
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
          '设 $G$ 是阶 $n\\ge3$ 的简单连通可平面图。若它有一种平面嵌入使每个面的长度都恰好是 3，证明 $G$ 是极大可平面图。再想想，若允许有孤立点还成立吗？',
        selfCheck: [
          '是否用到了「简单」？',
          '是否证明了「加入任一条缺失边后都不可平面」？',
          '是否解释了连通性在计算中的作用，并检查了孤立点的反例？',
        ],
        hints: [
          '先由定理 10.2 与欧拉公式算出 ε = 3n − 6。',
          '再证明：若 G 不是极大可平面图，就存在一条边 uv 不在 G 中，且 G + uv 仍简单可平面。',
          'G + uv 的阶仍是 n，但边数变成 3n − 5 > 3n − 6，与推论 10.2 矛盾。',
        ],
        solution:
          '由定理 10.2 得 $3\\phi=2\\varepsilon$。图连通，故 $n-\\varepsilon+\\phi=2$。消去 $\\phi$ 得 $\\varepsilon=3n-6$。加入任一缺失边后仍是简单图，却有 $3n-5$ 条边，超过推论 10.2 的上界，不可能再画开。故 $G$ 极大。若在三角形外单放一个孤立点，内外两个面仍各有 3 个边侧，图却能再加一条接往孤立点的边。这个例子也说明，未确认连通时不能直接代入右端为 2 的欧拉公式。',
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
          oneLine: '给定顶点数、边数和连通分支数，面数就确定了。',
          tags: ['欧拉公式', '面数'],
        },
        {
          id: 'card-10-1-2',
          front: '面的长度 $l(f)$ 与面的边界边数有什么区别？',
          back: '边界边数只数不同的边。面长 $l(f)$ 要把各条边界闭路线的长度加起来，桥会算两次。图 10.3(b) 的 $f_3$ 有 4 条边界边，$l(f_3)=5$。',
          oneLine: '桥在同一个面里走两次。若分支并排画出，外面的边界可分成几部分。',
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
    '给地图上的地区涂色，共用一段边界的两个地区要用不同颜色。把每个地区缩成一个点，会得到什么图？第 9 章的点染色方法能否直接用到它上面？',
  blocks: [
    {
      kind: 'callout',
      tone: 'tip',
      title: '考点速览',
      items: [
        '**对偶图**：顶点集是平面图的所有面；原图每条边对应一条对偶边——两侧是两个不同面时连这两个面，两侧是同一个面（**桥**）时成一条**自环**。所以对偶图可能有自环和重边，不一定是简单图。',
        '**地图染色**　只要求共边的不同面异色。将对偶图的自环删去、重边合并，所得图的点色数就是面色数。',
        '**实验中的约定**　实验要求每条边的两侧异色。桥的两侧属于同一个面，按这个更严格的规则会判为不可行。',
        '**五色定理**：平面图是 5 面色可染（定理 10.7）⟺ 简单可平面图 $\\chi(G)\\le 5$（定理 10.8）。**四色定理**：平面图是 4 面色可染（定理 10.9）⟺ 简单可平面图 $\\chi(G)\\le 4$（定理 10.10）。',
        '四色定理适用于地图染色。图中有桥时，先确认题目要求不同面异色，还是每条边的两侧都要异色。',
        '**易错点**　同一幅平面图的对偶图彼此同构（思考题 10.37）。同一个图换一种平面画法，对偶图未必同构（思考题 10.38）。',
        '**面色数与点色数**　$K_4$ 的对偶图也是 $K_4$，面色数为 4。$K_5-e$ 的对偶图是三棱柱图，面色数为 3。',
        '**数边与数约束**　图 10.9(b) 的 $f_3,f_4$ 之间共有 3 段边界。按每条原边都配一条对偶边来数，完整对偶共 9 条边。只关心着色约束时，这 3 条重边可合成 1 条，得到图 10.9(c) 的 7 条边。',
      ],
    },
    {
      kind: 'p',
      text: '画地图时，不同房间共用一堵墙就要异色。若在同一个房间里伸出半截隔板，沿它的尽头能绕回另一侧，这块隔板不会让房间变成两个。它对应的对偶自环要保留到什么时候？这正是区分完整对偶图与面邻接图的关键。',
      source: { tag: 'supplement' },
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
        '对偶图**可能有自环和重边**。图 10.10(a) 的两条割边 $v_1v_4$、$v_1v_5$ 对应 $f_1$、$f_2$ 上的自环。分隔 $f_2$ 和 $f_3$ 的 3 条边在对偶图中仍为 3 条平行边。求地图的面色数时，删去对偶图的自环并合并重边。',
      source: { tag: 'textbook', page: 158, bookRef: '对偶图' },
    },
    {
      kind: 'figure',
      id: 'fig-10-9c',
      caption: '图 10.9(c) 的面邻接图。将完整对偶的平行边合并后有 5 个顶点、7 条边，点色数为 3。',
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
        '设 $H$ 是平面图，$H^*$ 是它的完整对偶图。① $H^*$ 总是连通（勘误后的思考题 10.32）。② 边 $e$ 是桥当且仅当对应的对偶边为自环。③ $H$ 中一个圈所对应的全部对偶边构成 $H^*$ 中的一个**极小边割集**（思考题 10.35）。',
      idea: '让一位行人穿墙走访各面，每穿过一条原边，就在对偶图上走过一条边。若把围成一圈的墙全封住，圈里、圈外便不能再互通。',
      proof: [
        { text: '① 任取两面内的点，用一条避开原图顶点、仅在边的内部横穿有限次的曲线相连。按次序记下所跨过的边，得到对偶图中的一条路线，故 $H^*$ 连通。', basis: '思考题 10.32' },
        { text: '② 擦掉一条边而保留端点。两侧同面时面数不变，两侧异面时面数减一。由 $n-m+\\phi=w+1$，只有前一种情形会使分支数增加，恰是桥。按对偶定义，同面又恰好对应自环。', basis: '推论 10.1 与思考题 10.11' },
        { text: '③ 圈把各面分成内外两组，圈上的边恰好对应全部跨组的对偶边。删去它们后，同侧任意两面仍能用留在该侧的曲线接通，因此恰剩两个分支。只要留一条跨组的边，两个分支就重新连通，所以所删边集是极小的。', basis: '圈的分隔性质与连通性' },
      ],
      proofSource: { tag: 'supplement' },
      necessity:
        '原图即使有多个分支，行人仍可以把各面依次走通。特别是把小三角形放在大三角形里，两圈并不相接。对偶中仍可从最里面经过夹层到达外面。',
      logicalForm: '必要',
      source: { tag: 'supplement' },
    },
    {
      kind: 'definition',
      id: 'def-face-coloring',
      label: '定义 k 面染色 / 正常 k 面染色 / k 面色可染 / 面色数',
      text: '把每个面指定为 $1,\\ldots,k$ 中的一种颜色，即给出一个函数 $fc:F\\to\\{1,\\ldots,k\\}$，就有了一个 **$k$ 面染色**（$k$-face-coloring）。如果任何两个共边的不同面都异色，称为**正常 $k$ 面染色**（proper $k$-face-coloring）。存在这种正常染色时，称图 **$k$ 面色可染**（$k$-face-colorable）。能做到这一点的最小正整数 $k$ 是**面色数**（face chromatic number）。',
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
          '这里画的是图 10.9(b) 的面邻接图，平行边已合并。点击顶点循环换色，试着让每条边两端异色，再尽量减少颜色种数。注意 $f_3,f_4,f_5$ 彼此相接，至少要几色？',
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
      problem: '从相邻面异色的要求，怎样得到地图染色的五色上界？',
      statement: '平面图是 5 面色可染。',
      idea: '把“两个不同的面共边”翻译为“两个不同的顶点相邻”。先用对偶图得到一张简单可平面图，再把下面定理 10.8 给出的点染色抄回各个面。',
      proof: [
        { text: '对平面图 $H$ 构造完整对偶图 $H^*$。在每面内放一点，分开连接到各边侧，再跨过相应原边。这样画的对偶边彼此不交叉。若原图不连通，可先加桥接通分支，再从对偶图中删掉临时桥对应的自环。', basis: '思考题 10.36' },
        { text: '去掉自环，把重边合并为一条，得到简单可平面图 $S$。两个不同面共边，当且仅当它们在 $S$ 中的对应点相邻。', basis: '正常面染色的定义' },
        { text: '用下方独立证明的定理 10.8 给 $S$ 正常点染色，至多用五色。让每个面沿用对应点的颜色，每一对共边的不同面就都异色。', basis: '点染色推出面染色' },
      ],
      proofSource: { tag: 'supplement' },
      necessity:
        '五色定理要求共边的**不同面**异色。原图有桥时，对偶图上相应的自环不代表两个不同面之间的约束，可以删去。平行边表达同一条约束，只保留一条即可。',
      logicalForm: '充分',
      source: { tag: 'textbook', page: 160, bookRef: '定理 10.7' },
    },
    {
      kind: 'theorem',
      id: 'thm-10-8',
      label: '定理 10.8',
      problem: '把五色定理翻译成点染色的语言是什么？',
      statement: '对于任意一个简单可平面图 $G$：$\\chi(G)\\le 5$。',
      idea: '先删掉一个度不超过 5 的点。把余图染好后，如果五个邻点恰好占满五色，就在一个双色连通分支里对调颜色。两次机会中至少有一次能腾出空位。',
      proof: [
        { text: '按阶 $n$ 归纳。$n\\le5$ 时给各点不同的颜色即可。若 $n>5$，平均度 $2m/n\\le6-12/n<6$，故有点 $v$ 满足 $d(v)\\le5$。删去它，余图仍简单可平面，由归纳假设可用五色正常染完。', basis: '推论 10.2 与归纳假设' },
        { text: '若邻点至多用了四种颜色，剩下的一色就可给 $v$。否则五个邻点颜色全异。按它们在平面嵌入中绕 $v$ 的次序记作 $v_1,\\ldots,v_5$，重命名颜色使 $v_i$ 为色 $i$。', basis: '环绕顺序' },
        { text: '只看 $G-v$ 中颜色为 1 或 3 的点所导出的子图。若 $v_1$ 与 $v_3$ 不连通，在 $v_1$ 所在的整个分支交换 1、3 色。分支内部仍然异色，分支外与它相邻的点都用其他色。于是 $v_1$ 变成 3 色，$v_3$ 不动，色 1 可以给 $v$。', basis: '双色连通分支换色' },
        { text: '若 $v_1$ 与 $v_3$ 相通，取一条 1、3 色的简单路，加上两条边 $vv_1,vv_3$。这条闭曲线把 $v_2$ 和 $v_4$ 隔开。在 $G-v$ 里，只用 2、4 色的路不能借道曲线上的任何点，平面性又不允许它穿过曲线。所以 $v_2$ 与 $v_4$ 在 2、4 色子图中不连通。', basis: '简单闭曲线的分隔性质' },
        { text: '这次把 $v_2$ 所在分支的 2、4 色互换，色 2 就能给 $v$。两种情形都成功补回了这个点，归纳完成。', basis: '思考题 10.39' },
      ],
      proofSource: { tag: 'textbook', page: 207, bookRef: '附录 B 思考题 10.39（续见第 208 页）' },
      logicalForm: '充分',
      source: { tag: 'textbook', page: 160, bookRef: '定理 10.8' },
    },
    {
      kind: 'theorem',
      id: 'thm-10-9',
      label: '定理 10.9（四色定理）',
      problem: '地图染色至多需要几种色？（最优的界）',
      statement: '平面图是 4 面色可染。',
      idea: '若想把五色减到四色，仅靠上面的两次交换就无法保证成功。教材介绍的证明思路是研究极小反例，把所有可能性归入一个**不可避免集**（unavoidable set），再逐个验证其中的**可约构形**（reducible configuration）。以下只概述证明结构。',
      proof: [
        { text: '先研究简单可平面图的点染色版本。若有反例，取顶点数最少者。在原顶点集上补边成为极大可平面图，补边不会使一个反例变得可染。', basis: '极小反例' },
        { text: '利用最小性限制反例的局部结构，证明这样一幅图一定出现某一组指定构形中的至少一个。这一组就叫不可避免集。', basis: '不可避免性' },
        { text: '逐一证明这些构形都不可能出现在极小反例中。合起来便排除了极小反例。教材第 160–161 页介绍了借助计算机检查构形的历史，具体检查过程超出本节范围。', basis: '可约性' },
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
      idea: '这是四色定理的点染色版本。已知此结论，按定理 10.7 的方法，把每张地图的简化对偶图正常染成四种以内的颜色，就得到面染色版本。',
      necessity:
        '自环会要求一个点与自己异色，这无法办到。若只有重边而无自环，合并平行边不会改变点染色约束，四种颜色仍然够用。$K_4$ 的四个点两两相邻，说明这个上界能达到。',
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
      label: '算法　每条边两侧异色的面染色（对偶图与回溯，补充）',
      input: '简单连通平面图 $H$ 的旋转系统，即每个顶点周围各邻点的环绕顺序',
      output: '按指定规则所需的最少颜色数及一个可行方案。若要求每条边两侧异色且图中有桥，则报告无解。',
      preconditions: [
        '代码用有序点对标识半边，需要顶点可排序、图简单且连通。若分支独立，单有旋转次序无法判断各分支如何嵌套。若有重边，还要为每条边单独编号。',
        '默认采用实验规则，每条边两侧都要异色。若要按通常的地图染色规则计算，在 Python 示例中传入 map_rule=True，忽略对偶自环即可。',
        '四面体的每个面都接触另外三个面，所以至少要四色。回溯从一色开始尝试，适合小图。',
      ],
      invariant:
        '处理第 $i+1$ 个面时，前 $i$ 个面已满足所有相互之间的异色约束。若当前没有可选色，回到上一面尝试别的色。',
      pseudocode: FACE_COLOR_PSEUDOCODE,
      correctness:
        '第 1–2 行沿半边列出各个面并构造对偶图。第 3 行按规则决定是否保留自环。保留自环就要求同一个面有两种颜色，应立刻返回无解。其余约束可写成对应对偶顶点之间的异色要求。第 5–6 行从 $k=1$ 递增枚举，对每个 $k$ 遍历所有可能的正常染色前缀，第一个成功的 $k$ 必为最少用色数。',
      complexity:
        '求面与构造对偶图花 $O(n+m)$ 时间。对 $f$ 个面，给定 $k$ 种色时至多有 $k^f$ 个方案，回溯最坏仍是指数级的。按邻居多的面优先尝试，可更早发现冲突。',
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
        title: '② 每条边的两侧都能涂成不同颜色吗？',
        question:
          '先试 $K_4$（图 10.5），再试带一条悬挂边的三角形。沿着悬挂边看一圈，它的两侧分别属于哪个面？比较实验的判定和通常的地图染色规则。',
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
          affects: ['对偶图的三个基本性质', '思考题 10.32、10.33 的题号与解析'],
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
            explain: '不正确。图 10.10(a) 的两座桥在对偶图中变为两个自环。两组三角形边各对应三条平行边，另有一条来自原图自环的桥，共 9 条对偶边。',
          },
          {
            text: '按实验中「每条边两侧异色」的要求，有桥的平面图 H 无法正常面染色',
            correct: true,
            explain: '正确。桥的两侧是同一个面，不可能取两种色。地图染色只要求共边的不同面异色，没有这个限制。',
          },
          {
            text: '同一个图的不同平面图的对偶图一定同构',
            correct: false,
            explain: '不正确。不同嵌入有可能给出不同的对偶度数，例如三角形外接的两条悬边中有一条改画在内部时，对偶度数从 3、7 变成 5、5（思考题 10.38）。若原嵌入固定，则对偶图彼此同构（思考题 10.37）。',
          },
          {
            text: '按地图染色规则，面色数等于删去自环、合并重边后对偶图的点色数',
            correct: true,
            explain: '正确。不同面共边时要异色，等价于对偶图删去自环、合并重边后做正常点染色。',
          },
        ],
        hints: [
          '先想一条桥在对偶图里长什么样。',
          '再想「两个面之间有 3 条公共边」在对偶图里长什么样。',
        ],
        solution:
          '第 2、4 项正确。对偶图可能有自环和重边，换一种平面画法也可能改变对偶图。第 2 项用的是实验规则，桥的两侧无法异色。第 4 项只比较不同面，删去对偶图中的自环即可。',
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
          '三个面两两相邻，合并对偶图中的重边，得到三角形 $K_3$，所以需要 3 色。',
        ],
        solution:
          '弦 1–4 把六边形内部切成两个面 A（1-2-3-4 一侧）与 B（1-4-5-6 一侧），加上外部面 C，共 ϕ = 3（验算：6 − 7 + 3 = 2 ✓）。A 与 B 共用弦 1–4，A 与 C 共用边 1–2、2–3、3–4，B 与 C 共用边 4–5、5–6、6–1，因此对偶图有 7 条边，合并重边后得到 $K_3$。三个面两两相邻，面色数为 3。',
        source: { tag: 'original' },
      },
    },
    {
      kind: 'exercise',
      exercise: {
        id: 'ex-10-2-c',
        kind: 'proof',
        level: 3,
        prompt: '设 $H$ 是二分图 $G$ 的任一平面图。证明其完整对偶图 $H^*$ 连通且每个顶点都为偶度。若 $G$ 有边，再证明 $H^*$ 是欧拉图。',
        selfCheck: [
          '是否先说明了 H* 连通？',
          '是否把「H* 中顶点 f 的度」翻译成「f 的边界长度 l(f)」？',
          '是否说明二分图的每条闭路线都具有偶数长度，并单独处理无边的情形？',
        ],
        hints: [
          '对偶顶点的度等于朝向这个面的边侧总数。普通边贡献一侧，桥的两侧朝向同一面，对应自环贡献 2 度。',
          '沿二分图的一条边就换一次顶点所属的集合。回到起点前要换偶数次。',
          '再补上连通性：对偶图总是连通的。',
        ],
        solution:
          '由[[thm-dual-basic|对偶图的性质①]]，$H^*$ 连通。沿面 $f$ 的边界每走一个边侧，就数到一条对偶边在顶点 $f^*$ 处的一个端头。桥两侧同面，对应自环贡献 2 度，故 $d(f^*)=l(f)$。二分图中每走一步就切换一次所在点集，闭路线长度必为偶数。各条边界闭路线的长度相加仍为偶数，所以所有对偶顶点度均为偶数。若 $G$ 有边，$H^*$ 也有边，由[[thm-3-5|欧拉回路判据]]可知它是欧拉图。若 $G$ 无边，$H^*$ 只有一个度为 0 的点，没有非平凡闭迹。',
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
          back: '地图染色只要求相邻的不同面异色，面色数等于删去自环、合并重边后对偶图的点色数。若题目要求每条边的两侧都异色，则有桥时无解。',
          oneLine: '地图染色对应简化后的对偶图点染色。',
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
    '本章先研究一块单层电路板上的问题，导线能否绕开彼此？10.1 节从数点、边、面开始，用欧拉公式筛查边数，再通过障碍子图和 DMP 算法判断可平面性。10.2 节把线路围成的面看成地图上的地区。每面放一点，每条原边配一条对偶边，就能用第 9 章的点染色方法研究地图配色。',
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
      pitfall: '面长等于边界上不同边数加其中的桥数。桥要往返走两步。',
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
      pitfall: '正二十面体有 12 个顶点，每个度为 5，共 $5n/2=3n-6=30$ 条边。阶数再放宽到 12，就未必有度至多为 4 的点。',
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
      condition: '对简单 2 连通图，每轮优先处理唯一候选面的片段，选一条内部避开 $H$ 的路画进去。',
      algorithm: '算法 10.1',
      complexity: '每轮线性时间时为 $O(n^2)$，示例代码逐面扫描。',
      pitfall: '片段的 $F$ 属性值为空集 ⇒ 立刻判不可平面；初始圈、片段、路、面的选择会让轨迹不同，但判定结果不变',
    },
    {
      item: '对偶图',
      condition: '顶点 = 面；原图每条边对应一条对偶边，桥 ⇒ 自环，多公共边 ⇒ 重边',
      algorithm: '半边遍历求面 + 构造对偶图',
      complexity: '$O(n+m)$',
      pitfall: '固定平面图的对偶图都同构。同一抽象图换一种平面嵌入，对偶图可能不同构。',
    },
    {
      item: '面色数',
      condition: '面色数 = 忽略自环和重边后对偶图的点色数',
      algorithm: '对偶图 + 回溯（algo-10-2）',
      complexity: '求面 $O(n+m)$，回溯最坏指数级',
      pitfall: '实验要求每条边的两侧异色，有桥时无解。通常的地图染色只限制不同面。',
    },
    {
      item: '五色 / 四色定理',
      condition: '平面图是 5 面色可染（定理 10.7）、4 面色可染（定理 10.9）；等价于简单可平面图 $\\chi\\le 5$、$\\chi\\le 4$',
      algorithm: '肯普链交换 / 可约构形 + 不可避免集',
      pitfall: '界 4 是紧的（$K_4$ 的面色数为 4）；四色定理是计算机辅助证明的',
    },
  ],
} satisfies Chapter;
