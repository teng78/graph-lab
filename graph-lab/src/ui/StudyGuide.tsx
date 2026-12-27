import React from 'react';
import type { Chapter, Section } from '../content/types';
import { guideByChapter, guideBySection, sectionIdFor } from '../content/guides';
import { petersenRoute } from '../content/study';
import { sectionById } from '../content';
import { Link, useRoute } from './Router';
import { RichText, LinkText } from './RichText';
import { Icon } from './Icon';

export function ChapterOpening({ chapter }: { chapter: Chapter }) {
  const guide = guideByChapter.get(chapter.number);
  if (!guide) return null;
  return <section id="overview" className="chapter-opening" aria-label="本章主要内容">
    <header>
      <h2>第 {chapter.number} 章　{chapter.title}</h2>
      <Link to={chapter.sections[0].id + '#memory'}><Icon name="cards" size={17}/>概念速记</Link>
    </header>
    <h3>{guide.question}</h3>
    <p><RichText text={guide.story}/></p>
    <div className="chapter-contents">本章主要内容</div>
    <nav aria-label="本章学习路线">
      {guide.lessons.map(l => <Link key={l.number} to={sectionIdFor(l.number) + '#lesson'}>
        <span>{l.number}</span>
        <span>{l.goal}</span>
        <Icon name="arrow" size={15}/>
      </Link>)}
    </nav>
    <Link className="pet-intro" to={'map#petersen-'+chapter.number}>
      <Icon name="play" size={16}/>彼得森图串讲 · {petersenRoute[chapter.number-1].ask}
    </Link>
  </section>;
}

export function MemoryTable({ section }: { section: Section }) {
  const guide = guideByChapter.get(section.chapter);
  const [cover, setCover] = React.useState(false);
  const [visible, setVisible] = React.useState<number[]>([]);
  const ref = React.useRef<HTMLDetailsElement>(null);
  const route = useRoute();
  React.useLayoutEffect(() => {
    if (ref.current && route.anchor === 'memory') ref.current.open = true;
  }, [route]);
  if (!guide) return null;
  return <details ref={ref} id="memory" className="memory">
    <summary>
      <Icon name="cards" size={17}/>第 {guide.chapter} 章概念速记
      <span>{guide.recall.length} 项</span><Icon name="arrow" size={16}/>
    </summary>
    <div>
      <div className="recall-controls">
        <span>点概念回对应小节，或遮住答案自己讲一遍。</span>
        <button aria-pressed={cover} onClick={() => { setCover(!cover); setVisible([]); }}>
          {cover ? '显示全部' : '遮住答案'}
        </button>
      </div>
      <table aria-label={'第 ' + guide.chapter + ' 章概念速记表'}>
        <thead><tr><th>概念</th><th>怎么记</th><th>容易混淆</th></tr></thead>
        <tbody>{guide.recall.map((r, i) => {
          const hidden = cover && !visible.includes(i);
          return <tr key={r.concept}>
            <th scope="row">
              <Link to={sectionIdFor(r.section) + '#lesson'}><LinkText text={r.concept}/></Link>
              {cover && <button className="recall-reveal" aria-expanded={!hidden}
                onClick={() => setVisible(old => hidden ? [...old, i] : old.filter(k => k !== i))}>
                {hidden ? '揭晓' : '再遮住'}
              </button>}
            </th>
            <td className={hidden ? 'covered' : undefined}><span className="cell-label">怎么记</span><RichText text={r.key}/></td>
            <td className={hidden ? 'covered' : undefined}><span className="cell-label">别混淆</span><RichText text={r.trap}/></td>
          </tr>;
        })}</tbody>
      </table>
    </div>
  </details>;
}

export function Transfer({ section }: { section: Section }) {
  const lesson = guideBySection.get(section.number);
  if (!lesson) return null;
  const dest = sectionById.get(lesson.to);
  if (!dest) return null;
  const guided = guideBySection.has(dest.number);
  return <section id="transfer" className="transfer">
    <header><Icon name="map" size={19}/><h3>跨章想一想</h3></header>
    <p><RichText text={lesson.bridge}/></p>
    <nav>
      <Link to={lesson.to + (guided ? '#visual' : '')}>{dest.number} {dest.title}<Icon name="arrow" size={14}/></Link>
      <Link to="map">更多串讲路线</Link>
    </nav>
  </section>;
}
