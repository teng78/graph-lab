# PROGRESS.md — 图论实验室（GraphLab）

最后更新：2026-12-14（本地时间）。本文件是跨会话续做的唯一进度账本，**每次改动后必须更新**。

## 0. 一句话状态

全书 1–10 章 + 两套往年卷已登记上线：**12 章 / 44 节**（第 9 章本轮已组装登记）。
`npx tsc --noEmit -p tsconfig.app.json` → **exit 0**；`npx vitest run` → **495 passed / 16 files**；
`npx vite-node scripts/katex-check.ts` → **11650 条公式 0 报错**；`npm run build` → **成功**（dist 仅含 JS/CSS/KaTeX 字体）。
逐节覆盖报告只剩 11 条问题，全部在 `exam-2023-1…5`（代理仍在补）。
未登记：`backmatter.ts`（附录 A/B + 术语小结 + 参考文献，文件已落盘 133 KB，代理仍在收尾导出）。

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
- **已登记**（`src/content/index.ts`）：`ch01 ch02 ch03 ch04 ch05 ch06 ch07（=ch07a+ch07b）ch08 ch09（=ch09a+ch09b）ch10 exam2024 exam2023`
- **未登记**：`backmatter.ts`（附录 A/B、术语小结、参考文献）——文件已写完主体，等代理导出后登记
- UI：`App`（三栏、目录折叠、移动端抽屉、主题、减少动效、进度表入口、勘误表入口）、`SectionView`、`RailPanel`、`SearchPanel`、`BlockView`、`ExerciseView`、`GraphCanvas`、`GraphEditorPanel`、`StepPlayer`、`RichText`、`FigureView`、`Router`、`ProgressBoard`、`ErrataPage`
- 实验组件：`LabPredictDelete LabDfsTrace LabBfsCompare LabAlgoPlayer LabCompareRuns LabSelectSet LabHead LabModifyEdge LabSelfTest LabGraphBasics LabGraphOps LabColorAssign LabAutomorphism LabSteinerApprox LabBoardStates`
- LabView 分发：`params.algorithm` → 算法播放器；`params.algorithms` → 对照；`params.property` → 点选验证；`kind:'custom'` → 自定义组件；其余 kind 走 `KIND_FALLBACK` 兜底（会渲染通用实验并注明由什么驱动），都没有才显示「尚未实现」
- 存储：`src/store/progress.ts`（IndexedDB 权威 + localStorage 镜像，版本化 JSON 导出/导入）
- 进度表：`#/progress`；全书勘误汇总：`#/errata`

### 本轮（最近一次会话）改动

- **第 9 章上线**：新建 `src/content/ch09.ts`（组装 `ch09a.ts` 的 9.1 边的染色 + `ch09b.ts` 的 9.2 顶点的染色 + `ch09Cheatsheet`），登记进 `index.ts`；章首导言按 `materials/notes/09a-ch9-p132-140.md` 的章前问题转写
- **真题回链回填**：`exam2024.ts` 考点分布表的「4.1 连通度」「9.1／9.2 染色」两行改为真实链接（`[[sec-4-2]]`、`[[sec-9-1]]`／`[[sec-9-2]]`），表题同步；`exam2023.ts` 里 4 处「正文尚未上线」改为真实链接
- **移动端表格不再被裁掉**：16 个实验/步骤播放器里的 `table.data` 统一补 `.table-scroll` 包裹（`LabAlgoPlayer LabAutomorphism×2 LabBfsCompare LabBoardStates×2 LabColorAssign LabCompareRuns LabGraphBasics×3 LabGraphOps LabModifyEdge LabSteinerApprox×2 StepPlayer`）。此前 `body { overflow-x: hidden }` 会把未包裹的宽表在手机上**裁掉**而不是滚动
- **KaTeX 全量闸门**：新增 `scripts/katex-check.ts`（按 `RichText` 同一套 `$...$` 切分规则 + `formula` 块的 `tex`，逐条 `throwOnError` 校验，11650 条）；修掉 8 条非法公式：ch04 的 `{e_7\}`／`{e_6\}`（源文件里写成 `\{` 被 TS 当恒等转义吞掉反斜杠，改为 `\\{`）、ch06 的 `T^*'`（双上标，改 `{T^*}'` → `T^{*\prime}`）、ch08 的 `{v_9,…,v_4\}`
- **构建修复**：`vite.config.ts` 的 `defineConfig` 改从 `vitest/config` 引入（原先 `tsc -b` 因 `test` 字段不在 `UserConfigExport` 里而失败，`npm run build` 无法执行）
- **布局扫描去误报**：`scripts/layout-scan.ts` 的「被挤成竖排」只抓「文本 ≥ 6 字且列宽 < 60px」的单元格；短标签（「一」「25」「(a)」）在高行里本来就窄，不算问题
- `tests/steiner.test.ts`：`starPrivate` 的边数组类型改 `[number, number, number?][]`（与 `makeGraph` 一致）

## 5. 进行中 / 待办

- [ ] **发布（用户新要求）**：工作区 `git init` → 提交 → 建公开仓库 → 推送 → 开启 GitHub Pages（Actions 部署，`.github/workflows/deploy.yml` 已写好）；推送前确认 `materials/` 不在版本库里、`dist/` 不入库
- [ ] **附录章节**：`backmatter.ts` 写完后登记，并把覆盖报告闸门扩展到这四节（查阅型小节：要求结构与条目数，不要求互动/练习/卡片）
- [ ] **exam2023 缺口**：每节缺互动实验、第 3 道练习，`exam-2023-2` 缺第 3 张卡 —— 代理补齐中
- [ ] 内容审校：统一记号、核对 `[[id]]`、勘误状态；复核 `KIND_FALLBACK` 兜底 lab 的语义；核查各章「未核实」项（ch10 图 10.1(b)/10.3(a)/10.5/10.6/10.7/10.8(e)/10.9/10.11、ch07 公式 (7.6) 上限与引理 7.3、ch07 图 7.12/7.13 弧方向、exam2023 四.(2)/(4) 与五 的原卷缺项）
- [ ] 测试与浏览器：生产构建（`npm run preview`，4173）三档视口扫描复跑确认归零；重跑 `npx playwright test`（上次 72 passed / 6 failed，需复核）
- [ ] 交付：打印样式检查、锁文件核对、覆盖报告最终版、测试结果汇总、README 更新（含线上地址）、最终中文交付说明
- [ ] 隐私：确认 `materials/` 不进构建产物、不进版本库、不上传任何公共网络

## 6. 协作约定（给后续会话/代理）

- 内容文件只允许新建 `src/content/chNN.ts` 等；**不要改 `src/content/index.ts`**（主会话统一登记）。
- 不要改 `src/ui/*`、`src/styles/*`、`src/labs/*`，除非任务明确要求。
- 数值结论必须先用 `materials/scratch/` 下的临时脚本验算（用完删掉）；正式测试放 `graph-lab/tests/`。
- 教材是扫描件：只能本地按页渲染阅读，禁止外部 OCR、禁止上传网络。
- 看不清的内容标「未核实」，不要假装读过。
- 子代理有 150 轮上限，容易零产出：任务要拆小，并明确要求「先写文件再验算」。
- 改完内容后必须跑：`npx tsc --noEmit -p tsconfig.app.json`、`npx vitest run`、`npx vite-node scripts/katex-check.ts`、`npx vite-node scripts/coverage-report.ts`。
