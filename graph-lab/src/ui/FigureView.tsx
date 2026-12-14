import React from 'react';
import type { Graph } from '../core/graph';
import type { MarkRole } from '../core/steps';
import { GraphCanvas } from './GraphCanvas';
import { resolveMarks, specToGraph } from '../content/spec';
import type { FigureMark, GraphSpec } from '../content/types';

const cache = new WeakMap<GraphSpec, Graph>();

export function specToGraphCached(spec: GraphSpec): Graph {
  const hit = cache.get(spec);
  if (hit) return hit;
  const g = specToGraph(spec);
  cache.set(spec, g);
  return g;
}

export function FigureView({
  spec,
  marks,
  caption,
  height,
}: {
  spec: GraphSpec;
  marks?: FigureMark;
  caption?: string;
  height?: number;
}) {
  const graph = React.useMemo(() => specToGraphCached(spec), [spec]);
  const resolved = React.useMemo(() => resolveMarks(graph, marks), [graph, marks]);
  return (
    <figure style={{ margin: '14px 0' }}>
      <GraphCanvas
        graph={graph}
        marks={{
          vertices: resolved.vertices as Record<string, MarkRole[]>,
          edges: resolved.edges as Record<string, MarkRole[]>,
        }}
        readOnly
        showToolbar={false}
        showWeights={spec.edges.some((e) => e.w !== undefined && e.w !== 1)}
        height={height}
        ariaLabel={caption}
      />
      {caption && (
        <figcaption style={{ fontSize: 13.5, color: 'var(--ink-3)', marginTop: 6, fontFamily: 'var(--font-ui)' }}>
          {caption}
        </figcaption>
      )}
    </figure>
  );
}
