// 站内搜索索引：覆盖正文、定义、定理、算法、例题、图、练习、复习卡、术语与勘误。
import type { Block, Chapter } from './types';
import { sectionQuestions } from './thinking';
import { guideByChapter, guideBySection } from './guides';
import { pythonAnchor, watches } from './python';

export type HitKind =
  | 'section'
  | 'definition'
  | 'theorem'
  | 'algorithm'
  | 'example'
  | 'figure'
  | 'exercise'
  | 'thinking'
  | 'guide'
  | 'python'
  | 'card'
  | 'term'
  | 'text';

export interface SearchHit {
  sectionId: string;
  sectionNumber: string;
  sectionTitle: string;
  kind: HitKind;
  label: string;
  text: string;
  anchor?: string;
  functionNames?: string[];
}

// 未显式命名的段落与搜索使用同一套页内定位符。
export function blockAnchor(index: number): string {
  return index === 0 ? 'review' : 'block-' + index;
}

function fromBlock(b: Block): Omit<SearchHit, 'sectionId' | 'sectionNumber' | 'sectionTitle'> | null {
  switch (b.kind) {
    case 'p':
      return { kind: 'text', label: '正文', text: b.text };
    case 'heading':
      return { kind: 'text', label: '小标题', text: b.text, anchor: b.anchor };
    case 'list':
      return { kind: 'text', label: '列表', text: b.items.join(' ') };
    case 'definition':
      return { kind: 'definition', label: b.label, text: b.text, anchor: b.id };
    case 'theorem':
      return {
        kind: 'theorem',
        label: b.label,
        text: `${b.problem} ${b.statement} ${b.idea} ${(b.proof ?? []).map((s) => s.text).join(' ')}`,
        anchor: b.id,
      };
    case 'algorithm':
      return {
        kind: 'algorithm',
        label: b.label,
        text: `${b.input} ${b.output} ${b.preconditions.join(' ')} ${b.pseudocode.join(' ')} ${b.correctness} ${b.complexity}`,
        anchor: b.id,
      };
    case 'example':
      return { kind: 'example', label: b.label ?? '例', text: b.text, anchor: b.id };
    case 'figure':
      return { kind: 'figure', label: b.caption, text: b.caption, anchor: b.id };
    case 'formula':
      return { kind: 'text', label: b.label ?? '公式', text: b.tex };
    case 'table':
      return { kind: 'text', label: b.caption, text: b.rows.flat().join(' ') };
    case 'callout':
      return { kind: 'text', label: b.title, text: [b.text ?? '', ...(b.items ?? [])].join(' ') };
    case 'errata':
      return {
        kind: 'text',
        label: '勘误',
        text: b.items.map((i) => `${i.page} ${i.location} ${i.printed} ${i.corrected}`).join(' '),
      };
    case 'lab':
      return { kind: 'text', label: b.lab.title, text: `${b.lab.title} ${b.lab.question}`, anchor: b.lab.id };
    case 'exercise':
      return {
        kind: 'exercise',
        label: '练习',
        text: `${b.exercise.prompt} ${(b.exercise.options ?? []).map((o) => o.text).join(' ')} ${b.exercise.solution}`,
        anchor: b.exercise.id,
      };
    case 'cheatsheet':
      return {
        kind: 'text',
        label: '速查表',
        text: b.rows.map((r) => `${r.item} ${r.condition} ${r.algorithm ?? ''} ${r.pitfall}`).join(' '),
      };
    default:
      return null;
  }
}

export function buildIndex(chapters: Chapter[]): SearchHit[] {
  const hits: SearchHit[] = [];
  for (const ch of chapters) {
    for (const sec of ch.sections) {
      const base = { sectionId: sec.id, sectionNumber: sec.number, sectionTitle: sec.title };
      hits.push({ ...base, kind: 'section', label: `${sec.number} ${sec.title}`, text: `${sec.number} ${sec.title}` });
      const lesson = guideBySection.get(sec.number);
      const guide = guideByChapter.get(ch.number);
      if (lesson && guide) {
        hits.push({ ...base, kind: 'guide', label: lesson.ask, text: [lesson.goal, lesson.analogy, lesson.bridge].join(' '), anchor: 'visual' });
        if (sec === ch.sections[0]) {
          hits.push({ ...base, kind: 'guide', label: '第 ' + ch.number + ' 章概念速记 · ' + ch.title,
            text: guide.recall.map(r => [r.concept, r.key, r.trap].join(' ')).join(' '), anchor: 'memory' });
          hits.push({ ...base, kind: 'guide', label: '第 ' + ch.number + ' 章主要内容 · ' + guide.question, text: guide.story, anchor: 'overview' });
        }
        for (const q of sectionQuestions(sec.number)) {
          hits.push({ ...base, kind: 'thinking', label: '思考题 ' + q.id + ' · ' + q.title,
            text: [q.prompt, q.idea, ...q.steps, q.example, q.pitfall].join(' '), anchor: 'q-' + q.id });
        }
      }
      for (const t of sec.terms ?? []) {
        hits.push({
          ...base,
          kind: 'term',
          label: `术语 ${t.zh}`,
          text: [t.zh, t.en ?? '', ...(t.aliases ?? [])].join(' '),
        });
      }
      for (const [i, b] of sec.blocks.entries()) {
        if (b.kind === 'cards') {
          for (const c of b.cards) {
            hits.push({ ...base, kind: 'card', label: '复习卡', text: [c.front, c.back, c.oneLine].join(' '), anchor: c.id });
          }
          continue;
        }
        const h = fromBlock(b);
        if (h) hits.push({ ...base, ...h, anchor: h.anchor ?? blockAnchor(i) });
        if (b.kind==='algorithm' && pythonAnchor(b.id)) {
          const variables=watches[b.id.slice(5)];
          const names=[...b.python.matchAll(/^def (\w+)\(/gm)].map(m=>m[1]);
          hits.push({ ...base,kind:'python',label:'Python 逐行跟读 · '+b.label, functionNames:names,
            text:[...names,...Object.keys(variables),...Object.values(variables)].join(' '),anchor:pythonAnchor(b.id) });
        }
      }
    }
  }
  return hits;
}

export const searchLimit = 60;

export function searchIndex(index: SearchHit[], query: string, limit = searchLimit): SearchHit[] {
  const normalized = query.trim().replace(/思考题\s*(\d+)/, '思考题 $1').replace(/(\d)[。．](\d)/g, '$1.$2')
    .replace(/(\w)\s*\(\s*\)$/, '$1');
  const keyword=normalized.toLowerCase();
  const exactQuestion = normalized.match(/^(?:思考题\s*|[Qq]\s*)?(\d+\.\d+)$/)?.[1];
  const terms = normalized.replace(/^[Qq]\s*(?=\d+\.)/, '思考题 ')
    .toLowerCase()
    .split(/\s+/)
    .map((t) => t.trim())
    .filter(Boolean);
  if (terms.length === 0) return [];
  const scored: { hit: SearchHit; score: number }[] = [];
  for (const hit of index) {
    const label = hit.label.toLowerCase();
    const text = hit.text.toLowerCase();
    if (!terms.every((t) => label.includes(t) || text.includes(t))) continue;
    let score = 0;
    for (const t of terms) {
      if (label.includes(t)) score += 6;
      if (text.includes(t)) score += 2;
    }
    if (hit.kind !== 'text') score += 1;
    if (hit.kind === 'thinking' && exactQuestion && hit.anchor === 'q-' + exactQuestion) score += 100;
    if (hit.kind === 'section' && normalized === hit.sectionNumber) score += 110;
    if (hit.kind === 'thinking' && !exactQuestion && !normalized.includes('思考题')) score -= 2;
    if (hit.kind === 'python') {
      const named=hit.functionNames?.some(name=>name.toLowerCase()===keyword);
      score+=/python|跟读|逐行/.test(keyword)?16:named?10:-4;
    }
    if (hit.anchor) score += 1;
    scored.push({ hit, score });
  }
  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, limit).map((s) => s.hit);
}
