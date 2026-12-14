// 全书公式静态校验：按 RichText 的同一套切分规则抽出 $...$ 与 formula 块的 tex，逐条丢给 KaTeX（throwOnError）。
// 运行：cd graph-lab && npx vite-node scripts/katex-check.ts
import katex from 'katex';
import { chapters } from '../src/content';

/** 与 src/ui/RichText.tsx 的 splitMath 保持一致 */
function splitMath(text: string): string[] {
  const out: string[] = [];
  let i = 0;
  while (i < text.length) {
    const c = text[i];
    if (c === '\\' && text[i + 1] === '$') {
      i += 2;
      continue;
    }
    if (c === '$') {
      const end = text.indexOf('$', i + 1);
      if (end > i) {
        out.push(text.slice(i + 1, end));
        i = end + 1;
        continue;
      }
    }
    i++;
  }
  return out;
}

/** 这些字段原样渲染成 <pre>，不是公式 */
const SKIP_KEYS = new Set(['pseudocode', 'python', 'code', 'id', 'anchor', 'kind', 'tag', 'tone', 'status']);

interface Bad {
  where: string;
  tex: string;
  message: string;
}

const bad: Bad[] = [];
let checked = 0;

function check(tex: string, where: string, display: boolean) {
  checked++;
  try {
    katex.renderToString(tex, { throwOnError: true, displayMode: display, output: 'html' });
  } catch (e) {
    bad.push({ where, tex, message: e instanceof Error ? e.message : String(e) });
  }
}

function walk(node: unknown, where: string, key = '') {
  if (typeof node === 'string') {
    if (SKIP_KEYS.has(key)) return;
    if (key === 'tex') check(node, where, true);
    else for (const tex of splitMath(node)) check(tex, where, false);
    return;
  }
  if (Array.isArray(node)) {
    node.forEach((v, i) => walk(v, `${where}[${i}]`, key));
    return;
  }
  if (node && typeof node === 'object') {
    for (const [k, v] of Object.entries(node)) walk(v, `${where}.${k}`, k);
  }
}

for (const ch of chapters) {
  for (const sec of ch.sections) walk(sec, `${sec.id}`);
  walk(ch.cheatsheet, `ch${ch.number}.cheatsheet`);
  walk(ch.opening, `ch${ch.number}.opening`);
}

console.log(`检查公式 ${checked} 条，KaTeX 报错 ${bad.length} 条`);
for (const b of bad) {
  console.log(`\n✗ ${b.where}`);
  console.log(`  tex: ${b.tex}`);
  console.log(`  ${b.message.split('\n')[0]}`);
}
process.exit(bad.length ? 1 : 0);
