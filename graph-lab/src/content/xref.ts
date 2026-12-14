// 交叉引用解析：[[id]] 可以指向小节，也可以指向定义/定理/算法/例题/图/实验/练习/卡片。
// 渲染时必须落到「所属小节 + 锚点」，否则会跳到不存在的路由。
import type { Block } from './types';
import { sections } from './index';

export interface XrefTarget {
  sectionId: string;
  anchor?: string;
  /** 没有显式写 |标签 时显示的文字 */
  label?: string;
}

function anchorOf(b: Block): { anchor?: string; label?: string } {
  switch (b.kind) {
    case 'definition':
    case 'theorem':
    case 'algorithm':
      return { anchor: b.id, label: b.label };
    case 'example':
      return { anchor: b.id, label: b.label ?? '例' };
    case 'figure':
      return { anchor: b.id, label: b.caption };
    case 'heading':
      return { anchor: b.anchor, label: b.text };
    case 'lab':
      return { anchor: b.lab.id, label: b.lab.title };
    case 'exercise':
      return { anchor: b.exercise.id, label: '练习' };
    default:
      return {};
  }
}

const map = new Map<string, XrefTarget>();

for (const sec of sections) {
  if (!map.has(sec.id)) map.set(sec.id, { sectionId: sec.id, label: `${sec.number} ${sec.title}` });
  for (const b of sec.blocks) {
    const { anchor, label } = anchorOf(b);
    if (anchor) map.set(anchor, { sectionId: sec.id, anchor, label });
    if (b.kind === 'cards') {
      for (const c of b.cards) map.set(c.id, { sectionId: sec.id, anchor: c.id, label: '复习卡' });
    }
  }
  // 小节声明了但没有内嵌成块的互动/练习 id
  for (const id of [...sec.labs, ...sec.exercises, ...sec.cards]) {
    if (!map.has(id)) map.set(id, { sectionId: sec.id, anchor: id });
  }
}

export function resolveXref(id: string): XrefTarget | undefined {
  const direct = map.get(id);
  if (direct) return direct;
  // 也接受 [[小节#锚点]]：锚点存在就落到它真正所属的小节，不存在则视为坏引用
  const hash = id.indexOf('#');
  if (hash > 0) {
    const anchor = id.slice(hash + 1);
    const hit = map.get(anchor);
    if (hit) return { sectionId: hit.sectionId, anchor, label: hit.label };
  }
  return undefined;
}

export function allXrefIds(): string[] {
  return [...map.keys()];
}
