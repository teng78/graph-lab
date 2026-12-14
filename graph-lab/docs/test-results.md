# 测试结果汇总

最近一次全量运行：2026-12-15（本地时间）。所有数字来自实际命令输出，未运行的测试不计入。

| 闸门 | 命令 | 结果 |
| --- | --- | --- |
| 类型检查 | `npx tsc --noEmit -p tsconfig.app.json` | exit 0，无报错 |
| 单元测试 | `npx vitest run` | 17 个文件 / **555 passed** |
| 公式渲染 | `npx vite-node scripts/katex-check.ts` | **16392 条公式，KaTeX 报错 0 条** |
| 逐节覆盖 | `npx vite-node scripts/coverage-report.ts` | 13 章 / 48 节，**问题 0 条、提示 0 条**；48 节的「考点速览」列全部为 ✓ |
| 生产构建 | `npm run build` | 成功（dist 仅含 JS/CSS/KaTeX 字体） |
| 布局扫描 | `SCAN_BASE=http://localhost:4173 npx vite-node scripts/layout-scan.ts` | **48 节 × 3 档视口（1440×900 / 1280×720 / 390×844）问题 0 条** |
| 浏览器回归 | `npx playwright test` | **150 passed**（48 节 + 2 个工具页，× 3 档视口，4.3 分钟，空载） |
| 线上冒烟 | `npx vite-node scripts/live-check.ts` | 7 条路由 + 390 视口，**0 报错 / 0 坏引用 / 0 横向溢出** |
| 校勘清单 | `npx vite-node scripts/errata-report.ts` | 37 条（已核实 36 / 不适用 0 / 未核实 1） |

## 单元测试覆盖的算法与内容

- 算法层（`tests/`）：连通与遍历（dfs / cycles / connectivity）、匹配（matching）、最大流（flow）、集合参数（sets）、赋权图（weighted）、斯坦纳树（steiner）、平面性（planarity）、自同构（automorphism）等，全部由真实实现驱动，无预设答案。
- 内容层：`tests/exam2024.test.ts`（60 项）、`tests/exam.test.ts`（29 项）用穷举脚本复核往年卷里给出的数值结论；`tests/backup.test.ts` 覆盖版本化 JSON 导出/导入；`tests/ankiExport.test.ts` 覆盖 Anki TSV 导出。

## 验收数据（任务书指定）

原创图（顶点 1–6，边 12、23、31、34、45、53、56）由算法算出并写入自动测试：

- 割点 {3, 5}，唯一割边 5–6
- DFS 序 `d = [1,2,3,4,5,6]`、`low = [1,1,1,3,3,6]`
- 加边 2–6 后无割点、无割边

## 未运行的测试

- 无。全部闸门均在本次会话中实际执行。
- 浏览器回归使用系统 Chrome（`channel: 'chrome'`）；未在 Firefox / Safari 上运行。

## 运行中出现过的一次偶发失败

- 与本轮内容改动无关：并行跑生产构建、线上冒烟和两个额外浏览器会话时，`[laptop-1280] 小节 1.2 图的表示` 出现 1 次失败（`h1` 在 10 秒内未出现，即页面未挂载），整轮结果 149 passed / 1 failed。该小节本轮未改动，单独重跑 2.7 秒通过。
- 随后**空载**重跑整套回归：**150 passed（4.3 分钟）**，上表记录的就是这一轮的结果。
