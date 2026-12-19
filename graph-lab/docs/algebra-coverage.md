# 抽象代数课程覆盖表

[课程首页](https://teng78.github.io/graph-lab/#/algebra)涵盖 4 个课次、9 章、23 节正文、23 个实验、69 道自测（含 23 道证明自评）和 69 张复习卡。学习进度只统计正文。

## 静态检查

使用 `npx vite-node scripts/algebra-report.ts` 从课程目录、实验注册表和页面组件生成此表。脚本检查范围、页码、教材编号、ID、先修关系、证明及算法字段、题卡和答案。用 React 在本地生成静态 HTML，核对讲义与习题锚点、实验控件和课次复习页。表中“通过”仅指静态检查，浏览器交互和线上部署另行验收。

KaTeX 严格校验通过 2130 处公式。正文及自测、复习卡、实验标题合计 2108 处，原题索引 22 处，参考文献 0 处。按源字段出现次数计数，复用这些字段的页面不重复计入。

## 四周复习页

| 课次 | 日期 | 主题 | 正文 | 复习页 |
|---|---|---|---|---|
| 3-14 | 11.30–12.4 | 群和循环群 | 3.1、3.2、3.3、4.1、4.2、4.3 | [#/algebra/review/3-14](https://teng78.github.io/graph-lab/#/algebra/review/3-14) |
| 3-15 | 12.7–12.11 | 置换群、陪集和拉格朗日定理 | 5.1、5.2、6.1、6.2、6.3 | [#/algebra/review/3-15](https://teng78.github.io/graph-lab/#/algebra/review/3-15) |
| 3-16 | 12.14–12.18 | 代数编码 | 8.1、8.2、8.3、8.4 | [#/algebra/review/3-16](https://teng78.github.io/graph-lab/#/algebra/review/3-16) |
| 3-17 | 12.21–12.25 | 抽象代数中的其他问题 | 9.1、9.2、10.1、10.2、12.1、12.2、16.1、16.2 | [#/algebra/review/3-17](https://teng78.github.io/graph-lab/#/algebra/review/3-17) |

## 正文和互动实验

实验名链接到本节操作区，文件名链接到实现代码。

| 小节 | 线上路径 | 讲义 | 实验及源码 | 自测 | 卡片 | 公式 | 静态检查 |
|---|---|---|---|---:|---:|---:|---|
| 3.1 整数等价类与对称 | [#/algebra/3.1](https://teng78.github.io/graph-lab/#/algebra/3.1) | [ch3.ts](../src/algebra/content/ch3.ts) | [余数栏与等边三角形](https://teng78.github.io/graph-lab/#/algebra/3.1#lab-3.1) · [Early.tsx](../src/algebra/labs/Early.tsx) | 3 | 3 | 118 | 通过 |
| 3.2 定义与例子 | [#/algebra/3.2](https://teng78.github.io/graph-lab/#/algebra/3.2) | [ch3.ts](../src/algebra/content/ch3.ts) | [哪一条群公理失败了？](https://teng78.github.io/graph-lab/#/algebra/3.2#lab-3.2) · [Early.tsx](../src/algebra/labs/Early.tsx) | 3 | 3 | 105 | 通过 |
| 3.3 子群 | [#/algebra/3.3](https://teng78.github.io/graph-lab/#/algebra/3.3) | [ch3.ts](../src/algebra/content/ch3.ts) | [子群的逐对检验](https://teng78.github.io/graph-lab/#/algebra/3.3#lab-3.3) · [Early.tsx](../src/algebra/labs/Early.tsx) | 3 | 3 | 119 | 通过 |
| 4.1 循环子群 | [#/algebra/4.1](https://teng78.github.io/graph-lab/#/algebra/4.1) | [ch4.ts](../src/algebra/content/ch4.ts) | [第一次回到零](https://teng78.github.io/graph-lab/#/algebra/4.1#lab-4.1) · [Early.tsx](../src/algebra/labs/Early.tsx) | 3 | 3 | 126 | 通过 |
| 4.2 复数的乘法群 | [#/algebra/4.2](https://teng78.github.io/graph-lab/#/algebra/4.2) | [ch4.ts](../src/algebra/content/ch4.ts) | [单位根的乘法](https://teng78.github.io/graph-lab/#/algebra/4.2#lab-4.2) · [Early.tsx](../src/algebra/labs/Early.tsx) | 3 | 3 | 109 | 通过 |
| 4.3 重复平方法 | [#/algebra/4.3](https://teng78.github.io/graph-lab/#/algebra/4.3) | [ch4.ts](../src/algebra/content/ch4.ts) | [用二进制逐步求幂](https://teng78.github.io/graph-lab/#/algebra/4.3#lab-4.3) · [Early.tsx](../src/algebra/labs/Early.tsx) | 3 | 3 | 65 | 通过 |
| 5.1 定义与记号 | [#/algebra/5.1](https://teng78.github.io/graph-lab/#/algebra/5.1) | [ch5.ts](../src/algebra/content/ch5.ts) | [从右向左追踪置换](https://teng78.github.io/graph-lab/#/algebra/5.1#lab-5.1) · [Groups.tsx](../src/algebra/labs/Groups.tsx) | 3 | 3 | 85 | 通过 |
| 5.2 二面体群 | [#/algebra/5.2](https://teng78.github.io/graph-lab/#/algebra/5.2) | [ch5.ts](../src/algebra/content/ch5.ts) | [正多边形的旋转和反射](https://teng78.github.io/graph-lab/#/algebra/5.2#lab-5.2) · [Groups.tsx](../src/algebra/labs/Groups.tsx) | 3 | 3 | 117 | 通过 |
| 6.1 陪集 | [#/algebra/6.1](https://teng78.github.io/graph-lab/#/algebra/6.1) | [ch6.ts](../src/algebra/content/ch6.ts) | [左右陪集为什么有时不一样？](https://teng78.github.io/graph-lab/#/algebra/6.1#lab-6.1) · [Cosets.tsx](../src/algebra/labs/Cosets.tsx) | 3 | 3 | 97 | 通过 |
| 6.2 拉格朗日定理 | [#/algebra/6.2](https://teng78.github.io/graph-lab/#/algebra/6.2) | [ch6.ts](../src/algebra/content/ch6.ts) | [按左陪集分组](https://teng78.github.io/graph-lab/#/algebra/6.2#lab-6.2) · [Groups.tsx](../src/algebra/labs/Groups.tsx) | 3 | 3 | 56 | 通过 |
| 6.3 费马小定理与欧拉定理 | [#/algebra/6.3](https://teng78.github.io/graph-lab/#/algebra/6.3) | [ch6.ts](../src/algebra/content/ch6.ts) | [先检查条件，再算余数](https://teng78.github.io/graph-lab/#/algebra/6.3#lab-6.3) · [Groups.tsx](../src/algebra/labs/Groups.tsx) | 3 | 3 | 54 | 通过 |
| 8.1 检错码与纠错码 | [#/algebra/8.1](https://teng78.github.io/graph-lab/#/algebra/8.1) | [ch8.ts](../src/algebra/content/ch8.ts) | [翻转比特，找最近的码字](https://teng78.github.io/graph-lab/#/algebra/8.1#lab-8.1) · [Coding.tsx](../src/algebra/labs/Coding.tsx) | 3 | 3 | 37 | 通过 |
| 8.2 线性码 | [#/algebra/8.2](https://teng78.github.io/graph-lab/#/algebra/8.2) | [ch8.ts](../src/algebra/content/ch8.ts) | [异或封闭与基的生成](https://teng78.github.io/graph-lab/#/algebra/8.2#lab-8.2) · [Coding.tsx](../src/algebra/labs/Coding.tsx) | 3 | 3 | 26 | 通过 |
| 8.3 校验矩阵与生成矩阵 | [#/algebra/8.3](https://teng78.github.io/graph-lab/#/algebra/8.3) | [ch8.ts](../src/algebra/content/ch8.ts) | [逐格验算生成矩阵和校验矩阵](https://teng78.github.io/graph-lab/#/algebra/8.3#lab-8.3) · [Coding.tsx](../src/algebra/labs/Coding.tsx) | 3 | 3 | 73 | 通过 |
| 8.4 高效译码 | [#/algebra/8.4](https://teng78.github.io/graph-lab/#/algebra/8.4) | [ch8.ts](../src/algebra/content/ch8.ts) | [查伴随式，试着纠正接收字](https://teng78.github.io/graph-lab/#/algebra/8.4#lab-8.4) · [Coding.tsx](../src/algebra/labs/Coding.tsx) | 3 | 3 | 47 | 通过 |
| 9.1 定义与例子 | [#/algebra/9.1](https://teng78.github.io/graph-lab/#/algebra/9.1) | [ch9.ts](../src/algebra/content/ch9.ts) | [哪种对应能保持运算？](https://teng78.github.io/graph-lab/#/algebra/9.1#lab-9.1) · [Structure.tsx](../src/algebra/labs/Structure.tsx) | 3 | 3 | 54 | 通过 |
| 9.2 直积 | [#/algebra/9.2](https://teng78.github.io/graph-lab/#/algebra/9.2) | [ch9.ts](../src/algebra/content/ch9.ts) | [直积的运算表和元素阶](https://teng78.github.io/graph-lab/#/algebra/9.2#lab-9.2) · [Structure.tsx](../src/algebra/labs/Structure.tsx) | 3 | 3 | 54 | 通过 |
| 10.1 商群与正规子群 | [#/algebra/10.1](https://teng78.github.io/graph-lab/#/algebra/10.1) | [ch10.ts](../src/algebra/content/ch10.ts) | [换代表元会改变乘积吗？](https://teng78.github.io/graph-lab/#/algebra/10.1#lab-10.1) · [Structure.tsx](../src/algebra/labs/Structure.tsx) | 3 | 3 | 92 | 通过 |
| 10.2 交错群的单性 | [#/algebra/10.2](https://teng78.github.io/graph-lab/#/algebra/10.2) | [ch10.ts](../src/algebra/content/ch10.ts) | [用三循环生成交错群](https://teng78.github.io/graph-lab/#/algebra/10.2#lab-10.2) · [Structure.tsx](../src/algebra/labs/Structure.tsx) | 3 | 3 | 73 | 通过 |
| 12.1 矩阵群 | [#/algebra/12.1](https://teng78.github.io/graph-lab/#/algebra/12.1) | [ch12.ts](../src/algebra/content/ch12.ts) | [剪切、旋转与四个矩阵群](https://teng78.github.io/graph-lab/#/algebra/12.1#lab-12.1) · [Late.tsx](../src/algebra/labs/Late.tsx) | 3 | 3 | 144 | 通过 |
| 12.2 对称 | [#/algebra/12.2](https://teng78.github.io/graph-lab/#/algebra/12.2) | [ch12.ts](../src/algebra/content/ch12.ts) | [等距变换一定线性吗？](https://teng78.github.io/graph-lab/#/algebra/12.2#lab-12.2) · [Late.tsx](../src/algebra/labs/Late.tsx) | 3 | 3 | 156 | 通过 |
| 16.1 环 | [#/algebra/16.1](https://teng78.github.io/graph-lab/#/algebra/16.1) | [ch16.ts](../src/algebra/content/ch16.ts) | [在两张运算表中找单位和零因子](https://teng78.github.io/graph-lab/#/algebra/16.1#lab-16.1) · [Late.tsx](../src/algebra/labs/Late.tsx) | 3 | 3 | 133 | 通过 |
| 16.2 整环与域 | [#/algebra/16.2](https://teng78.github.io/graph-lab/#/algebra/16.2) | [ch16.ts](../src/algebra/content/ch16.ts) | [从消去律到乘法逆元](https://teng78.github.io/graph-lab/#/algebra/16.2#lab-16.2) · [Late.tsx](../src/algebra/labs/Late.tsx) | 3 | 3 | 168 | 通过 |

## 教材定位

[教材与许可](https://teng78.github.io/graph-lab/#/algebra/sources)收录 Thomas W. Judson 英文教材 2015 年 8 月 12 日版与中文选译合订本的对应关系。两栏均用 PDF 页序，第一页计为 1。跨节共页按小节标题切分。

| 节号 | 中文 PDF | 英文 PDF | 原书编号与讲义段落 |
|---|---:|---:|---|
| [3.1](https://teng78.github.io/graph-lab/#/algebra/3.1#source) | 5–9 | 40–44 | 模运算和逆元见例 3.1、3.2、表 3.3 与命题 3.4。对称的复合见图 3.5、3.6 和表 3.7。 |
| [3.2](https://teng78.github.io/graph-lab/#/algebra/3.2#source) | 9–13 | 44–48 | 群与运算表见例 3.8–3.16（含表 3.10、3.12）。唯一性、逆元、方程与消去见命题 3.17–3.22，指数律见定理 3.23。 |
| [3.3](https://teng78.github.io/graph-lab/#/algebra/3.3#source) | 13–16 | 49–51 | 例 3.24–3.28、表 3.29 比较子集和子群。命题 3.30、3.31 提供两种判据。 |
| [4.1](https://teng78.github.io/graph-lab/#/algebra/4.1#source) | 23–26 | 57–60 | 定义与生成见例 4.1、4.2，定理 4.3、注 4.4 至图 4.8。子群结构见定理 4.9、4.10 与推论 4.11。阶与生成元见命题 4.12、定理 4.13、推论 4.14 和例 4.15。 |
| [4.2](https://teng78.github.io/graph-lab/#/algebra/4.2#source) | 26–30 | 60–64 | 复数表示见例 4.16 至例 4.19。乘法与幂见命题 4.20、例 4.21、定理 4.22、例 4.23。圆群与单位根见命题 4.24、定理 4.25、例 4.26 与图 4.27。 |
| [4.3](https://teng78.github.io/graph-lab/#/algebra/4.3#source) | 30–32 | 64–65 | 二进制分解和平方链据 TJ §4.3 与例 4.28。下列循环不变量、手算例和实验改用普通小整数，证明为本站补充。 |
| [5.1](https://teng78.github.io/graph-lab/#/algebra/5.1#source) | 38–45 | 70–76 | 定理 5.1、注 5.3 约定对称群与复合方向。循环分解见例 5.5 至注 5.11。对换与奇偶见命题 5.12 至定理 5.15。交错群见定理 5.16、命题 5.17、例 5.18。 |
| [5.2](https://teng78.github.io/graph-lab/#/algebra/5.2#source) | 45–48 | 77–80 | 正多边形见图 5.19、定理 5.20、图 5.21–5.22、定理 5.23、例 5.24 与图 5.25。立方体见图 5.26、命题 5.27、定理 5.28、图 5.29。 |
| [6.1](https://teng78.github.io/graph-lab/#/algebra/6.1#source) | 53–55 | 84–86 | 例 6.1、6.2 · 实验与定义；引理 6.3、定理 6.4、注 6.5 · 划分；例 6.6–6.7、定理 6.8 · 指数与取逆 |
| [6.2](https://teng78.github.io/graph-lab/#/algebra/6.2#source) | 55–57 | 86–87 | 命题 6.9、定理 6.10 · 双射与计数。推论 6.11–6.13 · 元素阶及指数。注 6.14、命题 6.15、定理 6.16 · 逆命题和共轭。 |
| [6.3](https://teng78.github.io/graph-lab/#/algebra/6.3#source) | 57 | 88 | 定理 6.17 · 单位群的阶。定理 6.18 · 欧拉定理。定理 6.19 · 费马小定理。 |
| [8.1](https://teng78.github.io/graph-lab/#/algebra/8.1#source) | 60–66 | 100–106 | 图 8.1、例 8.2、8.3、8.5 及表 8.4 · 通信与冗余。图 8.6、定理 8.7 · 信道。例 8.9–8.10、命题 8.11、表 8.12、定理 8.13 · 距离与界。课件 3-16 第 2–9 页 · 译码假设。 |
| [8.2](https://teng78.github.io/graph-lab/#/algebra/8.2#source) | 66–69 | 106–109 | 例 8.16、引理 8.17、定理 8.18 · 最小非零重量。例 8.19–8.20、定理 8.21、例 8.22 · 零空间。课件 3-16 第 10–11 页 · 群码与线性码。 |
| [8.3](https://teng78.github.io/graph-lab/#/algebra/8.3#source) | 69–74 | 109–114 | 例 8.23、表 8.24、定理 8.25–8.26 · 标准形式。引理 8.27、定理 8.28 · 编码和校验。命题 8.30、定理 8.31、8.34 · 逐列判据。课件 3-16 第 12–18、22–25 页 · 位置编号。 |
| [8.4](https://teng78.github.io/graph-lab/#/algebra/8.4#source) | 75–78 | 114–117 | 例 8.35、命题 8.36、定理 8.37 · 单错定位。例 8.39、表 8.40、8.42、命题 8.43、例 8.44 · 陪集译码。课件 3-16 第 19–21 页 · 伴随式查表。 |
| [9.1](https://teng78.github.io/graph-lab/#/algebra/9.1#source) | 84–88 | 123–127 | 例 9.1–9.5、定理 9.6 · 映射与不变量。定理 9.7–9.8、推论 9.9、定理 9.10 · 循环群分类与等价关系。例 9.11、定理 9.12 · 凯莱定理。 |
| [9.2](https://teng78.github.io/graph-lab/#/algebra/9.2#source) | 88–92 | 127–130 | 命题 9.13、例 9.14–9.16 · 外直积。定理 9.17、推论 9.18、例 9.19–9.20、定理 9.21、推论 9.22–9.23 · 元素阶与循环性。例 9.24–9.26、定理 9.27、例 9.28、定理 9.29 · 内直积。 |
| [10.1](https://teng78.github.io/graph-lab/#/algebra/10.1#source) | 97–99 | 135–137 | 例 10.1–10.2、定理 10.3 · 正规性及共轭判据。定理 10.4、例 10.5–10.7 · 代表元、商群运算与指数。 |
| [10.2](https://teng78.github.io/graph-lab/#/algebra/10.2#source) | 100–103 | 137–140 | 引理 10.8 · 三循环生成。引理 10.9 · 正规子群含三循环的后果。引理 10.10 · 分类提取三循环。定理 10.11 · 单性。共轭换名采用 n ≥ 5 的短证。 |
| [12.1](https://teng78.github.io/graph-lab/#/algebra/12.1#source) | 106–112 | 151–157 | 例 12.1–12.3（列向量与逆）、图 12.4（剪切）、例 12.5、命题 12.6、例 12.7（内积）、定理 12.8（正交性）、图 12.9 与例 12.10（平面分类） |
| [12.2](https://teng78.github.io/graph-lab/#/algebra/12.2#source) | 113–118 | 157–162 | 图 12.11–12.12（平移与滑移反射）、引理 12.13 与定理 12.14（保距映射）、定理 12.15（有限对称群）、图 12.16–12.18、定理 12.19–12.20、图 12.21、表 12.22 与定理 12.23（格与壁纸群） |
| [16.1](https://teng78.github.io/graph-lab/#/algebra/16.1#source) | 119–122 | 200–203 | 图 16.1（环的分类）、例 16.2–16.7（数系、剩余类、函数、矩阵和四元数）、命题 16.8（零和负号）、例 16.9、命题 16.10 与例 16.11（子环） |
| [16.2](https://teng78.github.io/graph-lab/#/algebra/16.2#source) | 123–124 | 203–205 | 例 16.12–16.14（整环和域）、命题 16.15（消去律）、定理 16.16（有限整环）、例 16.17 与引理 16.18（特征）。合订本止于引理 16.18。英文 PDF 第 205 页仅取引理的证明。 |

## 教材题目与解析状态

[教材索引](https://teng78.github.io/graph-lab/#/algebra/exercises)共 261 题，包括 254 道教材习题、4 道附加习题、3 道编程题。每题均有本站提示。英文附录为 76 题提供提示或选解，部分仅覆盖个别小问。其余 185 题仅有本站提示。

节号链接到题组。点击“核对说明”中的题号，可查阅教材差异或补充说明。

| 节号 | 类别 | 中文 PDF | 连续题号 | 题数 | 仅本站提示 | 兼有英文选解 | 英文 PDF 页及对应题号 | 核对说明 |
|---|---|---:|---:|---:|---:|---:|---|---|
| [3.4](https://teng78.github.io/graph-lab/#/algebra/exercises#3.4) | 教材习题 | 16–20 | 1–54 | 54 | 40 | 14 | 第 334 页（1、2、6、8、15、16、17、18）<br>第 335 页（25、31、35、41、46、49） | [43](https://teng78.github.io/graph-lab/#/algebra/exercises#3.4.43)、[54](https://teng78.github.io/graph-lab/#/algebra/exercises#3.4.54) |
| [3.5](https://teng78.github.io/graph-lab/#/algebra/exercises#3.5) | 附加习题 | 20–22 | 1–4 | 4 | 4 | 0 | 无 | 无 |
| [4.4](https://teng78.github.io/graph-lab/#/algebra/exercises#4.4) | 教材习题 | 32–37 | 1–46 | 46 | 32 | 14 | 第 335 页（1、2、3、4、10、11、15、16、17、18、22、27、31、37） | [2](https://teng78.github.io/graph-lab/#/algebra/exercises#4.4.2)、[10](https://teng78.github.io/graph-lab/#/algebra/exercises#4.4.10)、[22](https://teng78.github.io/graph-lab/#/algebra/exercises#4.4.22)、[26](https://teng78.github.io/graph-lab/#/algebra/exercises#4.4.26)、[46](https://teng78.github.io/graph-lab/#/algebra/exercises#4.4.46) |
| [4.5](https://teng78.github.io/graph-lab/#/algebra/exercises#4.5) | 编程习题 | 37 | 1–2 | 2 | 2 | 0 | 无 | 无 |
| [5.3](https://teng78.github.io/graph-lab/#/algebra/exercises#5.3) | 教材习题 | 48–52 | 1–36 | 36 | 26 | 10 | 第 336 页（1、2、3、4、5、8、11、17、25、30） | [36](https://teng78.github.io/graph-lab/#/algebra/exercises#5.3.36) |
| [6.4](https://teng78.github.io/graph-lab/#/algebra/exercises#6.4) | 教材习题 | 58–59 | 1–23 | 23 | 14 | 9 | 第 336 页（1、2、3、4、5、7、12、19、22） | [3](https://teng78.github.io/graph-lab/#/algebra/exercises#6.4.3)、[5](https://teng78.github.io/graph-lab/#/algebra/exercises#6.4.5)、[13](https://teng78.github.io/graph-lab/#/algebra/exercises#6.4.13) |
| [8.5](https://teng78.github.io/graph-lab/#/algebra/exercises#8.5) | 教材习题 | 78–82 | 1–26 | 26 | 15 | 11 | 第 337 页（2、3、4、6、7、9、11、12、15、19、23） | [14](https://teng78.github.io/graph-lab/#/algebra/exercises#8.5.14)、[15](https://teng78.github.io/graph-lab/#/algebra/exercises#8.5.15)、[23](https://teng78.github.io/graph-lab/#/algebra/exercises#8.5.23) |
| [8.6](https://teng78.github.io/graph-lab/#/algebra/exercises#8.6) | 编程习题 | 83 | 1 | 1 | 1 | 0 | 无 | [1](https://teng78.github.io/graph-lab/#/algebra/exercises#8.6.1) |
| [9.3](https://teng78.github.io/graph-lab/#/algebra/exercises#9.3) | 教材习题 | 92–96 | 1–55 | 55 | 42 | 13 | 第 338 页（1、2、3、6、8、11、16、19、20、25、27、38、45） | [51](https://teng78.github.io/graph-lab/#/algebra/exercises#9.3.51)、[53](https://teng78.github.io/graph-lab/#/algebra/exercises#9.3.53)、[54](https://teng78.github.io/graph-lab/#/algebra/exercises#9.3.54) |
| [10.3](https://teng78.github.io/graph-lab/#/algebra/exercises#10.3) | 教材习题 | 103–105 | 1–14 | 14 | 9 | 5 | 第 338 页（1、8、11、12、14） | 无 |

## 参考文献

共 17 条，仅供查阅。

| 节号 | 中文 PDF | 条数 | 索引文件 |
|---|---:|---:|---|
| 3.6 | 22 | 6 | [ch3.ts](../src/algebra/content/ch3.ts) |
| 4.6 | 37 | 2 | [ch4.ts](../src/algebra/content/ch4.ts) |
| 8.7 | 83 | 9 | [ch8.ts](../src/algebra/content/ch8.ts) |
