# 测试结果汇总

## 2026-12-20 双课程正式站验收

[Graph Lab](https://teng78.github.io/graph-lab/)沿用原站地址与目录。构建来自[源码 7a76c92](https://github.com/teng78/graph-lab/commit/7a76c92657a28c3017c91b10e9752fbcadd1b316)，[Pages 4ec6113](https://github.com/teng78/graph-lab/commit/4ec6113a3c557272d758a76d2e3b6a9095d32ae4)在原发布历史上追加。GitHub Pages 报告构建成功，首页加载 `index-kt6UG47N.js`。正式站逐文件重新下载，76 个构建文件的 SHA-256 均与本地相同。

最终调整开场、定理条件与中心化子提示后，重新运行类型检查、599 项单元测试、抽象代数覆盖检查和生产构建，均通过。在端口 4173 运行生产预览，以 `GRAPH_E2E_PORT=4173` 执行 `npm run e2e -- --workers=2`，三档共 192/192 通过。其中图论 171 项、抽象代数 21 项，视口分别为 1440×900、1280×720 和 390×844。

- 正式站按子目录调整测试入口，复用两份代数浏览器用例，三档共 21/21 通过。每档覆盖 23 节实际操作、回退与重做、4 份复习页和下述两条完整学习流程。用独立 Chrome 上下文模拟不同视口，390 档同时启用触控模拟，未使用实体手机或真实学习档案。
- 在 390×844 下另开新标签页直达 [6.1 陪集](https://teng78.github.io/graph-lab/#/algebra/6.1#lab-6.1)、[8.3 矩阵校验](https://teng78.github.io/graph-lab/#/algebra/8.3#lab-8.3)、[8.4 高效译码](https://teng78.github.io/graph-lab/#/algebra/8.4#lab-8.4)与 [12.1 矩阵群](https://teng78.github.io/graph-lab/#/algebra/12.1#lab-12.1)，首屏均可操作，未写入图论进度。
- 正式站运行 `npx vite-node scripts/live-check.ts`。图论 2.2、9.1、9.2、4.2、2024 整卷、勘误和进度表在桌面端通过，3.4 在手机宽度通过。原图论记录和教材资料均未上传。

## 2026-12-19 同站新增 TJ 抽象代数

### 内容、数学与构建

| 验收项 | 结果 |
|---|---|
| `npm run typecheck`、`npm run build` | 通过。沿用 Vite 相对路径，入口与课程共用一套构建，独立加载代数模块 |
| `npm test` | 23 个文件，599 项通过，含 38 项新增测试 |
| `npm run check:algebra` | [逐节清单](./algebra-coverage.md)的 4 个课次、9 章、23 节、23 个实验、69 道原创自测、69 张卡、4 份复习页检查通过，2,130 处 KaTeX 全部通过 |
| 图论原有脚本 | `coverage-report.ts` 的 48 节无缺项，`katex-check.ts` 的 16,306 处均通过，`errata-report.ts` 保留原有 36 条已核及 1 条未核记录 |
| 布局与打印 | `layout-scan.ts` 检查图论 48 节 × 3 档视口，问题 0 条。代数进度表另测 320 至 1440 共 11 种宽度，页面均无水平溢出。4 份 A4 复习页均核对渲染图 |

独立数学测试覆盖 [群公理、同余、阶和单位根](../tests/tjEarly.test.ts)、[置换、陪集、正规性和直积](../tests/tjGroups.test.ts)、[二元码、所有单错及超界误纠](../tests/tjCoding.test.ts)、[实矩阵、等距、单位和零因子](../tests/tjLate.test.ts)。另外逐章执行了 23 节配套的 Python 示例。

### 课程切换与学习记录

- [同号 3.1 和 6.1 回放流程](../e2e/algebra.spec.ts)使用独立测试档案，先给图论 3.1 写笔记、收藏、错题和判树状态，再在代数 3.1 写另一套记录并刷新。检查搜索、进度、JSON 和 Anki 导出、双向拒绝异课备份。恢复代数数据后，图论 localStorage 与 IndexedDB 读值均与切出时相同。
- 从原图论判树书签切入，核对 (123)(12) = (13) 和 (12)(123) = (23)。换到 A₃ 后答错，刷新并还原原作答、代表元、子群、方向、步数和历史。重答正确后再回看旧错题，进度保留最新成绩。接着改动 8.3 的 G、回退、重做、刷新，返回图论原锚点，再用浏览器后退与新标签页验证深链接。
- [逐节浏览器巡检](../e2e/algebra-pages.spec.ts)在各节操作、回退、重做、展开证明，核对自测、卡片、工具、题号搜索、证明自评、主题和复习页。桌面与手机均用 Chrome 的独立上下文。打印检查另用 Chromium 生成四份 A4 文档，无错题时每周一页。
- 开发服曾有一次粘贴备份后等待确认按钮超时。生产包首轮回归中，代数手机进度表横向溢出 44 像素，已限制隐藏表头占宽。图论手机 6.4 的浏览器中途关闭一次。两项在重建后单独复测均通过。一次全站运行在 181 项后中断，未计入通过次数。重新启动本地预览后，完整 192 项均通过。

## 2026-12-19 正式站验证

[图论实验室](https://teng78.github.io/graph-lab/)由 `95d9165` 构建，GitHub Pages 发布提交为 `b6a64ad`。逐一计算 72 个线上文件和本地生产包的 SHA-256，结果全部相同。

- `npx vite-node scripts/live-check.ts` 检查了 7 条桌面路由和 390 像素下的第 3.4 节，未发现错误或横向溢出。[桌面截图](./shots/live-1440.png) · [手机截图](./shots/live-390.png)
- 在正式网址把第 8.2 节切到双星树反例，拖至最后一步显示贪心解为 4，最优解为 2。切回图 8.1(b) 后两值均为 3。
- 390 × 844 下复查 7.1 和 9.2 两节，四条带编号公式正常渲染。

## 2026-12-19 发布前测试

本次在本地生产构建上测试。浏览器插件不可用，使用 Playwright 驱动本机 Chrome。视口模拟不等同于实体设备测试。

| 检查 | 命令或范围 | 实测结果 |
| --- | --- | --- |
| 类型与构建 | `npm run typecheck`、`npm run build` | 两项均通过 |
| 单元测试 | `npm test` | 19 个文件，561 项通过 |
| KaTeX | `npx vite-node scripts/katex-check.ts` | 16,306 条，渲染失败 0 条 |
| 内容覆盖 | `npx vite-node scripts/coverage-report.ts` | 13 章 48 节，问题 0，提示 0 |
| 勘误 | `npx vite-node scripts/errata-report.ts` | 37 条，原记录标记已核实 36 条、未核实 1 条 |
| 浏览器回归 | 在 4186 端口预览生产包，设 `GRAPH_E2E_PORT=4186` 后运行 `npx playwright test --workers=3` | 171 项通过 |
| 布局与公式 | `SCAN_BASE=http://localhost:4186` 下运行 `npx vite-node scripts/layout-scan.ts` | 48 节 × 3 档，共 144 次，问题 0 |

扫描使用 1440 × 900、1280 × 720、390 × 844 三档视口。第一次扫描发现第 7.1、9.2 节带编号的公式在浏览器中解析错误。统一显示公式与行内公式的处理后复测通过，扫描发现问题会返回非零退出码。

另用隔离的浏览器上下文检查 768 × 1024 的讲义、深色主题、减少动效、打印样式、手机端工具页和双星树切换。下载的 Anki 文件有 137 张卡片。下载 JSON 并导回，页面确认数据一致。抽查页面没有控制台报错或站外请求。

保留原勘误表中第 82 页的图号疑问。正文中的定理 8.23 等存疑说明另行标注。以上为发布前的本机测试，本次没有重新查验教材和试卷原件。

## 2026-12-15 历史记录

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
