// 学习进度表：按章/节实时汇总阅读、练习、复习卡、错题、互动与笔记，全部来自本地真实作答记录。
import React from 'react';
import { chapters } from '../content';
import type { Card, Exercise, Section } from '../content/types';
import { useProgress } from '../store/progress';
import { RichText } from './RichText';
import { Link } from './Router';

interface Row {
  id: string;
  chapter: number;
  chapterTitle: string;
  number: string;
  title: string;
  page: number;
  visits: number;
  completed: boolean;
  lastAt: number;
  exTotal: number;
  exAnswered: number;
  exCorrect: number;
  cardTotal: number;
  cardSeen: number;
  cardDue: number;
  cardMastered: number;
  wrongOpen: number;
  wrongTotal: number;
  labTotal: number;
  labTouched: number;
  noteCount: number;
  /** 0–1，由真实作答算出 */
  score: number;
}

function exercisesOf(sec: Section): Exercise[] {
  return sec.blocks.flatMap((b) => (b.kind === 'exercise' ? [b.exercise] : []));
}

function cardsOf(sec: Section): Card[] {
  return sec.blocks.flatMap((b) => (b.kind === 'cards' ? b.cards : []));
}

function labIdsOf(sec: Section): string[] {
  return sec.blocks.flatMap((b) => (b.kind === 'lab' ? [b.lab.id] : []));
}

function fmtTime(t: number): string {
  if (!t) return '—';
  const d = new Date(t);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function fmtDay(t: number): string {
  if (!t) return '—';
  const d = new Date(t);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

function percent(value: number) {
  return value >= 1 - 1e-10 ? 100 : Math.min(99, Math.round(value * 100));
}

function Bar({ value, label }: { value: number; label: string }) {
  const pct = percent(value);
  return (
    <div className="pbar" role="img" aria-label={`${label} ${pct}%`}>
      <div className="pbar-fill" style={{ width: `${pct}%` }} />
      <span className="pbar-text">{pct}%</span>
    </div>
  );
}

export function ProgressBoard() {
  const bookmarks = useProgress((s) => s.bookmarks);
  const sections = useProgress((s) => s.sections);
  const updatedAt = useProgress((s) => s.updatedAt);
  const answers = useProgress((s) => s.answers);
  const wrong = useProgress((s) => s.wrong);
  const cards = useProgress((s) => s.cards);
  const notes = useProgress((s) => s.notes);
  const labGraphs = useProgress((s) => s.labGraphs);
  const exams = useProgress((s) => s.exams);
  const setCompleted = useProgress((s) => s.setCompleted);
  const [onlyTouched, setOnlyTouched] = React.useState(false);

  const now = Date.now();

  const rows = React.useMemo<Row[]>(() => {
    const out: Row[] = [];
    for (const ch of chapters) {
      for (const sec of ch.sections) {
        const sp = sections[sec.id];
        const exs = exercisesOf(sec);
        const exIds = new Set(exs.map((e) => e.id));
        const answered = answers.filter((a) => exIds.has(a.exerciseId));
        const exCorrect = answered.filter((a) => a.correct).length;

        const cs = cardsOf(sec);
        let cardSeen = 0;
        let cardDue = 0;
        let cardMastered = 0;
        for (const c of cs) {
          const st = cards[c.id];
          if (!st) continue;
          cardSeen += 1;
          if (st.due <= now) cardDue += 1;
          else if (st.lastGrade === 'master') cardMastered += 1;
        }

        const wrongOf = wrong.filter((w) => w.sectionId === sec.id);
        const labs = labIdsOf(sec);
        const labTouched = labs.filter((id) => labGraphs[id]).length;
        const noteCount = Object.keys(notes).filter((k) => notes[k]?.trim() && (k === sec.id || k.startsWith(`${sec.id}#`))).length;

        const read = sp?.completed ? 1 : 0;
        const exPart = exs.length ? exCorrect / exs.length : 0;
        const cardPart = cs.length ? cardMastered / cs.length : 0;
        const labPart = labs.length ? labTouched / labs.length : 0;
        // 没有该项任务的小节按其余项目重新分配权重。
        const weight = 20 + (exs.length ? 45 : 0) + (cs.length ? 25 : 0) + (labs.length ? 10 : 0);
        const score = (read * 20 + exPart * 45 + cardPart * 25 + labPart * 10) / weight;

        out.push({
          id: sec.id,
          chapter: ch.number,
          chapterTitle: ch.title,
          number: sec.number,
          title: sec.title,
          page: sec.page,
          visits: sp?.visits ?? 0,
          completed: sp?.completed ?? false,
          lastAt: sp?.lastAt ?? 0,
          exTotal: exs.length,
          exAnswered: answered.length,
          exCorrect,
          cardTotal: cs.length,
          cardSeen,
          cardDue,
          cardMastered,
          wrongOpen: wrongOf.filter((w) => !w.resolved).length,
          wrongTotal: wrongOf.length,
          labTotal: labs.length,
          labTouched,
          noteCount,
          score,
        });
      }
    }
    return out;
  }, [sections, answers, wrong, cards, notes, labGraphs, now]);

  const cardIndex = React.useMemo(() => {
    const map = new Map<string, { front: string; oneLine: string; sectionId: string; sectionTitle: string }>();
    for (const ch of chapters) {
      for (const sec of ch.sections) {
        for (const c of cardsOf(sec)) {
          map.set(c.id, { front: c.front, oneLine: c.oneLine, sectionId: sec.id, sectionTitle: `${sec.number} ${sec.title}` });
        }
      }
    }
    return map;
  }, []);

  const dueCards = React.useMemo(
    () =>
      Object.values(cards)
        .filter((c) => c.due <= now)
        .sort((a, b) => a.due - b.due)
        .map((c) => ({ state: c, meta: cardIndex.get(c.cardId) }))
        .filter((x) => x.meta),
    [cards, cardIndex, now],
  );

  const totals = React.useMemo(() => {
    const t = {
      sections: rows.length,
      read: rows.filter((r) => r.visits > 0).length,
      completed: rows.filter((r) => r.completed).length,
      exTotal: rows.reduce((a, r) => a + r.exTotal, 0),
      exAnswered: rows.reduce((a, r) => a + r.exAnswered, 0),
      exCorrect: rows.reduce((a, r) => a + r.exCorrect, 0),
      cardTotal: rows.reduce((a, r) => a + r.cardTotal, 0),
      cardMastered: rows.reduce((a, r) => a + r.cardMastered, 0),
      cardDue: rows.reduce((a, r) => a + r.cardDue, 0),
      wrongOpen: rows.reduce((a, r) => a + r.wrongOpen, 0),
      wrongTotal: rows.reduce((a, r) => a + r.wrongTotal, 0),
      labs: rows.reduce((a, r) => a + r.labTotal, 0),
      labsTouched: rows.reduce((a, r) => a + r.labTouched, 0),
      notes: rows.reduce((a, r) => a + r.noteCount, 0),
    };
    return t;
  }, [rows]);

  const byChapter = React.useMemo(() => {
    const map = new Map<number, { number: number; title: string; rows: Row[] }>();
    for (const r of rows) {
      const cur = map.get(r.chapter) ?? { number: r.chapter, title: r.chapterTitle, rows: [] };
      cur.rows.push(r);
      map.set(r.chapter, cur);
    }
    return [...map.values()].sort((a, b) => a.number - b.number);
  }, [rows]);

  const wrongByType = React.useMemo(() => {
    const m: Record<string, number> = {};
    for (const w of wrong) if (!w.resolved) m[w.wrongType] = (m[w.wrongType] ?? 0) + 1;
    return m;
  }, [wrong]);

  const shown = onlyTouched ? rows.filter((r) => r.visits > 0 || r.completed || r.exAnswered > 0 || r.cardSeen > 0 || r.labTouched > 0) : rows;

  const favorites = rows.filter(row => bookmarks.includes(row.id));
  const overall = rows.length ? rows.reduce((a, r) => a + r.score, 0) / rows.length : 0;

  return (
    <div className="progress">
      <div className="section-head">
        <h1>进度表</h1>
        <div className="meta">
          记录保存在当前浏览器。{updatedAt > 0 && <>上次更新于 {fmtTime(updatedAt)}</>}
        </div>
      </div>

      <div className="statgrid">
        <div className="stat">
          <div className="stat-num">
            {totals.read}/{totals.sections}
          </div>
          <div className="stat-label">已读小节</div>
        </div>
        <div className="stat">
          <div className="stat-num">{percent(overall)}%</div>
          <div className="stat-label">综合完成度</div>
        </div>
        <div className="stat">
          <div className="stat-num">
            {totals.exCorrect}/{totals.exTotal}
          </div>
          <div className="stat-label">练习通过</div>
        </div>
        <div className="stat">
          <div className="stat-num">
            {totals.cardMastered}/{totals.cardTotal}
          </div>
          <div className="stat-label">复习卡已掌握</div>
        </div>
        <div className="stat">
          <div className="stat-num">{totals.cardDue}</div>
          <div className="stat-label">待复习卡片</div>
        </div>
        <div className="stat">
          <div className="stat-num">{totals.wrongOpen}</div>
          <div className="stat-label">未解决错题</div>
        </div>
        <div className="stat">
          <div className="stat-num">
            {totals.labsTouched}/{totals.labs}
          </div>
          <div className="stat-label">已操作实验</div>
        </div>
        <div className="stat">
          <div className="stat-num">{exams.length}</div>
          <div className="stat-label">模拟卷次数</div>
        </div>
      </div>

      <p className="hint">
        每节按标记完成（20%）、练习答对或自评通过（45%）、卡片掌握（25%）、操作实验（10%）计分。没有的项目不计入分母。
        进度取各节平均值。实验只记录是否操作过，不判断是否做对。
      </p>
      {favorites.length > 0 && (
        <section className="favorites">
          <h3>我的收藏</h3>
          {favorites.map(row => <Link key={row.id} to={row.id}>{row.number} {row.title}</Link>)}
        </section>
      )}
      <h3>按章汇总</h3>
      <div className="table-scroll">
        <table className="data">
        <thead>
          <tr>
            <th>章</th>
            <th>已读 / 小节</th>
            <th>练习通过</th>
            <th>卡片掌握</th>
            <th>未解决错题</th>
            <th>完成度</th>
          </tr>
        </thead>
        <tbody>
          {byChapter.map((ch) => {
            const read = ch.rows.filter((r) => r.visits > 0).length;
            const exT = ch.rows.reduce((a, r) => a + r.exTotal, 0);
            const exC = ch.rows.reduce((a, r) => a + r.exCorrect, 0);
            const cT = ch.rows.reduce((a, r) => a + r.cardTotal, 0);
            const cM = ch.rows.reduce((a, r) => a + r.cardMastered, 0);
            const wO = ch.rows.reduce((a, r) => a + r.wrongOpen, 0);
            const sc = ch.rows.reduce((a, r) => a + r.score, 0) / ch.rows.length;
            return (
              <tr key={ch.number}>
                <td>
                  第 {ch.number} 章 {ch.title}
                </td>
                <td className="num">
                  {read}/{ch.rows.length}
                </td>
                <td className="num">
                  {exC}/{exT}
                </td>
                <td className="num">
                  {cM}/{cT}
                </td>
                <td className="num">{wO}</td>
                <td style={{ minWidth: 140 }}>
                  <Bar value={sc} label={`第 ${ch.number} 章完成度`} />
                </td>
              </tr>
            );
          })}
        </tbody>
        </table>
      </div>

      <div className="row no-print" style={{ display: 'flex', gap: 8, alignItems: 'center', margin: '18px 0 6px' }}>
        <h3 style={{ margin: 0 }}>逐节明细</h3>
        <span className="grow" style={{ flex: 1 }} />
        <label className="chip">
          <input type="checkbox" checked={onlyTouched} onChange={(e) => setOnlyTouched(e.target.checked)} /> 只看学过的
        </label>
      </div>

      <div className="table-scroll">
        <table className="data">
        <thead>
          <tr>
            <th>小节</th>
            <th>页</th>
            <th>阅读</th>
            <th>练习（通过/答/总）</th>
            <th>卡片（掌握/到期/总）</th>
            <th>实验</th>
            <th>错题</th>
            <th>笔记</th>
            <th>完成度</th>
            <th>上次学习</th>
            <th className="no-print">操作</th>
          </tr>
        </thead>
        <tbody>
          {shown.map((r) => (
            <tr key={r.id}>
              <td>
                <Link to={r.id}>
                  {r.number} {r.title}
                </Link>
              </td>
              <td className="num">{r.page}</td>
              <td className="num">{r.visits ? `${r.visits} 次` : '未读'}</td>
              <td className="num">
                {r.exCorrect}/{r.exAnswered}/{r.exTotal}
              </td>
              <td className="num">
                {r.cardMastered}/{r.cardDue}/{r.cardTotal}
              </td>
              <td className="num">
                {r.labTouched}/{r.labTotal}
              </td>
              <td className="num">{r.wrongOpen ? `${r.wrongOpen} 未解决` : r.wrongTotal ? '已清' : '—'}</td>
              <td className="num">{r.noteCount || '—'}</td>
              <td style={{ minWidth: 120 }}>
                <Bar value={r.score} label={`${r.number} 完成度`} />
              </td>
              <td>{fmtTime(r.lastAt)}</td>
              <td className="no-print">
                <button onClick={() => setCompleted(r.id, !r.completed)} className={r.completed ? 'active' : ''}>
                  {r.completed ? '已标记完成' : '标记完成'}
                </button>
              </td>
            </tr>
          ))}
          {!shown.length && (
            <tr>
              <td colSpan={11}>还没有学习记录。打开任意一节开始，进度会自动出现在这里。</td>
            </tr>
          )}
        </tbody>
        </table>
      </div>

      <h3>今天到期的卡片（{dueCards.length}）</h3>
      {dueCards.length ? (
        <div className="table-scroll">
        <table className="data">
          <thead>
            <tr>
              <th>卡片</th>
              <th>所在小节</th>
              <th>到期日</th>
              <th>上次评级</th>
            </tr>
          </thead>
          <tbody>
            {dueCards.map(({ state, meta }) => (
              <tr key={state.cardId}>
                <td><RichText text={meta!.front}/></td>
                <td>
                  <Link to={meta!.sectionId}>{meta!.sectionTitle}</Link>
                </td>
                <td>{fmtDay(state.due)}</td>
                <td>{state.lastGrade === 'master' ? '掌握' : state.lastGrade === 'fuzzy' ? '模糊' : state.lastGrade === 'forget' ? '忘记' : '未评'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      ) : (
        <p className="hint">今天没有到期卡片。</p>
      )}

      <h3>未解决错题分布</h3>
      {totals.wrongOpen ? (
        <div className="table-scroll">
        <table className="data">
          <thead>
            <tr>
              <th>错误类型</th>
              <th>数量</th>
            </tr>
          </thead>
          <tbody>
            {Object.entries(wrongByType).map(([k, v]) => (
              <tr key={k}>
                <td>{k === 'concept' ? '概念不清' : k === 'careless' ? '粗心' : k === 'compute' ? '计算/推演' : '未分类'}</td>
                <td className="num">{v}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      ) : (
        <p className="hint">当前没有未解决的错题。</p>
      )}


    </div>
  );
}
