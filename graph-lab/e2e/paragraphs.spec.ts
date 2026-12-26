import { expect, test } from '@playwright/test';

test('图 9.8 的六轮推导独立成段，公式不超出例题宽度', async ({ page }) => {
  await page.goto('/#/sec-9-1');
  const example = page.locator('#ex-9-1-mg');
  await expect(example.locator('p').filter({ hasText: /第 [1-6] 轮/ }).filter({ has: page.locator('strong', { hasText: /^第 [1-6] 轮$/ }) })).toHaveCount(6);
  const overflow = await example.locator('p').evaluateAll(async ps => {
    await document.fonts.ready;
    return ps.some(p => p.scrollWidth > p.clientWidth + 1);
  });
  expect(overflow).toBe(false);
});

test('割点一节的定义、反例、定理和解答首行空两字，数学公式保持对齐', async ({ page }) => {
  await page.goto('/#/sec-2-2');
  await expect(page.locator('#def-cut-vertex')).toBeVisible();
  const exercise = page.locator('.exercise').first();
  await exercise.getByRole('button', { name: '参考解答', exact: true }).click();
  for (const selector of [
    '#def-cut-vertex > p', '#def-cut-vertex .warning > p',
    '#thm-2-3 > p', '#algo-2-2 > p', '.box.example > p',
    '.exercise .prompt', '.exercise .intuition > p',
  ]) {
    const values = await page.locator(selector).evaluateAll(nodes => nodes.map(el => {
      const css = getComputedStyle(el);
      return parseFloat(css.textIndent) / parseFloat(css.fontSize);
    }));
    expect(values.length, selector).toBeGreaterThan(0);
    for (const value of values) expect(value, selector).toBeCloseTo(2);
  }
  for (const selector of ['.label', '.sub', '.src-tag', '.math-scroll', 'pre.code', 'li', 'h1']) {
    await expect(page.locator('.prose').locator(selector).first()).toHaveCSS('text-indent', '0px');
  }
});
