// 第 1 章：图的基本概念（教材印刷页 1–11）。
// 内容来源：materials/notes/01-ch1-p1-11.md（唯一事实来源）。
// 本范围（印刷页 1–11）内没有勘误条目（勘误表最早一条在印刷页 15），故无 errata 块。
import type { Chapter, CheatRow, GraphSpec, Section } from './types';

// =====================================================================
// 图：全部用 GraphSpec 重绘（viewBox 0 0 800 560，顶点半径 22，边不穿过无关顶点）。
// 坐标与度数、矩阵、子图关系、图运算均已用 materials/scratch/verify_ch1.mjs 验算。
// =====================================================================

/** 图 1.1（b）：柯尼斯堡七桥图。含两对重边（v1–v2、v2–v3），不是简单图。 */
export const G_KONIGSBERG: GraphSpec = {
  vertices: [
    { label: 'v1', x: 360, y: 110 },
    { label: 'v2', x: 200, y: 280 },
    { label: 'v3', x: 200, y: 450 },
    { label: 'v4', x: 600, y: 280 },
  ],
  edges: [
    { u: 'v1', v: 'v2' }, // e1
    { u: 'v1', v: 'v2' }, // e2（与 e1 重边）
    { u: 'v2', v: 'v3' }, // e3
    { u: 'v2', v: 'v3' }, // e4（与 e3 重边）
    { u: 'v1', v: 'v4' }, // e5
    { u: 'v2', v: 'v4' }, // e6
    { u: 'v3', v: 'v4' }, // e7
  ],
};

/** 图 1.2：含自环 e2 = (v2, v2) 的图。d(v2) = 1 + 2 = 3。 */
export const G_LOOP: GraphSpec = {
  vertices: [
    { label: 'v1', x: 240, y: 400 },
    { label: 'v2', x: 520, y: 220 },
  ],
  edges: [
    { u: 'v1', v: 'v2' }, // e1
    { u: 'v2', v: 'v2' }, // e2（自环）
  ],
};

/** 图 1.3：简单图，4 阶 5 条边，度序列 3,3,2,2，Δ=3，δ=2。 */
export const G_SIMPLE: GraphSpec = {
  vertices: [
    { label: 'v1', x: 380, y: 110 },
    { label: 'v2', x: 200, y: 280 },
    { label: 'v3', x: 200, y: 450 },
    { label: 'v4', x: 600, y: 280 },
  ],
  edges: [
    { u: 'v1', v: 'v2' }, // e1
    { u: 'v2', v: 'v3' }, // e2
    { u: 'v1', v: 'v4' }, // e3
    { u: 'v2', v: 'v4' }, // e4
    { u: 'v3', v: 'v4' }, // e5
  ],
};

/** 图 1.4：完全图 K4（也是 3 正则图）。 */
export const G_K4: GraphSpec = {
  vertices: [
    { label: 'v1', x: 380, y: 110 },
    { label: 'v2', x: 200, y: 280 },
    { label: 'v3', x: 200, y: 450 },
    { label: 'v4', x: 600, y: 280 },
  ],
  edges: [
    { u: 'v1', v: 'v2' }, // e1
    { u: 'v2', v: 'v3' }, // e2
    { u: 'v1', v: 'v4' }, // e3
    { u: 'v2', v: 'v4' }, // e4
    { u: 'v3', v: 'v4' }, // e5
    { u: 'v1', v: 'v3' }, // e6
  ],
};

/** 图 1.5（a）：图 1.1（b）的生成子图 = 边导出子图 G[{e2,e3,e4,e5,e6}] = G − {e1,e7}。 */
export const G_SUB_A: GraphSpec = {
  vertices: [
    { label: 'v1', x: 380, y: 110 },
    { label: 'v2', x: 200, y: 280 },
    { label: 'v3', x: 200, y: 450 },
    { label: 'v4', x: 600, y: 280 },
  ],
  edges: [
    { u: 'v1', v: 'v2' }, // e2
    { u: 'v2', v: 'v3' }, // e3
    { u: 'v2', v: 'v3' }, // e4
    { u: 'v1', v: 'v4' }, // e5
    { u: 'v2', v: 'v4' }, // e6
  ],
};

/** 图 1.5（b）：点导出子图 G[{v2,v3,v4}] = 边导出子图 G[{e3,e4,e6,e7}] = G − v1。 */
export const G_SUB_B: GraphSpec = {
  vertices: [
    { label: 'v2', x: 200, y: 220 },
    { label: 'v3', x: 200, y: 440 },
    { label: 'v4', x: 600, y: 300 },
  ],
  edges: [
    { u: 'v2', v: 'v3' }, // e3
    { u: 'v2', v: 'v3' }, // e4
    { u: 'v2', v: 'v4' }, // e6
    { u: 'v3', v: 'v4' }, // e7
  ],
};

/** 图 1.5（c）：边导出子图 G[{e3,e4,e6}]，不是生成子图，也不是点导出子图。 */
export const G_SUB_C: GraphSpec = {
  vertices: [
    { label: 'v2', x: 200, y: 220 },
    { label: 'v3', x: 200, y: 440 },
    { label: 'v4', x: 600, y: 300 },
  ],
  edges: [
    { u: 'v2', v: 'v3' }, // e3
    { u: 'v2', v: 'v3' }, // e4
    { u: 'v2', v: 'v4' }, // e6
  ],
};

/** 图 1.7：图 1.3 的补图，只含一条边 v1–v3（教材标作 e6）。 */
export const G_COMP: GraphSpec = {
  vertices: [
    { label: 'v1', x: 600, y: 130 },
    { label: 'v2', x: 200, y: 280 },
    { label: 'v4', x: 600, y: 280 },
    { label: 'v3', x: 200, y: 450 },
  ],
  edges: [{ u: 'v1', v: 'v3' }],
};

/** 图 1.8：自补图，4 阶 3 条边（路 v3–v2–v1–v4）。 */
export const G_SC: GraphSpec = {
  vertices: [
    { label: 'v1', x: 380, y: 110 },
    { label: 'v2', x: 200, y: 280 },
    { label: 'v3', x: 200, y: 450 },
    { label: 'v4', x: 600, y: 280 },
  ],
  edges: [
    { u: 'v1', v: 'v2' }, // e1
    { u: 'v2', v: 'v3' }, // e2
    { u: 'v1', v: 'v4' }, // e3
  ],
};

/** 图 1.9（a）：图 G，2 个顶点 1 条边。 */
export const G_JOIN_A: GraphSpec = {
  vertices: [
    { label: 'v1', x: 250, y: 180 },
    { label: 'v2', x: 550, y: 180 },
  ],
  edges: [{ u: 'v1', v: 'v2' }],
};

/** 图 1.9（b）：图 H，3 个顶点 2 条边。 */
export const G_JOIN_B: GraphSpec = {
  vertices: [
    { label: 'v3', x: 250, y: 400 },
    { label: 'v4', x: 400, y: 400 },
    { label: 'v5', x: 550, y: 400 },
  ],
  edges: [
    { u: 'v3', v: 'v4' },
    { u: 'v4', v: 'v5' },
  ],
};

/** 图 1.9（c）：G ∨ H，5 个顶点 9 条边。 */
export const G_JOIN: GraphSpec = {
  vertices: [
    { label: 'v1', x: 250, y: 180 },
    { label: 'v2', x: 550, y: 180 },
    { label: 'v3', x: 250, y: 400 },
    { label: 'v4', x: 400, y: 400 },
    { label: 'v5', x: 550, y: 400 },
  ],
  edges: [
    { u: 'v1', v: 'v2' },
    { u: 'v3', v: 'v4' },
    { u: 'v4', v: 'v5' },
    { u: 'v1', v: 'v3' },
    { u: 'v1', v: 'v4' },
    { u: 'v1', v: 'v5' },
    { u: 'v2', v: 'v3' },
    { u: 'v2', v: 'v4' },
    { u: 'v2', v: 'v5' },
  ],
};

/** 1.1 练习用图（原创）：含一对重边 a–b 和一个自环 c–c。 */
const G_EX11: GraphSpec = {
  vertices: [
    { label: 'a', x: 180, y: 180 },
    { label: 'b', x: 420, y: 120 },
    { label: 'c', x: 620, y: 260 },
    { label: 'd', x: 400, y: 430 },
  ],
  edges: [
    { u: 'a', v: 'b' },
    { u: 'a', v: 'b' },
    { u: 'b', v: 'c' },
    { u: 'c', v: 'c' },
    { u: 'c', v: 'd' },
    { u: 'd', v: 'a' },
  ],
};

/** 1.2 练习用图（原创）：两个自环 b–b、c–c。 */
const G_EX12: GraphSpec = {
  vertices: [
    { label: 'a', x: 240, y: 320 },
    { label: 'b', x: 400, y: 180 },
    { label: 'c', x: 560, y: 320 },
  ],
  edges: [
    { u: 'a', v: 'b' },
    { u: 'b', v: 'b' },
    { u: 'b', v: 'c' },
    { u: 'c', v: 'c' },
    { u: 'a', v: 'c' },
  ],
};

/** 1.3 练习用图（原创）：5 阶 7 条边的简单图。 */
const G_EX13: GraphSpec = {
  vertices: [
    { label: '1', x: 150, y: 200 },
    { label: '2', x: 400, y: 90 },
    { label: '3', x: 650, y: 200 },
    { label: '4', x: 550, y: 430 },
    { label: '5', x: 250, y: 430 },
  ],
  edges: [
    { u: '1', v: '2' },
    { u: '1', v: '3' },
    { u: '2', v: '3' },
    { u: '3', v: '4' },
    { u: '4', v: '5' },
    { u: '1', v: '5' },
    { u: '2', v: '5' },
  ],
};

/** 1.4 练习用图（原创）：5 阶路 P5，4 条边。 */
const G_EX14: GraphSpec = {
  vertices: [
    { label: '1', x: 120, y: 280 },
    { label: '2', x: 260, y: 200 },
    { label: '3', x: 400, y: 280 },
    { label: '4', x: 540, y: 200 },
    { label: '5', x: 680, y: 280 },
  ],
  edges: [
    { u: '1', v: '2' },
    { u: '2', v: '3' },
    { u: '3', v: '4' },
    { u: '4', v: '5' },
  ],
};

/** 1.3 同构练习用图 G（原创）：三角形 1-2-3 再挂一个叶子 4。 */
const G_ISO_G: GraphSpec = {
  vertices: [
    { label: '1', x: 200, y: 180 },
    { label: '2', x: 560, y: 180 },
    { label: '3', x: 380, y: 380 },
    { label: '4', x: 200, y: 440 },
  ],
  edges: [
    { u: '1', v: '2' },
    { u: '2', v: '3' },
    { u: '3', v: '1' },
    { u: '3', v: '4' },
  ],
};

/** 1.3 实验用图（原创）：5 阶 6 条边的简单图，用来圈子图。 */
const G_LAB13: GraphSpec = {
  vertices: [
    { label: '1', x: 200, y: 150 },
    { label: '2', x: 400, y: 90 },
    { label: '3', x: 600, y: 200 },
    { label: '4', x: 450, y: 400 },
    { label: '5', x: 200, y: 420 },
  ],
  edges: [
    { u: '1', v: '2' },
    { u: '1', v: '3' },
    { u: '2', v: '3' },
    { u: '3', v: '4' },
    { u: '4', v: '5' },
    { u: '1', v: '4' },
  ],
};

/** 思考题 1.18 的反例用图（原创）：星形 K1,2。 */
const G_STAR: GraphSpec = {
  vertices: [
    { label: 'a', x: 400, y: 300 },
    { label: 'b', x: 200, y: 150 },
    { label: 'c', x: 600, y: 150 },
  ],
  edges: [
    { u: 'a', v: 'b' },
    { u: 'a', v: 'c' },
  ],
};

const ALLOWED_ALL = {
  selfLoops: true,
  multiEdges: true,
  negativeWeights: false,
  disconnected: true,
};

const ALLOWED_SIMPLE = {
  selfLoops: false,
  multiEdges: false,
  negativeWeights: false,
  disconnected: true,
};

// =====================================================================
// 1.1 图的定义（印刷页 2）
// =====================================================================

const sec11: Section = {
  id: 'sec-1-1',
  chapter: 1,
  number: '1.1',
  title: '图的定义',
  page: 2,
  opening:
    '欧拉把柯尼斯堡的 4 片陆地画成 4 个圆圈、把 7 座桥画成 7 条线，答案就藏在「每个圆圈连了几条线」里。先动手连边、猜度数，再看定义。',
  blocks: [
    {
      kind: 'callout',
      tone: 'tip',
      title: '考点速览',
      items: [
        '度数怎么数：自环按 2 次计（两个端点是同一个顶点），重边逐条各计 1 次；数完立刻用 [[thm-1-1|定理 1.1]] $\\sum_{v\\in V}d(v)=2\\epsilon(G)$ 验算，对不上就是数错了。',
        '判一组度数能不能实现：先看 [[cor-1-1|推论 1.1]]「度为奇数的顶点有偶数个」与「度数之和必须是偶数」；5,3,3,2,2 与 3,3,3,2,2 的奇度顶点都是 3 个，直接判不可能。',
        '简单图只有一条判据：无自环且无重边；[[thm-1-1-bound|补充定理 A]] 给出 $n$ 阶简单图 $\\epsilon(G)\\le\\binom{n}{2}$，取等当且仅当 $G=K_n$（$K_n$ 有 $\\frac{n(n-1)}{2}$ 条边，且是 $(n-1)$ 正则图）。',
        '四个「空」字辈别混：阶为 0 才是零图，边数为 0 是空图，阶为 1 的空图是平凡图，度为 0 的顶点是孤立点；零图一定是空图，反之不然。',
        '度序列按非增排列，最大值是 $\\Delta(G)$、最小值是 $\\delta(G)$；$\\Delta(G)=\\delta(G)=r$ 就是 $r$ 正则图，此时 $\\epsilon(G)=nr/2$，所以 $n$ 与 $r$ 不能同时为奇数。',
        '易错：「相邻」只在顶点—顶点或边—边之间说，「关联」只在顶点—边之间说，不能写「顶点 $v_1$ 与边 $e_1$ 相邻」。',
        '易错：完全图的前提是简单图——含自环或重边的图即使「每对顶点之间都有边」也不是完全图。',
        '易错：度序列相同不代表同构（$C_6$ 与 $2K_3$ 的度序列都是 $2,2,2,2,2,2$），判同构见 [[sec-1-3#def-isomorphism|1.3 同构]]。',
      ],
    },
    {
      kind: 'p',
      text: '**先动手，再看定义。** 柯尼斯堡七桥问题的答案是「走不通」，而欧拉的理由只有一句：每片陆地关联的桥的数量都是奇数。要把这句话变成可以计算的东西，第一步就是数「每个顶点连了几条边」。下面这张图是教材的图 1.3（4 个顶点、5 条边的简单图）。请先做三件事：① 猜每个顶点的度；② 加一条边 $v_1\\text{–}v_3$，猜所有顶点的度之和怎么变；③ 再给 $v_1$ 加一个自环，猜度之和又怎么变。',
      source: { tag: 'supplement' },
    },
    {
      kind: 'callout',
      tone: 'tip',
      title: '本节路线',
      text: '① 画边猜度数 → ② 图、顶点、边、端点、关联、相邻 → ③ 重边、自环与简单图 → ④ 阶、边数、度、度序列、正则图 → ⑤ 定理 1.1（握手定理）与推论 1.1 → ⑥ 回到七桥问题验证欧拉的结论 → ⑦ 自测与复习。',
    },
    {
      kind: 'lab',
      lab: {
        id: 'lab-1-1-degree',
        kind: 'custom',
        title: '① 先猜：每个顶点的度是多少',
        question:
          '先别看度数表，凭直觉回答：① 图 1.3 的四个顶点 $v_1,v_2,v_3,v_4$ 的度分别是多少？② 加一条边 $v_1\\text{–}v_3$ 之后，所有顶点的度之和变成多少？③ 再在 $v_1$ 上加一个自环，度之和又变成多少？（自环按 2 次计。）每改一步都先写下预测，再对照度数表。',
        graph: G_SIMPLE,
        allowed: ALLOWED_ALL,
        params: { component: 'graph-basics', view: 'degree' },
        source: { tag: 'original' },
      },
    },
    {
      kind: 'heading',
      level: 3,
      text: '图、顶点、边',
      anchor: 'sec-1-1-def',
    },
    {
      kind: 'p',
      text: '我们通过例子已看到，图由顶点和边组成。因此，**图**（graph）的一种简单数学表示是一个二元组，记作 $G=\\langle V,E\\rangle$：$V$ 是**顶点**（vertex）的有限集合，顶点又称**结点**（node）；$E$ 是**边**（edge）的有限集合，$E$ 中的每条边是一个无序对，由 $V$ 中的两个顶点组成。',
      source: { tag: 'textbook', page: 2 },
    },
    {
      kind: 'definition',
      id: 'def-graph',
      label: '定义　图、顶点、边、端点、关联与相邻',
      text: '图 $G=\\langle V,E\\rangle$ 中，若边 $e=(v_i,v_j)$，则 $v_i$、$v_j$ 称作 $e$ 的两个**端点**（endpoint）。边和它的端点互相**关联**（incident）。一条边的两个端点称作**相邻**（adjacent），它们互为**邻点**（neighbor）；有公共端点的两条边也称作相邻。以图 1.1（b）为例：$e_1=(v_1,v_2)$ 关联 $v_1$ 和 $v_2$；$v_1$ 与 $v_2$ 相邻、互为邻点；$e_1=(v_1,v_2)$ 与 $e_5=(v_1,v_4)$ 有公共端点 $v_1$，所以这两条边相邻。',
      counterexample:
        '「相邻」与「关联」不能混用：**相邻**只发生在「顶点—顶点」或「边—边」之间，**关联**只发生在「顶点—边」之间。不能说「顶点 $v_1$ 与边 $e_1$ 相邻」，它们是关联关系。另外，$v_1$ 与 $v_2$ 相邻，但 $v_2$ 与 $v_4$ 不相邻（它们之间没有边）。',
      source: { tag: 'textbook', page: 2 },
    },
    {
      kind: 'p',
      text: '教材的课外阅读指出：若把每个无序对 $(v_i,v_j)$ 改写成两个有序对 $\\langle v_i,v_j\\rangle$ 和 $\\langle v_j,v_i\\rangle$，那么边集就是定义在顶点集上的一个具有对称性的二元关系——顶点间的相邻关系。记号上要注意区分：二元组（图、有序对）用尖括号 $\\langle\\cdot,\\cdot\\rangle$，**无序对**（即边）用圆括号 $(v_i,v_j)$，集合用花括号。',
      source: { tag: 'textbook', page: 2 },
    },
    {
      kind: 'p',
      text: '重边给上面这种简单表示带来了麻烦：在图 1.1（b）中，$e_1$ 和 $e_2$ 是相同的无序对 $(v_1,v_2)$，但边集 $E$ 作为一个**集合**不允许含有重复的无序对。为了表示重边，需要扩展图的数学表示，把边集 $E$ 定义为一个**多重集**（multiset）。多重集与集合的区别只有一条：允许元素重复出现。',
      source: { tag: 'textbook', page: 2 },
    },
    {
      kind: 'definition',
      id: 'def-multi-loop',
      label: '定义　重边、自环与简单图',
      text: '端点完全相同的两条边称作**重边**（multiple edges），又称**平行边**（parallel edges）。若一条边的两个端点是同一个顶点，则这种边称作**自环**（loop）。不含自环和重边的图称作**简单图**（simple graph）。',
      counterexample:
        '「没有重边」不等于「简单图」。图 1.2 没有重边，但它有自环 $e_2$，所以不是简单图；图 1.1（b）没有自环，但它有重边 $e_1,e_2$，同样不是简单图；图 1.3 两者都没有，才是简单图。',
      source: { tag: 'textbook', page: 2 },
    },
    {
      kind: 'figure',
      id: 'fig-1-2',
      caption: '图 1.2　含自环 $e_2$ 的图：$V=\\{v_1,v_2\\}$，$E=\\{e_1,e_2\\}$，其中 $e_2=(v_2,v_2)$',
      source: { tag: 'textbook', page: 3 },
      graph: G_LOOP,
      note: '教材把自环画在 $v_2$ 的左上方，本站画布统一把自环画在顶点左上方。该图含自环，**不是简单图**；$d(v_2)=3$（$e_1$ 计 1 次，自环 $e_2$ 按 2 次计）。',
    },
    {
      kind: 'figure',
      id: 'fig-1-3',
      caption: '图 1.3　简单图：$V=\\{v_1,v_2,v_3,v_4\\}$，$E=\\{e_1,\\dots,e_5\\}$',
      source: { tag: 'textbook', page: 3 },
      graph: G_SIMPLE,
      note: '边的对应关系：$e_1=(v_1,v_2)$、$e_2=(v_2,v_3)$、$e_3=(v_1,v_4)$、$e_4=(v_2,v_4)$、$e_5=(v_3,v_4)$。度序列为 $3,3,2,2$，$\\Delta(G)=3$，$\\delta(G)=2$。',
    },
    {
      kind: 'heading',
      level: 3,
      text: '阶、边数、度与度序列',
      anchor: 'sec-1-1-order',
    },
    {
      kind: 'definition',
      id: 'def-order-size',
      label: '定义　阶、边数、零图、空图与平凡图',
      text: '图 $G=\\langle V,E\\rangle$ 的顶点数量 $|V|$ 称作 $G$ 的**阶**（order），记作 $\\nu(G)$；阶为 0 的图称作**零图**（null graph），若无特殊说明，本书讨论的图都是非零图。$G$ 的边的数量 $|E|$ 称作 $G$ 的**边数**（size），记作 $\\epsilon(G)$；边数为 0 的图称作**空图**（empty graph），阶为 1 的空图称作**平凡图**（trivial graph）。例如图 1.1（b）有 $\\nu(G)=4$、$\\epsilon(G)=7$。',
      counterexample:
        '「零图」与「空图」只差一个字，含义却完全不同：**零图**说的是「一个顶点都没有」（阶为 0），**空图**说的是「一条边都没有」（边数为 0，顶点可以很多）。零图一定是空图，空图却不一定是零图——4 个互不相连的顶点构成 4 阶空图，它不是零图。阶为 1 的空图又叫平凡图。',
      source: { tag: 'textbook', page: 3 },
    },
    {
      kind: 'definition',
      id: 'def-complete-graph',
      label: '定义　完全图',
      text: '若一个简单图中的每对顶点都相邻，则这种简单图称作**完全图**（complete graph），阶为 $n$ 的完全图记作 $K_n$。例如图 1.4 是完全图 $K_4$。',
      counterexample:
        '完全图的前提是**简单图**：含自环或重边的图即使「每对顶点之间都有边」也不算完全图。$K_n$ 的每对顶点之间**恰好**一条边，所以它的边数是 $\\binom{n}{2}$，而不是「至少 $\\binom{n}{2}$」。',
      source: { tag: 'textbook', page: 3 },
    },
    {
      kind: 'figure',
      id: 'fig-1-4',
      caption: '图 1.4　完全图 $K_4$（同时是 3 正则图）',
      source: { tag: 'textbook', page: 3 },
      graph: G_K4,
      note: '教材把 $e_6=(v_1,v_3)$ 画成绕过 $v_2$ 左侧的大弧；本站画布只画直线段，$v_1\\text{–}v_3$ 的直线不会穿过 $v_2$。',
    },
    {
      kind: 'definition',
      id: 'def-degree',
      label: '定义　度与孤立点',
      text: '顶点 $v$ 关联的边的数量称作 $v$ 的**度**（degree），记作 $d(v)$；特别地，关联的每个自环按 2 次计数。度为零的顶点称作**孤立点**（isolated vertex）。例如在图 1.1（b）中 $d(v_1)=3$，在图 1.2 中 $d(v_2)=3$。',
      counterexample:
        '度**不是**「关联的边的条数」这么简单：自环的两个端点是同一个顶点，必须按 2 次计。图 1.2 中 $v_2$ 只关联 2 条边（$e_1$ 与自环 $e_2$），但 $d(v_2)=1+2=3$；若把自环只算 1 次，$d(v_2)$ 会变成 2，握手定理在该图上立刻失效。',
      source: { tag: 'textbook', page: 3 },
    },
    {
      kind: 'definition',
      id: 'def-degree-sequence',
      label: '定义　度序列、最大度、最小度与正则图',
      text: '图 $G$ 中所有顶点的度组成的非增序列称作 $G$ 的**度序列**（degree sequence）。度序列中的最大值称作 $G$ 的**最大度**（maximum degree），记作 $\\Delta(G)$；最小值称作 $G$ 的**最小度**（minimum degree），记作 $\\delta(G)$。所有顶点的度都为 $r$ 的图称作 $r$ **正则图**（$r$-regular graph）。例如图 1.3 的度序列为 $3,3,2,2$，$\\Delta(G)=3$，$\\delta(G)=2$；图 1.4 的 $K_4$ 是 3 正则图。',
      counterexample:
        '度序列相同**不代表**两张图结构相同（详见 [[sec-1-3#def-isomorphism|同构]]）：六边形 $C_6$ 与两个不相连的三角形 $2K_3$ 的度序列都是 $2,2,2,2,2,2$，但前者连通、后者有 2 个连通分支，它们并不同构。',
      source: { tag: 'textbook', page: 3 },
    },
    {
      kind: 'heading',
      level: 3,
      text: '定理 1.1（握手定理）与推论 1.1',
      anchor: 'sec-1-1-handshake',
    },
    {
      kind: 'theorem',
      id: 'thm-1-1',
      label: '定理 1.1',
      problem: '不逐个数顶点，有没有一条公式直接算出整张图所有顶点的度之和？',
      statement:
        '对于任意一个图 $G=\\langle V,E\\rangle$，顶点集 $V$ 中所有顶点的度的和等于 $G$ 的边数的 2 倍：$\\sum_{v\\in V}d(v)=2\\cdot\\epsilon(G)$。',
      idea: '把「（边，端点）」这批对子数两遍：一遍按边数，每条边恰好贡献 2；一遍按顶点数，$v$ 贡献的次数正是 $d(v)$。两次数的是同一批对子。',
      proof: [
        {
          text: '把 $E$ 中每条边 $e$ 拆成它的两个端点；自环的两个端点是同一个顶点，因此同样贡献 2 次。',
          basis: '度的定义（关联的每个自环按 2 次计数）',
        },
        { text: '按边统计：每条边恰好贡献 2，总贡献为 $2\\cdot\\epsilon(G)$。', basis: '每条边恰有两个端点' },
        { text: '按顶点统计：顶点 $v$ 被数到的次数正是 $d(v)$，总贡献为 $\\sum_{v\\in V}d(v)$。', basis: '度的定义' },
        { text: '两种数法数的是同一批「（边，端点）」对，所以 $\\sum_{v\\in V}d(v)=2\\cdot\\epsilon(G)$。' },
      ],
      proofSource: { tag: 'supplement' },
      necessity:
        '这条等式对任意图都成立——包括含重边和自环的图。唯一的隐含前提是「自环按 2 次计」。若把自环只计 1 次，在图 1.2 上就会得到 $1+2=3\\ne 2\\times 2=4$。教材没有在本页给出证明，而是把它留作思考题 1.3。',
      source: { tag: 'textbook', page: 3, bookRef: '定理 1.1、式 (1.1)' },
    },
    {
      kind: 'theorem',
      id: 'cor-1-1',
      label: '推论 1.1',
      problem: '为什么不可能画出一张「恰好有 3 个奇度顶点」的图？',
      statement: '任意一个图中，度为奇数的顶点有偶数个。',
      idea: '所有顶点的度之和是偶数（定理 1.1），偶数度顶点的贡献也是偶数，剩下的奇数度顶点之和必须是偶数；而若干个奇数之和为偶数当且仅当奇数的个数是偶数。',
      proof: [
        { text: '记 $O=\\{v\\in V\\mid d(v)\\text{ 为奇数}\\}$，$P=V\\setminus O$ 为偶数度顶点集。', basis: '按度的奇偶把顶点分成两类' },
        { text: '由定理 1.1，$\\sum_{v\\in V}d(v)=2\\epsilon(G)$ 是偶数。', basis: '定理 1.1' },
        { text: '$\\sum_{v\\in P}d(v)$ 是偶数，所以 $\\sum_{v\\in O}d(v)$ 也是偶数（偶数减偶数）。' },
        { text: '$|O|$ 个奇数之和为偶数，当且仅当 $|O|$ 为偶数。故度为奇数的顶点有偶数个。', basis: '奇数个奇数之和为奇数' },
      ],
      proofSource: { tag: 'supplement' },
      necessity: '前提仍然是「自环按 2 次计」。若自环只计 1 次，度的奇偶性被改变，推论随之失效。',
      source: { tag: 'textbook', page: 3, bookRef: '推论 1.1' },
    },
    {
      kind: 'theorem',
      id: 'thm-1-1-bound',
      label: '补充定理 A（简单图边数的上界）',
      problem: '一张 $n$ 个顶点的简单图，最多能有多少条边？什么时候达到这个上界？',
      statement:
        '阶为 $n$ 的简单图 $G$ 满足 $\\epsilon(G)\\le\\binom{n}{2}$，且等号成立当且仅当 $G$ 是完全图 $K_n$。',
      idea: '简单图里每一对顶点之间最多一条边，而且没有自环，所以边数被「顶点对」的个数卡死；全部顶点对都连上时恰好就是 $K_n$。',
      proof: [
        { text: '简单图中，任意两个不同顶点之间最多有 1 条边，且没有自环，因此每条边唯一对应一个无序顶点对。', basis: '简单图的定义（无自环、无重边）' },
        { text: '$n$ 个顶点的无序对共有 $\\binom{n}{2}=\\frac{n(n-1)}{2}$ 个，所以 $\\epsilon(G)\\le\\binom{n}{2}$。', basis: '组合计数' },
        { text: '（⇐）若 $G=K_n$，则每对顶点之间恰有一条边，$\\epsilon(G)=\\binom{n}{2}$。', basis: '完全图的定义' },
        { text: '（⇒）若 $\\epsilon(G)=\\binom{n}{2}$，则每一对顶点之间都有一条边，且 $G$ 是简单图，故 $G=K_n$。', basis: '完全图的定义' },
      ],
      proofSource: { tag: 'supplement' },
      logicalForm: '充要',
      necessity:
        '去掉「简单」这个前提结论立刻失效：含重边时可以在同一对顶点之间加任意多条平行边，边数没有上界；含自环时每条自环也算一条边，同样突破上界。这也是教材思考题 1.1、1.2 的答案要点（$K_n$ 的边数为 $\\frac{n(n-1)}{2}$）。',
      source: { tag: 'supplement', page: 3, bookRef: '思考题 1.1、1.2 的补充解答' },
    },
    {
      kind: 'p',
      text: '顺手把几个思考题的要点也记下来（补充讲解）：**思考题 1.4**（阶至少为 2 的简单图中至少有两个顶点的度相等）用鸽巢原理即可——简单图里度的取值只有 $0,1,\\dots,n-1$，但 $0$ 与 $n-1$ 不可能同时出现（有度为 $n-1$ 的顶点时就没有孤立点），所以最多只有 $n-1$ 种取值，$n$ 个顶点里必有两个度相同。**思考题 1.7**（最大度等于最小度的图）就是正则图。**思考题 1.8**（阶为 $n$ 的 $r$ 正则图的边数）由定理 1.1 得 $\\epsilon(G)=nr/2$，所以 $n$ 与 $r$ 不能同时为奇数。',
      source: { tag: 'supplement', page: 4, bookRef: '思考题 1.4、1.7、1.8 的补充解答' },
    },
    {
      kind: 'lab',
      lab: {
        id: 'lab-1-1-konigsberg',
        kind: 'custom',
        title: '② 回到七桥：验证欧拉的结论',
        question:
          '欧拉注意到：一条符合条件的游走路线除起点和终点外，每进入一片陆地都必须随即离开，所以中途经过的陆地关联的桥数必须是偶数。请在这张七桥图上验证：① 四个顶点的度分别是多少？② 度之和是否等于 $2\\times 7$？③ 度为奇数的顶点有几个？由此你同意欧拉「路线不存在」的结论吗？（画布若把两条重边画成一条线，以题面给出的 7 条边为准。）',
        graph: G_KONIGSBERG,
        allowed: ALLOWED_ALL,
        params: { component: 'graph-basics', view: 'degree' },
        source: { tag: 'original' },
      },
    },
    {
      kind: 'example',
      id: 'ex-1-1-main',
      label: '例 1.1（原创：在图 1.3 上把概念走一遍）',
      text: '对图 1.3：$\\nu(G)=4$，$\\epsilon(G)=5$；$d(v_1)=2$、$d(v_2)=3$、$d(v_3)=2$、$d(v_4)=3$，度序列为 $3,3,2,2$，$\\Delta(G)=3$，$\\delta(G)=2$。图中奇度顶点是 $v_2$ 和 $v_4$，共 2 个，符合推论 1.1。用定理 1.1 验算：$\\sum d(v)=2+3+2+3=10=2\\times 5=2\\epsilon(G)$，两边一致。图 1.3 无自环、无重边，是简单图，但它不是完全图（缺 $v_1\\text{–}v_3$）。',
      graph: G_SIMPLE,
      marks: { vertices: { v2: ['odd'], v4: ['odd'], v1: ['even'], v3: ['even'] } },
      source: { tag: 'original' },
    },
    {
      kind: 'heading',
      level: 3,
      text: '教材思考题与练习（印刷页 3–4）',
      anchor: 'sec-1-1-book',
    },
    {
      kind: 'list',
      ordered: true,
      items: [
        '思考题 1.1（p3）：阶为 $n$ 的简单图的边数的上界是多少？',
        '思考题 1.2（p3）：完全图 $K_n$ 的边数是多少？',
        '思考题 1.3（p3，带难度标记「♦」）：证明定理 1.1 和推论 1.1。',
        '思考题 1.4（p4，带难度标记「◇♦」）：证明：阶至少为 2 的简单图中，至少有 2 个顶点的度相等。',
        '思考题 1.5（p4）：对阶至少为 2 的图 $G$，删除度最大的一个顶点及其关联的所有边后，$G$ 中顶点的度的平均值可能提高、不变还是降低？',
        '思考题 1.6（p4）：对阶至少为 2 的图 $G$，删除度最小的一个顶点及其关联的所有边后，平均度可能提高、不变还是降低？',
        '思考题 1.7（p4）：什么样的图的最大度和最小度相等？',
        '思考题 1.8（p4）：阶为 $n$ 的 $r$ 正则图的边数是多少？',
        '练习 1.1（p4）：5 位同学互相认识的情况（度序列分别为 5,3,3,2,2 / 3,3,3,2,2 / 4,3,2,1,0 / 4,3,3,2,2）是否可能存在？',
        '练习 1.2（p4）：证明：若 6 位同学中有若干对互相认识，则或存在 3 位互相认识，或存在 3 位互不认识。',
        '练习 1.3（p4）：一群同学中有若干对（但非全部）互相认识，每位同学恰认识 3 位其他同学，是否可能？',
        '练习 1.4（p4）：$n$ 位同学中每位恰认识 $r$ 位（$r<n$），对任意不都为奇数的 $r$ 和 $n$ 一定存在吗？',
      ],
      source: { tag: 'textbook', page: 3 },
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: '本范围未核实项（共 3 处，此处 2 处）',
      text: '① 印刷页 1 介绍欧拉解法时，正文「给出的解」后带一个上标参考文献标记 [1]，但该页页面底部除页码外没有找到对应的脚注或参考文献条目正文 → 该条目的内容**未核实**，本讲义不引用它。② 思考题 1.3 编号后的「♦」、思考题 1.4 与 1.14 编号后的「◇♦」、思考题 1.24 编号后的「◇」是难度标记，但印刷页 1–11 内没有找到说明其确切含义的文字 → **未核实**，本讲义只照录标记、不作解释。第 3 处见 [[sec-1-3|1.3 节末尾的未核实项]]。',
    },
    {
      kind: 'heading',
      level: 3,
      text: '本节练习',
      anchor: 'sec-1-1-ex',
    },
    {
      kind: 'exercise',
      exercise: {
        id: 'ex-1-1-a',
        kind: 'understand',
        level: 1,
        prompt: '关于图的基本概念，下列哪些说法正确？（可多选）',
        multi: true,
        options: [
          {
            text: '零图一定是空图',
            correct: true,
            explain: '正确：零图一个顶点都没有，自然也一条边都没有，所以边数为 0，是空图。',
          },
          {
            text: '空图一定是零图',
            correct: false,
            explain: '不正确：4 个互不相连的顶点构成 4 阶空图，它不是零图。',
          },
          {
            text: '平凡图是阶为 1 的空图',
            correct: true,
            explain: '正确：这正是教材对平凡图的定义。',
          },
          {
            text: '自环对它唯一的端点的度贡献 2',
            correct: true,
            explain: '正确：自环的两个端点是同一个顶点，按 2 次计数。',
          },
          {
            text: '简单图的邻接矩阵是主对角线全为 0 的 0-1 对称矩阵',
            correct: true,
            explain: '正确：简单图无自环（对角元为 0）、无重边（元素只能是 0 或 1），无向图的邻接矩阵对称。',
          },
        ],
        hints: ['零图和空图各自限制的是「顶点个数」还是「边的条数」？', '自环的两个端点是同一个顶点。'],
        solution:
          '正确的是「零图一定是空图」「平凡图是阶为 1 的空图」「自环对度的贡献是 2」「简单图的邻接矩阵是主对角线全 0 的 0-1 对称矩阵」。空图不一定是零图。',
        source: { tag: 'original' },
      },
    },
    {
      kind: 'exercise',
      exercise: {
        id: 'ex-1-1-b',
        kind: 'derive',
        level: 2,
        prompt:
          '下图的边集是：$a\\text{–}b$（两条重边）、$b\\text{–}c$、$c\\text{–}c$（自环）、$c\\text{–}d$、$d\\text{–}a$。请写出每个顶点的度，并求所有顶点的度之和，输入一个整数。（画布把两条重边画在同一条线上，以题面给出的 6 条边为准。）',
        graph: G_EX11,
        answer: '12',
        validator: 'number',
        validatorParams: { expect: 12 },
        hints: [
          '自环按 2 次计，重边每条各计 1 次。',
          '$d(a)=2+1=3$，$d(b)=2+1=3$，$d(c)=1+2+1=4$，$d(d)=1+1=2$。',
          '也可以直接用定理 1.1：边数是 6。',
        ],
        solution:
          '$d(a)=3$、$d(b)=3$、$d(c)=4$、$d(d)=2$，度之和为 $3+3+4+2=12$。用定理 1.1 验算：图共有 6 条边，$2\\epsilon(G)=12$，一致。顺便看到奇度顶点是 $a$ 和 $b$，恰有 2 个，符合推论 1.1。',
        source: { tag: 'original' },
      },
    },
    {
      kind: 'exercise',
      exercise: {
        id: 'ex-1-1-c',
        kind: 'transfer',
        level: 2,
        prompt:
          '7 位同学聚会，任意两人之间最多握一次手（于是「握手图」是简单图）。已知其中 6 人的握手次数依次是 1、2、2、3、3、4，第 7 人的握手次数记为 $x$。下列说法哪些正确？（可多选）',
        multi: true,
        options: [
          {
            text: '$x$ 一定是奇数',
            correct: true,
            explain:
              '正确：前 6 人的度数之和为 $1+2+2+3+3+4=15$ 是奇数。由推论 1.1，奇度顶点必须成偶数个，所以 $x$ 必须是奇数（等价地，$15+x=2\\epsilon$ 必须是偶数）。',
          },
          {
            text: '$x$ 可以是 5',
            correct: true,
            explain:
              '正确：度序列 $5,4,3,3,2,2,1$ 可以实现，例如把 7 人记为 $p_1,\\dots,p_7$（度数依次为 1,2,2,3,3,4,5），握手关系取 $p_7$ 与 $p_6,p_4,p_5,p_2,p_3$；$p_6$ 与 $p_4,p_5,p_2$；$p_4$ 与 $p_5$；$p_3$ 与 $p_1$。',
          },
          {
            text: '$x$ 可以是 6',
            correct: false,
            explain: '不正确：$x=6$ 时度数之和为 $21$，是奇数，不可能等于 $2\\epsilon(G)$。',
          },
          {
            text: '$x$ 只能是 3',
            correct: false,
            explain: '不正确：$x$ 只需是奇数且不超过 6，$x=1$、$x=3$、$x=5$ 都可以实现。',
          },
        ],
        hints: ['先算前 6 人的度数之和是奇数还是偶数。', '再想推论 1.1 对奇度顶点个数的要求。', '$x$ 的上限是多少？'],
        solution:
          '由推论 1.1（奇度顶点有偶数个）与 $15+x=2\\epsilon(G)$ 为偶数，$x$ 必须是奇数；又因为是 7 人简单图，$x\\le 6$，所以 $x\\in\\{1,3,5\\}$，且这三个值都能实现。因此「$x$ 一定是奇数」和「$x$ 可以是 5」正确。',
        source: { tag: 'original' },
      },
    },
    {
      kind: 'heading',
      level: 3,
      text: '复习卡',
      anchor: 'sec-1-1-cards',
    },
    {
      kind: 'cards',
      cards: [
        {
          id: 'card-1-1-1',
          front: '定理 1.1（握手定理）与推论 1.1 分别说了什么？',
          back: '定理 1.1：$\\sum_{v\\in V}d(v)=2\\epsilon(G)$。推论 1.1：任意图中度为奇数的顶点有偶数个。',
          oneLine: '每条边给两个端点各记 1 次（自环给同一顶点记 2 次）。',
          tags: ['握手定理', '度'],
        },
        {
          id: 'card-1-1-2',
          front: '零图、空图、平凡图、孤立点四个词分别指什么？',
          back: '零图：阶为 0 的图（没有顶点）。空图：边数为 0 的图（可以有顶点）。平凡图：阶为 1 的空图。孤立点：度为 0 的顶点。',
          oneLine: '零图看「顶点个数」，空图看「边的条数」，孤立点看「单个顶点的度」。',
          tags: ['易错', '阶', '边数'],
        },
        {
          id: 'card-1-1-3',
          front: '自环和重边对顶点的度各有什么影响？',
          back: '自环的两个端点是同一个顶点，按 2 次计；重边是两条不同的边，每条各给它的每个端点记 1 次。所以一条自环使度增加 2，一对重边使两个端点的度各增加 2。',
          oneLine: '自环计 2，重边逐条计。',
          tags: ['易错', '自环', '重边'],
        },
      ],
    },
  ],
  labs: ['lab-1-1-degree', 'lab-1-1-konigsberg'],
  exercises: ['ex-1-1-a', 'ex-1-1-b', 'ex-1-1-c'],
  cards: ['card-1-1-1', 'card-1-1-2', 'card-1-1-3'],
  requires: [],
  usedBy: ['sec-1-2', 'sec-1-3', 'sec-1-4'],
  terms: [
    { zh: '图', en: 'graph' },
    { zh: '顶点', en: 'vertex', aliases: ['结点', 'node'] },
    { zh: '边', en: 'edge' },
    { zh: '端点', en: 'endpoint' },
    { zh: '关联', en: 'incident' },
    { zh: '相邻', en: 'adjacent' },
    { zh: '邻点', en: 'neighbor' },
    { zh: '重边', en: 'multiple edges', aliases: ['平行边', 'parallel edges'] },
    { zh: '多重集', en: 'multiset' },
    { zh: '自环', en: 'loop' },
    { zh: '简单图', en: 'simple graph' },
    { zh: '阶', en: 'order', aliases: ['ν(G)'] },
    { zh: '零图', en: 'null graph' },
    { zh: '边数', en: 'size', aliases: ['ε(G)'] },
    { zh: '空图', en: 'empty graph' },
    { zh: '平凡图', en: 'trivial graph' },
    { zh: '完全图', en: 'complete graph', aliases: ['K_n'] },
    { zh: '度', en: 'degree', aliases: ['d(v)'] },
    { zh: '孤立点', en: 'isolated vertex' },
    { zh: '度序列', en: 'degree sequence' },
    { zh: '最大度', en: 'maximum degree', aliases: ['Δ(G)'] },
    { zh: '最小度', en: 'minimum degree', aliases: ['δ(G)'] },
    { zh: '正则图', en: 'r-regular graph' },
    { zh: '握手定理', en: 'handshaking lemma', aliases: ['定理 1.1'] },
  ],
};

// =====================================================================
// 1.2 图的表示（印刷页 4）
// =====================================================================

const sec12: Section = {
  id: 'sec-1-2',
  chapter: 1,
  number: '1.2',
  title: '图的表示',
  page: 4,
  opening:
    '同一张图可以写成集合、矩阵、列表三种样子。哪一种在内存里最省？哪一种会悄悄把重边弄丢？先动手改图，看三种表示怎么跟着变。',
  blocks: [
    {
      kind: 'callout',
      tone: 'tip',
      title: '考点速览',
      items: [
        '邻接矩阵 $\\boldsymbol{A}(G)$ 是 $n\\times n$ 对称方阵，$A_{i,j}$ 记的是 $v_i$ 与 $v_j$ **共同关联的边的数量**；第 $i$ 行元素之和 = 第 $i$ 列元素之和 = $d(v_i)$（式 (1.4)）。',
        '关联矩阵 $\\boldsymbol{M}(G)$ 是 $n\\times m$（行对应顶点、列对应边），$M_{i,j}=1$ 表示关联、$=0$ 表示不关联；第 $i$ 行之和 = $d(v_i)$，**每一列之和恒为 2**（式 (1.7)）。',
        '在矩阵里认自环：$A_{i,i}$ 是顶点 $v_i$ 关联的自环数的 **2 倍**，关联矩阵里自环所在列写 $M_{i,j}=2$；图 1.2 的两个矩阵就是式 (1.3) 与式 (1.6)。',
        '存内存怎么选：邻接矩阵用二维数组是 $O(n^2)$，邻接表是 $O(n+m)$，$m\\ll n^2$ 时用邻接表；内层列表按下标排序时随机访问一条边 $O(\\log n)$、加边最坏 $O(n)$，内层改链表则加边 $O(1)$、随机访问退化到 $O(n)$。',
        '易错：「邻接矩阵是 0-1 矩阵」只对简单图成立——图 1.1（b）有重边，所以 $A_{1,2}=2$；主对角元非 0 说明有自环。',
        '易错：关联矩阵不是方阵（维度是 $n\\times m$），「列和恒为 2」是关联矩阵的性质，别套到邻接矩阵上。',
        '易错：教材定义的邻接表内层只记不同邻点、不记边数，无法表示重边——图 1.1（b）（7 条边）与图 1.3（5 条边）的邻接表完全相同（表 1.1），要存非简单图必须先扩展定义。',
      ],
    },
    {
      kind: 'p',
      text: '**先动手，再看定义。** 图不仅可以表示成顶点集和边集组成的二元组，也可以表示为矩阵。下面这张图是图 1.3。请先自己写出它的邻接表（每个顶点的邻点有哪些），再在画布上核对；然后加一条边 $v_1\\text{–}v_3$，看哪些行的列表会变。',
      source: { tag: 'supplement' },
    },
    {
      kind: 'callout',
      tone: 'tip',
      title: '本节路线',
      text: '① 写邻接表并核对 → ② 邻接矩阵（含重边、自环的情形）→ ③ 关联矩阵与两条行和/列和恒等式 → ④ 邻接表与存储空间 → ⑤ 例题与自测。',
    },
    {
      kind: 'lab',
      lab: {
        id: 'lab-1-2-adjlist',
        kind: 'custom',
        title: '① 先写邻接表：图 1.3 的邻点列表',
        question:
          '教材表 1.1 给出了图 1.3 的邻接表。先凭记忆写出 $v_1,v_2,v_3,v_4$ 的邻点列表，再在画布上逐行核对；然后加一条边 $v_1\\text{–}v_3$，看哪几行变了、每行多了谁。',
        graph: G_SIMPLE,
        allowed: ALLOWED_SIMPLE,
        params: { component: 'graph-basics', view: 'adjlist' },
        source: { tag: 'original' },
      },
    },
    {
      kind: 'heading',
      level: 3,
      text: '邻接矩阵',
      anchor: 'sec-1-2-adj',
    },
    {
      kind: 'p',
      text: '图不仅可以表示为顶点集和边集组成的二元组，也可以表示为矩阵，从而为图的研究和应用提供新的手段。教材的课外阅读指出：把图表示为矩阵，便可运用线性代数方法研究图，这正是**代数图论**（algebraic graph theory）的分支。',
      source: { tag: 'textbook', page: 4 },
    },
    {
      kind: 'definition',
      id: 'def-adjacency-matrix',
      label: '定义　邻接矩阵',
      text: '对于阶为 $n$ 的**不含自环**的图 $G$，其**邻接矩阵**（adjacency matrix）是 $n$ 维对称方阵，记作 $\\boldsymbol{A}(G)$，第 $i$ 行第 $j$ 列元素 $A_{i,j}$ 表示顶点 $v_i$ 和 $v_j$ **共同关联的边的数量**。若 $G$ 含自环，则主对角线元素 $A_{i,i}$ 表示顶点 $v_i$ 关联的自环的数量的 2 倍。（定义自印刷页 4 起，续至第 5 页。）',
      counterexample:
        '「邻接矩阵是 0-1 矩阵」只对简单图成立：图 1.1（b）有重边，所以 $A_{1,2}=2$；图 1.2 有自环，所以 $A_{2,2}=2$（自环按 2 倍计，不是 1）。反过来，主对角线全为 0 也不代表没有自环以外的玄机——它只说明没有自环。',
      source: { tag: 'textbook', page: 4 },
    },
    {
      kind: 'formula',
      tex: '\\begin{pmatrix} 0 & 2 & 0 & 1 \\\\ 2 & 0 & 2 & 1 \\\\ 0 & 2 & 0 & 1 \\\\ 1 & 1 & 1 & 0 \\end{pmatrix}',
      label: '式 (1.2)　图 1.1（b）的邻接矩阵（教材印刷页 5）',
      source: { tag: 'textbook', page: 5, bookRef: '式 (1.2)' },
    },
    {
      kind: 'formula',
      tex: '\\begin{pmatrix} 0 & 1 \\\\ 1 & 2 \\end{pmatrix}',
      label: '式 (1.3)　图 1.2 的邻接矩阵：主对角元的 2 来自自环按 2 倍计',
      source: { tag: 'textbook', page: 5, bookRef: '式 (1.3)' },
    },
    {
      kind: 'formula',
      tex: '\\sum_{j=1}^{n} A_{i,j} = \\sum_{j=1}^{n} A_{j,i} = d(v_i)',
      label: '式 (1.4)　第 i 行元素之和与第 i 列元素之和都等于 v_i 的度',
      source: { tag: 'textbook', page: 5, bookRef: '式 (1.4)' },
    },
    {
      kind: 'lab',
      lab: {
        id: 'lab-1-2-matrix',
        kind: 'custom',
        title: '② 看矩阵：自环在主对角线上长什么样',
        question:
          '图 1.2 的邻接矩阵是式 (1.3)：主对角线上的 2 是怎么来的？请在画布上验证，然后做两个改动并预测矩阵：① 给 $v_1$ 加一个自环；② 在 $v_1$ 与 $v_2$ 之间再加一条重边。每一步都先写下你预测的矩阵，再对照。',
        graph: G_LOOP,
        allowed: ALLOWED_ALL,
        params: { component: 'graph-basics', view: 'matrix' },
        source: { tag: 'original' },
      },
    },
    {
      kind: 'heading',
      level: 3,
      text: '关联矩阵',
      anchor: 'sec-1-2-inc',
    },
    {
      kind: 'definition',
      id: 'def-incidence-matrix',
      label: '定义　关联矩阵',
      text: '对于阶为 $n$、边数为 $m$ 的**不含自环**的图 $G$，其**关联矩阵**（incidence matrix）是 $n\\times m$ 维矩阵，记作 $\\boldsymbol{M}(G)$，第 $i$ 行第 $j$ 列元素 $M_{i,j}$ 表示顶点 $v_i$ 和边 $e_j$ 是否关联：$M_{i,j}=1$ 表示关联，$M_{i,j}=0$ 表示不关联。若 $G$ 含自环，则 $M_{i,j}=2$ 表示顶点 $v_i$ 和自环 $e_j$ 关联。',
      counterexample:
        '关联矩阵不是方阵：行对应顶点、列对应边，维度是 $n\\times m$。而且它与邻接矩阵记的东西不同——邻接矩阵记「顶点对之间有几条边」，关联矩阵记「顶点是否挂在某条边上」。无向图中每一列恰好有两个 1（或自环列的一个 2），因此列和恒为 2。',
      source: { tag: 'textbook', page: 5 },
    },
    {
      kind: 'formula',
      tex: '\\begin{pmatrix} 1 & 1 & 0 & 0 & 1 & 0 & 0 \\\\ 1 & 1 & 1 & 1 & 0 & 1 & 0 \\\\ 0 & 0 & 1 & 1 & 0 & 0 & 1 \\\\ 0 & 0 & 0 & 0 & 1 & 1 & 1 \\end{pmatrix}',
      label: '式 (1.5)　图 1.1（b）的关联矩阵（行对应 v1…v4，列对应 e1…e7）',
      source: { tag: 'textbook', page: 5, bookRef: '式 (1.5)' },
    },
    {
      kind: 'formula',
      tex: '\\begin{pmatrix} 1 & 0 \\\\ 1 & 2 \\end{pmatrix}',
      label: '式 (1.6)　图 1.2 的关联矩阵',
      source: { tag: 'textbook', page: 5, bookRef: '式 (1.6)' },
    },
    {
      kind: 'formula',
      tex: '\\sum_{j=1}^{m} M_{i,j} = d(v_i), \\quad \\sum_{j=1}^{n} M_{j,i} = 2',
      label: '式 (1.7)　第 i 行之和等于 v_i 的度，第 i 列之和恒等于 2',
      source: { tag: 'textbook', page: 5, bookRef: '式 (1.7)' },
    },
    {
      kind: 'p',
      text: '教材思考题 1.11 问：把式 (1.5) 的关联矩阵 $\\boldsymbol{M}$ 与它的转置相乘，和式 (1.2) 的邻接矩阵有什么关系？补充讲解：$\\boldsymbol{M}\\boldsymbol{M}^{\\mathsf{T}}$ 的第 $i$ 行第 $j$ 列等于 $\\sum_k M_{i,k}M_{j,k}$，也就是「同时关联 $v_i$ 和 $v_j$ 的边的条数」——当 $i\\ne j$ 时正是 $A_{i,j}$，当 $i=j$ 时是 $v_i$ 关联的边数 $d(v_i)$。所以对不含自环的图有 $\\boldsymbol{M}\\boldsymbol{M}^{\\mathsf{T}}=\\boldsymbol{A}+\\operatorname{diag}(d(v_1),\\dots,d(v_n))$。在图 1.1（b）上验算：结果是 $\\begin{pmatrix}3&2&0&1\\\\2&5&2&1\\\\0&2&3&1\\\\1&1&1&3\\end{pmatrix}$，正是式 (1.2) 加上对角线 $(3,5,3,3)$。',
      source: { tag: 'supplement', page: 6, bookRef: '思考题 1.11 的补充解答' },
    },
    {
      kind: 'heading',
      level: 3,
      text: '邻接表与存储方式',
      anchor: 'sec-1-2-list',
    },
    {
      kind: 'p',
      text: '图可以表示为邻接矩阵或关联矩阵，而矩阵可以用二维数组存储在内存中。对阶为 $n$ 的图，邻接矩阵用二维数组存储的空间是 $O(n^2)$。然而实际应用中的图往往是稀疏的，边较少，其邻接矩阵也是稀疏的，零元素多、空间利用率低。为此有一些专为稀疏矩阵设计的数据结构，其中常用于图的一种称作**邻接表**（adjacency list）：用双层嵌套列表存储，外层列表的每个元素表示一个顶点，元素的内层列表存储该顶点的所有邻点。对阶为 $n$、边数为 $m$ 的图，邻接表的存储空间是 $O(n+m)$；若 $m\\ll n^2$，相比二维数组可显著节省空间。',
      source: { tag: 'textbook', page: 6 },
    },
    {
      kind: 'table',
      caption: '表 1.1　图 1.3 所示的图的邻接表（教材印刷页 6）',
      headers: ['顶点', '邻点列表'],
      rows: [
        ['$v_1$', '$v_2,\\ v_4$'],
        ['$v_2$', '$v_1,\\ v_3,\\ v_4$'],
        ['$v_3$', '$v_2,\\ v_4$'],
        ['$v_4$', '$v_1,\\ v_2,\\ v_3$'],
      ],
      source: { tag: 'textbook', page: 6, bookRef: '表 1.1' },
    },
    {
      kind: 'definition',
      id: 'def-adjacency-list',
      label: '定义　邻接表',
      text: '**邻接表**（adjacency list）用双层嵌套列表存储图：外层列表的每个元素表示一个顶点，元素的内层列表存储该顶点的所有邻点。对阶为 $n$、边数为 $m$ 的图，存储空间为 $O(n+m)$。',
      counterexample:
        '教材定义的这个邻接表**无法表示重边**：图 1.1（b）与图 1.3 的邻接表完全相同（都是表 1.1 的四行），但前者有 7 条边、后者只有 5 条——因为内层列表只记「有哪些邻点」，不记「有几条边」。要表示非简单图中的重边和自环，需要在具体实现时对上述定义进行扩展（教材把这件事留作练习）。',
      source: { tag: 'textbook', page: 6 },
    },
    {
      kind: 'p',
      text: '教材的课外阅读补充了实现细节：内层列表可以用数组、链表、哈希表等。若外层与内层都用数组且内层按下标排序，则对边 $(v_i,v_j)$ 的随机访问可先 $O(1)$ 找到外层第 $i$ 个元素，再用二分搜索 $O(\\log n)$ 在内层列表中查找 $v_j$；但加一条边最坏要搬动整个内层数组，用时 $O(n)$。若内层改用链表，加边可降到 $O(1)$，但随机访问无法二分，用时升为 $O(n)$。',
      source: { tag: 'textbook', page: 6 },
    },
    {
      kind: 'table',
      caption: '三种表示的对比（补充整理）',
      headers: ['表示', '维度', '空间', '能否区分重边', '随机访问一条边'],
      rows: [
        ['邻接矩阵 $\\boldsymbol{A}(G)$', '$n\\times n$', '$O(n^2)$', '能（元素可以大于 1）', '$O(1)$'],
        ['关联矩阵 $\\boldsymbol{M}(G)$', '$n\\times m$', '$O(nm)$', '能（每条边占一列）', '$O(n)$（需扫一列）'],
        ['邻接表（教材定义）', '外层 $n$ 个顶点，内层为邻点', '$O(n+m)$', '不能（只记不同邻点）', '$O(\\log n)$（排序数组）或 $O(n)$（链表）'],
      ],
      source: { tag: 'supplement' },
    },
    {
      kind: 'example',
      id: 'ex-1-2-main',
      label: '例 1.2（原创：把图 1.2 的三种表示写出来）',
      text: '图 1.2：$V=\\{v_1,v_2\\}$，$E=\\{e_1=(v_1,v_2),\\ e_2=(v_2,v_2)\\}$。邻接矩阵为式 (1.3)：$\\boldsymbol{A}=\\begin{pmatrix}0&1\\\\1&2\\end{pmatrix}$，主对角元的 2 正是自环按 2 倍计的结果；关联矩阵为式 (1.6)：$\\boldsymbol{M}=\\begin{pmatrix}1&0\\\\1&2\\end{pmatrix}$。检验两条恒等式：$\\boldsymbol{A}$ 的行和为 $(1,3)$，恰是 $d(v_1)=1$、$d(v_2)=3$；$\\boldsymbol{M}$ 的行和同样是 $(1,3)$，列和为 $(2,2)$，恒等于 2。注意：教材定义的邻接表在这里不够用了——$v_2$ 的内层列表若只写「$v_1$」，自环 $e_2$ 就消失了，必须扩展定义。',
      graph: G_LOOP,
      marks: { edges: { 'v2-v2': ['highlight'] }, vertices: { v2: ['highlight'] } },
      source: { tag: 'original' },
    },
    {
      kind: 'heading',
      level: 3,
      text: '教材思考题与练习（印刷页 5–7）',
      anchor: 'sec-1-2-book',
    },
    {
      kind: 'list',
      ordered: true,
      items: [
        '思考题 1.9（p5）：简单图、完全图、正则图的邻接矩阵分别有什么特征？',
        '思考题 1.10（p5）：简单图、完全图、正则图的关联矩阵分别有什么特征？',
        '思考题 1.11（p6）：对式 (1.5) 的关联矩阵 $\\boldsymbol{M}$，计算 $\\boldsymbol{M}\\boldsymbol{M}^{\\mathsf{T}}$，并和式 (1.2) 的邻接矩阵比较。',
        '练习 1.5（p6–7）：分别用二维数组和邻接表实现图的邻接矩阵表示，支持顶点的增加、边的增加、边的随机访问、顶点的度的计算等基本操作。',
        '练习 1.6（p7）：比较实现这两种数据结构完成上述基本操作的运行时间。',
      ],
      source: { tag: 'textbook', page: 5 },
    },
    {
      kind: 'heading',
      level: 3,
      text: '本节练习',
      anchor: 'sec-1-2-ex',
    },
    {
      kind: 'exercise',
      exercise: {
        id: 'ex-1-2-a',
        kind: 'understand',
        level: 1,
        prompt: '关于图的表示，下列哪些说法正确？（可多选）',
        multi: true,
        options: [
          {
            text: '无向图的邻接矩阵是对称方阵',
            correct: true,
            explain: '正确：$v_i$ 与 $v_j$ 共同关联的边数与 $v_j$、$v_i$ 共同关联的边数相同，所以 $A_{i,j}=A_{j,i}$。',
          },
          {
            text: '含重边时邻接矩阵的元素可能大于 1',
            correct: true,
            explain: '正确：$A_{i,j}$ 记的是「共同关联的边的数量」，图 1.1（b）中 $A_{1,2}=2$。',
          },
          {
            text: '关联矩阵的每一列元素之和恒等于 2',
            correct: true,
            explain: '正确：每条边恰有两个端点（自环所在的列是一个 2），这是式 (1.7) 的内容。',
          },
          {
            text: '教材定义的邻接表可以区分重边',
            correct: false,
            explain: '不正确：内层列表只记不同邻点，图 1.1（b）与图 1.3 的邻接表完全相同，重边被吞掉了。',
          },
          {
            text: '阶为 $n$、边数为 $m$ 的图，邻接表的空间是 $O(n+m)$',
            correct: true,
            explain: '正确：外层 $n$ 项，内层共约 $2m$ 项。',
          },
        ],
        hints: ['先回忆 $A_{i,j}$ 记的是什么、$M_{i,j}$ 记的是什么。', '邻接表的内层列表记的是「邻点」，还是「边」？'],
        solution:
          '正确的是：邻接矩阵对称、含重边时元素可大于 1、关联矩阵列和恒为 2、邻接表空间 $O(n+m)$。教材定义的邻接表不能区分重边。',
        source: { tag: 'original' },
      },
    },
    {
      kind: 'exercise',
      exercise: {
        id: 'ex-1-2-b',
        kind: 'derive',
        level: 2,
        prompt:
          '下图的边集是：$a\\text{–}b$、$b\\text{–}b$（自环）、$b\\text{–}c$、$c\\text{–}c$（自环）、$a\\text{–}c$。写出它的邻接矩阵，并求**主对角线元素之和**，输入一个整数。',
        graph: G_EX12,
        answer: '4',
        validator: 'number',
        validatorParams: { expect: 4 },
        hints: [
          '主对角线元素 $A_{i,i}$ 是该顶点关联的自环数的 2 倍。',
          '图中有两个自环：$b\\text{–}b$ 与 $c\\text{–}c$。',
        ],
        solution:
          '邻接矩阵为 $\\begin{pmatrix}0&1&1\\\\1&2&1\\\\1&1&2\\end{pmatrix}$（顶点顺序 $a,b,c$）。主对角线为 $0,2,2$，和为 4。行和为 $(2,4,4)$，正是 $d(a)=2$、$d(b)=4$、$d(c)=4$，符合式 (1.4)；总度数 $10=2\\times 5$，符合定理 1.1。',
        source: { tag: 'original' },
      },
    },
    {
      kind: 'exercise',
      exercise: {
        id: 'ex-1-2-c',
        kind: 'transfer',
        level: 2,
        prompt:
          '下面这张小图只有 5 个顶点、4 条边：存成邻接矩阵要 25 个元素，存成邻接表只要十来个量。现在换一张规模大得多的图：阶为 1000、边数为 5000。若用二维数组存它的邻接矩阵，需要多少个数组元素？输入一个整数。',
        graph: G_SIMPLE,
        answer: '1000000',
        validator: 'number',
        validatorParams: { expect: 1000000 },
        hints: ['邻接矩阵是 $n$ 维方阵，元素个数是 $n\\times n$。', '$1000\\times 1000$ 是多少？'],
        solution:
          '邻接矩阵是 $n\\times n$ 的方阵，$n=1000$ 时需要 $1000\\times 1000=10^6$ 个元素。而邻接表只需要 $O(n+m)$，即 1000 与 5000 这个量级。这就是教材说「稀疏图用邻接表可显著减少存储空间」的原因。',
        source: { tag: 'original' },
      },
    },
    {
      kind: 'heading',
      level: 3,
      text: '复习卡',
      anchor: 'sec-1-2-cards',
    },
    {
      kind: 'cards',
      cards: [
        {
          id: 'card-1-2-1',
          front: '邻接矩阵 $\\boldsymbol{A}(G)$ 与关联矩阵 $\\boldsymbol{M}(G)$ 的维度和元素含义分别是什么？',
          back: '$\\boldsymbol{A}(G)$ 是 $n\\times n$ 对称方阵，$A_{i,j}$ 是 $v_i$ 与 $v_j$ 共同关联的边数（含自环时 $A_{i,i}$ 是自环数的 2 倍）。$\\boldsymbol{M}(G)$ 是 $n\\times m$ 矩阵，$M_{i,j}=1$ 表示 $v_i$ 与 $e_j$ 关联，自环处写 2。',
          oneLine: '邻接矩阵记「顶点对之间的边数」，关联矩阵记「顶点挂不挂在这条边上」。',
          tags: ['邻接矩阵', '关联矩阵'],
        },
        {
          id: 'card-1-2-2',
          front: '式 (1.4) 与式 (1.7) 分别说了什么？',
          back: '式 (1.4)：$\\sum_{j}A_{i,j}=\\sum_{j}A_{j,i}=d(v_i)$（行和、列和都等于度）。式 (1.7)：$\\sum_{j}M_{i,j}=d(v_i)$（行和等于度），而每一列之和恒为 2。',
          oneLine: '两个矩阵的行和都是度；关联矩阵的列和恒为 2。',
          tags: ['易错', '矩阵'],
        },
        {
          id: 'card-1-2-3',
          front: '为什么稀疏图要用邻接表而不是二维数组？代价是什么？',
          back: '二维数组存邻接矩阵要 $O(n^2)$，邻接表只要 $O(n+m)$，$m\\ll n^2$ 时省得多。代价是：教材定义的邻接表只记「不同邻点」，无法表示重边（也需扩展才能表示自环）；随机访问一条边要 $O(\\log n)$（排序数组）到 $O(n)$（链表）。',
          oneLine: '省空间，但会丢重边、随机访问变慢。',
          tags: ['存储', '邻接表'],
        },
      ],
    },
  ],
  labs: ['lab-1-2-adjlist', 'lab-1-2-matrix'],
  exercises: ['ex-1-2-a', 'ex-1-2-b', 'ex-1-2-c'],
  cards: ['card-1-2-1', 'card-1-2-2', 'card-1-2-3'],
  requires: ['sec-1-1'],
  usedBy: ['sec-1-3', 'sec-1-4'],
  terms: [
    { zh: '邻接矩阵', en: 'adjacency matrix', aliases: ['A(G)'] },
    { zh: '关联矩阵', en: 'incidence matrix', aliases: ['M(G)'] },
    { zh: '邻接表', en: 'adjacency list' },
    { zh: '外层列表', en: 'outer list' },
    { zh: '内层列表', en: 'inner list' },
    { zh: '二维数组', en: 'two-dimensional array' },
    { zh: '代数图论', en: 'algebraic graph theory' },
    { zh: '稀疏图', en: 'sparse graph' },
    { zh: '主对角线元素', en: 'main diagonal entry' },
  ],
};

// =====================================================================
// 1.3 图的关系（印刷页 7）
// =====================================================================

const sec13: Section = {
  id: 'sec-1-3',
  chapter: 1,
  number: '1.3',
  title: '图的关系',
  page: 7,
  opening:
    '两个图之间可以「谁包含谁」，也可以「只是名字不同、结构一样」。先在画布上圈一个子图，再试试只靠改名字能不能把一张图变成另一张。',
  blocks: [
    {
      kind: 'callout',
      tone: 'tip',
      title: '考点速览',
      items: [
        '子图判据：$V_H\\subseteq V_G$ 且 $E_H\\subseteq E_G$（边集按重数比较）；$V_H\\subset V_G$ 或 $E_H\\subset E_G$ 才是真子图；$V_H=V_G$（边可以少）就是生成子图。',
        '点导出 $G[V\']$「由点定边、不能少边」：取 $E$ 中两个端点都在 $V\'$ 的**全部**边；边导出 $G[E\']$「由边定点、不会悬空」：顶点集就是 $E\'$ 中所有边的端点。',
        '同构 = 保持相邻关系的双射 $f:V_G\\mapsto V_H$，使 $(v_i,v_j)\\in E_G\\iff(f(v_i),f(v_j))\\in E_H$；从 $G$ 到自身的同构是自同构。教材定义只针对简单图，非简单图要再加一个边集上的双射 $g$。',
        '判「不同构」先用必要条件筛：阶、边数、度序列（作为多重集）必须相同，只要有一项对不上就直接不同构。',
        '[[thm-1-2|定理 1.2]] 说同构是简单图集合上的等价关系（自反用恒等映射、对称用 $f^{-1}$、传递用 $g\\circ f$），所以可以按等价类合并；教材图 1.6 的三个彼得森图是同一类。',
        '易错：度序列（连同阶、边数）相同**不**同构——$C_6$ 与 $2K_3$ 的度序列都是 $2,2,2,2,2,2$，但连通分支数是 1 与 2。',
        '易错：生成子图只看顶点集是否相同，与边数无关；图 1.5（b）只有 3 个顶点，边再多也不是生成子图。',
        '易错：点导出子图不能少边——图 1.5（c）缺 $e_7=(v_3,v_4)$，所以它不是 $\\{v_2,v_3,v_4\\}$ 的点导出子图，只是边导出子图。',
      ],
    },
    {
      kind: 'p',
      text: '**先动手，再看定义。** 正如两个集合之间可能有包含、相等这样的二元关系，两个图之间也有类似的关系。下面这张图有 5 个顶点、6 条边。请先做两件事：① 圈出顶点集 $\\{1,2,3\\}$，看它导出的子图有几条边；② 只保留边 $1\\text{–}3$ 与 $3\\text{–}4$，看剩下的图有几个顶点。两种「取子图」的方式结果一样吗？',
      source: { tag: 'supplement' },
    },
    {
      kind: 'callout',
      tone: 'tip',
      title: '本节路线',
      text: '① 圈子图、比较两种取法 → ② 子图、真子图、生成子图 → ③ 点导出子图与边导出子图 → ④ 同构与自同构 → ⑤ 定理 1.2 与「同构的必要条件」 → ⑥ 例题、自测与复习。',
    },
    {
      kind: 'lab',
      lab: {
        id: 'lab-1-3-subgraph',
        kind: 'custom',
        title: '① 先圈一个子图：两种取法一样吗',
        question:
          '① 圈出顶点集 $V\'=\\{1,2,3\\}$，看点导出子图 $G[V\']$ 有几条边、分别是哪些；② 只保留边 $1\\text{–}3$ 和 $3\\text{–}4$，看边导出子图 $G[E\']$ 的顶点集是什么；③ 保留全部 5 个顶点、只删掉 2 条边，得到的是哪一类子图？',
        graph: G_LAB13,
        allowed: ALLOWED_SIMPLE,
        params: { component: 'graph-basics', view: 'all' },
        source: { tag: 'original' },
      },
    },
    {
      kind: 'heading',
      level: 3,
      text: '子图、真子图与生成子图',
      anchor: 'sec-1-3-sub',
    },
    {
      kind: 'p',
      text: '正如两个集合之间可能存在包含、相等二元关系，两个图之间也可以具有类似的关系。',
      source: { tag: 'textbook', page: 7 },
    },
    {
      kind: 'definition',
      id: 'def-subgraph',
      label: '定义　子图、真子图与生成子图',
      text: '对于图 $G=\\langle V_G,E_G\\rangle$ 和 $H=\\langle V_H,E_H\\rangle$，若顶点集 $V_H\\subseteq V_G$ 且边集 $E_H\\subseteq E_G$，则称 $H$ 是 $G$ 的**子图**（subgraph）。若 $V_H\\subset V_G$ 或 $E_H\\subset E_G$（严格包含），则称子图 $H$ 是 $G$ 的**真子图**（proper subgraph）。若 $V_G=V_H$，则称子图 $H$ 是 $G$ 的**生成子图**（spanning subgraph）。',
      counterexample:
        '「生成子图」只看顶点集是否相同，与边数无关：图 1.5（a）保留了全部 4 个顶点，所以它是生成子图；图 1.5（b）只有 3 个顶点，边再多也不是生成子图。另外 $E_H\\subseteq E_G$ 要按**重数**比较：$G$ 有两条 $v_2v_3$ 边时，$H$ 最多也只能有两条，不能有三条。',
      source: { tag: 'textbook', page: 7 },
    },
    {
      kind: 'definition',
      id: 'def-induced',
      label: '定义　点导出子图与边导出子图',
      text: '对于图 $G=\\langle V,E\\rangle$ 及其顶点子集 $V\'\\subseteq V$，以 $V\'$ 为顶点集、$E$ 中两个端点均在 $V\'$ 中的所有边为边集组成的图称作 $G$ 的**点导出子图**（vertex-induced subgraph），简称**导出子图**（induced subgraph），记作 $G[V\']$。对于边子集 $E\'\\subseteq E$，以 $E\'$ 中所有边的端点为顶点集、$E\'$ 为边集组成的图称作 $G$ 的**边导出子图**（edge-induced subgraph），记作 $G[E\']$。',
      counterexample:
        '点导出子图**必须**包含 $V\'$ 内部的所有边：图 1.5（c）少了 $e_7=(v_3,v_4)$，所以它不是 $\\{v_2,v_3,v_4\\}$ 的点导出子图。边导出子图的顶点集由边决定：图 1.5（a）虽然是 $\\{e_2,e_3,e_4,e_5,e_6\\}$ 的边导出子图，却不是 $\\{v_1,v_2,v_3,v_4\\}$ 的点导出子图（后者还应包含 $e_1$ 与 $e_7$）。',
      source: { tag: 'textbook', page: 7 },
    },
    {
      kind: 'figure',
      id: 'fig-1-5-a',
      caption: '图 1.5（a）　生成子图：顶点集 $\\{v_1,v_2,v_3,v_4\\}$，边集 $\\{e_2,e_3,e_4,e_5,e_6\\}$',
      source: { tag: 'textbook', page: 7 },
      graph: G_SUB_A,
      note: '它既是生成子图，也是边子集 $\\{e_2,e_3,e_4,e_5,e_6\\}$ 的边导出子图，但不是顶点子集 $\\{v_1,v_2,v_3,v_4\\}$ 的点导出子图（缺 $e_1$、$e_7$）。画布把重边 $e_3,e_4$ 画在同一条线上。',
    },
    {
      kind: 'figure',
      id: 'fig-1-5-b',
      caption: '图 1.5（b）　点导出子图：顶点集 $\\{v_2,v_3,v_4\\}$，边集 $\\{e_3,e_4,e_6,e_7\\}$',
      source: { tag: 'textbook', page: 7 },
      graph: G_SUB_B,
      note: '它既是顶点子集 $\\{v_2,v_3,v_4\\}$ 的点导出子图，也是边子集 $\\{e_3,e_4,e_6,e_7\\}$ 的边导出子图，但不是生成子图。画布把重边 $e_3,e_4$ 画在同一条线上。',
    },
    {
      kind: 'figure',
      id: 'fig-1-5-c',
      caption: '图 1.5（c）　边导出子图：顶点集 $\\{v_2,v_3,v_4\\}$，边集 $\\{e_3,e_4,e_6\\}$',
      source: { tag: 'textbook', page: 7 },
      graph: G_SUB_C,
      note: '它是边子集 $\\{e_3,e_4,e_6\\}$ 的边导出子图，但不是生成子图，也不是顶点子集 $\\{v_2,v_3,v_4\\}$ 的点导出子图（缺 $e_7$）。',
    },
    {
      kind: 'table',
      caption: '图 1.5 三个子图的性质对照（补充整理，结论与教材印刷页 7 一致）',
      headers: ['子图', '顶点集', '边集', '生成子图', '点导出子图', '边导出子图'],
      rows: [
        ['（a）', '$\\{v_1,v_2,v_3,v_4\\}$', '$\\{e_2,e_3,e_4,e_5,e_6\\}$', '是', '不是', '是'],
        ['（b）', '$\\{v_2,v_3,v_4\\}$', '$\\{e_3,e_4,e_6,e_7\\}$', '不是', '是', '是'],
        ['（c）', '$\\{v_2,v_3,v_4\\}$', '$\\{e_3,e_4,e_6\\}$', '不是', '不是', '是'],
      ],
      source: { tag: 'supplement', page: 7 },
    },
    {
      kind: 'heading',
      level: 3,
      text: '同构与自同构',
      anchor: 'sec-1-3-iso',
    },
    {
      kind: 'p',
      text: '若两个简单图的结构完全相同，即顶点和边都一一对应，仅顶点和边的名称可能有所不同，则称这两个图同构。',
      source: { tag: 'textbook', page: 7 },
    },
    {
      kind: 'definition',
      id: 'def-isomorphism',
      label: '定义　同构与自同构',
      text: '从简单图 $G=\\langle V_G,E_G\\rangle$ 到 $H=\\langle V_H,E_H\\rangle$ 的**同构**（isomorphism）是双射 $f:V_G\\mapsto V_H$，满足边 $(v_i,v_j)\\in E_G$ 当且仅当边 $(f(v_i),f(v_j))\\in E_H$。若该同构存在，则称 $G$ 和 $H$ **同构**（isomorphic），记作 $G\\cong H$。特别地，从 $G$ 到其自身的同构称作 $G$ 的**自同构**（automorphism）。',
      counterexample:
        '「同构」不等于「相等」：同构只要求结构一一对应，名字可以完全不同（教材图 1.6 的三个彼得森图两两同构）。反过来，**度序列相同不一定同构**：六边形 $C_6$ 与两个不相连的三角形 $2K_3$ 的度序列都是 $2,2,2,2,2,2$，但前者的连通分支数是 1、后者是 2，它们不同构。',
      source: { tag: 'textbook', page: 8 },
    },
    {
      kind: 'p',
      text: '教材的课外阅读指出：同构的定义可以扩展到非简单图——此时需要两个双射 $f:V_G\\mapsto V_H$ 和 $g:E_G\\mapsto E_H$，满足边 $e\\in E_G$ 的端点为 $v_i,v_j$ 当且仅当边 $g(e)\\in E_H$ 的端点为 $f(v_i),f(v_j)$。只有一个顶点双射不够用，因为两个平行边在顶点层面无法区分。',
      source: { tag: 'textbook', page: 8 },
    },
    {
      kind: 'theorem',
      id: 'thm-1-2',
      label: '定理 1.2',
      problem: '把「同构」当成图之间的一种关系，它能像「相等」那样把图分成一类一类、并且自反、对称、传递吗？',
      statement: '同构关系是定义在所有简单图的集合上的等价关系。',
      idea: '逐条验证等价关系的三条性质：恒等映射给出自反，逆双射给出对称，双射的复合给出传递；而同构的定义保证了这些映射都保持相邻关系。',
      proof: [
        { text: '（自反）取恒等映射 $f(v)=v$。它是双射，且 $(v_i,v_j)\\in E_G\\iff(f(v_i),f(v_j))\\in E_G$，故 $G\\cong G$。', basis: '同构的定义' },
        { text: '（对称）设 $f$ 是 $G$ 到 $H$ 的同构，则 $f^{-1}$ 是 $H$ 到 $G$ 的双射，且 $(u,w)\\in E_H\\iff(f^{-1}(u),f^{-1}(w))\\in E_G$，故 $H\\cong G$。', basis: '双射存在逆映射' },
        { text: '（传递）设 $f:G\\to H$、$g:H\\to K$ 都是同构，则 $g\\circ f$ 是双射，且 $(v_i,v_j)\\in E_G\\iff(f(v_i),f(v_j))\\in E_H\\iff(g(f(v_i)),g(f(v_j)))\\in E_K$，故 $G\\cong K$。', basis: '双射的复合仍是双射' },
      ],
      proofSource: { tag: 'supplement' },
      necessity:
        '定理只对**简单图**的集合表述。若把同构的定义直接搬到含重边或自环的图上，单个顶点双射无法区分两条平行边，必须像教材课外阅读那样再配一个边集上的双射 $g$（思考题 1.13、1.14 与这条注意事项相关）。教材在本页没有给出证明，而是把它留给思考题 1.14。',
      source: { tag: 'textbook', page: 8, bookRef: '定理 1.2' },
    },
    {
      kind: 'p',
      text: '同构关系把所有简单图划分为等价类，同一等价类中的图结构完全相同、具有相同的性质，可以视作同一个图。教材图 1.6 给出了三个两两同构的图（10 个顶点、15 条边、每个顶点度为 3），它们本质上是同一个图，称作**彼得森图**（Petersen graph）。彼得森（Julius Peter Christian Petersen）1839 年出生于丹麦。',
      source: { tag: 'textbook', page: 8 },
    },
    {
      kind: 'p',
      text: '判定两个图是否同构的问题，其复杂度属于非确定性多项式时间（NP），但尚不清楚它具体属于多项式时间（P）还是属于 NP 完全（NPC），也就是说目前对该问题复杂度的认识尚不充分。教材的课外阅读推荐了一篇 2020 年发表的回顾性论文。',
      source: { tag: 'textbook', page: 9 },
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: '本范围第 3 处未核实项',
      text: '印刷页 9 的课外阅读框在「2020 年发表的一篇回顾性论文」后带一个上标参考文献标记 [2]，但该文献条目的完整信息不在印刷页 1–11 范围内，页面上也没有出现其正文 → **未核实**，本讲义只转述教材的结论，不给出该论文的题目与作者。',
    },
    {
      kind: 'theorem',
      id: 'thm-iso-necessary',
      label: '补充定理 B（同构的必要条件）',
      problem: '不用去搜索双射，有没有能快速排除「不同构」的办法？',
      statement:
        '若简单图 $G\\cong H$，则 $\\nu(G)=\\nu(H)$、$\\epsilon(G)=\\epsilon(H)$，并且 $G$ 与 $H$ 的度序列（作为多重集）相同。',
      idea: '同构是顶点集上的双射，边也一一对应，而度只由相邻关系决定，所以这三个量都被同构保持。',
      proof: [
        { text: '$f$ 是 $V_G$ 到 $V_H$ 的双射，所以 $|V_G|=|V_H|$，即阶相同。', basis: '同构的定义（双射）' },
        { text: '同构保持相邻关系，边与边一一对应，所以 $|E_G|=|E_H|$。', basis: '同构的定义' },
        { text: '对任意 $v\\in V_G$，$v$ 的邻点经 $f$ 一一对应到 $f(v)$ 的邻点，故 $d_G(v)=d_H(f(v))$；双射把度一一对应过去，度序列作为多重集相同。', basis: '度由相邻关系决定' },
      ],
      proofSource: { tag: 'supplement' },
      logicalForm: '必要',
      necessity:
        '这三个条件**不充分**：$C_6$ 与 $2K_3$ 的阶、边数、度序列完全相同，但连通分支数不同（1 与 2），因此不同构。要判定同构，仍然需要给出一个双射或使用更强的不变量。这正是教材思考题 1.15 的答案要点。',
      source: { tag: 'supplement', page: 8, bookRef: '思考题 1.15 的补充解答' },
    },
    {
      kind: 'lab',
      lab: {
        id: 'lab-1-3-iso',
        kind: 'custom',
        title: '② 只改名字：把 G 变成 H',
        question:
          '另有一张图 $H$：顶点为 $a,b,c,d$，边为 $a\\text{–}b$、$b\\text{–}c$、$c\\text{–}a$、$a\\text{–}d$。画布上是图 $G$（顶点名为 1、2、3、4）。请把 1、2、3、4 分别改名成 $a,b,c,d$ 中的一个，使两张图的结构完全一致；再试着只改错一个名字，看哪条边对不上。改名时注意：同构要同时保持「有边」和「没有边」。',
        graph: G_ISO_G,
        allowed: ALLOWED_SIMPLE,
        params: { component: 'graph-basics', view: 'all' },
        source: { tag: 'original' },
      },
    },
    {
      kind: 'example',
      id: 'ex-1-3-main',
      label: '例 1.3（原创：在图 1.3 上区分四种「子图」）',
      text: '在图 1.3 中取 $V\'=\\{v_1,v_2,v_4\\}$。点导出子图 $G[V\']$ 的边是 $E$ 中两个端点都在 $V\'$ 内的**全部**边：$e_1=(v_1,v_2)$、$e_3=(v_1,v_4)$、$e_4=(v_2,v_4)$，共 3 条。它同时也是边导出子图 $G[\\{e_1,e_3,e_4\\}]$（这三条边的端点恰好就是 $V\'$），但它**不是生成子图**（少了顶点 $v_3$），是真子图。作为对照，$G[\\{v_1,v_2,v_3\\}]$ 只有 2 条边（$e_1,e_2$），因为 $e_3,e_4,e_5$ 都至少有一个端点落在 $V\'$ 之外。',
      graph: G_SIMPLE,
      marks: {
        vertices: { v1: ['selected'], v2: ['selected'], v4: ['selected'] },
        edges: { 'v1-v2': ['highlight'], 'v1-v4': ['highlight'], 'v2-v4': ['highlight'] },
      },
      source: { tag: 'original' },
    },
    {
      kind: 'heading',
      level: 3,
      text: '教材思考题与练习（印刷页 7–9）',
      anchor: 'sec-1-3-book',
    },
    {
      kind: 'list',
      ordered: true,
      items: [
        '思考题 1.12（p7）：阶为 $n$、边数为 $m$ 的图的生成子图、点导出子图、边导出子图分别有多少种？',
        '思考题 1.13（p8）：每个图都有自同构吗？',
        '思考题 1.14（p8，带难度标记「◇♦」）：证明定理 1.2。',
        '思考题 1.15（p8）：两个图同构有哪些必要条件？它们是充分条件吗？',
        '思考题 1.16（p8）：两个同构图的邻接矩阵有什么特征？',
        '思考题 1.17（p8）：对于同构图 $G$ 和 $H$，从 $G$ 到 $H$ 的同构（双射）唯一吗？',
        '练习 1.7（p9）：6 位同学化装舞会，两批照片上卡通角色合影情况是否可能完全一致（或完全不一致）？',
        '练习 1.8（p9）：调整路由器连线后拓扑结构改变、但按同样方式记录的度序列不变，是否可能？',
        '练习 1.9（p9）：扩展已实现的图的表示，支持点导出子图、边导出子图的构建等操作。',
      ],
      source: { tag: 'textbook', page: 7 },
    },
    {
      kind: 'heading',
      level: 3,
      text: '本节练习',
      anchor: 'sec-1-3-ex',
    },
    {
      kind: 'exercise',
      exercise: {
        id: 'ex-1-3-a',
        kind: 'understand',
        level: 1,
        prompt: '关于子图与同构，下列哪些说法正确？（可多选）',
        multi: true,
        options: [
          {
            text: '生成子图的顶点集与原图完全相同',
            correct: true,
            explain: '正确：生成子图的定义就是 $V_G=V_H$，边可以少。',
          },
          {
            text: '点导出子图 $G[V\']$ 的边集是 $E$ 中两个端点都在 $V\'$ 中的所有边',
            correct: true,
            explain: '正确：这正是点导出子图的定义。',
          },
          {
            text: '边导出子图 $G[E\']$ 的顶点集是 $E\'$ 中所有边的端点',
            correct: true,
            explain: '正确：顶点由边决定，所以 $G[E\']$ 里不会出现孤立点。',
          },
          {
            text: '两个图同构当且仅当它们的度序列相同',
            correct: false,
            explain: '不正确：度序列相同只是必要条件。$C_6$ 与 $2K_3$ 的度序列都是 $2,2,2,2,2,2$，但连通分支数不同（1 与 2），不同构。',
          },
          {
            text: '同构关系是定义在所有简单图集合上的等价关系',
            correct: true,
            explain: '正确：这正是定理 1.2 的内容（自反、对称、传递）。',
          },
        ],
        hints: ['先分清「点导出」和「边导出」各自由谁决定顶点集。', '想一个度序列相同但连通分支数不同的例子。'],
        solution:
          '正确的是前三条与最后一条。度序列相同不是同构的充分条件：$C_6$ 与 $2K_3$ 就是反例。',
        source: { tag: 'original' },
      },
    },
    {
      kind: 'exercise',
      exercise: {
        id: 'ex-1-3-b',
        kind: 'derive',
        level: 2,
        prompt: '对下图 $G$，求点导出子图 $G[\\{1,2,5\\}]$ 的边数，输入一个整数。',
        graph: G_EX13,
        answer: '3',
        validator: 'number',
        validatorParams: { expect: 3 },
        hints: [
          '点导出子图要保留 $E$ 中两个端点都在 $\\{1,2,5\\}$ 内的**所有**边。',
          '逐一检查 $G$ 的 7 条边：1–2、1–3、2–3、3–4、4–5、1–5、2–5。',
        ],
        solution:
          '$G$ 的边为 1–2、1–3、2–3、3–4、4–5、1–5、2–5。其中两个端点都在 $\\{1,2,5\\}$ 内的有 1–2、1–5、2–5，共 3 条，所以 $\\epsilon(G[\\{1,2,5\\}])=3$。注意 3–4、4–5 虽然与该集合有关，但它们的端点不都在集合内，不能算。',
        source: { tag: 'original' },
      },
    },
    {
      kind: 'exercise',
      exercise: {
        id: 'ex-1-3-c',
        kind: 'transfer',
        level: 3,
        prompt:
          '下图的顶点为 1、2、3、4，边为 1–2、2–3、3–1、3–4。另一张图 $H$ 的顶点为 $a,b,c,d$，边为 $a\\text{–}b$、$b\\text{–}c$、$c\\text{–}a$、$a\\text{–}d$。下列三个双射中，哪一个是 $G$ 到 $H$ 的同构？（单选）',
        graph: G_ISO_G,
        options: [
          {
            text: '$f(1)=b,\\ f(2)=c,\\ f(3)=a,\\ f(4)=d$',
            correct: true,
            explain:
              '正确：1–2 ↦ b–c、2–3 ↦ c–a、3–1 ↦ a–b、3–4 ↦ a–d，四条边全部对上；非边 1–4 ↦ b–d、2–4 ↦ c–d 在 $H$ 中也都不是边。',
          },
          {
            text: '$f(1)=b,\\ f(2)=c,\\ f(3)=d,\\ f(4)=a$',
            correct: false,
            explain: '不正确：边 3–1 被映成 d–b，而 $H$ 中没有边 d–b。',
          },
          {
            text: '$f(1)=a,\\ f(2)=b,\\ f(3)=c,\\ f(4)=d$',
            correct: false,
            explain: '不正确：边 3–4 被映成 c–d，而 $H$ 中没有边 c–d。',
          },
        ],
        hints: ['先看度：$G$ 中度为 3 的顶点是 3，$H$ 中度为 3 的顶点是 $a$，所以 $f(3)$ 只能是 $a$。', '再把 3 的两个邻点 1、2 映到 $a$ 的邻点 $b,c$（顺序可交换），叶子 4 映到 $d$。'],
        solution:
          '唯一正确的是第一个双射。$G$ 中度为 3 的顶点是 3，$H$ 中度为 3 的是 $a$，故 $f(3)=a$；叶子 4 必须映到叶子 $d$，即 $f(4)=d$；剩下 1、2 是 3 的两个邻点，映到 $a$ 的两个邻点 $b,c$，两种顺序都保持 1–2 这条边（对应 $b\\text{–}c$），因此该映射是同构。第二个映射把 3 映到了度为 1 的 $d$，第三个把叶子 4 映到了 $d$ 的位置但 3–4 变成了不存在的 c–d，都不成立。',
        source: { tag: 'original' },
      },
    },
    {
      kind: 'heading',
      level: 3,
      text: '复习卡',
      anchor: 'sec-1-3-cards',
    },
    {
      kind: 'cards',
      cards: [
        {
          id: 'card-1-3-1',
          front: '子图、生成子图、点导出子图、边导出子图四个词怎么区分？',
          back: '子图：$V_H\\subseteq V_G$ 且 $E_H\\subseteq E_G$。生成子图：子图且 $V_H=V_G$。点导出子图 $G[V\']$：顶点取 $V\'$，边取 $E$ 中两端都在 $V\'$ 的**全部**边。边导出子图 $G[E\']$：边取 $E\'$，顶点取 $E\'$ 中边的端点。',
          oneLine: '点导出「由点定边、不能少边」，边导出「由边定点、不会有点悬空」。',
          tags: ['子图', '易错'],
        },
        {
          id: 'card-1-3-2',
          front: '同构的定义是什么？两个图同构有哪些必要条件？',
          back: '同构是双射 $f:V_G\\mapsto V_H$，使 $(v_i,v_j)\\in E_G\\iff(f(v_i),f(v_j))\\in E_H$。必要条件：阶相同、边数相同、度序列相同——但都不充分（$C_6$ 与 $2K_3$ 反例）。',
          oneLine: '同构＝保持相邻关系的双射；阶、边数、度序列相同是必要而不充分。',
          tags: ['同构'],
        },
        {
          id: 'card-1-3-3',
          front: '定理 1.2 说了什么？它的三条性质各靠什么证明？',
          back: '定理 1.2：同构关系是所有简单图集合上的等价关系。自反用恒等映射，对称用逆双射 $f^{-1}$，传递用双射的复合 $g\\circ f$。',
          oneLine: '恒等映射、逆映射、复合映射都保持相邻关系。',
          tags: ['同构', '定理 1.2'],
        },
      ],
    },
  ],
  labs: ['lab-1-3-subgraph', 'lab-1-3-iso'],
  exercises: ['ex-1-3-a', 'ex-1-3-b', 'ex-1-3-c'],
  cards: ['card-1-3-1', 'card-1-3-2', 'card-1-3-3'],
  requires: ['sec-1-1', 'sec-1-2'],
  usedBy: ['sec-1-4'],
  terms: [
    { zh: '子图', en: 'subgraph' },
    { zh: '真子图', en: 'proper subgraph' },
    { zh: '生成子图', en: 'spanning subgraph' },
    { zh: '点导出子图', en: 'vertex-induced subgraph', aliases: ['导出子图', 'induced subgraph', 'G[V′]'] },
    { zh: '边导出子图', en: 'edge-induced subgraph', aliases: ['G[E′]'] },
    { zh: '同构', en: 'isomorphism', aliases: ['isomorphic', 'G ≅ H'] },
    { zh: '自同构', en: 'automorphism' },
    { zh: '等价类', en: 'equivalence class' },
    { zh: '彼得森图', en: 'Petersen graph' },
    { zh: '非确定性多项式时间', en: 'nondeterministic polynomial-time', aliases: ['NP'] },
    { zh: 'NP 完全', en: 'NP-complete', aliases: ['NPC'] },
  ],
};

// =====================================================================
// 1.4 图的运算（印刷页 9）
// =====================================================================

const CHEATSHEET: CheatRow[] = [
  {
    item: '度数和（握手定理）',
    condition: '$\\sum_{v\\in V}d(v)=2\\epsilon(G)$；奇度顶点个数为偶数',
    algorithm: '遍历边表，每条边给两个端点各 +1（自环 +2）',
    complexity: '$O(n+m)$',
    pitfall: '自环必须按 2 次计，否则等式与推论 1.1 一起失效',
  },
  {
    item: '简单图边数上界',
    condition: '$\\epsilon(G)\\le \\binom{n}{2}$，等号当且仅当 $G=K_n$',
    algorithm: '直接计数',
    complexity: '$O(1)$',
    pitfall: '只对简单图成立；含重边或自环时边数没有上界',
  },
  {
    item: '邻接矩阵 $\\boldsymbol{A}(G)$',
    condition: '$n\\times n$ 对称；$A_{i,j}$ = $v_i,v_j$ 共同关联的边数；行和 = 列和 = $d(v_i)$',
    algorithm: '按边表填充',
    complexity: '空间 $O(n^2)$，建表 $O(n^2+m)$',
    pitfall: '含重边时元素可大于 1；含自环时主对角元是自环数的 2 倍',
  },
  {
    item: '关联矩阵 $\\boldsymbol{M}(G)$',
    condition: '$n\\times m$；$M_{i,j}\\in\\{0,1,2\\}$；行和 = $d(v_i)$，列和恒为 2',
    algorithm: '按边表逐列填充',
    complexity: '空间 $O(nm)$',
    pitfall: '不是方阵；自环所在列写 2 而不是 1',
  },
  {
    item: '邻接表',
    condition: '外层顶点、内层邻点；空间 $O(n+m)$',
    algorithm: '双层嵌套列表',
    complexity: '空间 $O(n+m)$；随机访问 $O(\\log n)$（排序数组）到 $O(n)$（链表）',
    pitfall: '教材定义只记不同邻点，无法表示重边（图 1.1(b) 与图 1.3 邻接表相同）',
  },
  {
    item: '子图 / 生成子图',
    condition: '$V_H\\subseteq V_G$ 且 $E_H\\subseteq E_G$；$V_H=V_G$ 时为生成子图',
    algorithm: '按顶点集、边集筛选',
    complexity: '$O(n+m)$',
    pitfall: '边集包含关系要按重数比较；生成子图只看顶点集',
  },
  {
    item: '点导出 / 边导出子图',
    condition: '$G[V\']$ 取两端都在 $V\'$ 的全部边；$G[E\']$ 取 $E\'$ 的端点为顶点集',
    algorithm: '筛选边',
    complexity: '$O(n+m)$',
    pitfall: '点导出子图不能少边（图 1.5(c) 因缺 $e_7$ 而不是点导出子图）',
  },
  {
    item: '同构判定',
    condition: '存在双射 $f$ 使 $(v_i,v_j)\\in E_G\\iff(f(v_i),f(v_j))\\in E_H$',
    algorithm: '必要条件先筛（阶、边数、度序列），再找双射',
    complexity: '一般情形未知是否多项式（NP，未知 P 或 NPC）',
    pitfall: '度序列相同不充分：$C_6$ 与 $2K_3$',
  },
  {
    item: '补图',
    condition: '$\\epsilon(G)+\\epsilon(\\overline{G})=\\binom{n}{2}$；$d_{\\overline{G}}(v)=n-1-d_G(v)$',
    algorithm: '枚举顶点对，判断原图是否已有该边',
    complexity: '$O(n^2)$',
    pitfall: '只对简单图定义；补图的补图是原图',
  },
  {
    item: '并 / 交 / 不交并 / 联',
    condition: '顶点集与边集按集合运算；$V_G\\cap V_H=\\emptyset$ 时并才是 $G+H$；$\\epsilon(G\\vee H)=\\epsilon(G)+\\epsilon(H)+\\nu(G)\\nu(H)$',
    algorithm: '集合运算',
    complexity: '$O(n+m)$',
    pitfall: '$G+H$ 要求顶点集不交；$G\\vee H$ 要求 $G$、$H$ 都是简单图',
  },
  {
    item: '删边 / 删点',
    condition: '$G-E\'$ 保留全部顶点；$G-V\'$ 同时删去关联的所有边',
    algorithm: '过滤边表 / 过滤顶点表并连带删边',
    complexity: '$O(n+m)$',
    pitfall: '$G-V\'=G[V\\setminus V\']$ 总是成立，但 $G-E\'$ 与 $G[E\\setminus E\']$ 一般不同（星形反例）',
  },
];

const sec14: Section = {
  id: 'sec-1-4',
  chapter: 1,
  number: '1.4',
  title: '图的运算',
  page: 9,
  opening:
    '有了「关系」就可以做运算：删边、删点、取补、取交并、做联。先预测再验证：补图会多出几条边？联会多出几条边？',
  blocks: [
    {
      kind: 'callout',
      tone: 'tip',
      title: '考点速览',
      items: [
        '删边 $G-E\'$ 只删边、**保留全部顶点**；删点 $G-V\'$ **同时删掉它们关联的所有边**；单个对象分别简记为 $G-e$、$G-v$。',
        '补图只对简单图定义：顶点集不变、边集取「原图没有的顶点对」，于是 $\\overline{\\overline{G}}=G$、$\\epsilon(G)+\\epsilon(\\overline{G})=\\binom{n}{2}$、$d_{\\overline{G}}(v)=n-1-d_G(v)$。',
        '交、并按集合运算：$G\\cap H$ 取 $V_G\\cap V_H$ 与 $E_G\\cap E_H$，$G\\cup H$ 取 $V_G\\cup V_H$ 与 $E_G\\cup E_H$；只有 $V_G\\cap V_H=\\emptyset$ 时并才叫不交并（和）$G+H$。',
        '联 $G\\vee H$ = 不交并 + 全部跨边 $\\{(u,v)\\mid u\\in V_G,v\\in V_H\\}$，所以 $\\epsilon(G\\vee H)=\\epsilon(G)+\\epsilon(H)+\\nu(G)\\nu(H)$；图 1.9（c）= 3 条原有边 + 6 条跨边 = 9 条。',
        '自补图判据：$G\\cong\\overline{G}$ 推出 $\\epsilon(G)=\\epsilon(\\overline{G})=\\frac{1}{2}\\binom{n}{2}=\\frac{n(n-1)}{4}$ 必须是整数，所以 $n\\equiv 0$ 或 $1\\pmod 4$。',
        '易错：$G-E\'$ 与边导出子图 $G[E\\setminus E\']$ 一般不是同一个图——前者保留全部顶点，后者只留剩余边的端点（星形 $K_{1,2}$ 删一条边就是反例）；而 $G-V\'$ 与 $G[V\\setminus V\']$ 总是相同。',
        '易错：补图只对简单图定义，含重边或自环的图谈不上补图；$\\nu(G\\cup H)$ 一般小于 $\\nu(G)+\\nu(H)$，只有不交并才相等。',
        '易错：$G+H$ 与 $G\\vee H$ 都要求两侧顶点集不交——图 1.3 与图 1.7 共用同一批顶点，它们的并是 $K_4$，不能写成 $G+H$。',
      ],
    },
    {
      kind: 'p',
      text: '**先预测，再验证。** 通过定义一些对图的操作，以及图的集合上的一元和二元运算，可以基于已有的图构造出具有特定性质的新图。下面先看教材的图 1.3：它有 4 个顶点、5 条边。请先猜：它的**补图**有几条边？是哪一条？它的补图再取补图又是什么？',
      source: { tag: 'supplement' },
    },
    {
      kind: 'callout',
      tone: 'tip',
      title: '本节路线',
      text: '① 预测并验证补图 → ② 删边与删点（以及它们与导出子图的关系）→ ③ 补图与自补图 → ④ 交、并、不交并与联 → ⑤ 例题、自测与章末速查。',
    },
    {
      kind: 'lab',
      lab: {
        id: 'lab-1-4-complement',
        kind: 'custom',
        title: '① 先猜补图：图 1.3 的补图长什么样',
        question:
          '图 1.3 有 4 个顶点、5 条边，$K_4$ 有 6 条边。先预测：补图有几条边？是哪一条？再点「补图」验证，并数一数补图里每个顶点的度与原图的度之间有什么关系（提示：$\\delta$ 与 $\\Delta$ 的和是 $n-1$）。',
        graph: G_SIMPLE,
        allowed: ALLOWED_SIMPLE,
        params: { component: 'graph-ops', op: 'complement', graphA: G_SIMPLE },
        source: { tag: 'original' },
      },
    },
    {
      kind: 'heading',
      level: 3,
      text: '删边与删点',
      anchor: 'sec-1-4-delete',
    },
    {
      kind: 'p',
      text: '对于图 $G=\\langle V,E\\rangle$，从 $G$ 中**删除**（delete）边子集 $E\'\\subseteq E$，剩余的子图记作 $G-E\'$；仅删除一条边 $e\\in E$ 时，$G-\\{e\\}$ 可简单记作 $G-e$。从 $G$ 中删除边时，并不删除边的端点。例如对图 1.1（b），图 1.5（a）就是 $G-\\{e_1,e_7\\}$。',
      source: { tag: 'textbook', page: 9 },
    },
    {
      kind: 'p',
      text: '从 $G$ 中删除顶点子集 $V\'\\subseteq V$，剩余的子图记作 $G-V\'$；仅删除一个顶点 $v\\in V$ 时，$G-\\{v\\}$ 可简单记作 $G-v$。从 $G$ 中删除顶点时，同时删除其关联的所有边。例如对图 1.1（b），图 1.5（b）就是 $G-v_1$。',
      source: { tag: 'textbook', page: 10 },
    },
    {
      kind: 'definition',
      id: 'def-delete',
      label: '定义　删除边与删除顶点',
      text: '$G-E\'$：删除边子集 $E\'$ 后剩余的子图，**不删除边的端点**。$G-V\'$：删除顶点子集 $V\'$ 后剩余的子图，**同时删除它们关联的所有边**。单条边、单个顶点的情形分别简记为 $G-e$、$G-v$。',
      counterexample:
        '「$G-E\'$」与「边导出子图 $G[E\\setminus E\']$」不是一回事：前者保留全部顶点，后者只保留剩余边的端点。取星形 $K_{1,2}$（中心 $a$、叶子 $b,c$，边为 $ab$、$ac$），删掉 $ab$ 后 $G-ab$ 仍有 3 个顶点（$b$ 变成孤立点），而 $G[E\\setminus\\{ab\\}]$ 只有 2 个顶点。反过来，$G-V\'$ 与点导出子图 $G[V\\setminus V\']$ 总是相同（思考题 1.19）。',
      source: { tag: 'textbook', page: 9 },
    },
    {
      kind: 'figure',
      id: 'fig-star',
      caption: '思考题 1.18 的反例（原创）：星形 $K_{1,2}$，删掉边 $a\\text{–}b$ 后 $b$ 成为孤立点',
      source: { tag: 'supplement', page: 9, bookRef: '思考题 1.18 的补充反例' },
      graph: G_STAR,
      note: '$G-ab$ 有 3 个顶点（$a,b,c$），而 $G[E\\setminus\\{ab\\}]$ 只有 2 个顶点（$a,c$）。两者边集相同、顶点集不同，所以不是同一个图。',
    },
    {
      kind: 'heading',
      level: 3,
      text: '补图与自补图',
      anchor: 'sec-1-4-complement',
    },
    {
      kind: 'definition',
      id: 'def-complement',
      label: '定义　补图与自补图',
      text: '简单图 $G=\\langle V,E\\rangle$ 的**补图**（complement）是以 $V$ 为顶点集、$\\{(u,v)\\mid (u,v)\\notin E\\}$ 为边集的简单图，记作 $\\overline{G}$。若图 $G$ 和 $\\overline{G}$ 同构，则称 $G$ 是**自补图**（self-complementary graph）。例如图 1.7 是图 1.3 的补图，图 1.8 是自补图。',
      counterexample:
        '补图只对**简单图**定义：含重边或自环的图谈不上补图（教材在定义里就限定了简单图）。补图也不是「把边反过来」——顶点集不变，只是把「原来没有的顶点对」补上：图 1.3 有 5 条边，补图（图 1.7）只有 1 条边 $v_1\\text{–}v_3$。',
      source: { tag: 'textbook', page: 10 },
    },
    {
      kind: 'figure',
      id: 'fig-1-7',
      caption: '图 1.7　图 1.3 所示简单图的补图：只含一条边 $e_6=(v_1,v_3)$',
      source: { tag: 'textbook', page: 10 },
      graph: G_COMP,
      note: '$v_2$、$v_4$ 在补图中是孤立点。原图有 5 条边、$K_4$ 有 6 条边，所以补图恰好补上缺的 $v_1\\text{–}v_3$。',
    },
    {
      kind: 'figure',
      id: 'fig-1-8',
      caption: '图 1.8　自补图：4 个顶点、3 条边',
      source: { tag: 'textbook', page: 10 },
      graph: G_SC,
      note: '它的补图含 $v_1\\text{–}v_3$、$v_2\\text{–}v_4$、$v_3\\text{–}v_4$，也就是路 $v_1\\text{–}v_3\\text{–}v_4\\text{–}v_2$，与原图（路 $v_3\\text{–}v_2\\text{–}v_1\\text{–}v_4$）同构，所以它是自补图。',
    },
    {
      kind: 'formula',
      tex: '\\epsilon(G)+\\epsilon(\\overline{G})=\\binom{n}{2}, \\qquad d_{\\overline{G}}(v)=n-1-d_G(v)',
      label: '补图的两个基本关系（补充讲解）',
      source: { tag: 'supplement' },
    },
    {
      kind: 'heading',
      level: 3,
      text: '交、并、不交并与联',
      anchor: 'sec-1-4-ops',
    },
    {
      kind: 'definition',
      id: 'def-union-intersection',
      label: '定义　交、并、不交并（和）与联',
      text: '对于图 $G=\\langle V_G,E_G\\rangle$ 和 $H=\\langle V_H,E_H\\rangle$：它们的**交**（intersection）是以 $V_G\\cap V_H$ 为顶点集、$E_G\\cap E_H$ 为边集的图，记作 $G\\cap H$；它们的**并**（union）是以 $V_G\\cup V_H$ 为顶点集、$E_G\\cup E_H$ 为边集的图，记作 $G\\cup H$。若 $V_G\\cap V_H=\\emptyset$，则 $G\\cup H$ 称作**不交并**（disjoint union），又称**和**（sum），记作 $G+H$。简单图 $G$ 和 $H$ 的**联**（join）是向图 $G+H$ 中增加边的集合 $\\{(u,v)\\mid u\\in V_G,\\ v\\in V_H\\}$ 得到的简单图，记作 $G\\vee H$。',
      counterexample:
        '「$G+H$」只在顶点集不交时才有定义：图 1.3 与图 1.7 共用同一批顶点，它们的并是 $K_4$，不能写成 $G+H$。联 $G\\vee H$ 建立在不交并之上，所以两侧顶点集必须不交；并且定义里要求 $G$、$H$ 都是简单图——若其中一张含自环或重边，$G\\vee H$ 就不是简单图。',
      source: { tag: 'textbook', page: 10 },
    },
    {
      kind: 'p',
      text: '教材给了两个例子：图 1.3 和图 1.7 的并如图 1.4 所示（正是完全图 $K_4$）；图 1.9（a）和图 1.9（b）所示两个图的联如图 1.9（c）所示。',
      source: { tag: 'textbook', page: 10 },
    },
    {
      kind: 'figure',
      id: 'fig-1-9-a',
      caption: '图 1.9（a）　图 $G$：顶点 $\\{v_1,v_2\\}$，一条边 $v_1\\text{–}v_2$',
      source: { tag: 'textbook', page: 11 },
      graph: G_JOIN_A,
    },
    {
      kind: 'figure',
      id: 'fig-1-9-b',
      caption: '图 1.9（b）　图 $H$：顶点 $\\{v_3,v_4,v_5\\}$，两条边 $v_3\\text{–}v_4$、$v_4\\text{–}v_5$',
      source: { tag: 'textbook', page: 11 },
      graph: G_JOIN_B,
    },
    {
      kind: 'figure',
      id: 'fig-1-9-c',
      caption: '图 1.9（c）　$G\\vee H$：5 个顶点、9 条边（原有 3 条 + 新增 6 条）',
      source: { tag: 'textbook', page: 11 },
      graph: G_JOIN,
      note: '新增的 6 条边正是 $V_G\\times V_H$ 的全部配对：$v_1v_3,v_1v_4,v_1v_5,v_2v_3,v_2v_4,v_2v_5$。',
    },
    {
      kind: 'formula',
      tex: '\\epsilon(G\\vee H)=\\epsilon(G)+\\epsilon(H)+\\nu(G)\\cdot\\nu(H)',
      label: '联的边数（补充讲解）：内部边 + 全部跨边',
      source: { tag: 'supplement' },
    },
    {
      kind: 'lab',
      lab: {
        id: 'lab-1-4-union',
        kind: 'custom',
        title: '② 并：图 1.3 ∪ 图 1.7',
        question:
          '图 1.3（4 个顶点 5 条边）与图 1.7（4 个顶点 1 条边 $v_1\\text{–}v_3$）共用同一批顶点。先预测：它们的并有几个顶点、几条边？多出来的是哪一条边？再点「并」验证，看看是不是教材的图 1.4（完全图 $K_4$）。',
        graph: G_SIMPLE,
        allowed: ALLOWED_SIMPLE,
        params: { component: 'graph-ops', op: 'union', graphA: G_SIMPLE, graphB: G_COMP },
        source: { tag: 'original' },
      },
    },
    {
      kind: 'lab',
      lab: {
        id: 'lab-1-4-intersection',
        kind: 'custom',
        title: '③ 交：图 1.3 ∩ 图 1.7',
        question:
          '同一对图取交。先预测：交图的顶点集是什么（$V_G\\cap V_H$）？边集是什么（$E_G\\cap E_H$）？再点「交」验证。特别注意：交图的顶点集由顶点集的交给出，所以即使一条边都没有，交图也不是零图。',
        graph: G_SIMPLE,
        allowed: ALLOWED_SIMPLE,
        params: { component: 'graph-ops', op: 'intersection', graphA: G_SIMPLE, graphB: G_COMP },
        source: { tag: 'original' },
      },
    },
    {
      kind: 'lab',
      lab: {
        id: 'lab-1-4-join',
        kind: 'custom',
        title: '④ 联：图 1.9（a）∨ 图 1.9（b）',
        question:
          '$G$ 有 2 个顶点 1 条边，$H$ 有 3 个顶点 2 条边，两侧顶点集不交。先预测：$G\\vee H$ 有几个顶点、几条边？其中新增的跨边有几条？再点「联」验证，并对照教材的图 1.9（c）。',
        graph: G_JOIN_A,
        allowed: ALLOWED_SIMPLE,
        params: { component: 'graph-ops', op: 'join', graphA: G_JOIN_A, graphB: G_JOIN_B },
        source: { tag: 'original' },
      },
    },
    {
      kind: 'example',
      id: 'ex-1-4-main',
      label: '例 1.4（原创：图 1.3 与图 1.7 的并、交）',
      text: '设 $G$ 为图 1.3，$H$ 为图 1.7。两者顶点集相同（$\\{v_1,v_2,v_3,v_4\\}$），$E_G=\\{v_1v_2,v_2v_3,v_1v_4,v_2v_4,v_3v_4\\}$，$E_H=\\{v_1v_3\\}$。于是 $G\\cup H$ 的顶点集仍是这 4 个顶点，边集为 $E_G\\cup E_H$，共 6 条边——正好是 4 阶完全图 $K_4$（教材图 1.4），高亮的那条边 $v_1\\text{–}v_3$ 就是并运算补上的那一条。而 $G\\cap H$ 的顶点集仍是这 4 个顶点，边集 $E_G\\cap E_H=\\emptyset$，所以它是一个 **4 阶空图**（4 个孤立点），既不是零图也不是平凡图。',
      graph: G_K4,
      marks: { edges: { 'v1-v3': ['highlight'] } },
      source: { tag: 'original' },
    },
    {
      kind: 'p',
      text: '把几个思考题的要点补上（补充讲解）：**思考题 1.20**——空图的补图是完全图，完全图的补图是空图，$r$ 正则图的补图是 $(n-1-r)$ 正则图。**思考题 1.21**——若 $G\\cong H$，则 $\\overline{G}\\cong\\overline{H}$（把同构双射原样用在补图上即可）。**思考题 1.22、1.23**——$G$ 与 $\\overline{G}$ 顶点集相同、边集互补，$\\epsilon(G)+\\epsilon(\\overline{G})=\\binom{n}{2}$，$d_{\\overline{G}}(v)=n-1-d_G(v)$；把 $\\boldsymbol{A}(G)$ 的 0 与 1 互换（对角线保持 0）就得到 $\\boldsymbol{A}(\\overline{G})$。**思考题 1.24**（自补图）——自补图的阶 $n$ 必须满足 $n\\equiv 0$ 或 $1\\pmod 4$，因为 $G\\cong\\overline{G}$ 推出 $\\epsilon(G)=\\epsilon(\\overline{G})=\\frac{1}{2}\\binom{n}{2}=\\frac{n(n-1)}{4}$，而这个数必须是整数。',
      source: { tag: 'supplement', page: 10, bookRef: '思考题 1.20–1.24 的补充解答' },
    },
    {
      kind: 'heading',
      level: 3,
      text: '教材思考题与练习（印刷页 9–11）',
      anchor: 'sec-1-4-book',
    },
    {
      kind: 'list',
      ordered: true,
      items: [
        '思考题 1.18（p9）：对于边子集 $E\'\\subseteq E$，比较图 $G-E\'$ 和边导出子图 $G[E\\setminus E\']$。',
        '思考题 1.19（p10）：对于顶点子集 $V\'\\subseteq V$，比较图 $G-V\'$ 和点导出子图 $G[V\\setminus V\']$。',
        '思考题 1.20（p10）：空图、完全图、正则图的补图分别是什么？',
        '思考题 1.21（p10）：若图 $G$ 和 $H$ 同构，则 $\\overline{G}$ 和 $\\overline{H}$ 也同构吗？',
        '思考题 1.22（p10）：图 $G$ 和 $\\overline{G}$ 有什么关系？',
        '思考题 1.23（p10）：图 $G$ 和 $\\overline{G}$ 的阶、边数、度序列、邻接矩阵分别有什么关系？',
        '思考题 1.24（p10，带难度标记「◇」）：自补图的阶、边数、度序列、邻接矩阵分别有什么特征？',
        '思考题 1.25（p10）：图 $G$、$H$、$G\\cap H$、$G+H$、$G\\vee H$ 中，哪些具有子图关系？',
        '练习 1.10（p11）：扩展已实现的图的表示，支持删除边（集）、删除顶点（集）、补图、交、并、不交并、联等运算。',
      ],
      source: { tag: 'textbook', page: 9 },
    },
    {
      kind: 'heading',
      level: 3,
      text: '本节练习',
      anchor: 'sec-1-4-ex',
    },
    {
      kind: 'exercise',
      exercise: {
        id: 'ex-1-4-a',
        kind: 'understand',
        level: 1,
        prompt: '关于图的运算（设涉及的图都是简单图），下列哪些说法正确？（可多选）',
        multi: true,
        options: [
          {
            text: '$\\overline{\\overline{G}}=G$',
            correct: true,
            explain: '正确：补图把「有边」与「没有边」互换，两次互换回到原图。',
          },
          {
            text: '阶为 $n$ 的简单图满足 $\\epsilon(G)+\\epsilon(\\overline{G})=\\binom{n}{2}$',
            correct: true,
            explain: '正确：$G$ 与 $\\overline{G}$ 的边集恰好构成 $K_n$ 的全部边。',
          },
          {
            text: '$\\nu(G\\cup H)=\\nu(G)+\\nu(H)$',
            correct: false,
            explain: '不正确：顶点集取并集，只有当 $V_G\\cap V_H=\\emptyset$（不交并）时才有 $\\nu(G+H)=\\nu(G)+\\nu(H)$。',
          },
          {
            text: '$\\epsilon(G\\vee H)=\\epsilon(G)+\\epsilon(H)+\\nu(G)\\nu(H)$',
            correct: true,
            explain: '正确：联在不交并的基础上把 $V_G\\times V_H$ 的每一对都连上，共 $\\nu(G)\\nu(H)$ 条新边。',
          },
          {
            text: '删点会连带删掉它关联的所有边，删边不会删掉端点',
            correct: true,
            explain: '正确：这正是 $G-V\'$ 与 $G-E\'$ 的区别。',
          },
        ],
        hints: ['并的顶点集是 $V_G\\cup V_H$，不是两边的阶相加。', '联新增的边数等于两侧顶点数的乘积。'],
        solution:
          '正确的是：$\\overline{\\overline{G}}=G$、$\\epsilon(G)+\\epsilon(\\overline{G})=\\binom{n}{2}$、$\\epsilon(G\\vee H)=\\epsilon(G)+\\epsilon(H)+\\nu(G)\\nu(H)$，以及「删点连带删边、删边保留端点」。并的阶一般小于两边阶之和，只有不交并才相等。',
        source: { tag: 'original' },
      },
    },
    {
      kind: 'exercise',
      exercise: {
        id: 'ex-1-4-b',
        kind: 'derive',
        level: 2,
        prompt: '下图是一个 5 阶、4 条边的简单图。求它的补图 $\\overline{G}$ 的边数，输入一个整数。',
        graph: G_EX14,
        answer: '6',
        validator: 'number',
        validatorParams: { expect: 6 },
        hints: ['$K_5$ 有 $\\binom{5}{2}=10$ 条边。', '补图的边就是 $K_5$ 中原图没有的边。'],
        solution:
          '$\\epsilon(\\overline{G})=\\binom{5}{2}-\\epsilon(G)=10-4=6$。也可以直接数：原图是路 $1\\text{–}2\\text{–}3\\text{–}4\\text{–}5$，补图含 1–3、1–4、1–5、2–4、2–5、3–5 共 6 条边。顺带验证：$\\epsilon(G)+\\epsilon(\\overline{G})=4+6=10=\\binom{5}{2}$，$d_{\\overline{G}}(1)=4-1=3$。',
        source: { tag: 'original' },
      },
    },
    {
      kind: 'exercise',
      exercise: {
        id: 'ex-1-4-c',
        kind: 'transfer',
        level: 3,
        prompt:
          '下图是教材的图 1.8（4 个顶点、3 条边）。设 $H$ 是与它顶点集不交的 2 阶空图（2 个孤立点）。求联 $G\\vee H$ 的边数，输入一个整数。',
        graph: G_SC,
        answer: '11',
        validator: 'number',
        validatorParams: { expect: 11 },
        hints: [
          '联要求两侧顶点集不交，先确认 $G$、$H$ 都是简单图。',
          '新增的跨边有 $\\nu(G)\\cdot\\nu(H)$ 条。',
          '$\\epsilon(G\\vee H)=\\epsilon(G)+\\epsilon(H)+\\nu(G)\\nu(H)$。',
        ],
        solution:
          '$G$ 有 4 个顶点、3 条边；$H$ 有 2 个顶点、0 条边。联在不交并的基础上把两侧的每一对顶点都连上，新增 $4\\times 2=8$ 条边，所以 $\\epsilon(G\\vee H)=3+0+8=11$。此时 $G\\vee H$ 有 6 个顶点；对照 $K_6$ 的 15 条边，缺的 4 条正是 $H$ 内部那对顶点之间的边与 $G$ 内部没有的 3 条边。',
        source: { tag: 'original' },
      },
    },
    {
      kind: 'heading',
      level: 3,
      text: '复习卡',
      anchor: 'sec-1-4-cards',
    },
    {
      kind: 'cards',
      cards: [
        {
          id: 'card-1-4-1',
          front: '补图的边数与度分别怎么算？补图对什么图才有定义？',
          back: '只对**简单图**有定义。$\\epsilon(G)+\\epsilon(\\overline{G})=\\binom{n}{2}$；对每个顶点 $d_{\\overline{G}}(v)=n-1-d_G(v)$；$\\overline{\\overline{G}}=G$。',
          oneLine: '补图把「有边」换成「没有边」，顶点集不变。',
          tags: ['补图'],
        },
        {
          id: 'card-1-4-2',
          front: '$G\\cap H$、$G\\cup H$、$G+H$、$G\\vee H$ 的顶点集与边集分别是什么？',
          back: '交：$V_G\\cap V_H$、$E_G\\cap E_H$；并：$V_G\\cup V_H$、$E_G\\cup E_H$；当 $V_G\\cap V_H=\\emptyset$ 时并才叫不交并（和）$G+H$；联 $G\\vee H$ 是在 $G+H$ 上再加全部跨边 $\\{(u,v)\\mid u\\in V_G,v\\in V_H\\}$，边数为 $\\epsilon(G)+\\epsilon(H)+\\nu(G)\\nu(H)$。',
          oneLine: '交、并按集合运算；$+$ 要求顶点不交；$\\vee$ 在 $+$ 上把所有跨边补满。',
          tags: ['图运算', '易错'],
        },
        {
          id: 'card-1-4-3',
          front: '$G-E\'$ 与 $G[E\\setminus E\']$、$G-V\'$ 与 $G[V\\setminus V\']$ 是否相同？',
          back: '$G-V\'$ 与 $G[V\\setminus V\']$ 总是相同。$G-E\'$ 与 $G[E\\setminus E\']$ 的边集相同，但顶点集可能不同：前者保留全部顶点，后者只保留剩余边的端点（星形 $K_{1,2}$ 删一条边就是反例）。',
          oneLine: '删点 = 点导出子图；删边 ≠ 边导出子图（顶点可能变少）。',
          tags: ['易错', '删点删边'],
        },
      ],
    },
    {
      kind: 'heading',
      level: 3,
      text: '章末速查表',
      anchor: 'sec-1-4-cheat',
    },
    {
      kind: 'cheatsheet',
      rows: CHEATSHEET,
    },
  ],
  labs: ['lab-1-4-complement', 'lab-1-4-union', 'lab-1-4-intersection', 'lab-1-4-join'],
  exercises: ['ex-1-4-a', 'ex-1-4-b', 'ex-1-4-c'],
  cards: ['card-1-4-1', 'card-1-4-2', 'card-1-4-3'],
  requires: ['sec-1-1', 'sec-1-2', 'sec-1-3'],
  usedBy: [],
  terms: [
    { zh: '删除', en: 'delete', aliases: ['G − E′', 'G − V′'] },
    { zh: '补图', en: 'complement', aliases: ['G 上加横线'] },
    { zh: '自补图', en: 'self-complementary graph' },
    { zh: '交', en: 'intersection', aliases: ['G ∩ H'] },
    { zh: '并', en: 'union', aliases: ['G ∪ H'] },
    { zh: '不交并', en: 'disjoint union', aliases: ['和', 'sum', 'G + H'] },
    { zh: '联', en: 'join', aliases: ['G ∨ H'] },
  ],
};

export const ch01: Chapter = {
  number: 1,
  title: '图的基本概念',
  page: 1,
  opening:
    '柯尼斯堡有 4 片陆地、7 座桥。欧拉把陆地画成顶点、把桥画成边，问题就变成：能不能一次走遍 7 条边？本章先把这张「图」的定义、表示、关系和运算讲清楚，后面所有章节都建立在这些概念之上。',
  sections: [sec11, sec12, sec13, sec14],
  cheatsheet: CHEATSHEET,
};
