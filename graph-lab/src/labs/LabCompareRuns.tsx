// 「对照两个算法」实验：同一张图上跑两个（或多个）真实算法，结论并排对照，并可任选一个单步播放。
import React from 'react';
import { specToGraph } from '../content/spec';
import { StepPlayer } from '../ui/StepPlayer';
import { RichText } from '../ui/RichText';
import type { LabProps } from './LabView';
import { LabHead } from './LabHead';
import { getAlgo, type SummaryRow } from './algoRegistry';
import type { AlgorithmRun } from '../core/steps';

type RunItem =
  | { name: string; label: string; run: AlgorithmRun<unknown>; rows: SummaryRow[]; error?: undefined }
  | { name: string; label: string; error: string; run?: undefined; rows?: undefined };

export function LabCompareRuns({ spec }: LabProps) {
  const names = (spec.params?.algorithms as string[] | undefined) ?? ['dfs', 'bfs'];
  const graph = React.useMemo(() => specToGraph(spec.graph), [spec.graph]);
  const startId = graph.vertices.find((v) => v.label === (spec.start ?? ''))?.id;
  const targetId = graph.vertices.find((v) => v.label === (spec.params?.target as string | undefined))?.id;

  const runs = React.useMemo<RunItem[]>(() => {
    return names.map((name): RunItem => {
      const entry = getAlgo(name);
      if (!entry) return { name, label: name, error: `未注册的算法：${name}` };
      try {
        const run = entry.run(graph, { start: startId, target: targetId }) as AlgorithmRun<unknown>;
        let rows: SummaryRow[] = [];
        try {
          rows = entry.summarize(graph, run.result);
        } catch {
          rows = [];
        }
        return { name, label: entry.label, run, rows };
      } catch (e) {
        return { name, label: entry.label, error: e instanceof Error ? e.message : String(e) };
      }
    });
  }, [names.join(','), graph, startId, targetId]);

  const [playName, setPlayName] = React.useState<string>(names[0]);
  const [index, setIndex] = React.useState(0);
  const [answered, setAnswered] = React.useState<Record<string, { correct: boolean; chosen: number }>>({});

  const keys = React.useMemo(() => {
    const set = new Set<string>();
    for (const r of runs) {
      if (r.rows) for (const row of r.rows) set.add(row.key);
    }
    return [...set];
  }, [runs]);

  const current = runs.find((r) => r.name === playName);

  return (
    <div>
      <LabHead spec={spec} />

      <div className="table-scroll">
      <table className="data" style={{ marginTop: 8 }}>
        <thead>
          <tr>
            <th>对照项</th>
            {runs.map((r) => (
              <th key={r.name}>{r.label}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {keys.map((k) => (
            <tr key={k}>
              <th style={{ textAlign: 'left' }}>{k}</th>
              {runs.map((r) => {
                const cell = r.rows?.find((x) => x.key === k);
                return (
                  <td key={r.name}>
                    {cell ? <RichText text={cell.value} /> : '—'}
                  </td>
                );
              })}
            </tr>
          ))}
          {runs.some((r) => r.error) && (
            <tr>
              <th style={{ textAlign: 'left' }}>无法运行</th>
              {runs.map((r) => (
                <td key={r.name}>{r.error ?? '—'}</td>
              ))}
            </tr>
          )}
        </tbody>
      </table>
      </div>

      <div className="row" style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 10 }}>
        <span className="hint">单步播放：</span>
        {runs.map((r) => (
          <button
            key={r.name}
            className={r.name === playName ? 'active' : ''}
            onClick={() => {
              setPlayName(r.name);
              setIndex(0);
              setAnswered({});
            }}
            disabled={!!r.error}
          >
            {r.label}
          </button>
        ))}
      </div>

      {current?.run && (
        <StepPlayer
          run={current.run}
          index={index}
          onIndexChange={setIndex}
          graph={graph}
          answeredPauses={answered}
          onAnswerPause={(id, chosen, correct) => setAnswered((a) => ({ ...a, [id]: { correct, chosen } }))}
        />
      )}
    </div>
  );
}
