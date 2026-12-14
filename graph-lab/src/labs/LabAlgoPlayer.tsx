// 通用算法播放器：内容文件只写 params.algorithm，动画完全由真实算法驱动。
// 可选：切换多张预设图、选起点/汇点、显示结论摘要。
import React from 'react';
import { fromJSON, type Graph } from '../core/graph';
import { specToGraph } from '../content/spec';
import type { GraphSpec } from '../content/types';
import { StepPlayer } from '../ui/StepPlayer';
import { RichText } from '../ui/RichText';
import type { LabProps } from './LabView';
import { LabHead } from './LabHead';
import { getAlgo, type SummaryRow } from './algoRegistry';
import { onRestore } from './restore';

interface Variant {
  label: string;
  graph: GraphSpec;
  start?: string;
  target?: string;
  algorithm?: string;
}

export function LabAlgoPlayer({ spec }: LabProps) {
  const variants = (spec.params?.variants as Variant[] | undefined) ?? [];

  const [variantIndex, setVariantIndex] = React.useState(0);
  const variant = variants[variantIndex];
  const algoName = variant?.algorithm ?? (spec.params?.algorithm as string) ?? 'dfs';
  const entry = getAlgo(algoName);
  const initial = React.useMemo(
    () => specToGraph(variant?.graph ?? spec.graph),
    [variant, spec.graph],
  );

  const [graph, setGraph] = React.useState<Graph>(initial);
  const [startLabel, setStartLabel] = React.useState<string>(variant?.start ?? spec.start ?? '');
  const [targetLabel, setTargetLabel] = React.useState<string>(variant?.target ?? '');
  const [index, setIndex] = React.useState(0);
  const [answered, setAnswered] = React.useState<Record<string, { correct: boolean; chosen: number }>>({});

  React.useEffect(() => {
    setGraph(initial);
    setStartLabel(variant?.start ?? spec.start ?? initial.vertices[0]?.label ?? '');
    setTargetLabel(variant?.target ?? initial.vertices[1]?.label ?? '');
    setIndex(0);
    setAnswered({});
  }, [initial, variant, spec.start]);

  React.useEffect(() => {
    return onRestore((r) => {
      if (r.labId !== spec.id) return;
      if (r.graph) {
        const parsed = fromJSON(JSON.stringify(r.graph));
        if (parsed.graph) setGraph(parsed.graph);
      }
      if (r.start) setStartLabel(r.start);
      if (typeof r.stepIndex === 'number') setIndex(r.stepIndex);
    }, spec.id);
  }, [spec.id]);

  const startId = graph.vertices.find((v) => v.label === startLabel)?.id;
  const targetId = graph.vertices.find((v) => v.label === targetLabel)?.id;

  const computed = React.useMemo(() => {
    if (!entry) return { error: `未注册的算法：${algoName}` } as const;
    try {
      const run = entry.run(graph, {
        start: startId,
        target: targetId,
        method: spec.params?.method as string | undefined,
      });
      return { run } as const;
    } catch (e) {
      return { error: e instanceof Error ? e.message : String(e) } as const;
    }
  }, [entry, graph, startId, targetId, algoName, spec.params?.method]);

  if (!entry) {
    return (
      <div>
        <LabHead spec={spec} />
        <div className="feedback bad">未注册的算法：{algoName}</div>
      </div>
    );
  }

  const summary: SummaryRow[] =
    'run' in computed && computed.run
      ? (() => {
          try {
            return entry.summarize(graph, computed.run.result);
          } catch {
            return [];
          }
        })()
      : [];

  const showSummary = spec.params?.summary !== false;

  return (
    <div>
      <LabHead spec={spec} />
      <div className="row" style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
        <span className="chip">算法：{entry.label}</span>
        {variants.length > 0 &&
          variants.map((v, i) => (
            <button
              key={i}
              className={i === variantIndex ? 'active' : ''}
              onClick={() => setVariantIndex(i)}
            >
              {v.label}
            </button>
          ))}
      </div>

      <div className="row" style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
        {entry.needsStart && (
          <label style={{ fontSize: 13 }}>
            {entry.needsTarget ? '源点' : '起点'}：
            <select
              value={startLabel}
              onChange={(e) => {
                setStartLabel(e.target.value);
                setIndex(0);
              }}
              aria-label="起点"
            >
              {graph.vertices.map((v) => (
                <option key={v.id} value={v.label}>
                  {v.label}
                </option>
              ))}
            </select>
          </label>
        )}
        {entry.needsTarget && (
          <label style={{ fontSize: 13 }}>
            汇点：
            <select
              value={targetLabel}
              onChange={(e) => {
                setTargetLabel(e.target.value);
                setIndex(0);
              }}
              aria-label="汇点"
            >
              {graph.vertices.map((v) => (
                <option key={v.id} value={v.label}>
                  {v.label}
                </option>
              ))}
            </select>
          </label>
        )}
      </div>

      {'error' in computed ? (
        <div className="feedback bad">无法运行：{computed.error}</div>
      ) : (
        <StepPlayer
          run={computed.run}
          index={index}
          onIndexChange={setIndex}
          graph={graph}
          answeredPauses={answered}
          onAnswerPause={(id, chosen, correct) =>
            setAnswered((a) => ({ ...a, [id]: { correct, chosen } }))
          }
        />
      )}

      {showSummary && summary.length > 0 && (
        <div style={{ marginTop: 10 }}>
          <div className="sec-title" style={{ fontSize: 12, fontWeight: 700, color: 'var(--ink-3)' }}>
            结论（由算法算出）
          </div>
          <div className="table-scroll">
          <table className="data">
            <tbody>
              {summary.map((s, i) => (
                <tr key={i}>
                  <th style={{ width: '9em', textAlign: 'left' }}>{s.key}</th>
                  <td>
                    <RichText text={s.value} />
                  </td>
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
