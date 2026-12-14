// 线上站点冒烟检查：打开若干路由，确认标题渲染、无控制台报错、无 KaTeX 错误、无坏引用，并存两张截图。
// 运行：cd graph-lab && npx vite-node scripts/live-check.ts [base]
import { mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const BASE = process.argv[2] ?? 'https://teng78.github.io/graph-lab';
const ROUTES = ['sec-2-2', 'sec-9-1', 'sec-9-2', 'sec-4-2', 'exam-2024-0', 'errata', 'progress'];
const here = dirname(fileURLToPath(import.meta.url));
const shots = resolve(here, '../docs/shots');
mkdirSync(shots, { recursive: true });

const browser = await chromium.launch({ channel: 'chrome' });
const problems: string[] = [];
try {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  page.on('console', (m) => {
    if (m.type() === 'error') problems.push(`控制台报错：${m.text().slice(0, 160)}`);
  });
  page.on('pageerror', (e) => problems.push(`页面异常：${e.message.slice(0, 160)}`));

  for (const r of ROUTES) {
    await page.goto(`${BASE}/#/${r}`, { waitUntil: 'load' });
    await page.waitForSelector('h1', { timeout: 20_000 });
    const info = await page.evaluate(() => ({
      h1: document.querySelector('h1')?.textContent?.trim() ?? '',
      katexErr: document.querySelectorAll('.katex-error').length,
      bad: document.querySelectorAll('.feedback.bad').length,
      missing: document.querySelectorAll('.xref.missing').length,
      overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      toc: Array.from(document.querySelectorAll('.toc button')).map((b) => b.textContent?.trim() ?? ''),
    }));
    console.log(`${r} → h1「${info.h1}」katexErr=${info.katexErr} bad=${info.bad} missing=${info.missing} overflow=${info.overflow}`);
    if (!info.h1) problems.push(`${r}：没有 h1`);
    if (info.katexErr) problems.push(`${r}：KaTeX 错误 ${info.katexErr} 处`);
    if (info.bad) problems.push(`${r}：未实现互动 ${info.bad} 处`);
    if (info.missing) problems.push(`${r}：坏引用 ${info.missing} 处`);
    if (info.overflow > 0) problems.push(`${r}：横向溢出 ${info.overflow}px`);
    if (r === 'sec-2-2' && !info.toc.some((t) => t.includes('第 9 章'))) problems.push('目录里没有第 9 章');
    if (r === 'sec-2-2') await page.screenshot({ path: resolve(shots, 'live-1440.png'), fullPage: false });
  }

  const mobile = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const mp = await mobile.newPage();
  await mp.goto(`${BASE}/#/sec-3-4`, { waitUntil: 'load' });
  await mp.waitForSelector('h1', { timeout: 20_000 });
  const mo = await mp.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  console.log(`sec-3-4 @390 → overflow=${mo}`);
  if (mo > 0) problems.push(`sec-3-4 @390：横向溢出 ${mo}px`);
  await mp.screenshot({ path: resolve(shots, 'live-390.png'), fullPage: false });
  await mobile.close();
} finally {
  await browser.close();
}

console.log(problems.length ? `问题 ${problems.length} 条：` : '线上冒烟检查通过，无问题');
for (const p of problems) console.log('  ✗ ' + p);
process.exit(problems.length ? 1 : 0);
