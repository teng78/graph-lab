import { expect, test } from '@playwright/test';
import { lessons, labId, weeks } from '../src/algebra/catalog';

// 每一节实际改变输入，并从写入的状态回退，避免只测首屏。
const actions: Record<string, string> = {
  '3.1': '放入余数栏',
  '3.2': '模 4 乘法',
  '3.3': '置换群 S₃',
  '4.1': '到末步',
  '4.2': '到末步',
  '4.3': '到末步',
  '5.1': '交换顺序',
  '5.2': '旋转 r',
  '6.1': '不相等',
  '6.2': '划出一个左陪集',
  '6.3': '试试非互素',
  '8.1': '接收字 第 2 位',
  '8.2': '✓ 000',
  '8.3': 'H 第 1 行第 1 列',
  '8.4': '双错 · 111 → 100',
  '9.1': 'ℤ₂ × ℤ₂',
  '9.2': 'ℤ₂ × ℤ₂',
  '10.1': '逐个验证正规性',
  '10.2': 'A₄',
  '12.1': '反射',
  '12.2': '先移后转',
  '16.1': '2 × 3 = 0',
  '16.2': '3',
};
for (const w of weeks)
  test('抽象代数 · ' + w.id + ' · 逐节操作与版式', async ({ page }) => {
    test.setTimeout(110000);
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => {
      if (m.type() === 'error') errors.push(m.text());
    });
    const lab = page.locator('.tj-lab');
    for (const l of lessons.filter((l) => w.chapters.includes(Number(l.id.split('.')[0])))) {
      await test.step(l.id, async () => {
        await page.goto('/#/algebra/' + l.id + '#' + labId(l.id));
        await expect(page.locator('h1')).toHaveText(l.title);
        await expect(lab).toHaveAttribute('id', labId(l.id));
        await expect(page.locator('.exercise')).toHaveCount(3);
        await expect(page.locator('.tj-card')).toHaveCount(3);
        const click = async (name: string) =>
          lab.getByRole('button', { name, exact: true }).click({ timeout: 4000 });
        const state = () =>
          page.evaluate(
            (key) => JSON.parse(localStorage.getItem('tj-algebra:progress:v1')!).labs[key]?.now,
            labId(l.id),
          );
        await click(actions[l.id]);
        const after = await state();
        expect(Object.keys(after).length).toBeGreaterThan(0);
        await click('↶ 回退');
        expect(await state()).toEqual({});
        await click('↷ 重做');
        expect(await state()).toEqual(after);
        if (l.id === '4.3') await expect(lab).toContainText('1594323');
        if (l.id === '8.4') {
          await click('查错误模式');
          await click('尝试纠正');
          await expect(lab).toContainText('100 ⊕ 100 = 000');
        }
        if (l.id === '10.1') {
          await click('代入反例');
          await expect(lab).toContainText('乘法不良定义');
        }
        if (l.id === '9.1') {
          const a = lab.getByRole('button', { name: '交换第 1 个像' });
          const b = lab.getByRole('button', { name: '交换第 2 个像' });
          await a.dragTo(b);
          await expect(lab.getByLabel('f(0)', { exact: true })).toHaveValue('1');
        }
        await page.locator('#proof').getByText('逐步展开', { exact: true }).click();
        await page.locator('#proof').getByText('下一步', { exact: true }).click();
        await expect(page.locator('#proof .tj-basis')).toHaveCount(2);
        await page.locator('#proof').getByText('完整书写', { exact: true }).click();
        await page.evaluate(() => document.querySelectorAll('details').forEach((d) => (d.open = true)));
        await expect(page.locator('.katex-error,.xref.missing')).toHaveCount(0);
        await expect(page.locator('main')).not.toContainText(/尚未实现|undefined|NaN/);
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
        expect(overflow, l.id).toBeLessThanOrEqual(1);
        expect(errors).toEqual([]);
      });
    }
    await page.goto('/#/algebra/review/' + w.id);
    await expect(page.locator('h1')).toHaveText(w.title);
    await page.emulateMedia({ media: 'print' });
    await expect(page.locator('.topbar')).not.toBeVisible();
    await expect(page.locator('.tj-fast')).toHaveCount(
      lessons.filter((l) => w.chapters.includes(Number(l.id.split('.')[0]))).length,
    );
    expect(errors).toEqual([]);
  });

test('代数首页与工具页、题号检索、证明自评、暗色与减少动效', async ({ page }) => {
  await page.goto('/#/algebra');
  await expect(page.locator('main h1')).toHaveText('抽象代数');
  await expect(page.locator('main .tj-grid section')).toHaveCount(4);
  await page.keyboard.press('/');
  await expect(page.getByLabel('搜索抽象代数')).toBeFocused();
  await page.keyboard.insertText('6.4.13');
  await page.keyboard.press('Enter');
  await expect(page.locator('[id="6.4.13"]')).toContainText('定理 6.8');
  for (const [k, title] of [
    ['wrong', '错题本'],
    ['backup', '备份'],
    ['progress', '进度表'],
    ['cards', '复习卡'],
    ['sources', '教材与许可'],
    ['map', '知识关系'],
    ['exercises', '习题索引'],
  ]) {
    await page.goto('/#/algebra/' + k);
    await expect(page.locator('h1')).toHaveText(title);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1);
  }
  await page.goto('/#/algebra/10.2');
  await page.getByLabel('切换为浅色主题').click();
  await page.getByLabel('切换为深色主题').click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  if (page.viewportSize()!.width < 900) await page.getByLabel('打开目录').click();
  await page.getByRole('button', { name: '减少动效' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-reduce-motion', '1');
  await page.keyboard.press('Escape');
  const proof = page.locator('.exercise').filter({ hasText: '证明与自评' });
  await proof.locator('textarea').fill('先取一个三循环');
  await proof.getByText('参考证明', { exact: true }).click();
  await proof.getByText('仍有疑问').click();
  await expect(proof).toContainText('已记入错题本');
  await page.goto('/#/algebra/review/3-17');
  await expect(page.locator('main')).toContainText('本周错题（1）');
  await page.goto('/#/algebra/review/3-14');
  await expect(page.locator('main')).toContainText('本周错题（0）');
  expect(await page.evaluate(() => localStorage.getItem('graph-lab-progress'))).toBeNull();
});
