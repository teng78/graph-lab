import React from 'react';
import type { Card, Exercise } from '../content/types';
import { RichText } from './RichText';
import { FigureView } from './FigureView';
import { useProgress } from '../store/progress';
import { getValidator } from '../labs/validators';
import { specToGraph } from '../content/spec';

const KIND_LABEL: Record<Exercise['kind'], string> = {
  understand: '理解',
  derive: '推演',
  transfer: '迁移',
  proof: '证明',
};

export function ExerciseView({ ex, sectionId }: { ex: Exercise; sectionId: string }) {
  const recordAnswer = useProgress((s) => s.recordAnswer);
  const addWrong = useProgress((s) => s.addWrong);
  const answers = useProgress((s) => s.answers);
  const [chosen, setChosen] = React.useState<string[]>([]);
  const [text, setText] = React.useState('');
  const [submitted, setSubmitted] = React.useState(false);
  const [result, setResult] = React.useState<{ ok: boolean; reason: string } | null>(null);
  const [hintLevel, setHintLevel] = React.useState(0);
  const [showSolution, setShowSolution] = React.useState(false);
  const [selfChecks, setSelfChecks] = React.useState<boolean[]>([]);

  const prev = answers.find((a) => a.exerciseId === ex.id);
  const graph = React.useMemo(() => (ex.graph ? specToGraph(ex.graph) : null), [ex.graph]);

  const isChoice = !!ex.options && ex.options.length > 0;

  const submit = () => {
    let ok = false;
    let reason = '';
    if (isChoice) {
      const correct = ex.options!.filter((o) => o.correct).map((o) => o.text);
      ok = correct.length === chosen.length && correct.every((c) => chosen.includes(c));
      const picked = ex.options!.filter((o) => chosen.includes(o.text));
      const explain = picked.map((o) => o.explain).join(' ');
      reason = ok ? `正确。${explain}` : `不正确。${explain}`;
    } else if (ex.validator) {
      const v = getValidator(ex.validator);
      if (!v || !graph) {
        setResult({ ok: false, reason: '本题的判定器不可用，请对照参考解答自评。' });
        setSubmitted(true);
        return;
      }
      const r = v(graph, text, ex.validatorParams);
      ok = r.ok;
      reason = r.reason;
    } else {
      setResult({ ok: false, reason: '这是一道需要自评的题目：请展开参考解答后逐条对照自评要点。' });
      setSubmitted(true);
      setShowSolution(true);
      return;
    }
    setResult({ ok, reason });
    setSubmitted(true);
    recordAnswer({ exerciseId: ex.id, sectionId, correct: ok, chosen: isChoice ? chosen : [text] });
    if (!ok) {
      addWrong({
        id: ex.id,
        sectionId,
        kind: 'exercise',
        prompt: ex.prompt,
        chosen: isChoice ? chosen : [text],
        correctAnswer: isChoice
          ? ex.options!.filter((o) => o.correct).map((o) => o.text).join(' / ')
          : ex.answer ?? '见参考解答',
        graph: graph
          ? {
              version: 1,
              directed: graph.directed,
              vertices: graph.vertices.map((v) => ({ id: v.id, label: v.label, x: v.x, y: v.y })),
              edges: graph.edges.map((e) => ({ id: e.id, u: e.u, v: e.v, w: e.w })),
            }
          : undefined,
        wrongType: ex.kind === 'understand' ? 'concept' : ex.kind === 'derive' ? 'compute' : 'unknown',
      });
    }
  };

  return (
    <div className="exercise" id={ex.id}>
      <div className="head">
        <span className="chip">{KIND_LABEL[ex.kind]}</span>
        <span className="chip">难度 {'★'.repeat(ex.level)}</span>
        {ex.source.tag === 'original' && <span className="src-tag original">原创练习</span>}
        {ex.source.tag === 'textbook' && (
          <span className="src-tag textbook">
            教材{ex.source.bookRef ? ` ${ex.source.bookRef}` : ''}
            {ex.source.page ? ` · p.${ex.source.page}` : ''}
          </span>
        )}
        {prev && <span className="chip">{prev.correct ? '上次答对' : '上次答错'}</span>}
      </div>
      <div className="prompt">
        <RichText text={ex.prompt} />
      </div>
      {ex.graph && <FigureView spec={ex.graph} height={300} />}

      {isChoice ? (
        <div>
          {ex.options!.map((o, i) => {
            const sel = chosen.includes(o.text);
            const revealed = submitted;
            const isRight = !!o.correct;
            return (
              <button
                key={i}
                className={`opt ${sel ? 'sel' : ''} ${revealed && isRight ? 'right' : ''} ${
                  revealed && sel && !isRight ? 'wrong' : ''
                }`}
                onClick={() => {
                  if (submitted) return;
                  if (ex.multi) setChosen((c) => (c.includes(o.text) ? c.filter((x) => x !== o.text) : [...c, o.text]));
                  else setChosen([o.text]);
                }}
              >
                <RichText text={o.text} />
              </button>
            );
          })}
          {ex.multi && <div className="hint">可多选。</div>}
        </div>
      ) : ex.validator ? (
        <div>
          <textarea
            rows={2}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="在此输入答案，例如：3 5 或 5-6"
            aria-label="答案输入"
          />
        </div>
      ) : null}

      <div className="row" style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 10 }}>
        {!submitted && (isChoice || ex.validator) && (
          <button className="primary" onClick={submit} disabled={isChoice ? chosen.length === 0 : text.trim() === ''}>
            提交
          </button>
        )}
        {submitted && (
          <button
            onClick={() => {
              setSubmitted(false);
              setResult(null);
              setChosen([]);
              setText('');
            }}
          >
            重做
          </button>
        )}
        {ex.hints.length > 0 && hintLevel < ex.hints.length && (
          <button onClick={() => setHintLevel((h) => h + 1)}>提示 {hintLevel + 1}/{ex.hints.length}</button>
        )}
        <button onClick={() => setShowSolution((s) => !s)}>{showSolution ? '收起参考解答' : '参考解答'}</button>
      </div>

      {hintLevel > 0 && (
        <div className="callout tip">
          <div className="title">提示</div>
          {ex.hints.slice(0, hintLevel).map((h, i) => (
            <div key={i} style={{ marginBottom: 4 }}>
              <strong>提示 {i + 1}：</strong>
              <RichText text={h} />
            </div>
          ))}
        </div>
      )}

      {result && (
        <div className={`feedback ${result.ok ? 'ok' : 'bad'}`}>
          <RichText text={result.reason} />
        </div>
      )}

      {showSolution && (
        <div className="callout intuition">
          <div className="title">参考解答</div>
          <RichText text={ex.solution} />
          {ex.selfCheck && ex.selfCheck.length > 0 && (
            <div style={{ marginTop: 8 }}>
              <div className="title" style={{ fontSize: 12.5 }}>
                自评要点（逐条勾选）
              </div>
              {ex.selfCheck.map((c, i) => (
                <label key={i} style={{ display: 'block', fontSize: 14, marginTop: 4 }}>
                  <input
                    type="checkbox"
                    checked={!!selfChecks[i]}
                    onChange={(e) => setSelfChecks((s) => ({ ...s, [i]: e.target.checked }))}
                  />{' '}
                  <RichText text={c} />
                </label>
              ))}
              <div className="hint" style={{ marginTop: 6 }}>
                证明题按自评给分，不做关键词自动判对。
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export function CardsView({ cards, sectionId }: { cards: Card[]; sectionId: string }) {
  const cardsState = useProgress((s) => s.cards);
  const gradeCard = useProgress((s) => s.gradeCard);
  const [flipped, setFlipped] = React.useState<Record<string, boolean>>({});

  return (
    <div className="cardgrid">
      {cards.map((c) => {
        const isBack = !!flipped[c.id];
        const st = cardsState[c.id];
        const due = st ? new Date(st.due).toLocaleDateString('zh-CN') : '未学习';
        return (
          <div key={c.id}>
            <button
              className={`flipcard ${isBack ? 'back' : ''}`}
              onClick={() => setFlipped((f) => ({ ...f, [c.id]: !f[c.id] }))}
              aria-pressed={isBack}
            >
              <span className="side">{isBack ? '背面' : '正面'} · 点击翻面</span>
              <span>
                <RichText text={isBack ? c.back : c.front} />
              </span>
              {isBack && (
                <span style={{ fontSize: 13.5, color: 'var(--ink-2)' }}>
                  <strong>一句话：</strong>
                  <RichText text={c.oneLine} />
                </span>
              )}
            </button>
            <div className="row" style={{ display: 'flex', gap: 5, marginTop: 6, flexWrap: 'wrap' }}>
              <button onClick={() => gradeCard(c.id, 'forget')} title="完全想不起来">
                忘记
              </button>
              <button onClick={() => gradeCard(c.id, 'fuzzy')} title="有点模糊">
                模糊
              </button>
              <button onClick={() => gradeCard(c.id, 'master')} title="已经掌握">
                掌握
              </button>
              <span className="hint" style={{ marginLeft: 'auto' }}>
                下次复习：{due}
              </span>
            </div>
            <div className="hint" style={{ fontSize: 12 }}>
              卡片 {c.id} · {sectionId}
            </div>
          </div>
        );
      })}
    </div>
  );
}
