import React from 'react';
import type { Card, Exercise } from '../content/types';
import { ReadingParagraphs, RichText } from './RichText';
import { FigureView } from './FigureView';
import { useProgress } from '../store/progress';
import { gradeObjective } from '../core/exam';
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
  const prev = answers.find((a) => a.exerciseId === ex.id);
  const [selfChecks, setSelfChecks] = React.useState<boolean[]>(() =>
    ex.selfCheck?.map(item => prev?.chosen.includes(item) ?? false) ?? []);
  const graph = React.useMemo(() => (ex.graph ? specToGraph(ex.graph) : null), [ex.graph]);

  const isChoice = !!ex.options && ex.options.length > 0;

  const selfGraded = !isChoice && !ex.validator;
  const saveAssessment = (correct: boolean) => {
    const checked = ex.selfCheck?.filter((_, i) => selfChecks[i]) ?? [];
    recordAnswer({ exerciseId: ex.id, sectionId, correct, chosen: checked });
    setResult({ ok: correct, reason: correct ? '已保存自评，计为通过。' : '已记为需要复习，重新核对后可以修改自评。' });
  };

  const submit = () => {
    const input = isChoice ? chosen : [text];
    const { correct: ok, reason, gradable } = gradeObjective({ exercise: ex }, input);
    setResult({ ok, reason });
    setSubmitted(true);
    if (!gradable) {
      setShowSolution(true);
      return;
    }
    recordAnswer({ exerciseId: ex.id, sectionId, correct: ok, chosen: input });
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
        {prev && <span className="chip">{selfGraded ? (prev.correct ? '上次自评通过' : '上次自评需复习') : prev.correct ? '上次答对' : '上次答错'}</span>}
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
                aria-pressed={sel}
                disabled={submitted}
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
            readOnly={submitted}
            placeholder={ex.validator === 'number' ? '输入数值' : '输入答案，例如 3 5 或 5-6'}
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
            <div className="reading-paragraph" key={i} style={{ marginBottom: 4 }}>
              <strong>提示 {i + 1}：</strong>
              <RichText text={h} />
            </div>
          ))}
        </div>
      )}

      {result && (
        <div role="status" className={`feedback ${result.ok ? 'ok' : 'bad'}`}>
          <RichText text={result.reason} />
        </div>
      )}

      {showSolution && (
        <div className="callout intuition">
          <div className="title">参考解答</div>
          <ReadingParagraphs text={ex.solution} />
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
                对照你的证明，勾出已经写清楚的步骤。
              </div>
            </div>
          )}
          {selfGraded && (
            <div className="assessment">
              <p>请对照解答自行判断。自评会保存在此浏览器，并计入练习进度。</p>
              <button type="button" onClick={() => saveAssessment(true)}>自评通过</button>{' '}
              <button type="button" onClick={() => saveAssessment(false)}>需要复习</button>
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
    <div className="cardgrid" data-section={sectionId}>
      {cards.map((c) => {
        const isBack = !!flipped[c.id];
        const st = cardsState[c.id];
        const due = st ? new Date(st.due).toLocaleDateString('zh-CN') : '未学习';
        return (
          <div key={c.id} id={c.id}>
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
                  <strong>要点　</strong>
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
          </div>
        );
      })}
    </div>
  );
}
