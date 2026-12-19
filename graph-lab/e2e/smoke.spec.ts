// 浏览器巡检：每一节都要能打开、无控制台错误、没有「尚未实现」的互动、没有坏引用、没有整页横向溢出。
import { expect, test } from '@playwright/test';
import { chapters } from '../src/content';

const sections = chapters.flatMap((c) => c.sections.map((s) => ({ id: s.id, title: s.title, number: s.number })));

test.describe('图论实验室巡检', () => {
  test('默认入口与进度表', async ({ page }) => {
    const errors: string[] = [];
    page.on('console', (m) => {
      if (m.type() === 'error') errors.push(m.text());
    });
    page.on('pageerror', (e) => errors.push(String(e)));

    await page.goto('/');
    await expect(page.locator('h1').first()).toBeVisible();

    await page.goto('/#/progress');
    await expect(page.locator('h1').first()).toHaveText('进度表');
    await expect(page.locator('.stat')).toHaveCount(8);
    expect(errors).toEqual([]);
  });

  test('工具页', async ({ page }) => {
    const errors: string[] = [];
    page.on('console', (m) => {
      if (m.type() === 'error') errors.push(m.text());
    });
    page.on('pageerror', (e) => errors.push(String(e)));

    for (const [path, title] of [
      ['#/cards', '复习卡'],
      ['#/wrong', '错题本'],
      ['#/exam', '模拟卷'],
    ] as const) {
      await page.goto(`/${path}`);
      await expect(page.locator('h1').first()).toHaveText(title);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - window.innerWidth,
      );
      expect(overflow).toBeLessThanOrEqual(1);
    }

    expect(errors).toEqual([]);
  });

  for (const sec of sections) {
    test(`小节 ${sec.number} ${sec.title}`, async ({ page }) => {
      const errors: string[] = [];
      page.on('console', (m) => {
        if (m.type() === 'error') errors.push(m.text());
      });
      page.on('pageerror', (e) => errors.push(String(e)));

      await page.goto(`/#/${sec.id}`);
      await expect(page.locator('h1').first()).toHaveText(sec.title);

      // 没有未实现的互动
      await expect(page.locator('.feedback.bad')).toHaveCount(0);
      // 没有解析不到的交叉引用
      await expect(page.locator('.xref.missing')).toHaveCount(0);
      await expect(page.locator('.katex-error')).toHaveCount(0);
      // 没有整页横向溢出
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - window.innerWidth,
      );
      expect(overflow).toBeLessThanOrEqual(1);

      expect(errors).toEqual([]);
    });
  }
});
