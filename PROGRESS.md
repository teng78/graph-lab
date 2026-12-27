# PROGRESS.md — 图论实验室（GraphLab）

同站新增的 TJ 抽象代数按 [独立进度账本](./PROGRESS-ALGEBRA.md) 开发。沿用静态构建、原图论地址与存储，学习记录按课程在本机隔离。教材与转写不公开，用户已授权完成验收后推送源码和静态站。

## 2026-12-27 图论十章导读、思考题与图解

[图论实验室](https://teng78.github.io/graph-lab/#/sec-1-1#overview)的 10 章正文都补了开场问题、主要内容、学习顺序和概念速记。30 节各配直观类比、动手图解和跨章迁移。[知识关系图](https://teng78.github.io/graph-lab/#/map)含六条按问题串讲的路线，另可在[同一张彼得森图上学十章](https://teng78.github.io/graph-lab/#/map#petersen-1)。

- [373 道思考题](https://teng78.github.io/graph-lab/#/thinking)按核对过的印刷题号排列，章内题数依次为 25、47、54、41、34、19、36、46、32、39。共 1,372 步推导，题名旁有独立详解链接，附录 A 的 71 条提示和附录 B 的 99 道证明按题号往返。7.2 没有单独编号的题，所列 7.7 和 7.19 只在原节计数。
- 数学记号、题意和教材页码参照程龚《图论与算法》第 1 版第 1 次印刷与勘误表。第 7.15 题采用有向圈，第 10.32 和 10.33 题按勘误互换。算法 7.4 在每条弧上单独重置剩余增量。另核对了连通度、欧拉迹、边染色及平面嵌入中的面边界方向。
- [学习入口核对表](./graph-lab/docs/study-report.md)按小节给出直达链接。256 处定义、定理和算法及 373 道题都能就地打开关联图解。共 72 个可复用模型，245 种预设，1,161 帧。42 段 Python 跟读使用本地 CPython 生成的固定示例，可选择变量、跳行、查看调用栈和下载代码。

源码 `a6ac586`，Pages `8e84ad5`。783 项单元测试、234 项三档浏览器测试通过，48 节三档布局扫描及 21,712 处公式检查零报错。正式站 90 个文件与本地发布包逐一比对一致，两档在公网逐题复查均通过，见[测试结果](./graph-lab/docs/test-results.md)。

阅读和练习仍使用原来的本机存储。更新题解时看 `src/content/thinking/`，章节导读与速记在 `src/content/guides.ts`，跨章关系在 `src/content/study.ts`，交互图模型和挂接位置在 `src/ui/visuals/`。改 Python 函数后重新录制并核对示例，具体命令见 [README](./README.md#启动)。逐章核对笔记 `materials/notes/thinking01.md` 至 `thinking10.md` 只保留在本机。

## 2026-12-27 图论段落排版

[图论讲义](https://teng78.github.io/graph-lab/#/sec-2-2#def-cut-vertex)的定义、反例、定理、例题、实验题干与解答首行缩进两字。保留公式和引用中的原始内容，第 9.1 节图 9.8 的六轮推导按段展示。抽象代数课程内容和两门课的学习记录没有变化。

源码 `198714e` 已发布至 main，静态站点由 gh-pages 的 `bff3638` 提供。两档电脑窗口分别核查 48 节的 1,876 个段落。见[测试记录](./graph-lab/docs/test-results.md)。

## 2026-12-19 阅读、实验与学习记录

[图论实验室](https://teng78.github.io/graph-lab/)已上线。应用代码 `95d9165`，Pages 提交 `b6a64ad`。线上 72 个文件与本地构建逐一比对一致。7 条桌面路由和手机端专项检查通过。

- 讲义的章节目录、本节导航和笔记支持键盘与窄屏抽屉。搜索会保留当前页的实验和答案。调整长公式、表格、代码、图画布以及打印排版。
- 修复无图数值题判分、证明题自评保存、收藏入口和步进器抢按键。只把主动操作过的实验记入进度。章节没有某一类任务时，进度按已有任务的权重计算。
- 修改第 2、8、10 章及两套试卷的解说和配图。第 8.2 节给出双星树例子，逐步对照贪心选择的 4 个点和最优解的 2 个点。定理 8.23 在教材中的适用表述保留待核实标记。
- 讲义与静态检查共用公式分词，修复第 7.1、9.2 节带编号的行间公式。分开打包章节、附录、试卷、框架和 KaTeX，方便分块缓存。补齐 Playwright 配置使用的 Node 类型依赖。
- 本机通过类型检查、561 项单元测试和 171 项浏览器测试。16,306 条公式检查及 48 节 × 3 档视口扫描均为零报错。详见 [测试记录](./graph-lab/docs/test-results.md)。

## 2026-12-15 的发布记录（历史）

全书已完整登记上线：**13 章 / 48 节**（第 1–10 章正文 30 节 + 2024 卷 + 2023 卷 + 附录 A/B、术语小结、参考文献 4 节）。
`npx tsc --noEmit -p tsconfig.app.json` → **exit 0**；`npx vitest run` → **555 passed / 17 files**；
`npx vite-node scripts/katex-check.ts` → **16392 条公式 0 报错**；`npx vite-node scripts/coverage-report.ts` → **0 问题 / 0 提示**（48 节的「考点速览」列全部 ✓）；
`npm run build` → **成功**（dist 仅含 JS/CSS/KaTeX 字体）；生产构建三档视口扫描 **48 节 × 3 视口 0 问题**；
`npx playwright test` → **150 passed**（48 节 + 2 个工具页，× 3 视口）。
线上站点 **https://teng78.github.io/graph-lab/** 已用最新构建重新发布（`node scripts/deploy-pages.mjs`）并通过冒烟检查（7 条路由 0 报错、0 坏引用、0 横向溢出）。

启动：`cd graph-lab && npm run dev` → http://localhost:5173/#/sec-2-2

## 1. 用户的三条硬性要求（跨会话必须遵守）

1. **复习导向，不是从零学**：每节第一个 block 必须是「考点速览」callout（`tone:'tip'`，`title` 含「考点速览」，`items` 给结论/判据 + 易错点）；「先猜」= 主动回忆；复习卡可独立速记。
2. **往年卷双视角**：整卷审阅（结构 / 考点分布 / 每题一句话结论 / 易失分点 / 复习路线）+ 每题精讲（原题逐字、考点、思路、完整解答、回链讲义、易错点、原创练习、复习卡）；据卷子反向调整讲义（真题回链 `[[exam-2024-N]]` / `[[exam-2023-N]]`）。
3. **进度表**：`#/progress`（`src/ui/ProgressBoard.tsx`），全部来自本地真实记录，不虚构比例。

**2026-12-14 新增要求（用户原话）**：「注意成品要上传到github，然后任何人都能打开的网站那种」
→ 交付形态改为：**公开 GitHub 仓库 + GitHub Pages 静态站点**（`base: './'` + hash 路由，可直接打开）。
→ 边界不变：**教材原书 PDF、页图、OCR 缓存、转写笔记（`materials/`）一律不上传、不进构建产物**；看不清的内容标「未核实」；不需要登录/云服务/付费 API。

## 2. 资料与勘误

- `materials/textbook.pdf`（237 页扫描件，无文字层）、`materials/errata.pdf`、`materials/errata.txt`
- 页码校准：印刷页 p ↔ PDF 页（1 基）p+19 ↔ 零基索引 p+18；页图缓存 `materials/pages/pdfNNN.png`
- 转写笔记全部落盘 `materials/notes/`：`01-ch1`、`02a/02b-ch2`、`03-ch3`+`03a/03b`、`04a/04b-ch4`、`05a/05b-ch5`、`06-ch6`、`07a/07b-ch7`、`08a/08b-ch8`、`09a/09b/09c-ch9`、`10-ch10`、`11-appendix-A-B1`、`12a/12b-appendixB`、`13-backmatter-p209-218`、`exam2023.md`
- 试卷页图：`materials/exam2024/*.png`、`materials/exam2023/*.png`
- **教材记号（必须统一）**：边独立数 α′、边覆盖数 β′、边支配数 γ′；点独立数 α、点覆盖数 β、点支配数 γ；往年卷章节里 边独立数写作 ν、边覆盖数写作 ρ；定理 8.2 / 8.8 里的 ν(G) 是**阶**，不是匹配数
- 有向图度数按教材定义 7.x：**d(v) = d⁺(v) + d⁻(v)**（`src/core/graph.ts` 的 `degree()` 已按此修正）

## 3. 算法层（全部真实算法，无预设答案）

`src/core/algorithms/`：`automorphism bfs coloring connectivity cycles dfs directed flow matching planarity sets steiner weighted`；另有 `src/core/graphOps.ts`。
测试 `graph-lab/tests/`：16 个文件，**最近一次全量 495 passed**。

已注册到 `src/labs/algoRegistry.ts` 的算法名（内容文件用 `params.algorithm` 引用）：
`dfs cycle-check tree-check bipartite euler hamiltonian dirac ore blocks vertex-connectivity edge-connectivity min-vertex-cut min-edge-cut maximal-matching max-matching bipartite-matching reachability directed-bfs scc strong-connectivity topological-sort condensation dijkstra bellman-ford floyd-warshall kruskal prim chinese-postman tsp-exact tsp-approx planarity-test planar-embedding face-coloring greedy-coloring greedy-coloring-degree-desc greedy-coloring-largest-first greedy-coloring-smallest-last greedy-edge-coloring compare-colorings max-flow greedy-independent-set greedy-vertex-cover greedy-dominating-set`

`src/labs/setProps.ts`（`params.property`）：`independent-set vertex-cover edge-cover dominating-set edge-dominating-set bipartite-side`
`src/labs/customComponents.ts`（`kind:'custom'` + `params.component`）：`modify-edge self-test graph-basics graph-ops color-assign automorphism steiner-approx board-states`

## 4. 应用层与内容现状

- 内容 schema：`src/content/types.ts`（`SourceTag = textbook | supplement | original | exam`；Block 联合；Section 必填 `id chapter number title page blocks labs exercises cards requires usedBy`）
- **已登记**（`src/content/index.ts`）：`ch01 ch02 ch03 ch04 ch05 ch06 ch07（=ch07a+ch07b）ch08 ch09（=ch09a+ch09b）ch10 exam2024 exam2023 backmatter`
- 章号连续：第 1–10 章正文、第 11 章 2024 卷、第 12 章 2023 卷、第 13 章 附录与参考文献
- UI：`App`（三栏、目录折叠、移动端抽屉、主题、减少动效、进度表入口、勘误表入口）、`SectionView`、`RailPanel`、`SearchPanel`、`BlockView`、`ExerciseView`、`GraphCanvas`、`GraphEditorPanel`、`StepPlayer`、`RichText`、`FigureView`、`Router`、`ProgressBoard`、`ErrataPage`
- 实验组件：`LabPredictDelete LabDfsTrace LabBfsCompare LabAlgoPlayer LabCompareRuns LabSelectSet LabHead LabModifyEdge LabSelfTest LabGraphBasics LabGraphOps LabColorAssign LabAutomorphism LabSteinerApprox LabBoardStates`
- LabView 分发：`params.algorithm` → 算法播放器；`params.algorithms` → 对照；`params.property` → 点选验证；`kind:'custom'` → 自定义组件；其余 kind 走 `KIND_FALLBACK` 兜底（会渲染通用实验并注明由什么驱动），都没有才显示「尚未实现」
- 存储：`src/store/progress.ts`（IndexedDB 权威 + localStorage 镜像，版本化 JSON 导出/导入）
- 进度表：`#/progress`；全书勘误汇总：`#/errata`

### 本轮（最近一次会话）改动

- **打印样式修复**（`src/styles/global.css` 的 `@media print`）：宽表在屏幕上靠 `.table-scroll` 横向滚动，打印时会把超出纸宽的列**裁掉**——改为 `overflow: visible` + `table.data { width: 100%; min-width: 0 }`；伪代码/Python 的 `pre.code` 同理，改为 `white-space: pre-wrap` + `overflow-wrap: anywhere` 折行。A4 宽度（794px）下实测：sec-2-2 与附录 B 的越界元素归零，附录 B 末尾 12 行勘误表 `scrollWidth === clientWidth`（无隐藏内容）
- **附录章节上线**：`src/content/backmatter.ts` 导出 `backmatter`（附录 A 71 条提示 / 附录 B 99 条完整证明 / 术语小结 338 条 / 参考文献 90 条），登记进 `index.ts`；章号由 14 改 13、2023 卷由 13 改 12，补掉原来的第 12 章空号
- **覆盖报告扩展查阅型闸门**：`scripts/coverage-report.ts` 新增 `REFERENCE_MIN_ITEMS`（附录 A ≥ 60 条 list 项、附录 B ≥ 90 个 level-4 标题、术语小结 ≥ 300 行表格、参考文献 ≥ 85 条），这四节不再检查互动/例题/练习/卡片
- **线上冒烟检查**：新增 `scripts/live-check.ts`，对 7 条路由（sec-2-2 / sec-9-1 / sec-9-2 / sec-4-2 / exam-2024-0 / errata / progress）检查 h1、KaTeX 错误、未实现互动、坏引用、横向溢出与控制台报错，390 视口另查 sec-3-4；**线上通过，0 问题**
- **测试全绿**：`npx vitest run` → 17 文件 / 555 passed（此前 `tests/exam2024.test.ts` 卷七两项失败已由代理按同构去重修好，`zz-dbg.test.ts` 已删除）
- **发布**：公开仓库 `https://github.com/teng78/graph-lab` + GitHub Pages（`gh-pages` 分支，`node scripts/deploy-pages.mjs`）；线上 https://teng78.github.io/graph-lab/
- **README 更新**：线上地址、发布方式、全部质量闸门脚本、13 章 / 48 节覆盖说明
- **第 9 章上线**：新建 `src/content/ch09.ts`（组装 `ch09a.ts` 的 9.1 边的染色 + `ch09b.ts` 的 9.2 顶点的染色 + `ch09Cheatsheet`），登记进 `index.ts`；章首导言按 `materials/notes/09a-ch9-p132-140.md` 的章前问题转写
- **真题回链回填**：`exam2024.ts` 考点分布表的「4.1 连通度」「9.1／9.2 染色」两行改为真实链接（`[[sec-4-2]]`、`[[sec-9-1]]`／`[[sec-9-2]]`），表题同步；`exam2023.ts` 里 4 处「正文尚未上线」改为真实链接
- **移动端表格不再被裁掉**：16 个实验/步骤播放器里的 `table.data` 统一补 `.table-scroll` 包裹（`LabAlgoPlayer LabAutomorphism×2 LabBfsCompare LabBoardStates×2 LabColorAssign LabCompareRuns LabGraphBasics×3 LabGraphOps LabModifyEdge LabSteinerApprox×2 StepPlayer`）。此前 `body { overflow-x: hidden }` 会把未包裹的宽表在手机上**裁掉**而不是滚动
- **KaTeX 全量闸门**：新增 `scripts/katex-check.ts`（按 `RichText` 同一套 `$...$` 切分规则 + `formula` 块的 `tex`，逐条 `throwOnError` 校验，16042 条）；修掉 8 条非法公式：ch04 的 `{e_7\}`／`{e_6\}`（源文件里写成 `\{` 被 TS 当恒等转义吞掉反斜杠，改为 `\\{`）、ch06 的 `T^*'`（双上标，改 `{T^*}'` → `T^{*\prime}`）、ch08 的 `{v_9,…,v_4\}`
- **构建修复**：`vite.config.ts` 的 `defineConfig` 改从 `vitest/config` 引入（原先 `tsc -b` 因 `test` 字段不在 `UserConfigExport` 里而失败，`npm run build` 无法执行）
- **布局扫描去误报**：`scripts/layout-scan.ts` 的「被挤成竖排」只抓「文本 ≥ 6 字且列宽 < 60px」的单元格；短标签（「一」「25」「(a)」）在高行里本来就窄，不算问题
- `tests/steiner.test.ts` / `tests/exam2024.test.ts`：`starPrivate` 的边数组类型改 `[number, number, number?][]`（与 `makeGraph` 一致）

### 本轮（本次会话）改动

- **勘误审计（代理完成）**：勘误表共 32 条（组 A 14 条 + 组 B 18 条）；原本已体现 29 条、缺失 0 条、**不一致 3 条已修**——`backmatter.ts` p191 修正文、p196 两处印刷行号，`ch07b.ts` p110 伪代码补 `r′′ ← r;` 并重编号（Python 实现同步实跑通过）；全书已无「未核实」遗留
- **往年卷核对（代理完成）**：两卷 12 个 `tag:'exam'` 原题块逐题对照页图，**0 处转写错误**；`exam2024.ts` 修正 6 处回链讲义编号错误（4.1→4.2、8.1/8.2 混淆、9.1/9.2 互换）并给七道大题补齐「思路」小节、易错点提示框与考点回链；`exam2023.ts` 7 处「未核实」改写为「已对照原图核实，原卷确实没有」，删除五.(4) 非原文的页码前缀
- **记号统一为教材写法**：边连通度全站由 λ 改为教材的 **κ′**（`ch04.ts` 19 处正文/速查表/图注、`exam2024.ts` 10 处公式 + 实验标题、`algoRegistry.ts` 标签与摘要行、`src/core/algorithms/connectivity.ts` 12 处算法说明文字）；仅在术语表别名里保留 `λ` 以便搜索
- **修掉一个真 bug**：`lab-4-2-kappa` 的四个变体原先只换图不换算法（标着「边连通度 λ」却仍跑点连通度）。`LabAlgoPlayer` 现在支持 `variant.algorithm`，浏览器实测切换后摘要变成「最小边割」、算法标签变为「边连通度 κ′」
- **来源标注修正**：6 处「原书没有给伪代码，本讲义补上」这类站内说明由 `textbook` 改 `supplement`（ch03×2、ch04、ch07a×2、ch07b）；6 个图形取自教材图但问句自撰的互动实验改 `supplement`（ch02、ch04×2、ch06、ch09a×2）；2 道「改编自教材练习」由 `original` 改 `supplement`
- **ch08 记号提醒改写**：原文声称「本站实验面板用 ν 表示匹配大小」，与实际（`setProps.ts` 用 α′）不符，已改为准确说法
- **目录标题去重**：术语小结 → `中英对照术语表`、参考文献 → `引用条目（[1]–[90]）`（原先 `number` 与 `title` 同名，目录显示成两遍）
- **兜底映射修正**：`KIND_FALLBACK` 里 matching→`['maximal-matching','max-matching']`、walk→`['euler','chinese-postman']`、planar-drag→`planar-embedding`、arc-reverse→`['reachability','scc']`；删掉会渲染出空实验的 `graph-ops` 兜底（内容里没有任何 lab 用这些 kind，改动不影响现有页面）
- **重新发布**：`node scripts/deploy-pages.mjs` 已推送最新构建到 `gh-pages`，线上冒烟 7 条路由 0 问题
- **新增两份交付物文件**：`scripts/errata-report.ts` → `docs/errata.md`（校勘清单，37 条：已核实 36 / 不适用 0 / 未核实 1，与站内 `#/errata` 同源）；`docs/test-results.md`（全部闸门的实际输出汇总）
- **修正两处过期表述**：`backmatter.ts` 里仍称印刷页 191、196 的修正文「未核实」，实际勘误条目已是 `verified` 且正文附注了修正文，已改为准确说法
- **核实最后 1 条未核实勘误**：印刷页 82（PDF 第 101 页）逐字确认原书确实印「如图 6.2 所示」，而该句上下文讲的是图 6.8 的道路交通图；图 6.2 是 6.1 节那个 9 顶点赋权图（6.3 的例子用的就是它）。勘误表未收录此条，因此保留「疑似笔误、未核实」标注，不擅自当作官方勘误

### 本轮（2026-12-14 晚 · 全书考点速览一致性收口）改动

- **发现一处与用户规则不一致**：`scripts/coverage-report.ts` 对 `exam-` 开头的小节豁免「考点速览」检查，导致 2024 卷 8 个小节（整卷审阅 + 七道大题）首块都不是「考点速览」，而 2023 卷同类小节都有。覆盖报告当时仍显示「问题 0 条」，属于闸门盲区。
- **补齐 2024 卷 8 个小节的「考点速览」**（`exam2024.ts` +104 行，纯插入）：每节 `blocks[0]` 改为 `tone:'tip'` 的「考点速览」callout，内容全部由该小节已有的考点、参考解答、易错点提示框与复习卡推出（判据 + 易错点各若干条），未编造新结论。覆盖报告里这 8 行的「考点速览」列由 ✗ 变 ✓，**全书 48 节的该列现在全部为 ✓**。
- **整卷审阅补 3 张复习卡**：`exam-2024-0` 原本 `cards: []`（2023 卷的卷面有 3 张），补上「七题考点分布」「记号与换算式」「高频失分点」三张，浏览器实测渲染正常（页头显示「复习卡 3 张」、卡片可翻转/标记）。
- **重跑全部闸门（最终状态）**：`tsc` exit 0；`vitest` 17 文件 / **555 passed**；`katex-check` **16392 条公式 0 报错**；`coverage-report` 13 章 / 48 节、**问题 0 / 提示 0**；`npm run build` 成功；三档视口布局扫描 **48 节 × 3 视口 0 问题**；`playwright` **150 passed（4.3 分钟，空载）**；线上冒烟 7 条路由 + 390 视口 **0 问题**。
- **一次偶发失败（已定位、与内容无关）**：并行跑构建 / 线上冒烟 / 两个额外浏览器会话时，`[laptop-1280] 小节 1.2 图的表示` 有 1 次 `h1` 10 秒内未出现（页面未挂载），整轮 149 passed / 1 failed；该小节本轮未改动，单独重跑 2.7 秒通过，随后空载重跑整套 **150 passed**。记录在 `graph-lab/docs/test-results.md`。
- **目视检查**：生产构建（预览 4173）下 `#/exam-2024-0` 的考点速览与复习卡渲染正常，公式无溢出，右栏「知识关系」正常。注意：同 URL 只改 hash 不会触发整页重载，浏览器核验新构建时要带查询参数或强制刷新，否则看到的是旧包。

## 5. 进行中 / 待办

- [x] **发布**：公开仓库 + GitHub Pages 已上线，线上冒烟检查通过
- [x] **附录章节**：`backmatter.ts` 已登记，覆盖报告闸门已扩展到这四节
- [x] **exam2023 缺口**：覆盖报告 0 问题
- [x] 内容审校：记号已统一（边连通度 κ′）、来源标注已修正、`[[id]]` 小节级引用 126 条 0 悬空、勘误 32 条全部落实、往年卷 0 处转写错误
- [ ] 已知残留（均已核实为「原卷/原书确实如此」，不是没读）：ch10 图 10.1(b)/10.3(a)/10.5/10.6/10.7/10.8(e)/10.9/10.11 图注细节、ch07 公式 (7.6) 上限与引理 7.3、ch07 图 7.12/7.13 弧方向、exam2023 四.(2)/(4) 与五 的原卷缺项、ch03「NPC 后参考文献 [12]」条目未核实
- [ ] 块级 `requires`（33 条指向块 id 或 `sec-x-y#anchor`）目前没有任何 UI 消费（知识关系图与右侧栏只用小节级），暂未改写
- [x] 测试与浏览器：生产构建三档视口扫描 **48 节 × 3 视口 0 问题**；`npx playwright test` → **150 passed**（48 节 + 2 个工具页，× 3 视口）
- [x] 交付：锁文件核对（`graph-lab/package-lock.json` 已在版本库）、覆盖报告最终版（`docs/coverage-report.md`）、测试结果汇总（`docs/test-results.md`）、校勘清单（`docs/errata.md`）、最终中文交付说明（已在会话末尾给出）
- [x] 隐私：已确认 `git ls-files materials` 与 `git ls-files graph-lab/dist` 均为空（教材、页图、构建产物都不在版本库）
- [x] **改完内容后必须重新发布**：已执行 `cd graph-lab && node scripts/deploy-pages.mjs`，线上为最新构建
- [x] 小瑕疵：目录里「术语小结 术语小结（中英对照）」「参考文献 参考文献」重复已修

## 6. 协作约定（给后续会话/代理）

- 内容文件只允许新建 `src/content/chNN.ts` 等；**不要改 `src/content/index.ts`**（主会话统一登记）。
- 不要改 `src/ui/*`、`src/styles/*`、`src/labs/*`，除非任务明确要求。
- 数值结论必须先用 `materials/scratch/` 下的临时脚本验算（用完删掉）；正式测试放 `graph-lab/tests/`。
- 教材是扫描件：只能本地按页渲染阅读，禁止外部 OCR、禁止上传网络。
- 看不清的内容标「未核实」，不要假装读过。
- 子代理有 150 轮上限，容易零产出：任务要拆小，并明确要求「先写文件再验算」。
- 改完内容后必须跑：`npx tsc --noEmit -p tsconfig.app.json`、`npx vitest run`、`npx vite-node scripts/katex-check.ts`、`npx vite-node scripts/coverage-report.ts`。
