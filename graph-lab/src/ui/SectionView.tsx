import React from 'react';
import type { Section } from '../content/types';
import { Icon } from './Icon';
import { BlockView } from './BlockView';
import { Link, useRoute } from './Router';
import { useProgress } from '../store/progress';
import { chapterOf, prevNext } from '../content';
import { questions, sectionQuestions } from '../content/thinking';
import { questionPosition } from '../content/study';
import { ChapterOpening, MemoryTable, Transfer } from './StudyGuide';
import { pythonAnchor } from '../content/python';
import { SectionQuestions } from './Thinking';
import { VisualLesson } from './visuals/VisualLesson';

export function SectionView({ section }: { section: Section }) {
  const visit = useProgress((s) => s.visit);
  const setCompleted = useProgress((s) => s.setCompleted);
  const bookmarks = useProgress((s) => s.bookmarks);
  const toggleBookmark = useProgress((s) => s.toggleBookmark);
  const done = useProgress((s) => s.sections[section.id]?.completed ?? false);

  const { anchor } = useRoute();
  React.useEffect(() => {
    visit(section.id, anchor);
  }, [section.id, visit]);

  React.useEffect(() => {
    const current = useProgress.getState();
    if (current.lastSection === section.id && current.lastAnchor !== anchor) current.rememberAnchor(anchor);
  }, [section.id, anchor]);

  const chapter = chapterOf(section);
  const { prev, next } = prevNext(section.id);
  const bookmarked = bookmarks.includes(section.id);
  const labCount = section.blocks.filter((b) => b.kind === 'lab').length;
  const exCount = section.blocks.filter((b) => b.kind === 'exercise').length;
  const cardCount = section.blocks.reduce((n, b) => (b.kind === 'cards' ? n + b.cards.length : n), 0);

  const firstLab = section.blocks.find(b => b.kind === 'lab');
  const snippets=section.blocks.flatMap(b=>b.kind==='algorithm'?[pythonAnchor(b.id)]:[]).filter(Boolean);
  const firstEx = section.blocks.find(b => b.kind === 'exercise');
  const firstCards = section.blocks.find(b => b.kind === 'cards');
  const core = chapter && chapter.number <= 10;
  const qCount = sectionQuestions(section.number).length;
  const beforePractice = questionPosition(section);
  return (
    <article className="prose">
      {core && section === chapter.sections[0] && <ChapterOpening chapter={chapter}/>}
      <header className="section-head" id="lesson">
        <div className="section-crumb">
          {core ? <Link to={chapter.sections[0].id + '#overview'}>第 {section.chapter} 章 · {chapter.title} · 导读</Link> : chapter?.title}
          <Icon name="arrow" size={14}/>{section.number}
          {section.chapter <= 10 && <span className="book-page">教材第 {section.page} 页</span>}
        </div>
        <div className="heading-row">
          <h1>{section.title}</h1>
          <div className="read-actions no-print">
            <button aria-pressed={done} onClick={() => setCompleted(section.id, !done)}>
              <Icon name="done"/>{done ? '已完成' : '标记完成'}
            </button>
            <button className="icon-btn" aria-pressed={bookmarked} title={bookmarked ? '取消收藏' : '收藏本节'}
              aria-label={bookmarked ? '取消收藏' : '收藏本节'} onClick={() => toggleBookmark(section.id)}>
              <Icon name="mark" />
            </button>
          </div>
        </div>
        <div className="meta">
          {['appendix-a','appendix-b'].includes(section.id) && <Link to="thinking"><Icon name="thinking" size={16}/>全书 {questions.length} 道思考题详解</Link>}
          {section.chapter <= 10 && <span><Icon name="book" size={16}/>教材第 {section.page} 页</span>}
          {core && <Link to={section.id + '#visual'}><Icon name="play" size={16}/>动手看</Link>}
          {snippets.length>0&&<Link to={section.id+'#'+snippets[0]}><Icon name="list" size={16}/>{snippets.length} 段 Python 跟读</Link>}
          {core && <Link to={section.id + '#thinking'}><Icon name="thinking" size={16}/>{qCount ? qCount + ' 道思考题' : '相关思考题'}</Link>}
          {firstLab?.kind === 'lab' && <Link to={section.id + '#' + firstLab.lab.id}><Icon name="lab" size={16}/>{labCount} 个实验</Link>}
          {firstEx?.kind === 'exercise' && <Link to={section.id + '#' + firstEx.exercise.id}><Icon name="exercise" size={16}/>{exCount} 道练习</Link>}
          {firstCards?.kind === 'cards' && firstCards.cards.length > 0 && <Link to={section.id + '#' + firstCards.cards[0].id}><Icon name="cards" size={16}/>{cardCount} 张复习卡</Link>}
        </div>
      </header>

      {core && <MemoryTable section={section}/>}
      {section.blocks.map((b, i) => (
        <React.Fragment key={i}>
          {core && i === beforePractice && <>
            <Transfer section={section}/>
            <SectionQuestions number={section.number}/>
          </>}
          <BlockView index={i} block={b} sectionId={section.id} />
          {core && i === 0 && <VisualLesson section={section}/>}
        </React.Fragment>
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
