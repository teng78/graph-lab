/// <reference types="vite/client" />
// 在 graph-lab/ 用 npx vite-node scripts/algebra-report.ts 运行。
// 范围、分界及附录题号来自教材定位表与逐页核对记录，独立于实际课程清单。
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import katex from 'katex';
import { inlineTokens, mathToken } from '../src/content/inline';
import {
  book,
  cards,
  chapterNames,
  chapterOf,
  cid,
  courseId,
  labId,
  lessons,
  lookup,
  qid,
  questions,
  readings,
  url,
  weekOf,
  weeks,
} from '../src/algebra/catalog';
import { registry } from '../src/algebra/Lab';
import { checkAnswer, LessonView } from '../src/algebra/LessonView';
import { Library, Review } from '../src/algebra/Library';
import type { BookItem, Lesson, Reading } from '../src/algebra/types';

const plan: [string, number[]][] = [
  ['3-14', [3, 4]],
  ['3-15', [5, 6]],
  ['3-16', [8]],
  ['3-17', [9, 10, 12, 16]],
];
// 合订本起止页、英文版起止页，均为从 1 开始的 PDF 页序。
const ranges: Record<string, [number, number, number, number]> = {
  '3.1': [5, 9, 40, 44],
  '3.2': [9, 13, 44, 48],
  '3.3': [13, 16, 49, 51],
  '4.1': [23, 26, 57, 60],
  '4.2': [26, 30, 60, 64],
  '4.3': [30, 32, 64, 65],
  '5.1': [38, 45, 70, 76],
  '5.2': [45, 48, 77, 80],
  '6.1': [53, 55, 84, 86],
  '6.2': [55, 57, 86, 87],
  '6.3': [57, 57, 88, 88],
  '8.1': [60, 66, 100, 106],
  '8.2': [66, 69, 106, 109],
  '8.3': [69, 74, 109, 114],
  '8.4': [75, 78, 114, 117],
  '9.1': [84, 88, 123, 127],
  '9.2': [88, 92, 127, 130],
  '10.1': [97, 99, 135, 137],
  '10.2': [100, 103, 137, 140],
  '12.1': [106, 112, 151, 157],
  '12.2': [113, 118, 157, 162],
  '16.1': [119, 122, 200, 203],
  '16.2': [123, 124, 203, 205],
};
// 题目按题干起始页登记。末页若仅接续上一题，重复前页的末题号。
const exercises: Record<string, [start: number, lastNumberByPage: number[], appendix?: Record<number, number[]>]> =
  {
    '3.4': [16, [4, 15, 30, 43, 54], { 334: [1, 2, 6, 8, 15, 16, 17, 18], 335: [25, 31, 35, 41, 46, 49] }],
    '3.5': [20, [1, 4, 4]],
    '4.4': [32, [3, 12, 18, 26, 43, 46], { 335: [1, 2, 3, 4, 10, 11, 15, 16, 17, 18, 22, 27, 31, 37] }],
    '4.5': [37, [2]],
    '5.3': [48, [2, 10, 26, 32, 36], { 336: [1, 2, 3, 4, 5, 8, 11, 17, 25, 30] }],
    '6.4': [58, [12, 23], { 336: [1, 2, 3, 4, 5, 7, 12, 19, 22] }],
    '8.5': [78, [7, 11, 15, 21, 26], { 337: [2, 3, 4, 6, 7, 9, 11, 12, 15, 19, 23] }],
    '8.6': [83, [1]],
    '9.3': [92, [9, 18, 37, 53, 55], { 338: [1, 2, 3, 6, 8, 11, 16, 19, 20, 25, 27, 38, 45] }],
    '10.3': [103, [4, 14, 14], { 338: [1, 8, 11, 12, 14] }],
  };
const bibliography: Record<string, [page: number, count: number]> = {
  '3.6': [22, 6],
  '4.6': [37, 2],
  '8.7': [83, 9],
};
const labModules = import.meta.glob<Record<string, unknown>>('../src/algebra/labs/*.tsx', { eager: true });
const chapterModules = import.meta.glob<{ lessons: Lesson[]; items: BookItem[]; readings: Reading[] }>(
  '../src/algebra/content/ch*.ts',
  { eager: true },
);
const issues: string[] = [];
function requireThat(ok: unknown, detail: string) {
  if (!ok) issues.push(detail);
}
function finishChecks() {
  if (issues.length) throw Error(`抽象代数静态检查发现 ${issues.length} 项问题\n${issues.join('\n')}`);
}
function equal(actual: unknown[], expected: unknown[], name: string) {
  requireThat(
    actual.length === expected.length && actual.every((x, i) => x === expected[i]),
    `${name} 应为 ${expected.join('、')}，实际为 ${actual.join('、')}`,
  );
}
function filled(s: unknown): s is string {
  return typeof s === 'string' && s.trim().length > 0;
}
function texts(values: string[], where: string, min = 1) {
  requireThat(
    Array.isArray(values) && values.length >= min && values.every(filled),
    `${where} 须有至少 ${min} 个非空字段`,
  );
}
function pairs(rows: string[][], where: string, min = 1) {
  requireThat(
    Array.isArray(rows) && rows.length >= min && rows.every((pair) => pair.length === 2 && pair.every(filled)),
    `${where} 须有至少 ${min} 组完整内容`,
  );
}
const seen = new Set<string>();
function claim(id: string) {
  requireThat(filled(id) && !seen.has(id), `无效或重复的 ID ${id}`);
  seen.add(id);
}

// 与 RichText 使用同一个分词器。逐字段定位，字符串拼接无法掩盖未配对的美元符。
function formulas(node: unknown, where: string): number {
  if (node && typeof node === 'object') {
    return Object.entries(node).reduce((total, [key, value]) => total + formulas(value, where + '.' + key), 0);
  }
  if (typeof node !== 'string') return 0;
  let n = 0,
    end = 0;
  for (const match of inlineTokens(node)) {
    const token = match[0];
    requireThat(!node.slice(end, match.index).includes('$'), `${where} 含未配对的 $`);
    end = match.index! + token.length;
    const math = mathToken(token);
    if (!math) continue;
    n++;
    requireThat(filled(math.tex), `${where} 有空公式`);
    try {
      katex.renderToString(math.tex, {
        displayMode: math.display,
        output: 'html',
        throwOnError: true,
        strict: 'error',
      });
    } catch (e) {
      issues.push(`${where}　${token}　${e instanceof Error ? e.message : String(e)}`);
    }
  }
  requireThat(!node.slice(end).includes('$'), `${where} 末尾含未配对的 $`);
  return n;
}

const site = 'https://teng78.github.io/graph-lab/';
const link = (title: string, path: string) => `[${title}](${site}${path})`;
const range = (pages: number[]) => (pages[0] === pages[1] ? String(pages[0]) : pages.join('–'));
const md = (value: string) => value.replaceAll('|', '\\|').replaceAll('\n', ' ');
const chapterPath = (n: number) => `../src/algebra/content/ch${n}.ts`;
const file = (path: string) => `[${path.split('/').at(-1)}](${path})`;
const expectedChapters = plan.flatMap(([, cs]) => cs);
requireThat(courseId === 'tj-algebra' && url() === '#/algebra', '课程 ID 或入口与独立课程约定不符');
equal(
  weeks.map((w) => w.id),
  plan.map(([id]) => id),
  '课次和顺序',
);
equal(Object.keys(chapterNames).map(Number), expectedChapters, '章节');
equal(
  lessons.map((l) => l.id),
  Object.keys(ranges),
  '正文节号及顺序',
);
equal([...lookup.keys()], Object.keys(ranges), '小节索引');
equal(Object.keys(registry).sort(), Object.keys(ranges).sort(), '实验节号');
equal([...new Set(book.map((b) => b[0]))], Object.keys(exercises), '教材习题节号');
equal([...new Set(readings.map((b) => b[0]))], Object.keys(bibliography), '阅读节号');
for (const [i, [id, cs]] of plan.entries()) equal(weeks[i]?.chapters ?? [], cs, id + ' 章节');
for (const n of expectedChapters) {
  const source = chapterModules[chapterPath(n)];
  requireThat(source && filled(chapterNames[n]), `未找到第 ${n} 章登记文件或章名`);
  if (!source) continue;
  equal(
    source.lessons,
    lessons.filter((l) => chapterOf(l.id) === n),
    '第 ' + n + ' 章正文源文件与注册记录',
  );
  equal(
    source.items,
    book.filter(([s]) => chapterOf(s) === n),
    '第 ' + n + ' 章原题源文件与注册记录',
  );
  equal(
    source.readings,
    readings.filter(([s]) => chapterOf(s) === n),
    '第 ' + n + ' 章阅读源文件与注册记录',
  );
}
finishChecks();

const weekRows: string[] = [],
  sectionRows: string[] = [],
  sourceRows: string[] = [];
const exerciseRows: string[] = [],
  readingRows: string[] = [];
let bodyMath = 0,
  bookMath = 0,
  readingMath = 0,
  proofs = 0;
for (const w of weeks) {
  const path = url('review/' + w.id);
  const units = lessons.filter((l) => weekOf(l.id)?.id === w.id);
  const html = renderToStaticMarkup(createElement(Review, { id: w.id }));
  texts([w.title, w.dates], w.id + ' 标题与日期', 2);
  for (const part of [
    '定义速记',
    '定理与条件',
    '常用证明方法',
    '容易混淆的地方',
    '打印复习页',
    url('wrong', w.id),
  ]) {
    requireThat(html.includes(part), `${w.id} 复习页缺少 ${part}`);
  }
  for (const l of units) {
    requireThat(
      html.includes(url(l.id, 'proof')) && html.includes(url(l.id, 'quiz')),
      `${w.id} 复习页缺少 ${l.id} 的证明或自测`,
    );
  }
  weekRows.push(
    `| ${w.id} | ${w.dates} | ${w.title} | ${units.map((l) => l.id).join('、')} | ${link(path, path)} |`,
  );
}

for (const [pos, l] of lessons.entries()) {
  const { id, theorem, algorithm } = l;
  const [labName, component] = registry[id];
  const labSource = Object.entries(labModules).find(([, exports]) => Object.values(exports).includes(component));
  const path = url(id),
    key = labId(id);
  claim(id);
  claim(key);
  requireThat(lookup.get(id) === l && !!weekOf(id), id + ' 未指向所属课次或小节');
  requireThat(labSource && typeof component === 'function' && filled(labName), id + ' 缺少实验组件或文件');
  requireThat(
    path === '#/algebra/' + id && key === 'lab-' + id && url(id, key) === path + '#' + key,
    id + ' 路由或实验 ID 错误',
  );
  equal([...l.pages, ...l.english], ranges[id], id + ' 中英文页码');
  texts([l.title, l.guess, l.intuition, l.refs], id + ' 标题、预测、直观解释与来源', 4);
  requireThat(new RegExp('(?:^|\\D)' + chapterOf(id) + '\\.\\d+').test(l.refs), id + ' 缺少本章教材编号');
  requireThat(
    new Set(l.requires).size === l.requires.length &&
      l.requires.every((r) => lessons.slice(0, pos).some((p) => p.id === r)),
    id + ' 先修链接重复、越界或指向后续章节',
  );
  texts(l.tips, id + ' 考点');
  pairs(l.definitions, id + ' 定义');
  texts(l.example, id + ' 例题与解答', 2);
  texts(
    [theorem.label, theorem.statement, theorem.idea, theorem.necessity, theorem.full],
    id + ' 定理、思路、条件和完整证明',
    5,
  );
  pairs(theorem.steps, id + ' 逐步证明及依据', 2);
  if (l.more) pairs(l.more, id + ' 补充条目', 0);
  texts(
    [
      algorithm.name,
      algorithm.io,
      algorithm.pre,
      algorithm.invariant,
      algorithm.pseudo,
      algorithm.proof,
      algorithm.cost,
      algorithm.python,
    ],
    id + ' 算法与代码',
    8,
  );
  const html = renderToStaticMarkup(createElement(LessonView, { lesson: l }));
  const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map((match) => match[1]);
  const anchors = new Set(ids);
  requireThat(anchors.size === ids.length, id + ' 页面出现重复的锚点');
  const lab = renderToStaticMarkup(
    createElement(component, {
      id,
      state: {},
      change: () => {
        throw Error(id + ' 初始化时改动实验记录');
      },
    }),
  );
  requireThat(/<(?:button|input|select|textarea)\b/.test(lab), id + ' 初始实验页面缺少可操作控件');
  for (const a of ['guess', 'tips', 'definitions', 'proof', 'example', 'method', 'quiz', 'cards', 'source', key]) {
    requireThat(anchors.has(a), `${id} 缺少锚点 ${a}`);
  }
  requireThat(ids.indexOf('guess') < ids.indexOf('tips'), id + ' 应先猜想再看考点');
  requireThat(
    l.questions.length >= 3 &&
      l.questions.some((q) => q.rubric) &&
      new Set(l.questions.map((q) => q.prompt)).size === l.questions.length,
    id + ' 需有至少三道不同的自测并含证明自评',
  );
  for (const [i, q] of l.questions.entries()) {
    const k = qid(id, i);
    claim(k);
    requireThat(
      k === `question-${id}-${i + 1}` &&
        anchors.has(k) &&
        questions.some((v) => v.id === k && v.lesson === id && v.q === q),
      k + ' 题目 ID、索引或锚点错误',
    );
    texts([q.prompt, q.solution], k + ' 题干和解析', 2);
    texts(q.hints, k + ' 分层提示', 2);
    if (q.rubric) {
      proofs++;
      texts(q.rubric, k + ' 证明得分点');
      requireThat(!q.options && !q.answer && !q.check, k + ' 证明题不能按答案字符串判分');
    } else {
      requireThat(filled(q.answer) && checkAnswer(q, q.answer), k + ' 参考答案不能通过课程判分');
      if (q.options) {
        texts(q.options, k + ' 单选选项', 2);
        requireThat(
          new Set(q.options).size === q.options.length && q.options.includes(q.answer!),
          k + ' 选项重复或没有正确选项',
        );
      }
    }
  }
  pairs(l.cards, id + ' 独立复习卡', 3);
  requireThat(new Set(l.cards.map((c) => c[0])).size === l.cards.length, id + ' 复习卡正面重复');
  for (const [i, [front, back]] of l.cards.entries()) {
    const k = cid(id, i);
    claim(k);
    requireThat(
      k === `card-${id}-${i + 1}` &&
        anchors.has(k) &&
        cards.some((c) => c.id === k && c.lesson === id && c.front === front && c.back === back),
      k + ' 复习卡 ID、索引或锚点错误',
    );
  }
  const count = formulas(l, id) + formulas(labName, id + '.lab');
  bodyMath += count;
  const section = link(path, path);
  const experiment = link(labName, url(id, key));
  sectionRows.push(
    `| ${id} ${md(l.title)} | ${section} | ${file(chapterPath(chapterOf(id)))} | ${experiment} · ${file(labSource?.[0] ?? '')} | ${l.questions.length} | ${l.cards.length} | ${count} | 通过 |`,
  );
  sourceRows.push(`| ${link(id, url(id, 'source'))} | ${range(l.pages)} | ${range(l.english)} | ${md(l.refs)} |`);
}
requireThat(questions.length === lessons.reduce((n, l) => n + l.questions.length, 0), '自测索引总数与讲义不符');
requireThat(cards.length === lessons.reduce((n, l) => n + l.cards.length, 0), '复习卡索引总数与讲义不符');

const category = (s: string) => (['4.5', '8.6'].includes(s) ? '编程习题' : s === '3.5' ? '附加习题' : '教材习题');
for (const [section, [start, ends, appendix = {}]] of Object.entries(exercises)) {
  const items = book.filter(([s]) => s === section);
  const count = ends.at(-1)!;
  equal(
    items.map(([, number]) => number),
    Array.from({ length: count }, (_, i) => i + 1),
    section + ' 题号',
  );
  const html = renderToStaticMarkup(createElement(Library, { filter: section }));
  const notes: string[] = [];
  for (const item of items) {
    const [, number, page, concept, hint, solutionPage, note] = item;
    const id = section + '.' + number;
    claim(id);
    const expectedPage = start + ends.findIndex((last) => last >= number);
    const appendixEntry = Object.entries(appendix).find(([, numbers]) => numbers.includes(number));
    const expectedAppendix = appendixEntry ? Number(appendixEntry[0]) : undefined;
    requireThat(page === expectedPage, `${id} 题干应始于中文 PDF 第 ${expectedPage} 页，实际为 ${page}`);
    requireThat(
      expectedAppendix === solutionPage,
      `${id} 英文选解应为 ${expectedAppendix ?? '无'}，实际为 ${solutionPage ?? '无'}`,
    );
    requireThat(html.includes(`id="${id}"`), id + ' 习题详情缺少锚点');
    texts([concept, hint], id + ' 概念及提示', 2);
    if (note) notes.push(link(String(number), url('exercises', id)));
    bookMath += formulas(item, id);
  }
  const selected = Object.entries(appendix)
    .map(([p, numbers]) => `第 ${p} 页（${numbers.join('、')}）`)
    .join('<br>');
  const onlySite = items.filter((item) => !item[5]).length;
  exerciseRows.push(
    `| ${link(section, url('exercises', section))} | ${category(section)} | ${range([start, start + ends.length - 1])} | ${range([1, count])} | ${count} | ${onlySite} | ${count - onlySite} | ${selected || '无'} | ${notes.join('、') || '无'} |`,
  );
}
for (const [section, [page, count]] of Object.entries(bibliography)) {
  const list = readings.filter(([s]) => s === section);
  requireThat(
    list.length === count && new Set(list.map((r) => r[2])).size === count,
    section + ' 参考文献数错误或重复',
  );
  for (const [i, entry] of list.entries()) {
    requireThat(entry[1] === page && filled(entry[2]), `${section} 第 ${i + 1} 条文献缺少标题或页码错误`);
    readingMath += formulas(entry, section + '.' + (i + 1));
  }
  readingRows.push(`| ${section} | ${page} | ${count} | ${file(chapterPath(chapterOf(section)))} |`);
}
finishChecks();

const countBy = (label: string) => book.filter(([s]) => category(s) === label).length;
const selected = book.filter((row) => row[5] !== undefined).length;
const totalMath = bodyMath + bookMath + readingMath;
const summary = `${weeks.length} 个课次、${expectedChapters.length} 章、${lessons.length} 节正文、${Object.keys(registry).length} 个实验、${questions.length} 道自测（含 ${proofs} 道证明自评）和 ${cards.length} 张复习卡`;
const report = [
  '# 抽象代数课程覆盖表',
  '',
  `[课程首页](${site}${url()})涵盖 ${summary}。学习进度只统计正文。`,
  '',
  '## 静态检查',
  '',
  '使用 `npx vite-node scripts/algebra-report.ts` 从课程目录、实验注册表和页面组件生成此表。脚本检查范围、页码、教材编号、ID、先修关系、证明及算法字段、题卡和答案。用 React 在本地生成静态 HTML，核对讲义与习题锚点、实验控件和课次复习页。表中“通过”仅指静态检查，浏览器交互和线上部署另行验收。',
  '',
  `KaTeX 严格校验通过 ${totalMath} 处公式。正文及自测、复习卡、实验标题合计 ${bodyMath} 处，原题索引 ${bookMath} 处，参考文献 ${readingMath} 处。按源字段出现次数计数，复用这些字段的页面不重复计入。`,
  '',
  '## 四周复习页',
  '',
  '| 课次 | 日期 | 主题 | 正文 | 复习页 |',
  '|---|---|---|---|---|',
  ...weekRows,
  '',
  '## 正文和互动实验',
  '',
  '实验名链接到本节操作区，文件名链接到实现代码。',
  '',
  '| 小节 | 线上路径 | 讲义 | 实验及源码 | 自测 | 卡片 | 公式 | 静态检查 |',
  '|---|---|---|---|---:|---:|---:|---|',
  ...sectionRows,
  '',
  '## 教材定位',
  '',
  `[教材与许可](${site}${url('sources')})收录 Thomas W. Judson 英文教材 2015 年 8 月 12 日版与中文选译合订本的对应关系。两栏均用 PDF 页序，第一页计为 1。跨节共页按小节标题切分。`,
  '',
  '| 节号 | 中文 PDF | 英文 PDF | 原书编号与讲义段落 |',
  '|---|---:|---:|---|',
  ...sourceRows,
  '',
  '## 教材题目与解析状态',
  '',
  `[教材索引](${site}${url('exercises')})共 ${book.length} 题，包括 ${countBy('教材习题')} 道教材习题、${countBy('附加习题')} 道附加习题、${countBy('编程习题')} 道编程题。每题均有本站提示。英文附录为 ${selected} 题提供提示或选解，部分仅覆盖个别小问。其余 ${book.length - selected} 题仅有本站提示。`,
  '',
  '节号链接到题组。点击“核对说明”中的题号，可查阅教材差异或补充说明。',
  '',
  '| 节号 | 类别 | 中文 PDF | 连续题号 | 题数 | 仅本站提示 | 兼有英文选解 | 英文 PDF 页及对应题号 | 核对说明 |',
  '|---|---|---:|---:|---:|---:|---:|---|---|',
  ...exerciseRows,
  '',
  '## 参考文献',
  '',
  `共 ${readings.length} 条，仅供查阅。`,
  '',
  '| 节号 | 中文 PDF | 条数 | 索引文件 |',
  '|---|---:|---:|---|',
  ...readingRows,
  '',
].join('\n');
writeFileSync(fileURLToPath(new URL('../docs/algebra-coverage.md', import.meta.url)), report, 'utf8');
console.log(
  `抽象代数静态检查通过。${summary}。教材题目 ${book.length} 道，阅读索引 ${readings.length} 条，公式 ${totalMath} 处。已更新 docs/algebra-coverage.md。`,
);
