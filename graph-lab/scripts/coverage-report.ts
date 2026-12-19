// 逐节覆盖报告：检查每节是否满足任务书要求，并找出坏引用、未实现的互动、不存在的算法名。
// 运行：cd graph-lab && npx vite-node scripts/coverage-report.ts
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chapters } from '../src/content';
import { resolveXref } from '../src/content/xref';
import { ALGORITHMS } from '../src/labs/algoRegistry';
import { CUSTOM_COMPONENTS } from '../src/labs/customComponents';
import { IMPLEMENTED_KINDS, KIND_FALLBACK } from '../src/labs/LabView';
import { SET_PROPERTIES } from '../src/labs/setProps';
import type { Block, Section } from '../src/content/types';

const implementedKinds = new Set<string>(IMPLEMENTED_KINDS);

// 查阅型小节（附录 A/B、术语小结、参考文献）：原书就是查阅材料，没有互动、练习与复习卡。
// 改为检查条目数下限，避免把「查阅」误判成「缺内容」。
const REFERENCE_MIN_ITEMS: Record<string, { min: number; what: string; count: (b: Block) => number }> = {
  'appendix-a': { min: 60, what: '条思考题提示', count: (b) => (b.kind === 'list' ? b.items.length : 0) },
  'appendix-b': { min: 90, what: '条完整证明', count: (b) => (b.kind === 'heading' && b.level === 4 ? 1 : 0) },
  glossary: { min: 300, what: '条中英对照', count: (b) => (b.kind === 'table' ? b.rows.length : 0) },
  references: { min: 85, what: '条参考文献', count: (b) => (b.kind === 'list' ? b.items.length : 0) },
};

const problems: string[] = [];
const warnings: string[] = [];
const seenIds = new Map<string, string>();
const claim = (id: string, where: string) => {
  const prev = seenIds.get(id);
  if (prev) problems.push(`id 重复：${id}（${prev} 与 ${where}）`);
  else seenIds.set(id, where);
};

function blockIds(b: Block): string[] {
  switch (b.kind) {
    case 'definition':
    case 'theorem':
    case 'algorithm':
    case 'example':
    case 'figure':
      return [b.id];
    case 'lab':
      return [b.lab.id];
    case 'exercise':
      return [b.exercise.id];
    case 'cards':
      return b.cards.map((c) => c.id);
    default:
      return [];
  }
}

function refs(text: string): string[] {
  const out: string[] = [];
  const re = /\[\[([^\]|]+)(?:\|[^\]]*)?\]\]/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text))) out.push(m[1]);
  return out;
}

/** 逐个字符串取引用：直接 JSON.stringify 会把数组的 `[[` 拼进正则，误报坏引用 */
function refsIn(value: unknown): string[] {
  if (typeof value === 'string') return refs(value);
  if (Array.isArray(value)) return value.flatMap(refsIn);
  if (value && typeof value === 'object') return Object.values(value).flatMap(refsIn);
  return [];
}

interface Row {
  id: string;
  number: string;
  title: string;
  page: number;
  counts: Record<string, number>;
  labs: string[];
  items: number;
  hasReview: boolean;
  sourceTags: Record<string, number>;
  errata: number;
  badRefs: string[];
  issues: string[];
}

const rows: Row[] = [];

for (const ch of chapters) {
  for (const sec of ch.sections as Section[]) {
    const counts: Record<string, number> = {};
    const sourceTags: Record<string, number> = {};
    const labs: string[] = [];
    const issues: string[] = [];
    const first = sec.blocks[0];
    const hasReview = first?.kind === 'callout' && first.tone === 'tip' &&
      first.title.includes('考点速览') && (first.items?.length ?? 0) > 0;
    if (!hasReview) issues.push('首块必须是「考点速览」提示框（tip），且至少包含一条要点');
    let errata = 0;
    const badRefs: string[] = [];

    for (const b of sec.blocks) {
      counts[b.kind] = (counts[b.kind] ?? 0) + 1;
      for (const id of blockIds(b)) claim(id, `${sec.id} 的块`);

      const src = (b as { source?: { tag?: string } }).source;
      if (src?.tag) sourceTags[src.tag] = (sourceTags[src.tag] ?? 0) + 1;

      if (b.kind === 'errata') errata += b.items.length;

      if (b.kind === 'lab') {
        const spec = b.lab;
        const p = (spec.params ?? {}) as Record<string, unknown>;
        const algo = typeof p.algorithm === 'string' ? p.algorithm : undefined;
        const algos = Array.isArray(p.algorithms) ? (p.algorithms as string[]) : undefined;
        const prop = typeof p.property === 'string' ? p.property : undefined;
        const comp = typeof p.component === 'string' ? p.component : undefined;

        let impl: string;
        if (algo) {
          impl = ALGORITHMS[algo] ? `算法 ${algo}` : '';
          if (!ALGORITHMS[algo]) issues.push(`实验 ${spec.id} 引用了不存在的算法 ${algo}`);
        } else if (algos) {
          impl = '对照';
          for (const a of algos) if (!ALGORITHMS[a]) issues.push(`实验 ${spec.id} 引用了不存在的算法 ${a}`);
        } else if (prop) {
          impl = SET_PROPERTIES[prop as keyof typeof SET_PROPERTIES] ? `性质 ${prop}` : '';
          if (!SET_PROPERTIES[prop as keyof typeof SET_PROPERTIES]) issues.push(`实验 ${spec.id} 引用了不存在的性质 ${prop}`);
        } else if (spec.kind === 'custom') {
          impl = comp && CUSTOM_COMPONENTS[comp] ? `组件 ${comp}` : '';
          if (!comp || !CUSTOM_COMPONENTS[comp]) issues.push(`实验 ${spec.id} 引用了不存在的自定义组件 ${comp ?? '(未指定)'}`);
        } else if (implementedKinds.has(spec.kind)) {
          impl = spec.kind;
        } else {
          const fb = KIND_FALLBACK[spec.kind];
          if (fb) {
            const how = fb.algorithm
              ? `算法 ${fb.algorithm}`
              : fb.algorithms
                ? `对照 ${fb.algorithms.join(' / ')}`
                : fb.property
                  ? `性质 ${fb.property}`
                  : `组件 ${fb.component}`;
            impl = `${spec.kind} → ${how}`;
            warnings.push(`${sec.id}：实验 ${spec.id} 的 kind「${spec.kind}」由通用实验兜底（${how}），需人工核对语义`);
          } else {
            impl = '';
            issues.push(`实验 ${spec.id} 的 kind「${spec.kind}」在 LabView 里没有实现，也没有兜底`);
          }
        }
        labs.push(`${spec.id}（${impl || '未实现'}）`);
      }

      for (const r of refsIn(b)) {
        if (!resolveXref(r)) badRefs.push(r);
      }
    }

    const ex = counts.exercise ?? 0;
    const cards = (sec.blocks.filter((b) => b.kind === 'cards') as Extract<Block, { kind: 'cards' }>[]).reduce(
      (n, b) => n + b.cards.length,
      0,
    );
    const refSpec = REFERENCE_MIN_ITEMS[sec.id];
    const items = refSpec ? sec.blocks.reduce((n, b) => n + refSpec.count(b), 0) : 0;
    // 往年卷的「每题精讲」小节按题目组织，不另要求完整例题
    const isExam = sec.id.startsWith('exam-');
    // 「整卷审阅」是目录页：互动/练习/复习卡都在每题精讲里，这里改为更强的结构检查
    const isOverview = /-0$/.test(sec.id);
    if (isOverview) {
      const text = JSON.stringify(sec.blocks);
      for (const sib of ch.sections) {
        if (sib.id === sec.id) continue;
        if (!text.includes(`[[${sib.id}`)) issues.push(`整卷审阅没有链接到同章小节 ${sib.id}`);
      }
    }
    if (refSpec) {
      if (items < refSpec.min) issues.push(`条目只有 ${items} ${refSpec.what}（要求 ≥ ${refSpec.min}）`);
    } else {
      if (!labs.length && !isOverview) issues.push('没有互动实验');
      if (!(counts.example ?? 0) && !isExam && !isOverview) issues.push('没有完整例题');
      if (ex < 3 && !isOverview) issues.push(`原创练习只有 ${ex} 道（要求 3 道）`);
      if (cards < 3 && !isOverview) issues.push(`复习卡只有 ${cards} 张（要求 3 张）`);
    }
    for (const r of badRefs) issues.push(`坏引用 [[${r}]]`);
    for (const i of issues) problems.push(`${sec.id}：${i}`);

    rows.push({
      id: sec.id,
      number: sec.number,
      title: sec.title,
      page: sec.page,
      counts,
      labs,
      items,
      hasReview,
      sourceTags,
      errata,
      badRefs,
      issues,
    });
  }
  const isExamChapter = ch.sections.some((s) => s.id.startsWith('exam-'));
  if (isExamChapter) {
    if (!ch.sections.some((s) => s.id.endsWith('-0') || s.title.includes('整卷'))) {
      problems.push(`第 ${ch.number} 章（往年卷）缺少「整卷审阅」小节`);
    }
  } else if (!ch.cheatsheet?.length) {
    warnings.push(`第 ${ch.number} 章没有章末速查表`);
  }
}

const total = rows.length;
const lines: string[] = [];
lines.push('# 逐节覆盖报告');
lines.push('');
lines.push(`生成时间：${new Date().toISOString()}`);
lines.push(`已登记章节：${chapters.length} 章 / ${total} 节`);
lines.push('');
lines.push('## 汇总');
lines.push('');
lines.push('全部小节检查首块考点速览。附录、术语和文献按条目数检查，免互动、例题、练习与卡片数量要求。往年卷的题解免例题要求，整卷审阅改查同卷各题链接。');
lines.push('');
lines.push('| 小节 | 页 | 考点速览 | 定义 | 定理 | 算法 | 例题 | 互动 | 练习 | 卡片 | 勘误 | 问题 |');
lines.push('|---|---|---|---|---|---|---|---|---|---|---|---|');
for (const r of rows) {
  const c = r.counts;
  lines.push(
    `| ${r.number} ${r.title} | ${r.page} | ${r.hasReview ? '✓' : '✗'} | ${c.definition ?? 0} | ${c.theorem ?? 0} | ${
      c.algorithm ?? 0
    } | ${c.example ?? 0} | ${r.labs.length} | ${c.exercise ?? 0} | ${
      (c.cards ?? 0) > 0 ? '✓' : '✗'
    } | ${r.errata} | ${r.issues.length ? r.issues.join('；') : '—'} |`,
  );
}
lines.push('');
lines.push('## 各节互动');
lines.push('');
for (const r of rows) {
  lines.push(`- **${r.number} ${r.title}**：${r.labs.length ? r.labs.join('、') : '无'}`);
}
lines.push('');
lines.push('## 查阅型小节条目数');
lines.push('');
const refRows = rows.filter((r) => REFERENCE_MIN_ITEMS[r.id]);
if (refRows.length) {
  lines.push('| 小节 | 条目数 | 要求 |');
  lines.push('|---|---|---|');
  for (const r of refRows) {
    const spec = REFERENCE_MIN_ITEMS[r.id];
    lines.push(`| ${r.number} ${r.title} | ${r.items} | ≥ ${spec.min} ${spec.what} |`);
  }
} else {
  lines.push('- 无');
}
lines.push('');
lines.push('## 来源标注分布');
lines.push('');
lines.push('| 小节 | 教材 | 补充 | 原创 | 真题 |');
lines.push('|---|---|---|---|---|');
for (const r of rows) {
  lines.push(
    `| ${r.number} | ${r.sourceTags.textbook ?? 0} | ${r.sourceTags.supplement ?? 0} | ${r.sourceTags.original ?? 0} | ${
      r.sourceTags.exam ?? 0
    } |`,
  );
}
lines.push('');
lines.push('## 问题清单');
lines.push('');
if (problems.length) for (const p of problems) lines.push(`- ${p}`);
else lines.push('- 无');
lines.push('');
lines.push('## 提示');
lines.push('');
if (warnings.length) for (const w of warnings) lines.push(`- ${w}`);
else lines.push('- 无');

const here = dirname(fileURLToPath(import.meta.url));
const out = resolve(here, '../docs/coverage-report.md');
mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, lines.join('\n') + '\n', 'utf8');

console.log(`章节 ${chapters.length} / 小节 ${total}`);
console.log(`问题 ${problems.length} 条，提示 ${warnings.length} 条`);
for (const p of problems.slice(0, 60)) console.log('  ✗ ' + p);
for (const w of warnings.slice(0, 20)) console.log('  ! ' + w);
console.log(`报告已写入 ${out}`);
