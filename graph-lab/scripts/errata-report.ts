// 校勘清单：把各章正文里的勘误块聚合成 docs/errata.md（与站内 #/errata 页面同源）。
// 运行：cd graph-lab && npx vite-node scripts/errata-report.ts
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chapters } from '../src/content';
import type { ErrataItem } from '../src/content/types';

const here = dirname(fileURLToPath(import.meta.url));
const out = resolve(here, '../docs/errata.md');

const STATUS_LABEL: Record<ErrataItem['status'], string> = {
  verified: '已核实',
  'not-applicable': '不适用',
  unverified: '未核实',
};

interface Row extends ErrataItem {
  sectionLabel: string;
  sectionId: string;
  chapterLabel: string;
}

const rows: Row[] = chapters.flatMap((ch) =>
  ch.sections.flatMap((sec) =>
    sec.blocks.flatMap((b) =>
      b.kind === 'errata'
        ? b.items.map((it) => ({
            ...it,
            sectionLabel: `${sec.number} ${sec.title}`,
            sectionId: sec.id,
            chapterLabel: `第 ${ch.number} 章 ${ch.title}`,
          }))
        : [],
    ),
  ),
);

const count = (s: ErrataItem['status']) => rows.filter((r) => r.status === s).length;

const lines: string[] = [];
lines.push('# 校勘清单（全书勘误汇总）');
lines.push('');
lines.push(`生成时间：${new Date().toISOString().slice(0, 10)}（由 \`scripts/errata-report.ts\` 从内容文件聚合，与站内 \`#/errata\` 同源）。`);
lines.push('');
lines.push(`共 ${rows.length} 条：**已核实 ${count('verified')}**、**不适用 ${count('not-applicable')}**、**未核实 ${count('unverified')}**。`);
lines.push('');
lines.push('「不适用」表示勘误表标注的印刷批次与本次使用的扫描件（第 1 版第 1 次印刷）不符；「未核实」表示原书页面上找不到对应信息，按任务书要求如实标注、不臆造。');
lines.push('');

for (const ch of chapters) {
  const chRows = rows.filter((r) => r.chapterLabel === `第 ${ch.number} 章 ${ch.title}`);
  if (!chRows.length) continue;
  lines.push(`## 第 ${ch.number} 章 ${ch.title}`);
  lines.push('');
  for (const r of chRows) {
    lines.push(`### 印刷页 ${r.page}｜${r.sectionLabel}（\`#/${r.sectionId}\`）`);
    lines.push('');
    lines.push(`- 位置：${r.location}`);
    lines.push(`- 本次印刷是否适用：${r.applicable ? '是' : '否'}`);
    lines.push(`- 状态：${STATUS_LABEL[r.status]}`);
    lines.push(`- 原印：${r.printed}`);
    lines.push(`- 修正为：${r.corrected}`);
    if (r.affects.length) lines.push(`- 涉及：${r.affects.join('；')}`);
    lines.push('');
  }
}

mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, lines.join('\n'), 'utf8');
console.log(`勘误 ${rows.length} 条（已核实 ${count('verified')} / 不适用 ${count('not-applicable')} / 未核实 ${count('unverified')}）`);
console.log(`已写入 ${out}`);
