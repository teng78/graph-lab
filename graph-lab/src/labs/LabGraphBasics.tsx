// 第 1 章 1.1–1.3：可编辑的图 + 度数表 / 邻接表 / 邻接矩阵三视图实时同步；点选顶点联动高亮；点选子图判定生成 / 导出子图。
import React from 'react';
import {
  adjacency,
  compareLabel,
  degree,
  inDegree,
  outAdjacency,
  outDegree,
  relabel,
  type EdgeId,
  type Graph,
  type VertexId,
} from '../core/graph';
import type { MarkRole } from '../core/steps';
import { specToGraph } from '../content/spec';
import { GraphCanvas } from '../ui/GraphCanvas';
import { GraphEditorPanel } from '../ui/GraphEditorPanel';
import type { LabProps } from './LabView';
import { LabHead } from './LabHead';

type ViewParam = 'all' | 'degree' | 'adjlist' | 'matrix';

const secTitle: React.CSSProperties = {
  fontSize: 12,
  fontWeight: 700,
  color: 'var(--ink-3)',
  letterSpacing: '0.06em',
  margin: '12px 0 2px',
};

export function LabGraphBasics({ spec }: LabProps) {
  const view = (spec.params?.view as ViewParam | undefined) ?? 'all';
  const base = React.useMemo(() => specToGraph(spec.graph), [spec.graph]);

  const [graph, setGraph] = React.useState<Graph>(base);
  const [selV, setSelV] = React.useState<VertexId | null>(null);
  const [pick, setPick] = React.useState<'view' | 'subgraph'>('view');
  const [subV, setSubV] = React.useState<Set<string>>(() => new Set());
  const [subE, setSubE] = React.useState<Set<string>>(() => new Set());
  const [renameTarget, setRenameTarget] = React.useState('');
  const [renameText, setRenameText] = React.useState('');
  const [renameMsg, setRenameMsg] = React.useState<{ ok: boolean; text: string } | null>(null);

  React.useEffect(() => {
    setGraph(base);
    setSelV(null);
    setSubV(new Set());
    setSubE(new Set());
    setRenameMsg(null);
  }, [base]);

  const labelOf = React.useMemo(() => new Map(graph.vertices.map((v) => [v.id, v.label] as const)), [graph]);
  const name = (id: VertexId) => labelOf.get(id) ?? id;
  const edgeName = (e: { u: VertexId; v: VertexId }) => `${name(e.u)}–${name(e.v)}`;

  const sorted = React.useMemo(
    () =>
      [...graph.vertices].sort(
        (a, b) => compareLabel(a.label, b.label) || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0),
      ),
    [graph],
  );
  const adj = React.useMemo(() => (graph.directed ? outAdjacency(graph) : adjacency(graph)), [graph]);

  const cur = selV && graph.vertices.some((v) => v.id === selV) ? selV : null;
  const neighborSet = React.useMemo(() => {
    const s = new Set<VertexId>();
    if (!cur) return s;
    for (const a of adj.get(cur) ?? []) s.add(a.to);
    return s;
  }, [adj, cur]);

  const matrix = React.useMemo(() => {
    const n = sorted.length;
    const idx = new Map(sorted.map((v, i) => [v.id, i] as const));
    const m: number[][] = Array.from({ length: n }, () => new Array<number>(n).fill(0));
    for (const e of graph.edges) {
      const i = idx.get(e.u);
      const j = idx.get(e.v);
      if (i === undefined || j === undefined) continue;
      if (graph.directed) m[i][j] += 1;
      else if (i === j) m[i][i] += 1; // 自环只在矩阵对角线上出现一次
      else {
        m[i][j] += 1;
        m[j][i] += 1;
      }
    }
    return m;
  }, [graph, sorted]);

  const dupLabels = React.useMemo(() => {
    const seen = new Map<string, number>();
    for (const v of graph.vertices) seen.set(v.label, (seen.get(v.label) ?? 0) + 1);
    return [...seen.entries()].filter(([, c]) => c > 1).map(([l]) => l);
  }, [graph]);

  const sub = React.useMemo(() => {
    const vIds = new Set<VertexId>();
    for (const id of subV) if (graph.vertices.some((v) => v.id === id)) vIds.add(id);
    const eIds = new Set<EdgeId>();
    for (const e of graph.edges) {
      if (!subE.has(e.id)) continue;
      eIds.add(e.id);
      vIds.add(e.u);
      vIds.add(e.v);
    }
    const h: Graph = {
      directed: graph.directed,
      vertices: graph.vertices.filter((v) => vIds.has(v.id)),
      edges: graph.edges.filter((e) => eIds.has(e.id)),
    };
    const spanning = h.vertices.length === graph.vertices.length;
    const missingEdges = graph.edges.filter((e) => vIds.has(e.u) && vIds.has(e.v) && !eIds.has(e.id));
    const induced = missingEdges.length === 0;
    const missingVertices = graph.vertices.filter((v) => !vIds.has(v.id));
    const seq = h.vertices.map((v) => degree(h, v.id)).sort((a, b) => b - a);
    return { h, vIds, eIds, spanning, induced, missingEdges, missingVertices, seq };
  }, [graph, subV, subE]);

  const verdict = (() => {
    if (sub.h.vertices.length === 0) {
      return { tone: '' as const, text: '在图上点选顶点或边来构成子图；选了边会自动带上它的两个端点。' };
    }
    const missE = sub.missingEdges.map(edgeName).join('、');
    const missV = sub.missingVertices.map((v) => v.label).join('、');
    if (sub.spanning && sub.induced) {
      return { tone: 'ok' as const, text: '既是生成子图，也是导出子图：顶点集与边集都等于原图（H = G）。' };
    }
    if (sub.spanning) {
      return { tone: 'ok' as const, text: `是生成子图（顶点集等于原图），但不是导出子图：还缺少边 ${missE}。` };
    }
    if (sub.induced) {
      return { tone: 'ok' as const, text: `是导出子图（顶点集内的边一条不少），但不是生成子图：还差顶点 ${missV}。` };
    }
    return { tone: 'bad' as const, text: `既不是生成子图也不是导出子图：还差顶点 ${missV}，并且缺少边 ${missE}。` };
  })();

  const marks = React.useMemo(() => {
    const vertices: Record<string, MarkRole[]> = {};
    const edges: Record<string, MarkRole[]> = {};
    if (pick === 'subgraph') {
      for (const id of sub.vIds) vertices[id] = ['selected'];
      for (const id of sub.eIds) edges[id] = ['selected'];
      for (const e of sub.missingEdges) edges[e.id] = ['missing'];
    }
    if (cur) {
      vertices[cur] = [...(vertices[cur] ?? []), 'current'];
      for (const id of neighborSet) vertices[id] = [...(vertices[id] ?? []), 'highlight'];
    }
    return { vertices, edges };
  }, [pick, sub, cur, neighborSet]);

  const toggle = (set: Set<string>, id: string) => {
    const n = new Set(set);
    if (n.has(id)) n.delete(id);
    else n.add(id);
    return n;
  };

  const applyRename = () => {
    const id = renameTarget || cur;
    const target = graph.vertices.find((v) => v.id === id);
    if (!target) {
      setRenameMsg({ ok: false, text: '请先选中一个顶点，或在左边下拉框里选择要改名的顶点。' });
      return;
    }
    const next = renameText.trim();
    if (!next) {
      setRenameMsg({ ok: false, text: '标签不能为空。' });
      return;
    }
    if (next === target.label) {
      setRenameMsg({ ok: false, text: `顶点「${target.label}」的标签已经是「${next}」，无需修改。` });
      return;
    }
    const clash = graph.vertices.find((v) => v.id !== target.id && v.label === next);
    if (clash) {
      setRenameMsg({
        ok: false,
        text: `标签「${next}」已被另一个顶点占用（该顶点 ID 为 ${clash.id}）。标签必须唯一，请换一个。`,
      });
      return;
    }
    setGraph((g) => relabel(g, target.id, next));
    setRenameMsg({ ok: true, text: `已把顶点「${target.label}」改名为「${next}」，三块视图已同步。` });
    setRenameText('');
  };

  const showDegree = view === 'all' || view === 'degree';
  const showAdj = view === 'all' || view === 'adjlist';
  const showMatrix = view === 'all' || view === 'matrix';

  const marker = (id: VertexId) => (id === cur ? '▸ ' : neighborSet.has(id) ? '+ ' : '');
  const rowCls = (id: VertexId) => (id === cur ? 'changed' : undefined);

  const selectBtn = (id: VertexId, label: string) => (
    <button
      onClick={() => setSelV(id)}
      aria-pressed={id === cur}
      aria-label={`选中顶点 ${label}`}
      style={{ padding: '1px 6px', fontSize: 13 }}
    >
      {marker(id)}
      {label}
    </button>
  );

  return (
    <div>
      <LabHead spec={spec} />

      <div style={secTitle}>可编辑的图</div>
      <GraphEditorPanel
        graph={graph}
        onStructureChange={(g) => setGraph(g)}
        onLayoutChange={(g) => setGraph(g)}
        allowed={spec.allowed}
        onReset={() => {
          setGraph(base);
          setSelV(null);
          setSubV(new Set());
          setSubE(new Set());
          setRenameMsg(null);
        }}
      />

      <div className="row">
        <span className="hint">在图上点选：</span>
        <button className={pick === 'view' ? 'active' : ''} onClick={() => setPick('view')}>
          点选顶点看联动
        </button>
        <button className={pick === 'subgraph' ? 'active' : ''} onClick={() => setPick('subgraph')}>
          选子图
        </button>
        <button onClick={() => setSelV(null)} disabled={!cur}>
          取消选中
        </button>
        {pick === 'subgraph' && (
          <button
            onClick={() => {
              setSubV(new Set());
              setSubE(new Set());
            }}
          >
            清空所选
          </button>
        )}
        <span className="chip">点数 {graph.vertices.length}</span>
        <span className="chip">边数 {graph.edges.length}</span>
      </div>

      <GraphCanvas
        graph={graph}
        marks={marks}
        readOnly
        showToolbar={false}
        ariaLabel="点选用的图"
        onVertexClick={(id) => {
          if (pick === 'subgraph') setSubV((s) => toggle(s, id));
          else setSelV(id);
        }}
        onEdgeClick={(id) => {
          if (pick === 'subgraph') setSubE((s) => toggle(s, id));
        }}
      />
      <div className="hint">
        {pick === 'subgraph'
          ? '选子图模式：点顶点、点边切换是否选入；已选顶点/边标「已选」，顶点集内还没选的边标「未覆盖」。'
          : '点选模式：点一个顶点，下方三块视图会同步高亮它的行、列与邻点。'}
      </div>

      {dupLabels.length > 0 && (
        <div className="feedback bad">
          存在重复标签：{dupLabels.join('、')}。标签必须唯一，请用下面的「重命名顶点」改正，否则邻接表与矩阵会混淆。
        </div>
      )}

      <div className="row">
        <span className="hint">重命名顶点：</span>
        <select
          aria-label="要重命名的顶点"
          value={renameTarget || cur || ''}
          onChange={(e) => setRenameTarget(e.target.value)}
        >
          <option value="">（当前选中的顶点）</option>
          {sorted.map((v) => (
            <option key={v.id} value={v.id}>
              {v.label}
            </option>
          ))}
        </select>
        <input
          type="text"
          value={renameText}
          style={{ width: 140 }}
          aria-label="新标签"
          placeholder="新标签"
          onChange={(e) => setRenameText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') applyRename();
          }}
        />
        <button onClick={applyRename}>重命名</button>
      </div>
      {renameMsg && <div className={`feedback ${renameMsg.ok ? 'ok' : 'bad'}`}>{renameMsg.text}</div>}

      <div className="hint">
        标记说明：<code>▸</code> 当前选中的顶点，<code>+</code> 它的邻点；高亮同时用加粗与底色表示，不单靠颜色。
      </div>

      {pick === 'subgraph' && (
        <div>
          <div style={secTitle}>子图判定</div>
          <div className={`feedback ${verdict.tone}`}>{verdict.text}</div>
          <div className="row">
            <span className="chip">子图点数 {sub.h.vertices.length}</span>
            <span className="chip">子图边数 {sub.h.edges.length}</span>
            <span className="chip">度数序列（降序）{sub.seq.length ? sub.seq.join(' ') : '—'}</span>
          </div>
          <div className="hint">
            生成子图：顶点集等于原图（边可以少）；导出子图：顶点集内原图的边一条不少（顶点可以少）。
          </div>
        </div>
      )}

      {showDegree && (
        <div>
          <div style={secTitle}>① 度数表</div>
          <div className="table-scroll">
          <table className="data">
            <thead>
              <tr>
                <th>顶点</th>
                {graph.directed ? (
                  <>
                    <th>出度</th>
                    <th>入度</th>
                    <th>度（出+入）</th>
                  </>
                ) : (
                  <th>度</th>
                )}
                <th>邻点列表</th>
              </tr>
            </thead>
            <tbody>
              {sorted.map((v) => (
                <tr key={v.id}>
                  <td className={rowCls(v.id)}>{selectBtn(v.id, v.label)}</td>
                  {graph.directed ? (
                    <>
                      <td className="num">{outDegree(graph, v.id)}</td>
                      <td className="num">{inDegree(graph, v.id)}</td>
                      <td className="num">{degree(graph, v.id)}</td>
                    </>
                  ) : (
                    <td className="num">{degree(graph, v.id)}</td>
                  )}
                  <td>{(adj.get(v.id) ?? []).map((a) => name(a.to)).join('、') || '—'}</td>
                </tr>
              ))}
              {sorted.length === 0 && (
                <tr>
                  <td colSpan={graph.directed ? 5 : 3}>图里还没有顶点。</td>
                </tr>
              )}
            </tbody>
          </table>
          </div>
          <div className="hint">
            {graph.directed
              ? '有向图：邻点列表列出的是出邻点；度 = 出度 + 入度（教材定义），自环对出度和入度各贡献 1。'
              : '无向图：自环在邻点列表里出现两次，对度贡献 2。'}
          </div>
        </div>
      )}

      {showAdj && (
        <div>
          <div style={secTitle}>② 邻接表</div>
          <div className="table-scroll">
          <table className="data">
            <thead>
              <tr>
                <th>顶点</th>
                <th>邻接表</th>
              </tr>
            </thead>
            <tbody>
              {sorted.map((v) => {
                const list = adj.get(v.id) ?? [];
                return (
                  <tr key={v.id}>
                    <td className={rowCls(v.id)}>{selectBtn(v.id, v.label)}</td>
                    <td style={{ fontFamily: 'var(--font-mono)' }}>
                      {v.label} → {list.length ? list.map((a) => name(a.to)).join('，') : '∅'}
                    </td>
                  </tr>
                );
              })}
              {sorted.length === 0 && (
                <tr>
                  <td colSpan={2}>图里还没有顶点。</td>
                </tr>
              )}
            </tbody>
          </table>
          </div>
        </div>
      )}

      {showMatrix && (
        <div>
          <div style={secTitle}>③ 邻接矩阵</div>
          <div style={{ overflowX: 'auto' }}>
            <div className="table-scroll">
            <table className="data">
              <thead>
                <tr>
                  <th>（行 / 列）</th>
                  {sorted.map((v) => (
                    <th key={v.id} className={rowCls(v.id)}>
                      {selectBtn(v.id, v.label)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {sorted.map((rv, i) => (
                  <tr key={rv.id}>
                    <th className={rowCls(rv.id)}>{selectBtn(rv.id, rv.label)}</th>
                    {sorted.map((cv, j) => {
                      const hl = rv.id === cur || cv.id === cur;
                      return (
                        <td key={cv.id} className={hl ? 'num changed' : 'num'}>
                          {matrix[i][j]}
                        </td>
                      );
                    })}
                  </tr>
                ))}
                {sorted.length === 0 && (
                  <tr>
                    <td>图里还没有顶点。</td>
                  </tr>
                )}
              </tbody>
            </table>
            </div>
          </div>
          <div className="hint">
            行列按顶点标签升序；单元格是两点间的边数（1 或重边条数），对角线是自环数，0 表示没有边。
            {graph.directed ? '有向图：第 i 行第 j 列表示 i → j 的弧数。' : ''}
          </div>
        </div>
      )}
    </div>
  );
}
