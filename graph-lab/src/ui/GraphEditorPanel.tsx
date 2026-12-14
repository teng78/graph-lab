// 通用图编辑器面板：画布 + 撤销/重做/恢复示例 + 边表文本输入 + JSON 导入导出 + 权值编辑 + 输入合法性说明。
import React from 'react';
import {
  addEdge,
  addVertex,
  cloneGraph,
  fromJSON,
  moveVertex,
  parseEdgeList,
  relabel,
  removeEdge,
  removeVertex,
  setWeight,
  toJSON,
  componentCount,
  type EdgeId,
  type Graph,
  type VertexId,
} from '../core/graph';
import { GraphCanvas, type CanvasMode } from './GraphCanvas';
import type { LabSpec } from '../content/types';

export interface GraphEditorPanelProps {
  graph: Graph;
  /** 结构变化（增删顶点/边、改权、改标签）→ 需要重算 */
  onStructureChange: (g: Graph) => void;
  /** 仅移动顶点 → 保留进度 */
  onLayoutChange: (g: Graph) => void;
  allowed: LabSpec['allowed'];
  showWeights?: boolean;
  /** 恢复示例图 */
  onReset?: () => void;
  enableEdgeList?: boolean;
  height?: number;
}

export function GraphEditorPanel(props: GraphEditorPanelProps) {
  const { graph, onStructureChange, onLayoutChange, allowed, showWeights, onReset, enableEdgeList = true, height } = props;
  const [mode, setMode] = React.useState<CanvasMode>('select');
  const [history, setHistory] = React.useState<Graph[]>([]);
  const [future, setFuture] = React.useState<Graph[]>([]);
  const [selV, setSelV] = React.useState<VertexId | null>(null);
  const [selE, setSelE] = React.useState<EdgeId | null>(null);
  const [showText, setShowText] = React.useState(false);
  const [spaced, setSpaced] = React.useState(false);
  const [text, setText] = React.useState('');
  const [msg, setMsg] = React.useState<string | null>(null);

  const commit = (next: Graph) => {
    setHistory((h) => [...h.slice(-40), graph]);
    setFuture([]);
    onStructureChange(next);
  };

  const undo = () => {
    if (!history.length) return;
    const prev = history[history.length - 1];
    setHistory((h) => h.slice(0, -1));
    setFuture((f) => [graph, ...f]);
    onStructureChange(prev);
  };
  const redo = () => {
    if (!future.length) return;
    const next = future[0];
    setFuture((f) => f.slice(1));
    setHistory((h) => [...h, graph]);
    onStructureChange(next);
  };

  const problems = React.useMemo(() => validate(graph, allowed), [graph, allowed]);

  const selEdge = graph.edges.find((e) => e.id === selE);
  const selVertex = graph.vertices.find((v) => v.id === selV);

  return (
    <div>
      <div className="row" style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 6 }}>
        <button onClick={undo} disabled={!history.length}>
          撤销
        </button>
        <button onClick={redo} disabled={!future.length}>
          重做
        </button>
        {onReset && <button onClick={onReset}>恢复示例</button>}
        {enableEdgeList && (
          <button className={showText ? 'active' : ''} onClick={() => setShowText((s) => !s)}>
            边表输入
          </button>
        )}
        <button
          onClick={() => {
            const json = toJSON(graph);
            const blob = new Blob([json], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = 'graph.json';
            a.click();
            URL.revokeObjectURL(url);
          }}
        >
          导出 JSON
        </button>
        <label className="chip" style={{ cursor: 'pointer' }}>
          导入 JSON
          <input
            type="file"
            accept="application/json"
            style={{ display: 'none' }}
            onChange={async (e) => {
              const f = e.target.files?.[0];
              if (!f) return;
              const t = await f.text();
              const r = fromJSON(t);
              if (r.error || !r.graph) setMsg(`导入失败：${r.error}`);
              else {
                commit(r.graph);
                setMsg('已导入。');
              }
            }}
          />
        </label>
      </div>

      <GraphCanvas
        graph={graph}
        mode={mode}
        onModeChange={setMode}
        selectedVertex={selV}
        selectedEdge={selE}
        onSelectVertex={setSelV}
        onSelectEdge={setSelE}
        onMoveVertex={(id, x, y) => onLayoutChange(moveVertex(graph, id, x, y))}
        onAddVertex={(x, y) => commit(addVertex(graph, undefined, x, y).graph)}
        onAddEdge={(u, v) => commit(addEdge(graph, u, v, 1).graph)}
        onDeleteVertex={(id) => commit(removeVertex(graph, id))}
        onDeleteEdge={(id) => commit(removeEdge(graph, id))}
        showWeights={showWeights}
        height={height}
      />

      {selEdge && (
        <div className="row" style={{ display: 'flex', gap: 8, alignItems: 'center', marginTop: 6 }}>
          <span className="chip">
            边 {graph.vertices.find((v) => v.id === selEdge.u)?.label}–
            {graph.vertices.find((v) => v.id === selEdge.v)?.label}
          </span>
          <label style={{ fontSize: 13 }}>
            权值{' '}
            <input
              type="number"
              value={selEdge.w}
              step="1"
              style={{ width: 80 }}
              onChange={(e) => {
                const w = Number(e.target.value);
                if (Number.isFinite(w)) commit(setWeight(graph, selEdge.id, w));
              }}
            />
          </label>
          <button onClick={() => commit(removeEdge(graph, selEdge.id))}>删除该边</button>
        </div>
      )}

      {selVertex && (
        <div className="row" style={{ display: 'flex', gap: 8, alignItems: 'center', marginTop: 6 }}>
          <span className="chip">顶点</span>
          <input
            type="text"
            value={selVertex.label}
            style={{ width: 90 }}
            aria-label="顶点标签"
            onChange={(e) => commit(relabel(graph, selVertex.id, e.target.value))}
          />
          <button onClick={() => commit(removeVertex(graph, selVertex.id))}>删除该顶点</button>
        </div>
      )}

      {showText && (
        <div style={{ marginTop: 8 }}>
          <div className="row" style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <label className="chip">
              <input type="checkbox" checked={spaced} onChange={(e) => setSpaced(e.target.checked)} /> 空格模式（每行
              <code>u v [w]</code>）
            </label>
            <span className="hint">
              紧凑模式：<code>12 23 31</code> 表示边 1–2、2–3、3–1；也支持 <code>1-2:5</code> 写权值。
            </span>
          </div>
          <textarea
            rows={4}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder={spaced ? '1 2\n2 3\n3 1' : '12 23 31 34 45 53 56'}
            aria-label="边表文本"
          />
          <div className="row" style={{ display: 'flex', gap: 8 }}>
            <button
              onClick={() => {
                const r = parseEdgeList(text, { spaced, directed: graph.directed });
                if (r.issues.length) {
                  setMsg(`有 ${r.issues.length} 处无法解析：${r.issues.map((i) => `${i.token}（${i.message}）`).join('；')}`);
                  return;
                }
                commit(r.graph);
                setMsg('已按边表重建图（布局为圆形，可再拖动）。');
              }}
            >
              应用边表
            </button>
            <button onClick={() => setText('')}>清空</button>
          </div>
        </div>
      )}

      {msg && <div className="feedback">{msg}</div>}

      {problems.length > 0 && (
        <div className="feedback bad">
          {problems.map((p, i) => (
            <div key={i}>{p}</div>
          ))}
        </div>
      )}

      <div className="hint" style={{ fontSize: 12, marginTop: 4 }}>
        支持：{allowed.directed ? '有向图' : '无向图'}；
        {allowed.selfLoops ? '允许自环' : '不支持自环'}；
        {allowed.multiEdges ? '允许重边' : '不支持重边'}；
        {allowed.negativeWeights ? '允许负权' : '不支持负权'}；
        {allowed.disconnected ? '允许非连通' : '要求连通'}。当前 {graph.vertices.length} 个顶点、
        {graph.edges.length} 条边、{componentCount(graph)} 个连通分支。
      </div>
    </div>
  );
}

export function validate(g: Graph, allowed: LabSpec['allowed']): string[] {
  const out: string[] = [];
  if (!allowed.selfLoops) {
    const loops = g.edges.filter((e) => e.u === e.v);
    if (loops.length) {
      const lab = new Map(g.vertices.map((v) => [v.id, v.label] as const));
      out.push(`本实验不支持自环：边 ${loops.map((e) => `${lab.get(e.u)}–${lab.get(e.v)}`).join('、')}。请删除后再运行。`);
    }
  }
  if (!allowed.multiEdges) {
    const seen = new Map<string, number>();
    for (const e of g.edges) {
      const key = g.directed ? `${e.u}>${e.v}` : [e.u, e.v].sort().join('|');
      seen.set(key, (seen.get(key) ?? 0) + 1);
    }
    const dup = [...seen.entries()].filter(([, c]) => c > 1);
    if (dup.length) out.push(`本实验不支持重边：发现 ${dup.length} 组平行边。请删除多余的那条。`);
  }
  if (!allowed.negativeWeights) {
    const neg = g.edges.filter((e) => e.w < 0);
    if (neg.length) out.push(`本实验不支持负权：有 ${neg.length} 条边权值为负。请改回非负。`);
  }
  if (!allowed.disconnected && componentCount(g) > 1) {
    out.push(`本实验要求图连通，当前有 ${componentCount(g)} 个连通分支。`);
  }
  return out;
}

export function cloneForEdit(g: Graph): Graph {
  return cloneGraph(g);
}
