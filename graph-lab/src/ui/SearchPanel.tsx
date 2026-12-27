import React from 'react';
import { chapters } from '../content';
import { buildIndex, searchIndex, searchLimit, type SearchHit } from '../content/search';
import { navigate, useRoute } from './Router';
import { Icon } from './Icon';

const labels: Record<SearchHit['kind'], string> = {
  section: '小节', definition: '定义', theorem: '定理', algorithm: '算法', example: '例题',
  figure: '图', exercise: '练习', card: '复习卡', term: '术语', text: '正文',
  thinking: '思考题', guide: '导读', python:'代码',
};

function snippet(text: string, query: string) {
  const plain = text.replace(/\[\[([^\]|]+\|)?([^\]]+)\]\]/g, '$2').replace(/\*\*|\$|`/g, '');
  const at = plain.toLowerCase().indexOf(query.trim().split(/\s+/)[0].toLowerCase());
  const start = Math.max(0, at - 20);
  return (start ? '…' : '') + plain.slice(start, start + 70) + (start + 70 < plain.length ? '…' : '');
}

let cachedIndex: SearchHit[] | undefined;

// 保持当前讲义挂载，搜索时不丢掉做到一半的题或实验。
export function SearchBox() {
  const [query, setQuery] = React.useState('');
  const [cursor, setCursor] = React.useState(0);
  const input = React.useRef<HTMLInputElement>(null);
  const route = useRoute();
  // 首次检索才建立索引，输入后复用，同一页内的解题和实验状态不受影响。
  const hits = React.useMemo(() => {
    if (!query.trim()) return [];
    cachedIndex ??= buildIndex(chapters);
    return searchIndex(cachedIndex, query);
  }, [query]);
  const open = Boolean(query.trim());
  React.useEffect(() => setQuery(''), [route]);

  function choose(hit: SearchHit) {
    setQuery('');
    input.current?.blur();
    navigate(hit.sectionId, hit.anchor);
  }
  return (
    <div className="search-box" onBlur={(e) => {
      if (!e.currentTarget.contains(e.relatedTarget)) setQuery('');
    }}>
      <Icon name="search" size={17} />
      <input type="search" ref={input} value={query} placeholder="搜讲义或题号…" aria-label="搜索讲义"
        aria-activedescendant={open && hits.length ? 'hit-' + cursor : undefined}
        autoComplete="off" aria-controls={open ? 'search-results' : undefined}
        onChange={(e) => { setQuery(e.target.value); setCursor(0); }}
        onKeyDown={(e) => {
          if (e.nativeEvent.isComposing) return;
          if (e.key === 'Escape') {
            e.preventDefault();
            setQuery('');
            input.current?.blur();
          } else if (hits.length && e.key === 'Enter') {
            e.preventDefault();
            choose(hits[cursor]);
          } else if (hits.length && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
            e.preventDefault();
            const next = (cursor + (e.key === 'ArrowDown' ? 1 : -1) + hits.length) % hits.length;
            setCursor(next);
            document.getElementById('hit-' + next)?.scrollIntoView({ block: 'nearest' });
          }
        }} />
      {!query && <kbd>/</kbd>}
      {open && (
        <div className="search-panel" id="search-results" onMouseDown={e => { if (e.button === 0) e.preventDefault(); }}>
          <div className="search-head">
            <span role="status">{hits.length === searchLimit ? `显示前 ${searchLimit} 条结果` : `找到 ${hits.length} 条结果`}</span>
            <button className="icon-btn" aria-label="关闭搜索" onClick={() => setQuery('')}><Icon name="close" size={16} /></button>
          </div>
          {hits.length === 0 && <div className="search-empty">换个词试试，比如「割点」「定理 2.5」或「DFS」。</div>}
          {hits.map((h, i) => (
            <button className={`search-hit ${i === cursor ? 'selected' : ''}`} id={'hit-' + i} key={i}
              onClick={() => choose(h)}>
              <span className={`hit-kind ${h.kind}`}>{labels[h.kind]}</span>
              <span className="hit-body">
                <span className="hit-label">{h.sectionNumber} {h.sectionTitle}{h.kind !== 'section' && ' · ' + h.label}</span>
                {h.kind !== 'section' && <span className="hit-text">{snippet(h.text, query)}</span>}
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
