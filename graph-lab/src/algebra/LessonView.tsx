import React, { useState } from 'react';
import { Icon } from '../ui/Icon';
import { RichText } from '../ui/RichText';
import { chapterNames, chapterOf, cid, lessons, lookup, qid, url, weekOf } from './catalog';
import { useTJ, type Grade } from './store';
import type { Lesson, Question } from './types';
import { Lab } from './Lab';
import { ChapterSheet } from './Library';
import { parseSet } from './labs/permutations';

export const rich = (text: string) => <RichText text={text} />;
export const label = (id: string) => id + ' ' + (lookup.get(id)?.title ?? '');
export function checkAnswer(q: Question, input: string) {
  if (!q.answer || !input.trim()) return false;
  if (q.check) {
    const a = parseSet(input, q.check === 's3set');
    return !!a && a === parseSet(q.answer, q.check === 's3set');
  }
  if (q.options) return input === q.answer;
  const s = input.normalize('NFKC').trim().replace('−', '-');
  return /^[-+]?\d+$/.test(s) && Number(s) === Number(q.answer);
}
function Exercise({ id, q, i }: { id: string; q: Question; i: number }) {
  const { data, record, playing } = useTJ();
  const key = qid(id, i),
    last = playing?.question === key ? playing : data.answers[key];
  const [input, set] = useState(last?.input ?? '');
  const [sent, send] = useState(!!last);
  const [hints, reveal] = useState(0);
  const [reference, show] = useState(false);
  const submit = (ok: boolean) => {
    record(key, input, ok);
    send(true);
  };
  return (
    <section className="exercise" data-source="original" id={key}>
      <div className="head">
        <strong>
          自测 {i + 1} · {q.rubric ? '证明与自评' : q.options ? '单选' : '计算'}
        </strong>
        <small>原创</small>
      </div>
      <p className="prompt">{rich(q.prompt)}</p>
      {q.options ? (
        q.options.map((v, j) => (
          <button
            key={j}
            className={'opt ' + (input === v ? 'sel' : '')}
            aria-pressed={input === v}
            disabled={sent}
            onClick={() => set(v)}
          >
            {String.fromCharCode(65 + j)}　{rich(v)}
          </button>
        ))
      ) : q.rubric ? (
        <textarea
          aria-label="我的证明"
          rows={4}
          value={input}
          disabled={sent}
          placeholder="写下推导，或先在纸上作答。"
          onChange={(e) => set(e.target.value)}
        />
      ) : (
        <input
          type="text"
          aria-label="答案输入"
          value={input}
          disabled={sent}
          placeholder={q.check ? '集合元素用逗号隔开' : '填写整数'}
          onChange={(e) => set(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && input.trim()) submit(checkAnswer(q, input));
          }}
        />
      )}
      <div className="tj-row">
        {!sent && !q.rubric && (
          <button className="primary" disabled={!input.trim()} onClick={() => submit(checkAnswer(q, input))}>
            提交
          </button>
        )}
        {!sent && hints < q.hints.length && <button onClick={() => reveal(hints + 1)}>提示 {hints + 1}</button>}
        {!sent && q.rubric && <button onClick={() => show(!reference)}>参考证明</button>}
        {sent && (
          <button
            onClick={() => {
              send(false);
              show(false);
              set('');
              reveal(0);
            }}
          >
            重做
          </button>
        )}
      </div>
      {!sent && q.hints.slice(0, hints).map((v, j) => <p key={j}>{rich(v)}</p>)}
      {sent && last && (
        <div role="status" className={'feedback ' + (last.correct ? 'ok' : 'bad')}>
          {last.correct ? '已通过' : '已记入错题本'} · 原作答{' '}
          {q.options ? rich(last.input) : last.input || '纸上自评'}
        </div>
      )}
      {(sent || reference) && (
        <div className="tj-solution">
          <b>{q.rubric ? '参考证明' : '解析'} · 本站推导</b>
          <p>{rich(q.solution)}</p>
          {q.rubric && (
            <>
              <strong>关键得分点</strong>
              {q.rubric.map((s, j) => (
                <label key={j}>
                  <input type="checkbox" /> {rich(s)}
                </label>
              ))}
              {!sent && (
                <div className="tj-row">
                  <button onClick={() => submit(false)}>仍有疑问</button>
                  <button className="primary" onClick={() => submit(true)}>
                    自评通过
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      )}
    </section>
  );
}

export function Card({
  id,
  front,
  back,
  advance,
}: {
  id: string;
  front: string;
  back: string;
  advance?: () => void;
}) {
  const { data, grade } = useTJ();
  const [open, toggle] = useState(false);
  return (
    <div className="box tj-card" data-source="original" id={id}>
      <strong>{rich(front)}</strong>
      {open && <p>{rich(back)}</p>}
      <div className="tj-row">
        <button onClick={() => toggle(!open)}>{open ? '收起' : '翻面'}</button>
        {open &&
          (['忘记', '模糊', '掌握'] as Grade[]).map((v) => (
            <button
              key={v}
              onClick={() => {
                grade(id, v);
                toggle(false);
                advance?.();
              }}
            >
              {v}
            </button>
          ))}
        {data.cards[id] && (
          <small>
            {data.cards[id].grade} · 下次 {new Date(data.cards[id].due).toLocaleDateString()}
          </small>
        )}
      </div>
    </div>
  );
}
function Proof({ t }: { t: Lesson['theorem'] }) {
  const [mode, set] = useState(0),
    [step, next] = useState(1);
  return (
    <section className="box theorem" data-source="textbook" id="proof">
      <strong className="label">{rich(t.label)}</strong>
      <p>{rich(t.statement)}</p>
      <div className="tj-row no-print">
        {['先看思路', '逐步展开', '完整书写'].map((v, i) => (
          <button key={v} aria-pressed={mode === i} onClick={() => set(i)}>
            {v}
          </button>
        ))}
      </div>
      {mode === 0 && <p>{rich(t.idea)}</p>}
      {mode === 1 && (
        <>
          <ol>
            {t.steps.slice(0, step).map(([text, basis], i) => (
              <li key={i}>
                {rich(text)}
                <div className="tj-basis">依据 · {rich(basis)}</div>
              </li>
            ))}
          </ol>
          <div className="tj-row">
            <button disabled={step === 1} onClick={() => next(step - 1)}>
              上一步
            </button>
            {step} / {t.steps.length}
            <button disabled={step === t.steps.length} onClick={() => next(step + 1)}>
              下一步
            </button>
          </div>
        </>
      )}
      <p className={mode === 2 ? '' : 'tj-print'}>
        <b>证明　</b>
        {rich(t.full)}
      </p>
      <div className="tj-caution">
        <b>检查条件　</b>
        {rich(t.necessity)}
      </div>
    </section>
  );
}

export function LessonView({ lesson: l }: { lesson: Lesson }) {
  const { data, update } = useTJ();
  const { id, algorithm: a } = l,
    chapter = chapterOf(id),
    i = lessons.indexOf(l);
  const done = data.completed.includes(id),
    saved = data.bookmarks.includes(id);
  const toggle = (list: string[]) => (list.includes(id) ? list.filter((x) => x !== id) : [...list, id]);
  return (
    <article className="prose tj-lesson">
      <header className="section-head">
        <div className="section-crumb">
          {weekOf(id).id}　·　第 {chapter} 章 {chapterNames[chapter]} <Icon name="arrow" size={14} />
          {id}
          <span className="book-page">合订本第 {l.pages[0] - 4} 页</span>
        </div>
        <div className="heading-row">
          <h1>{l.title}</h1>
          <div className="read-actions no-print">
            <button aria-pressed={done} onClick={() => update({ completed: toggle(data.completed) })}>
              <Icon name="done" />
              {done ? '已完成' : '标记完成'}
            </button>
            <button
              aria-pressed={saved}
              aria-label={saved ? '取消收藏' : '收藏本节'}
              onClick={() => update({ bookmarks: toggle(data.bookmarks) })}
            >
              <Icon name="mark" />
            </button>
          </div>
        </div>
        <div className="meta">
          {[
            ['lab-' + id, '互动实验'],
            ['quiz', l.questions.length + ' 道自测'],
            ['cards', l.cards.length + ' 张复习卡'],
            ['source', '教材定位'],
          ].map(([anchor, v], j) => (
            <a key={anchor} href={url(id, anchor)}>
              <Icon name={(['lab', 'exercise', 'cards', 'book'] as const)[j]} size={16} />
              {v}
            </a>
          ))}
        </div>
      </header>
      <h3 id="guess">{rich(l.guess)}</h3>
      <p>{rich(l.intuition)}</p>
      {id === '6.1' && <Lab id={id} />}
      <div className="callout tip" data-source="supplement" id="tips">
        <div className="title">考点速览</div>
        <ul>
          {l.tips.map((s, i) => (
            <li key={i}>{rich(s)}</li>
          ))}
        </ul>
      </div>
      <h3 id="definitions">定义与记号</h3>
      {l.definitions.map(([term, text], i) => (
        <section key={i} className="box" data-source="textbook">
          <strong className="label">{rich(term)}</strong>
          <p>{rich(text)}</p>
        </section>
      ))}
      <Proof t={l.theorem} />
      {l.more?.map(([term, text], i) => (
        <React.Fragment key={i}>
          <h4>{rich(term)}</h4>
          <p>{rich(text)}</p>
        </React.Fragment>
      ))}
      <section className="box" data-source="original" id="example">
        <strong className="label">原创例题</strong>
        <p>{rich(l.example[0])}</p>
        <p>
          <b>解　</b>
          {rich(l.example[1])}
        </p>
      </section>
      <details className="fold" data-source="supplement" id="method">
        <summary>算法与 Python · {rich(a.name)}</summary>
        <p>
          <small>本站补充 · 算法与代码</small>
        </p>
        <p>{rich(a.io)}</p>
        <p>前提　{rich(a.pre)}</p>
        <p>不变量　{rich(a.invariant)}</p>
        <pre>{a.pseudo}</pre>
        <p>正确性　{rich(a.proof)}</p>
        <p>时间与空间　{rich(a.cost)}</p>
        <pre>{a.python}</pre>
      </details>
      {id !== '6.1' && <Lab id={id} />}
      <h3 id="quiz">原创自测</h3>
      {l.questions.map((q, i) => (
        <Exercise key={i} q={q} id={id} i={i} />
      ))}
      <h3 id="cards">复习卡</h3>
      {l.cards.map(([front, back], i) => (
        <Card key={i} front={front} back={back} id={cid(id, i)} />
      ))}
      <div className="tj-source" id="source">
        <b>教材定位 · TJ §{id}</b>　合订本 PDF {l.pages.join('–')}，英文 PDF {l.english.join('–')}。
        <p>{rich(l.refs)}</p>定义和定理依教材整理，中文推导、算法与实验为本站补充。
        <a href={url('sources')}>署名与许可</a>
      </div>
      <ChapterSheet l={l} />
      {weekOf(lessons[i + 1]?.id ?? '') !== weekOf(id) && (
        <a className="tj-start" href={url('review/' + weekOf(id).id)}>
          {weekOf(id).id} 复习页 →
        </a>
      )}
      <nav className="secnav no-print">
        {i ? <a href={url(lessons[i - 1].id)}>← {label(lessons[i - 1].id)}</a> : <span />}
        {lessons[i + 1] && <a href={url(lessons[i + 1].id)}>{label(lessons[i + 1].id)} →</a>}
      </nav>
    </article>
  );
}
