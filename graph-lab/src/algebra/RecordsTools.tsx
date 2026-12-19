import { useState } from 'react';
import { buildAnkiTsv } from '../ui/AnkiExport';
import { cards, cid, labId, lessons, qid, url, weekOf, weeks } from './catalog';
import { Card, label } from './LessonView';
import { useTJ, validate, type Records } from './store';

function download(name: string, text: string, mime: string) {
  const a = document.createElement('a');
  a.download = name;
  a.href = URL.createObjectURL(new Blob([text], { type: mime + ';charset=utf-8' }));
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
export function Backup() {
  const { data, update } = useTJ();
  const [text, set] = useState(''),
    [pending, preview] = useState<Records>(),
    [error, fail] = useState(''),
    [ok, notice] = useState('');
  const change = (v: string) => {
    set(v);
    preview(undefined);
    fail('');
    notice('');
  };
  const check = (v: string) => {
    change(v);
    try {
      preview(validate(JSON.parse(v)));
    } catch (e) {
      fail(e instanceof SyntaxError ? '无法读取 JSON，请检查备份文件。' : String((e as Error).message));
    }
  };
  const summary = (d: Records) =>
    '已完成 ' +
    d.completed.length +
    ' 节 · 笔记 ' +
    Object.values(d.notes).filter(Boolean).length +
    ' 篇 · 收藏 ' +
    d.bookmarks.length +
    ' 节 · 自测 ' +
    Object.keys(d.answers).length +
    ' 题 · 错题 ' +
    d.wrong.length +
    ' 条 · 卡片 ' +
    Object.keys(d.cards).length +
    ' 张 · 实验 ' +
    Object.keys(d.labs).length +
    ' 项';
  return (
    <>
      <section className="tool-card">
        <h2>抽象代数 · 本地记录</h2>
        <p>{summary(data)}</p>
        <p>只保存在当前浏览器。备份包含复习计划、实验操作历史与错题快照。</p>
        <button
          className="primary"
          onClick={() => download('tj-algebra-v1.json', JSON.stringify(data, null, 2), 'application/json')}
        >
          导出抽象代数备份
        </button>
      </section>
      <section className="tool-card">
        <h2>恢复本课记录</h2>
        <label>
          选择 JSON 文件　
          <input
            type="file"
            accept=".json,application/json"
            onChange={async (e) => {
              const file = e.target.files?.[0];
              e.target.value = '';
              if (!file) return;
              try {
                check(await file.text());
              } catch {
                change('');
                fail('文件读取失败，请重新选择。');
              }
            }}
          />
        </label>
        <p>
          <textarea
            aria-label="粘贴备份 JSON"
            placeholder="也可以在这里粘贴备份 JSON"
            rows={6}
            value={text}
            onChange={(e) => change(e.target.value)}
          />
        </p>
        <button onClick={() => check(text)}>校验并预览</button>
        {error && <p role="alert">{error}</p>}
        {ok && <p role="status">{ok}</p>}
        {pending && (
          <>
            <p>{summary(pending)}</p>
            将覆盖本浏览器中抽象代数的学习记录。可先导出当前备份。
            <div className="tj-row">
              <button
                className="primary"
                onClick={() => {
                  update(pending);
                  change('');
                  notice('已恢复抽象代数备份。');
                }}
              >
                确认恢复本课
              </button>
              <button onClick={() => change('')}>取消</button>
            </div>
          </>
        )}
      </section>
    </>
  );
}
export function Progress() {
  const { data: d } = useTJ();
  return (
    <>
      <h2>
        已完成 {d.completed.length} / {lessons.length} 节
      </h2>
      <progress max={lessons.length} value={d.completed.length} aria-label="学习进度" />
      <p className="hint">只统计你手动标记完成的正文小节。自测按最近一次提交计算。</p>
      <section className="tool-card">
        <h2>我的收藏与笔记</h2>
        {!d.bookmarks.length && !Object.values(d.notes).some(Boolean) && '在本节标题旁收藏，或在右栏记录笔记。'}
        {lessons
          .filter((l) => d.bookmarks.includes(l.id) || d.notes[l.id])
          .map((l) => (
            <div key={l.id}>
              <a href={url(l.id)}>{label(l.id)}</a> {d.bookmarks.includes(l.id) && ' · 已收藏'}
              {d.notes[l.id] && <p style={{ whiteSpace: 'pre-wrap' }}>{d.notes[l.id]}</p>}
            </div>
          ))}
      </section>
      <div className="table-scroll tj-progress">
        <table className="data">
          <thead>
            <tr>
              <th>课次</th>
              <th>小节</th>
              <th>完成</th>
              <th>实验</th>
              <th>自测通过 / 已答</th>
              <th>已复习</th>
              <th>待解决</th>
            </tr>
          </thead>
          <tbody>
            {lessons.map((l) => {
              const attempts = l.questions.map((_, i) => d.answers[qid(l.id, i)]).filter(Boolean);
              return (
                <tr key={l.id}>
                  <td>{weekOf(l.id).id}</td>
                  <td>
                    <a href={url(l.id)}>{label(l.id)}</a>
                  </td>
                  <td>{d.completed.includes(l.id) ? '✓' : '—'}</td>
                  <td>
                    <a href={url(l.id, labId(l.id))}>{d.labs[labId(l.id)] ? '已操作' : '开始'}</a>
                  </td>
                  <td>
                    <a href={url(l.id, 'quiz')}>
                      {attempts.filter((a) => a.correct).length} / {attempts.length}
                    </a>
                  </td>
                  <td>
                    <a href={url(l.id, 'cards')}>{l.cards.filter((_, i) => d.cards[cid(l.id, i)]).length} 张</a>
                  </td>
                  <td>
                    <a href={url('wrong', l.id)}>
                      {d.wrong.filter((w) => w.question.startsWith('question-' + l.id + '-') && !w.resolved).length}{' '}
                      条
                    </a>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </>
  );
}

export function Deck() {
  const { data } = useTJ();
  const [week, choose] = useState('');
  const [due, onlyDue] = useState(true);
  const [pos, move] = useState(0);
  const filtered = cards.filter((c) => !week || weekOf(c.lesson).id === week);
  const stack = filtered.filter((c) => !due || !data.cards[c.id] || data.cards[c.id].due <= Date.now());
  const i = pos % Math.max(1, stack.length);
  const card = stack[i];
  const exportCards = () =>
    download(
      'tj-algebra' + (week ? '-' + week : '') + '.tsv',
      buildAnkiTsv(
        filtered.map((c) => ({
          front: c.front,
          back: c.back,
          oneLine: label(c.lesson),
          tags: ['tj-algebra', c.lesson],
        })),
      ),
      'text/tab-separated-values',
    );
  return (
    <>
      <div className="tj-row">
        <select
          aria-label="复习课次"
          value={week}
          onChange={(e) => {
            choose(e.target.value);
            move(0);
          }}
        >
          <option value="">全部课次</option>
          {weeks.map((w) => (
            <option key={w.id}>{w.id}</option>
          ))}
        </select>
        <label>
          <input
            type="checkbox"
            checked={due}
            onChange={(e) => {
              onlyDue(e.target.checked);
              move(0);
            }}
          />{' '}
          只看新卡和到期卡
        </label>
        <button onClick={exportCards}>导出 Anki · {filtered.length} 张</button>
      </div>
      {card ? (
        <section className="tool-card">
          <a href={url(card.lesson, card.id)}>{label(card.lesson)}</a>　{i + 1} / {stack.length}
          <Card
            key={card.id}
            id={card.id}
            front={card.front}
            back={card.back}
            advance={() => {
              if (!due) move(i + 1);
            }}
          />
          <div className="tj-row">
            <button onClick={() => move((i + stack.length - 1) % stack.length)}>上一张</button>
            <button onClick={() => move(i + 1)}>下一张</button>
          </div>
        </section>
      ) : (
        <p>本轮复习已完成。取消上方筛选可查看全部卡片。</p>
      )}
      <p className="hint">
        忘记后约 5 小时重温，模糊的卡片明天再看。掌握后从 2 天开始逐次延长间隔。导出包含所选课次全部卡片。
      </p>
    </>
  );
}
