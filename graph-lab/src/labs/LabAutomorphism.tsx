// 自同构群实验：实时枚举 |Aut|、每个元素的轮换分解与阶、是否循环/交换；选中元素后在图上标出被移动的顶点。
import React from 'react';
import { autGroup } from '../core/algorithms/automorphism';
import type { MarkRole } from '../core/steps';
import { specToGraph } from '../content/spec';
import type { GraphSpec } from '../content/types';
import { GraphCanvas } from '../ui/GraphCanvas';
import type { LabProps } from './LabView';
import { LabHead } from './LabHead';

interface Variant {
  label: string;
  graph: GraphSpec;
}

function formatCycles(cycles: string[][]): string {
  if (cycles.length === 0) return 'e';
  return cycles.map((c) => `(${c.join(' ')})`).join('');
}

export function LabAutomorphism({ spec }: LabProps) {
  const variants = (spec.params?.variants as Variant[] | undefined) ?? [];
  const [variantIndex, setVariantIndex] = React.useState(0);
  const variant = variants[variantIndex];
  const graph = React.useMemo(() => specToGraph(variant?.graph ?? spec.graph), [variant, spec.graph]);
  const [selected, setSelected] = React.useState(0);

  React.useEffect(() => {
    setSelected(0);
  }, [graph]);

  const computed = React.useMemo(() => {
    try {
      return { group: autGroup(graph) } as const;
    } catch (e) {
      return { error: e instanceof Error ? e.message : String(e) } as const;
    }
  }, [graph]);

  const labelOf = React.useMemo(
    () => new Map(graph.vertices.map((v) => [v.id, v.label] as const)),
    [graph],
  );

  const group = 'group' in computed ? computed.group : undefined;
  const element = group?.elements[selected];

  const marks = React.useMemo(() => {
    const vertices: Record<string, MarkRole[]> = {};
    const edges: Record<string, MarkRole[]> = {};
    const vertexLabels: Record<string, string> = {};
    if (!element) return { vertices, edges, vertexLabels };
    for (const v of graph.vertices) {
      const img = element.perm[v.id];
      if (img && img !== v.id) {
        vertices[v.id] = ['selected'];
        vertexLabels[v.id] = `→${labelOf.get(img) ?? img}`;
      }
    }
    return { vertices, edges, vertexLabels };
  }, [element, graph, labelOf]);

  const mapping = React.useMemo(() => {
    if (!element) return { moved: [] as string[], fixed: [] as string[] };
    const moved: string[] = [];
    const fixed: string[] = [];
    for (const v of graph.vertices) {
      const img = element.perm[v.id] ?? v.id;
      const text = `${v.label}→${labelOf.get(img) ?? img}`;
      if (img === v.id) fixed.push(text);
      else moved.push(text);
    }
    return { moved, fixed };
  }, [element, graph, labelOf]);

  return (
    <div>
      <LabHead spec={spec} />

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
        marks={{ vertices: marks.vertices, edges: marks.edges }}
        vertexLabels={marks.vertexLabels}
        readOnly
        showToolbar={false}
        ariaLabel="自同构作用图"
      />

      {!group ? (
        <div className="feedback bad">无法枚举：{computed.error}</div>
      ) : (
        <>
          <div className="row" style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
            <span className="chip">|Aut(G)| = {group.size}</span>
            <span className="chip">{group.isCyclic ? '循环群' : '非循环群'}</span>
            <span className="chip">{group.isAbelian ? '交换群' : '非交换群'}</span>
          </div>

          {group.note && <div className="feedback">{group.note}</div>}

          <div style={{ marginTop: 10 }}>
            <div className="sec-title" style={{ fontSize: 12, fontWeight: 700, color: 'var(--ink-3)' }}>
              全部自同构（点一行在图上查看它的作用）
            </div>
            <div className="table-scroll">
            <table className="data">
              <thead>
                <tr>
                  <th style={{ textAlign: 'left' }}>#</th>
                  <th style={{ textAlign: 'left' }}>轮换分解</th>
                  <th style={{ textAlign: 'left' }}>阶</th>
                  <th style={{ textAlign: 'left' }}>查看</th>
                </tr>
              </thead>
              <tbody>
                {group.elements.map((el, i) => (
                  <tr key={i}>
                    <td>{i}</td>
                    <td>
                      <code>{formatCycles(el.cycles)}</code>
                    </td>
                    <td>{el.order}</td>
                    <td>
                      <button className={i === selected ? 'active' : ''} onClick={() => setSelected(i)}>
                        选中
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            </div>
          </div>

          {element && (
            <div className="feedback">
              元素 #{selected}：<code>{formatCycles(element.cycles)}</code>，阶 {element.order}。
              {mapping.moved.length > 0 ? ` 移动：${mapping.moved.join('，')}` : ' 没有移动任何顶点。'}
              {mapping.fixed.length > 0 ? ` 不动点：${mapping.fixed.join('，')}` : ''}
            </div>
          )}

          <div style={{ marginTop: 10 }}>
            <div className="sec-title" style={{ fontSize: 12, fontWeight: 700, color: 'var(--ink-3)' }}>
              循环子群（生成元 / 阶 / 元素下标）
            </div>
            <div className="table-scroll">
            <table className="data">
              <thead>
                <tr>
                  <th style={{ textAlign: 'left' }}>生成元</th>
                  <th style={{ textAlign: 'left' }}>阶</th>
                  <th style={{ textAlign: 'left' }}>元素下标</th>
                </tr>
              </thead>
              <tbody>
                {group.cyclicSubgroups.map((sg, i) => {
                  const gen =
                    group.elements.find((e) => e.cycles.flat().join(',') === sg.generator.join(',')) ??
                    group.elements[sg.elements[0]];
                  return (
                    <tr key={i}>
                      <td>
                        <code>{formatCycles(gen?.cycles ?? [])}</code>
                      </td>
                      <td>{sg.order}</td>
                      <td>{sg.elements.join(', ')}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
