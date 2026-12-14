// 搜索结果面板：显示命中的小节与锚点，点击跳转。
import React from 'react';
import type { SearchHit } from '../content/search';
import { navigate } from './Router';

const KIND_LABEL: Record<SearchHit['kind'], string> = {
  section: '小节',
  definition: '定义',
  theorem: '定理',
  algorithm: '算法',
  example: '例题',
  figure: '图',
  exercise: '练习',
  card: '复习卡',
  term: '术语',
  text: '正文',
};

function snippet(text: string, query: string): string {
  const terms = query.toLowerCase().split(/\s+/).filter(Boolean);
  const lower = text.toLowerCase();
  let at = -1;
  for (const t of terms) {
    const i = lower.indexOf(t);
    if (i >= 0 && (at < 0 || i < at)) at = i;
  }
  if (at < 0) return text.slice(0, 90);
  const start = Math.max(0, at - 28);
  return `${start > 0 ? '…' : ''}${text.slice(start, start + 110)}${start + 110 < text.length ? '…' : ''}`;
}

export function SearchPanel({
  hits,
  query,
  onPick,
}: {
  hits: SearchHit[];
  query: string;
  onPick: () => void;
}) {
  return (
    <div className="search-panel">
      <div className="search-head">
        搜索「{query}」· 命中 {hits.length} 条
        <button className="ghost" onClick={onPick}>
          关闭
        </button>
      </div>
      {hits.length === 0 && <div className="search-empty">没有命中。试试术语（如「割点」）、编号（如「定理 2.5」）或英文缩写（如「DFS」）。</div>}
      {hits.map((h, i) => (
        <button
          className="search-hit"
          key={`${h.sectionId}-${h.anchor ?? i}-${i}`}
          onClick={() => {
            navigate(h.sectionId, h.anchor);
            onPick();
          }}
        >
          <span className={`hit-kind ${h.kind}`}>{KIND_LABEL[h.kind]}</span>
          <span className="hit-body">
            <span className="hit-label">
              {h.sectionNumber} {h.sectionTitle} · {h.label}
            </span>
            <span className="hit-text">{snippet(h.text, query)}</span>
          </span>
        </button>
      ))}
    </div>
  );
}
