// 「点选集合」实验：在图上点选顶点或边，实时标出冲突与未覆盖，提交后按性质与最优性判定。
// 判定完全由 setProps 的性质检查与精确枚举驱动，不比对固定答案。
import React from 'react';
import { fromJSON, type EdgeId, type Graph, type VertexId } from '../core/graph';
import type { MarkRole } from '../core/steps';
import { specToGraph } from '../content/spec';
import type { GraphSpec } from '../content/types';
import { GraphCanvas } from '../ui/GraphCanvas';
import { RichText } from '../ui/RichText';
import { useProgress } from '../store/progress';
import type { LabProps } from './LabView';
import { LabHead } from './LabHead';
import { checkProperty, optimum, SET_PROPERTIES, type SetProperty } from './setProps';
import { onRestore, requestRestore } from './restore';

interface Variant {
  label: string;
  graph: GraphSpec;
}

export function LabSelectSet({ spec, sectionId }: LabProps) {
  const propName = (spec.params?.property as SetProperty) ?? 'independent-set';
  const info = SET_PROPERTIES[propName];
  const goal = (spec.params?.goal as 'max' | 'min' | 'any' | undefined) ?? info.goal;
  const variants = (spec.params?.variants as Variant[] | undefined) ?? [];
  const [variantIndex, setVariantIndex] = React.useState(0);
  const variant = variants[variantIndex];

  const base = React.useMemo(() => specToGraph(variant?.graph ?? spec.graph), [variant, spec.graph]);
  const [graph, setGraph] = React.useState<Graph>(base);
  const [sel, setSel] = React.useState<Set<string>>(new Set());
  const [submitted, setSubmitted] = React.useState(false);
  const [showBest, setShowBest] = React.useState(false);

  const addWrong = useProgress((s) => s.addWrong);
  const recordAnswer = useProgress((s) => s.recordAnswer);
  const wrong = useProgress((s) => s.wrong);

  React.useEffect(() => {
    setGraph(base);
    setSel(new Set());
    setSubmitted(false);
    setShowBest(false);
  }, [base]);

  React.useEffect(() => {
    return onRestore((r) => {
      if (r.labId !== spec.id) return;
      if (r.graph) {
        const parsed = fromJSON(JSON.stringify(r.graph));
        if (parsed.graph) setGraph(parsed.graph);
      }
      setSel(new Set());
      setSubmitted(false);
      setShowBest(false);
    }, spec.id);
  }, [spec.id]);

  const labelOf = React.useMemo(() => new Map(graph.vertices.map((v) => [v.id, v.label] as const)), [graph]);
  const nm = (id: VertexId) => labelOf.get(id) ?? id;
  const edgeName = (id: EdgeId) => {
    const e = graph.edges.find((x) => x.id === id);
    return e ? `${nm(e.u)}–${nm(e.v)}` : id;
  };

  const vertexIds = info.element === 'vertex' ? [...sel] : [];
  const edgeIds = info.element === 'edge' ? [...sel] : [];

  const live = React.useMemo(
    () => checkProperty(graph, propName, vertexIds, edgeIds),
    [graph, propName, vertexIds.join(','), edgeIds.join(',')],
  );
  const best = React.useMemo(() => optimum(graph, propName), [graph, propName]);

  const optimalSize = best.size;
  const needOptimal = goal !== 'any' && optimalSize >= 0;
  const sizeOk = !needOptimal || sel.size === optimalSize;
  const ok = live.ok && sizeOk;

  const toggle = (id: string) => {
    if (submitted) return;
    setSel((s) => {
      const n = new Set(s);
      n.has(id) ? n.delete(id) : n.add(id);
      return n;
    });
  };

  const marks = React.useMemo(() => {
    const vertices: Record<string, MarkRole[]> = {};
    const edges: Record<string, MarkRole[]> = {};
    if (showBest) {
      for (const id of best.vertexIds) vertices[id] = ['selected'];
      for (const id of best.edgeIds) edges[id] = ['selected'];
      for (const id of sel) {
        if (info.element === 'vertex') vertices[id] = [...(vertices[id] ?? []), 'path'];
        else edges[id] = [...(edges[id] ?? []), 'path'];
      }
      return { vertices, edges };
    }
    for (const id of sel) {
      if (info.element === 'vertex') vertices[id] = ['selected'];
      else edges[id] = ['selected'];
    }
    for (const id of live.conflictEdges) edges[id] = ['conflict'];
    for (const id of live.uncoveredEdges) edges[id] = ['missing'];
    for (const id of live.uncoveredVertices) vertices[id] = ['missing'];
    return { vertices, edges };
  }, [sel, live, showBest, best, info.element]);

  const submit = () => {
    setSubmitted(true);
    recordAnswer({
      exerciseId: `${spec.id}-select`,
      sectionId,
      correct: ok,
      chosen: [...sel].map((id) => (info.element === 'vertex' ? nm(id) : edgeName(id))),
    });
    if (!ok) {
      addWrong({
        id: `${spec.id}-select`,
        sectionId,
        kind: 'lab',
        labId: spec.id,
        prompt: `${info.label}：${spec.question}`,
        chosen: [...sel].map((id) => (info.element === 'vertex' ? nm(id) : edgeName(id))),
        correctAnswer:
          optimalSize < 0
            ? '（图过大，未求解）'
            : [...best.vertexIds.map(nm), ...best.edgeIds.map(edgeName)].join('、') || '空集',
        graph: {
          version: 1,
          directed: graph.directed,
          vertices: graph.vertices.map((v) => ({ id: v.id, label: v.label, x: v.x, y: v.y })),
          edges: graph.edges.map((e) => ({ id: e.id, u: e.u, v: e.v, w: e.w })),
        },
        wrongType: live.ok ? 'compute' : 'concept',
      });
    }
  };

  const myWrong = wrong.filter((w) => w.labId === spec.id);

  return (
    <div>
      <LabHead spec={spec} />
      <div className="row" style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
        <span className="chip">
          目标：{goal === 'max' ? '最大' : goal === 'min' ? '最小' : '合法'}的{info.label}
          {info.notation !== '—' ? `（${info.notation}）` : ''}
        </span>
        <span className="hint">{info.definition}</span>
      </div>

      {variants.length > 0 && (
        <div className="row" style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {variants.map((v, i) => (
            <button key={i} className={i === variantIndex ? 'active' : ''} onClick={() => setVariantIndex(i)}>
              {v.label}
            </button>
          ))}
        </div>
      )}

      <GraphCanvas
        graph={graph}
        marks={marks}
        readOnly={false}
        showToolbar={false}
        onVertexClick={(id) => info.element === 'vertex' && toggle(id)}
        onEdgeClick={(id) => info.element === 'edge' && toggle(id)}
        ariaLabel={`${info.label}选择图`}
      />

      <div className="row" style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
        <span className="chip">
          已选 {sel.size} 个{info.element === 'vertex' ? '顶点' : '边'}
        </span>
        {!submitted ? (
          <button className="primary" onClick={submit} disabled={sel.size === 0 && goal !== 'any'}>
            提交
          </button>
        ) : (
          <>
            <button
              onClick={() => {
                setSubmitted(false);
                setSel(new Set());
                setShowBest(false);
              }}
            >
              重做
            </button>
            {optimalSize >= 0 && (
              <button onClick={() => setShowBest((v) => !v)}>
                {showBest ? '隐藏一个最优解' : '在图上显示一个最优解'}
              </button>
            )}
          </>
        )}
        <button onClick={() => { setSel(new Set()); setSubmitted(false); setShowBest(false); }}>清空</button>
      </div>

      <div className={`feedback ${sel.size === 0 ? '' : live.ok ? 'ok' : 'bad'}`}>
        <RichText text={sel.size === 0 ? '点选图上的元素开始；实时检查会标出冲突与未覆盖。' : live.reason} />
      </div>

      {submitted && (
        <div className={`feedback ${ok ? 'ok' : 'bad'}`}>
          {ok ? (
            <>
              正确：这是一个{goal === 'max' ? '最大' : goal === 'min' ? '最小' : '合法'}的{info.label}，大小 {sel.size}
              {needOptimal ? `（最优值 ${optimalSize}）` : ''}。
            </>
          ) : (
            <>
              {!live.ok && <>不满足定义：{live.reason} </>}
              {live.ok && needOptimal && (
                <>
                  性质满足，但大小不是最优：你选了 {sel.size} 个，{goal === 'max' ? '最大' : '最小'}值是 {optimalSize}。
                </>
              )}
            </>
          )}
        </div>
      )}

      {best.note && <div className="feedback">{best.note}</div>}

      {myWrong.length > 0 && (
        <div style={{ marginTop: 10 }}>
          <div className="sec-title" style={{ fontSize: 12, fontWeight: 700, color: 'var(--ink-3)' }}>
            我的错题（记录了当时的图与所选）
          </div>
          {myWrong.slice(-3).map((w) => (
            <div className="row" key={w.id + w.at} style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
              <span className="chip">
                {w.at ? new Date(w.at).toLocaleString('zh-CN') : ''} · 选了 {w.chosen.join('、') || '无'}
              </span>
              <button
                onClick={() => {
                  setSel(new Set());
                  setSubmitted(false);
                  setShowBest(false);
                  requestRestore({ labId: spec.id, graph: w.graph });
                }}
              >
                回到出错那张图
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
