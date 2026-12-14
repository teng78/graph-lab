// 「改一条边」实验：预测改图后答案是否改变 → 重跑 → 与原图并排对照；可换起点观察根的判断。
import React from 'react';
import { addEdge, type Graph } from '../core/graph';
import { runDfs } from '../core/algorithms/dfs';
import { GraphCanvas } from '../ui/GraphCanvas';
import { specToGraph } from '../content/spec';
import type { LabProps } from './LabView';
import { LabHead } from './LabHead';
import { useProgress } from '../store/progress';

interface Modification {
  type: 'add-edge';
  u: string;
  v: string;
}

export function LabModifyEdge({ spec, sectionId }: LabProps) {
  const base = React.useMemo(() => specToGraph(spec.graph), [spec.graph]);
  const mod = (spec.params?.modification as Modification | undefined) ?? { type: 'add-edge', u: '2', v: '6' };
  const starts = (spec.params?.starts as string[] | undefined) ?? ['1', '3'];
  const notes = (spec.params?.notes as string[] | undefined) ?? [];

  const [applied, setApplied] = React.useState(false);
  const [startLabel, setStartLabel] = React.useState(spec.start ?? starts[0] ?? '1');
  const [prediction, setPrediction] = React.useState<'same' | 'changed' | null>(null);
  const [showResult, setShowResult] = React.useState(false);
  const addWrong = useProgress((s) => s.addWrong);

  const graph: Graph = React.useMemo(() => {
    if (!applied) return base;
    const u = base.vertices.find((v) => v.label === mod.u)?.id;
    const v = base.vertices.find((v) => v.label === mod.v)?.id;
    if (!u || !v) return base;
    return addEdge(base, u, v, 1).graph;
  }, [base, applied, mod]);

  const labelOf = React.useMemo(() => new Map(graph.vertices.map((v) => [v.id, v.label] as const)), [graph]);
  const name = (id: string) => labelOf.get(id) ?? id;

  const run = React.useMemo(() => {
    const start = graph.vertices.find((v) => v.label === startLabel)?.id ?? graph.vertices[0]?.id;
    return runDfs(graph, { start });
  }, [graph, startLabel]);

  const baseRun = React.useMemo(() => {
    const start = base.vertices.find((v) => v.label === startLabel)?.id ?? base.vertices[0]?.id;
    return runDfs(base, { start });
  }, [base, startLabel]);

  const edgeName = (g: Graph, eid: string) => {
    const e = g.edges.find((x) => x.id === eid);
    return e ? `${g.vertices.find((v) => v.id === e.u)?.label}–${g.vertices.find((v) => v.id === e.v)?.label}` : eid;
  };

  const summarize = (g: Graph, r: ReturnType<typeof runDfs>) => ({
    cut: r.result.cutVertices.map(name).join('、') || '无',
    bridges: r.result.bridges.map((e) => edgeName(g, e)).join('、') || '无',
    d: g.vertices.map((v) => r.result.d[v.id] ?? '—').join(' '),
    low: g.vertices.map((v) => r.result.low[v.id] ?? '—').join(' '),
    tree: r.result.treeEdges.map((e) => edgeName(g, e)).join('、'),
    order: r.result.order.map(name).join(' → '),
  });

  const cur = summarize(graph, run);
  const old = summarize(base, baseRun);
  const changed = cur.cut !== old.cut || cur.bridges !== old.bridges;

  const applyAndRun = () => {
    setApplied(true);
    setShowResult(true);
    if (prediction && ((prediction === 'changed') !== changed)) {
      addWrong({
        id: `${spec.id}-predict`,
        sectionId,
        kind: 'lab',
        labId: spec.id,
        prompt: spec.question,
        chosen: [prediction === 'changed' ? '答案会改变' : '答案不变'],
        correctAnswer: changed ? '答案会改变' : '答案不变',
        graph: {
          version: 1,
          directed: base.directed,
          vertices: base.vertices.map((v) => ({ id: v.id, label: v.label, x: v.x, y: v.y })),
          edges: base.edges.map((e) => ({ id: e.id, u: e.u, v: e.v, w: e.w })),
        },
        start: startLabel,
        wrongType: 'concept',
      });
    }
  };

  return (
    <div>
      <LabHead spec={spec} />

      <div className="row" style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
        <span className="hint">先预测：</span>
        <button className={prediction === 'same' ? 'active' : ''} onClick={() => setPrediction('same')}>
          答案不变
        </button>
        <button className={prediction === 'changed' ? 'active' : ''} onClick={() => setPrediction('changed')}>
          答案会改变
        </button>
        <button className="primary" onClick={applyAndRun} disabled={!prediction}>
          加边 {mod.u}–{mod.v} 并重跑
        </button>
        <button onClick={() => { setApplied(false); setShowResult(false); setPrediction(null); }}>还原</button>
      </div>

      <div className="row" style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
        <span className="hint">起点：</span>
        {starts.map((s) => (
          <button key={s} className={startLabel === s ? 'active' : ''} onClick={() => setStartLabel(s)}>
            {s}
          </button>
        ))}
        <span className="hint">（换起点可以观察根的判断规则）</span>
      </div>

      <GraphCanvas
        graph={graph}
        marks={{
          edges: Object.fromEntries(run.result.treeEdges.map((e) => [e, ['tree' as MarkRole]])),
          vertices: Object.fromEntries(run.result.cutVertices.map((v) => [v, ['cut' as MarkRole]])),
        }}
        readOnly
        showToolbar={false}
        ariaLabel="改边后的图（树边与割点已标出）"
      />

      {showResult && (
        <>
          <div className={`feedback ${prediction && (prediction === 'changed') === changed ? 'ok' : 'bad'}`}>
            {prediction
              ? (prediction === 'changed') === changed
                ? `预测正确：答案${changed ? '改变' : '没有改变'}。`
                : `预测有误：答案其实${changed ? '改变' : '没有改变'}。`
              : '已重跑。'}
          </div>
          <div className="table-scroll">
          <table className="data">
            <thead>
              <tr>
                <th>量</th>
                <th>原图（起点 {startLabel}）</th>
                <th>{applied ? `加边 ${mod.u}–${mod.v} 后` : '（未改图）'}</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>割点</td>
                <td>{old.cut}</td>
                <td>{cur.cut}</td>
              </tr>
              <tr>
                <td>割边</td>
                <td>{old.bridges}</td>
                <td>{cur.bridges}</td>
              </tr>
              <tr>
                <td>访问顺序</td>
                <td>{old.order}</td>
                <td>{cur.order}</td>
              </tr>
              <tr>
                <td>d（按顶点标签序）</td>
                <td>{old.d}</td>
                <td>{cur.d}</td>
              </tr>
              <tr>
                <td>low（按顶点标签序）</td>
                <td>{old.low}</td>
                <td>{cur.low}</td>
              </tr>
              <tr>
                <td>DFS 树边</td>
                <td>{old.tree}</td>
                <td>{cur.tree}</td>
              </tr>
            </tbody>
          </table>
          </div>
        </>
      )}

      {notes.length > 0 && (
        <div className="callout intuition" style={{ marginTop: 8 }}>
          <div className="title">观察</div>
          {notes.map((n, i) => (
            <div key={i} style={{ marginBottom: 4 }}>
              {n}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

type MarkRole = import('../core/steps').MarkRole;
