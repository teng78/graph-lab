// 「先猜」实验：猜割点/割边 → 答错后逐个删点/删边验证 → 一键恢复。
import React from 'react';
import {
  components,
  componentCount,
  type EdgeId,
  type Graph,
  type VertexId,
} from '../core/graph';
import { bruteForceBridges, bruteForceCutVertices } from '../core/algorithms/dfs';
import { GraphCanvas } from '../ui/GraphCanvas';
import { specToGraph } from '../content/spec';
import { edgeIdByLabelPair } from '../content/spec';
import type { LabProps } from './LabView';
import type { MarkRole } from '../core/steps';
import { LabHead } from './LabHead';
import { useProgress } from '../store/progress';

export function LabPredictDelete({ spec, sectionId }: LabProps) {
  const base = React.useMemo(() => specToGraph(spec.graph), [spec.graph]);
  const [target, setTarget] = React.useState<'vertex' | 'edge'>('vertex');
  const [guess, setGuess] = React.useState<Set<string>>(new Set());
  const [phase, setPhase] = React.useState<'guess' | 'verify'>('guess');
  const [deletedV, setDeletedV] = React.useState<Set<VertexId>>(new Set());
  const [deletedE, setDeletedE] = React.useState<Set<EdgeId>>(new Set());
  const [feedback, setFeedback] = React.useState<{ ok: boolean; text: string } | null>(null);
  const addWrong = useProgress((s) => s.addWrong);
  const labId = spec.id;

  const labelOf = React.useMemo(() => new Map(base.vertices.map((v) => [v.id, v.label] as const)), [base]);
  const name = (id: string) => labelOf.get(id) ?? id;
  const edgeName = (id: EdgeId) => {
    const e = base.edges.find((x) => x.id === id);
    return e ? `${name(e.u)}–${name(e.v)}` : id;
  };

  const truth = React.useMemo(() => {
    return target === 'vertex'
      ? new Set(bruteForceCutVertices(base).map(name))
      : new Set(bruteForceBridges(base).map(edgeName));
  }, [base, target]);

  const remaining = React.useMemo(() => {
    return {
      ...base,
      vertices: base.vertices.filter((v) => !deletedV.has(v.id)),
      edges: base.edges.filter((e) => !deletedE.has(e.id) && !deletedV.has(e.u) && !deletedV.has(e.v)),
    };
  }, [base, deletedV, deletedE]);

  const groups = React.useMemo(() => components(remaining), [remaining]);
  const before = componentCount(base);
  const after = componentCount(remaining);

  const marks = React.useMemo(() => {
    const vertices: Record<string, MarkRole[]> = {};
    const edges: Record<string, MarkRole[]> = {};
    for (const id of deletedV) vertices[id] = ['removed'];
    for (const id of deletedE) edges[id] = ['removed'];
    if (phase === 'guess') {
      for (const id of guess) {
        if (target === 'vertex') vertices[id] = ['path'];
        else edges[id] = ['path'];
      }
    }
    return { vertices, edges };
  }, [deletedV, deletedE, guess, phase, target]);

  const toggleGuess = (id: string) => {
    if (phase !== 'guess') return;
    setGuess((g) => {
      const n = new Set(g);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });
  };

  const submit = () => {
    const got = new Set(
      target === 'vertex' ? [...guess].map(name) : [...guess].map(edgeName),
    );
    const missing = [...truth].filter((x) => !got.has(x));
    const extra = [...got].filter((x) => !truth.has(x));
    const ok = missing.length === 0 && extra.length === 0;
    if (ok) {
      setFeedback({
        ok: true,
        text: `正确：${target === 'vertex' ? '割点' : '割边'}恰为 {${[...truth].join('、') || '无'}}。`,
      });
    } else {
      const parts: string[] = [];
      if (missing.length) parts.push(`漏了 ${missing.join('、')}`);
      if (extra.length) parts.push(`多选了 ${extra.join('、')}`);
      setFeedback({
        ok: false,
        text: `不对：${parts.join('，')}。现在可以逐个${target === 'vertex' ? '删点' : '删边'}验证——点击图上的${
          target === 'vertex' ? '顶点' : '边'
        }把它删掉，看连通分量数是否变多。`,
      });
      setPhase('verify');
      addWrong({
        id: `${labId}-guess-${target}`,
        sectionId,
        kind: 'lab',
        labId,
        prompt: spec.question,
        chosen: [...got],
        correctAnswer: [...truth].join('、') || '无',
        graph: {
          version: 1,
          directed: base.directed,
          vertices: base.vertices.map((v) => ({ id: v.id, label: v.label, x: v.x, y: v.y })),
          edges: base.edges.map((e) => ({ id: e.id, u: e.u, v: e.v, w: e.w })),
        },
        start: spec.start,
        wrongType: 'concept',
      });
    }
  };

  const reset = () => {
    setDeletedV(new Set());
    setDeletedE(new Set());
    setGuess(new Set());
    setPhase('guess');
    setFeedback(null);
  };

  const guided = (spec.params?.guided as { kind: 'vertex' | 'edge'; key: string; note: string }[] | undefined) ?? [];

  return (
    <div>
      <LabHead spec={spec} />

      <div className="row" style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
        <button className={target === 'vertex' ? 'active' : ''} onClick={() => { setTarget('vertex'); setGuess(new Set()); setPhase('guess'); setFeedback(null); }}>
          删点实验
        </button>
        <button className={target === 'edge' ? 'active' : ''} onClick={() => { setTarget('edge'); setGuess(new Set()); setPhase('guess'); setFeedback(null); }}>
          删边实验
        </button>
        <button onClick={reset}>一键恢复</button>
      </div>

      <GraphCanvas
        graph={base}
        marks={marks}
        componentGroups={phase === 'verify' || deletedV.size > 0 || deletedE.size > 0 ? groups : undefined}
        readOnly={false}
        showToolbar={false}
        onVertexClick={(id) => {
          if (phase === 'guess' && target === 'vertex') toggleGuess(id);
          else if (phase === 'verify') {
            setDeletedV((s) => {
              const n = new Set(s);
              if (n.has(id)) n.delete(id);
              else n.add(id);
              return n;
            });
          }
        }}
        onEdgeClick={(id) => {
          if (phase === 'guess' && target === 'edge') toggleGuess(id);
          else if (phase === 'verify') {
            setDeletedE((s) => {
              const n = new Set(s);
              if (n.has(id)) n.delete(id);
              else n.add(id);
              return n;
            });
          }
        }}
        ariaLabel="可点击的实验图"
      />

      {phase === 'guess' && (
        <div className="row" style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
          <span className="chip">
            已选 {guess.size} 个{target === 'vertex' ? '顶点' : '边'}
            {guess.size > 0 && `：${[...guess].map(target === 'vertex' ? name : edgeName).join('、')}`}
          </span>
          <button className="primary" onClick={submit} disabled={guess.size === 0}>
            提交猜测
          </button>
          <span className="hint">提交前不会标出正确答案。</span>
        </div>
      )}

      {feedback && <div className={`feedback ${feedback.ok ? 'ok' : 'bad'}`}>{feedback.text}</div>}

      {(phase === 'verify' || deletedV.size > 0 || deletedE.size > 0) && (
        <div>
          <div className="row" style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <span className="chip">删除前连通分量数：{before}</span>
            <span className="chip">删除后连通分量数：{after}</span>
            <span className="chip">
              {after > before ? '分量变多 → 被删的是割点/割边' : '分量没变多 → 不是割点/割边'}
            </span>
          </div>
          <div className="hint" style={{ fontSize: 13 }}>
            颜色与 <code>#序号</code> 标出剩余的每个连通分量；被删的顶点和边以虚线淡出显示。
          </div>
        </div>
      )}

      {guided.length > 0 && (
        <div style={{ marginTop: 8 }}>
          <div className="sec-title" style={{ fontSize: 12, color: 'var(--ink-3)', fontWeight: 700 }}>
            引导实验
          </div>
          {guided.map((g, i) => {
            const id =
              g.kind === 'vertex'
                ? base.vertices.find((v) => v.label === g.key)?.id
                : edgeIdByLabelPair(base, g.key);
            if (!id) return null;
            return (
              <div className="row" key={i} style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                <button
                  onClick={() => {
                    setPhase('verify');
                    if (g.kind === 'vertex') setDeletedV(new Set([id as VertexId]));
                    else setDeletedE(new Set([id as EdgeId]));
                  }}
                >
                  {g.kind === 'vertex' ? `删掉顶点 ${g.key}` : `删掉边 ${g.key}`}
                </button>
                <span className="hint" style={{ fontSize: 13 }}>
                  {g.note}
                </span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
