# GraphLab · 图论与抽象代数

复习图论时，试着删掉一条边，看看图还能不能连通。复习抽象代数时，交换复合顺序，看看同一个子群的左陪集和右陪集是否相同。先动手验证猜想，再对照分步证明。两门课可从顶部菜单切换，各自记住上次读到的位置。

**[动手找割点](https://teng78.github.io/graph-lab/#/sec-2-2#lab-2-2-guess)** · [图论与算法](https://teng78.github.io/graph-lab/) · [比较左右陪集](https://teng78.github.io/graph-lab/#/algebra/6.1#lab-6.1) · [抽象代数](https://teng78.github.io/graph-lab/#/algebra) · [离线使用](#启动)

## 删掉哪个顶点，图会断开？

打开[第 2.2 节的「找出割点和割边」](https://teng78.github.io/graph-lab/#/sec-2-2#lab-2-2-guess)。从顶点 1 走到顶点 6，有没有办法绕开 3？

<picture>
  <source media="(max-width: 640px)" srcset=".github/cut-vertex-3-mobile.png">
  <img src=".github/cut-vertex-3.png" width="628" alt="删掉顶点 3 后，顶点 1、2 标为分量 #1，4、5、6 标为分量 #2，下方显示连通分量数从 1 变为 2。">
</picture>

1. 在图下方的「引导实验」点「删掉顶点 3」。看顶点旁的小编号，1、2 属于 `#1`，4、5、6 属于 `#2`。连通分量从 1 个增加到 2 个，所以 3 是割点。
2. 点「一键恢复」，再点「删掉顶点 1」。这次仍只有 1 个连通分量，2 和 3 之间还有一条直接相连的边。
3. 恢复后试着删掉 5。先想想 6 还能走到哪里，再核对分量数。最后再恢复一次，在图上点选你认为是割点的所有顶点，点「提交猜测」。

**核对答案**　删掉 5，顶点 6 就单独成了一个分量。整张图只有 3 和 5 两个割点。恢复后换成「删边实验」，试着选出唯一的桥，再用[同一张图上的 DFS](https://teng78.github.io/graph-lab/#/sec-2-2#lab-2-2-trace)追踪算法如何找出它。

[![GraphLab · 图论与抽象代数。图中的割点为 3 和 5，桥为 5–6。](.github/overview.svg)](https://teng78.github.io/graph-lab/#/sec-2-2#lab-2-2-guess)

## 两门课怎么用

| 课程 | 从一个实验开始 | 复习资料 |
| --- | --- | --- |
| 图论与算法 | [删点、删边，比较连通分支数](https://teng78.github.io/graph-lab/#/sec-2-2#lab-2-2-guess) | [30 节导读与速记](graph-lab/docs/study-report.md) · [373 道思考题详解](https://teng78.github.io/graph-lab/#/thinking) · 42 段 Python 跟读 · 2 套往年卷精讲 |
| TJ 抽象代数 | [交换复合顺序，追踪左右陪集](https://teng78.github.io/graph-lab/#/algebra/6.1#lab-6.1) | [23 节正文](graph-lab/docs/algebra-coverage.md) · 69 道自测 · 4 周可打印复习页 |

无需登录，学习记录只保存在本机浏览器，可按课程导出备份。

## 课程与教材

**图论与算法** 配合程龚《图论与算法》（清华大学出版社）和勘误表复习。从[第一章的主要内容](https://teng78.github.io/graph-lab/#/sec-1-1#overview)进入。每章开头给出要解决的问题和学习顺序，任一节都能打开全章的概念速记，遮住答案逐条回忆。2023、2024 年秋季期末卷保留整卷分析和逐题讲解。

**同一张图能问出多少问题？** 试试[彼得森图串讲](https://teng78.github.io/graph-lab/#/map#petersen-1)。第 3 章发现十个奇度点，没法一笔画完。第 5 章把这十个点两两配对。到了[第 6 章](https://teng78.github.io/graph-lab/#/map#petersen-6)，让每对搭档之间的街道多走一次，拖动里程就能跟着邮递员走完最短的回路。另有[六条跨章路线](https://teng78.github.io/graph-lab/#/map)。

- 从小节里的题名先读题，点“详解”看直觉、推导、例子和易错点。按 Esc 回到刚才的位置。用 `/` 搜 `Q7.29`，或在[题库](https://teng78.github.io/graph-lab/#/thinking)中按章筛选。
- [思考题 7.29](https://teng78.github.io/graph-lab/#/sec-7-5#q-7.29)讲为什么可以撤回旧流量。在[算法 7.4 跟读器](https://teng78.github.io/graph-lab/#/sec-7-5#python-7-4-ff)连续点三次“下次变化”，就能看到 `r2` 由 1 变成 0，下一段又从 1 开始。跟读器按需加载固定输入在本机运行时的记录。下载 .py 可改输入重跑。
- 讲义中的“动手看”可直接展开，点步骤定位。小图支持拖动、键盘移动、点选或调参，各图会提示可用操作。拖动使用 [D3 Drag](https://github.com/d3/d3-drag)，随站点一起打包，见[第三方许可](graph-lab/public/D3-LICENSES.txt)。

**TJ 抽象代数** 依据 Thomas W. Judson 的 *Abstract Algebra: Theory and Applications*（2015）及中文选译本编写。四个课次（3-14 至 3-17）覆盖第 3、4、5、6、8、9、10 章，以及第 12、16 章各自的前两节。每节含推导、实验、3 道原创自测和 3 张复习卡。另附 261 道教材题的题号、页码、提示与选解状态，以及 17 条参考阅读。教材索引与复习页不计入学习进度。

可从 [3.1 整数等价类与对称](https://teng78.github.io/graph-lab/#/algebra/3.1) 开始，也可以直接[编辑生成矩阵与校验矩阵](https://teng78.github.io/graph-lab/#/algebra/8.3#lab-8.3)或[观察矩阵对单位正方形的作用](https://teng78.github.io/graph-lab/#/algebra/12.1#lab-12.1)。

教材改编讲义按 [GNU FDL](graph-lab/public/GFDL-1.3.txt) 1.2 或更高版本发布。详见[教材署名与校核](https://teng78.github.io/graph-lab/#/algebra/sources)、[开发与接入记录](PROGRESS-ALGEBRA.md)和[测试结果](graph-lab/docs/test-results.md)。

## 启动

**离线读讲义、做实验**　先装好 Node.js 和 npm。克隆仓库后，从仓库根目录进入同名应用目录，联网安装依赖并构建一次。

```bash
cd graph-lab
npm ci
npm run build
npm run preview
```

保持终端打开，就能访问[本机割点实验](http://localhost:4173/#/sec-2-2#lab-2-2-guess)和[本机抽象代数](http://localhost:4173/#/algebra)。以后断网时，在同一应用目录运行 `npm run preview` 即可。也可以把整个 `dist/` 目录复制到另一台电脑，通过静态 HTTP 服务打开。外部参考链接仍需联网。在线站和本机地址的记录相互独立，切换前可先[导出备份](#数据与隐私)。

**开发与检查**　安装依赖后，在应用目录运行 `npm run dev`，打开 [localhost:5173](http://localhost:5173/#/sec-2-2)。

```bash
npm run typecheck    # tsc --noEmit
npm run report:study # 章、节、题解、跨章串讲和跟读器清单
npm run check:python # 用 CPython 3.12 核对例子与执行记录
npm run check:algebra  # TJ 课程范围、页码、题卡、实验与公式检查
npm test             # Vitest 单测（算法层）
npm run e2e          # Playwright 三档视口巡检（复用已运行的 dev server）
npm run build        # 生产构建到 dist/
npm run preview      # 预览生产构建 http://localhost:4173
```

修改内容后可逐条复查覆盖、公式和布局。

```bash
npx vite-node scripts/coverage-report.ts   # 逐节覆盖报告 → docs/coverage-report.md
npx vite-node scripts/errata-report.ts     # 校勘清单 → docs/errata.md（与站内 #/errata 同源）
npx vite-node scripts/katex-check.ts       # 全书公式逐条过 KaTeX，0 报错才算过
SCAN_BASE=http://localhost:4173 npx vite-node scripts/layout-scan.ts   # 三档视口布局扫描（需先起服务）
SCAN_BASE=http://localhost:4173 npm run scan:study   # 逐题展开，逐帧核查，逐个核对 .py 下载
npx vite-node scripts/live-check.ts        # 线上站点冒烟检查（默认 https://teng78.github.io/graph-lab）
```

PowerShell 中先执行 `$env:SCAN_BASE='http://localhost:4173'`，再单独运行扫描命令。修改讲义里的 Python 函数后，用 `npm run record:python` 更新跟读数据，随后运行核对命令。可用 `PYTHON` 指定解释器。普通阅读、构建和部署无需安装 Python。

各项检查的最近一次实际结果见[测试记录](graph-lab/docs/test-results.md)。

## 发布

站点采用相对路径（`base: './'`）和 hash 路由。从仓库根目录运行以下命令可将静态产物发布到 GitHub Pages 的 `gh-pages` 分支。

```bash
cd graph-lab && node scripts/deploy-pages.mjs
```

脚本会先 `npm run build`，再用临时 worktree 把 `dist/` 推到 `origin/gh-pages`（不依赖 Actions 工作流，因此不需要 `workflow` 权限）。若改用 Actions 部署，需要先 `gh auth refresh -s workflow`。

## 目录

```
graph-lab/
  src/core/            图数据结构与算法（dfs/bfs/cycles/connectivity/matching/directed/weighted/flow/sets/coloring/planarity）
  src/content/         讲义内容（chNN.ts、exam*.ts、backmatter.ts、types.ts、search.ts、xref.ts）
  src/labs/            互动实验（通用算法播放器、对照、集合性质判定、专用实验、算法注册表）
  src/ui/              界面（三栏、进度表、搜索、练习、复习卡、错题本、模拟卷、备份、知识关系图）
  src/store/           本地学习记录（IndexedDB + localStorage，版本化 JSON 导出/导入）
  scripts/             覆盖报告、KaTeX 闸门、布局扫描、线上冒烟检查、发布脚本
  tests/  e2e/         单测与浏览器巡检
  docs/                覆盖报告、校勘清单、测试结果汇总、布局扫描报告、线上截图
materials/             教材原书、页图、转写笔记（已整体忽略，不进构建、不上传）
PROGRESS.md            进度账本（跨会话续做）
```

## 数据与隐私

- 在各自课程的备份页导入或导出。旧图论 JSON 保持兼容，抽象代数备份标有 `tj-algebra`，两者不可互导。Anki 文件也按课程导出。抽象代数的 `/` 聚焦搜索，`j`、`k` 切换小节，`p`、`w`、`c`、`b`、`m` 分别打开进度、错题、卡片、备份与知识关系。

- 学习记录（阅读、练习、错题、复习卡进度、笔记、模拟卷）**只保存在本机浏览器**，可在「备份」页导出/导入 JSON。
- 教材 PDF、页图与转写笔记位于 `materials/`，已加入 `.gitignore`，不进入前端构建产物；本项目不向任何公共网络上传教材或用户数据。
- 不需要登录、云服务或付费 API。

## 内容覆盖现状

全书 **13 章 / 48 节**已全部登记：

- 第 1–10 章：教材正文 30 节（1.1–10.2），每节含考点速览、定义、定理分步证明、算法伪代码与 Python 实现、互动实验、完整例题、3 道原创练习、3 张复习卡。
- 第 11 章：2024 秋期末卷；第 12 章：2023 秋期末卷。每章都是「整卷审阅」（结构 / 考点分布 / 每题一句话结论 / 易失分点 / 复习路线）+ 每题精讲（原题、考点、思路、完整解答、回链讲义、易错点、原创练习、复习卡）。
- 第 13 章：附录 A（71 条思考题提示）、附录 B（99 条完整证明）、术语小结（338 条中英对照）、参考文献（90 条）。这四节是查阅型材料，不设互动与练习。

逐节统计以 `graph-lab/docs/coverage-report.md` 为准（由脚本统计定义/定理/算法/例题/互动/练习/卡片/勘误，并标出缺项、坏引用与未实现的互动；查阅型小节改为检查条目数下限）。

## 已知限制

- 教材为扫描件，个别符号无法辨认处在讲义中标注「未核实」，不做臆测。
- 精确求解类实验（独立集、覆盖、支配集、染色等）对规模设了上限，超限时界面会明确说明未做精确求解。
