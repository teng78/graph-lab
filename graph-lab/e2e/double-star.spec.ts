import { expect, test } from '@playwright/test';

test('第 8 章可切换双星树并单步验证贪心解和最优解的差别', async ({ page }) => {
  await page.goto('/#/sec-8-2#lab-8-2-greedy-dom');
  const lab = page.locator('#lab-8-2-greedy-dom');
  await lab.getByRole('button', {name:'双星树反例'}).click();
  const slider = lab.getByRole('slider', {name:'定位到任意一步'});
  await slider.press('End');
  await expect(lab.locator('.step-why')).toContainText('|D| = 4');
  await expect(lab.locator('.step-why')).toContainText('γ(G) = 2');
  await expect(lab.locator('.step-why')).toContainText('这次贪心多选了 2 个');
  await lab.getByRole('button',{name:'图 8.1(b)'}).click();
  await expect(slider).toHaveValue('0');
  await slider.press('End');
  await expect(lab.locator('.step-why')).toContainText('γ(G) = 3');
});
