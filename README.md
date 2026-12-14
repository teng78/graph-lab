# 图论实验室（GraphLab）

《图论与算法》（程龚，清华大学出版社）配套的中文交互式**复习**网站：按节给出考点速览、定义、定理分步证明、算法伪代码与 Python 参考实现，配真实算法驱动的互动实验、原创练习、复习卡、错题本、进度表与两套往年卷（整卷审阅 + 每题精讲）。

> 定位是**快速复习**，不是从零入门：每节开头直接给判据与易错点。

## 启动

```bash
cd graph-lab
npm install
npm run dev          # http://localhost:5173/#/sec-2-2
```

其他命令：

```bash
npm run typecheck    # tsc --noEmit
npm test             # Vitest 单测（算法层）
npm run e2e          # Playwright 三档视口巡检（复用已运行的 dev server）
npx vite-node scripts/coverage-report.ts   # 生成 docs/coverage-report.md
```

## 目录

```
graph-lab/
  src/core/            图数据结构与算法（dfs/bfs/cycles/connectivity/matching/directed/weighted/flow/sets/coloring/planarity）
  src/content/         讲义内容（chNN.ts、exam*.ts、types.ts、search.ts、xref.ts）
  src/labs/            互动实验（通用算法播放器、对照、集合性质判定、专用实验、算法注册表）
  src/ui/              界面（三栏、进度表、搜索、练习、复习卡、错题本、模拟卷、备份、知识关系图）
  src/store/           本地学习记录（IndexedDB + localStorage，版本化 JSON 导出/导入）
  scripts/             覆盖报告
  tests/  e2e/         单测与浏览器巡检
  docs/                覆盖报告
materials/             教材原书、页图、转写笔记（已整体忽略，不进构建、不上传）
PROGRESS.md            进度账本（跨会话续做）
```

## 数据与隐私

- 学习记录（阅读、练习、错题、复习卡进度、笔记、模拟卷）**只保存在本机浏览器**，可在「备份」页导出/导入 JSON。
- 教材 PDF、页图与转写笔记位于 `materials/`，已加入 `.gitignore`，不进入前端构建产物；本项目不向任何公共网络上传教材或用户数据。
- 不需要登录、云服务或付费 API。

## 内容覆盖现状

以 `graph-lab/docs/coverage-report.md` 为准（由脚本逐节统计定义/定理/算法/例题/互动/练习/卡片/勘误，并标出缺项、坏引用与未实现的互动）。

## 已知限制

- 教材为扫描件，个别符号无法辨认处在讲义中标注「未核实」，不做臆测。
- 精确求解类实验（独立集、覆盖、支配集、染色等）对规模设了上限，超限时界面会明确说明未做精确求解。
