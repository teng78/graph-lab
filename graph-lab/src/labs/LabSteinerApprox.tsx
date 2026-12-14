// Steiner 近似实验：按卷五伪代码单步播放每一轮选中的 vᵢ 与最短路，并与精确最优对照近似比。
import React from 'react';
import { runSteinerApprox, steinerExact } from '../core/algorithms/steiner';
import { specToGraph } from '../content/spec';
import type { GraphSpec } from '../content/types';
import { StepPlayer } from '../ui/StepPlayer';
import type { LabProps } from './LabView';
import { LabHead } from './LabHead';

interface Variant {
  label: string;
  graph: GraphSpec;
  start?: string;
  terminals?: string[];
}

export function LabSteinerApprox({ spec }: LabProps) {
  const variants = (spec.params?.variants as Variant[] | undefined) ?? [];
  const [variantIndex, setVariantIndex] = React.useState(0);
  const variant = variants[variantIndex];
  const graph = React.useMemo(() => specToGraph(variant?.graph ?? spec.graph), [variant, spec.graph]);

  const terminalLabels = variant?.terminals ?? (spec.params?.terminals as string[] | undefined) ?? [];
  const defaultStart =
    variant?.start ??
    (spec.params?.start as string | undefined) ??
    terminalLabels[0] ??
    graph.vertices[0]?.label ??
    '';

  const [startLabel, setStartLabel] = React.useState(defaultStart);
  const [index, setIndex] = React.useState(0);

  React.useEffect(() => {
    setStartLabel(defaultStart);
    setIndex(0);
  }, [graph, defaultStart]);

  const terminalIds = React.useMemo(
    () =>
      terminalLabels
        .map((l) => graph.vertices.find((v) => v.label === l)?.id)
        .filter((x): x is string => !!x),
    [graph, terminalLabels.join(',')],
  );
  const startId = graph.vertices.find((v) => v.label === startLabel)?.id ?? graph.vertices[0]?.id;

  const computed = React.useMemo(() => {
    if (!startId) return { error: '图中没有顶点', run: undefined, exact: undefined } as const;
    try {
      const run = runSteinerApprox(graph, terminalIds, startId);
      const exact = steinerExact(graph, terminalIds);
      return { error: undefined, run, exact } as const;
    } catch (e) {
      return { error: e instanceof Error ? e.message : String(e), run: undefined, exact: undefined } as const;
    }
  }, [graph, terminalIds, startId]);

  const labelOf = React.useMemo(
    () => new Map(graph.vertices.map((v) => [v.id, v.label] as const)),
    [graph],
  );
  const nm = (id: string) => labelOf.get(id) ?? id;

  const approx = computed.run?.result;
  const exact = computed.exact;
  const ratio =
    approx && exact && exact.available && Number.isFinite(exact.cost) && exact.cost > 0
      ? approx.cost / exact.cost
      : undefined;

  return (
    <div>
      <LabHead spec={spec} />

      {variants.length > 0 && (
        <div className="row" style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {variants.map((v, i) => (
            <button
              key={i}
              className={i === variantIndex ? 'active' : ''}
              onClick={() => {
                setVariantIndex(i);
                setIndex(0);
              }}
            >
              {v.label}
            </button>
          ))}
        </div>
      )}

      <div className="row" style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
        <span className="chip">终端 S = {terminalLabels.join('、') || '∅'}</span>
        <label style={{ fontSize: 13 }}>
          起点 v₁：
          <select
            value={startLabel}
            onChange={(e) => {
              setStartLabel(e.target.value);
              setIndex(0);
            }}
            aria-label="起点 v1"
          >
            {graph.vertices.map((v) => (
              <option key={v.id} value={v.label}>
                {v.label}
              </option>
            ))}
          </select>
        </label>
        <span className="hint">v₁ 可以不是终端；每轮取离已有点集 V 最近的终端。</span>
      </div>

      {computed.error ? (
        <div className="feedback bad">无法运行：{computed.error}</div>
      ) : computed.run ? (
        <StepPlayer run={computed.run} index={index} onIndexChange={setIndex} graph={graph} />
      ) : null}

      {approx && (
        <div style={{ marginTop: 10 }}>
          <div className="sec-title" style={{ fontSize: 12, fontWeight: 700, color: 'var(--ink-3)' }}>
            结论（由算法算出）
          </div>
          <div className="table-scroll">
          <table className="data">
            <tbody>
              <tr>
                <th style={{ width: '9em', textAlign: 'left' }}>近似代价</th>
                <td>{approx.cost}</td>
              </tr>
              <tr>
                <th style={{ width: '9em', textAlign: 'left' }}>精确最优</th>
                <td>
                  {exact && exact.available
                    ? Number.isFinite(exact.cost)
                      ? exact.cost
                      : '终端不连通'
                    : '未做精确对照'}
                </td>
              </tr>
              <tr>
                <th style={{ width: '9em', textAlign: 'left' }}>近似比</th>
                <td>
                  {ratio === undefined
                    ? exact && exact.available
                      ? '—'
                      : '未做精确对照'
                    : `${ratio.toFixed(3)}（近似代价 / 最优代价）`}
                </td>
              </tr>
              <tr>
                <th style={{ width: '9em', textAlign: 'left' }}>树的点集</th>
                <td>{approx.vertices.map(nm).join('、') || '∅'}</td>
              </tr>
            </tbody>
          </table>
          </div>
          {approx.note && <div className="feedback bad">{approx.note}</div>}
          {exact && !exact.available && <div className="feedback">{exact.reason ?? '未做精确对照'}</div>}
        </div>
      )}

      {approx && approx.rounds.length > 0 && (
        <div style={{ marginTop: 10 }}>
          <div className="sec-title" style={{ fontSize: 12, fontWeight: 700, color: 'var(--ink-3)' }}>
            各轮记录
          </div>
          <div className="table-scroll">
          <table className="data">
            <thead>
              <tr>
                <th style={{ textAlign: 'left' }}>i</th>
                <th style={{ textAlign: 'left' }}>vᵢ</th>
                <th style={{ textAlign: 'left' }}>dist</th>
                <th style={{ textAlign: 'left' }}>最短路</th>
                <th style={{ textAlign: 'left' }}>累计代价</th>
              </tr>
            </thead>
            <tbody>
              {approx.rounds.map((r) => (
                <tr key={r.i}>
                  <td>{r.i}</td>
                  <td>{nm(r.chosen)}</td>
                  <td>{r.dist === Infinity ? '∞' : r.dist}</td>
                  <td>{r.pathVertices.map(nm).join(' → ')}</td>
                  <td>{r.cost}</td>
                </tr>
              ))}
            </tbody>
          </table>
          </div>
        </div>
      )}
    </div>
  );
}
