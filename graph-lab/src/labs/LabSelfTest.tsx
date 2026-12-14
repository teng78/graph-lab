// 「自测并复习」：换一张图考一次；错题记录当时的图、起点和所选答案，可一键回到出错现场；附可翻面复习卡。
import React from 'react';
import type { EdgeId, Graph, VertexId } from '../core/graph';
import { bruteForceBridges, bruteForceCutVertices } from '../core/algorithms/dfs';
import { GraphCanvas } from '../ui/GraphCanvas';
import { specToGraph } from '../content/spec';
import type { LabProps } from './LabView';
import type { MarkRole } from '../core/steps';
import { useProgress } from '../store/progress';
import { requestRestore } from './restore';
import { RichText } from '../ui/RichText';
import { LabHead } from './LabHead';

interface Quiz {
  graph: import('../content/types').GraphSpec;
  start: string;
  ask: 'cut-vertices' | 'bridges';
  prompt: string;
}

interface CardSpec {
  front: string;
  back: string;
  oneLine: string;
}

export function LabSelfTest({ spec, sectionId }: LabProps) {
  const quiz = spec.params?.quiz as Quiz;
  const card = spec.params?.card as CardSpec | undefined;
  const base = React.useMemo(() => specToGraph(quiz.graph), [quiz.graph]);
  const [target, setTarget] = React.useState<'vertex' | 'edge'>(quiz.ask === 'bridges' ? 'edge' : 'vertex');
  const [sel, setSel] = React.useState<Set<string>>(new Set());
  const [submitted, setSubmitted] = React.useState(false);
  const [flipped, setFlipped] = React.useState(false);
  const wrong = useProgress((s) => s.wrong);
  const addWrong = useProgress((s) => s.addWrong);
  const recordAnswer = useProgress((s) => s.recordAnswer);

  const labelOf = React.useMemo(() => new Map(base.vertices.map((v) => [v.id, v.label] as const)), [base]);
  const name = (id: string) => labelOf.get(id) ?? id;
  const edgeName = (id: EdgeId) => {
    const e = base.edges.find((x) => x.id === id);
    return e ? `${name(e.u)}–${name(e.v)}` : id;
  };

  const truth = React.useMemo(
    () =>
      target === 'vertex'
        ? new Set(bruteForceCutVertices(base).map(name))
        : new Set(bruteForceBridges(base).map(edgeName)),
    [base, target],
  );

  const got = new Set(target === 'vertex' ? [...sel].map(name) : [...sel].map(edgeName));
  const missing = [...truth].filter((x) => !got.has(x));
  const extra = [...got].filter((x) => !truth.has(x));
  const ok = missing.length === 0 && extra.length === 0;

  const myWrong = wrong.filter((w) => w.labId === spec.id || w.id.startsWith(spec.id));

  const submit = () => {
    setSubmitted(true);
    recordAnswer({ exerciseId: `${spec.id}-quiz`, sectionId, correct: ok, chosen: [...got] });
    if (!ok) {
      addWrong({
        id: `${spec.id}-quiz`,
        sectionId,
        kind: 'lab',
        labId: spec.id,
        prompt: quiz.prompt,
        chosen: [...got],
        correctAnswer: [...truth].join('、') || '无',
        graph: {
          version: 1,
          directed: base.directed,
          vertices: base.vertices.map((v) => ({ id: v.id, label: v.label, x: v.x, y: v.y })),
          edges: base.edges.map((e) => ({ id: e.id, u: e.u, v: e.v, w: e.w })),
        },
        start: quiz.start,
        wrongType: 'concept',
      });
    }
  };

  const marks = React.useMemo(() => {
    const vertices: Record<string, MarkRole[]> = {};
    const edges: Record<string, MarkRole[]> = {};
    for (const id of sel) {
      if (target === 'vertex') vertices[id] = ['path'];
      else edges[id] = ['path'];
    }
    return { vertices, edges };
  }, [sel, target]);

  return (
    <div>
      <LabHead spec={spec} />
      <div className="q">
        <RichText text={quiz.prompt} />
      </div>

      <div className="row" style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
        <button
          className={target === 'vertex' ? 'active' : ''}
          onClick={() => { setTarget('vertex'); setSel(new Set()); setSubmitted(false); }}
        >
          选割点
        </button>
        <button
          className={target === 'edge' ? 'active' : ''}
          onClick={() => { setTarget('edge'); setSel(new Set()); setSubmitted(false); }}
        >
          选割边
        </button>
        <span className="hint">起点为 {quiz.start}（本题只看图结构，与起点无关）。</span>
      </div>

      <GraphCanvas
        graph={base}
        marks={marks}
        readOnly={false}
        showToolbar={false}
        onVertexClick={(id) => {
          if (submitted) return;
          if (target === 'vertex')
            setSel((s) => {
              const n = new Set(s);
              n.has(id) ? n.delete(id) : n.add(id);
              return n;
            });
        }}
        onEdgeClick={(id) => {
          if (submitted) return;
          if (target === 'edge')
            setSel((s) => {
              const n = new Set(s);
              n.has(id) ? n.delete(id) : n.add(id);
              return n;
            });
        }}
        ariaLabel="自测图"
      />

      <div className="row" style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
        <span className="chip">
          已选 {sel.size} 个{target === 'vertex' ? '顶点' : '边'}
        </span>
        {!submitted ? (
          <button className="primary" onClick={submit} disabled={sel.size === 0}>
            提交
          </button>
        ) : (
          <button onClick={() => { setSubmitted(false); setSel(new Set()); }}>重做</button>
        )}
      </div>

      {submitted && (
        <div className={`feedback ${ok ? 'ok' : 'bad'}`}>
          {ok
            ? `正确：${target === 'vertex' ? '割点' : '割边'}恰为 {${[...truth].join('、') || '无'}}。`
            : `不对：${missing.length ? `漏了 ${missing.join('、')}` : ''}${
                missing.length && extra.length ? '，' : ''
              }${extra.length ? `多选了 ${extra.join('、')}` : ''}。正确答案：{${[...truth].join('、') || '无'}}。`}
        </div>
      )}

      {myWrong.length > 0 && (
        <div style={{ marginTop: 10 }}>
          <div className="sec-title" style={{ fontSize: 12, fontWeight: 700, color: 'var(--ink-3)' }}>
            我的错题（已记录当时的图、起点和所选答案）
          </div>
          {myWrong.map((w) => (
            <div className="row" key={w.id} style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
              <span className="chip">
                {w.at ? new Date(w.at).toLocaleString('zh-CN') : ''} · 选了 {w.chosen.join('、') || '无'}
              </span>
              <button
                onClick={() => {
                  setSel(new Set());
                  setSubmitted(false);
                  requestRestore({ labId: spec.id, graph: w.graph, start: w.start, stepIndex: w.stepIndex });
                }}
              >
                回到出错那一步
              </button>
            </div>
          ))}
        </div>
      )}

      {card && (
        <div style={{ marginTop: 12 }}>
          <div className="sec-title" style={{ fontSize: 12, fontWeight: 700, color: 'var(--ink-3)' }}>
            复习卡
          </div>
          <button className={`flipcard ${flipped ? 'back' : ''}`} onClick={() => setFlipped((f) => !f)}>
            <span className="side">{flipped ? '背面' : '正面'} · 点击翻面</span>
            <span>
              <RichText text={flipped ? card.back : card.front} />
            </span>
            {flipped && (
              <span style={{ fontSize: 13.5, color: 'var(--ink-2)' }}>
                <strong>一句话：</strong>
                <RichText text={card.oneLine} />
              </span>
            )}
          </button>
        </div>
      )}
    </div>
  );
}
