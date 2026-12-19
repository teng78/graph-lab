import React from 'react';
import type { Graph } from '../core/graph';
import type { AlgorithmRun, Step } from '../core/steps';
import { GraphCanvas } from './GraphCanvas';
import { RichText } from './RichText';

export interface StepPlayerProps {
  run: AlgorithmRun<unknown>;
  index: number;
  onIndexChange: (i: number) => void;
  graph: Graph;
  /** 是否由外部提供画布（否则内部渲染只读画布） */
  renderCanvas?: (step: Step) => React.ReactNode;
  answeredPauses?: Record<string, { correct: boolean; chosen: number }>;
  onAnswerPause?: (pauseId: string, chosen: number, correct: boolean, step: Step) => void;
  showPseudocode?: boolean;
  showTable?: boolean;
  compact?: boolean;
}

export function StepPlayer(props: StepPlayerProps) {
  const {
    run,
    index,
    onIndexChange,
    graph,
    renderCanvas,
    answeredPauses = {},
    onAnswerPause,
    showPseudocode = true,
    showTable = true,
    compact = false,
  } = props;

  const steps = run.steps;
  const total = steps.length;
  const step = steps[Math.max(0, Math.min(total - 1, index))];
  const [playing, setPlaying] = React.useState(false);
  const [speed, setSpeed] = React.useState(900);
  const [blocked, setBlocked] = React.useState<string | null>(null);

  const pause = step?.pause;
  const pauseAnswered = pause ? answeredPauses[pause.id] : undefined;

  React.useEffect(() => {
    if (!playing) return;
    const t = window.setTimeout(() => {
      const cur = steps[index];
      if (cur?.pause && !answeredPauses[cur.pause.id]) {
        setPlaying(false);
        return;
      }
      if (index >= total - 1) {
        setPlaying(false);
        return;
      }
      onIndexChange(index + 1);
    }, speed);
    return () => window.clearTimeout(t);
  }, [playing, index, speed, total, steps, answeredPauses, onIndexChange]);

  const go = (next: number) => {
    const clamped = Math.max(0, Math.min(total - 1, next));
    if (clamped > index) {
      // 不允许跳过尚未回答的暂停提问
      for (let i = index; i < clamped; i++) {
        const p = steps[i]?.pause;
        if (p && !answeredPauses[p.id]) {
          onIndexChange(i);
          setPlaying(false);
          setBlocked('这一步有一个需要先回答的问题。');
          return;
        }
      }
    }
    setBlocked(null);
    onIndexChange(clamped);
  };

  const onKey = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.defaultPrevented || event.nativeEvent.isComposing ||
        event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    if ((event.target as Element).closest('input,textarea,select,[contenteditable=true]')) return;
    if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
    event.preventDefault();
    go(index + (event.key === 'ArrowRight' ? 1 : -1));
  };

  if (!step) return null;

  const state = step.state;

  return (
    <div className="player" onKeyDown={onKey} role="group" aria-label="算法步骤" tabIndex={0}>
      <div className="bar">
        <button onClick={() => go(0)} title="重新开始" aria-label="重新开始">
          ⏮
        </button>
        <button onClick={() => go(index - 1)} disabled={index === 0} aria-label="上一步">
          ◀ 上一步
        </button>
        <button
          className="primary"
          onClick={() => {
            if (index >= total - 1) {
              onIndexChange(0);
              setPlaying(true);
            } else setPlaying((p) => !p);
          }}
          aria-label={playing ? '暂停' : '播放'}
        >
          {playing ? '⏸ 暂停' : index >= total - 1 ? '↻ 重播' : '▶ 播放'}
        </button>
        <button onClick={() => go(index + 1)} disabled={index >= total - 1} aria-label="下一步">
          下一步 ▶
        </button>
        <input
          type="range"
          min={0}
          max={Math.max(0, total - 1)}
          value={index}
          onChange={(e) => go(Number(e.target.value))}
          aria-label="定位到任意一步"
        />
        <span className="hint" style={{ fontVariantNumeric: 'tabular-nums' }}>
          {index + 1} / {total}
        </span>
        <select value={speed} onChange={(e) => setSpeed(Number(e.target.value))} aria-label="播放速度">
          <option value={1800}>慢</option>
          <option value={900}>中</option>
          <option value={380}>快</option>
        </select>
      </div>

      {blocked && <div className="feedback" style={{ margin: '8px 10px' }}>{blocked}</div>}

      <div className="step-title">
        <RichText text={step.title} />
      </div>
      <div className="step-why">
        <RichText text={step.why} />
      </div>

      {pause && (
        <div className="pause-card">
          <div className="q">
            <RichText text={pause.question} />
          </div>
          {pause.options.map((o, i) => {
            const chosen = pauseAnswered?.chosen === i;
            const revealed = pauseAnswered !== undefined;
            return (
              <button
                key={i}
                className="opt"
                disabled={revealed}
                onClick={() => onAnswerPause?.(pause.id, i, !!o.correct, step)}
                style={
                  revealed
                    ? {
                        borderColor: o.correct ? 'var(--ok)' : chosen ? 'var(--crimson)' : undefined,
                        opacity: o.correct || chosen ? 1 : 0.55,
                      }
                    : undefined
                }
              >
                <RichText text={o.text} />
                {revealed && (o.correct ? ' ✓' : chosen ? ' ✗' : '')}
              </button>
            );
          })}
          {pauseAnswered && (
            <div className={`feedback ${pauseAnswered.correct ? 'ok' : 'bad'}`}>
              <RichText text={pause.options[pauseAnswered.chosen]?.explain ?? ''} />
              {pauseAnswered.correct && pause.onCorrect?.message ? (
                <>
                  {' '}
                  <RichText text={pause.onCorrect.message} />
                </>
              ) : null}
            </div>
          )}
        </div>
      )}

      <div className="cols">
        {renderCanvas ? (
          renderCanvas(step)
        ) : (
          <GraphCanvas
            graph={graph}
            marks={{ vertices: step.vertexMarks, edges: step.edgeMarks }}
            vertexLabels={step.vertexLabels}
            edgeLabels={step.edgeLabels}
            readOnly
            showToolbar={false}
            ariaLabel={`第 ${index + 1} 步的图`}
          />
        )}

        {showPseudocode && run.pseudocode.length > 0 && (
          <div>
            <div className="sec-title">伪代码</div>
            <pre className="code" style={{ margin: 0 }}>
              {run.pseudocode.map((line, i) => (
                <div key={i} className={`ln ${step.codeLine === i + 1 ? 'active' : ''}`}>
                  <span className="no">{i + 1}</span>
                  <span>{line}</span>
                </div>
              ))}
            </pre>
          </div>
        )}

        {state?.callStack && state.callStack.length > 0 && (
          <div>
            <div className="sec-title">调用栈（栈顶在下）</div>
            <div className="stackvis">
              {state.callStack.map((c, i) => (
                <div className="cell" key={i}>
                  DFS({c})
                </div>
              ))}
            </div>
          </div>
        )}

        {state?.stack && state.stack.length > 0 && (
          <div>
            <div className="sec-title">边栈 S（栈顶在下）</div>
            <div className="stackvis">
              {state.stack.map((c, i) => (
                <div className="cell" key={i}>
                  {c}
                </div>
              ))}
            </div>
          </div>
        )}

        {state?.queue && state.queue.length > 0 && (
          <div>
            <div className="sec-title">队列 Q（队首在左）</div>
            <div className="queuevis">
              {state.queue.map((c, i) => (
                <div className="cell" key={i}>
                  {c}
                </div>
              ))}
            </div>
          </div>
        )}

        {state?.note && (
          <div className="feedback">
            <RichText text={state.note} />
          </div>
        )}

        {showTable && state?.table && !compact && (
          <div>
            <div className="sec-title">变量表</div>
            <div className="table-scroll">
            <table className="data">
              <thead>
                <tr>
                  {state.table.headers.map((h, i) => (
                    <th key={i}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {state.table.rows.map((r) => (
                  <tr key={r.key}>
                    {r.cells.map((c, i) => (
                      <td key={i} className={c.changed ? 'changed' : undefined}>
                        {c.value}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
            </div>
          </div>
        )}

        {run.preconditions.length > 0 && !compact && (
          <details className="fold" style={{ margin: 0 }}>
            <summary>适用条件与约定</summary>
            <ul style={{ margin: '4px 0 0', paddingLeft: '1.2em' }}>
              {run.preconditions.map((p, i) => (
                <li key={i} style={{ fontSize: 13 }}>
                  <RichText text={p} />
                </li>
              ))}
            </ul>
          </details>
        )}
      </div>
    </div>
  );
}
