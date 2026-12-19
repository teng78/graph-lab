// 右侧栏：本节进度、笔记、知识关系、本节错题。
import React from 'react';
import type { Section } from '../content/types';
import { useProgress, type WrongType } from '../store/progress';
import { Link, navigate } from './Router';
import { sectionById } from '../content';
import { Icon } from './Icon';
import { outlineOf } from './outline';
import { RichText } from './RichText';
import { requestRestore } from '../labs/restore';

const WRONG_TYPES: { value: WrongType; label: string }[] = [
  { value: 'concept', label: '概念不清' },
  { value: 'careless', label: '粗心' },
  { value: 'compute', label: '算错' },
  { value: 'unknown', label: '未分类' },
];

export function RailPanel({ section }: { section: Section }) {
  const notes = useProgress((s) => s.notes);
  const setNote = useProgress((s) => s.setNote);
  const wrong = useProgress((s) => s.wrong);
  const resolveWrong = useProgress((s) => s.resolveWrong);
  const setWrongType = useProgress((s) => s.setWrongType);
  const answers = useProgress((s) => s.answers);
  const cards = useProgress((s) => s.cards);

  const note = notes[section.id] ?? '';
  const myWrong = wrong.filter((w) => w.sectionId === section.id);
  const myAnswers = answers.filter((a) => a.sectionId === section.id);
  const correct = myAnswers.filter((a) => a.correct).length;
  const now = Date.now();
  const dueCards = section.blocks.reduce((n, block) => block.kind === 'cards'
    ? n + block.cards.filter(c => cards[c.id]?.due <= now).length : n, 0);
  const outline = React.useMemo(() => outlineOf(section), [section]);
  const [active, setActive] = React.useState('review');
  React.useEffect(() => {
    const targets = outline.map(item => document.getElementById(item.id));
    const read = () => {
      let index = 0;
      targets.forEach((el, i) => { if (el && el.getBoundingClientRect().top <= 124) index = i; });
      setActive(outline[index].id);
    };
    read();
    window.addEventListener('scroll', read, {passive:true});
    return () => window.removeEventListener('scroll', read);
  }, [outline]);

  const titleOf = (id: string) => {
    const s = sectionById.get(id);
    return s ? `${s.number} ${s.title}` : id;
  };

  return (
    <div className="rail-inner">
      <nav className="outline rail-block" aria-label="本节目录">
        <div className="rail-title">本节目录</div>
        {outline.map(item => (
          <Link to={section.id + '#' + item.id} key={item.id} className={item.id === active ? 'reading' : ''}>
            {item.lab && <Icon name="lab" size={15}/>}{item.label}
          </Link>
        ))}
      </nav>
      <div className="rail-block">
        <div className="rail-title">本节进度</div>
        <div className="rail-stat">
          已答 {myAnswers.length} 题 · 通过 {correct} 题
          {myAnswers.length > 0 ? `（${Math.round((correct / myAnswers.length) * 100)}%）` : ''}
        </div>
        <div className="rail-stat">到期复习卡 {dueCards} 张</div>
      </div>

      <div className="rail-block">
        <div className="rail-title">我的笔记</div>
        <textarea
          className="rail-note" aria-label="我的笔记"
          value={note}
          placeholder="写下疑问或易错点，自动保存在此浏览器。"
          onChange={(e) => setNote(section.id, e.target.value)}
          rows={4}
        />
      </div>

      {(section.requires.length > 0 || section.usedBy.length > 0) && (
        <div className="rail-block">
          <div className="rail-title">知识关系</div>
          {section.requires.length > 0 && (
            <>
              <div className="rail-sub">先修</div>
              <ul className="rail-links">
                {section.requires.map((id) => (
                  <li key={id}>
                    <Link to={id}>{titleOf(id)}</Link>
                  </li>
                ))}
              </ul>
            </>
          )}
          {section.usedBy.length > 0 && (
            <>
              <div className="rail-sub">后续章节</div>
              <ul className="rail-links">
                {section.usedBy.map((id) => (
                  <li key={id}>
                    <Link to={id}>{titleOf(id)}</Link>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      )}

      <div className="rail-block">
        <div className="rail-title">本节错题（{myWrong.length}）</div>
        {myWrong.length === 0 && <div className="rail-stat">还没有错题记录。</div>}
        {myWrong.map((w) => (
          <div className={`wrong-item ${w.resolved ? 'resolved' : ''}`} key={w.id}>
            <div className="wrong-q"><RichText text={w.prompt}/></div>
            <div className="wrong-a">你选了：{w.chosen.join('、') || '无'}</div>
            <div className="wrong-a">正确：<RichText text={w.correctAnswer}/></div>
            <div className="wrong-actions">
              <button
                onClick={() => {
                  navigate(w.sectionId, w.labId ?? w.id);
                  if (w.labId) {
                    requestRestore({ labId: w.labId, graph: w.graph, start: w.start, stepIndex: w.stepIndex });
                  }
                }}
              >
                回到出错那一步
              </button>
              {!w.resolved && <button onClick={() => resolveWrong(w.id)}>标记已掌握</button>}
              <select value={w.wrongType} onChange={(e) => setWrongType(w.id, e.target.value as WrongType)}>
                {WRONG_TYPES.map((t) => (
                  <option key={t.value} value={t.value}>
                    {t.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
