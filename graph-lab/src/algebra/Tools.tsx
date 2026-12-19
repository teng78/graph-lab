import { Home } from './Home';
import React, { useState } from 'react';
import { Icon } from '../ui/Icon';
import { navigate } from '../ui/Router';
import { book, cards, labId, lessons, lookup, questions, url, weeks, weekOf } from './catalog';
import { Backup, Deck, Progress } from './RecordsTools';
import { Library, Review, Sources } from './Library';
import { label, rich } from './LessonView';
import type { Lesson } from './types';
import { useTJ } from './store';

export function lessonLinks(l: Lesson) {
  const before = l.requires.filter((x) => lookup.has(x)),
    after = lessons.filter((x) => x.requires.includes(l.id)).map((x) => x.id);
  const links = (ids: string[]) =>
    ids.map((id) => (
      <div key={id}>
        <a href={url(id)}>{label(id)}</a>
      </div>
    ));
  return (
    <div className="rail-links">
      {before.length > 0 && <>先修{links(before)}</>}
      {after.length > 0 && <>后续{links(after)}</>}
    </div>
  );
}
export function Search() {
  const [q, set] = useState(''),
    [active, select] = useState(0);
  const { data } = useTJ();
  const query = q.trim().toLowerCase();
  const hits = !query
    ? []
    : [
        ...lessons.map((l) => ({
          label: label(l.id),
          key: l.id,
          text: [
            l.id,
            l.title,
            l.refs,
            l.tips,
            l.definitions,
            l.theorem,
            l.more,
            l.example,
            l.algorithm.name,
            l.guess,
            l.intuition,
          ],
        })),
        ...questions.map(({ id, q, lesson }) => ({
          label: '自测 · ' + id.slice(9) + '　' + q.prompt,
          key: lesson + '#' + id,
          text: [id, q.prompt, q.hints, q.solution],
        })),
        ...cards.map((c) => ({
          label: '卡片 · ' + c.lesson + '　' + c.front,
          key: c.lesson + '#' + c.id,
          text: [c.front, c.back],
        })),
        ...Object.entries(data.notes)
          .filter(([, note]) => note.trim())
          .map(([id, note]) => ({ label: '笔记 · ' + label(id), key: id, text: [note] })),
        ...book.map(([s, n, , concept]) => ({
          label: '教材 · ' + s + '.' + n + '　' + concept,
          key: 'exercises#' + s + '.' + n,
          text: [s + '.' + n, concept],
        })),
      ]
        .filter((item) => JSON.stringify(item.text).toLowerCase().includes(query))
        .slice(0, 50);
  React.useEffect(() => {
    document.querySelector('.tj-search .selected')?.scrollIntoView({ block: 'nearest' });
  }, [active]);
  return (
    <div
      className="search-box tj-search"
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) set('');
      }}
    >
      <Icon name="search" size={17} />
      <input
        type="search"
        aria-label="搜索抽象代数"
        placeholder="搜索本课…"
        value={q}
        onChange={(e) => {
          set(e.target.value);
          select(0);
        }}
        onKeyDown={(e) => {
          if (e.nativeEvent.isComposing) return;
          if (e.key === 'Escape') set('');
          if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
            e.preventDefault();
            select(Math.max(0, Math.min(hits.length - 1, active + (e.key === 'ArrowDown' ? 1 : -1))));
          }
          if (e.key === 'Enter' && hits[active]) {
            navigate('algebra/' + hits[active].key);
            set('');
          }
        }}
      />
      <kbd>/</kbd>
      {q.trim() && (
        <div className="search-panel">
          {!hits.length
            ? '本课没有匹配项'
            : hits.map((l, i) => (
                <a
                  key={i}
                  href={url(l.key)}
                  className={'search-hit ' + (active === i ? 'selected' : '')}
                  onClick={() => set('')}
                >
                  {rich(l.label)}
                </a>
              ))}
        </div>
      )}
    </div>
  );
}
export function Mistakes({ filter = '' }: { filter?: string }) {
  const { data, update, replay } = useTJ();
  const results = data.wrong.filter((m) => {
    const id = questions.find((q) => q.id === m.question)!.lesson;
    return !filter || filter === id || filter === weekOf(id).id;
  });
  return (
    <>
      {filter && (
        <div className="tj-row">
          <b>{lookup.has(filter) ? label(filter) : filter}</b>
          <a href={url('wrong')}>所有错题</a>
        </div>
      )}
      {!results.length && <p>还没有错题。</p>}
      {results.map((m, i) => {
        const { lesson, q } = questions.find((q) => q.id === m.question)!;
        return (
          <div className="tool-card" key={i}>
            <a href={url(lesson, m.question)}>{label(lesson)}</a>　{m.resolved ? '已掌握' : '待复习'}
            <small>
              {' '}
              · 自测 {m.question.split('-').at(-1)} · {new Date(m.at).toLocaleString()}
            </small>
            <p>{rich(q.prompt)}</p>
            <p>原作答　{q.options ? rich(m.input) : m.input || '纸上自评'}</p>
            <details className="fold">
              <summary>查看解析</summary>
              {rich(q.solution)}
            </details>
            <div className="tj-row">
              <button
                className="primary"
                onClick={() => {
                  replay(m);
                  navigate('algebra/' + lesson, labId(lesson));
                }}
              >
                回到出错那一步
              </button>
              <button
                onClick={() =>
                  update({ wrong: data.wrong.map((v) => (v === m ? { ...v, resolved: !v.resolved } : v)) })
                }
              >
                {m.resolved ? '重新复习' : '标记已掌握'}
              </button>
            </div>
          </div>
        );
      })}
    </>
  );
}
export function Tools({ path, title, filter }: { path: string; title: string; filter: string }) {
  if (weeks.some((w) => path === 'review/' + w.id))
    return (
      <div className="tool-page">
        <Review id={path.slice(7)} />
      </div>
    );
  if (!path) return <Home />;
  return (
    <div className="tool-page">
      <header className="section-head">
        <h1>{title}</h1>
      </header>
      {path === 'wrong' && <Mistakes filter={filter} />}
      {path === 'backup' && <Backup />}
      {path === 'cards' && <Deck />}
      {path === 'progress' && <Progress />}
      {path === 'sources' && <Sources />}
      {path === 'exercises' && <Library key={filter} filter={filter} />}
      {path === 'map' && (
        <>
          <p>从当前小节向前检查先修概念，向后查看哪些证明会用到它。</p>
          {lessons.map((l) => (
            <div className="tj-item tj-links" key={l.id}>
              <div>
                {l.requires.map((x) => (
                  <a href={url(x)} key={x}>
                    {label(x)}
                  </a>
                ))}
              </div>
              <b>→</b>
              <a className="tj-node" href={url(l.id)}>
                {label(l.id)}
              </a>
              <b>→</b>
              <div>
                {lessons
                  .filter((x) => x.requires.includes(l.id))
                  .map((x) => (
                    <a href={url(x.id)} key={x.id}>
                      {label(x.id)}
                    </a>
                  ))}
              </div>
            </div>
          ))}
        </>
      )}
      {!['wrong', 'backup', 'cards', 'progress', 'sources', 'map', 'exercises'].includes(path) && (
        <p>
          没有找到这一页。<a href={url()}>返回课程目录</a>
        </p>
      )}
    </div>
  );
}
