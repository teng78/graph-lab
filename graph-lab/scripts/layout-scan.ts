// 三档视口逐节布局扫描：横向溢出、未实现互动、坏引用、缺失标题、被挤成一字一行的表格单元格、KaTeX 渲染错误。
// 运行（需先启动 dev server）：cd graph-lab && npx vite-node scripts/layout-scan.ts
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { sections } from '../src/content';

const BASE = process.env.SCAN_BASE ?? 'http://localhost:5173';
const VIEWPORTS = [
  { name: 'desktop-1440', width: 1440, height: 900 },
  { name: 'laptop-1280', width: 1280, height: 720 },
  { name: 'mobile-390', width: 390, height: 844 },
];

interface Finding {
  section: string;
  viewport: string;
  problems: string[];
}

interface Measure {
  overflow: number;
  h1: number;
  bad: number;
  missing: number;
  katexErr: number;
  squeezed: string[];
  squeezedCount: number;
}

const findings: Finding[] = [];

const browser = await chromium.launch({ channel: 'chrome' });
try {
  for (const vp of VIEWPORTS) {
    const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height } });
    const page = await ctx.newPage();
    for (const sec of sections) {
      const problems: string[] = [];
      let r: Measure | null = null;
      // 后台代理改内容文件时 Vite 会整页重载，测量可能撞上导航；重试三次
      for (let attempt = 0; attempt < 3 && !r; attempt++) {
        try {
          await page.goto(`${BASE}/#/${sec.id}`, { waitUntil: 'load' });
          await page.waitForSelector('h1', { timeout: 15_000 });
          // 折叠块默认收起：展开后才能量到里面的表格与引用
          await page.evaluate(() => {
            for (const d of Array.from(document.querySelectorAll('details.fold'))) d.open = true;
          });
          await page.waitForTimeout(150);
          r = await page.evaluate<Measure>(() => {
            const de = document.documentElement;
            const squeezed: string[] = [];
            for (const td of Array.from(document.querySelectorAll('table.data td, table.data th'))) {
              const el = td as HTMLElement;
              const w = el.offsetWidth;
              const h = el.offsetHeight;
              // 短标签（「一」「25」「(a)」）在 tall 行里本来就窄，不算问题；只抓长文本被塞进窄列
              const text = (el.textContent ?? '').trim();
              if (w > 0 && w < 60 && h > 60 && text.length >= 6) {
                squeezed.push(`${text.slice(0, 12)}（${w}×${h}）`);
              }
            }
            return {
              overflow: de.scrollWidth - de.clientWidth,
              h1: document.querySelectorAll('h1').length,
              bad: document.querySelectorAll('.feedback.bad').length,
              missing: document.querySelectorAll('.xref.missing').length,
              katexErr: document.querySelectorAll('.katex-error').length,
              squeezed: squeezed.slice(0, 6),
              squeezedCount: squeezed.length,
            };
          });
        } catch {
          r = null;
          await page.waitForTimeout(600);
        }
      }

      if (!r) {
        problems.push('页面连续重载，无法测量');
      } else {
        if (r.overflow > 0) problems.push(`整页横向溢出 ${r.overflow}px`);
        if (r.h1 === 0) problems.push('缺少 h1 标题');
        if (r.bad > 0) problems.push(`未实现/报错的互动 ${r.bad} 处`);
        if (r.missing > 0) problems.push(`坏引用 ${r.missing} 处`);
        if (r.katexErr > 0) problems.push(`KaTeX 渲染错误 ${r.katexErr} 处`);
        if (r.squeezedCount > 0) problems.push(`被挤成竖排的单元格 ${r.squeezedCount} 个：${r.squeezed.join('、')}`);
      }
      if (problems.length) findings.push({ section: sec.id, viewport: vp.name, problems });
    }
    await ctx.close();
  }
} finally {
  await browser.close();
}

const here = dirname(fileURLToPath(import.meta.url));
const out = resolve(here, '../docs/layout-scan.md');
mkdirSync(dirname(out), { recursive: true });
const lines: string[] = [];
lines.push('# 三档视口布局扫描');
lines.push('');
lines.push(`生成时间：${new Date().toISOString()}`);
lines.push(`扫描：${sections.length} 节 × ${VIEWPORTS.length} 档视口（${VIEWPORTS.map((v) => v.name).join(' / ')}）`);
lines.push('');
lines.push('检查项：整页横向溢出、h1 缺失、`.feedback.bad`（未实现/报错互动）、`.xref.missing`（坏引用）、KaTeX 渲染错误、长文本被挤进窄列的表格单元格（宽 < 60px、高 > 60px 且文本 ≥ 6 字）。');
lines.push('');
lines.push('## 问题清单');
lines.push('');
if (findings.length) {
  for (const f of findings) lines.push(`- **${f.section}** @ ${f.viewport}：${f.problems.join('；')}`);
} else {
  lines.push('- 无');
}
writeFileSync(out, lines.join('\n') + '\n', 'utf8');

console.log(`扫描 ${sections.length} 节 × ${VIEWPORTS.length} 档视口，问题 ${findings.length} 条`);
for (const f of findings) console.log(`  ✗ ${f.section} @ ${f.viewport}：${f.problems.join('；')}`);
console.log(`报告已写入 ${out}`);

if (findings.length) process.exitCode = 1;
