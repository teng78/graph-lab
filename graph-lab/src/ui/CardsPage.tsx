// 复习卡页：卡片全部来自内容里的 cards 块，评级与到期时间来自本地学习记录（不虚构数据）。
import React from 'react';
import { chapters } from '../content';
import type { Card } from '../content/types';
import { useProgress, type CardState } from '../store/progress';
import { Link } from './Router';
import { RichText } from './RichText';
import { downloadAnkiTsv } from './AnkiExport';
import '../styles/pages.css';

type Grade = 'forget' | 'fuzzy' | 'master';
type Status = 'new' | 'due' | 'mastered' | 'learning';
type FilterMode = 'all' | 'due' | 'new' | 'mastered' | 'chapter';
type Mode = 'review' | 'list';

interface Row {
  card: Card;
  sectionId: string;
  sectionTitle: string;
  chapterNumber: number;
  chapterTitle: string;
}

/** 内容是静态的，模块加载时收集一次即可。 */
const ROWS: Row[] = (() => {
  const out: Row[] = [];
  for (const ch of chapters) {
    for (const sec of ch.sections) {
      for (const b of sec.blocks) {
        if (b.kind !== 'cards') continue;
        for (const card of b.cards) {
          out.push({
            card,
            sectionId: sec.id,
            sectionTitle: `${sec.number} ${sec.title}`,
            chapterNumber: ch.number,
            chapterTitle: ch.title,
          });
        }
      }
    }
  }
  return out;
})();

/** 只有含卡片的章才出现在「按章」筛选里。 */
const CHAPTER_OPTIONS = (() => {
  const m = new Map<number, { number: number; title: string; count: number }>();
  for (const r of ROWS) {
    const cur = m.get(r.chapterNumber) ?? { number: r.chapterNumber, title: r.chapterTitle, count: 0 };
    cur.count += 1;
    m.set(r.chapterNumber, cur);
  }
  return [...m.values()].sort((a, b) => a.number - b.number);
})();

const STATUS_LABEL: Record<Status, string> = {
  new: '未学过',
  due: '今天到期',
  mastered: '已掌握',
  learning: '学习中',
};

const GRADE_LABEL: Record<Grade, string> = { forget: '忘记', fuzzy: '模糊', master: '掌握' };

const FILTER_LABEL: { value: FilterMode; label: string }[] = [
  { value: 'all', label: '全部' },
  { value: 'due', label: '今天到期' },
  { value: 'new', label: '未学过' },
  { value: 'mastered', label: '已掌握' },
  { value: 'chapter', label: '按章' },
];

function statusOf(st: CardState | undefined, now: number): Status {
  if (!st) return 'new';
  if (st.due <= now) return 'due';
  return st.lastGrade === 'master' ? 'mastered' : 'learning';
}

function selectDeck(
  rows: Row[],
  states: Record<string, CardState>,
  filter: FilterMode,
  chapter: number | 'all',
  now: number,
): Row[] {
  let list = rows;
  if (filter === 'chapter') {
    list = chapter === 'all' ? rows : rows.filter((r) => r.chapterNumber === chapter);
  } else if (filter === 'due' || filter === 'new' || filter === 'mastered') {
    list = rows.filter((r) => statusOf(states[r.card.id], now) === filter);
  }
  if (filter === 'due') {
    list = [...list].sort((a, b) => (states[a.card.id]?.due ?? 0) - (states[b.card.id]?.due ?? 0));
  }
  return list;
}

function fmtDay(t: number | undefined): string {
  if (!t) return '—';
  const d = new Date(t);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

function isTypingTarget(el: EventTarget | null): boolean {
  if (!(el instanceof HTMLElement)) return false;
  return el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.tagName === 'SELECT' || el.isContentEditable;
}

/** 空格在按钮/链接上交给浏览器自己激活，避免一次按键触发两次。 */
function isActivatable(el: EventTarget | null): boolean {
  return el instanceof HTMLElement && !!el.closest('button, a[href], summary, [role="button"]');
}

export function CardsPage() {
  const states = useProgress((s) => s.cards);
  const [filter, setFilter] = React.useState<FilterMode>('all');
  const [chapter, setChapter] = React.useState<number | 'all'>('all');
  const [mode, setMode] = React.useState<Mode>('review');
  const [cursor, setCursor] = React.useState(0);
  const [flipped, setFlipped] = React.useState(false);
  const [finished, setFinished] = React.useState(false);
  const cardRef = React.useRef<HTMLDivElement>(null);

  const now = Date.now();
  const deck = selectDeck(ROWS, states, filter, chapter, now);

  const counts = React.useMemo(() => {
    const c = { total: ROWS.length, new: 0, due: 0, mastered: 0, learning: 0 };
    const t = Date.now();
    for (const r of ROWS) c[statusOf(states[r.card.id], t)] += 1;
    return c;
  }, [states]);

  const focusCard = React.useCallback(() => {
    cardRef.current?.focus({ preventScroll: true });
  }, []);

  React.useEffect(() => {
    setCursor(0);
    setFlipped(false);
    setFinished(false);
  }, [filter, chapter]);

  React.useEffect(() => {
    setCursor((c) => (deck.length === 0 ? 0 : Math.min(c, deck.length - 1)));
  }, [deck.length]);

  React.useEffect(() => {
    if (mode === 'review') focusCard();
  }, [mode, focusCard]);

  const current = deck[cursor];

  const grade = (g: Grade) => {
    if (!current) return;
    const id = current.card.id;
    useProgress.getState().gradeCard(id, g);
    // 评级后卡片可能离开当前筛选（如「今天到期」），所以用最新状态重算牌组。
    const fresh = selectDeck(ROWS, useProgress.getState().cards, filter, chapter, Date.now());
    const idx = fresh.findIndex((r) => r.card.id === id);
    const next = idx >= 0 ? idx + 1 : cursor;
    setFlipped(false);
    if (next >= fresh.length) {
      setCursor(Math.max(0, fresh.length - 1));
      setFinished(true);
    } else {
      setCursor(next);
      setFinished(false);
    }
    focusCard();
  };

  const goPrev = () => {
    setFlipped(false);
    setFinished(false);
    setCursor((c) => Math.max(0, c - 1));
    focusCard();
  };

  const goNext = () => {
    setFlipped(false);
    setFinished(false);
    setCursor((c) => (deck.length ? Math.min(deck.length - 1, c + 1) : 0));
    focusCard();
  };

  const flip = () => {
    if (finished) return;
    setFlipped((f) => !f);
    focusCard();
  };

  const restart = () => {
    setCursor(0);
    setFlipped(false);
    setFinished(false);
    focusCard();
  };

  // 键盘：空格翻面，1/2/3 评级；输入框内不触发。
  React.useEffect(() => {
    if (mode !== 'review') return;
    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
      if (isTypingTarget(e.target)) return;
      if (e.key === ' ' || e.code === 'Space') {
        if (isActivatable(e.target)) return;
        e.preventDefault();
        if (finished || !current) return;
        setFlipped((f) => !f);
        return;
      }
      const g: Grade | null = e.key === '1' ? 'forget' : e.key === '2' ? 'fuzzy' : e.key === '3' ? 'master' : null;
      if (!g || finished || !current) return;
      e.preventDefault();
      grade(g);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, deck, cursor, finished, filter, chapter]);

  if (ROWS.length === 0) {
    return (
      <div className="cards-page">
        <div className="section-head">
          <div className="eyebrow">复习卡 · 本地保存</div>
          <h1>复习卡</h1>
          <div className="meta">卡片与评级记录都保存在本机浏览器。</div>
        </div>
        <p className="empty">当前内容里还没有复习卡。小节里加入「复习卡」块后，这里会自动列出全部卡片。</p>
      </div>
    );
  }

  const status = current ? statusOf(states[current.card.id], now) : 'new';

  return (
    <div className="cards-page">
      <div className="section-head">
        <div className="eyebrow">复习卡 · 本地保存</div>
        <h1>复习卡</h1>
        <div className="meta">
          共 {ROWS.length} 张卡片，来自 {CHAPTER_OPTIONS.length} 章；评级与下次到期时间按真实记录计算，保存在本机浏览器。
        </div>
      </div>

      <div className="statgrid">
        <div className="stat">
          <div className="stat-num">{counts.total}</div>
          <div className="stat-label">总卡数</div>
        </div>
        <div className="stat">
          <div className="stat-num">{counts.new}</div>
          <div className="stat-label">未学过</div>
        </div>
        <div className="stat">
          <div className="stat-num">{counts.due}</div>
          <div className="stat-label">今天到期</div>
        </div>
        <div className="stat">
          <div className="stat-num">{counts.mastered}</div>
          <div className="stat-label">已掌握</div>
        </div>
      </div>
      <p className="hint">
        「已掌握」= 上次评为掌握且尚未到期；另有 {counts.learning} 张已学过、尚未到期且上次不是「掌握」。
      </p>

      <div className="toolbar no-print">
        <div className="seg" role="group" aria-label="筛选">
          {FILTER_LABEL.map((f) => (
            <button key={f.value} aria-pressed={filter === f.value} onClick={() => setFilter(f.value)}>
              {f.label}
            </button>
          ))}
        </div>
        {filter === 'chapter' && (
          <label className="field">
            章
            <select
              value={chapter}
              onChange={(e) => setChapter(e.target.value === 'all' ? 'all' : Number(e.target.value))}
              aria-label="选择章"
            >
              <option value="all">全部章（{ROWS.length}）</option>
              {CHAPTER_OPTIONS.map((c) => (
                <option key={c.number} value={c.number}>
                  第 {c.number} 章 {c.title}（{c.count}）
                </option>
              ))}
            </select>
          </label>
        )}
        <span className="grow" />
        <div className="seg" role="group" aria-label="模式">
          <button aria-pressed={mode === 'review'} onClick={() => setMode('review')}>
            复习模式
          </button>
          <button aria-pressed={mode === 'list'} onClick={() => setMode('list')}>
            列表模式
          </button>
        </div>
        <button onClick={() => downloadAnkiTsv()}>导出 Anki TSV</button>
      </div>
      <p className="hint">
        导出的是全部 {ROWS.length} 张卡片（与当前筛选无关），文件名为 graphlab-cards.tsv，可直接在 Anki 2.1.54+ 导入。
      </p>

      {mode === 'review' ? (
        deck.length === 0 ? (
          <p className="empty">当前筛选下没有卡片。换一个筛选，或先去学几节。</p>
        ) : finished ? (
          <div className="review">
            <p className="empty">
              本组已过完（当前筛选下共 {deck.length} 张）。
            </p>
            <div className="review-actions">
              <button className="primary" onClick={restart}>
                重新开始本组
              </button>
              {filter !== 'all' && (
                <button
                  onClick={() => {
                    setFilter('all');
                    focusCard();
                  }}
                >
                  看全部卡片
                </button>
              )}
            </div>
          </div>
        ) : (
          current && (
            <div className="review">
              <div className="review-head">
                <span className="chip">
                  第 {cursor + 1} / {deck.length} 张
                </span>
                <span className={`chip ${status}`}>{STATUS_LABEL[status]}</span>
                <span className="grow" />
                <Link to={current.sectionId}>{current.sectionTitle}</Link>
              </div>

              <div
                className={`review-card ${flipped ? 'flipped' : ''}`}
                tabIndex={0}
                ref={cardRef}
                role="group"
                aria-label={flipped ? '复习卡背面' : '复习卡正面'}
                aria-live="polite"
              >
                <div className="review-side">{flipped ? '背面' : '正面'}</div>
                <div className="review-text">
                  <RichText text={flipped ? current.card.back : current.card.front} />
                </div>
                {flipped ? (
                  <div className="review-oneline">
                    <strong>一句话：</strong>
                    <RichText text={current.card.oneLine} />
                  </div>
                ) : (
                  <div className="hint">先自己回想，再翻面核对。</div>
                )}
              </div>

              <div className="review-actions no-print">
                <button onClick={goPrev} disabled={cursor === 0}>
                  上一张
                </button>
                <button className="primary" onClick={flip} aria-pressed={flipped}>
                  {flipped ? '回到正面' : '翻面'}
                </button>
                <button onClick={goNext} disabled={cursor >= deck.length - 1}>
                  下一张
                </button>
                <span className="grow" />
                <button onClick={() => grade('forget')} aria-label="忘记（快捷键 1）">
                  忘记<kbd>1</kbd>
                </button>
                <button onClick={() => grade('fuzzy')} aria-label="模糊（快捷键 2）">
                  模糊<kbd>2</kbd>
                </button>
                <button onClick={() => grade('master')} aria-label="掌握（快捷键 3）">
                  掌握<kbd>3</kbd>
                </button>
              </div>
              <p className="hint">
                快捷键：空格翻面，1 忘记 / 2 模糊 / 3 掌握；焦点在输入框或按钮上时不触发。评级后自动跳到下一张。
              </p>
            </div>
          )
        )
      ) : (
        <div className="table-scroll">
          <table className="data">
            <thead>
              <tr>
                <th>正面一句话</th>
                <th>所属小节</th>
                <th>状态</th>
                <th>上次评级</th>
                <th>下次到期日</th>
              </tr>
            </thead>
            <tbody>
              {deck.map((r) => {
                const st = states[r.card.id];
                const s = statusOf(st, now);
                return (
                  <tr key={r.card.id}>
                    <td>
                      <RichText text={r.card.oneLine} />
                    </td>
                    <td>
                      <Link to={r.sectionId}>{r.sectionTitle}</Link>
                    </td>
                    <td>
                      <span className={`chip ${s}`}>{STATUS_LABEL[s]}</span>
                    </td>
                    <td>{st?.lastGrade ? GRADE_LABEL[st.lastGrade] : '—'}</td>
                    <td className="num">{fmtDay(st?.due)}</td>
                  </tr>
                );
              })}
              {deck.length === 0 && (
                <tr>
                  <td colSpan={5}>当前筛选下没有卡片。</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
