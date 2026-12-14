// 第 9 章：点顶点（或边）循环分配颜色编号；实时用 isProperVertexColoring / isProperEdgeColoring 判定，冲突用 conflict 角色标出并列出冲突对。
import React from 'react';
import { compareLabel, degree, type EdgeId, type VertexId } from '../core/graph';
import {
  chromaticNumber,
  colorOrderings,
  exactColoring,
  greedyColoring,
  greedyEdgeColoring,
  isProperEdgeColoring,
  isProperVertexColoring,
  maxDegree,
} from '../core/algorithms/coloring';
import type { MarkRole } from '../core/steps';
import { specToGraph } from '../content/spec';
import { GraphCanvas } from '../ui/GraphCanvas';
import type { LabProps } from './LabView';
import { LabHead } from './LabHead';

export function LabColorAssign({ spec }: LabProps) {
  const mode = (spec.params?.mode as 'vertex' | 'edge' | undefined) ?? 'vertex';
  const isVertex = mode !== 'edge';
  const maxColors = Math.max(1, Math.min(12, Math.floor(Number(spec.params?.colors ?? 4)) || 4));
  const graph = React.useMemo(() => specToGraph(spec.graph), [spec.graph]);

  const [colors, setColors] = React.useState<Record<string, number>>({});
  const [note, setNote] = React.useState<{ tone: '' | 'ok' | 'bad'; text: string } | null>(null);

  React.useEffect(() => {
    setColors({});
    setNote(null);
  }, [graph]);

  const labelOf = React.useMemo(() => new Map(graph.vertices.map((v) => [v.id, v.label] as const)), [graph]);
  const name = (id: VertexId) => labelOf.get(id) ?? id;
  const edgeName = (e: { u: VertexId; v: VertexId }) => `${name(e.u)}–${name(e.v)}`;

  const items = React.useMemo(() => {
    const list: { id: string; name: string }[] = isVertex
      ? graph.vertices.map((v) => ({ id: v.id, name: v.label }))
      : graph.edges.map((e) => ({ id: e.id, name: edgeName(e) }));
    return list.sort((a, b) => compareLabel(a.name, b.name) || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
  }, [graph, isVertex]);

  const check = React.useMemo(
    () => (isVertex ? isProperVertexColoring(graph, colors) : isProperEdgeColoring(graph, colors)),
    [graph, colors, isVertex],
  );

  const assigned = items.filter((it) => colors[it.id] !== undefined).length;
  const total = items.length;
  const used = new Set(items.map((it) => colors[it.id]).filter((c) => c !== undefined)).size;
  const complete = total > 0 && assigned === total;

  const conflictPairs = React.useMemo(() => {
    const out = new Set<string>();
    if (isVertex) {
      for (const e of graph.edges) {
        const cu = colors[e.u];
        const cv = colors[e.v];
        if (cu === undefined || cv === undefined) continue;
        if (e.u === e.v) {
          out.add(`顶点 ${name(e.u)} 上有自环：顶点与自身相邻，任何颜色都不合法`);
          continue;
        }
        if (cu === cv) out.add(`相邻顶点 ${name(e.u)} 与 ${name(e.v)} 同为颜色 ${cu}`);
      }
    } else {
      for (const v of graph.vertices) {
        const inc = graph.edges.filter((e) => e.u === v.id || e.v === v.id);
        for (const e of inc) {
          if (e.u !== e.v || colors[e.id] === undefined) continue;
          out.add(`自环 ${edgeName(e)} 与自身相邻，任何颜色都不合法`);
        }
        for (let i = 0; i < inc.length; i++) {
          for (let j = i + 1; j < inc.length; j++) {
            const a = inc[i];
            const b = inc[j];
            const ca = colors[a.id];
            const cb = colors[b.id];
            if (ca === undefined || cb === undefined || ca !== cb) continue;
            out.add(`在顶点 ${v.label} 处相邻的边 ${edgeName(a)} 与 ${edgeName(b)} 同为颜色 ${ca}`);
          }
        }
      }
    }
    return [...out];
  }, [graph, colors, isVertex]);

  const marks = React.useMemo(() => {
    const vertices: Record<string, MarkRole[]> = {};
    const edges: Record<string, MarkRole[]> = {};
    for (const id of check.conflictVertices ?? []) vertices[id] = ['conflict'];
    for (const id of check.conflictEdges ?? []) edges[id] = ['conflict'];
    return { vertices, edges };
  }, [check]);

  const canvasLabels = React.useMemo(() => {
    const vertexLabels: Record<string, string> = {};
    const edgeLabels: Record<string, string> = {};
    for (const [id, c] of Object.entries(colors)) {
      if (isVertex) vertexLabels[id] = `色${c}`;
      else edgeLabels[id] = `色${c}`;
    }
    return { vertexLabels, edgeLabels };
  }, [colors, isVertex]);

  const orderings = React.useMemo(() => colorOrderings(graph), [graph]);
  const vertexNatural = orderings.find((o) => o.name === 'natural')?.order ?? graph.vertices.map((v) => v.id);
  const vertexDegDesc = orderings.find((o) => o.name === 'degree-desc')?.order ?? vertexNatural;

  const edgeNatural = React.useMemo(() => graph.edges.map((e) => e.id), [graph]);
  const edgeDegDesc = React.useMemo(() => {
    const deg = new Map(graph.vertices.map((v) => [v.id, degree(graph, v.id)] as const));
    const byId = new Map(graph.edges.map((e) => [e.id, e] as const));
    const w = (id: EdgeId) => {
      const e = byId.get(id);
      if (!e) return 0;
      return Math.max(deg.get(e.u) ?? 0, deg.get(e.v) ?? 0);
    };
    return edgeNatural.slice().sort((a, b) => w(b) - w(a) || (a < b ? -1 : a > b ? 1 : 0));
  }, [graph, edgeNatural]);

  const delta = React.useMemo(() => maxDegree(graph), [graph]);

  const chiInfo = React.useMemo(() => {
    if (!isVertex) return { chi: -1, why: '' };
    if (graph.vertices.length === 0) return { chi: 0, why: '' };
    if (!complete || !check.ok) return { chi: -1, why: '着色完成且合法后才会计算精确点色数' };
    try {
      return { chi: chromaticNumber(graph), why: '' };
    } catch (err) {
      return { chi: -1, why: err instanceof Error ? err.message : String(err) };
    }
  }, [graph, isVertex, complete, check.ok]);

  const bound = (() => {
    if (!complete || !check.ok || used === 0) return null;
    if (isVertex) {
      if (chiInfo.chi > 0 && used === chiInfo.chi) {
        return { tone: 'ok' as const, text: `用色数 ${used} 等于点色数 χ(G) = ${chiInfo.chi}，这就是最优染色。` };
      }
      if (used === delta + 1) {
        return {
          tone: '' as const,
          text:
            `用色数 ${used} 等于 Δ + 1 = ${delta + 1}（贪心上界）。` +
            (chiInfo.chi > 0
              ? `精确点色数 χ(G) = ${chiInfo.chi}，说明这个顺序不是最优。`
              : `未做精确比较：${chiInfo.why}`),
        };
      }
      if (chiInfo.chi > 0) {
        return { tone: '' as const, text: `用色数 ${used} 大于点色数 χ(G) = ${chiInfo.chi}，还可以更少。` };
      }
      return { tone: '' as const, text: `未做精确比较：${chiInfo.why}` };
    }
    if (used === delta) {
      return { tone: 'ok' as const, text: `用色数 ${used} 等于最大度 Δ = ${delta}，达到边色数的下界，必为最优边染色。` };
    }
    if (used === delta + 1) {
      return {
        tone: '' as const,
        text: `用色数 ${used} = Δ + 1，仍在 Vizing 界内（χ′ ∈ {Δ, Δ+1}），但未证明最优。`,
      };
    }
    return {
      tone: 'bad' as const,
      text: `用色数 ${used} 超过 Δ + 1 = ${delta + 1}，超出了 Vizing 界，说明边的顺序不理想。`,
    };
  })();

  const cycle = (id: string) => {
    setColors((prev) => {
      const cur = prev[id];
      const next = cur === undefined ? 1 : cur >= maxColors ? undefined : cur + 1;
      const out = { ...prev };
      if (next === undefined) delete out[id];
      else out[id] = next;
      return out;
    });
  };

  const runGreedy = (kind: 'natural' | 'degree-desc') => {
    if (isVertex) {
      const order = kind === 'natural' ? vertexNatural : vertexDegDesc;
      const res = greedyColoring(graph, order);
      setColors(res.colors);
      setNote({
        tone: '',
        text: `已按${kind === 'natural' ? '图中顺序' : '度降序'}贪心给顶点上色，用了 ${res.uses} 种颜色。`,
      });
      return;
    }
    const order = kind === 'natural' ? edgeNatural : edgeDegDesc;
    const res = greedyEdgeColoring(graph, order);
    setColors(res.colors);
    setNote({
      tone: '',
      text: `已按${kind === 'natural' ? '图中顺序' : '端点最大度降序'}贪心给边上色，用了 ${res.uses} 种颜色。`,
    });
  };

  const showOptimal = () => {
    if (isVertex) {
      try {
        const sol = exactColoring(graph);
        setColors(sol.colors);
        setNote({ tone: 'ok', text: `已显示一个最优染色：精确点色数 χ(G) = ${sol.chi}（回溯求解）。` });
      } catch (err) {
        setNote({
          tone: 'bad',
          text: `无法给出最优染色：${err instanceof Error ? err.message : String(err)}`,
        });
      }
      return;
    }
    if (graph.edges.length === 0) {
      setColors({});
      setNote({ tone: '', text: '图里没有边，不需要边染色。' });
      return;
    }
    const orders = [edgeNatural, edgeDegDesc, [...edgeNatural].reverse(), [...edgeDegDesc].reverse()];
    let best = greedyEdgeColoring(graph, orders[0]);
    for (const o of orders.slice(1)) {
      const r = greedyEdgeColoring(graph, o);
      if (r.uses < best.uses) best = r;
    }
    setColors(best.colors);
    setNote({
      tone: best.uses === delta ? 'ok' : '',
      text:
        `coloring.ts 没有精确边色数：这里在 ${orders.length} 种边的顺序里取最少用色（${best.uses} 种）。` +
        (best.uses === delta
          ? ` 用色数等于最大度 Δ = ${delta}，由 χ′(G) ≥ Δ 可知这就是最优边染色。`
          : ` 未证明最优；Vizing 定理给出 χ′(G) ∈ {Δ, Δ+1} = {${delta}, ${delta + 1}}。`),
    });
  };

  const conflictV = new Set(check.conflictVertices ?? []);
  const conflictE = new Set(check.conflictEdges ?? []);

  return (
    <div>
      <LabHead spec={spec} />

      <div className="row">
        <span className="chip">{isVertex ? '顶点染色' : '边染色'}</span>
        <span className="chip">可用颜色编号 1–{maxColors}</span>
        <span className="chip">已用色数 {used}</span>
        <span className="chip">
          已着色 {assigned}/{total}
        </span>
        <span className="hint">
          点{isVertex ? '顶点' : '边'}循环切换颜色编号：未着色 → 1 → … → {maxColors} → 未着色。颜色一律用编号标注，不单靠颜色区分。
        </span>
      </div>

      <GraphCanvas
        graph={graph}
        marks={marks}
        vertexLabels={canvasLabels.vertexLabels}
        edgeLabels={canvasLabels.edgeLabels}
        readOnly
        showToolbar={false}
        ariaLabel={isVertex ? '顶点染色图' : '边染色图'}
        onVertexClick={(id) => {
          if (isVertex) cycle(id);
        }}
        onEdgeClick={(id) => {
          if (!isVertex) cycle(id);
        }}
      />

      <div className="row">
        <button
          onClick={() => {
            setColors({});
            setNote(null);
          }}
        >
          清空
        </button>
        <button onClick={() => runGreedy('natural')}>按自然顺序贪心上色</button>
        <button onClick={() => runGreedy('degree-desc')}>按度降序贪心上色</button>
        <button onClick={showOptimal}>显示一个最优染色</button>
      </div>

      {note && <div className={`feedback ${note.tone}`}>{note.text}</div>}

      {assigned === 0 ? (
        <div className="feedback">
          还没有着色：点图上的{isVertex ? '顶点' : '边'}开始，或用下面的按钮自动上色。
        </div>
      ) : (
        <div className={`feedback ${check.ok ? 'ok' : 'bad'}`}>{check.reason}</div>
      )}

      {bound && <div className={`feedback ${bound.tone}`}>{bound.text}</div>}

      {conflictPairs.length > 0 && (
        <div className="feedback bad">
          <div>冲突对（共 {conflictPairs.length} 处，图上标「冲突」）：</div>
          {conflictPairs.map((t, i) => (
            <div key={i}>· {t}</div>
          ))}
        </div>
      )}

      <div className="table-scroll">
      <table className="data">
        <thead>
          <tr>
            <th>{isVertex ? '顶点' : '边'}</th>
            <th>颜色编号</th>
            <th>状态</th>
          </tr>
        </thead>
        <tbody>
          {items.map((it) => {
            const c = colors[it.id];
            const bad = isVertex ? conflictV.has(it.id) : conflictE.has(it.id);
            return (
              <tr key={it.id}>
                <td>{it.name}</td>
                <td className={bad ? 'num changed' : 'num'}>
                  <button
                    onClick={() => cycle(it.id)}
                    aria-label={`把 ${it.name} 换成下一个颜色`}
                    style={{ padding: '1px 8px', fontSize: 13 }}
                  >
                    {c === undefined ? '未着色' : c}
                  </button>
                </td>
                <td>{bad ? '冲突' : c === undefined ? '未着色' : '正常'}</td>
              </tr>
            );
          })}
          {items.length === 0 && (
            <tr>
              <td colSpan={3}>图里没有{isVertex ? '顶点' : '边'}。</td>
            </tr>
          )}
        </tbody>
      </table>
      </div>
      <div className="hint">
        表格里的按钮与画布上的点击等效（键盘可达）。自环使{isVertex ? '顶点与自身相邻' : '边与自身相邻'}，此时不存在正常染色。
      </div>
    </div>
  );
}
