import { test, expect, type Page } from '@playwright/test';
import { readFile } from 'node:fs/promises';

const graphKey = 'graph-lab-progress',
  tjKey = 'tj-algebra:progress:v1';
const read = (page: Page, key = tjKey) => page.evaluate((k) => JSON.parse(localStorage.getItem(k) ?? 'null'), key);
const idb = (page: Page) =>
  page.evaluate(
    () =>
      new Promise((resolve, reject) => {
        const req = indexedDB.open('graph-lab');
        req.onerror = () => reject(req.error);
        req.onsuccess = () => {
          const db = req.result;
          const get = db.transaction('kv').objectStore('kv').get('progress');
          get.onsuccess = () => {
            resolve(get.result);
            db.close();
          };
          get.onerror = () => reject(get.error);
        };
      }),
  );
const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true });
const go = async (page: Page, route: string) => {
  await page.goto('/#/' + route);
  await expect(page.locator('h1')).toBeVisible();
};
const change = async (page: Page, course: 'graph' | 'algebra') => {
  await page.getByLabel('切换课程').selectOption(course);
  await expect(page.getByLabel(course === 'graph' ? '搜索讲义' : '搜索抽象代数')).toBeVisible();
};
async function note(page: Page, text?: string) {
  const mobile = page.viewportSize()!.width < 1160;
  if (mobile) await button(page, '打开本节侧栏').click();
  const field = page.getByLabel('我的笔记', { exact: true });
  if (text !== undefined) await field.fill(text);
  const value = await field.inputValue();
  if (mobile) await button(page, '关闭本节侧栏').click();
  return value;
}
async function download(page: Page, name: RegExp) {
  const ready = page.waitForEvent('download');
  await page.getByRole('button', { name }).first().click();
  const file = await ready;
  return readFile(await file.path(), 'utf8');
}

test('同号 3.1 的真实记录、检索、备份与导出隔离', async ({ page }) => {
  await go(page, 'sec-3-1#lab-3-1-tree');
  await note(page, 'G-only 圈和树');
  await button(page, '收藏本节').click();
  const graphExercise = page.locator('#ex-3-1-b');
  await graphExercise.getByLabel('答案输入').fill('99');
  await graphExercise.getByText('提交', { exact: true }).click();
  await page.locator('#lab-3-1-tree').getByRole('button', { name: '下一步' }).click();
  await expect.poll(async () => (await read(page, graphKey))?.labGraphs['lab-3-1-tree']).toBeTruthy();
  const g = await read(page, graphKey);
  expect(g.wrong).toHaveLength(1);
  expect(g.notes['sec-3-1']).toContain('G-only');
  const gdb = await idb(page);
  await change(page, 'algebra');
  await expect(page).toHaveURL(/#\/algebra$/);
  await page.getByText(/开始学习 3.1/).click();
  expect(await note(page)).toBe('');
  expect(await read(page)).toMatchObject({
    last: '3.1',
    wrong: [],
    completed: [],
    bookmarks: [],
    labs: {},
    answers: {},
  });
  const search = page.getByLabel('搜索抽象代数');
  await search.fill('割点和割边');
  await expect(page.locator('.search-panel')).toContainText('没有匹配');
  await search.fill('陪集');
  await expect(page.locator('.search-panel')).toContainText('6.1 陪集');
  await search.press('Escape');
  await note(page, 'TJ-only 同余类');
  await button(page, '收藏本节').click();
  await button(page, '标记完成').click();
  await button(page, '顺时针转 120°').click();
  const q = page.locator('[id="question-3.1-1"]');
  await q.getByLabel('答案输入').fill('8');
  await q.getByText('提交', { exact: true }).click();
  const card = page.locator('[id="card-3.1-1"]');
  await card.getByText('翻面', { exact: true }).click();
  await card.getByText('掌握', { exact: true }).click();
  await page.reload();
  await expect(q).toContainText('已记入错题本');
  expect(await note(page)).toBe('TJ-only 同余类');
  await expect(button(page, '取消收藏')).toBeVisible();
  await expect(page.locator('.tj-lab')).toContainText('旋转一格');
  const t = await read(page);
  expect(t).toMatchObject({
    last: '3.1',
    completed: ['3.1'],
    bookmarks: ['3.1'],
    labs: { 'lab-3.1': { now: { triangle: '231' } } },
  });
  expect(t.wrong[0].question).toBe('question-3.1-1');
  expect(t.cards['card-3.1-1'].grade).toBe('掌握');
  expect(JSON.stringify(t)).not.toContain('G-only');
  await go(page, 'algebra/progress');
  await expect(page.locator('main')).toContainText('已完成 1 / 23');
  await go(page, 'algebra/cards');
  const tsv = await download(page, /导出 Anki/);
  expect(tsv.trim().split(/\r?\n/)).toHaveLength(72);
  expect(tsv).toContain('tj-algebra');
  expect(tsv).not.toContain('割点和割边');
  await go(page, 'algebra/backup');
  const backup = await download(page, /导出抽象代数备份/);
  expect(JSON.parse(backup)).toEqual(t);
  const input = page.getByLabel('粘贴备份 JSON');
  await input.fill(JSON.stringify(g));
  await button(page, '校验并预览').click();
  await expect(page.getByRole('alert')).toContainText('只接受抽象代数');
  await go(page, 'algebra/3.1');
  await note(page, '临时改动');
  await go(page, 'algebra/backup');
  await input.fill(backup);
  await button(page, '校验并预览').click();
  await button(page, '确认恢复本课').click();
  expect((await read(page)).notes).toEqual(t.notes);
  expect(await read(page, graphKey)).toEqual(g);
  expect(await idb(page)).toEqual(gdb);
  await change(page, 'graph');
  await expect(page).toHaveURL(/#\/sec-3-1#lab-3-1-tree$/);
  expect(await note(page)).toBe('G-only 圈和树');
  await page.getByLabel('搜索讲义').fill('陪集');
  await expect(page.locator('.search-panel')).toContainText('找到 0 条');
  await page.getByLabel('搜索讲义').press('Escape');
  await go(page, 'backup');
  await page.locator('#backup-paste').fill(backup);
  await button(page, '校验并预览差异').click();
  await expect(page.getByRole('alert')).toContainText('不属于图论');
  const graphBackup = JSON.parse(await download(page, /导出备份/));
  for (const k of ['notes', 'answers', 'wrong', 'bookmarks', 'labGraphs', 'cards'])
    expect(graphBackup[k]).toEqual(g[k]);
  await change(page, 'algebra');
  await expect(page).toHaveURL(/#\/algebra\/3\.1$/);
  expect(await note(page)).toBe('TJ-only 同余类');
  await change(page, 'graph');
  await expect(page).toHaveURL(/#\/sec-3-1#lab-3-1-tree$/);
});

test('样板课预测、单步、错题回放、编辑矩阵与返回图论', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await go(page, 'sec-3-1#lab-3-1-tree');
  await change(page, 'algebra');
  await page.locator('main').getByRole('link', { name: '6.1 陪集', exact: true }).click();
  const lab = page.locator('.tj-lab');
  const click = async (name: string) => lab.getByRole('button', { name, exact: true }).click();
  await click('不相等');
  await click('h = e');
  await click('h = (12)');
  await click('下一步');
  await click('下一步');
  await expect(lab).toContainText('(123)(12) = (13)');
  await click('Hg · 右陪集');
  await click('下一步');
  await click('下一步');
  await expect(lab).toContainText('(12)(123) = (23)');
  await click('A₃ = {e, (123), (132)}');
  await click('相等');
  await click('g = (13)');
  await click('h = (132)');
  await click('下一步');
  const snapshot = (await read(page)).labs['lab-6.1'];
  const q = page.locator('[id="question-6.1-1"]');
  await q.getByLabel('答案输入').fill('(12)');
  await q.getByText('提交', { exact: true }).click();
  await click('复位');
  await page.reload();
  await go(page, 'algebra/wrong');
  await button(page, '回到出错那一步').click();
  await expect(lab).toContainText('第 1 / 2 步');
  await expect(lab).toContainText('右陪集划分 · 2 组');
  expect((await read(page)).labs['lab-6.1']).toEqual(snapshot);
  await expect(q.getByLabel('答案输入')).toHaveValue('(12)');
  await q.getByText('重做', { exact: true }).click();
  await q.getByLabel('答案输入').fill('{(31), (231)}');
  await q.getByText('提交', { exact: true }).click();
  await expect(q.getByRole('status')).toContainText('已通过');
  await go(page, 'algebra/wrong');
  await button(page, '回到出错那一步').click();
  await expect(q.getByLabel('答案输入')).toHaveValue('(12)');
  expect((await read(page)).answers['question-6.1-1'].correct).toBe(true);
  await go(page, 'algebra/8.3#lab-8.3');
  await click('G 第 1 行第 1 列');
  await expect(lab).toContainText('HG ≠ 0');
  await click('↶ 回退');
  await expect(lab).toContainText('HG = 0');
  await click('↷ 重做');
  await expect(lab).toContainText('HG ≠ 0');
  await page.reload();
  await expect(lab).toContainText('HG ≠ 0');
  await change(page, 'graph');
  await expect(page).toHaveURL(/#\/sec-3-1#lab-3-1-tree$/);
  await page.goBack();
  await expect(page).toHaveURL(/#\/algebra\/8\.3#lab-8\.3$/);
  await expect(lab).toContainText('HG ≠ 0');
  const direct = await page.context().newPage();
  await go(direct, 'algebra/6.1#lab-6.1');
  await expect(direct.locator('.tj-lab')).toContainText('第 1 / 2 步');
  await direct.close();
  expect(errors).toEqual([]);
});
