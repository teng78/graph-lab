// 「再追踪」实验：真实 DFS 驱动的单步播放器，支持在指定事件处暂停提问。
import React from 'react';
import { runDfs, type DfsEvent } from '../core/algorithms/dfs';
import { fromJSON, type Graph } from '../core/graph';
import type { MarkRole, Pause, Step } from '../core/steps';
import { StepPlayer } from '../ui/StepPlayer';
import { GraphCanvas } from '../ui/GraphCanvas';
import { edgeIdByLabelPair, specToGraph } from '../content/spec';
import type { LabProps } from './LabView';
import { useProgress } from '../store/progress';
import { LabHead } from './LabHead';
import { onRestore } from './restore';

interface PauseSpec {
  on: 'return' | 'enter' | 'back-edge' | 'tree-edge';
  u?: string;
  v?: string;
  question: string;
  options: { text: string; correct: boolean; explain: string }[];
  onCorrect?: { highlightVertices?: string[]; highlightEdges?: string[]; message: string };
}

export function LabDfsTrace({ spec, sectionId }: LabProps) {
  const initial = React.useMemo(() => specToGraph(spec.graph), [spec.graph]);
  const [graph, setGraph] = React.useState<Graph>(initial);
  const [startLabel, setStartLabel] = React.useState<string>(spec.start ?? graph.vertices[0]?.label ?? '');
  const [index, setIndex] = React.useState(0);
  const [answered, setAnswered] = React.useState<Record<string, { correct: boolean; chosen: number }>>({});
  const addWrong = useProgress((s) => s.addWrong);
  const recordAnswer = useProgress((s) => s.recordAnswer);

  const labelOf = React.useMemo(() => new Map(graph.vertices.map((v) => [v.id, v.label] as const)), [graph]);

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

  const pauseSpecs = (spec.params?.pauses as PauseSpec[] | undefined) ?? [];

  const run = React.useMemo(() => {
    const start = graph.vertices.find((v) => v.label === startLabel)?.id ?? graph.vertices[0]?.id;
    return runDfs(graph, {
      start,
      withBlocks: !!spec.params?.withBlocks,
      pause: (ev: DfsEvent) => {
        for (const ps of pauseSpecs) {
          if (ps.on !== ev.type) continue;
          if (ps.u && labelOf.get(ev.u ?? '') !== ps.u) continue;
          if (ps.v && labelOf.get(ev.v ?? '') !== ps.v) continue;
          const pause: Pause = {
            id: `${spec.id}-pause-${ps.on}-${ps.u ?? ''}-${ps.v ?? ''}`,
            question: ps.question,
            options: ps.options,
            onCorrect: ps.onCorrect
              ? {
                  highlightVertices: ps.onCorrect.highlightVertices
                    ?.map((l) => graph.vertices.find((v) => v.label === l)?.id)
                    .filter((x): x is string => !!x),
                  highlightEdges: ps.onCorrect.highlightEdges
                    ?.map((k) => edgeIdByLabelPair(graph, k))
                    .filter((x): x is string => !!x),
                  message: ps.onCorrect.message,
                }
              : undefined,
          };
          return pause;
        }
        return undefined;
      },
    });
  }, [graph, startLabel, pauseSpecs, labelOf, spec.id, spec.params?.withBlocks]);

  const pauseStepIndexes = React.useMemo(
    () => run.steps.map((s, i) => (s.pause ? i : -1)).filter((i) => i >= 0),
    [run],
  );

  const renderCanvas = (step: Step) => {
    const vertices: Record<string, MarkRole[]> = { ...(step.vertexMarks ?? {}) };
    const edges: Record<string, MarkRole[]> = { ...(step.edgeMarks ?? {}) };
    const p = step.pause;
    if (p && answered[p.id]?.correct && p.onCorrect) {
      for (const id of p.onCorrect.highlightVertices ?? []) {
        vertices[id] = [...(vertices[id] ?? []), 'path'];
      }
      for (const id of p.onCorrect.highlightEdges ?? []) {
        edges[id] = [...(edges[id] ?? []), 'path'];
      }
    }
    return (
      <GraphCanvas
        graph={graph}
        marks={{ vertices, edges }}
        vertexLabels={step.vertexLabels}
        edgeLabels={step.edgeLabels}
        readOnly
        showToolbar={false}
        ariaLabel={`第 ${index + 1} 步的图`}
      />
    );
  };

  return (
    <div>
      <LabHead spec={spec} />

      <div className="row" style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
        <label style={{ fontSize: 13 }}>
          起点{' '}
          <select value={startLabel} onChange={(e) => { setStartLabel(e.target.value); setIndex(0); }}>
            {graph.vertices.map((v) => (
              <option key={v.id} value={v.label}>
                {v.label}
              </option>
            ))}
          </select>
        </label>
        {pauseStepIndexes.length > 0 && (
          <button onClick={() => setIndex(pauseStepIndexes[0])}>跳到提问处</button>
        )}
        <button onClick={() => { setGraph(initial); setIndex(0); setAnswered({}); }}>恢复示例图</button>
      </div>

      <StepPlayer
        run={run}
        index={index}
        onIndexChange={setIndex}
        graph={graph}
        renderCanvas={renderCanvas}
        answeredPauses={answered}
        onAnswerPause={(pauseId, chosen, correct, step) => {
          setAnswered((a) => ({ ...a, [pauseId]: { correct, chosen } }));
          recordAnswer({ exerciseId: pauseId, sectionId, correct, chosen: [String(chosen)] });
          if (!correct) {
            addWrong({
              id: pauseId,
              sectionId,
              kind: 'pause',
              labId: spec.id,
              prompt: step.pause?.question ?? '',
              chosen: [step.pause?.options[chosen]?.text ?? ''],
              correctAnswer: step.pause?.options.find((o) => o.correct)?.text ?? '',
              graph: {
                version: 1,
                directed: graph.directed,
                vertices: graph.vertices.map((v) => ({ id: v.id, label: v.label, x: v.x, y: v.y })),
                edges: graph.edges.map((e) => ({ id: e.id, u: e.u, v: e.v, w: e.w })),
              },
              start: startLabel,
              stepIndex: run.steps.findIndex((s) => s.pause?.id === pauseId),
              wrongType: 'concept',
            });
          }
        }}
      />
    </div>
  );
}
