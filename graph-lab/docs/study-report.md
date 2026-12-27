# 图论正文学习入口核对表

正文 10 章、30 节，配有 76 条概念速记。[思考题库](https://teng78.github.io/graph-lab/#/thinking)按印刷题号收录 373 道，共 1372 步推导。每题另有题意、直觉、例子、易错点和关联阅读。

附录 A 有 71 条提示，附录 B 有 99 道证明，均能从对应题解跳转。它们与站内分步解析分开标注。第 7.2 节没有独立编号的思考题，列出的 7.7 与 7.19 只在原节计数。第 7.15、10.32、10.33 题按教材勘误处理。

| 章前导读 | 小节 | 概念速记 | 题号 | 题数 | 推导步数 | 附录 A | 附录 B |
|---|---:|---:|---|---:|---:|---:|---:|
| [1 图的基本概念](https://teng78.github.io/graph-lab/#/sec-1-1#overview) | 4 | [8 条](https://teng78.github.io/graph-lab/#/sec-1-1#memory) | [1.1 – 1.25](https://teng78.github.io/graph-lab/#/thinking#chapter-1) | 25 | 75 | 3 | 3 |
| [2 连通和遍历](https://teng78.github.io/graph-lab/#/sec-2-1#overview) | 3 | [7 条](https://teng78.github.io/graph-lab/#/sec-2-1#memory) | [2.1 – 2.47](https://teng78.github.io/graph-lab/#/thinking#chapter-2) | 47 | 147 | 10 | 13 |
| [3 圈和遍历](https://teng78.github.io/graph-lab/#/sec-3-1#overview) | 4 | [8 条](https://teng78.github.io/graph-lab/#/sec-3-1#memory) | [3.1 – 3.54](https://teng78.github.io/graph-lab/#/thinking#chapter-3) | 54 | 195 | 8 | 8 |
| [4 连通度](https://teng78.github.io/graph-lab/#/sec-4-1#overview) | 2 | [7 条](https://teng78.github.io/graph-lab/#/sec-4-1#memory) | [4.1 – 4.41](https://teng78.github.io/graph-lab/#/thinking#chapter-4) | 41 | 155 | 4 | 7 |
| [5 匹配](https://teng78.github.io/graph-lab/#/sec-5-1#overview) | 2 | [8 条](https://teng78.github.io/graph-lab/#/sec-5-1#memory) | [5.1 – 5.34](https://teng78.github.io/graph-lab/#/thinking#chapter-5) | 34 | 134 | 5 | 7 |
| [6 赋权图](https://teng78.github.io/graph-lab/#/sec-6-1#overview) | 4 | [8 条](https://teng78.github.io/graph-lab/#/sec-6-1#memory) | [6.1 – 6.19](https://teng78.github.io/graph-lab/#/thinking#chapter-6) | 19 | 87 | 7 | 6 |
| [7 有向图](https://teng78.github.io/graph-lab/#/sec-7-1#overview) | 5 | [8 条](https://teng78.github.io/graph-lab/#/sec-7-1#memory) | [7.1 – 7.36](https://teng78.github.io/graph-lab/#/thinking#chapter-7) | 36 | 127 | 8 | 11 |
| [8 独立、覆盖和支配](https://teng78.github.io/graph-lab/#/sec-8-1#overview) | 2 | [8 条](https://teng78.github.io/graph-lab/#/sec-8-1#memory) | [8.1 – 8.46](https://teng78.github.io/graph-lab/#/thinking#chapter-8) | 46 | 159 | 16 | 22 |
| [9 染色](https://teng78.github.io/graph-lab/#/sec-9-1#overview) | 2 | [7 条](https://teng78.github.io/graph-lab/#/sec-9-1#memory) | [9.1 – 9.32](https://teng78.github.io/graph-lab/#/thinking#chapter-9) | 32 | 131 | 5 | 15 |
| [10 平面](https://teng78.github.io/graph-lab/#/sec-10-1#overview) | 2 | [7 条](https://teng78.github.io/graph-lab/#/sec-10-1#memory) | [10.1 – 10.39](https://teng78.github.io/graph-lab/#/thinking#chapter-10) | 39 | 162 | 5 | 7 |

## 就地展开的交互图解

256 / 256 处定义、定理和算法提供就地图解，42 / 42 处算法另有实验入口，373 / 373 道思考题提供关联图解。相同模型可以从不同例子开始。全站共用 72 个模型、245 种预设情形、1161 帧。帧数按预设计算，不包括拖动、改选或自行编辑完整实验产生的状态。

| 小节 | 节首预设 | 配图解的定义、定理和算法 | 其中算法 | 思考题 | 迁移 |
|---|---:|---:|---:|---:|---|
| [1.1 图的定义](https://teng78.github.io/graph-lab/#/sec-1-1#lesson) | [4 种](https://teng78.github.io/graph-lab/#/sec-1-1#visual) | 9 / 9 | 0 | [8 题](https://teng78.github.io/graph-lab/#/sec-1-1#thinking) | [跨章想一想](https://teng78.github.io/graph-lab/#/sec-1-1#transfer) |
| [1.2 图的表示](https://teng78.github.io/graph-lab/#/sec-1-2#lesson) | [3 种](https://teng78.github.io/graph-lab/#/sec-1-2#visual) | 3 / 3 | 0 | [3 题](https://teng78.github.io/graph-lab/#/sec-1-2#thinking) | [跨章想一想](https://teng78.github.io/graph-lab/#/sec-1-2#transfer) |
| [1.3 图的关系](https://teng78.github.io/graph-lab/#/sec-1-3#lesson) | [2 种](https://teng78.github.io/graph-lab/#/sec-1-3#visual) | 5 / 5 | 0 | [6 题](https://teng78.github.io/graph-lab/#/sec-1-3#thinking) | [跨章想一想](https://teng78.github.io/graph-lab/#/sec-1-3#transfer) |
| [1.4 图的运算](https://teng78.github.io/graph-lab/#/sec-1-4#lesson) | [3 种](https://teng78.github.io/graph-lab/#/sec-1-4#visual) | 3 / 3 | 0 | [8 题](https://teng78.github.io/graph-lab/#/sec-1-4#thinking) | [跨章想一想](https://teng78.github.io/graph-lab/#/sec-1-4#transfer) |
| [2.1 连通和 DFS](https://teng78.github.io/graph-lab/#/sec-2-1#lesson) | [3 种](https://teng78.github.io/graph-lab/#/sec-2-1#visual) | 7 / 7 | 2 | [15 题](https://teng78.github.io/graph-lab/#/sec-2-1#thinking) | [跨章想一想](https://teng78.github.io/graph-lab/#/sec-2-1#transfer) |
| [2.2 割点和割边](https://teng78.github.io/graph-lab/#/sec-2-2#lesson) | [3 种](https://teng78.github.io/graph-lab/#/sec-2-2#visual) | 8 / 8 | 1 | [17 题](https://teng78.github.io/graph-lab/#/sec-2-2#thinking) | [跨章想一想](https://teng78.github.io/graph-lab/#/sec-2-2#transfer) |
| [2.3 距离和 BFS](https://teng78.github.io/graph-lab/#/sec-2-3#lesson) | [3 种](https://teng78.github.io/graph-lab/#/sec-2-3#visual) | 10 / 10 | 1 | [15 题](https://teng78.github.io/graph-lab/#/sec-2-3#thinking) | [跨章想一想](https://teng78.github.io/graph-lab/#/sec-2-3#transfer) |
| [3.1 圈和树](https://teng78.github.io/graph-lab/#/sec-3-1#lesson) | [3 种](https://teng78.github.io/graph-lab/#/sec-3-1#visual) | 6 / 6 | 1 | [15 题](https://teng78.github.io/graph-lab/#/sec-3-1#thinking) | [跨章想一想](https://teng78.github.io/graph-lab/#/sec-3-1#transfer) |
| [3.2 二分图](https://teng78.github.io/graph-lab/#/sec-3-2#lesson) | [3 种](https://teng78.github.io/graph-lab/#/sec-3-2#visual) | 5 / 5 | 1 | [13 题](https://teng78.github.io/graph-lab/#/sec-3-2#thinking) | [跨章想一想](https://teng78.github.io/graph-lab/#/sec-3-2#transfer) |
| [3.3 欧拉图](https://teng78.github.io/graph-lab/#/sec-3-3#lesson) | [3 种](https://teng78.github.io/graph-lab/#/sec-3-3#visual) | 9 / 9 | 2 | [13 题](https://teng78.github.io/graph-lab/#/sec-3-3#thinking) | [跨章想一想](https://teng78.github.io/graph-lab/#/sec-3-3#transfer) |
| [3.4 哈密尔顿图](https://teng78.github.io/graph-lab/#/sec-3-4#lesson) | [3 种](https://teng78.github.io/graph-lab/#/sec-3-4#visual) | 5 / 5 | 1 | [13 题](https://teng78.github.io/graph-lab/#/sec-3-4#thinking) | [跨章想一想](https://teng78.github.io/graph-lab/#/sec-3-4#transfer) |
| [4.1 块](https://teng78.github.io/graph-lab/#/sec-4-1#lesson) | [3 种](https://teng78.github.io/graph-lab/#/sec-4-1#visual) | 7 / 7 | 1 | [16 题](https://teng78.github.io/graph-lab/#/sec-4-1#thinking) | [跨章想一想](https://teng78.github.io/graph-lab/#/sec-4-1#transfer) |
| [4.2 割集和连通度](https://teng78.github.io/graph-lab/#/sec-4-2#lesson) | [2 种](https://teng78.github.io/graph-lab/#/sec-4-2#visual) | 11 / 11 | 1 | [25 题](https://teng78.github.io/graph-lab/#/sec-4-2#thinking) | [跨章想一想](https://teng78.github.io/graph-lab/#/sec-4-2#transfer) |
| [5.1 匹配和最大匹配](https://teng78.github.io/graph-lab/#/sec-5-1#lesson) | [3 种](https://teng78.github.io/graph-lab/#/sec-5-1#visual) | 12 / 12 | 5 | [20 题](https://teng78.github.io/graph-lab/#/sec-5-1#thinking) | [跨章想一想](https://teng78.github.io/graph-lab/#/sec-5-1#transfer) |
| [5.2 完美匹配](https://teng78.github.io/graph-lab/#/sec-5-2#lesson) | [3 种](https://teng78.github.io/graph-lab/#/sec-5-2#visual) | 4 / 4 | 1 | [14 题](https://teng78.github.io/graph-lab/#/sec-5-2#thinking) | [跨章想一想](https://teng78.github.io/graph-lab/#/sec-5-2#transfer) |
| [6.1 赋权图和距离](https://teng78.github.io/graph-lab/#/sec-6-1#lesson) | [3 种](https://teng78.github.io/graph-lab/#/sec-6-1#visual) | 5 / 5 | 1 | [5 题](https://teng78.github.io/graph-lab/#/sec-6-1#thinking) | [跨章想一想](https://teng78.github.io/graph-lab/#/sec-6-1#transfer) |
| [6.2 最小生成树](https://teng78.github.io/graph-lab/#/sec-6-2#lesson) | [3 种](https://teng78.github.io/graph-lab/#/sec-6-2#visual) | 6 / 6 | 2 | [7 题](https://teng78.github.io/graph-lab/#/sec-6-2#thinking) | [跨章想一想](https://teng78.github.io/graph-lab/#/sec-6-2#transfer) |
| [6.3 赋权欧拉图](https://teng78.github.io/graph-lab/#/sec-6-3#lesson) | [3 种](https://teng78.github.io/graph-lab/#/sec-6-3#visual) | 5 / 5 | 1 | [4 题](https://teng78.github.io/graph-lab/#/sec-6-3#thinking) | [跨章想一想](https://teng78.github.io/graph-lab/#/sec-6-3#transfer) |
| [6.4 赋权哈密尔顿图](https://teng78.github.io/graph-lab/#/sec-6-4#lesson) | [3 种](https://teng78.github.io/graph-lab/#/sec-6-4#visual) | 11 / 11 | 2 | [3 题](https://teng78.github.io/graph-lab/#/sec-6-4#thinking) | [跨章想一想](https://teng78.github.io/graph-lab/#/sec-6-4#transfer) |
| [7.1 有向图的定义](https://teng78.github.io/graph-lab/#/sec-7-1#lesson) | [4 种](https://teng78.github.io/graph-lab/#/sec-7-1#visual) | 12 / 12 | 1 | [5 题](https://teng78.github.io/graph-lab/#/sec-7-1#thinking) | [跨章想一想](https://teng78.github.io/graph-lab/#/sec-7-1#transfer) |
| [7.2 有向图的表示](https://teng78.github.io/graph-lab/#/sec-7-2#lesson) | [4 种](https://teng78.github.io/graph-lab/#/sec-7-2#visual) | 5 / 5 | 1 | [2 道关联题](https://teng78.github.io/graph-lab/#/sec-7-2#thinking) | [跨章想一想](https://teng78.github.io/graph-lab/#/sec-7-2#transfer) |
| [7.3 有向图的连通](https://teng78.github.io/graph-lab/#/sec-7-3#lesson) | [3 种](https://teng78.github.io/graph-lab/#/sec-7-3#visual) | 15 / 15 | 3 | [13 题](https://teng78.github.io/graph-lab/#/sec-7-3#thinking) | [跨章想一想](https://teng78.github.io/graph-lab/#/sec-7-3#transfer) |
| [7.4 有向图的距离](https://teng78.github.io/graph-lab/#/sec-7-4#lesson) | [3 种](https://teng78.github.io/graph-lab/#/sec-7-4#visual) | 3 / 3 | 1 | [2 题](https://teng78.github.io/graph-lab/#/sec-7-4#thinking) | [跨章想一想](https://teng78.github.io/graph-lab/#/sec-7-4#transfer) |
| [7.5 流网络和最大流](https://teng78.github.io/graph-lab/#/sec-7-5#lesson) | [3 种](https://teng78.github.io/graph-lab/#/sec-7-5#visual) | 13 / 13 | 1 | [16 题](https://teng78.github.io/graph-lab/#/sec-7-5#thinking) | [跨章想一想](https://teng78.github.io/graph-lab/#/sec-7-5#transfer) |
| [8.1 边的独立、覆盖和支配](https://teng78.github.io/graph-lab/#/sec-8-1#lesson) | [3 种](https://teng78.github.io/graph-lab/#/sec-8-1#visual) | 14 / 14 | 2 | [16 题](https://teng78.github.io/graph-lab/#/sec-8-1#thinking) | [跨章想一想](https://teng78.github.io/graph-lab/#/sec-8-1#transfer) |
| [8.2 顶点的独立、覆盖和支配](https://teng78.github.io/graph-lab/#/sec-8-2#lesson) | [4 种](https://teng78.github.io/graph-lab/#/sec-8-2#visual) | 22 / 22 | 3 | [30 题](https://teng78.github.io/graph-lab/#/sec-8-2#thinking) | [跨章想一想](https://teng78.github.io/graph-lab/#/sec-8-2#transfer) |
| [9.1 边的染色](https://teng78.github.io/graph-lab/#/sec-9-1#lesson) | [3 种](https://teng78.github.io/graph-lab/#/sec-9-1#visual) | 12 / 12 | 4 | [20 题](https://teng78.github.io/graph-lab/#/sec-9-1#thinking) | [跨章想一想](https://teng78.github.io/graph-lab/#/sec-9-1#transfer) |
| [9.2 顶点的染色](https://teng78.github.io/graph-lab/#/sec-9-2#lesson) | [3 种](https://teng78.github.io/graph-lab/#/sec-9-2#visual) | 6 / 6 | 1 | [12 题](https://teng78.github.io/graph-lab/#/sec-9-2#thinking) | [跨章想一想](https://teng78.github.io/graph-lab/#/sec-9-2#transfer) |
| [10.1 可平面图](https://teng78.github.io/graph-lab/#/sec-10-1#lesson) | [3 种](https://teng78.github.io/graph-lab/#/sec-10-1#visual) | 15 / 15 | 1 | [30 题](https://teng78.github.io/graph-lab/#/sec-10-1#thinking) | [跨章想一想](https://teng78.github.io/graph-lab/#/sec-10-1#transfer) |
| [10.2 面的染色](https://teng78.github.io/graph-lab/#/sec-10-2#lesson) | [3 种](https://teng78.github.io/graph-lab/#/sec-10-2#visual) | 8 / 8 | 1 | [9 题](https://teng78.github.io/graph-lab/#/sec-10-2#thinking) | [跨章想一想](https://teng78.github.io/graph-lab/#/sec-10-2#transfer) |

## Python 逐行跟读

共 42 个可下载示例，记录 5257 处执行位置。点击算法跳到跟读器。可选变量、定位下一次变化，或点行号定位同一行在循环里的下次执行。记录来自固定输入的本机运行，修改输入后可在自己的 Python 环境中复现。

| 小节 | 跟读入口 | 试着找答案 | 记录位置数 |
|---|---|---|---:|
| 2.1 | [算法 2.1 DFS](https://teng78.github.io/graph-lab/#/sec-2-1#python-2-1) | 同一张四点图，为什么 4 先于 3 被访问？ | 45 |
| 2.1 | [补充：带 d/f 标号与 DFS 森林的 DFS](https://teng78.github.io/graph-lab/#/sec-2-1#python-2-1-df) | 第一个分支结束，孤立点还有时间戳吗？ | 75 |
| 2.2 | [算法 2.2 DFSCV](https://teng78.github.io/graph-lab/#/sec-2-2#python-2-2) | 两个三角形共用 3，等号为何也能判割点？ | 116 |
| 2.3 | [算法 2.3 BFS](https://teng78.github.io/graph-lab/#/sec-2-3#python-2-3) | 为什么同样从 1 出发，这回 3 先于 4？ | 64 |
| 3.1 | [补充算法 判树（对应 3.1.2 节说明）](https://teng78.github.io/graph-lab/#/sec-3-1#python-3-1-tree) | 四个点、三条边，可能不是树吗？ | 69 |
| 3.2 | [算法 3.1 DFSBpt](https://teng78.github.io/graph-lab/#/sec-3-2#python-3-1-dfsbpt) | 三角形哪一步出现同队冲突？ | 61 |
| 3.3 | [算法 3.2 弗勒里算法](https://teng78.github.io/graph-lab/#/sec-3-3#python-3-2-fleury) | 走一笔画时，为什么不能先走 1–4？ | 381 |
| 3.3 | [算法 3.3 希尔霍尔策算法](https://teng78.github.io/graph-lab/#/sec-3-3#python-3-3-hierholzer) | 从三角形出发，怎样把第二圈拼进来？ | 209 |
| 3.4 | [补充算法 哈密尔顿圈判定（回溯 + 记忆化）](https://teng78.github.io/graph-lab/#/sec-3-4#python-3-4-ham) | 有一片叶子的图能把所有点串成圈吗？ | 143 |
| 4.1 | [算法 4.1　DFSBlk](https://teng78.github.io/graph-lab/#/sec-4-1#python-4-1) | 把割点 3 当作 DFS 根，栈中最后还剩什么？ | 123 |
| 4.2 | [补充算法　拆点 + 最大流求连通度](https://teng78.github.io/graph-lab/#/sec-4-2#python-4-2) | 把路 0–1–2 的中间站拆开，最多通过几条内部不交的路？ | 147 |
| 5.1 | [算法 5.1 匈牙利算法](https://teng78.github.io/graph-lab/#/sec-5-1#python-5-1) | A 抢先选了 1，怎样让 B 也找到搭档？ | 140 |
| 5.1 | [算法 5.2 DFSAP](https://teng78.github.io/graph-lab/#/sec-5-1#python-5-2) | 已有 A–1，DFS 如何找到更长的换岗路线？ | 41 |
| 5.1 | [算法 5.3 霍普克洛夫特-卡普算法](https://teng78.github.io/graph-lab/#/sec-5-1#python-5-3) | 一次找最短增广路，是否还要再做一轮？ | 348 |
| 5.1 | [算法 5.4 HKInit](https://teng78.github.io/graph-lab/#/sec-5-1#python-5-4) | 左边已有一人配对，队列里还剩谁？ | 22 |
| 5.1 | [算法 5.5 HKBFS](https://teng78.github.io/graph-lab/#/sec-5-1#python-5-5) | 交错 BFS 要走几步才遇到自由的右点？ | 59 |
| 5.2 | [补充算法 完美匹配判定（无教材编号）](https://teng78.github.io/graph-lab/#/sec-5-2#python-5-2-perfect) | 用一个整数记录四个点的去留，能把它们配齐吗？ | 72 |
| 6.1 | [算法 6.1 迪杰斯特拉算法](https://teng78.github.io/graph-lab/#/sec-6-1#python-6-1) | A 到 C 的暂定费为何从 9 降到 4？ | 55 |
| 6.2 | [算法 6.2 普里姆算法](https://teng78.github.io/graph-lab/#/sec-6-2#python-6-2) | 从 A 生长一棵树，如何让高价边留在堆里？ | 57 |
| 6.2 | [算法 6.3 克拉斯克尔算法](https://teng78.github.io/graph-lab/#/sec-6-2#python-6-3) | 同一个三角形，按边价排序时怎样避免圈？ | 43 |
| 6.3 | [算法 6.4 埃德蒙兹-约翰逊算法](https://teng78.github.io/graph-lab/#/sec-6-3#python-6-4) | 邮递员在三点路上需要重复哪些路段？ | 248 |
| 6.4 | [算法 6.5 最近邻点算法](https://teng78.github.io/graph-lab/#/sec-6-4#python-6-5) | 正方形顶点有两位等近的邻居，先选谁？ | 22 |
| 6.4 | [算法 6.6 克里斯托菲德斯-谢尔久科夫算法](https://teng78.github.io/graph-lab/#/sec-6-4#python-6-6) | 树、奇点配对、欧拉行程和抄近道，哪一步得到周游？ | 226 |
| 7.1 | [补充算法 由邻接矩阵求入度序列 / 出度序列](https://teng78.github.io/graph-lab/#/sec-7-1#python-7-1-degrees) | 行和、列和能分别读出什么？ | 13 |
| 7.2 | [补充算法 由邻接矩阵生成出邻点表与入邻点表](https://teng78.github.io/graph-lab/#/sec-7-2#python-7-2-convert) | 一格 1 要登记到哪两张名单？ | 53 |
| 7.3 | [算法 7.1　计算强连通定向](https://teng78.github.io/graph-lab/#/sec-7-3#python-7-1) | 给三角形全部单向通行，怎样还能回到起点？ | 52 |
| 7.3 | [算法 7.2　塔尔真强连通分支算法（外层循环）](https://teng78.github.io/graph-lab/#/sec-7-3#python-7-2) | 两个有向双环之间只有一条单向通道，会弹出几组？ | 91 |
| 7.3 | [算法 7.3　DFSSCC](https://teng78.github.io/graph-lab/#/sec-7-3#python-7-3) | 走到一个已经出栈的邻点，low 还要更新吗？ | 91 |
| 7.4 | [补充算法 有向图 BFS（对应 7.4.2 节说明与练习 7.14）](https://teng78.github.io/graph-lab/#/sec-7-4#python-7-4-bfs) | 从 3 出发，指向它的弧能倒着走吗？ | 19 |
| 7.5 | [算法 7.4 福特-法尔克森算法（伪代码按勘误修正）](https://teng78.github.io/graph-lab/#/sec-7-5#python-7-4-ff) | 换一条增广路后，r2 每一段都要重新取多少？ | 375 |
| 8.1 | [算法 8.1　计算最小边覆盖集的算法](https://teng78.github.io/graph-lab/#/sec-8-1#python-8-1) | 四点路的最小边覆盖会用几条边？ | 130 |
| 8.1 | [算法 8.2　计算极大边独立集的算法](https://teng78.github.io/graph-lab/#/sec-8-1#python-8-2) | 先看中间的边，极大匹配会比最大匹配小吗？ | 13 |
| 8.2 | [算法 8.3　计算最大点独立集的近似算法](https://teng78.github.io/graph-lab/#/sec-8-2#python-8-3) | 在双星树上先取哪片叶子？ | 92 |
| 8.2 | [算法 8.4　计算最小点覆盖集的近似算法](https://teng78.github.io/graph-lab/#/sec-8-2#python-8-4) | 一条极大匹配边怎样给出点覆盖？ | 20 |
| 8.2 | [算法 8.5　计算最小点支配集的近似算法](https://teng78.github.io/graph-lab/#/sec-8-2#python-8-5) | 先选一个中心，另一个中心为何不能再选？ | 108 |
| 9.1 | [算法 9.1　DCEC（分治边染色）](https://teng78.github.io/graph-lab/#/sec-9-1#python-9-1-dcec) | 最大度为 3 时，分治怎样恰好用三种色？ | 361 |
| 9.1 | [算法 9.2　MDMatching（饱和所有度最大顶点的匹配）](https://teng78.github.io/graph-lab/#/sec-9-1#python-9-1-mdmatching) | 两侧各有一个最高度点，怎样用一条边同时照顾它们？ | 164 |
| 9.1 | [算法 9.3　EulerPartition（欧拉划分）](https://teng78.github.io/graph-lab/#/sec-9-1#python-9-1-euler) | 把四条边分成欧拉迹，何时停止？ | 60 |
| 9.1 | [算法 9.4　米什拉-格赖斯算法（Misra-Gries）](https://teng78.github.io/graph-lab/#/sec-9-1#python-9-1-mg) | 三角形的三条边为什么要用三种颜色？ | 259 |
| 9.2 | [算法 9.5　计算正常 χ 点染色的近似算法](https://teng78.github.io/graph-lab/#/sec-9-2#python-9-2-greedy) | 先染四点路两端，最后会多用几色？ | 37 |
| 10.1 | [算法 10.1 DMP](https://teng78.github.io/graph-lab/#/sec-10-1#python-10-1) | 四边形加一条对角线，片段怎样放进已有的面？ | 325 |
| 10.2 | [算法　每条边两侧异色的面染色（对偶图与回溯，补充）](https://teng78.github.io/graph-lab/#/sec-10-2#python-10-2) | 在三角形外接一座桥，对偶图为什么出现自环？ | 228 |

## 跨章串讲

同一张彼得森图，保留路口的编号，从不同章节接着问。

- [第 1 章 · 十个三岔路口，一共有几条街？](https://teng78.github.io/graph-lab/#/map#petersen-1)　[思考题 1.3](https://teng78.github.io/graph-lab/#/sec-1-1#q-1.3)
- [第 2 章 · 街道有十五条，最远却只走两步？](https://teng78.github.io/graph-lab/#/map#petersen-2)　[思考题 2.39](https://teng78.github.io/graph-lab/#/sec-2-3#q-2.39)
- [第 3 章 · 两步内能到任意地方，为什么不能一笔画？](https://teng78.github.io/graph-lab/#/map#petersen-3)　[思考题 3.35](https://teng78.github.io/graph-lab/#/sec-3-3#q-3.35)
- [第 4 章 · 要封几条街，才能把街区分开？](https://teng78.github.io/graph-lab/#/map#petersen-4)　[思考题 4.28](https://teng78.github.io/graph-lab/#/sec-4-2#q-4.28)
- [第 5 章 · 每个人都要有搭档，两组各五人怎么分？](https://teng78.github.io/graph-lab/#/map#petersen-5)　[思考题 5.23](https://teng78.github.io/graph-lab/#/sec-5-2#q-5.23)
- [第 6 章 · 邮递员送遍所有街道并回到起点，最少走几段？](https://teng78.github.io/graph-lab/#/map#petersen-6)　[思考题 6.14](https://teng78.github.io/graph-lab/#/sec-6-3#q-6.14)
- [第 7 章 · 把街道改成单行，怎样留出回程？](https://teng78.github.io/graph-lab/#/map#petersen-7)　[思考题 7.11](https://teng78.github.io/graph-lab/#/sec-7-3#q-7.11)
- [第 8 章 · 加油站设在街道中段，管到点和管到边差几座？](https://teng78.github.io/graph-lab/#/map#petersen-8)　[思考题 8.2](https://teng78.github.io/graph-lab/#/sec-8-1#q-8.2)
- [第 9 章 · 每个路口只有三条街，为什么三天修不完？](https://teng78.github.io/graph-lab/#/map#petersen-9)　[思考题 9.1](https://teng78.github.io/graph-lab/#/sec-9-1#q-9.1)
- [第 10 章 · 移动路口，能消掉所有交叉吗？](https://teng78.github.io/graph-lab/#/map#petersen-10)　[思考题 10.1](https://teng78.github.io/graph-lab/#/sec-10-1#q-10.1)

再沿不同问题，试着把几章的工具一起用。

- 一条路能不能绕开　[2.1](https://teng78.github.io/graph-lab/#/sec-2-1#visual) → [2.2](https://teng78.github.io/graph-lab/#/sec-2-2#visual) → [4.1](https://teng78.github.io/graph-lab/#/sec-4-1#visual) → [4.2](https://teng78.github.io/graph-lab/#/sec-4-2#visual) → [7.5](https://teng78.github.io/graph-lab/#/sec-7-5#visual)
- 从一笔画到邮递员　[1.1](https://teng78.github.io/graph-lab/#/sec-1-1#visual) → [3.3](https://teng78.github.io/graph-lab/#/sec-3-3#visual) → [5.2](https://teng78.github.io/graph-lab/#/sec-5-2#visual) → [6.3](https://teng78.github.io/graph-lab/#/sec-6-3#visual)
- 从搭档到排赛程　[3.2](https://teng78.github.io/graph-lab/#/sec-3-2#visual) → [5.1](https://teng78.github.io/graph-lab/#/sec-5-1#visual) → [5.2](https://teng78.github.io/graph-lab/#/sec-5-2#visual) → [8.1](https://teng78.github.io/graph-lab/#/sec-8-1#visual) → [9.1](https://teng78.github.io/graph-lab/#/sec-9-1#visual)
- 少走几站，还是少花路费　[1.2](https://teng78.github.io/graph-lab/#/sec-1-2#visual) → [2.3](https://teng78.github.io/graph-lab/#/sec-2-3#visual) → [6.1](https://teng78.github.io/graph-lab/#/sec-6-1#visual) → [6.2](https://teng78.github.io/graph-lab/#/sec-6-2#visual) → [6.4](https://teng78.github.io/graph-lab/#/sec-6-4#visual)
- 给地图安排颜色　[1.4](https://teng78.github.io/graph-lab/#/sec-1-4#visual) → [8.2](https://teng78.github.io/graph-lab/#/sec-8-2#visual) → [9.2](https://teng78.github.io/graph-lab/#/sec-9-2#visual) → [10.1](https://teng78.github.io/graph-lab/#/sec-10-1#visual) → [10.2](https://teng78.github.io/graph-lab/#/sec-10-2#visual)
- 把双向改成单行　[1.2](https://teng78.github.io/graph-lab/#/sec-1-2#visual) → [7.1](https://teng78.github.io/graph-lab/#/sec-7-1#visual) → [7.2](https://teng78.github.io/graph-lab/#/sec-7-2#visual) → [7.3](https://teng78.github.io/graph-lab/#/sec-7-3#visual) → [7.4](https://teng78.github.io/graph-lab/#/sec-7-4#visual) → [7.5](https://teng78.github.io/graph-lab/#/sec-7-5#visual)

用 `npm run report:study` 重新生成本表。运行 `npm run check:python` 对照本机的 Python 实跑结果，`npm run scan:study` 可逐题在浏览器中打开详解、图解，逐个检查代码示例和下载文件。
