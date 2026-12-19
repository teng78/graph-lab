import { expect, test } from '@playwright/test';

test('在本节跳转、搜索和返回时保留作答', async ({ page }) => {
  await page.goto('/#/sec-2-2');
  await page.getByRole('link', { name: '3 道练习' }).click();
  const exercise = page.locator('.exercise').first();
  await expect(exercise).toBeInViewport();
  await exercise.locator('button.opt').first().click();
  await page.keyboard.press('/');
  const search = page.getByRole('searchbox', { name: '搜索讲义' });
  await expect(search).toBeFocused();
  await search.fill('DFSCV');
  await expect(page.locator('.search-hit').first()).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.locator('.search-hit')).toHaveCount(0);
  await expect(exercise.locator('button.opt.sel')).toHaveCount(1);
  await search.fill('DFSCV');
  await page.keyboard.press('Enter');
  await expect(page.locator('#algo-2-2')).toBeInViewport();
  await expect(exercise.locator('button.opt.sel')).toHaveCount(1);
});

test('切换章节后可通过侧栏保存笔记、刷新并继续阅读', async ({ page, isMobile }) => {
  await page.goto('/#/sec-2-2');
  await expect(page.locator('h1')).toBeVisible();
  const narrow = isMobile || page.viewportSize()!.width < 900;
  if (narrow) await page.getByRole('button', { name: '打开目录' }).click();
  const toc = page.getByRole('navigation', { name: '目录', exact: true });
  await toc.getByRole('link', { name: /2.3 距离和 BFS/ }).click();
  await expect(page.locator('h1')).toHaveText('距离和 BFS');
  if (narrow) await page.getByRole('button', { name: '打开本节侧栏' }).click();
  await page.getByLabel('我的笔记').fill('队列里保存哪些顶点？');
  await page.goto('/');
  await expect(page.locator('h1')).toHaveText('距离和 BFS');
  if (narrow) await page.getByRole('button', { name: '打开本节侧栏' }).click();
  await expect(page.getByLabel('我的笔记')).toHaveValue('队列里保存哪些顶点？');
  const outline = page.getByRole('navigation', { name: '本节目录' });
  await outline.getByRole('link').nth(1).click();
  await expect(page).toHaveURL(/#\/sec-2-3#.+/);
  if (narrow) await expect(outline).not.toBeVisible();
});

test('从讲义跳到实验，使用键盘选择割边并验证', async ({ page }) => {
  await page.goto('/#/sec-2-2');
  await page.getByRole('link', { name: '5 个实验' }).click();
  const lab = page.locator('#lab-2-2-guess');
  await expect(lab).toBeInViewport();
  await lab.getByRole('button', { name: '删边实验' }).click();
  const edge = lab.getByRole('button', { name: /边 (5 到 6|6 到 5)/ });
  await expect(edge).toHaveCount(1, { timeout: 2500 });
  await edge.press('Enter');
  await lab.getByRole('button', { name: '提交猜测' }).click();
  await expect(lab.locator('.feedback.ok')).toBeVisible();
});
