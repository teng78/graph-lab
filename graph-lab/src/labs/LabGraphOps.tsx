// 1.4 图的运算：图 A、图 B 可编辑，运算结果只读；三张图的点数 / 边数 / 度数序列并排对照。
import React from 'react';
import { compareLabel, degree, emptyGraph, type Graph } from '../core/graph';
import {
  cartesianProduct,
  complementGraph,
  differenceGraph,
  intersectionGraph,
  joinGraph,
  lineGraph,
  unionGraph,
} from '../core/graphOps';
import { specToGraph } from '../content/spec';
import type { GraphSpec } from '../content/types';
import { GraphCanvas } from '../ui/GraphCanvas';
import { GraphEditorPanel } from '../ui/GraphEditorPanel';
import type { LabProps } from './LabView';
import { LabHead } from './LabHead';

type OpName = 'union' | 'intersection' | 'difference' | 'complement' | 'line-graph' | 'join' | 'cartesian';

const OP_INFO: Record<OpName, { title: string; symbol: string; needsB: boolean; alignsByLabel: boolean; note: string }> = {
  union: {
    title: '并',
    symbol: 'G₁ ∪ G₂',
    needsB: true,
    alignsByLabel: true,
    note: '顶点集取两张图标签的并集，标签相同的顶点视为同一个顶点；边取并集（重边取较大重数）。',
  },
  intersection: {
    title: '交',
    symbol: 'G₁ ∩ G₂',
    needsB: true,
    alignsByLabel: true,
    note: '只保留两张图都有的顶点（按标签）与都有的边（重边取较小重数）。',
  },
  difference: {
    title: '差',
    symbol: 'G₁ − G₂',
    needsB: true,
    alignsByLabel: true,
    note: '顶点集取 G₁ 的全部顶点，边只保留 G₁ 有而 G₂ 没有的（按标签对齐，重边按 max(0, a−b) 相减）。',
  },
  complement: {
    title: '补',
    symbol: 'Ḡ',
    needsB: false,
    alignsByLabel: false,
    note: '顶点集与坐标不变，边取所有「原图里没有」的顶点对，不含自环。',
  },
  'line-graph': {
    title: '线图',
    symbol: 'L(G)',
    needsB: false,
    alignsByLabel: false,
    note: '原图的每条边变成一个顶点（标签为两端点标签拼接，如 12；平行边加 #2 区分），共享端点的两条边之间连一条边。',
  },
  join: {
    title: '联',
    symbol: 'G₁ ∨ G₂',
    needsB: true,
    alignsByLabel: false,
    note: '两侧顶点不相交地合并，再把 A 的每个顶点与 B 的每个顶点都连上边；标签冲突时两边分别加前缀 a / b。',
  },
  cartesian: {
    title: '笛卡尔积',
    symbol: 'G₁ □ G₂',
    needsB: true,
    alignsByLabel: false,
    note: '顶点是有序对 (u,v)；u 与 u′ 在 A 中相邻时 (u,v)–(u′,v) 连边，v 与 v′ 在 B 中相邻时 (u,v)–(u,v′) 连边。',
  },
};

const colTitle: React.CSSProperties = { fontSize: 12, fontWeight: 700, color: 'var(--ink-3)', margin: '8px 0 4px' };

export function LabGraphOps({ spec }: LabProps) {
  const rawOp = spec.params?.op as OpName | undefined;
  const op: OpName = rawOp && rawOp in OP_INFO ? rawOp : 'union';
  const info = OP_INFO[op];
  const specA = (spec.params?.graphA as GraphSpec | undefined) ?? spec.graph;
  const specB = spec.params?.graphB as GraphSpec | undefined;

  const baseA = React.useMemo(() => specToGraph(specA), [specA]);
  const baseB = React.useMemo(
    () => (specB ? specToGraph(specB) : emptyGraph(!!specA.directed)),
    [specB, specA.directed],
  );

  const [A, setA] = React.useState<Graph>(baseA);
  const [B, setB] = React.useState<Graph>(baseB);

  React.useEffect(() => {
    setA(baseA);
    setB(baseB);
  }, [baseA, baseB]);

  const missingB = info.needsB && !specB;

  const result = React.useMemo(() => {
    if (missingB) return null;
    try {
      switch (op) {
        case 'union':
          return unionGraph(A, B);
        case 'intersection':
          return intersectionGraph(A, B);
        case 'difference':
          return differenceGraph(A, B);
        case 'complement':
          return complementGraph(A);
        case 'line-graph':
          return lineGraph(A);
        case 'join':
          return joinGraph(A, B);
        case 'cartesian':
          return cartesianProduct(A, B);
        default:
          return null;
      }
    } catch {
      return null;
    }
  }, [op, A, B, missingB]);

  const labelsOf = (g: Graph) => new Set(g.vertices.map((v) => v.label));
  const onlyA = React.useMemo(() => {
    if (!info.alignsByLabel) return [];
    const lb = labelsOf(B);
    return [...labelsOf(A)].filter((l) => !lb.has(l)).sort(compareLabel);
  }, [A, B, info.alignsByLabel]);
  const onlyB = React.useMemo(() => {
    if (!info.alignsByLabel) return [];
    const la = labelsOf(A);
    return [...labelsOf(B)].filter((l) => !la.has(l)).sort(compareLabel);
  }, [A, B, info.alignsByLabel]);

  const summary = (g: Graph) => ({
    n: g.vertices.length,
    m: g.edges.length,
    seq: g.vertices
      .map((v) => degree(g, v.id))
      .sort((x, y) => y - x)
      .join(' '),
  });
  const sumA = summary(A);
  const sumB = summary(B);
  const sumR = result ? summary(result) : null;
  const directed = A.directed || B.directed;

  return (
    <div>
      <LabHead spec={spec} />

      <div className="row">
        <span className="chip">
          运算：{info.title}（{info.symbol}）
        </span>
        <span className="hint">{info.note}</span>
      </div>

      {missingB && <div className="feedback bad">该运算需要第二张图：内容里缺少 params.graphB。</div>}

      {info.alignsByLabel && (onlyA.length > 0 || onlyB.length > 0) && (
        <div className="feedback">
          约定：并 / 交 / 差按顶点<strong>标签</strong>对齐——A 里标签为 x 的顶点与 B 里标签为 x 的顶点视为同一个顶点。
          只在 A 中的标签：{onlyA.join('、') || '无'}；只在 B 中的标签：{onlyB.join('、') || '无'}。
        </div>
      )}

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: info.needsB ? 'repeat(3, minmax(0, 1fr))' : 'repeat(2, minmax(0, 1fr))',
          gap: 10,
          alignItems: 'start',
        }}
      >
        <div>
          <div style={colTitle}>图 A（可编辑）</div>
          <GraphEditorPanel
            graph={A}
            onStructureChange={setA}
            onLayoutChange={setA}
            allowed={spec.allowed}
            onReset={() => setA(baseA)}
            height={320}
          />
        </div>

        {info.needsB && (
          <div>
            <div style={colTitle}>图 B（可编辑）</div>
            <GraphEditorPanel
              graph={B}
              onStructureChange={setB}
              onLayoutChange={setB}
              allowed={spec.allowed}
              onReset={() => setB(baseB)}
              height={320}
            />
          </div>
        )}

        <div>
          <div style={colTitle}>
            结果 {info.symbol}（只读）
          </div>
          {result ? (
            <GraphCanvas graph={result} readOnly showToolbar={false} ariaLabel={`运算结果图：${info.title}`} />
          ) : (
            <div className="feedback bad">无法计算结果。</div>
          )}
        </div>
      </div>

      <div className="table-scroll">
      <table className="data">
        <thead>
          <tr>
            <th>量</th>
            <th>图 A</th>
            {info.needsB && <th>图 B</th>}
            <th>结果 {info.symbol}</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>点数</td>
            <td className="num">{sumA.n}</td>
            {info.needsB && <td className="num">{sumB.n}</td>}
            <td className="num">{sumR ? sumR.n : '—'}</td>
          </tr>
          <tr>
            <td>边数</td>
            <td className="num">{sumA.m}</td>
            {info.needsB && <td className="num">{sumB.m}</td>}
            <td className="num">{sumR ? sumR.m : '—'}</td>
          </tr>
          <tr>
            <td>度数序列（降序）</td>
            <td>{sumA.seq || '—'}</td>
            {info.needsB && <td>{sumB.seq || '—'}</td>}
            <td>{sumR ? sumR.seq || '—' : '—'}</td>
          </tr>
        </tbody>
      </table>
      </div>
      <div className="hint">
        结果图的顶点标签按运算规则生成；改 A 或 B（增删点边、拖动）后结果立即重算。
        {directed ? ' 有向图的度数按「出度 − 入度」计；线图、联、笛卡尔积的结果按无向图处理。' : ''}
      </div>
    </div>
  );
}
