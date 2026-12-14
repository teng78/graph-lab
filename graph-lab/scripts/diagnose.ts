// 诊断：找出某节在某视口下撑破页面的元素与 KaTeX 渲染错误的原文。
// 运行：cd graph-lab && npx vite-node scripts/diagnose.ts sec-3-1 390
import { chromium } from 'playwright';

const [secId = 'sec-3-1', widthArg = '390'] = process.argv.slice(2);
const width = Number(widthArg);
const BASE = process.env.SCAN_BASE ?? 'http://localhost:5173';

const browser = await chromium.launch({ channel: 'chrome' });
try {
  const ctx = await browser.newContext({ viewport: { width, height: 844 } });
  const page = await ctx.newPage();
  await page.goto(`${BASE}/#/${secId}`, { waitUntil: 'load' });
  await page.waitForSelector('h1', { timeout: 15_000 });
  await page.evaluate(() => {
    for (const d of Array.from(document.querySelectorAll('details.fold'))) d.open = true;
  });
  await page.waitForTimeout(300);

  const out = await page.evaluate(() => {
    const vw = document.documentElement.clientWidth;
    const clipped = (el: Element) => {
      let p: Element | null = el.parentElement;
      while (p && p !== document.body && p !== document.documentElement) {
        const ox = getComputedStyle(p).overflowX;
        if (ox === 'auto' || ox === 'scroll' || ox === 'hidden') return true;
        p = p.parentElement;
      }
      return false;
    };
    const wide: string[] = [];
    for (const el of Array.from(document.querySelectorAll('body *'))) {
      const r = el.getBoundingClientRect();
      if (r.width === 0 || r.height === 0) continue;
      if (r.right <= vw + 1) continue;
      if (clipped(el)) continue;
      const cls = typeof el.className === 'string' ? el.className : '';
      wide.push(
        `${el.tagName.toLowerCase()}${cls ? `.${cls.split(' ').join('.')}` : ''} right=${Math.round(r.right)} w=${Math.round(r.width)} 「${(el.textContent ?? '').trim().slice(0, 40)}」`,
      );
    }
    const katex: string[] = [];
    for (const el of Array.from(document.querySelectorAll('.katex-error'))) {
      katex.push(`${el.getAttribute('title') ?? ''} :: ${(el.textContent ?? '').slice(0, 80)}`);
    }
    return {
      vw,
      scrollWidth: document.documentElement.scrollWidth,
      wide: wide.slice(0, 25),
      katex,
    };
  });

  console.log(`${secId} @${width}：clientWidth=${out.vw} scrollWidth=${out.scrollWidth}`);
  console.log('— 超出视口的元素 —');
  for (const w of out.wide) console.log('  ' + w);
  console.log('— KaTeX 错误 —');
  for (const k of out.katex) console.log('  ' + k);
} finally {
  await browser.close();
}
