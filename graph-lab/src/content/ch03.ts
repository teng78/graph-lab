// 第 3 章：圈和遍历（教材印刷页 30–45）。
// 事实来源：../materials/notes/03a-ch3-p30-37.md 与 ../materials/notes/03b-ch3-p38-45.md。
// 所有图按 GraphSpec 重绘（顶点标签与教材一致，坐标自排，viewBox 0 0 800 560，顶点半径 22）。
// 所有数值断言均已用 ../materials/scratch/ 下的脚本验算。
import type { Chapter, GraphSpec, Section } from './types';

// ================================================================ 重绘的图

/** 图 3.1(b)：一笔画问题。5 个顶点、9 条边，含 3 条重边（v1–v2）与 2 条重边（v4–v5）、2 个自环（v3、v5）。 */
const G31B: GraphSpec = {
  vertices: [
    { label: 'v1', x: 190, y: 240 },
    { label: 'v2', x: 310, y: 470 },
    { label: 'v3', x: 480, y: 500 },
    { label: 'v4', x: 630, y: 440 },
    { label: 'v5', x: 750, y: 500 },
  ],
  // 书写顺序即教材的 e1…e9
  edges: [
    { u: 'v1', v: 'v2' }, // e1
    { u: 'v1', v: 'v2' }, // e2
    { u: 'v1', v: 'v2' }, // e3
    { u: 'v2', v: 'v3' }, // e4
    { u: 'v3', v: 'v3' }, // e5（自环）
    { u: 'v3', v: 'v4' }, // e6
    { u: 'v4', v: 'v5' }, // e7
    { u: 'v5', v: 'v5' }, // e8（自环）
    { u: 'v4', v: 'v5' }, // e9
  ],
};

/** 图 3.2(b)：博物馆游览问题。8 个顶点、11 条边；v1 是起点和终点。 */
const G32B: GraphSpec = {
  vertices: [
    { label: 'v1', x: 180, y: 400 },
    { label: 'v2', x: 180, y: 180 },
    { label: 'v3', x: 400, y: 120 },
    { label: 'v4', x: 620, y: 120 },
    { label: 'v5', x: 620, y: 280 },
    { label: 'v6', x: 400, y: 280 },
    { label: 'v7', x: 620, y: 440 },
    { label: 'v8', x: 400, y: 440 },
  ],
  // 书写顺序即教材的 e1…e11
  edges: [
    { u: 'v1', v: 'v2' }, // e1
    { u: 'v2', v: 'v3' }, // e2
    { u: 'v3', v: 'v4' }, // e3
    { u: 'v4', v: 'v5' }, // e4
    { u: 'v6', v: 'v5' }, // e5
    { u: 'v6', v: 'v7' }, // e6
    { u: 'v8', v: 'v7' }, // e7
    { u: 'v1', v: 'v8' }, // e8
    { u: 'v3', v: 'v6' }, // e9
    { u: 'v6', v: 'v8' }, // e10
    { u: 'v5', v: 'v7' }, // e11
  ],
};

/** 图 3.3：树。5 个顶点、4 条边；叶顶点为 v1、v4、v5。 */
const G33: GraphSpec = {
  vertices: [
    { label: 'v1', x: 430, y: 120 },
    { label: 'v2', x: 400, y: 280 },
    { label: 'v3', x: 240, y: 430 },
    { label: 'v4', x: 580, y: 360 },
    { label: 'v5', x: 220, y: 170 },
  ],
  edges: [
    { u: 'v1', v: 'v2' },
    { u: 'v5', v: 'v2' },
    { u: 'v2', v: 'v3' },
    { u: 'v3', v: 'v4' },
  ],
};

/** 图 3.4：森林。8 个顶点、6 条边，两个连通分支 {v1..v5} 与 {v6,v7,v8}。 */
const G34: GraphSpec = {
  vertices: [
    { label: 'v1', x: 330, y: 130 },
    { label: 'v2', x: 300, y: 290 },
    { label: 'v3', x: 150, y: 430 },
    { label: 'v4', x: 430, y: 300 },
    { label: 'v5', x: 150, y: 160 },
    { label: 'v6', x: 580, y: 220 },
    { label: 'v7', x: 720, y: 220 },
    { label: 'v8', x: 520, y: 380 },
  ],
  edges: [
    { u: 'v1', v: 'v2' },
    { u: 'v5', v: 'v2' },
    { u: 'v2', v: 'v3' },
    { u: 'v1', v: 'v4' },
    { u: 'v6', v: 'v7' },
    { u: 'v6', v: 'v8' },
  ],
};

/** 图 3.5：二分图（不是完全二分图）。X={v1,v2,v3}，Y={v4,v5}，3 条边。 */
const G35: GraphSpec = {
  vertices: [
    { label: 'v1', x: 260, y: 130 },
    { label: 'v2', x: 260, y: 280 },
    { label: 'v3', x: 260, y: 430 },
    { label: 'v4', x: 540, y: 205 },
    { label: 'v5', x: 540, y: 355 },
  ],
  edges: [
    { u: 'v1', v: 'v4' },
    { u: 'v2', v: 'v4' },
    { u: 'v3', v: 'v5' },
  ],
};

/** 图 3.6：完全二分图 K_{3,2}。X={v1,v2,v3}，Y={v4,v5}，6 条边。 */
const G36: GraphSpec = {
  vertices: [
    { label: 'v1', x: 260, y: 130 },
    { label: 'v2', x: 260, y: 280 },
    { label: 'v3', x: 260, y: 430 },
    { label: 'v4', x: 540, y: 205 },
    { label: 'v5', x: 540, y: 355 },
  ],
  edges: [
    { u: 'v1', v: 'v4' },
    { u: 'v1', v: 'v5' },
    { u: 'v2', v: 'v4' },
    { u: 'v2', v: 'v5' },
    { u: 'v3', v: 'v4' },
    { u: 'v3', v: 'v5' },
  ],
};

/** 图 2.2（也是图 3.7 的底图）：5 个顶点、6 条边，e6={v5,v2}。 */
const G22_FIG: GraphSpec = {
  vertices: [
    { label: 'v1', x: 400, y: 120 },
    { label: 'v2', x: 400, y: 280 },
    { label: 'v3', x: 250, y: 430 },
    { label: 'v4', x: 620, y: 280 },
    { label: 'v5', x: 180, y: 180 },
  ],
  // 书写顺序即教材的 e1…e6
  edges: [
    { u: 'v1', v: 'v2' }, // e1
    { u: 'v2', v: 'v3' }, // e2
    { u: 'v1', v: 'v4' }, // e3
    { u: 'v2', v: 'v4' }, // e4
    { u: 'v3', v: 'v4' }, // e5
    { u: 'v5', v: 'v2' }, // e6
  ],
};

/** 图 3.8：含欧拉迹但不含欧拉回路。6 个顶点、8 条边，奇度顶点为 v1、v5。 */
const G38: GraphSpec = {
  vertices: [
    { label: 'v1', x: 540, y: 150 },
    { label: 'v2', x: 400, y: 280 },
    { label: 'v3', x: 200, y: 150 },
    { label: 'v4', x: 200, y: 410 },
    { label: 'v5', x: 540, y: 410 },
    { label: 'v6', x: 700, y: 280 },
  ],
  // 书写顺序即教材的 e1…e8
  edges: [
    { u: 'v2', v: 'v1' }, // e1
    { u: 'v3', v: 'v2' }, // e2
    { u: 'v3', v: 'v4' }, // e3
    { u: 'v4', v: 'v2' }, // e4
    { u: 'v2', v: 'v5' }, // e5
    { u: 'v5', v: 'v6' }, // e6
    { u: 'v1', v: 'v6' }, // e7
    { u: 'v1', v: 'v5' }, // e8
  ],
};

/** 图 3.9：含欧拉回路（欧拉图）。与图 3.8 同布局，少 e8，7 条边，度全为偶。 */
const G39: GraphSpec = {
  vertices: [
    { label: 'v1', x: 540, y: 150 },
    { label: 'v2', x: 400, y: 280 },
    { label: 'v3', x: 200, y: 150 },
    { label: 'v4', x: 200, y: 410 },
    { label: 'v5', x: 540, y: 410 },
    { label: 'v6', x: 700, y: 280 },
  ],
  edges: [
    { u: 'v2', v: 'v1' }, // e1
    { u: 'v3', v: 'v2' }, // e2
    { u: 'v3', v: 'v4' }, // e3
    { u: 'v4', v: 'v2' }, // e4
    { u: 'v2', v: 'v5' }, // e5
    { u: 'v5', v: 'v6' }, // e6
    { u: 'v1', v: 'v6' }, // e7
  ],
};

/** 图 3.12：含哈密尔顿路但不含哈密尔顿圈。5 个顶点、6 条边。 */
const G312: GraphSpec = {
  vertices: [
    { label: 'v1', x: 200, y: 410 },
    { label: 'v2', x: 200, y: 150 },
    { label: 'v3', x: 400, y: 280 },
    { label: 'v4', x: 600, y: 150 },
    { label: 'v5', x: 600, y: 410 },
  ],
  // 书写顺序即教材的 e1…e6
  edges: [
    { u: 'v2', v: 'v1' }, // e1
    { u: 'v2', v: 'v3' }, // e2
    { u: 'v3', v: 'v4' }, // e3
    { u: 'v4', v: 'v5' }, // e4
    { u: 'v3', v: 'v5' }, // e5
    { u: 'v1', v: 'v3' }, // e6
  ],
};

/** 图 3.13：含哈密尔顿圈（哈密尔顿图）。比图 3.12 多底部水平边 e7={v1,v5}。 */
const G313: GraphSpec = {
  vertices: [
    { label: 'v1', x: 200, y: 410 },
    { label: 'v2', x: 200, y: 150 },
    { label: 'v3', x: 400, y: 280 },
    { label: 'v4', x: 600, y: 150 },
    { label: 'v5', x: 600, y: 410 },
  ],
  edges: [
    { u: 'v2', v: 'v1' }, // e1
    { u: 'v2', v: 'v3' }, // e2
    { u: 'v3', v: 'v4' }, // e3
    { u: 'v4', v: 'v5' }, // e4
    { u: 'v3', v: 'v5' }, // e5
    { u: 'v1', v: 'v3' }, // e6
    { u: 'v1', v: 'v5' }, // e7
  ],
};

/** 原创图（3.1 主图）：两个三角形被割边 3–4 相连，再挂一个叶子 7。割点 {3,4,6}，割边 {3-4,6-7}。 */
const G_BRIDGE: GraphSpec = {
  vertices: [
    { label: '1', x: 130, y: 180 },
    { label: '2', x: 290, y: 110 },
    { label: '3', x: 300, y: 300 },
    { label: '4', x: 450, y: 300 },
    { label: '5', x: 560, y: 170 },
    { label: '6', x: 590, y: 380 },
    { label: '7', x: 700, y: 470 },
  ],
  edges: [
    { u: '1', v: '2' },
    { u: '2', v: '3' },
    { u: '3', v: '1' },
    { u: '3', v: '4' },
    { u: '4', v: '5' },
    { u: '5', v: '6' },
    { u: '6', v: '4' },
    { u: '6', v: '7' },
  ],
};

/** 原创练习图（3.1 迁移题）：五边形 1–2–3–4–5–1，另挂叶子 6（接 2）与 7（接 4）。割边 {2-6,4-7}。 */
const G_CYCLE_LEAVES: GraphSpec = {
  vertices: [
    { label: '1', x: 400, y: 110 },
    { label: '2', x: 620, y: 220 },
    { label: '3', x: 560, y: 430 },
    { label: '4', x: 240, y: 430 },
    { label: '5', x: 180, y: 220 },
    { label: '6', x: 700, y: 340 },
    { label: '7', x: 160, y: 340 },
  ],
  edges: [
    { u: '1', v: '2' },
    { u: '2', v: '3' },
    { u: '3', v: '4' },
    { u: '4', v: '5' },
    { u: '5', v: '1' },
    { u: '2', v: '6' },
    { u: '4', v: '7' },
  ],
};

/** 原创反例图（思考题 3.11）：三角形 1–2–3 加孤立点 4。n=4、m=3=n−1，但不连通。 */
const G_TRI_ISO: GraphSpec = {
  vertices: [
    { label: '1', x: 200, y: 180 },
    { label: '2', x: 400, y: 180 },
    { label: '3', x: 300, y: 360 },
    { label: '4', x: 620, y: 280 },
  ],
  edges: [
    { u: '1', v: '2' },
    { u: '2', v: '3' },
    { u: '3', v: '1' },
  ],
};

/** 原创「领结图」：两个三角形共用顶点 3。度全为偶（欧拉图），但没有哈密尔顿圈，3 是割点。 */
const G_BOWTIE: GraphSpec = {
  vertices: [
    { label: '1', x: 180, y: 180 },
    { label: '2', x: 180, y: 400 },
    { label: '3', x: 400, y: 290 },
    { label: '4', x: 620, y: 180 },
    { label: '5', x: 620, y: 400 },
  ],
  edges: [
    { u: '1', v: '2' },
    { u: '2', v: '3' },
    { u: '3', v: '1' },
    { u: '3', v: '4' },
    { u: '4', v: '5' },
    { u: '5', v: '3' },
  ],
};

/** 原创五边形 C5：含哈密尔顿圈，但 Dirac 与 Ore 条件都不成立（充分条件不必要）。 */
const G_C5: GraphSpec = {
  vertices: [
    { label: '1', x: 400, y: 110 },
    { label: '2', x: 640, y: 250 },
    { label: '3', x: 560, y: 470 },
    { label: '4', x: 240, y: 470 },
    { label: '5', x: 160, y: 250 },
  ],
  edges: [
    { u: '1', v: '2' },
    { u: '2', v: '3' },
    { u: '3', v: '4' },
    { u: '4', v: '5' },
    { u: '5', v: '1' },
  ],
};

/** 原创完全二分图 K_{3,3}：Dirac 与 Ore 条件都成立，是哈密尔顿图；但度全为 3（奇），不是欧拉图。 */
const G_K33: GraphSpec = {
  vertices: [
    { label: '1', x: 250, y: 120 },
    { label: '2', x: 250, y: 280 },
    { label: '3', x: 250, y: 440 },
    { label: '4', x: 550, y: 120 },
    { label: '5', x: 550, y: 280 },
    { label: '6', x: 550, y: 440 },
  ],
  edges: [
    { u: '1', v: '4' },
    { u: '1', v: '5' },
    { u: '1', v: '6' },
    { u: '2', v: '4' },
    { u: '2', v: '5' },
    { u: '2', v: '6' },
    { u: '3', v: '4' },
    { u: '3', v: '5' },
    { u: '3', v: '6' },
  ],
};

/** 原创完全二分图 K_{2,3}：删去 {1,2} 后剩 3 个连通分支 > 2，由定理 3.9 判定不是哈密尔顿图。 */
const G_K23: GraphSpec = {
  vertices: [
    { label: '1', x: 250, y: 200 },
    { label: '2', x: 250, y: 360 },
    { label: '3', x: 550, y: 120 },
    { label: '4', x: 550, y: 280 },
    { label: '5', x: 550, y: 440 },
  ],
  edges: [
    { u: '1', v: '3' },
    { u: '1', v: '4' },
    { u: '1', v: '5' },
    { u: '2', v: '3' },
    { u: '2', v: '4' },
    { u: '2', v: '5' },
  ],
};

/** 原创图 G*：7 个顶点、9 条边，满足定理 3.9 的必要条件，但不是哈密尔顿图（思考题 3.51 的最小反例）。 */
const G_STAR: GraphSpec = {
  vertices: [
    { label: '1', x: 120, y: 280 },
    { label: '2', x: 560, y: 120 },
    { label: '3', x: 540, y: 450 },
    { label: '4', x: 680, y: 300 },
    { label: '5', x: 330, y: 190 },
    { label: '6', x: 330, y: 380 },
    { label: '7', x: 330, y: 285 },
  ],
  edges: [
    { u: '1', v: '5' },
    { u: '1', v: '6' },
    { u: '1', v: '7' },
    { u: '2', v: '3' },
    { u: '2', v: '4' },
    { u: '2', v: '7' },
    { u: '3', v: '4' },
    { u: '3', v: '6' },
    { u: '4', v: '5' },
  ],
};

const ALLOWED = { selfLoops: false, multiEdges: false, negativeWeights: false, disconnected: false };
const ALLOWED_DISCONNECTED = { selfLoops: false, multiEdges: false, negativeWeights: false, disconnected: true };
const ALLOWED_NONSIMPLE = { selfLoops: true, multiEdges: true, negativeWeights: false, disconnected: true };

// ================================================================ 伪代码与 Python 参考实现

/** 算法 3.1：DFSBpt（印刷页 36，7 行）。竖线「|」是原书伪代码块中表示缩进层级的竖线。 */
const DFSBPT_PSEUDOCODE = [
  '1  u.visited ← true;',
  '2  foreach (u, v) ∈ E do',
  '3  |   if v.visited = false then',
  '4  |   |   v.samePart ← ¬ u.samePart;',
  '5  |   |   DFSBpt(G, v);',
  '6  |   else if u.samePart = v.samePart then',
  '7  |   |   判定（“G 非二分图”）',
];

/** 算法 3.2：弗勒里算法（印刷页 40，14 行）。 */
const FLEURY_PSEUDOCODE = [
  ' 1  if ∃v ∈ V, d(v)是奇数 then',
  ' 2  |   u ← v;',
  ' 3  else',
  ' 4  |   u ← V 中任意一个非孤立点;',
  ' 5  输出 (u);',
  ' 6  while u 非孤立点 do',
  ' 7  |   if u 关联一条非割边 e′ then',
  ' 8  |   |   e ← e′;',
  ' 9  |   else',
  '10  |   |   e ← u 关联的任意一条边;',
  '11  |   输出 (e);',
  '12  |   u ← e 的另一个端点;',
  '13  |   输出 (u);',
  '14  |   G ← G − e;',
];

/** 算法 3.3：希尔霍尔策算法（印刷页 42，10 行）。 */
const HIERHOLZER_PSEUDOCODE = [
  ' 1  if ∃u,v ∈ V, d(u)是奇数 且 d(v)是奇数 then',
  ' 2  |   T ← G 中任意一条 u-v 迹;',
  ' 3  else',
  ' 4  |   T ← G 中任意一条闭迹;',
  ' 5  G ← G − T经过的边的集合;',
  ' 6  while ∃w ∈ V, w 非孤立点 且 T 经过 w do',
  ' 7  |   T′ ← G 中任意一条 w-w 闭迹;',
  ' 8  |   T ← T 和 T′ 拼接;',
  ' 9  |   G ← G − T′经过的边的集合;',
  '10  输出 (T)',
];

/** 3.1.2 补充算法：判树。原书 3.1.2 节没有带编号的伪代码，这里按其正文说明给出。 */
const TREE_PSEUDOCODE = [
  '1  对每个未访问顶点 s 调用 DFS，统计连通分支数 c;',
  '2  if n = 0 then 判定「不是树」;',
  '3  if c > 1 then 判定「不是树（不连通）」;',
  '4  if m ≠ n − 1 then 判定「不是树（边数不对）」;',
  '5  判定「是树」',
];

/** 3.4 补充算法：回溯 + 记忆化判定哈密尔顿圈。原书 3.4.2 节只说明问题属于 NPC，没有伪代码。 */
const HAM_PSEUDOCODE = [
  '1  取顶点 s，path ← [s]，used ← {s}，failed ← ∅;',
  '2  Search(u):',
  '3  |   if |path| = n then return (s 与 u 相邻);',
  '4  |   if (used, u) ∈ failed then return false;',
  '5  |   foreach u 的邻点 v，v ∉ used do',
  '6  |   |   used ← used ∪ {v};  path ← path + [v];',
  '7  |   |   if Search(v) then return true;',
  '8  |   |   path ← path − [v];  used ← used − {v};',
  '9  |   failed ← failed ∪ {(used, u)};  return false',
];

const TREE_PYTHON = `# -*- coding: utf-8 -*-
"""3.1 补充算法：判定一个图是否为树（连通 + 边数 = 顶点数 - 1）。
教材 3.1.2 节只指出「判定连通并比较阶和边数」，把实现留作练习 3.8，这里给出参考实现。"""

def is_tree(n, edges):
    """n: 顶点标签列表；edges: (u, v) 列表。返回 (是否树, 连通分支数, 说明)。"""
    adj = {v: [] for v in n}
    for u, v in edges:
        adj[u].append(v)
        adj[v].append(u)

    visited = set()
    branches = 0
    for s in n:
        if s in visited:
            continue
        branches += 1
        stack = [s]
        visited.add(s)
        while stack:
            x = stack.pop()
            for y in adj[x]:
                if y not in visited:
                    visited.add(y)
                    stack.append(y)

    m = len(edges)
    if len(n) == 0:
        return False, 0, '空图不是树'
    if branches > 1:
        return False, branches, f'不连通：共 {branches} 个连通分支'
    if m != len(n) - 1:
        return False, branches, f'连通但 m = {m} != n - 1 = {len(n) - 1}'
    return True, branches, f'是树：连通且 m = n - 1 = {m}'

if __name__ == '__main__':
    # 图 3.3：树
    v33 = ['v1', 'v2', 'v3', 'v4', 'v5']
    e33 = [('v1', 'v2'), ('v2', 'v5'), ('v2', 'v3'), ('v3', 'v4')]
    print(is_tree(v33, e33))
    assert is_tree(v33, e33)[0] is True

    # 图 3.4：森林（两个分支）
    v34 = ['v1', 'v2', 'v3', 'v4', 'v5', 'v6', 'v7', 'v8']
    e34 = [('v1', 'v2'), ('v2', 'v5'), ('v2', 'v3'), ('v1', 'v4'), ('v6', 'v7'), ('v6', 'v8')]
    print(is_tree(v34, e34))
    assert is_tree(v34, e34)[0] is False and is_tree(v34, e34)[1] == 2

    # 图 3.2(b)：连通但边数多于 n - 1
    v32 = ['v1', 'v2', 'v3', 'v4', 'v5', 'v6', 'v7', 'v8']
    e32 = [('v1', 'v2'), ('v2', 'v3'), ('v3', 'v4'), ('v4', 'v5'), ('v6', 'v5'),
           ('v6', 'v7'), ('v8', 'v7'), ('v1', 'v8'), ('v3', 'v6'), ('v6', 'v8'), ('v5', 'v7')]
    print(is_tree(v32, e32))
    assert is_tree(v32, e32)[0] is False

    # 反例：m = n - 1 但不连通（三角形 + 孤立点）
    print(is_tree(['1', '2', '3', '4'], [('1', '2'), ('2', '3'), ('3', '1')]))
    assert is_tree(['1', '2', '3', '4'], [('1', '2'), ('2', '3'), ('3', '1')])[0] is False

    print('样例测试全部通过')`;

const DFSBPT_PYTHON = `# -*- coding: utf-8 -*-
"""教材算法 3.1：DFSBpt（判定一个非平凡连通图是否为二分图）。
伪代码见印刷页 36，7 行，逐行对应下面注释里的行号。"""


def dfsbpt(n, edges, start):
    """返回 (是否二分图, samePart 表, 访问顺序, 冲突顶点对)。"""
    adj = {v: [] for v in n}
    for u, v in edges:
        adj[u].append(v)
        adj[v].append(u)
    for v in n:
        adj[v].sort()

    visited = {v: False for v in n}          # 初值：全部 false
    same = {start: True}                     # 初值：出发点 true，其余未定义
    order = []
    conflict = []

    def dfs(u):
        visited[u] = True                    # 1  u.visited <- true
        order.append(u)
        for v in adj[u]:                     # 2  foreach (u, v) in E
            if not visited[v]:               # 3    if v.visited = false
                same[v] = not same[u]        # 4      v.samePart <- not u.samePart
                dfs(v)                       # 5      DFSBpt(G, v)
                if conflict:
                    return
            elif same[u] == same[v]:         # 6    else if u.samePart = v.samePart
                conflict.append((u, v))      # 7      判定「G 非二分图」
                return

    dfs(start)
    return (conflict == []), same, order, (conflict[0] if conflict else None)


if __name__ == '__main__':
    # 图 2.2（图 3.7 的底图）：教材例题，结论是非二分图
    v22 = ['v1', 'v2', 'v3', 'v4', 'v5']
    e22 = [('v1', 'v2'), ('v2', 'v3'), ('v1', 'v4'), ('v2', 'v4'), ('v3', 'v4'), ('v5', 'v2')]
    ok, same, order, conf = dfsbpt(v22, e22, 'v1')
    print('图 2.2：', ok, same, order, conf)
    assert ok is False and conf == ('v4', 'v2')
    assert order == ['v1', 'v2', 'v3', 'v4']
    assert same == {'v1': True, 'v2': False, 'v3': True, 'v4': False}

    # 图 3.5：二分图
    v35 = ['v1', 'v2', 'v3', 'v4', 'v5']
    e35 = [('v1', 'v4'), ('v2', 'v4'), ('v3', 'v5')]
    ok, same, order, conf = dfsbpt(v35, e35, 'v1')
    print('图 3.5：', ok, same, order, conf)
    assert ok is True and conf is None

    # 图 3.6：K_{3,2}
    e36 = [('v1', 'v4'), ('v1', 'v5'), ('v2', 'v4'), ('v2', 'v5'), ('v3', 'v4'), ('v3', 'v5')]
    ok, same, order, conf = dfsbpt(v35, e36, 'v1')
    print('图 3.6：', ok, same, order, conf)
    assert ok is True

    # 图 3.3：树一定二分
    ok, same, order, conf = dfsbpt(['v1', 'v2', 'v3', 'v4', 'v5'],
                                   [('v1', 'v2'), ('v2', 'v5'), ('v2', 'v3'), ('v3', 'v4')], 'v1')
    print('图 3.3：', ok, same)
    assert ok is True

    print('样例测试全部通过')`;

const FLEURY_PYTHON = `# -*- coding: utf-8 -*-
"""教材算法 3.2：弗勒里（Fleury）算法，印刷页 40，14 行。
每步把当前迹延长一条边，并尽可能避免选剩余图的割边。"""


def bridges_of(n, edges, remaining):
    """在剩余边集上求割边（每轮 while 循环都要重新求一次）。"""
    adj = {v: [] for v in n}
    for i in remaining:
        a, b = edges[i]
        adj[a].append((b, i))
        adj[b].append((a, i))
    tin, low, res, timer = {}, {}, set(), [0]

    def dfs(u, parent_edge):
        tin[u] = low[u] = timer[0]
        timer[0] += 1
        for v, eid in adj[u]:
            if eid == parent_edge:
                continue
            if v in tin:
                low[u] = min(low[u], tin[v])
            else:
                dfs(v, eid)
                low[u] = min(low[u], low[v])
                if low[v] > tin[u]:
                    res.add(eid)

    for v in n:
        if v not in tin:
            dfs(v, None)
    return res


def fleury(n, edges):
    """输入：含欧拉迹的图。返回 (顶点序列, 边下标序列)。"""
    remaining = set(range(len(edges)))
    deg = {v: 0 for v in n}
    for a, b in edges:
        deg[a] += 1
        deg[b] += 1

    odd = [v for v in n if deg[v] % 2 == 1]
    if odd:                                   # 1  if 存在 v，d(v) 是奇数
        u = odd[0]                            # 2    u <- v
    else:                                     # 3  else
        u = next(v for v in n if deg[v] > 0)  # 4    u <- V 中任意一个非孤立点

    out_v, out_e = [u], []                    # 5  输出 (u)
    while deg[u] > 0:                         # 6  while u 非孤立点
        incident = [i for i in remaining if u in edges[i]]
        br = bridges_of(n, edges, remaining)
        non_bridge = [i for i in incident if i not in br]
        if non_bridge:                        # 7    if u 关联一条非割边 e'
            e = non_bridge[0]                 # 8      e <- e'
        else:                                 # 9    else
            e = incident[0]                   # 10     e <- u 关联的任意一条边
        out_e.append(e)                       # 11   输出 (e)
        a, b = edges[e]
        u = b if a == u else a                # 12   u <- e 的另一个端点
        out_v.append(u)                       # 13   输出 (u)
        remaining.discard(e)                  # 14   G <- G - e
        deg[a] -= 1
        deg[b] -= 1
    return out_v, out_e


if __name__ == '__main__':
    # 图 3.8：含欧拉迹（奇度顶点 v1、v5）
    v38 = ['v1', 'v2', 'v3', 'v4', 'v5', 'v6']
    e38 = [('v2', 'v1'), ('v3', 'v2'), ('v3', 'v4'), ('v2', 'v4'),
           ('v2', 'v5'), ('v5', 'v6'), ('v1', 'v6'), ('v1', 'v5')]
    seq, used = fleury(v38, e38)
    print('图 3.8：', seq)
    assert len(used) == 8 and len(set(used)) == 8
    assert seq[0] in ('v1', 'v5') and seq[-1] in ('v1', 'v5') and seq[0] != seq[-1]

    # 图 3.9：含欧拉回路（度全为偶）
    e39 = e38[:7]
    seq, used = fleury(v38, e39)
    print('图 3.9：', seq)
    assert len(used) == 7 and len(set(used)) == 7 and seq[0] == seq[-1]

    # 图 3.1(b)：含重边与自环的一笔画
    v31 = ['v1', 'v2', 'v3', 'v4', 'v5']
    e31 = [('v1', 'v2'), ('v1', 'v2'), ('v1', 'v2'), ('v2', 'v3'), ('v3', 'v3'),
           ('v3', 'v4'), ('v4', 'v5'), ('v5', 'v5'), ('v4', 'v5')]
    seq, used = fleury(v31, e31)
    print('图 3.1(b)：', seq)
    assert len(used) == 9 and len(set(used)) == 9
    assert {seq[0], seq[-1]} == {'v1', 'v4'}

    print('样例测试全部通过')`;

const HIERHOLZER_PYTHON = `# -*- coding: utf-8 -*-
"""教材算法 3.3：希尔霍尔策（Hierholzer）算法，印刷页 42，10 行。
逐步把当前迹 T 与一条闭迹 T' 拼接，直到剩余图没有可拼接的顶点。"""


def closed_trail_from(n, edges, remaining, w):
    """在剩余图上从 w 出发走一条闭迹。剩余图的度全为偶，所以一定能回到 w。"""
    adj = {v: [] for v in n}
    for i in remaining:
        a, b = edges[i]
        adj[a].append((b, i))
        adj[b].append((a, i))
    path, used, cur = [w], [], w
    while True:
        nxt = None
        for v, eid in adj[cur]:
            if eid in remaining and eid not in used:
                nxt = (v, eid)
                break
        if nxt is None:
            return None
        v, eid = nxt
        used.append(eid)
        path.append(v)
        cur = v
        if cur == w:
            return path, used


def trail_between(n, edges, remaining, s, t):
    """在剩余图上找一条 s-t 迹（用 BFS 找一条简单路即可）。"""
    adj = {v: [] for v in n}
    for i in remaining:
        a, b = edges[i]
        adj[a].append((b, i))
        adj[b].append((a, i))
    prev = {s: None}
    queue = [s]
    while queue and t not in prev:
        cur = queue.pop(0)
        for v, eid in adj[cur]:
            if v not in prev:
                prev[v] = (cur, eid)
                queue.append(v)
    if t not in prev:
        return None
    path, used, cur = [t], [], t
    while prev[cur] is not None:
        p, eid = prev[cur]
        used.append(eid)
        path.append(p)
        cur = p
    return path[::-1], used[::-1]


def hierholzer(n, edges):
    """输入：含欧拉迹的图。返回 (顶点序列, 边下标序列)。"""
    remaining = set(range(len(edges)))
    deg = {v: 0 for v in n}
    for a, b in edges:
        deg[a] += 1
        deg[b] += 1

    odd = [v for v in n if deg[v] % 2 == 1]
    if len(odd) == 2:                                   # 1  if 存在 u,v，d(u)、d(v) 都是奇数
        t_v, t_e = trail_between(n, edges, remaining, odd[0], odd[1])   # 2    T <- G 中任意一条 u-v 迹
    else:                                               # 3  else
        start = next(v for v in n if deg[v] > 0)
        t_v, t_e = closed_trail_from(n, edges, remaining, start)        # 4    T <- G 中任意一条闭迹
    remaining -= set(t_e)                               # 5  G <- G - T 经过的边的集合

    while True:                                         # 6  while 存在 w，非孤立点且 T 经过 w
        w = None
        for v in t_v:
            if any(v in edges[i] for i in remaining):
                w = v
                break
        if w is None:
            break
        tp_v, tp_e = closed_trail_from(n, edges, remaining, w)          # 7    T' <- G 中任意一条 w-w 闭迹
        i = t_v.index(w)                                # 8    T <- T 和 T' 拼接
        t_v = t_v[:i + 1] + tp_v[1:] + t_v[i + 1:]
        t_e = t_e[:i] + tp_e + t_e[i:]
        remaining -= set(tp_e)                          # 9    G <- G - T' 经过的边的集合
    return t_v, t_e                                     # 10 输出 (T)


if __name__ == '__main__':
    # 图 3.8：教材示例，拼接出的欧拉迹 v1,v2,v3,v4,v2,v5,v6,v1,v5
    v38 = ['v1', 'v2', 'v3', 'v4', 'v5', 'v6']
    e38 = [('v2', 'v1'), ('v3', 'v2'), ('v3', 'v4'), ('v2', 'v4'),
           ('v2', 'v5'), ('v5', 'v6'), ('v1', 'v6'), ('v1', 'v5')]
    seq, used = hierholzer(v38, e38)
    print('图 3.8：', seq)
    assert len(used) == 8 and len(set(used)) == 8
    assert {seq[0], seq[-1]} == {'v1', 'v5'}

    # 图 3.9：欧拉回路
    seq, used = hierholzer(v38, e38[:7])
    print('图 3.9：', seq)
    assert len(used) == 7 and len(set(used)) == 7 and seq[0] == seq[-1]

    # 图 3.1(b)：含重边与自环
    v31 = ['v1', 'v2', 'v3', 'v4', 'v5']
    e31 = [('v1', 'v2'), ('v1', 'v2'), ('v1', 'v2'), ('v2', 'v3'), ('v3', 'v3'),
           ('v3', 'v4'), ('v4', 'v5'), ('v5', 'v5'), ('v4', 'v5')]
    seq, used = hierholzer(v31, e31)
    print('图 3.1(b)：', seq)
    assert len(used) == 9 and len(set(used)) == 9
    assert {seq[0], seq[-1]} == {'v1', 'v4'}

    print('样例测试全部通过')`;

const HAM_PYTHON = `# -*- coding: utf-8 -*-
"""3.4 补充算法：回溯 + 记忆化判定哈密尔顿圈（教材 3.4.2 节只说明问题复杂度属于 NPC，
没有给出伪代码，这里给出与站点实验一致的小规模精确算法）。"""


def hamiltonian_cycle(n, edges):
    """返回 (是否存在哈密尔顿圈, 顶点序列, 搜索状态数)。仅适用于 n <= 12 的小图。"""
    adj = {v: [] for v in n}
    for u, v in edges:
        adj[u].append(v)
        adj[v].append(u)
    for v in n:
        adj[v].sort()

    if len(n) == 0:
        return False, [], 0
    if len(n) > 12:
        raise ValueError('规模超过上限 12：哈密尔顿问题是 NP 完全的')

    start = n[0]
    used = {start}
    path = [start]
    failed = set()
    states = [0]
    full = len(n)

    def search(last):
        states[0] += 1
        if len(path) == full:
            return start in adj[last]
        key = (frozenset(used), last)
        if key in failed:
            return False
        for v in adj[last]:
            if v in used:
                continue
            used.add(v)
            path.append(v)
            if search(v):
                return True
            path.pop()
            used.discard(v)
        failed.add(key)
        return False

    ok = search(start)
    return ok, (path[:] if ok else []), states[0]


if __name__ == '__main__':
    # 图 3.12：含哈密尔顿路但不含哈密尔顿圈
    v = ['v1', 'v2', 'v3', 'v4', 'v5']
    e312 = [('v1', 'v2'), ('v2', 'v3'), ('v3', 'v4'), ('v4', 'v5'), ('v3', 'v5'), ('v1', 'v3')]
    ok, seq, states = hamiltonian_cycle(v, e312)
    print('图 3.12：', ok, seq, states)
    assert ok is False

    # 图 3.13：含哈密尔顿圈 v1,v2,v3,v4,v5,v1
    e313 = e312 + [('v1', 'v5')]
    ok, seq, states = hamiltonian_cycle(v, e313)
    print('图 3.13：', ok, seq, states)
    assert ok is True and len(seq) == 5

    # 领结图：欧拉图但不是哈密尔顿图
    ok, seq, states = hamiltonian_cycle(['1', '2', '3', '4', '5'],
                                        [('1', '2'), ('2', '3'), ('3', '1'), ('3', '4'), ('4', '5'), ('5', '3')])
    print('领结图：', ok, seq, states)
    assert ok is False

    # C5：满足哈密尔顿圈但不满足 Dirac / Ore
    ok, seq, states = hamiltonian_cycle(['1', '2', '3', '4', '5'],
                                        [('1', '2'), ('2', '3'), ('3', '4'), ('4', '5'), ('5', '1')])
    print('C5：', ok, seq, states)
    assert ok is True

    print('样例测试全部通过')`;

// ================================================================ 3.1 圈和树

const sec31: Section = {
  id: 'sec-3-1',
  chapter: 3,
  number: '3.1',
  title: '圈和树',
  page: 31,
  blocks: [
    {
      kind: 'callout',
      tone: 'tip',
      title: '考点速览',
      items: [
        '三档路线判据：闭路线（起点 = 终点）→ 闭迹／回路（再加**边不重复**）→ 圈（再加**顶点不重复**，除首尾）；圈 ⊂ 闭迹 ⊂ 闭路线，见 [[def-closed-walk]]。',
        '判割边只看圈：[[thm-3-1|定理 3.1]]——$e$ 是 $G$ 的割边 $\\iff$ $e$ 不在任何圈中（**充要**）；树不含圈，所以树中每条边都是割边。',
        '判树最省事：[[thm-3-2|定理 3.2]] 的 ④——$G$ 连通且 $\\varepsilon(G)=\\nu(G)-1$；教材 3.1.2 节只有这一句，实现就是「一趟 DFS 数连通分支 + 比较边数与顶点数」。',
        '树的六条等价说法可互换：连通且不含圈／任意两点间有且只有一条路／不含圈且 $\\varepsilon(G)=\\nu(G)-1$／连通且 $\\varepsilon(G)=\\nu(G)-1$／极小连通／极大无圈。',
        '围长 = **最短**圈的长度，周长 = **最长**圈的长度（图 3.2(b) 分别是 3 和 8），两个名字别记反。',
        '生成树：连通图的生成子图若是树，就称作该连通图的生成树（图 3.3 是图 2.2 的生成树）。',
        '易错：把「割边 $\\iff$ 不在任何圈中」搬到顶点上就错——领结图的顶点 3 明明在两个圈上，却是割点（思考题 3.4）。',
        '易错：$\\varepsilon(G)=\\nu(G)-1$ 不能单独用来判树——「三角形 + 一个孤立点」满足它却不连通（思考题 3.11），必须再配上「连通」或「不含圈」。',
        '易错：圈一定由两条内部不相交的 $u$-$v$ 路组成，但两条共享内部顶点的 $u$-$v$ 路合并起来不是圈（思考题 3.2）；「存在闭路线」与「存在圈」才是等价的（思考题 3.1）。',
      ],
    },
    {
      kind: 'p',
      text: '**在笔不离纸的前提下，如何不间断、不重复地把下面这张图画出来？** 这是孩子们喜欢玩的一笔画游戏。先自己试一遍：拿一张纸，把下面图里的每条线都描一次，线不能重复，笔不能离开纸。',
      source: { tag: 'textbook', page: 30 },
    },
    {
      kind: 'p',
      text: '把简笔画的线段表示为边、线段的交点表示为顶点，就得到下面这张图。问题变成：**图中是否存在一条路线，经过每条边恰一次？** 对这个例子，通过尝试可以容易地找到一条符合要求的路线：',
      source: { tag: 'textbook', page: 30 },
    },
    {
      kind: 'figure',
      id: 'fig-3-1b',
      caption: '图 3.1(b)　将简笔画的线段及其交点表示为图',
      source: { tag: 'textbook', page: 30 },
      graph: G31B,
      note: '原书图 3.1 含 (a)(b) 两个子图；(a) 是一幅手绘简笔画，具体造型未核实，因此这里只重绘 (b)。本图按 GraphSpec 书写顺序对应原书的 e1…e9，画布未标注边号。画布不会把平行边分开绘制：v1–v2 的 3 条重边（e1、e2、e3）与 v4–v5 的 2 条重边（e7、e9）会重合成一条线；v3、v5 上方的小弧是自环 e5、e8。',
    },
    {
      kind: 'formula',
      tex: 'v_1, e_1, v_2, e_2, v_1, e_3, v_2, e_4, v_3, e_5, v_3, e_6, v_4, e_7, v_5, e_8, v_5, e_9, v_4',
      label: '公式 (3.1)',
      source: { tag: 'textbook', page: 30 },
    },
    {
      kind: 'p',
      text: '这条路线从 $v_1$ 出发、到 $v_4$ 结束，9 条边各走一次。**然而，一般意义上，如何解决这个问题呢？**',
      source: { tag: 'textbook', page: 30 },
    },
    {
      kind: 'p',
      text: '再看第二个问题：下面是一间博物馆的布局。从正门出发，如何不间断、不重复地游览所有展厅，最后回到正门？把展厅表示为顶点、展厅间的门表示为边，得到右侧这张图。问题变成：**图中是否存在一条以顶点 $v_1$（1 号展厅）为起点和终点的路线，经过每个顶点恰一次？** 同样可以试出一条：',
      source: { tag: 'textbook', page: 30 },
    },
    {
      kind: 'figure',
      id: 'fig-3-2b',
      caption: '图 3.2(b)　将展厅和门表示为图；标为「源」的 $v_1$ 是起点和终点',
      source: { tag: 'textbook', page: 31 },
      graph: G32B,
      marks: { vertices: { v1: ['source'] } },
      note: '原书图 3.2 的 (a) 是博物馆平面图（8 个展厅、11 处门，外框左侧有一个黑色箭头表示正门），几何细节未核实，这里只重绘 (b)。本图按 GraphSpec 书写顺序对应原书的 e1…e11，画布未标注边号。',
    },
    {
      kind: 'formula',
      tex: 'v_1, v_2, v_3, v_4, v_5, v_6, v_7, v_8, v_1',
      label: '公式 (3.2)',
      source: { tag: 'textbook', page: 30 },
    },
    {
      kind: 'p',
      text: '上述两个遍历问题不同于第 2 章讨论的遍历问题：第 2 章仅要求**减少**遍历过程中的重复，而上述两个问题**不允许**出现重复。此外，两个问题对「重复」的定义还有区别——一笔画问题要求不重复地遍历所有**边**，博物馆游览问题要求不重复地遍历所有**顶点**。哪个问题更难？如何设计算法解决这些问题？这些问题都和一种称作**圈**的特殊路线有关，这便是本章讨论的主题。',
      source: { tag: 'textbook', page: 31 },
    },
    {
      kind: 'callout',
      tone: 'tip',
      title: '本章结构与全章约定',
      text: '本章共分 4 节：3.1 介绍圈和不含圈的连通图——树；3.2 介绍不含长度为奇数的圈的图——二分图；3.3 介绍含特殊回路的欧拉图；3.4 介绍含特殊的圈的哈密尔顿图。**若无特殊说明，则本章讨论的图都是简单图**（3.3 节另有一句例外说明）。',
    },
    {
      kind: 'p',
      text: '回到本节。圈是一种特殊的路线：从起点出发，经过不重复的顶点和边，最终回到起点。圈是图结构复杂性的主要表现之一，**不含圈的连通图称作树**。由于树结构的简单性，一些图论中的难题在树上较容易解决。',
      source: { tag: 'textbook', page: 31 },
    },
    {
      kind: 'p',
      text: '下面先猜一个与圈直接相关的问题：**在下面这张图里，哪些顶点是割点、哪些边是割边？** 先凭直觉点选，再看答案和「圈」有什么关系。',
      source: { tag: 'supplement' },
    },
    {
      kind: 'lab',
      lab: {
        id: 'lab-3-1-guess',
        kind: 'predict-delete',
        title: '① 先猜：这张图的割点和割边',
        question:
          '先凭直觉在图上点选你认为是割点的顶点（切到「删边实验」选割边），提交。答错不会直接给答案，而是让你逐个删掉顶点/边，看连通分量数是否变多。',
        graph: G_BRIDGE,
        allowed: ALLOWED,
        start: '1',
        params: {
          guided: [
            { kind: 'vertex', key: '3', note: '删掉 3 之后，1、2 与 4、5、6、7 还能连上吗？' },
            { kind: 'vertex', key: '4', note: '删掉 4 之后，3 那一侧和 5、6、7 那一侧还能连上吗？' },
            { kind: 'vertex', key: '6', note: '删掉 6 之后，7 去了哪里？' },
            { kind: 'vertex', key: '1', note: '删掉 1 之后图还连通吗？' },
            { kind: 'edge', key: '3-4', note: '删掉 3–4 之后，左右两个三角形还能连上吗？' },
            { kind: 'edge', key: '6-7', note: '删掉 6–7 之后，7 还连得上吗？' },
            { kind: 'edge', key: '1-2', note: '删掉 1–2 之后，1、2 还能通过 3 连上吗？' },
          ],
        },
        source: { tag: 'original' },
      },
    },
    {
      kind: 'heading',
      level: 3,
      text: '圈、闭迹、闭路线',
      anchor: 'sec-3-1-cycle',
    },
    {
      kind: 'definition',
      id: 'def-closed-walk',
      label: '定义 闭路线 / 闭迹（回路） / 圈',
      text: '2.1.1 节定义了路线、迹、路。在此基础上：起点和终点相同的**非平凡**路线称作**闭路线**（closed walk）；边不重复出现的闭路线称作**闭迹**（closed trail），又称**回路**（circuit、tour）；顶点不重复出现（除起点和终点相同）的闭迹称作**圈**（cycle）。三者是一个逐步收紧的包含关系：圈 ⊂ 闭迹 ⊂ 闭路线。',
      counterexample:
        '在图 3.2(b) 中，序列 $v_5, v_6, v_7, v_8, v_6, v_5$ 是长度为 5 的**闭路线**，但它把边 $\\{v_5, v_6\\}$ 走了两次，所以不是闭迹，更不是圈；序列 $v_1, v_2, v_3, v_6, v_7, v_5, v_6, v_8, v_1$ 是长度为 8 的**闭迹**（8 条边互不相同），但顶点 $v_6$ 出现了两次，所以不是圈；只有 $v_1, v_2, v_3, v_6, v_8, v_1$ 才是长度为 5 的**圈**。',
      source: { tag: 'textbook', page: 31 },
    },
    {
      kind: 'p',
      text: '一句话记住三者的区别：**闭路线**只要求回到起点；**闭迹**再加「边不重复」；**圈**再加「顶点不重复」。所以「圈」同时是最严格的那一档。',
      source: { tag: 'supplement' },
    },
    {
      kind: 'p',
      text: '**思考题 3.1 的答案**：若图中存在闭路线，则一定存在闭迹吗？若图中存在闭迹，则一定存在圈吗？两个答案都是「是」。理由是：一条闭路线如果重复用了某条边，就可以把「第一次进入这条边」和「最后一次离开它」之间的那一段删掉，得到一条更短的闭路线；反复做下去，边不再重复，就得到闭迹。同理，一条闭迹如果重复经过某个顶点 $x$，就可以把它拆成两段闭迹，取较短的一段继续删，最后得到圈。所以「存在闭路线」与「存在圈」其实是同一件事。',
      source: { tag: 'supplement' },
    },
    {
      kind: 'p',
      text: '**思考题 3.2 的答案**：含顶点 $u$ 和 $v$ 的圈一定由两条 $u$-$v$ 路组成——把圈在 $u$、$v$ 两处切开，剩下的正好是两条内部不相交的 $u$-$v$ 路。但反过来不成立：两条 $u$-$v$ 路如果共享内部顶点，合并起来就不是一个圈。例如在下面这张原创图里，$1\\text{–}2\\text{–}3\\text{–}4$ 和 $1\\text{–}3\\text{–}4$ 都是 $1$-$4$ 路，但它们共享顶点 3，合并后的边集是 $\\{1\\text{–}2, 2\\text{–}3, 3\\text{–}4, 1\\text{–}3\\}$，顶点 3 在其中关联 3 条边，构不成一个圈。',
      source: { tag: 'supplement' },
    },
    {
      kind: 'p',
      text: '圈和割边有着紧密联系。下述定理为割边给出了一个充要条件。',
      source: { tag: 'textbook', page: 32 },
    },
    {
      kind: 'theorem',
      id: 'thm-3-1',
      label: '定理 3.1',
      problem: '不看度数、不做 DFS，只问「这条边在不在某个圈里」，能不能判断它是不是割边？',
      statement: '对于图 $G = \\langle V, E \\rangle$ 和边 $e \\in E$，$e$ 是 $G$ 的割边当且仅当 $e$ 不在任何圈中。',
      idea: '割边的两端之间「只有这一条路」；而一条边在圈里，就意味着它的两端之间还有另一条绕过去的路。所以「在圈里」和「是割边」恰好互斥。',
      proof: [
        {
          text: '（⇐）设 $e = \\{u, v\\}$ 不在任何圈中。反设 $e$ 不是割边，则 $G-e$ 的连通分支数不变，$u$ 与 $v$ 在 $G-e$ 中仍然连通。',
          basis: '割边定义',
        },
        { text: '在 $G-e$ 中取一条**最短**的 $u$-$v$ 路 $P$。最短路的顶点互不重复，所以把边 $e$ 接在 $P$ 的两端，就得到一个长度 $|P|+1\\ge 3$ 的圈，而且这个圈经过 $e$——与「$e$ 不在任何圈中」矛盾。故 $e$ 是割边。', basis: '最短路无重复顶点 + 圈的定义' },
        {
          text: '（⇒）设 $e = \\{u, v\\}$ 是割边。反设 $e$ 在某个圈 $C$ 中，则 $C - e$ 是一条不经过 $e$ 的 $u$-$v$ 路。',
          basis: '圈的定义',
        },
        { text: '于是 $G$ 中任意一条经过 $e$ 的路，都可以把中间那一段 $u\\to v$ 换成 $C-e$ 上那一段，得到 $G-e$ 中同样两端点的路。所以 $G$ 中连通的两点在 $G-e$ 中仍然连通，$G-e$ 与 $G$ 的连通分支数相同，$e$ 不是割边，矛盾。故 $e$ 不在任何圈中。', basis: '割边定义 + 绕路替换' },
      ],
      proofSource: { tag: 'supplement' },
      necessity: '「在任何圈中」是**必要**条件也是**充分**条件，缺一不可：把「不在任何圈中」换成「不在某个圈中」，结论就不成立。',
      logicalForm: '充要',
      figure: {
        graph: G_BRIDGE,
        marks: {
          edges: { '1-2': ['highlight'], '2-3': ['highlight'], '3-1': ['highlight'], '3-4': ['bridge'], '6-7': ['bridge'] },
          vertices: { '3': ['cut'], '4': ['cut'], '6': ['cut'] },
        },
        caption: '高亮的三条边 1–2、2–3、3–1 在三角形圈里，所以不是割边；3–4 和 6–7 不在任何圈里，是割边。',
      },
      source: { tag: 'textbook', page: 32, bookRef: '定理 3.1' },
    },
    {
      kind: 'p',
      text: '**思考题 3.4 的答案**：把定理 3.1 里的「边」换成「顶点」——「$v$ 是割点当且仅当 $v$ 不在任何圈中」——**不成立**。反例是下面这张「领结图」：顶点 3 是割点（删掉它后图裂成 $\\{1,2\\}$ 与 $\\{4,5\\}$ 两块），但 3 明明在三角形 1–2–3 和 3–4–5 这两个圈上。原因是割边只有两个端点、绕过去必须重新接上这两个端点；割点却有任意多条关联边，绕过去的路不必回到原顶点。',
      source: { tag: 'supplement' },
    },
    {
      kind: 'figure',
      id: 'fig-3-1-bowtie',
      caption: '思考题 3.4 的反例：顶点 3 是割点（标为「割点」），但它同时在两个圈上',
      source: { tag: 'supplement' },
      graph: G_BOWTIE,
      marks: { vertices: { '3': ['cut'] } },
    },
    {
      kind: 'definition',
      id: 'def-girth',
      label: '定义 围长 / 周长',
      text: '图 $G$ 中**最短**圈的长度称作 $G$ 的**围长**（girth），**最长**圈的长度称作 $G$ 的**周长**（circumference）。',
      counterexample:
        '围长和周长都要求「圈」存在，所以不含圈的图（树、森林）没有围长和周长。另外别把「围长」和「周长」记反：围长是最短的圈（girth 来自「一圈」的最小长度），周长是最长的圈。',
      source: { tag: 'textbook', page: 32 },
    },
    {
      kind: 'p',
      text: '例如，在图 3.2(b) 中，圈 $v_5, v_6, v_7, v_5$ 的长度最小，所以图的**围长为 3**；圈 $v_1, v_2, v_3, v_4, v_5, v_6, v_7, v_8, v_1$ 的长度最大，所以图的**周长为 8**。（这两个数都已在验算脚本里逐一枚举确认：图 3.2(b) 的所有圈长度只有 3、4、5、6、8，其中最小为 3、最大为 8。）',
      source: { tag: 'textbook', page: 32 },
    },
    {
      kind: 'heading',
      level: 3,
      text: '树、森林与生成树',
      anchor: 'sec-3-1-tree',
    },
    {
      kind: 'definition',
      id: 'def-tree',
      label: '定义 树 / 叶 / 森林',
      text: '不含圈的**连通**图称作**树**（tree）。树中度为 1 的顶点称作**叶**（leaf）顶点。更一般地，不含圈的图称作**森林**（forest）。',
      counterexample:
        '「不含圈」不等于「树」：图 3.4 不含任何圈，是森林，但它不连通，所以不是树。反过来，「连通」也不等于「树」：图 3.2(b) 连通，但含三角形圈，所以不是树。',
      source: { tag: 'textbook', page: 32 },
    },
    {
      kind: 'figure',
      id: 'fig-3-3',
      caption: '图 3.3　树（琥珀色标出的 $v_1, v_4, v_5$ 就是叶顶点）',
      source: { tag: 'textbook', page: 32 },
      graph: G33,
      marks: { vertices: { v1: ['highlight'], v4: ['highlight'], v5: ['highlight'] } },
      note: '原书图 3.3 的 4 条边都画成曲线且不带边号；这里按相对布局（$v_5$ 左上、$v_1$ 上方偏右、$v_2$ 中部、$v_3$ 左下、$v_4$ 中部偏右且低于 $v_2$）用直线重绘。',
    },
    {
      kind: 'figure',
      id: 'fig-3-4',
      caption: '图 3.4　森林（两个连通分支）',
      source: { tag: 'textbook', page: 32 },
      graph: G34,
      note: '图 3.4 与图 3.3 只差一条边：图 3.3 里 $v_4$ 接在 $v_3$ 上，图 3.4 里 $v_4$ 改接在 $v_1$ 上。',
    },
    {
      kind: 'p',
      text: '要理解树的内涵，关键在于理清树和圈之间的紧密联系。下述定理为树给出了几种等价定义。',
      source: { tag: 'textbook', page: 32 },
    },
    {
      kind: 'theorem',
      id: 'thm-3-2',
      label: '定理 3.2',
      problem: '「树」有那么多等价的说法，实际做题时该用哪一条？',
      statement:
        '对于图 $G$，以下是树的等价定义：① $G$ 连通且不含圈；② $G$ 中任意两个顶点间有且只有一条路；③ $G$ 不含圈且 $\\varepsilon(G) = \\nu(G) - 1$；④ $G$ 连通且 $\\varepsilon(G) = \\nu(G) - 1$；⑤ $G$ 极小连通，即 $G$ 连通，但删除任意一条边均不连通；⑥ $G$ 极大无圈，即 $G$ 不含圈，但增加任意一条边均形成圈。（$\\nu(G)$ 是顶点数，$\\varepsilon(G)$ 是边数。）',
      idea: '把「不含圈」翻译成「边数刚好够用」：连通图每多一条边就多一个圈，所以「连通且边数最少」和「无圈」是同一件事。',
      proof: [
        { text: '①⇒②：$G$ 连通保证任意两点间至少有一条路。若 $u$、$v$ 之间有两条不同的路 $P_1$、$P_2$，取 $P_1$ 上第一个不在 $P_2$ 上的顶点 $x$，从 $x$ 沿 $P_1$ 走到 $P_2$ 上，再沿 $P_2$ 回到 $P_1$，就得到一个圈，与「不含圈」矛盾。', basis: '树定义（不含圈）' },
        { text: '②⇒①：任意两点间有路说明连通；若含圈，圈上两个顶点之间就有两条路，矛盾。', basis: '圈的定义' },
        { text: '①⇒③：对 $n$ 个顶点的树做归纳。$n=1$ 时边数为 0，成立；$n\\ge 2$ 时树有叶（见思考题 3.10），删去一个叶及其关联边后仍是树，边数减 1、顶点数减 1，所以 $\\varepsilon = \\nu - 1$ 保持成立。', basis: '归纳法 + 叶的存在性' },
        { text: '③⇒①：反设 $G$ 不连通，则每个连通分支都是树，设第 $i$ 个分支有 $n_i$ 个顶点、$n_i-1$ 条边，总边数就是 $\\sum(n_i-1) = \\nu - c < \\nu - 1$（$c\\ge 2$ 是分支数），与 $\\varepsilon = \\nu-1$ 矛盾。', basis: '森林按分支计数' },
        { text: '①⇒④：①⇒③ 加上连通性即得。', basis: '上两步' },
        { text: '④⇒①：反设 $G$ 含圈，删去圈上一条边后图仍连通且边数变为 $\\nu-2$；而连通图的边数至少是 $\\nu-1$（从任一顶点出发每引入一个新顶点至少要一条边），矛盾。', basis: '连通图的边数下界' },
        { text: '①⇔⑤：$G$ 连通且不含圈时，由定理 3.1 每条边都不在任何圈中，所以删掉任意一条边都不再连通（极小连通）；反之，若 $G$ 连通且删掉任意一条边都不连通，则由定理 3.1 每条边都不在圈中，故不含圈。', basis: '定理 3.1' },
        { text: '①⇔⑥：$G$ 不含圈时，任取两个不相邻顶点 $u,v$，它们之间已有唯一一条路，加边 $(u,v)$ 就和这条路构成一个圈；反之，若 $G$ 不含圈但加任意一条边都成圈，则 $G$ 中任意两点必然连通（否则在两个分支各取一点加边不会成圈），故连通。', basis: '定理 3.1 与圈的定义' },
      ],
      proofSource: { tag: 'supplement' },
      necessity: '③④ 里的等号 $\\varepsilon(G)=\\nu(G)-1$ 不能单独使用：思考题 3.11 的反例（三角形加一个孤立点）满足 $\\varepsilon = \\nu-1$ 却不是树，所以必须配上「连通」或「不含圈」之一。',
      logicalForm: '充要',
      source: { tag: 'textbook', page: 33, bookRef: '定理 3.2' },
    },
    {
      kind: 'p',
      text: '若连通图 $G$ 的生成子图 $H$ 是树，则 $H$ 称作 $G$ 的**生成树**（spanning tree）。例如，图 3.3 所示的树是图 2.2 所示的连通图的生成树。',
      source: { tag: 'textbook', page: 33 },
    },
    {
      kind: 'p',
      text: '**思考题 3.10 的答案**：对于阶为 $n\\ge 3$ 的非平凡树，叶顶点数量 $k$ 满足 $2 \\le k \\le n-1$。下界：树至少有两个叶（否则取一条最长路，它的两个端点必然是叶）。上界：$k=n-1$ 时就是星图（一个中心顶点接 $n-1$ 个叶），此时中心度为 $n-1$，仍是树；不可能 $k=n$，因为 $n$ 个顶点全为叶意味着每个顶点度为 1，总度数 $n$ 必须是偶数且图会断成若干条互不相连的边。',
      source: { tag: 'supplement' },
    },
    {
      kind: 'p',
      text: '**思考题 3.11 的答案**：若 $\\varepsilon(G) = \\nu(G) - 1$，$G$ 不一定是树。最小反例是「三角形 + 一个孤立点」：$n=4$、$m=3=n-1$，但图不连通，所以不是树（它也不含圈，所以是森林）。这正是定理 3.2 的 ③ 和 ④ 必须分别配上「不含圈」和「连通」的原因。',
      source: { tag: 'supplement' },
    },
    {
      kind: 'p',
      text: '**思考题 3.12 的答案**：若图 $G$ 和它的补图 $\\overline{G}$ 都是树，则 $G$ 有 4 个顶点（且此时 $G$ 是一条长为 3 的路 $P_4$，其补图也是 $P_4$）。理由：$G$ 是树时 $m=n-1$；$\\overline{G}$ 是树时 $\\overline{m}=n-1$，而 $m+\\overline{m}=\\binom{n}{2}$，所以 $2(n-1)=n(n-1)/2$，即 $n=4$。',
      source: { tag: 'supplement' },
    },
    {
      kind: 'heading',
      level: 3,
      text: '算法：判定一个图是否为树',
      anchor: 'sec-3-1-algo',
    },
    {
      kind: 'p',
      text: '如何判定一个图是否为树？根据定理 3.2，只需判定该图是否连通，并比较图的阶和边数。**原书 3.1.2 节只给出这一句说明，没有带编号的伪代码**，把实现作为练习 3.8 留给读者。下面按这句话给出一个参考实现，标注为补充内容。',
      source: { tag: 'supplement', page: 33 },
    },
    {
      kind: 'algorithm',
      id: 'algo-3-1-tree',
      label: '补充算法 判树（对应 3.1.2 节说明）',
      input: '无向图 $G=\\langle V,E\\rangle$，$n=|V|$，$m=|E|$',
      output: '「是树」或「不是树」（并给出不连通时的连通分支数）',
      preconditions: [
        '无向图，允许不连通（不连通正是要判出来的情形之一）',
        '空图（$n=0$）按教材约定不算树：教材的树是「不含圈的连通图」，而空图不含圈但也没有顶点，所以单独判为「不是树」',
      ],
      invariant: '统计连通分支数的那一趟 DFS 中，$visited$ 始终等于「已经从某个分支的起点出发走到的全部顶点」；全部跑完后 $c$ 就是连通分支数。',
      pseudocode: TREE_PSEUDOCODE,
      correctness: '定理 3.2 的 ④ 说「连通且 $\\varepsilon(G)=\\nu(G)-1$」等价于树。算法第 1 行求出的 $c$ 就是连通性（第 3 行把 $c>1$ 判为不是树），第 4 行比较 $m$ 与 $n-1$，两者合起来恰好是 ④ 的条件，所以判定结果正确。',
      complexity: '第 1 行的 DFS 是 $O(n+m)$，其余各行是 $O(1)$，所以总时间复杂度为 $O(n+m)$。',
      storage: '邻接表；额外只需一个 visited 集合和一个分支计数器，不需要度数表或 $low$/$d$ 数组。',
      python: TREE_PYTHON,
      lab: 'lab-3-1-tree',
      source: { tag: 'supplement' },
    },
    {
      kind: 'lab',
      lab: {
        id: 'lab-3-1-tree',
        kind: 'algo-player',
        title: '② 换图再判：哪几张是树',
        question: '切换四张图，分别跑一遍「判树」算法，对照定理 3.2 的 ④：只有「连通且边数 = 顶点数 − 1」时才判为树。特别注意第三张图：它满足 m = n − 1，算法却判它不是树。',
        graph: G33,
        allowed: ALLOWED_DISCONNECTED,
        params: {
          algorithm: 'tree-check',
          variants: [
            { label: '图 3.3（树）', graph: G33 },
            { label: '图 3.4（森林）', graph: G34 },
            { label: '三角形 + 孤立点', graph: G_TRI_ISO },
            { label: '图 3.2(b)', graph: G32B },
          ],
        },
        source: { tag: 'original' },
      },
    },
    {
      kind: 'example',
      id: 'ex-3-1-main',
      label: '例 用定理 3.1 读出全部割边',
      text: '回到本节开头那张原创图。图里有 8 条边、7 个顶点。用定理 3.1 逐条判断：**在圈里的边不是割边，不在任何圈里的边才是割边。** 三角形 1–2–3 的三条边都在圈 1–2–3–1 里，三角形 4–5–6 的三条边都在圈 4–5–6–4 里，所以这 6 条边都不是割边。剩下的 3–4 和 6–7 不在任何圈里（3–4 是连接两个三角形的唯一通道，6–7 是通向叶子 7 的唯一通道），所以**割边恰为 3–4 和 6–7**。相应的割点是 3、4、6：删掉 3 会让左三角形与右边断开，删掉 4 会让 3 那一侧与 5、6、7 断开，删掉 6 会让 7 变成孤立点。',
      source: { tag: 'original' },
      graph: G_BRIDGE,
      marks: {
        edges: {
          '1-2': ['highlight'],
          '2-3': ['highlight'],
          '3-1': ['highlight'],
          '4-5': ['highlight'],
          '5-6': ['highlight'],
          '6-4': ['highlight'],
          '3-4': ['bridge'],
          '6-7': ['bridge'],
        },
        vertices: { '3': ['cut'], '4': ['cut'], '6': ['cut'] },
      },
    },
    {
      kind: 'heading',
      level: 3,
      text: '本节自测',
      anchor: 'sec-3-1-ex',
    },
    {
      kind: 'exercise',
      exercise: {
        id: 'ex-3-1-a',
        kind: 'understand',
        level: 1,
        multi: true,
        prompt: '关于闭路线、闭迹、圈和树，下列说法哪些正确？（多选）',
        options: [
          {
            text: '闭路线一定是闭迹',
            correct: false,
            explain:
              '不正确。图 3.2(b) 的 $v_5, v_6, v_7, v_8, v_6, v_5$ 是闭路线，但边 $\\{v_5, v_6\\}$ 被走了两次，不是闭迹。',
          },
          {
            text: '闭迹一定是圈',
            correct: false,
            explain:
              '不正确。图 3.2(b) 的 $v_1, v_2, v_3, v_6, v_7, v_5, v_6, v_8, v_1$ 是长度为 8 的闭迹，但顶点 $v_6$ 出现了两次，不是圈。',
          },
          {
            text: '树中每条边都是割边',
            correct: true,
            explain: '正确。树不含圈，由定理 3.1，每条边都不在任何圈中，所以都是割边。',
          },
          {
            text: '连通且 m = n − 1 的图一定是树',
            correct: true,
            explain: '正确。这是定理 3.2 的第 ④ 条。',
          },
        ],
        hints: ['先回忆三者的包含关系：圈 ⊂ 闭迹 ⊂ 闭路线。', '再想定理 3.1 和定理 3.2 的 ④。'],
        solution:
          '正确的是后两条。前两条都不成立：闭路线可能重复用边，闭迹可能重复经过顶点。树不含圈，所以由定理 3.1 每条边都是割边；定理 3.2 的 ④ 直接给出「连通且 m = n − 1 ⇒ 是树」。',
        source: { tag: 'original' },
      },
    },
    {
      kind: 'exercise',
      exercise: {
        id: 'ex-3-1-b',
        kind: 'derive',
        level: 2,
        prompt: '在本节主图（8 条边、7 个顶点）上，同时删去顶点 3 和顶点 6，剩下几个连通分支？请输入一个整数。',
        graph: G_BRIDGE,
        validator: 'components-after-delete',
        validatorParams: { delete: ['3', '6'] },
        hints: ['删掉 3 和 6 之后，哪些边还留下？', '剩下的顶点是 1、2、4、5、7；留下的边只有 1–2 和 4–5。'],
        solution: '剩下顶点 1、2、4、5、7，留下的边只有 1–2 和 4–5（3–4、5–6、6–4、6–7 随顶点一起消失，2–3、3–1 也一样）。所以是 3 个连通分支：{1,2}、{4,5}、{7}。',
        source: { tag: 'original' },
      },
    },
    {
      kind: 'exercise',
      exercise: {
        id: 'ex-3-1-c',
        kind: 'transfer',
        level: 2,
        prompt:
          '对下图（一个五边形上挂了两个叶子），利用定理 3.1 写出所有**不在任何圈中**的边，用「顶点-顶点」的形式输入，例如 1-2 2-3。',
        graph: G_CYCLE_LEAVES,
        validator: 'bridges',
        hints: ['定理 3.1 说「不在任何圈中」等价于「是割边」。', '五边形上的 5 条边都在同一个圈里；挂在 2 上的 2–6 和挂在 4 上的 4–7 呢？'],
        solution:
          '不在任何圈中的边恰好是 2–6 和 4–7：它们各自通向一个度为 1 的叶子，删掉后叶子就孤立了。五边形 1–2–3–4–5–1 的 5 条边都在这个圈里，由定理 3.1 都不是割边。',
        source: { tag: 'original' },
      },
    },
    {
      kind: 'heading',
      level: 3,
      text: '复习卡',
      anchor: 'sec-3-1-cards',
    },
    {
      kind: 'cards',
      cards: [
        {
          id: 'card-3-1-1',
          front: '闭路线、闭迹（回路）、圈三者的区别是什么？',
          back: '闭路线：起点和终点相同的非平凡路线。闭迹（回路）：边不重复的闭路线。圈：顶点不重复（除首尾）的闭迹。',
          oneLine: '每加一条限制就收紧一档：闭路线 → 边不重复得闭迹 → 顶点不重复得圈。',
          tags: ['圈', '闭迹', '闭路线'],
        },
        {
          id: 'card-3-1-2',
          front: '定理 3.1 怎么用一句话说完？',
          back: '对于图 $G$ 和边 $e\\in E$，$e$ 是割边当且仅当 $e$ 不在任何圈中。',
          oneLine: '在圈里就有绕路，不是割边；不在圈里就是唯一通道，是割边。',
          tags: ['割边', '圈'],
        },
        {
          id: 'card-3-1-3',
          front: '判定一个图是否为树，最省事的判据是什么？',
          back: '定理 3.2 的 ④：$G$ 连通且 $\\varepsilon(G)=\\nu(G)-1$。实现上就是「跑一趟 DFS 数连通分支」加「比较边数和顶点数」。',
          oneLine: '连通 + 边数 = 顶点数 − 1，就是树。',
          tags: ['树', '定理 3.2', '算法'],
        },
      ],
    },
  ],
  labs: ['lab-3-1-guess', 'lab-3-1-tree'],
  exercises: ['ex-3-1-a', 'ex-3-1-b', 'ex-3-1-c'],
  cards: ['card-3-1-1', 'card-3-1-2', 'card-3-1-3'],
  requires: ['sec-2-1', 'sec-2-2', 'sec-1-1'],
  usedBy: ['sec-3-2', 'sec-3-3', 'sec-3-4'],
  terms: [
    { zh: '闭路线', en: 'closed walk' },
    { zh: '闭迹', en: 'closed trail', aliases: ['回路', 'circuit', 'tour'] },
    { zh: '圈', en: 'cycle' },
    { zh: '围长', en: 'girth' },
    { zh: '周长', en: 'circumference' },
    { zh: '树', en: 'tree' },
    { zh: '叶', en: 'leaf', aliases: ['叶顶点'] },
    { zh: '森林', en: 'forest' },
    { zh: '生成树', en: 'spanning tree' },
    { zh: '极小连通', en: 'minimally connected' },
    { zh: '极大无圈', en: 'maximally acyclic' },
  ],
};

// ================================================================ 3.2 二分图

const sec32: Section = {
  id: 'sec-3-2',
  chapter: 3,
  number: '3.2',
  title: '二分图',
  page: 34,
  blocks: [
    {
      kind: 'callout',
      tone: 'tip',
      title: '考点速览',
      items: [
        '奇圈／偶圈看的是圈的**长度**（边数）奇偶，与顶点的度、与染色都无关。',
        '判二分图只看有没有奇圈：[[thm-3-3|定理 3.3]]——非平凡图 $G$ 是二分图 $\\iff$ $G$ 不含奇圈（**充要**）。',
        '「划分」的四个条件缺一不可：$X \\neq \\emptyset$、$Y \\neq \\emptyset$、$X \\cup Y = V$、$X \\cap Y = \\emptyset$，见 [[def-bipartite]]。',
        '完全二分图 $K_{|X|,|Y|}$ 的边数是 $|X|\\cdot|Y|$：图 3.6 是 $K_{3,2}$（6 条边），图 3.5 只有 3 条边，是二分图但不是完全二分图。',
        '判定用 [[algo-3-1-dfsbpt|算法 3.1 DFSBpt]]：树边负责染色（$v.samePart \\leftarrow \\neg u.samePart$），后向边负责检验（$u.samePart = v.samePart$ 即判非二分图）；时间 $O(n+m)$，正确性见 [[thm-3-4|定理 3.4]]。',
        '树是二分图，森林按连通分支分别染色也是二分图（思考题 3.24）：不含圈自然不含奇圈。',
        '易错：[[thm-3-3|定理 3.3]] 的「**非平凡**」三个字不能删——平凡图不含奇圈，但给不出两侧都非空的划分，所以不是二分图（思考题 3.18）。',
        '易错：DFSBpt 的输入是**非平凡连通图**；图不连通时必须对每个未访问顶点各调用一次，否则只判了出发点所在的那个分支。',
        '易错：只要撞到**任意一条**奇圈就足以判「非二分图」，所以 DFSBpt 与 BFS 染色找到的奇圈可以不同（教材图 3.7 是 $v_2$–$v_3$–$v_4$–$v_2$），别要求两者找到同一个圈。',
      ],
    },
    {
      kind: 'p',
      text: '**下面四张图里，哪几张能把顶点分成两堆、使每条边都横跨两堆？** 先凭直觉猜，再切换下面的实验逐张验证。',
      source: { tag: 'supplement' },
    },
    {
      kind: 'p',
      text: '圈的存在增加了图结构的复杂性，不同长度的圈对图结构复杂性的提升程度是不同的。长度为奇数的圈称作奇圈，不含奇圈的图称作二分图。相对于含奇圈的图，二分图的结构较简单，一些图论中的难题在二分图上较容易解决。',
      source: { tag: 'textbook', page: 34 },
    },
    {
      kind: 'lab',
      lab: {
        id: 'lab-3-2-bpt',
        kind: 'algo-player',
        title: '① 逐张验证：哪些图是二分图',
        question:
          '切换四张预设图，运行「二分图判定」。观察它怎样给顶点染两种颜色，以及在哪条边上撞到「同色」冲突。注意第四张图（图 2.2）会被判为非二分图。',
        graph: G35,
        allowed: ALLOWED_DISCONNECTED,
        params: {
          algorithm: 'bipartite',
          variants: [
            { label: '图 3.5', graph: G35 },
            { label: '图 3.6（K3,2）', graph: G36 },
            { label: '图 3.4（森林）', graph: G34 },
            { label: '图 2.2', graph: G22_FIG },
          ],
        },
        source: { tag: 'original' },
      },
    },
    {
      kind: 'heading',
      level: 3,
      text: '奇圈、偶圈与二分图',
      anchor: 'sec-3-2-def',
    },
    {
      kind: 'definition',
      id: 'def-odd-cycle',
      label: '定义 奇圈 / 偶圈',
      text: '长度为**奇数**的圈称作**奇圈**（odd cycle），长度为**偶数**的圈称作**偶圈**（even cycle）。',
      counterexample:
        '「奇圈 / 偶圈」说的是圈的**长度**（边数），不是圈上顶点的度数，也不看圈里有几个顶点被染成什么颜色。图 3.2(b) 里 $v_5, v_6, v_7, v_5$ 是奇圈（长 3），$v_3, v_4, v_5, v_6, v_3$ 是偶圈（长 4）。',
      requires: ['sec-3-1#def-closed-walk'],
      source: { tag: 'textbook', page: 34 },
    },
    {
      kind: 'definition',
      id: 'def-bipartite',
      label: '定义 二分图 / 完全二分图',
      text: '对于图 $G = \\langle V, E \\rangle$，若顶点集 $V$ 可划分为两个子集 $X$ 和 $Y$，使每条边 $e \\in E$ 的两个端点分属于 $X$ 和 $Y$，则 $G$ 称作**二分图**（bipartite graph），记作 $G = \\langle X \\cup Y, E \\rangle$。「划分」的含义是：$X \\neq \\emptyset$、$Y \\neq \\emptyset$、$X \\cup Y = V$、$X \\cap Y = \\emptyset$。对于二分图 $G = \\langle X \\cup Y, E \\rangle$，若顶点子集 $X$ 中每个顶点和顶点子集 $Y$ 中每个顶点都相邻，则 $G$ 称作**完全二分图**（complete bipartite graph），记作 $K_{|X|,|Y|}$。',
      counterexample:
        '注意「划分」的四条里 $X \\neq \\emptyset$ 和 $Y \\neq \\emptyset$ 不能省：只有一个顶点的平凡图不含奇圈，但按教材的定义它没有非空的两侧，所以**不是**二分图（思考题 3.18）。另外，图 3.5 是二分图却不是完全二分图——$X=\\{v_1,v_2,v_3\\}$、$Y=\\{v_4,v_5\\}$ 之间缺了 $\\{v_1,v_5\\}$、$\\{v_2,v_5\\}$、$\\{v_3,v_4\\}$ 三条边。',
      requires: ['sec-3-1#def-closed-walk'],
      source: { tag: 'textbook', page: 35 },
    },
    {
      kind: 'figure',
      id: 'fig-3-5',
      caption: '图 3.5　二分图（$X=\\{v_1,v_2,v_3\\}$，$Y=\\{v_4,v_5\\}$，不是完全二分图）',
      source: { tag: 'textbook', page: 35 },
      graph: G35,
    },
    {
      kind: 'figure',
      id: 'fig-3-6',
      caption: '图 3.6　完全二分图 $K_{3,2}$（6 条边）',
      source: { tag: 'textbook', page: 35 },
      graph: G36,
    },
    {
      kind: 'p',
      text: '二分图和奇圈有着紧密联系。定理 3.3 为二分图给出了一个充要条件。',
      source: { tag: 'textbook', page: 35 },
    },
    {
      kind: 'theorem',
      id: 'thm-3-3',
      label: '定理 3.3',
      problem: '要判断一张图能不能二分，是只能老老实实去试，还是有本质的结构特征？',
      statement: '非平凡图 $G$ 是二分图当且仅当 $G$ 不含奇圈。',
      idea: '二分图里沿着边走，颜色一换一换，走偶数步回到原地颜色才不变；奇圈正好要求「走奇数步回到原地」，所以奇圈是二分图唯一的障碍。',
      proof: [
        { text: '（⇒）设 $G = \\langle X \\cup Y, E \\rangle$ 是二分图，$C$ 是 $G$ 中任意一个圈。从 $C$ 上任一顶点出发沿 $C$ 走，每走一条边就从一个部分换到另一个部分，走偶数步才能回到起点，所以 $C$ 的长度是偶数。故 $G$ 不含奇圈。', basis: '二分图定义' },
        { text: '（⇐）设 $G$ 非平凡且不含奇圈。对每个连通分支任取一个顶点 $s$，令 $X$ 收集所有「到 $s$ 的距离为偶数」的顶点，$Y$ 收集所有「到 $s$ 的距离为奇数」的顶点。', basis: 'BFS 分层' },
        { text: '任取一条边 $(u,v)$。若 $u,v$ 同在 $X$（或同在 $Y$），设 $P_u$、$P_v$ 是最短 $s$-$u$ 路、$s$-$v$ 路，则 $P_u$ 与 $P_v$ 长度同奇偶；沿 $P_u$ 走到 $u$、过边 $(u,v)$、再沿 $P_v$ 逆向回到 $s$，得到一条长度为奇数的闭路线，从中可删出一个奇圈，与假设矛盾。所以每条边都横跨 $X$ 与 $Y$。', basis: '思考题 3.1 + 最短路性质' },
        { text: '因为 $G$ 非平凡，某个分支至少有 2 个顶点，于是该分支的 $X$ 与 $Y$ 都非空；其余分支若只有孤立点，把它并入 $X$（孤立点不关联任何边，不会破坏二分性）。这样就得到一个满足四条「划分」条件的二分划分。', basis: '划分四条件' },
      ],
      proofSource: { tag: 'supplement' },
      necessity: '定理里「**非平凡**」三个字不能删：单顶点图不含奇圈，但按教材定义二分图要求 $X\\neq\\emptyset$ 且 $Y\\neq\\emptyset$，单顶点图给不出这样的划分。',
      logicalForm: '充要',
      figure: {
        graph: G35,
        marks: { vertices: { v1: ['even'], v2: ['even'], v3: ['even'], v4: ['odd'], v5: ['odd'] } },
        caption: '把 $X=\\{v_1,v_2,v_3\\}$ 标成「偶」、$Y=\\{v_4,v_5\\}$ 标成「奇」，每条边都横跨两侧；图 3.5 因此是二分图。',
      },
      source: { tag: 'textbook', page: 35, bookRef: '定理 3.3' },
    },
    {
      kind: 'p',
      text: '原书在「定理 3.3」右上角印有一个参考文献上标 [4]。**该上标对应的脚注/文献条目未核实**（不在本次可核对的页码范围内），因此这里只转写定理本身的陈述，不引用其出处。',
      source: { tag: 'textbook', page: 35, verified: false },
    },
    {
      kind: 'p',
      text: '**思考题 3.24 的答案**：树是二分图，森林也是二分图。树不含任何圈，自然不含奇圈；森林按连通分支分别染色即可（定理 3.3 的证明对每个分支分别做）。唯一要留意的是「平凡」的例外：只含一个孤立点的森林不含奇圈，但按教材的二分图定义它不是二分图。',
      source: { tag: 'supplement' },
    },
    {
      kind: 'heading',
      level: 3,
      text: '算法 3.1：DFSBpt',
      anchor: 'sec-3-2-algo',
    },
    {
      kind: 'p',
      text: '如何判定一个图是否为二分图？这个问题可以通过扩展 2.1.2 节介绍的 DFS 算法解决，扩展之后的伪代码如算法 3.1 所示，记作 DFSBpt。该算法从非平凡连通图中任意一个指定顶点出发，按 DFS 的方式有序地遍历所有顶点并尝试将其划分为两个子集 $X$ 和 $Y$，根据每条边的两个端点是否分属于 $X$ 和 $Y$，判定该图是否为二分图。',
      source: { tag: 'textbook', page: 36 },
    },
    {
      kind: 'algorithm',
      id: 'algo-3-1-dfsbpt',
      label: '算法 3.1 DFSBpt',
      input: '非平凡连通图 $G=\\langle V,E\\rangle$，顶点 $u$（出发点）。初值：$V$ 中所有顶点的 visited 为 false，出发点的 samePart 为 true，其他顶点的 samePart 未定义。',
      output: '判定「$G$ 是二分图」或「$G$ 非二分图」（并可读出已赋值的 samePart）',
      preconditions: [
        '输入是非平凡**连通**图；扩展到非连通图只需对每个未访问顶点各调用一次（练习 3.14）',
        'samePart 只在顶点被访问时才被赋值，未访问的顶点其 samePart 无意义',
      ],
      invariant: '在任意时刻，已被访问的顶点构成一棵以出发点为根的 DFS 树；沿树边从根到顶点 $x$ 的树路长度为偶数当且仅当 $x.samePart = true$。也就是说 samePart 记录的是「$x$ 与出发点是否同属 $X$」。',
      pseudocode: DFSBPT_PSEUDOCODE,
      correctness:
        '树边（第 3–5 行）负责「染色」：$v$ 未被访问时把它放到 $u$ 的另一侧（第 4 行取逻辑非），并递归下去，所以树路长度决定 samePart。后向边（第 6–7 行）负责「检验」：若 $u$、$v$ 同侧，说明从 $v$ 沿树路回到 $u$ 的树路长度是偶数，再加这条边就得到一个奇圈；反之若图含奇圈，DFS 一定会在奇圈上某条非树边处撞到同侧。算法从不出错地宣布「是二分图」，也从不漏报奇圈，所以判定结果正确（定理 3.4）。',
      complexity: '对于阶为 $n$、边数为 $m$ 的图，DFSBpt 算法的时间复杂度为 $O(n+m)$，和 DFS 算法相同。',
      storage: '邻接表；每个顶点只需两个属性：visited（布尔）和 samePart（布尔，可空）。',
      python: DFSBPT_PYTHON,
      lab: 'lab-3-2-bpt',
      source: { tag: 'textbook', page: 36, bookRef: '算法 3.1' },
    },
    {
      kind: 'p',
      text: '相比于算法 2.1 所示的 DFS 算法，DFSBpt 算法的扩展是记录每个顶点属于顶点子集 $X$ 还是 $Y$；不失一般性，假设出发点属于 $X$。对于顶点 $u$ 的每个邻点 $v$（第 2 行），若 $v$ 未被访问过（第 3 行），则在递归调用算法访问 $v$ 之前（第 5 行），将 $u$ 的 samePart 属性值的非作为 $v$ 的 samePart 属性值（第 4 行），这是由于 $u$ 和 $v$ 不能同属于 $X$ 或 $Y$。若 $v$ 已被访问过，则比较 $u$ 和 $v$ 的 samePart 属性值，若两者相等（第 6 行），则判定 $G$ 非二分图（第 7 行）。算法运行结束时，若从未判定 $G$ 为非二分图，则判定 $G$ 为二分图。',
      source: { tag: 'textbook', page: 36 },
    },
    {
      kind: 'example',
      id: 'ex-3-2-main',
      label: '例 DFSBpt 在图 2.2 上的运行过程（图 3.7）',
      text: '以图 2.2（就是图 3.7 的底图，5 个顶点、6 条边）为输入，从 $v_1$ 出发。第 1 步访问 $v_1$，$v_1.samePart \\leftarrow true$；第 2 步从 $v_1$ 递归访问 $v_2$，$v_2.samePart \\leftarrow false$；第 3 步从 $v_2$ 递归访问 $v_3$，$v_3.samePart \\leftarrow true$；第 4 步从 $v_3$ 递归访问 $v_4$，$v_4.samePart \\leftarrow false$；第 5 步在 $v_4$ 上回看邻点 $v_2$——它已被访问过，而且 $v_4.samePart = v_2.samePart = false$，于是**判定该图非二分图**。注意此时 $v_5$ 从未被访问过：算法在发现冲突后就不再往下走了。',
      source: { tag: 'textbook', page: 36, bookRef: '例（图 3.7）' },
      graph: G22_FIG,
      marks: {
        vertices: { v5: ['missing'] },
        edges: { 'v1-v2': ['tree'], 'v2-v3': ['tree'], 'v3-v4': ['tree'], 'v2-v4': ['conflict'] },
      },
    },
    {
      kind: 'p',
      text: '上面的图对应原书图 3.7 的子图 (e)：三条「树边」$e_1, e_2, e_5$ 是 DFSBpt 的递归调用路径，红色「冲突」边 $e_4$（$v_2$–$v_4$）就是判定非二分图的那条边，而标为「未覆盖」的 $v_5$ 是 DFSBpt 从未访问到的顶点。四个被访问顶点的 samePart 依次是 true、false、true、false。',
      source: { tag: 'textbook', page: 37 },
    },
    {
      kind: 'theorem',
      id: 'thm-3-4',
      label: '定理 3.4',
      problem: 'DFSBpt 会不会「冤枉」一张二分图，或者「放过」一张含奇圈的图？',
      statement: 'DFSBpt 算法的判定结果正确。',
      idea: '把 samePart 读成「树路长度的奇偶性」，再把「撞到同侧」读成「存在奇圈」，两边就完全对上了。',
      proof: [
        { text: '先证「判定为非二分图 ⇒ 真的含奇圈」。设算法在顶点 $u$、邻点 $v$ 处满足 $u.samePart = v.samePart$，且边 $(u,v)$ 不是树边。', basis: '算法第 6–7 行' },
        { text: 'samePart 相同的两个顶点，在 DFS 树中到根的树路长度同奇偶；$u$、$v$ 之间在树上的那段路长度是偶数。加上边 $(u,v)$ 就得到一个长度为奇数的圈。', basis: '不变式 + 树的唯一路' },
        { text: '再证「含奇圈 ⇒ 一定会判定非二分图」。反设算法全程没有触发第 7 行，却判定为二分图。此时每个被访问顶点的 samePart 都与它沿树路到根的奇偶性一致，每条被检查的边两端都异侧。', basis: '反证法' },
        { text: '设 $C$ 是图中的一个奇圈，从 DFS 树根所在位置沿树边与圈交替走到 $C$ 上第一个被访问的顶点 $x$，则 $C$ 上从 $x$ 出发的两条路在 $C$ 上总有一条长度与另一条奇偶不同；沿 $C$ 走一圈回到 $x$ 共走奇数步，但按 samePart 的奇偶性应当走偶数步才回到同侧，矛盾。所以算法必然在 $C$ 的某条边上触发第 7 行。', basis: '奇圈长度奇偶性' },
      ],
      proofSource: { tag: 'supplement' },
      logicalForm: '充要',
      source: { tag: 'textbook', page: 36, bookRef: '定理 3.4' },
    },
    {
      kind: 'p',
      text: '对于阶为 $n$、边数为 $m$ 的图，DFSBpt 算法的时间复杂度为 $O(n + m)$，和 DFS 算法相同。判定一个图是否为二分图，也可通过扩展 BFS 算法解决，作为练习留给读者自己编程实现。',
      source: { tag: 'textbook', page: 37 },
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: '本站实验与教材例题的一点差别',
      text: '教材算法 3.1 用的是 **DFS**（DFSBpt），所以图 3.7 找到的冲突边是 $e_4$（$v_2$–$v_4$），对应的奇圈是 $v_2$–$v_3$–$v_4$–$v_2$。本站「二分图判定」实验用的是 **BFS 染色**，同一张图 2.2 上它找到的奇圈是 $v_2$–$v_1$–$v_4$–$v_2$。**两者都是这张图里的奇圈，结论完全一致**，只是找到的奇圈不保证是同一个。定理 3.3 保证「含奇圈」与「非二分图」等价，所以任何一条奇圈都足以定案。',
    },
    {
      kind: 'lab',
      lab: {
        id: 'lab-3-2-side',
        kind: 'select-set',
        title: '② 动手划分：K3,2 的两侧',
        question:
          '在完全二分图 $K_{3,2}$ 上，点选顶点组成二分划分的一侧（例如「与 $v_1$ 同侧的全部顶点」），提交看判定。注意：判定器只核对「所选顶点之间没有边」，所以选出真子集也会被判为合法——请自己确认是否恰好是完整的一侧。',
        graph: G36,
        allowed: ALLOWED,
        params: {
          property: 'bipartite-side',
          goal: 'any',
        },
        source: { tag: 'original' },
      },
    },
    {
      kind: 'heading',
      level: 3,
      text: '本节自测',
      anchor: 'sec-3-2-ex',
    },
    {
      kind: 'exercise',
      exercise: {
        id: 'ex-3-2-a',
        kind: 'understand',
        level: 1,
        multi: true,
        prompt: '关于二分图，下列说法哪些正确？（多选）',
        options: [
          {
            text: '二分图一定不含奇圈',
            correct: true,
            explain: '正确。这是定理 3.3 的必要性方向：二分图里的每个圈长度都是偶数。',
          },
          {
            text: '不含奇圈的图一定是二分图',
            correct: false,
            explain:
              '不正确。定理 3.3 的前提是「非平凡图」。单顶点图不含奇圈，但教材的「划分」要求 $X\\neq\\emptyset$ 且 $Y\\neq\\emptyset$，单顶点图给不出这样的划分，所以不是二分图。',
          },
          {
            text: '图 3.5 是完全二分图',
            correct: false,
            explain:
              '不正确。图 3.5 只有 3 条边，而 $X=\\{v_1,v_2,v_3\\}$、$Y=\\{v_4,v_5\\}$ 的完全二分图应有 $3\\times 2=6$ 条边，缺了 $\\{v_1,v_5\\}$、$\\{v_2,v_5\\}$、$\\{v_3,v_4\\}$。',
          },
          {
            text: '完全二分图 $K_{|X|,|Y|}$ 的边数是 $|X|\\cdot|Y|$',
            correct: true,
            explain: '正确。完全二分图要求 $X$ 的每个顶点与 $Y$ 的每个顶点都相邻，共 $|X|\\cdot|Y|$ 条边。',
          },
        ],
        hints: ['注意定理 3.3 的前提里有没有「非平凡」三个字。', '数一数图 3.5 有几条边，$K_{3,2}$ 应该有几条边。'],
        solution:
          '正确的是第 1 条和第 4 条。第 2 条错在漏了「非平凡」这个前提；第 3 条错在把图 3.5（3 条边）当成了 $K_{3,2}$（6 条边）。',
        source: { tag: 'original' },
      },
    },
    {
      kind: 'exercise',
      exercise: {
        id: 'ex-3-2-b',
        kind: 'derive',
        level: 2,
        prompt: '写出图 3.5 的一个二分划分中**与 $v_1$ 同侧的全部顶点**，用空格分隔。',
        graph: G35,
        validator: 'bipartite-side',
        hints: ['$v_1$ 与 $v_4$ 相邻，所以 $v_4$ 必须在另一侧。', '$v_2$ 也与 $v_4$ 相邻，$v_3$ 与 $v_5$ 相邻。'],
        solution:
          '与 $v_1$ 同侧的是 $\\{v_1, v_2, v_3\\}$，另一侧是 $\\{v_4, v_5\\}$。验证：三条边 $\\{v_1,v_4\\}$、$\\{v_2,v_4\\}$、$\\{v_3,v_5\\}$ 的两个端点都分属两侧。',
        source: { tag: 'original' },
      },
    },
    {
      kind: 'exercise',
      exercise: {
        id: 'ex-3-2-c',
        kind: 'transfer',
        level: 3,
        prompt:
          '用 DFSBpt 判定图 $G$ 时，算法在访问顶点 $v_4$ 时发现它的邻点 $v_2$ 已被访问过，并且 $v_4.samePart = v_2.samePart$。据此可以断定什么？（单选）',
        options: [
          {
            text: '$G$ 含奇圈，且 $v_2$ 与 $v_4$ 在同一个奇圈上',
            correct: true,
            explain:
              '正确。$samePart$ 相同意味着 $v_2$、$v_4$ 在 DFS 树中到根的树路长度同奇偶，于是树上 $v_2$–$v_4$ 那段路长度为偶数；再加上边 $(v_2,v_4)$ 就得到一个奇圈，且 $v_2$、$v_4$ 都在这个圈上。',
          },
          {
            text: '$G$ 不含奇圈，只是 $v_2$、$v_4$ 恰好同色',
            correct: false,
            explain: '不正确。samePart 相同正是「同侧」，而相邻两点同侧必然产生奇圈。',
          },
          {
            text: '$G$ 一定不连通',
            correct: false,
            explain: '不正确。DFSBpt 的输入本来就是非平凡连通图，冲突只能说明存在奇圈。',
          },
          {
            text: '只能说明 $v_2$、$v_4$ 相邻，不能断定奇圈存在',
            correct: false,
            explain: '不正确。相邻再加上「samePart 相同」这两条就足够了，这正是定理 3.4 证明的核心一步。',
          },
        ],
        hints: ['samePart 相同说明两个顶点到出发点的树路长度同奇偶。', '树上 $v_2$–$v_4$ 的那段路加上边 $(v_2,v_4)$，长度是多少？'],
        solution:
          '选第 1 条。samePart 记录的是树路长度的奇偶性；$v_2$、$v_4$ 同侧说明树上连接它们的那段路长度为偶数，加上边 $(v_2,v_4)$ 就构成一个奇圈。这就是教材在图 3.7(e) 里判定「非二分图」的理由。',
        source: { tag: 'original' },
      },
    },
    {
      kind: 'heading',
      level: 3,
      text: '复习卡',
      anchor: 'sec-3-2-cards',
    },
    {
      kind: 'cards',
      cards: [
        {
          id: 'card-3-2-1',
          front: '二分图的充要条件是什么？',
          back: '定理 3.3：非平凡图 $G$ 是二分图当且仅当 $G$ 不含奇圈。',
          oneLine: '有没有奇圈，是二分图唯一的障碍。',
          tags: ['二分图', '奇圈', '定理 3.3'],
        },
        {
          id: 'card-3-2-2',
          front: 'DFSBpt 靠什么给顶点「染色」？又靠什么发现矛盾？',
          back: '树边负责染色：第 4 行把未访问邻点 $v$ 的 samePart 设为 $\\neg u.samePart$。后向边负责检验：第 6–7 行发现 $u$、$v$ 的 samePart 相等就判定非二分图。',
          oneLine: '树边翻转颜色，后向边检查是否同色。',
          tags: ['DFSBpt', '算法 3.1'],
        },
        {
          id: 'card-3-2-3',
          front: '二分图的「划分」有哪四个条件？',
          back: '$X \\neq \\emptyset$、$Y \\neq \\emptyset$、$X \\cup Y = V$、$X \\cap Y = \\emptyset$。',
          oneLine: '两侧都要非空、并起来是 $V$、交起来是空集。',
          tags: ['二分图', '易错'],
        },
      ],
    },
  ],
  labs: ['lab-3-2-bpt', 'lab-3-2-side'],
  exercises: ['ex-3-2-a', 'ex-3-2-b', 'ex-3-2-c'],
  cards: ['card-3-2-1', 'card-3-2-2', 'card-3-2-3'],
  requires: ['sec-3-1', 'sec-2-1'],
  usedBy: ['sec-3-4'],
  terms: [
    { zh: '奇圈', en: 'odd cycle' },
    { zh: '偶圈', en: 'even cycle' },
    { zh: '二分图', en: 'bipartite graph' },
    { zh: '完全二分图', en: 'complete bipartite graph' },
    { zh: '划分', en: 'partition' },
    { zh: 'DFSBpt 算法', en: 'DFSBpt', aliases: ['算法 3.1'] },
    { zh: 'samePart', en: 'samePart' },
  ],
};

// ================================================================ 3.3 欧拉图

const sec33: Section = {
  id: 'sec-3-3',
  chapter: 3,
  number: '3.3',
  title: '欧拉图',
  page: 38,
  blocks: [
    {
      kind: 'callout',
      tone: 'tip',
      title: '考点速览',
      items: [
        '三档判据：每条边恰一次的**迹**是欧拉迹；每条边恰一次的**闭迹**（回路）是欧拉回路；含欧拉回路的图是欧拉图，见 [[def-euler]]。',
        '判欧拉回路：[[thm-3-5|定理 3.5]]——非空连通图 $G$ 含欧拉回路 $\\iff$ 没有顶点的度为奇数（**充要**）。',
        '判欧拉迹：[[cor-3-1|推论 3.1]]——非空连通图 $G$ 含欧拉迹 $\\iff$ 至多 2 个顶点的度为奇数；所以只数奇度顶点：0 个得欧拉回路（它也是欧拉迹），2 个只得欧拉迹，3 个及以上两者都没有。',
        '造欧拉迹的两个算法：弗勒里 [[algo-3-2-fleury|算法 3.2]] 每步延长一条边、每轮都要重新求剩余图的割边，$O(n+m(n+m))$；希尔霍尔策 [[algo-3-3-hierholzer|算法 3.3]] 把当前迹与一条闭迹拼接，$O(n+m)$。',
        '本节讨论的图**包括含重边的非简单图**，自环按 2 计度；图 3.1(b) 有 3 条重边和 2 个自环，仍然含欧拉迹。',
        '易错：[[thm-3-5|定理 3.5]] 的「连通」不能省——两个互不相交的三角形度全为偶，却没有任何一条迹能同时走完两个三角形；严格说法是「所有**边**在同一个连通分支里」（思考题 3.33，孤立点不影响）。',
        '易错：[[cor-3-1|推论 3.1]] 说的是「**至多** 2 个」而不是「恰好 2 个」——0 个奇度顶点时欧拉回路本身就是欧拉迹；恰有 2 个奇度顶点时，它们必然是每条欧拉迹的起点和终点（思考题 3.34）。',
        '易错：别把「含欧拉迹」当成「是欧拉图」——图 3.8 的 $d(v_1)=d(v_5)=3$ 是奇数，含欧拉迹却不是欧拉图；图 3.9 只少了 $e_8$ 这条边，度全为偶，才是欧拉图。',
      ],
    },
    {
      kind: 'p',
      text: '**下面两张图几乎一模一样，只差一条边 $v_1$–$v_5$。为什么多了这一条边，左边那张就画不成「一笔回到起点」，右边那张却可以？** 先猜，再数一数每个顶点的度。',
      source: { tag: 'supplement' },
    },
    {
      kind: 'p',
      text: '比圈更一般的概念是（闭）迹。第 1 章开头讨论的柯尼斯堡七桥问题和本章开头讨论的一笔画问题，本质上都在找一条特殊的迹，它遍历图的每条边恰一次，称作**欧拉迹**。可以通过弗勒里算法或希尔霍尔策算法找出图中的欧拉迹。',
      source: { tag: 'textbook', page: 38 },
    },
    {
      kind: 'p',
      text: '**本节讨论的图包括含重边的非简单图。** 也就是说，本节的图 3.8、图 3.9 本身是简单图，但 3.3 节的定义、定理和两个算法都允许输入带重边（甚至自环）的图——本章开头的一笔画问题图 3.1(b) 就是这样的图，它同样有欧拉迹。',
      source: {
        tag: 'textbook',
        page: 38,
        errata: '原书此处印作「本节讨论的图包括非简单图。」，按勘误（组 B，p38）补入「含重边的」三字',
      },
    },
    {
      kind: 'lab',
      lab: {
        id: 'lab-3-3-euler',
        kind: 'algo-player',
        title: '① 逐张验证：欧拉迹还是欧拉回路',
        question:
          '切换四张预设图，运行「欧拉图判定与欧拉路线」。前两张只差一条边，图 3.1(b) 还带重边和自环。观察每张图有几个奇度顶点，以及算法最终给出的是欧拉回路、欧拉迹还是「不存在」。',
        graph: G38,
        allowed: ALLOWED_NONSIMPLE,
        params: {
          algorithm: 'euler',
          variants: [
            { label: '图 3.8', graph: G38 },
            { label: '图 3.9', graph: G39 },
            { label: '图 3.1(b)', graph: G31B },
            { label: '领结图', graph: G_BOWTIE },
          ],
        },
        source: { tag: 'original' },
      },
    },
    {
      kind: 'heading',
      level: 3,
      text: '欧拉迹、欧拉回路、欧拉图',
      anchor: 'sec-3-3-def',
    },
    {
      kind: 'definition',
      id: 'def-euler',
      label: '定义 欧拉迹 / 欧拉回路 / 欧拉图',
      text: '经过图的每条边恰一次的**迹**称作**欧拉迹**（Eulerian trail）。经过图的每条边恰一次的**闭迹**（回路）称作**欧拉回路**（Eulerian circuit）。含欧拉回路的图称作**欧拉图**（Eulerian graph）。',
      counterexample:
        '「有欧拉迹」不等于「是欧拉图」：欧拉迹不要求回到起点，而欧拉回路要求是闭迹。图 3.8 含欧拉迹 $v_1, v_2, v_3, v_4, v_2, v_5, v_6, v_1, v_5$（从 $v_1$ 出发、到 $v_5$ 结束），但不含欧拉回路，所以不是欧拉图；图 3.9 含欧拉回路 $v_1, v_2, v_3, v_4, v_2, v_5, v_6, v_1$，是欧拉图。',
      requires: ['sec-3-1#def-closed-walk'],
      source: { tag: 'textbook', page: 38 },
    },
    {
      kind: 'figure',
      id: 'fig-3-8',
      caption: '图 3.8　含欧拉迹的图（8 条边；$d(v_1)=3$、$d(v_2)=4$、$d(v_3)=d(v_4)=d(v_6)=2$、$d(v_5)=3$）',
      source: { tag: 'textbook', page: 38 },
      graph: G38,
      note: '本图按 GraphSpec 书写顺序对应原书的 e1…e8，画布未标注边号。各顶点坐标按原书的相对布局（$v_3$ 左上、$v_4$ 左下、$v_2$ 中部偏左、$v_1$ 中上偏右、$v_5$ 中下偏右、$v_6$ 最右）近似还原，精确像素坐标未核实。',
    },
    {
      kind: 'figure',
      id: 'fig-3-9',
      caption: '图 3.9　含欧拉回路的图（比图 3.8 少 $e_8$，7 条边；所有顶点的度都是偶数）',
      source: { tag: 'textbook', page: 38 },
      graph: G39,
      note: '布局与图 3.8 相同，只是没有 $v_1$–$v_5$ 这条边。',
    },
    {
      kind: 'p',
      text: '欧拉迹和顶点的度有着紧密联系。定理 3.5 和推论 3.1 分别为欧拉回路和欧拉迹的存在性给出了一个充要条件。',
      source: { tag: 'textbook', page: 39 },
    },
    {
      kind: 'theorem',
      id: 'thm-3-5',
      label: '定理 3.5',
      problem: '什么样的图能一笔画回到起点？',
      statement: '非空连通图 $G$ 含欧拉回路当且仅当 $G$ 没有顶点的度为奇数。',
      idea: '一笔画回到起点时，每个顶点都是「进来一次、出去一次」配对出现的，所以度一定是偶数；反过来，度全为偶的连通图一定能用希尔霍尔策算法拼出一条欧拉回路。',
      proof: [
        { text: '（⇒）设 $G$ 含欧拉回路 $C$。对任意顶点 $v$，$C$ 每次进入 $v$ 都要紧接着从 $v$ 离开，进与出在 $v$ 处两两配对，所以 $d(v)$ 是偶数。', basis: '欧拉回路是闭迹' },
        { text: '（⇐）设 $G$ 非空、连通且所有顶点的度都是偶数。从任一非孤立点 $w$ 出发，随便沿未用过的边走，每次都能继续走（因为到达 $v$ 时用掉的关联边数是奇数，而 $d(v)$ 是偶数，所以还剩至少一条未用过的边），最后必然回到 $w$，得到一条闭迹 $T$。', basis: '握手定理 + 度的奇偶性' },
        { text: '若 $T$ 已经用遍所有边，它就是欧拉回路。否则在 $T$ 经过的顶点里找一个还关联未用边的顶点 $w\'$，同样从 $w\'$ 出发再走一条闭迹 $T\'$，把它在 $w\'$ 处拼进 $T$。', basis: '希尔霍尔策算法' },
        { text: '因为 $G$ 连通，任何未用过的边都必然与 $T$ 共享某个顶点；每次拼接至少用掉一条边，所以有限步后所有边都被用遍，得到欧拉回路。', basis: '连通性' },
      ],
      proofSource: { tag: 'supplement' },
      necessity: '「**连通**」不能省：两个互不相交的三角形，每个顶点的度都是 2（偶数），但没有任何一条迹能同时走完两个三角形。',
      logicalForm: '充要',
      figure: {
        graph: G39,
        marks: { vertices: { v1: ['even'], v2: ['even'], v3: ['even'], v4: ['even'], v5: ['even'], v6: ['even'] } },
        caption: '图 3.9 的 6 个顶点度全为偶（标为「偶」），由定理 3.5 含欧拉回路；图 3.8 的 $v_1$、$v_5$ 度为 3（奇），所以只含欧拉迹。',
      },
      source: { tag: 'textbook', page: 39, bookRef: '定理 3.5' },
    },
    {
      kind: 'theorem',
      id: 'cor-3-1',
      label: '推论 3.1',
      problem: '那「一笔画但可以不回到起点」呢？',
      statement: '非空连通图 $G$ 含欧拉迹当且仅当 $G$ 有至多 2 个顶点的度为奇数。',
      idea: '把欧拉迹的两端用一条虚拟边连起来，就得到欧拉回路；反过来，一条欧拉回路断开任何一条边就是欧拉迹。',
      proof: [
        { text: '（⇒）设 $G$ 含欧拉迹 $T$，起点为 $s$、终点为 $t$。若 $s=t$ 则 $T$ 是欧拉回路，所有度为偶。若 $s\\neq t$，则除 $s$、$t$ 外每个顶点都是「一进一出」配对，度为偶；$s$ 和 $t$ 各多出一次「只出」或「只进」，度为奇。所以奇度顶点至多 2 个。', basis: '迹的进出配对' },
        { text: '（⇐）若奇度顶点为 0 个，由定理 3.5 直接得到欧拉回路，它也是欧拉迹。若恰有 2 个奇度顶点 $s$、$t$，在 $s$ 与 $t$ 之间加一条新边 $e$（若原来已有边也照样加，允许重边——本节讨论的图包括含重边的非简单图），新图所有度为偶且连通，由定理 3.5 含欧拉回路；删去 $e$ 后剩下的就是 $G$ 的一条 $s$-$t$ 欧拉迹。', basis: '定理 3.5 + 重边允许' },
      ],
      proofSource: { tag: 'supplement' },
      necessity: '「至多 2 个」比「恰好 2 个」更准确：0 个奇度顶点时欧拉回路本身就是欧拉迹。',
      logicalForm: '充要',
      source: { tag: 'textbook', page: 39, bookRef: '推论 3.1' },
    },
    {
      kind: 'p',
      text: '**思考题 3.33 的答案**：含欧拉迹的图不一定连通——孤立点不影响欧拉迹的存在。去掉定理 3.5 里的「连通」后，正确的说法是：**非空图 $G$ 含欧拉回路，当且仅当 $G$ 的所有边都在同一个连通分支里，且所有顶点的度都是偶数**；含欧拉迹的充要条件是把「度全为偶」换成「奇度顶点至多 2 个」。',
      source: { tag: 'supplement' },
    },
    {
      kind: 'p',
      text: '**思考题 3.34 的答案**：若 $G$ 含欧拉迹且恰有 2 个奇度顶点，那么它们一定是每一条欧拉迹的起点和终点。理由：在一条欧拉迹里，中间顶点都是「一进一出」配对，度为偶；所以奇度顶点只可能是首尾两端。',
      source: { tag: 'supplement' },
    },
    {
      kind: 'heading',
      level: 3,
      text: '算法 3.2：弗勒里算法',
      anchor: 'sec-3-3-fleury',
    },
    {
      kind: 'p',
      text: '如何找出图中的一条欧拉迹？这个问题可以通过两种不同的算法解决：弗勒里算法，或更高效的希尔霍尔策算法。**弗勒里算法**（Fleury\'s algorithm）逐步构造欧拉迹，每步将当前迹延长一条边，并尽可能避免选择剩余图的割边，从而避免剩余的边不能全部增加到迹中。',
      source: { tag: 'textbook', page: 39 },
    },
    {
      kind: 'callout',
      tone: 'tip',
      title: '人物简介',
      text: '弗勒里（Fleury）的全名和真实身份尚存在争议。原书在「（Fleury\'s algorithm）」后印有参考文献上标 [5]，该文献条目**未核实**。',
    },
    {
      kind: 'algorithm',
      id: 'algo-3-2-fleury',
      label: '算法 3.2 弗勒里算法',
      input: '含欧拉迹的图 $G=\\langle V,E\\rangle$（本节允许含重边的非简单图）',
      output: '按序输出的顶点和边，组成一条欧拉迹',
      preconditions: [
        '输入必须**含欧拉迹**：非空、连通（允许孤立点）、奇度顶点至多 2 个',
        '每次选边时都要在**当前剩余图** $G$ 上重新判断割边——$G$ 的割边和 $G-e$ 的割边未必相同',
      ],
      invariant: '每轮 while 循环条件判定前，图 $G$ 或者没有奇度顶点，或者恰有 2 个奇度顶点（其中包括当前顶点 $u$）；并且 $G$ 或者为空图，或者边集的边导出子图连通且含 $u$（定理 3.6 与推论 3.2）。',
      pseudocode: FLEURY_PSEUDOCODE,
      correctness:
        '第 1–4 行选出的出发点 $u$ 保证了「奇度顶点在 $u$ 这一侧」。第 7–10 行优先选非割边：只有当 $u$ 关联的边全是割边时才被迫选割边，而推论 3.2 的证明关键正是「算法选择割边当且仅当 $u$ 的度为 1」。于是每轮循环后剩余图仍然满足定理 3.6 与推论 3.2 的条件，循环结束时剩余图为空图，输出序列就是原图的一条欧拉迹。',
      complexity:
        '对于阶为 $n$、边数为 $m$ 的图，弗勒里算法的主要计算步骤是每轮 while 循环都要重新找出图中的割边。若修改 2.2.2 节介绍的 DFSCV 算法来找割边，则每轮 while 循环的时间复杂度为 $O(n+m)$；循环的轮数为 $O(m)$。因此，该算法的时间复杂度为 $O(n + m(n + m))$。',
      storage: '邻接表；需要一个「剩余边集」标记（哪些边已被删除）以及每轮重新求割边用的 $d$/$low$ 数组。',
      python: FLEURY_PYTHON,
      lab: 'lab-3-3-euler',
      source: { tag: 'textbook', page: 40, bookRef: '算法 3.2' },
    },
    {
      kind: 'p',
      text: '例如，对于图 3.8，从顶点 $v_1$ 出发执行弗勒里算法，输出的欧拉迹可能是 $v_1, v_2, v_3, v_4, v_2, v_5, v_6, v_1, v_5$，也可能是 $v_1, v_2, v_3, v_4, v_2, v_5, v_1, v_6, v_5$ 等，具体结果取决于关联边的选择。',
      source: { tag: 'textbook', page: 40 },
    },
    {
      kind: 'theorem',
      id: 'thm-3-6',
      label: '定理 3.6',
      problem: '弗勒里算法跑到一半时，剩余图还「有救」吗？',
      statement: '弗勒里算法每轮 while 循环条件判定前，图 $G$ 或者没有顶点的度为奇数，或者恰有 2 个顶点（包括顶点 $u$）的度为奇数。',
      idea: '删掉一条边只改变它两个端点的度的奇偶性；算法只从 $u$ 走到 $u$ 的邻点，所以奇度顶点的「位置」始终跟着 $u$ 走。',
      proof: [
        { text: '初始时由推论 3.1，输入含欧拉迹，所以奇度顶点为 0 个或 2 个；第 1–4 行保证若恰有 2 个，则 $u$ 是其中之一。', basis: '推论 3.1 + 算法第 1–4 行' },
        { text: '设某轮开始前条件成立。删掉边 $e=(u,v)$ 后，$u$ 与 $v$ 的度各减 1，奇偶性各翻转一次。', basis: '删边对度的影响' },
        { text: '若删边前没有奇度顶点，则 $u$、$v$ 变成奇度顶点，而新的当前顶点就是 $v$（第 12 行），所以恰有 2 个奇度顶点且包含当前顶点。若删边前恰有 2 个奇度顶点（$u$ 与另一个 $w$），则 $u$ 变成偶度；若 $v=w$ 则奇度顶点只剩 0 个，否则只剩 $w$ 一个——但此时 $u$ 的度为 0，第 6 行的循环条件立刻结束，不会再有下一轮。', basis: '归纳 + 算法第 6、12 行' },
      ],
      proofSource: { tag: 'supplement' },
      logicalForm: '必要',
      source: { tag: 'textbook', page: 41, bookRef: '定理 3.6' },
    },
    {
      kind: 'theorem',
      id: 'cor-3-2',
      label: '推论 3.2',
      problem: '为什么「尽量不选割边」就能保证不把图走断？',
      statement: '弗勒里算法每轮 while 循环条件判定前，图 $G$ 或者为空图，或者边集的边导出子图连通且含顶点 $u$。',
      idea: '只有当 $u$ 的度为 1 时，$u$ 关联的那条边才是「唯一的选择」，也就是割边；此时走完这条边 $u$ 就变成孤立点，剩下唯一一条通道被用掉正好把剩下的图留在一条迹上。',
      proof: [
        { text: '设某轮开始前边导出子图连通且含 $u$。算法在第 7–10 行优先选非割边，选非割边时删边后 $u$ 仍与剩余边连通，结论保持。', basis: '割边定义' },
        { text: '只有当 $u$ 关联的边全是割边时才被迫选割边。若 $d(u)\\ge 2$ 且 $u$ 关联至少两条割边，删掉其中一条后另一条仍连通，而 $u$ 已经不在剩余边里，与「$u$ 关联割边」矛盾；所以此时必有 $d(u)=1$，$u$ 关联的唯一一条边就是割边。', basis: '割边的唯一通道性质' },
        { text: '走完这条边后 $u$ 变成孤立点，新的当前顶点 $v$ 是剩余边导出子图中唯一的「接口」，剩余图仍然连通且含 $v$。', basis: '归纳' },
      ],
      proofSource: { tag: 'supplement' },
      logicalForm: '必要',
      source: { tag: 'textbook', page: 41, bookRef: '推论 3.2' },
    },
    {
      kind: 'heading',
      level: 3,
      text: '算法 3.3：希尔霍尔策算法',
      anchor: 'sec-3-3-hierholzer',
    },
    {
      kind: 'p',
      text: '**希尔霍尔策算法**（Hierholzer\'s algorithm）也是逐步构造欧拉迹，但每步是将当前迹与一条闭迹拼接。',
      source: { tag: 'textbook', page: 41 },
    },
    {
      kind: 'callout',
      tone: 'tip',
      title: '人物简介',
      text: '希尔霍尔策（Carl Hierholzer），1840 年出生于德国。原书在「（Hierholzer\'s algorithm）」后印有参考文献上标 [6]，该文献条目**未核实**。',
    },
    {
      kind: 'algorithm',
      id: 'algo-3-3-hierholzer',
      label: '算法 3.3 希尔霍尔策算法',
      input: '含欧拉迹的图 $G=\\langle V,E\\rangle$',
      output: '一条欧拉迹 $T$',
      preconditions: [
        '输入必须含欧拉迹：非空、连通（允许孤立点）、奇度顶点至多 2 个',
        '第 2 行要找的 $u$-$v$ 迹、第 4 行和第 7 行要找的闭迹都一定存在（思考题 3.41）',
      ],
      invariant: '每轮 while 循环条件判定前，图 $G$ 没有顶点的度为奇数（定理 3.7）；并且 $G$ 或者为空图，或者边集的边导出子图的每个连通分支都和迹 $T$ 有公共顶点（定理 3.8）。',
      pseudocode: HIERHOLZER_PSEUDOCODE,
      correctness:
        '第 1–4 行先拿到一条「骨架」迹 $T$：有两个奇度顶点时取 $u$-$v$ 迹，否则取闭迹。第 5 行删掉 $T$ 用过的边后，由定理 3.7 剩余图的度全为偶，于是任何非孤立点 $w$ 都能走出一条 $w$-$w$ 闭迹（第 7 行）。由定理 3.8，剩余图里没有「与 $T$ 完全无关」的分支，所以第 6 行一定能找到满足条件的 $w$，第 8 行的拼接不会漏边。每轮至少用掉一条边，循环有限步结束，此时 $G$ 为空图，$T$ 就是欧拉迹。',
      complexity:
        '对于阶为 $n$、边数为 $m$ 的图，希尔霍尔策算法 while 循环的轮数为 $O(m)$；若采用双向链表等数据结构存储迹、维护所有满足条件的顶点 $w$、维护每个 $w$ 关联的迹 $T$ 尚未经过的边，则每轮 while 循环除找闭迹外，其他计算步骤的时间复杂度为 $O(1)$。因此，该算法的时间复杂度为 $O(n + m)$。',
      storage: '邻接表；迹 $T$ 用双向链表存储（便于在 $w$ 处 $O(1)$ 拼接），另需维护「每个顶点关联的未用边」和「所有满足条件的 $w$」两个索引。',
      python: HIERHOLZER_PYTHON,
      lab: 'lab-3-3-euler',
      source: { tag: 'textbook', page: 42, bookRef: '算法 3.3' },
    },
    {
      kind: 'p',
      text: '例如，对于图 3.8，执行希尔霍尔策算法，输出的欧拉迹可能是 $v_1, v_2, v_3, v_4, v_2, v_5, v_6, v_1, v_5$，也可能是 $v_1, v_2, v_3, v_4, v_2, v_5, v_1, v_6, v_5$ 等，具体结果取决于迹和顶点 $w$ 的选择。',
      source: { tag: 'textbook', page: 42 },
    },
    {
      kind: 'theorem',
      id: 'thm-3-7',
      label: '定理 3.7',
      problem: '希尔霍尔策算法删掉一条迹之后，剩下的图为什么还能继续拼？',
      statement: '希尔霍尔策算法每轮 while 循环条件判定前，图 $G$ 没有顶点的度为奇数。',
      idea: '一条迹（或闭迹）经过的每个顶点都是「一进一出」配对的，删掉它用过的边只会让这些顶点的度减少偶数，奇偶性不变。',
      proof: [
        { text: '第 5 行删掉的边构成一条迹 $T$。在迹 $T$ 中，除了两个端点外，每个顶点被 $T$ 经过时都是「进来一次、出去一次」，所以 $T$ 在这些顶点上用掉的关联边数是偶数。', basis: '迹的进出配对' },
        { text: '若 $T$ 是闭迹（第 4 行），两个端点重合，也用掉偶数条边；若 $T$ 是 $u$-$v$ 迹（第 2 行），$u$ 与 $v$ 各用掉奇数条边。', basis: '算法第 1–4 行' },
        { text: '而原图 $G$ 的奇度顶点至多 2 个，且由推论 3.1 恰好是 $u$、$v$。删边后 $u$、$v$ 的度各减一个奇数变成偶数，其余顶点各减一个偶数仍是偶数。所以剩余图没有奇度顶点。', basis: '推论 3.1 + 奇偶性' },
        { text: '第 9 行删掉的 $T\'$ 是闭迹，同样只让每个顶点减少偶数条边，结论保持。', basis: '归纳' },
      ],
      proofSource: { tag: 'supplement' },
      logicalForm: '必要',
      source: { tag: 'textbook', page: 43, bookRef: '定理 3.7' },
    },
    {
      kind: 'theorem',
      id: 'thm-3-8',
      label: '定理 3.8',
      problem: '为什么不会剩下一个「和 $T$ 毫无关系」的连通分支？',
      statement: '希尔霍尔策算法每轮 while 循环条件判定前，图 $G$ 或者为空图，或者边集的边导出子图的每个连通分支都和迹 $T$ 有公共顶点。',
      idea: '原图是连通的，$T$ 又是从原图里「挖」出来的，所以剩下的每个分支必然挂在 $T$ 经过的某个顶点上。',
      proof: [
        { text: '初始时 $T$ 是原图 $G$ 中的一条迹，剩余图 $G-T$ 的每个分支若与 $T$ 无关，则原图 $G$ 中从该分支到 $T$ 的路必然经过 $T$ 用过的边。', basis: '连通性' },
        { text: '但 $T$ 用过的边在原图里恰好构成一条迹，迹上的每个顶点在 $T$ 中都是「一进一出」配对；如果有一条边从 $T$ 外部连到 $T$ 上某个顶点 $x$，那么 $x$ 在原图中的度会比 $T$ 里用掉的边数多出奇数条，与定理 3.7 的「度全为偶」矛盾。', basis: '定理 3.7' },
        { text: '第 7–9 行拼进 $T\'$ 并删掉 $T\'$ 的边后，$T\'$ 的顶点并入了 $T$，剩余图只会更小，仍然每个分支都与 $T$ 有公共顶点。', basis: '归纳' },
      ],
      proofSource: { tag: 'supplement' },
      logicalForm: '必要',
      source: { tag: 'textbook', page: 43, bookRef: '定理 3.8' },
    },
    {
      kind: 'p',
      text: '**思考题 3.41 的答案**：希尔霍尔策算法要找的迹一定存在。第 2 行要找 $u$-$v$ 迹——原图连通，所以至少有一条 $u$-$v$ 路，路就是迹。第 4 行和第 7 行要找闭迹——由定理 3.7，此时剩余图没有奇度顶点，从任一非孤立点出发随便走必然能回到它自己（与定理 3.5 证明中的构造相同）。',
      source: { tag: 'supplement' },
    },
    {
      kind: 'example',
      id: 'ex-3-3-main',
      label: '例 在图 3.8 上走出一条欧拉迹',
      text: '图 3.8 有 8 条边，各顶点度为 $d(v_1)=3$、$d(v_2)=4$、$d(v_3)=2$、$d(v_4)=2$、$d(v_5)=3$、$d(v_6)=2$。奇度顶点恰有 2 个（$v_1$、$v_5$），由推论 3.1 它含欧拉迹，且任何欧拉迹都必须从 $v_1$、$v_5$ 中的一个出发、在另一个结束。教材给的路线是 $v_1 \\xrightarrow{e_1} v_2 \\xrightarrow{e_2} v_3 \\xrightarrow{e_3} v_4 \\xrightarrow{e_4} v_2 \\xrightarrow{e_5} v_5 \\xrightarrow{e_6} v_6 \\xrightarrow{e_7} v_1 \\xrightarrow{e_8} v_5$，8 条边各走一次。注意 $v_2$ 被经过了两次——这正是「迹」允许而「圈」不允许的地方。图 3.9 少了 $e_8$，度全为偶，同一条路线走到 $v_1$ 就正好收尾，成为欧拉回路。',
      source: { tag: 'textbook', page: 38, bookRef: '例（图 3.8 / 图 3.9）' },
      graph: G38,
      marks: {
        vertices: { v1: ['source'], v5: ['sink'] },
        edges: {
          'v2-v1': ['path'],
          'v3-v2': ['path'],
          'v3-v4': ['path'],
          'v4-v2': ['path'],
          'v2-v5': ['path'],
          'v5-v6': ['path'],
          'v1-v6': ['path'],
          'v1-v5': ['path'],
        },
      },
    },
    {
      kind: 'heading',
      level: 3,
      text: '本节自测',
      anchor: 'sec-3-3-ex',
    },
    {
      kind: 'exercise',
      exercise: {
        id: 'ex-3-3-a',
        kind: 'understand',
        level: 1,
        multi: true,
        prompt: '关于欧拉迹、欧拉回路和欧拉图，下列说法哪些正确？（多选）',
        options: [
          {
            text: '含欧拉回路的图，所有顶点的度都是偶数',
            correct: true,
            explain: '正确。这是定理 3.5 的必要性方向：一笔画回到起点时每个顶点都是一进一出配对。',
          },
          {
            text: '所有顶点度都是偶数的图一定含欧拉回路',
            correct: false,
            explain:
              '不正确。定理 3.5 还要求连通。两个互不相交的三角形度全为偶，但没有任何一条迹能同时走完两个三角形。',
          },
          {
            text: '图 3.8 是欧拉图',
            correct: false,
            explain:
              '不正确。图 3.8 的 $d(v_1)=d(v_5)=3$ 是奇数，由定理 3.5 它不含欧拉回路；它只含欧拉迹，所以不是欧拉图。',
          },
          {
            text: '图 3.1(b) 含欧拉迹',
            correct: true,
            explain:
              '正确。图 3.1(b) 有 9 条边，自环按 2 计度，度为 $d(v_1)=3$、$d(v_2)=4$、$d(v_3)=4$、$d(v_4)=3$、$d(v_5)=4$，奇度顶点恰为 $v_1$、$v_4$ 两个，由推论 3.1 含欧拉迹——本章开头的公式 (3.1) 正是从 $v_1$ 到 $v_4$ 的欧拉迹。',
          },
        ],
        hints: ['定理 3.5 的两个前提：非空、连通。', '数一数图 3.1(b) 里奇度顶点有几个（自环对度贡献 2）。'],
        solution:
          '正确的是第 1 条和第 4 条。第 2 条漏了连通性；第 3 条把「含欧拉迹」当成了「是欧拉图」。图 3.1(b) 的奇度顶点恰为 $v_1$、$v_4$ 两个，所以含欧拉迹但不含欧拉回路。',
        source: { tag: 'original' },
      },
    },
    {
      kind: 'exercise',
      exercise: {
        id: 'ex-3-3-b',
        kind: 'derive',
        level: 2,
        prompt: '图 3.2(b)（博物馆那张图，8 个顶点、11 条边）里有几个顶点的度是奇数？请输入一个整数。',
        graph: G32B,
        validator: 'number',
        validatorParams: { expect: 4 },
        answer: '4',
        hints: ['逐个顶点数关联的边：$v_1$ 关联 $e_1,e_8$；$v_3$ 关联 $e_2,e_3,e_9$……', '8 个顶点的度依次是 2、2、3、2、3、4、3、3。'],
        solution:
          '图 3.2(b) 各顶点度为 $d(v_1)=2$、$d(v_2)=2$、$d(v_3)=3$、$d(v_4)=2$、$d(v_5)=3$、$d(v_6)=4$、$d(v_7)=3$、$d(v_8)=3$，奇度顶点是 $v_3,v_5,v_7,v_8$，共 4 个。4 > 2，所以由推论 3.1 这张图**不含欧拉迹**——这也解释了为什么博物馆问题不能靠「一笔画」解决。',
        source: { tag: 'original' },
      },
    },
    {
      kind: 'exercise',
      exercise: {
        id: 'ex-3-3-c',
        kind: 'transfer',
        level: 2,
        prompt:
          '写出图 3.9 的一条欧拉回路：从 $v_1$ 出发、回到 $v_1$，用空格分隔的顶点序列（例如 v1 v2 v3 …）。判定器只核对「恰好用遍全部 7 条边」，是否真的回到起点请自己确认。',
        graph: G39,
        validator: 'walk-valid',
        validatorParams: { mode: 'euler' },
        hints: ['$v_1$ 只有两个邻点 $v_2$、$v_6$，所以从 $v_1$ 出发只能先走 $e_1$ 或 $e_7$。', '按教材给的欧拉回路：$v_1, v_2, v_3, v_4, v_2, v_5, v_6, v_1$。'],
        solution:
          '$v_1, v_2, v_3, v_4, v_2, v_5, v_6, v_1$，对应边 $e_1, e_2, e_3, e_4, e_5, e_6, e_7$，7 条边各一次并回到 $v_1$。注意 $v_2$ 被经过两次（走 $e_1$ 进入、再由 $e_4$ 回来），这是欧拉回路允许的。',
        source: { tag: 'original' },
      },
    },
    {
      kind: 'heading',
      level: 3,
      text: '复习卡',
      anchor: 'sec-3-3-cards',
    },
    {
      kind: 'cards',
      cards: [
        {
          id: 'card-3-3-1',
          front: '欧拉回路和欧拉迹的充要条件分别是什么？',
          back: '定理 3.5：非空连通图含欧拉回路 ⟺ 没有奇度顶点。推论 3.1：非空连通图含欧拉迹 ⟺ 至多 2 个奇度顶点。',
          oneLine: '数奇度顶点：0 个是欧拉回路，2 个是欧拉迹，更多就没有。',
          tags: ['欧拉图', '定理 3.5', '推论 3.1'],
        },
        {
          id: 'card-3-3-2',
          front: '弗勒里算法和希尔霍尔策算法的核心差别是什么？',
          back: '弗勒里算法每次延长一条边，并且每轮都要重新求剩余图的割边来避免走断，复杂度 $O(n+m(n+m))$；希尔霍尔策算法每次把当前迹与一条闭迹拼接，复杂度 $O(n+m)$。',
          oneLine: '弗勒里「逐边走、躲割边」很慢；希尔霍尔策「拼闭迹」很快。',
          tags: ['弗勒里', '希尔霍尔策', '复杂度'],
        },
        {
          id: 'card-3-3-3',
          front: '为什么图 3.8 只含欧拉迹而图 3.9 含欧拉回路？',
          back: '图 3.8 的 $d(v_1)=d(v_5)=3$ 是奇数，所以只含欧拉迹（且必从 $v_1$、$v_5$ 之一出发、在另一个结束）；图 3.9 少了边 $e_8$，6 个顶点度全为偶，所以含欧拉回路。',
          oneLine: '多一条 $v_1$–$v_5$ 就多两个奇度顶点，性质完全反转。',
          tags: ['欧拉图', '易错'],
        },
      ],
    },
    {
      kind: 'errata',
      items: [
        {
          page: 38,
          location: '3.3.1 节上方（3.3 节导语的末句，独立成段）',
          applicable: true,
          printed: '本节讨论的图包括非简单图。',
          corrected: '本节讨论的图包括含重边的非简单图。',
          affects: ['本节 3.3 导语正文', '本节所有允许重边/自环的图与两个算法的输入说明'],
          status: 'verified',
        },
      ],
    },
  ],
  labs: ['lab-3-3-euler'],
  exercises: ['ex-3-3-a', 'ex-3-3-b', 'ex-3-3-c'],
  cards: ['card-3-3-1', 'card-3-3-2', 'card-3-3-3'],
  requires: ['sec-3-1', 'sec-2-1', 'sec-2-2'],
  usedBy: ['sec-3-4'],
  terms: [
    { zh: '欧拉迹', en: 'Eulerian trail' },
    { zh: '欧拉回路', en: 'Eulerian circuit' },
    { zh: '欧拉图', en: 'Eulerian graph' },
    { zh: '弗勒里算法', en: "Fleury's algorithm", aliases: ['算法 3.2'] },
    { zh: '希尔霍尔策算法', en: "Hierholzer's algorithm", aliases: ['算法 3.3'] },
  ],
};

// ================================================================ 3.4 哈密尔顿图

const sec34: Section = {
  id: 'sec-3-4',
  chapter: 3,
  number: '3.4',
  title: '哈密尔顿图',
  page: 44,
  blocks: [
    {
      kind: 'callout',
      tone: 'tip',
      title: '考点速览',
      items: [
        '三档判据：经过**所有顶点**的**路**是哈密尔顿路；经过所有顶点的**圈**是哈密尔顿圈；含哈密尔顿圈的图是哈密尔顿图，见 [[def-hamiltonian]]。',
        '一票否决用 [[thm-3-9|定理 3.9]]：哈密尔顿图对任意 $\\varnothing \\subset V\' \\subset V$，$G-V\'$ 至多 $|V\'|$ 个连通分支；$K_{2,3}$ 取 $V\'=\\{1,2\\}$ 后剩 3 个分支，大于 $|V\'|=2$，所以它不是哈密尔顿图。',
        '一票通过用度数：[[thm-3-10|定理 3.10（Ore 条件）]]——$n \\geqslant 3$ 且任意两个不相邻顶点 $u,v$ 满足 $d(u)+d(v) \\geqslant n$；[[cor-3-3|推论 3.3（Dirac 条件）]]——$n \\geqslant 3$ 且 $\\delta(G) \\geqslant \\dfrac{n}{2}$。',
        '最快的排除法（思考题 3.48）：哈密尔顿图一定连通、**没有割点**、也**没有割边**。',
        '判定本身很难：哈密尔顿路与哈密尔顿圈两个判定问题可以互相归约（思考题 3.53、3.54），复杂度属于 NPC，没有已知的多项式时间算法。',
        '易错：[[thm-3-9|定理 3.9]] 只是**必要**条件——7 个顶点 9 条边的反例 $G^*$ 满足它却不是哈密尔顿图（思考题 3.51），所以它只能一票否决，不能一票通过。',
        '易错：Ore 条件与 Dirac 条件都是**充分**不必要——$C_5$ 与图 3.13 都是哈密尔顿图却不满足；不能拿「不满足度数条件」去判「不是哈密尔顿图」（思考题 3.52）。',
        '易错：欧拉图与哈密尔顿图互不蕴含（思考题 3.49）——领结图度全为偶、含欧拉回路，却没有哈密尔顿圈；图 3.13 是哈密尔顿图，但 $d(v_1)=d(v_5)=3$ 为奇，不是欧拉图。',
      ],
    },
    {
      kind: 'p',
      text: '**下面两张图只差一条边 $v_1$–$v_5$。加上去之后，能不能走出一条经过每个顶点恰一次、并回到起点的路线？** 先猜，再用下面的实验验证。',
      source: { tag: 'supplement' },
    },
    {
      kind: 'p',
      text: '本章开头讨论的博物馆游览问题，本质上是找一个特殊的圈，它遍历图的每个顶点恰一次，称作哈密尔顿圈。目前并没有特别高效的算法能找出图中的哈密尔顿圈。',
      source: { tag: 'textbook', page: 44 },
    },
    {
      kind: 'lab',
      lab: {
        id: 'lab-3-4-ham',
        kind: 'algo-player',
        title: '① 逐张验证：有没有哈密尔顿圈',
        question:
          '切换四张预设图，运行「哈密尔顿圈（回溯）」。观察它试了多少个状态才下结论，以及找到的哈密尔顿圈经过哪些边。第三张「领结图」度全为偶（是欧拉图），却找不到哈密尔顿圈。',
        graph: G312,
        allowed: ALLOWED,
        params: {
          algorithm: 'hamiltonian',
          variants: [
            { label: '图 3.12', graph: G312 },
            { label: '图 3.13', graph: G313 },
            { label: '领结图', graph: G_BOWTIE },
            { label: 'C5', graph: G_C5 },
          ],
        },
        source: { tag: 'original' },
      },
    },
    {
      kind: 'heading',
      level: 3,
      text: '哈密尔顿路、哈密尔顿圈、哈密尔顿图',
      anchor: 'sec-3-4-def',
    },
    {
      kind: 'definition',
      id: 'def-hamiltonian',
      label: '定义 哈密尔顿路 / 哈密尔顿圈 / 哈密尔顿图',
      text: '经过图的**所有顶点**的**路**称作**哈密尔顿路**（Hamiltonian path）。经过图的所有顶点的**圈**称作**哈密尔顿圈**（Hamiltonian cycle）。含哈密尔顿圈的图称作**哈密尔顿图**（Hamiltonian graph）。',
      counterexample:
        '「有哈密尔顿路」不等于「是哈密尔顿图」：图 3.12 含哈密尔顿路 $v_1, v_2, v_3, v_4, v_5$，但因为没有 $v_1$–$v_5$ 这条边，这条路闭不成圈，所以图 3.12 不是哈密尔顿图；图 3.13 多了 $e_7=\\{v_1,v_5\\}$，于是 $v_1, v_2, v_3, v_4, v_5, v_1$ 成为哈密尔顿圈，图 3.13 是哈密尔顿图。',
      requires: ['sec-3-1#def-closed-walk'],
      source: { tag: 'textbook', page: 44 },
    },
    {
      kind: 'figure',
      id: 'fig-3-12',
      caption: '图 3.12　含哈密尔顿路的图（6 条边；$d(v_1)=d(v_2)=d(v_4)=d(v_5)=2$、$d(v_3)=4$）',
      source: { tag: 'textbook', page: 44 },
      graph: G312,
      note: '本图按 GraphSpec 书写顺序对应原书的 e1…e6，画布未标注边号。各顶点坐标按原书的相对布局（$v_2$ 左上、$v_1$ 左下、$v_3$ 正中、$v_4$ 右上、$v_5$ 右下）近似还原，精确像素坐标未核实。',
    },
    {
      kind: 'figure',
      id: 'fig-3-13',
      caption: '图 3.13　含哈密尔顿圈的图（比图 3.12 多底部水平边 $e_7$）',
      source: { tag: 'textbook', page: 44 },
      graph: G313,
      note: '哈密尔顿圈 $v_1 \\xrightarrow{e_1} v_2 \\xrightarrow{e_2} v_3 \\xrightarrow{e_3} v_4 \\xrightarrow{e_4} v_5 \\xrightarrow{e_7} v_1$ 恰好经过 $e_1, e_2, e_3, e_4, e_7$。',
    },
    {
      kind: 'callout',
      tone: 'tip',
      title: '人物简介',
      text: '哈密尔顿（William Rowan Hamilton），1805 年出生于爱尔兰。他于 1857 年发明了一种智力游戏，游戏的本质是沿着十二面体的棱找哈密尔顿圈。',
    },
    {
      kind: 'p',
      text: '**思考题 3.48 的答案**：哈密尔顿图一定连通（哈密尔顿圈本身就是一条经过所有顶点的闭迹）；哈密尔顿图**没有割点**（删掉任一顶点 $v$ 后，哈密尔顿圈去掉 $v$ 仍是一条经过其余全部顶点的路，所以仍然连通）；也**没有割边**（若删掉的边在圈上，圈断成一条哈密尔顿路，仍连通；若不在圈上，圈原封不动，更连通）。',
      source: { tag: 'supplement' },
    },
    {
      kind: 'p',
      text: '**思考题 3.49 的答案**：两个方向都不成立。**欧拉图不一定是哈密尔顿图**——「领结图」度全为偶，是欧拉图，但没有哈密尔顿圈；**哈密尔顿图也不一定是欧拉图**——图 3.13 是哈密尔顿图，但 $d(v_1)=d(v_5)=3$ 是奇数，它含欧拉迹却不是欧拉图。',
      source: { tag: 'supplement' },
    },
    {
      kind: 'p',
      text: '关于哈密尔顿圈的存在性，目前尚未找到具有普遍易用性的充要条件。下述几种必要条件和充分条件，可作为特定情况下哈密尔顿图的判定方法。',
      source: { tag: 'textbook', page: 44 },
    },
    {
      kind: 'theorem',
      id: 'thm-3-9',
      label: '定理 3.9',
      problem: '不用枚举就能「一票否决」一张图不是哈密尔顿图吗？',
      statement: '若图 $G = \\langle V, E \\rangle$ 是哈密尔顿图，则对于任意一个顶点子集 $\\varnothing \\subset V\' \\subset V$，图 $G - V\'$ 含至多 $|V\'|$ 个连通分支。',
      idea: '哈密尔顿圈删掉 $V\'$ 中的 $|V\'|$ 个顶点后，最多断成 $|V\'|$ 段路，每段路落在一个连通分支里。',
      proof: [
        { text: '设 $C$ 是 $G$ 的一个哈密尔顿圈，$V\'$ 是任意非空真子集。$C$ 经过 $V$ 的全部顶点，所以 $C$ 上的顶点也恰好是 $V\'$ 与 $V - V\'$ 的并。', basis: '哈密尔顿圈定义' },
        { text: '从 $C$ 上删去 $V\'$ 中的 $|V\'|$ 个顶点，圈被切断成若干条互不相连的**路**（也可能是孤立点）。因为圈上每删一个顶点最多把一圈切成两段，$|V\'|$ 个顶点最多切成 $|V\'|$ 段。', basis: '圈上删点的段数上界' },
        { text: '这至多 $|V\'|$ 段路都在 $G - V\'$ 中，并且每一段内部连通；$G-V\'$ 的连通分支只会比这些段更少（不同的段可能通过 $C$ 以外的边连到一起）。所以 $G-V\'$ 至多 $|V\'|$ 个连通分支。', basis: '连通分支数不超过段数' },
      ],
      proofSource: { tag: 'supplement' },
      necessity: '这是**必要**条件而不是充分条件：满足它也可能不是哈密尔顿图（见下面的反例 $G^*$）。所以它只能用来「一票否决」，不能用来「一票通过」。',
      logicalForm: '必要',
      figure: {
        graph: G_K23,
        marks: { vertices: { '1': ['cut'], '2': ['cut'] } },
        caption: '在 $K_{2,3}$ 中取 $V\'=\\{1,2\\}$，则 $G-V\'$ 剩 3 个孤立点、3 个连通分支，大于 $|V\'|=2$，由定理 3.9 判定不是哈密尔顿图。',
      },
      source: { tag: 'textbook', page: 45, bookRef: '定理 3.9' },
    },
    {
      kind: 'p',
      text: '**思考题 3.51 的答案**：即使 $G$ 连通，定理 3.9 的必要条件也**不是**充分条件。下面这张 7 个顶点、9 条边的图 $G^*$ 满足「删去任意非空真子集 $V\'$ 后连通分支数都不超过 $|V\'|$」（已用脚本枚举全部子集核对），但它不是哈密尔顿图：顶点 5、6、7 的度都是 2，而它们**全都只与顶点 1 相邻**，任何哈密尔顿圈都必须经过 5、6、7 各自的两条边，那就会让顶点 1 关联至少 6 条边，与 $d(1)=3$ 矛盾。',
      source: { tag: 'supplement' },
    },
    {
      kind: 'figure',
      id: 'fig-3-4-gstar',
      caption: '思考题 3.51 的最小反例 $G^*$：满足定理 3.9 的必要条件，但不是哈密尔顿图',
      source: { tag: 'supplement' },
      graph: G_STAR,
      marks: { vertices: { '1': ['conflict'], '5': ['highlight'], '6': ['highlight'], '7': ['highlight'] } },
      note: '顶点 5、6、7 的度都是 2，且三个都只与顶点 1 相邻；哈密尔顿圈必须经过它们各自的两条边，这会让 1 关联至少 6 条边，与 $d(1)=3$ 矛盾。',
    },
    {
      kind: 'theorem',
      id: 'thm-3-10',
      label: '定理 3.10（Ore 条件）',
      problem: '什么样的「度数足够大」的条件能保证一定存在哈密尔顿圈？',
      statement: '对于阶为 $n$ 的图 $G = \\langle V, E \\rangle$，若 $n \\geqslant 3$ 且任意两个不相邻顶点 $u, v \\in V$ 都满足 $d(u) + d(v) \\geqslant n$，则 $G$ 为哈密尔顿图。',
      idea: '不相邻的两点度数之和都不小，说明图「稠密」到不可能有办法绕开一个圈；反证时取一条最长路，用度数和把它的端点「接回去」。',
      proof: [
        { text: '反设 $G$ 满足条件但不是哈密尔顿图，取 $G$ 的一条最长路 $P = v_1 v_2 \\cdots v_k$（$k\\ge 3$，因为 $n\\ge 3$ 且 $G$ 连通）。', basis: '反证法 + 最长路' },
        { text: '$v_1$ 与 $v_k$ 必不相邻，否则可以把它们接起来得到一个包含 $P$ 全部顶点的圈，再由连通性与最长性推出 $k=n$，即哈密尔顿圈，矛盾。于是 $d(v_1)+d(v_k)\\ge n$。', basis: '最长路的端点性质 + 条件' },
        { text: '因为 $P$ 是最长路，$v_1$ 的所有邻点都在 $P$ 上，$v_k$ 的所有邻点也都在 $P$ 上。设 $S=\\{i : v_1 v_{i+1}\\in E\\}$、$T=\\{i : v_i v_k\\in E\\}$，则 $|S|=d(v_1)$、$|T|=d(v_k)$，且 $S,T\\subseteq\\{1,\\dots,k-1\\}$。', basis: '最长路性质' },
        { text: '若 $S\\cap T=\\emptyset$，则 $d(v_1)+d(v_k)=|S|+|T|\\le k-1\\le n-1$，与 $d(v_1)+d(v_k)\\ge n$ 矛盾。所以存在 $i$ 使 $v_1v_{i+1}\\in E$ 且 $v_iv_k\\in E$，于是 $v_1 v_2 \\cdots v_i v_k v_{k-1}\\cdots v_{i+1} v_1$ 是一个经过 $P$ 全部顶点的圈。', basis: '鸽巢原理' },
        { text: '再由 $G$ 连通与 $P$ 的最长性，这个圈必须包含 $G$ 的全部顶点（否则圈外有顶点与圈上某点相邻，可以把圈再延长），得到哈密尔顿圈，矛盾。', basis: '最长性' },
      ],
      proofSource: { tag: 'supplement' },
      necessity: '这是**充分**条件而不是必要条件：五边形 $C_5$ 是哈密尔顿图，但它的不相邻顶点对度数之和只有 $2+2=4<5$，条件不成立；图 3.13 也是哈密尔顿图，但 $v_2$ 与 $v_4$ 不相邻且 $d(v_2)+d(v_4)=2+2=4<5$，条件同样不成立。所以**不能用它来判断「不是哈密尔顿图」**。',
      logicalForm: '充分',
      figure: {
        graph: G_K33,
        marks: {},
        caption: '在 $K_{3,3}$ 中任意不相邻顶点对（一侧的两个顶点）度数之和为 $3+3=6=n$，Ore 条件成立，所以它是哈密尔顿图。',
      },
      source: { tag: 'textbook', page: 45, bookRef: '定理 3.10' },
    },
    {
      kind: 'theorem',
      id: 'cor-3-3',
      label: '推论 3.3（Dirac 条件）',
      problem: '把 Ore 条件里「任意两点度数和」换成「每个点的度」，还能保证哈密尔顿圈吗？',
      statement: '对于阶为 $n$ 的图 $G$，若 $n \\geqslant 3$ 且 $\\delta(G) \\geqslant \\dfrac{n}{2}$，则 $G$ 为哈密尔顿图。',
      idea: '每个点度都至少 $n/2$，那么任意两点度数和至少 $n$，正好落进 Ore 条件。',
      proof: [
        { text: '设 $u,v$ 是任意两个不相邻顶点。由 $\\delta(G)\\ge n/2$ 得 $d(u)\\ge n/2$、$d(v)\\ge n/2$，所以 $d(u)+d(v)\\ge n$。', basis: '最小度条件' },
        { text: '于是 $G$ 满足定理 3.10 的全部条件（$n\\ge 3$ 且不相邻顶点度数和 $\\ge n$），故 $G$ 为哈密尔顿图。', basis: '定理 3.10' },
      ],
      proofSource: { tag: 'supplement' },
      necessity: '同样是**充分**而非必要：$C_5$ 的 $\\delta=2<2.5$，条件不成立，但 $C_5$ 明明是哈密尔顿图。',
      logicalForm: '充分',
      source: { tag: 'textbook', page: 45, bookRef: '推论 3.3' },
    },
    {
      kind: 'p',
      text: '**思考题 3.52 的答案**：上述充分条件不是必要条件。$C_5$（5 个顶点、5 条边）是哈密尔顿图，但 $\\delta(C_5)=2<5/2$，Dirac 条件不成立；Ore 条件同样不成立（不相邻顶点对度数和为 $2+2=4<5$）。图 3.13 也是哈密尔顿图，但它的 Ore 条件与 Dirac 条件**都不成立**（$\\delta=2<2.5$）。',
      source: { tag: 'supplement' },
    },
    {
      kind: 'lab',
      lab: {
        id: 'lab-3-4-cond',
        kind: 'compare-runs',
        title: '② 充分但不必要：图 3.13 上的三个判定',
        question:
          '在同一张图 3.13 上并排运行 Dirac 条件、Ore 条件和哈密尔顿圈回溯。前两个判定都「不成立」，第三个却找到了哈密尔顿圈——这正好说明充分条件不是必要条件。',
        graph: G313,
        allowed: ALLOWED,
        params: { algorithms: ['dirac', 'ore', 'hamiltonian'] },
        source: { tag: 'original' },
      },
    },
    {
      kind: 'p',
      text: '原书在定理 3.10 与推论 3.3 的句末分别印有参考文献上标 [7]、[8]，并在一个「课后阅读」框里提到古尔德（Ronald James Gould）在不同时期发表的三篇综述性论文（上标 [9-11]）。**这些文献条目均未核实**，这里只转写定理与推论本身的陈述。',
      source: { tag: 'textbook', page: 45, verified: false },
    },
    {
      kind: 'heading',
      level: 3,
      text: '3.4.2 算法：两个判定问题互相归约',
      anchor: 'sec-3-4-algo',
    },
    {
      kind: 'p',
      text: '如何判定一个图是否含哈密尔顿路？如何判定一个图是否含哈密尔顿圈？这两个问题可以互相归约。',
      source: { tag: 'textbook', page: 45 },
    },
    {
      kind: 'p',
      text: '**思考题 3.53 的构造**：给定图 $G$，加一个新顶点 $w$，让 $w$ 与 $G$ 的**所有**顶点相邻，得到图 $H$。则 $G$ 含哈密尔顿路当且仅当 $H$ 含哈密尔顿圈。（⇒）若 $G$ 有哈密尔顿路 $v_1 v_2 \\cdots v_n$，则 $w v_1 v_2 \\cdots v_n w$ 就是 $H$ 的哈密尔顿圈。（⇐）若 $H$ 有哈密尔顿圈，把 $w$ 从圈上摘掉，剩下的一段就是 $G$ 的哈密尔顿路。',
      source: { tag: 'supplement' },
    },
    {
      kind: 'p',
      text: '**思考题 3.54 的构造**：给定图 $G$，把其中一个顶点 $v$ 拆成两个顶点 $v_1$、$v_2$（都与 $v$ 原先的全部邻点相邻），再给 $v_1$、$v_2$ 各挂一个叶子 $p_1$、$p_2$，得到图 $H$。则 $G$ 含哈密尔顿圈当且仅当 $H$ 含哈密尔顿路。（⇒）把哈密尔顿圈上的 $v$ 换成 $v_1$–$v_2$，两端再接上 $p_1$、$p_2$，就是一条从 $p_1$ 到 $p_2$ 的哈密尔顿路。（⇐）$p_1$、$p_2$ 的度为 1，所以它们必然是哈密尔顿路的两端，把 $v_1$、$v_2$ 缩回 $v$ 就得到 $G$ 的哈密尔顿圈。',
      source: { tag: 'supplement' },
    },
    {
      kind: 'p',
      text: '这两个判定问题的复杂度都属于 NPC。由于哈密尔顿圈的存在性的判定问题可归约为旅行商问题，因此通常采用解决旅行商问题的算法判定哈密尔顿圈的存在性。我们在第 6 章会详细讨论旅行商问题及其算法。',
      source: { tag: 'textbook', page: 45 },
    },
    {
      kind: 'p',
      text: '原书在「NPC」后印有参考文献上标 [12]。**该文献条目未核实**。由于原书 3.4.2 节只说明问题复杂度属于 NPC、**没有给出带编号的伪代码**，下面给出一个与本站实验一致的小规模精确算法，标注为补充内容。',
      source: { tag: 'supplement', page: 45, verified: false },
    },
    {
      kind: 'algorithm',
      id: 'algo-3-4-ham',
      label: '补充算法 哈密尔顿圈判定（回溯 + 记忆化）',
      input: '无向图 $G=\\langle V,E\\rangle$，$n=|V|\\le 12$',
      output: '「含哈密尔顿圈」或「不含哈密尔顿圈」（找到时给出一条哈密尔顿圈的顶点序列）',
      preconditions: [
        '只适用于小图（本站实现上限 $n\\le 12$）：哈密尔顿圈判定属于 NPC，没有已知的多项式时间算法',
        '算法判定的是哈密尔顿**圈**；若要判定哈密尔顿**路**，用思考题 3.53 的构造先加上通用顶点再判圈',
      ],
      invariant: '$used$ 始终等于 $path$ 中出现的顶点集合；$failed$ 里的每个键 $(used, u)$ 表示「在已访问顶点集为 $used$、当前停在 $u$ 时，无论怎么往下走都凑不出哈密尔顿圈」，所以遇到同样的键可以直接返回 false。',
      pseudocode: HAM_PSEUDOCODE,
      correctness:
        '第 3 行是终止条件：所有顶点都进了 $path$ 时，只要当前顶点与起点 $s$ 相邻，$path$ 首尾相接就是一个哈密尔顿圈。第 5–8 行枚举 $u$ 的所有未访问邻点并递归，对应「从 $u$ 出发下一步走 $v$」的全部可能，所以搜索是完备的。第 4、9 行的记忆化只剪掉「已经被证明失败」的子问题，不改变结论。因此算法返回 true 当且仅当图中存在哈密尔顿圈。',
      complexity: '最坏情况是指数级的：状态数可达 $O(n\\cdot 2^n)$，每步检查邻点需要 $O(n)$，总时间 $O(n^2 2^n)$，空间 $O(n 2^n)$。这与哈密尔顿问题是 NPC 的事实相一致——记忆化只是把「重复子问题」省掉，并不能把指数降成多项式。',
      storage: '邻接表；搜索状态用 $path$ 数组 + $used$ 集合；记忆化表 $failed$ 以「已访问顶点集合 + 当前顶点」为键，可用哈希集合或按位掩码表示。',
      python: HAM_PYTHON,
      lab: 'lab-3-4-ham',
      source: { tag: 'supplement' },
    },
    {
      kind: 'lab',
      lab: {
        id: 'lab-3-4-eulerham',
        kind: 'compare-runs',
        title: '③ 欧拉图 vs 哈密尔顿图：领结图',
        question:
          '在同一张「领结图」上并排运行欧拉判定与哈密尔顿圈回溯。欧拉判定给出欧拉回路，哈密尔顿判定却说没有——这就是思考题 3.49 的答案：欧拉图不一定是哈密尔顿图。',
        graph: G_BOWTIE,
        allowed: ALLOWED,
        params: { algorithms: ['euler', 'hamiltonian'] },
        source: { tag: 'original' },
      },
    },
    {
      kind: 'example',
      id: 'ex-3-4-main',
      label: '例 图 3.12 与图 3.13 的一边之差',
      text: '图 3.12 有 6 条边，$d(v_1)=d(v_2)=d(v_4)=d(v_5)=2$、$d(v_3)=4$。路线 $v_1 \\xrightarrow{e_1} v_2 \\xrightarrow{e_2} v_3 \\xrightarrow{e_3} v_4 \\xrightarrow{e_4} v_5$ 是一条**哈密尔顿路**，因为它把 5 个顶点各走了一次。但要闭合成圈，必须从 $v_5$ 回到 $v_1$——而图 3.12 里没有 $v_1$–$v_5$ 这条边，所以它**不是哈密尔顿图**。图 3.13 只多了一条底部水平边 $e_7=\\{v_1,v_5\\}$，$v_1, v_2, v_3, v_4, v_5, v_1$ 就成了哈密尔顿圈，$d(v_1)$、$d(v_5)$ 也各从 2 变成 3。顺带一提：图 3.13 因此含欧拉迹（奇度顶点恰为 $v_1$、$v_5$），但**不是欧拉图**；而它的 Ore 条件与 Dirac 条件都不成立，说明充分条件并不必要。',
      source: { tag: 'textbook', page: 44, bookRef: '例（图 3.12 / 图 3.13）' },
      graph: G313,
      marks: {
        vertices: { v1: ['source'] },
        edges: {
          'v2-v1': ['path'],
          'v2-v3': ['path'],
          'v3-v4': ['path'],
          'v4-v5': ['path'],
          'v1-v5': ['path'],
        },
      },
    },
    {
      kind: 'heading',
      level: 3,
      text: '本节自测',
      anchor: 'sec-3-4-ex',
    },
    {
      kind: 'exercise',
      exercise: {
        id: 'ex-3-4-a',
        kind: 'understand',
        level: 1,
        multi: true,
        prompt: '关于哈密尔顿图与它的判定条件，下列说法哪些正确？（多选）',
        options: [
          {
            text: '哈密尔顿图一定没有割点',
            correct: true,
            explain:
              '正确。删掉任一顶点 $v$ 后，哈密尔顿圈去掉 $v$ 仍是一条经过其余全部顶点的路，所以剩余图仍然连通。',
          },
          {
            text: '图 3.13 满足 Ore 条件',
            correct: false,
            explain:
              '不正确。图 3.13 的最小度是 2（$\\delta=2<2.5$），Dirac 条件不成立；Ore 条件同样不成立——$v_2$ 与 $v_4$ 不相邻，而 $d(v_2)+d(v_4)=2+2=4<5=n$。',
          },
          {
            text: '满足 Ore 条件的图一定是哈密尔顿图',
            correct: true,
            explain: '正确。这是定理 3.10（Ore 条件）的结论，属于充分条件。',
          },
          {
            text: '不满足 Ore 条件的图一定不是哈密尔顿图',
            correct: false,
            explain:
              '不正确。Ore 条件只是充分条件。图 3.13 与 $C_5$ 都是哈密尔顿图，但都不满足 Ore 条件。',
          },
        ],
        hints: ['先分清「充分」和「必要」：充分条件不成立时，结论可以成立也可以不成立。', '图 3.13 的最小度是 2，$n=5$，所以 $2 < 5/2$，Dirac 条件不成立。'],
        solution:
          '正确的是第 1 条和第 3 条。第 2 条错在把图 3.13 当成了满足 Ore 条件的图（它既不满足 Dirac 也不满足 Ore，脚本已核对）；第 4 条错在把充分条件当成了必要条件。',
        source: { tag: 'original' },
      },
    },
    {
      kind: 'exercise',
      exercise: {
        id: 'ex-3-4-b',
        kind: 'derive',
        level: 2,
        prompt: '在完全二分图 $K_{2,3}$（下图）中，删去顶点 1 和顶点 2，剩下几个连通分支？请输入一个整数。',
        graph: G_K23,
        validator: 'components-after-delete',
        validatorParams: { delete: ['1', '2'] },
        hints: ['$K_{2,3}$ 中顶点 1、2 与 3、4、5 都相邻，删掉 1、2 之后还剩哪些边？', '顶点 3、4、5 之间本来有边吗？'],
        solution:
          '删掉 1 和 2 之后，只剩顶点 3、4、5，且它们之间没有任何边，所以是 3 个连通分支（三个孤立点）。3 > 2 = $|V\'|$，由定理 3.9 判定 $K_{2,3}$ 不是哈密尔顿图。',
        source: { tag: 'original' },
      },
    },
    {
      kind: 'exercise',
      exercise: {
        id: 'ex-3-4-c',
        kind: 'transfer',
        level: 3,
        multi: true,
        prompt: '把下面四条「度数条件」逐一判断：哪几条足以保证图含哈密尔顿圈？（多选）',
        options: [
          {
            text: '所有顶点的度都 ≥ 2',
            correct: false,
            explain:
              '不正确。「领结图」每个顶点的度都 ≥ 2（$d(3)=4$，其余为 2），但它没有哈密尔顿圈：顶点 3 是割点，而哈密尔顿图不可能有割点。',
          },
          {
            text: '所有顶点的度都 ≥ n/2（n ≥ 3）',
            correct: true,
            explain: '正确。这是推论 3.3（Dirac 条件）。',
          },
          {
            text: '含欧拉回路',
            correct: false,
            explain: '不正确。「领结图」度全为偶，含欧拉回路，却没有哈密尔顿圈（思考题 3.49）。',
          },
          {
            text: '任意两个不相邻顶点的度数之和都 ≥ n（n ≥ 3）',
            correct: true,
            explain: '正确。这是定理 3.10（Ore 条件）。',
          },
        ],
        hints: ['「度 ≥ 2」只保证每个顶点都在某个圈上，不保证有一个圈装下全部顶点。', '把「领结图」拿出来当反例：它同时否掉了第 1 条和第 3 条。'],
        solution:
          '正确的是第 2 条和第 4 条，分别对应推论 3.3 与定理 3.10。「度 ≥ 2」和「含欧拉回路」都不够：领结图的度全 ≥ 2 且含欧拉回路，却没有哈密尔顿圈。',
        source: { tag: 'original' },
      },
    },
    {
      kind: 'heading',
      level: 3,
      text: '复习卡',
      anchor: 'sec-3-4-cards',
    },
    {
      kind: 'cards',
      cards: [
        {
          id: 'card-3-4-1',
          front: '哈密尔顿图有哪些「一票否决」的必要条件？',
          back: '① 定理 3.9：对任意非空真子集 $V\'$，$G-V\'$ 的连通分支数 ≤ $|V\'|$。② 哈密尔顿图一定连通、没有割点、没有割边（思考题 3.48）。',
          oneLine: '删掉 $|V\'|$ 个顶点最多断成 $|V\'|$ 块，否则一定不是哈密尔顿图。',
          tags: ['哈密尔顿图', '定理 3.9', '必要条件'],
        },
        {
          id: 'card-3-4-2',
          front: 'Ore 条件与 Dirac 条件分别是什么？',
          back: '定理 3.10（Ore）：$n\\ge 3$ 且任意不相邻 $u,v$ 满足 $d(u)+d(v)\\ge n$ ⇒ 哈密尔顿图。推论 3.3（Dirac）：$n\\ge 3$ 且 $\\delta(G)\\ge n/2$ ⇒ 哈密尔顿图。',
          oneLine: '度数足够大就一定有哈密尔顿圈，但反过来不成立。',
          tags: ['Ore', 'Dirac', '充分条件'],
        },
        {
          id: 'card-3-4-3',
          front: '欧拉图和哈密尔顿图互相蕴含吗？',
          back: '都不蕴含。领结图是欧拉图但不是哈密尔顿图；图 3.13 是哈密尔顿图但不是欧拉图（$d(v_1)=d(v_5)=3$ 为奇）。',
          oneLine: '「走遍每条边」和「走遍每个顶点」是两件互不相干的事。',
          tags: ['欧拉图', '哈密尔顿图', '易错'],
        },
      ],
    },
    {
      kind: 'heading',
      level: 3,
      text: '本章速查表',
      anchor: 'sec-3-4-cheat',
    },
    {
      kind: 'cheatsheet',
      rows: [
        {
          item: '圈 / 闭迹 / 闭路线',
          condition: '闭路线：回到起点；闭迹：边不重复；圈：顶点不重复（除首尾）',
          pitfall: '「闭迹一定是圈」是错的：图 3.2(b) 有长 8 的闭迹但重复经过 $v_6$',
        },
        {
          item: '割边',
          condition: '定理 3.1：$e$ 是割边 ⟺ $e$ 不在任何圈中',
          algorithm: 'DFSCV（2.2.2 节）',
          complexity: '$O(n+m)$',
          pitfall: '把顶点版本「割点 ⟺ 不在任何圈中」套上去是错的：领结图的顶点 3 就是反例',
        },
        {
          item: '树',
          condition: '定理 3.2：连通且 $\\varepsilon(G)=\\nu(G)-1$（等价于连通且不含圈等 6 条）',
          algorithm: '一趟 DFS 数分支 + 比较边数',
          complexity: '$O(n+m)$',
          pitfall: '$m=n-1$ 单独不够：三角形加孤立点满足它却不连通',
        },
        {
          item: '二分图',
          condition: '定理 3.3：非平凡图是二分图 ⟺ 不含奇圈',
          algorithm: 'DFSBpt（算法 3.1）',
          complexity: '$O(n+m)$',
          pitfall: '「非平凡」不能丢；本站实验用 BFS 染色，找到的奇圈可能与教材图 3.7 不同',
        },
        {
          item: '欧拉回路',
          condition: '定理 3.5：非空连通且没有奇度顶点',
          algorithm: '希尔霍尔策（算法 3.3）',
          complexity: '$O(n+m)$',
          pitfall: '「连通」不能丢：两个不相交的三角形度全为偶却没有欧拉回路',
        },
        {
          item: '欧拉迹',
          condition: '推论 3.1：非空连通且至多 2 个奇度顶点',
          algorithm: '弗勒里（算法 3.2）/ 希尔霍尔策（算法 3.3）',
          complexity: '$O(n+m(n+m))$ / $O(n+m)$',
          pitfall: '弗勒里每轮都要**重新**求剩余图的割边；希尔霍尔策只需要拼接闭迹，快得多',
        },
        {
          item: '哈密尔顿图（必要条件）',
          condition: '定理 3.9：对任意非空真子集 $V\'$，$G-V\'$ 至多 $|V\'|$ 个连通分支',
          pitfall: '只能一票否决；7 个顶点 9 条边的 $G^*$ 满足它却不是哈密尔顿图',
        },
        {
          item: '哈密尔顿图（充分条件）',
          condition: '定理 3.10（Ore）：$n\\ge 3$ 且不相邻顶点度数和 $\\ge n$；推论 3.3（Dirac）：$\\delta(G)\\ge n/2$',
          pitfall: '充分不必要：$C_5$ 与图 3.13 都是哈密尔顿图却不满足',
        },
        {
          item: '欧拉图 vs 哈密尔顿图',
          condition: '互不蕴含',
          pitfall: '领结图是欧拉图不是哈密尔顿图；图 3.13 是哈密尔顿图不是欧拉图',
        },
      ],
    },
  ],
  labs: ['lab-3-4-ham', 'lab-3-4-cond', 'lab-3-4-eulerham'],
  exercises: ['ex-3-4-a', 'ex-3-4-b', 'ex-3-4-c'],
  cards: ['card-3-4-1', 'card-3-4-2', 'card-3-4-3'],
  requires: ['sec-3-1', 'sec-3-3'],
  usedBy: [],
  terms: [
    { zh: '哈密尔顿路', en: 'Hamiltonian path' },
    { zh: '哈密尔顿圈', en: 'Hamiltonian cycle' },
    { zh: '哈密尔顿图', en: 'Hamiltonian graph' },
    { zh: 'Ore 条件', en: 'Ore condition', aliases: ['定理 3.10'] },
    { zh: 'Dirac 条件', en: 'Dirac condition', aliases: ['推论 3.3'] },
    { zh: 'NPC', en: 'NP-complete' },
  ],
};

// ================================================================ 章节导出

export const ch03: Chapter = {
  number: 3,
  title: '圈和遍历',
  page: 30,
  sections: [sec31, sec32, sec33, sec34],
  cheatsheet: [
    {
      item: '圈 / 闭迹 / 闭路线',
      condition: '闭路线：回到起点；闭迹：边不重复；圈：顶点不重复（除首尾）',
      pitfall: '「闭迹一定是圈」是错的：图 3.2(b) 有长 8 的闭迹但重复经过 $v_6$',
    },
    {
      item: '割边',
      condition: '定理 3.1：$e$ 是割边 ⟺ $e$ 不在任何圈中',
      algorithm: 'DFSCV（2.2.2 节）',
      complexity: '$O(n+m)$',
      pitfall: '把顶点版本「割点 ⟺ 不在任何圈中」套上去是错的：领结图的顶点 3 就是反例',
    },
    {
      item: '树',
      condition: '定理 3.2：连通且 $\\varepsilon(G)=\\nu(G)-1$（等价于连通且不含圈等 6 条）',
      algorithm: '一趟 DFS 数分支 + 比较边数',
      complexity: '$O(n+m)$',
      pitfall: '$m=n-1$ 单独不够：三角形加孤立点满足它却不连通',
    },
    {
      item: '二分图',
      condition: '定理 3.3：非平凡图是二分图 ⟺ 不含奇圈',
      algorithm: 'DFSBpt（算法 3.1）',
      complexity: '$O(n+m)$',
      pitfall: '「非平凡」不能丢；本站实验用 BFS 染色，找到的奇圈可能与教材图 3.7 不同',
    },
    {
      item: '欧拉回路',
      condition: '定理 3.5：非空连通且没有奇度顶点',
      algorithm: '希尔霍尔策（算法 3.3）',
      complexity: '$O(n+m)$',
      pitfall: '「连通」不能丢：两个不相交的三角形度全为偶却没有欧拉回路',
    },
    {
      item: '欧拉迹',
      condition: '推论 3.1：非空连通且至多 2 个奇度顶点',
      algorithm: '弗勒里（算法 3.2）/ 希尔霍尔策（算法 3.3）',
      complexity: '$O(n+m(n+m))$ / $O(n+m)$',
      pitfall: '弗勒里每轮都要**重新**求剩余图的割边；希尔霍尔策只需要拼接闭迹，快得多',
    },
    {
      item: '哈密尔顿图（必要条件）',
      condition: '定理 3.9：对任意非空真子集 $V\'$，$G-V\'$ 至多 $|V\'|$ 个连通分支',
      pitfall: '只能一票否决；7 个顶点 9 条边的 $G^*$ 满足它却不是哈密尔顿图',
    },
    {
      item: '哈密尔顿图（充分条件）',
      condition: '定理 3.10（Ore）：$n\\ge 3$ 且不相邻顶点度数和 $\\ge n$；推论 3.3（Dirac）：$\\delta(G)\\ge n/2$',
      pitfall: '充分不必要：$C_5$ 与图 3.13 都是哈密尔顿图却不满足',
    },
    {
      item: '欧拉图 vs 哈密尔顿图',
      condition: '互不蕴含',
      pitfall: '领结图是欧拉图不是哈密尔顿图；图 3.13 是哈密尔顿图不是欧拉图',
    },
  ],
};
