import { test, expect } from '@playwright/test';

test('无图数值题可以提交，重做后进度采用新答案', async ({page}) => {
  await page.goto('/#/exam-2024-1#ex-2024-1-a');
  const ex = page.locator('#ex-2024-1-a');
  await ex.getByLabel('答案输入').fill('80');
  await ex.getByRole('button', {name:'提交'}).click();
  await expect(ex.getByRole('status')).toContainText('81');
  await ex.getByRole('button', {name:'重做'}).click();
  await ex.getByLabel('答案输入').fill('81');
  await ex.getByRole('button', {name:'提交'}).click();
  await expect(ex.getByRole('status')).toHaveText('正确。');
  await page.reload();
  await expect(ex).toContainText('上次答对');
});

test('保存自评、收藏并操作实验，清空后立即刷新不会恢复', async ({page}) => {
  await page.goto('/#/sec-2-1');
  await page.getByRole('button',{name:'收藏本节'}).click();
  const proof = page.locator('#ex-2-1-c');
  await proof.getByRole('button',{name:'参考解答'}).click();
  await proof.getByRole('button',{name:'自评通过'}).click();
  await page.reload();
  await expect(proof).toContainText('上次自评通过');
  const player = page.locator('.player').first();
  await player.getByRole('button',{name:'下一步'}).click();
  await page.goto('/#/progress');
  await expect(page.locator('.favorites a')).toHaveCount(1);
  await expect(page.locator('.stat').filter({hasText:'已操作实验'}).locator('.stat-num')).toHaveText(/^1\//);
  await page.goto('/#/backup');
  await page.getByRole('button',{name:'清空全部数据…'}).click();
  await page.locator('#backup-reset-word').fill('清空');
  await page.getByRole('button',{name:'确认清空全部数据'}).click();
  const cleared = await page.evaluate(() => JSON.parse(localStorage.getItem('graph-lab-progress')!));
  expect(cleared.updatedAt).toBeGreaterThan(0);
  expect(cleared.answers).toEqual([]);
  expect(cleared.bookmarks).toEqual([]);
  await page.reload();
  await page.goto('/#/sec-2-1');
  await expect(page.getByRole('button',{name:'收藏本节'})).toBeVisible();
});

test('方向键仅控制焦点所在播放器，带修饰键时不被拦截', async ({page}) => {
  await page.goto('/#/sec-2-2');
  const sliders = page.locator('.player input[type="range"]');
  await expect(sliders.first()).toBeVisible();
  const values = () => sliders.evaluateAll(items => items.map(el => (el as HTMLInputElement).value));
  const before = await values();
  await page.keyboard.press('ArrowRight');
  expect(await values()).toEqual(before);
  const button = page.locator('.player').first().getByRole('button',{name:'下一步'});
  await button.focus();
  expect(await button.evaluate(el => el.dispatchEvent(new KeyboardEvent('keydown', { key:'ArrowLeft', altKey:true, bubbles:true, cancelable:true })))).toBe(true);
  await button.press('ArrowRight');
  expect(await values()).toEqual(['1', ...before.slice(1)]);
});
