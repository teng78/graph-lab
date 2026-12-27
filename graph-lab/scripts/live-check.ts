// 线上站点冒烟检查：打开若干路由，确认标题渲染、无控制台报错、无 KaTeX 错误、无坏引用，并存两张截图。
// 运行：cd graph-lab && npx vite-node scripts/live-check.ts [base]
import { mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const BASE = process.argv[2] ?? 'https://teng78.github.io/graph-lab';
const ROUTES = ['sec-2-2', 'sec-9-1', 'sec-9-2', 'sec-4-2', 'exam-2024-0', 'errata', 'progress'];
const here = dirname(fileURLToPath(import.meta.url));
const shots = process.env.SCAN_SHOTS ? resolve(process.env.SCAN_SHOTS) : resolve(here, '../docs/shots');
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
      toc: Array.from(document.querySelectorAll('.toc .chapter-no')).map((b) => b.textContent?.trim() ?? ''),
    }));
    console.log(`${r} → h1「${info.h1}」katexErr=${info.katexErr} bad=${info.bad} missing=${info.missing} overflow=${info.overflow}`);
    if (!info.h1) problems.push(`${r}：没有 h1`);
    if (info.katexErr) problems.push(`${r}：KaTeX 错误 ${info.katexErr} 处`);
    if (info.bad) problems.push(`${r}：未实现互动 ${info.bad} 处`);
    if (info.missing) problems.push(`${r}：坏引用 ${info.missing} 处`);
    if (info.overflow > 0) problems.push(`${r}：横向溢出 ${info.overflow}px`);
    if (r === 'sec-2-2' && !info.toc.includes('09')) problems.push('目录里没有第 9 章');
    if (r === 'sec-2-2') await page.screenshot({ path: resolve(shots, 'live-1440.png'), fullPage: false });
  }

  const mobile = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const mp = await mobile.newPage();
  mp.on('pageerror',e=>problems.push('手机页面异常 '+e.message));
  mp.on('console',m=>{ if(m.type()==='error')problems.push('手机控制台报错 '+m.text().slice(0,160)); });
  await mp.goto(`${BASE}/#/sec-3-4`, { waitUntil: 'load' });
  await mp.waitForSelector('h1', { timeout: 20_000 });
  const mo = await mp.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  console.log(`sec-3-4 @390 → overflow=${mo}`);
  if (mo > 0) problems.push(`sec-3-4 @390：横向溢出 ${mo}px`);
  await mp.screenshot({ path: resolve(shots, 'live-390.png'), fullPage: false });
  for (const tab of [page,mp]) {
    const width=tab.viewportSize()!.width;
    const check=async (link:string,target:string)=>{
      await tab.goto(BASE+'/#/'+link,{waitUntil:'load'});
      await tab.locator(target).first().waitFor({timeout:20_000});
      const bad=await tab.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1 ||
        !!document.querySelector('.xref.missing,.katex-error,.main a a,.answer-dialog a a'));
      if(bad)problems.push(width+'px '+link+' 发现溢出、坏引用或公式错误');
    };
    await check('sec-1-1#overview','#overview .pet-intro');
    await check('sec-1-1#memory','#memory[open] tbody tr');
    await check('thinking','.question-rows .read-answer');
    const n=await tab.locator('.question-rows .read-answer').count();
    if(n!==373)problems.push(width+'px 题数 '+n);
    await check('map#petersen-6','.petersen-study .mini-figure');
    await tab.locator('.petersen-study .mini-slider input').press('End');
    await tab.locator('.petersen-study .mini-watch').filter({hasText:'重复 5 段'}).waitFor();
    await check('sec-7-5#q-7.29','dialog[open] .answer-steps');
    await tab.locator('dialog[open] a[href$="#python-7-4-ff"]').click();
    const code=tab.locator('#python-7-4-ff .py-player');
    await code.waitFor({timeout:20_000});
    for(const value of ['1','0','1']){
      await code.getByRole('button',{name:'下次变化'}).click();
      const actual=await code.locator('.py-value span code').first().textContent();
      if(actual!==value)problems.push(width+'px 应得 r2='+value+'，实为 '+actual);
    }
    await code.getByRole('button',{name:'看结果'}).click();
    await code.locator('.py-answer').filter({hasText:"('A', '1'): 0"}).waitFor();
    console.log(width+'px 章前导读、概念速记、'+n+' 道题、跨章投递和算法 7.4 跟读已核对');
  }
  await mobile.close();
} finally {
  await browser.close();
}

console.log(problems.length ? `问题 ${problems.length} 条：` : '线上冒烟检查通过，无问题');
for (const p of problems) console.log('  ✗ ' + p);
process.exit(problems.length ? 1 : 0);
