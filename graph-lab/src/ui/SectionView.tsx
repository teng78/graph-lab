import React from 'react';
import type { Section } from '../content/types';
import { BlockView } from './BlockView';
import { Link } from './Router';
import { useProgress } from '../store/progress';
import { chapterOf, prevNext } from '../content';

export function SectionView({ section }: { section: Section }) {
  const visit = useProgress((s) => s.visit);
  const setCompleted = useProgress((s) => s.setCompleted);
  const bookmarks = useProgress((s) => s.bookmarks);
  const toggleBookmark = useProgress((s) => s.toggleBookmark);
  const done = useProgress((s) => s.sections[section.id]?.completed ?? false);

  React.useEffect(() => {
    visit(section.id);
  }, [section.id, visit]);

  const chapter = chapterOf(section);
  const { prev, next } = prevNext(section.id);
  const bookmarked = bookmarks.includes(section.id);
  const labCount = section.blocks.filter((b) => b.kind === 'lab').length;
  const exCount = section.blocks.filter((b) => b.kind === 'exercise').length;
  const cardCount = section.blocks.reduce((n, b) => (b.kind === 'cards' ? n + b.cards.length : n), 0);

  return (
    <article className="prose">
      <header className="section-head">
        <div className="eyebrow">
          第 {section.chapter} 章 {chapter ? chapter.title : ''} · {section.number}
        </div>
        <h1>{section.title}</h1>
        <div className="meta">
          教材印刷页 {section.page} 起 · 互动 {labCount} 个 · 练习 {exCount} 道 · 复习卡 {cardCount} 张
        </div>
        <div className="row no-print" style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 10 }}>
          <button className={done ? 'active' : ''} onClick={() => setCompleted(section.id, !done)}>
            {done ? '已标记完成' : '标记本节完成'}
          </button>
          <button className={bookmarked ? 'active' : ''} onClick={() => toggleBookmark(section.id)}>
            {bookmarked ? '已收藏' : '收藏本节'}
          </button>
        </div>
      </header>

      {section.blocks.map((b, i) => (
        <BlockView key={i} block={b} sectionId={section.id} />
      ))}

      <nav className="secnav no-print">
        {prev ? (
          <Link to={prev.id}>
            ← {prev.number} {prev.title}
          </Link>
        ) : (
          <span />
        )}
        {next ? (
          <Link to={next.id}>
            {next.number} {next.title} →
          </Link>
        ) : (
          <span />
        )}
      </nav>
    </article>
  );
}
