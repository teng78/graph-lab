import React from 'react';
import type { EdgeId, Graph, VertexId } from '../core/graph';
import type { MarkRole } from '../core/steps';

export interface CanvasMarks {
  vertices?: Record<string, MarkRole[]>;
  edges?: Record<string, MarkRole[]>;
}

export type CanvasMode = 'select' | 'add-vertex' | 'add-edge' | 'delete';

export interface GraphCanvasProps {
  graph: Graph;
  marks?: CanvasMarks;
  vertexLabels?: Record<string, string>;
  edgeLabels?: Record<string, string>;
  selectedVertex?: VertexId | null;
  selectedEdge?: EdgeId | null;
  onSelectVertex?: (id: VertexId | null) => void;
  onSelectEdge?: (id: EdgeId | null) => void;
  onMoveVertex?: (id: VertexId, x: number, y: number) => void;
  onAddVertex?: (x: number, y: number) => void;
  onAddEdge?: (u: VertexId, v: VertexId) => void;
  onDeleteVertex?: (id: VertexId) => void;
  onDeleteEdge?: (id: EdgeId) => void;
  onVertexClick?: (id: VertexId) => void;
  onEdgeClick?: (id: EdgeId) => void;
  readOnly?: boolean;
  showWeights?: boolean;
  /** 按连通分量分色（每组一个颜色 + 序号角标，不单靠颜色区分） */
  componentGroups?: VertexId[][];
  height?: number;
  mode?: CanvasMode;
  onModeChange?: (m: CanvasMode) => void;
  showToolbar?: boolean;
  ariaLabel?: string;
}

const W = 800;
const H = 560;
const R = 22;

const EDGE_PRIORITY: MarkRole[] = [
  'current',
  'path',
  'conflict',
  'missing',
  'selected',
  'bridge',
  'highlight',
  'back',
  'forward',
  'cross',
  'tree',
  'saturated',
  'residual',
  'matched',
];

const VERTEX_PRIORITY: MarkRole[] = [
  'current',
  'path',
  'conflict',
  'missing',
  'selected',
  'highlight',
  'cut',
  'removed',
  'source',
  'sink',
  'odd',
  'even',
  'finished',
  'discovered',
  'visited',
];

const COMPONENT_PALETTE = [
  '#2c4f8a',
  '#0f6f6b',
  '#7a2f6b',
  '#a3282d',
  '#8a6a12',
  '#3f6b2a',
  '#5a4a8a',
  '#8a4a2a',
];

function has(marks: Record<string, MarkRole[]> | undefined, id: string, role: MarkRole) {
  return !!marks?.[id]?.includes(role);
}

function topRole(marks: Record<string, MarkRole[]> | undefined, id: string, order: MarkRole[]): MarkRole | null {
  const list = marks?.[id];
  if (!list || list.length === 0) return null;
  for (const r of order) if (list.includes(r)) return r;
  return list[0];
}

function edgeStyle(role: MarkRole | null): {
  stroke: string;
  width: number;
  dash?: string;
  double?: boolean;
  tag?: string;
} {
  switch (role) {
    case 'current':
      return { stroke: 'var(--amber)', width: 4.2, tag: '当前' };
    case 'path':
      return { stroke: 'var(--amber)', width: 4.6, dash: '11 5', tag: '路径' };
    case 'conflict':
      return { stroke: 'var(--crimson)', width: 4.2, tag: '冲突' };
    case 'missing':
      return { stroke: 'var(--crimson)', width: 3.2, dash: '6 4', tag: '未覆盖' };
    case 'selected':
      return { stroke: 'var(--teal)', width: 4.4, tag: '已选' };
    case 'bridge':
      return { stroke: 'var(--crimson)', width: 4, double: true, tag: '割边' };
    case 'highlight':
      return { stroke: 'var(--teal)', width: 3.8, tag: '高亮' };
    case 'back':
      return { stroke: 'var(--plum)', width: 2.6, dash: '7 4', tag: '回边' };
    case 'forward':
    case 'cross':
      return { stroke: 'var(--ink-2)', width: 2.2, dash: '2 4', tag: role === 'forward' ? '前向边' : '横叉边' };
    case 'tree':
      return { stroke: 'var(--deep)', width: 3.2, tag: '树边' };
    case 'saturated':
      return { stroke: 'var(--plum)', width: 3.2, tag: '饱和' };
    case 'residual':
      return { stroke: 'var(--teal)', width: 2.4, dash: '3 4', tag: '残量' };
    case 'matched':
      return { stroke: 'var(--teal)', width: 4.2, tag: '匹配边' };
    case 'unmatched':
      return { stroke: 'var(--ink-3)', width: 1.8, dash: '5 4', tag: '未匹配' };
    default:
      return { stroke: 'var(--ink-3)', width: 1.8 };
  }
}

function vertexStyle(role: MarkRole | null): {
  fill: string;
  stroke: string;
  width: number;
  dash?: string;
  ring?: string;
  tag?: string;
  opacity?: number;
} {
  switch (role) {
    case 'current':
      return { fill: 'var(--amber-soft)', stroke: 'var(--amber)', width: 3.6, tag: '当前' };
    case 'path':
    case 'highlight':
      return { fill: 'var(--amber-soft)', stroke: 'var(--amber)', width: 3 };
    case 'conflict':
      return { fill: 'var(--amber-soft)', stroke: 'var(--crimson)', width: 3.4, tag: '冲突' };
    case 'selected':
      return { fill: 'var(--paper)', stroke: 'var(--teal)', width: 3.4, ring: 'var(--teal)', tag: '已选' };
    case 'missing':
      return { fill: 'var(--paper)', stroke: 'var(--crimson)', width: 2.8, dash: '5 3', tag: '未覆盖' };
    case 'cut':
      return { fill: 'var(--paper)', stroke: 'var(--crimson)', width: 3, ring: 'var(--crimson)', tag: '割点' };
    case 'removed':
      return { fill: 'var(--paper)', stroke: 'var(--ink-3)', width: 1.6, dash: '4 3', opacity: 0.35, tag: '已删' };
    case 'source':
      return { fill: 'var(--paper)', stroke: 'var(--deep)', width: 3.2, tag: '源' };
    case 'sink':
      return { fill: 'var(--paper)', stroke: 'var(--plum)', width: 3.2, tag: '汇' };
    case 'odd':
      return { fill: 'var(--paper)', stroke: 'var(--crimson)', width: 2.6, tag: '奇' };
    case 'even':
      return { fill: 'var(--paper)', stroke: 'var(--teal)', width: 2.6, tag: '偶' };
    case 'finished':
      return { fill: 'var(--paper)', stroke: 'var(--ink-3)', width: 2.2, dash: '5 3' };
    case 'discovered':
    case 'visited':
      return { fill: 'var(--paper-2)', stroke: 'var(--deep)', width: 2.6 };
    default:
      return { fill: 'var(--paper)', stroke: 'var(--ink-2)', width: 1.8 };
  }
}

function legendEdge(tag: string): { stroke: string; width: number; dash?: string } {
  switch (tag) {
    case '树边':
      return { stroke: 'var(--deep)', width: 3.4 };
    case '回边':
      return { stroke: 'var(--plum)', width: 2.6, dash: '7 4' };
    case '割边':
      return { stroke: 'var(--crimson)', width: 3.4 };
    case '当前':
      return { stroke: 'var(--amber)', width: 3.4 };
    case '路径':
      return { stroke: 'var(--amber)', width: 3.4, dash: '11 5' };
    case '冲突':
      return { stroke: 'var(--crimson)', width: 3.4 };
    case '未覆盖':
      return { stroke: 'var(--crimson)', width: 3, dash: '6 4' };
    case '已选':
      return { stroke: 'var(--teal)', width: 3.8 };
    case '高亮':
      return { stroke: 'var(--teal)', width: 3.2 };
    case '匹配边':
      return { stroke: 'var(--teal)', width: 3.4 };
    case '饱和':
      return { stroke: 'var(--plum)', width: 3 };
    case '残量':
      return { stroke: 'var(--teal)', width: 2.4, dash: '3 4' };
    case '未匹配':
      return { stroke: 'var(--ink-3)', width: 1.8, dash: '5 4' };
    case '前向边':
    case '横叉边':
      return { stroke: 'var(--ink-2)', width: 2.2, dash: '2 4' };
    default:
      return { stroke: 'var(--ink-3)', width: 2 };
  }
}

function legendVertex(tag: string): { fill: string; stroke: string } {
  switch (tag) {
    case '当前':
      return { fill: 'var(--amber-soft)', stroke: 'var(--amber)' };
    case '冲突':
      return { fill: 'var(--amber-soft)', stroke: 'var(--crimson)' };
    case '割点':
      return { fill: 'var(--paper)', stroke: 'var(--crimson)' };
    case '已选':
      return { fill: 'var(--paper)', stroke: 'var(--teal)' };
    case '未覆盖':
      return { fill: 'var(--paper)', stroke: 'var(--crimson)' };
    case '源':
      return { fill: 'var(--paper)', stroke: 'var(--deep)' };
    case '汇':
      return { fill: 'var(--paper)', stroke: 'var(--plum)' };
    case '奇':
      return { fill: 'var(--paper)', stroke: 'var(--crimson)' };
    case '偶':
      return { fill: 'var(--paper)', stroke: 'var(--teal)' };
    case '已删':
      return { fill: 'var(--paper)', stroke: 'var(--ink-3)' };
    default:
      return { fill: 'var(--paper)', stroke: 'var(--ink-2)' };
  }
}

export function GraphCanvas(props: GraphCanvasProps) {
  const {
    graph,
    marks,
    vertexLabels,
    edgeLabels,
    selectedVertex,
    selectedEdge,
    onSelectVertex,
    onSelectEdge,
    onMoveVertex,
    onAddVertex,
    onAddEdge,
    onDeleteVertex,
    onDeleteEdge,
    onVertexClick,
    onEdgeClick,
    readOnly = false,
    showWeights,
    componentGroups,
    height,
    mode = 'select',
    onModeChange,
    showToolbar = true,
    ariaLabel,
  } = props;

  const svgRef = React.useRef<SVGSVGElement | null>(null);
  const [drag, setDrag] = React.useState<{ id: VertexId; dx: number; dy: number } | null>(null);
  const [pending, setPending] = React.useState<VertexId | null>(null);
  const [innerMode, setInnerMode] = React.useState<CanvasMode>(mode);
  const curMode = onModeChange ? mode : innerMode;
  const setMode = (m: CanvasMode) => {
    if (onModeChange) onModeChange(m);
    else setInnerMode(m);
    setPending(null);
  };

  const pos = React.useMemo(() => new Map(graph.vertices.map((v) => [v.id, v] as const)), [graph]);
  const compIndex = React.useMemo(() => {
    const m = new Map<VertexId, number>();
    (componentGroups ?? []).forEach((grp, i) => grp.forEach((id) => m.set(id, i)));
    return m;
  }, [componentGroups]);

  const toSvg = (e: { clientX: number; clientY: number }): { x: number; y: number } => {
    const svg = svgRef.current;
    if (!svg) return { x: 0, y: 0 };
    const pt = svg.createSVGPoint();
    pt.x = e.clientX;
    pt.y = e.clientY;
    const ctm = svg.getScreenCTM();
    if (!ctm) return { x: 0, y: 0 };
    const p = pt.matrixTransform(ctm.inverse());
    return { x: p.x, y: p.y };
  };

  const onPointerDownVertex = (e: React.PointerEvent, id: VertexId) => {
    e.stopPropagation();
    if (readOnly) {
      onSelectVertex?.(id);
      onVertexClick?.(id);
      return;
    }
    if (curMode === 'delete') {
      onDeleteVertex?.(id);
      return;
    }
    if (curMode === 'add-edge') {
      if (!pending) setPending(id);
      else if (pending !== id) {
        onAddEdge?.(pending, id);
        setPending(null);
      } else setPending(null);
      return;
    }
    onSelectVertex?.(id);
    onVertexClick?.(id);
    if (onMoveVertex) {
      const p = toSvg(e);
      const v = pos.get(id);
      if (v) {
        setDrag({ id, dx: p.x - v.x, dy: p.y - v.y });
        (e.target as Element).setPointerCapture?.(e.pointerId);
      }
    }
  };

  const onPointerMove = (e: React.PointerEvent) => {
    if (!drag) return;
    const p = toSvg(e);
    onMoveVertex?.(drag.id, Math.max(30, Math.min(W - 30, p.x - drag.dx)), Math.max(30, Math.min(H - 30, p.y - drag.dy)));
  };

  const onPointerUp = () => setDrag(null);

  const onBackgroundClick = (e: React.MouseEvent<SVGSVGElement>) => {
    if (readOnly) return;
    if (curMode === 'add-vertex') {
      const p = toSvg(e);
      onAddVertex?.(p.x, p.y);
      return;
    }
    onSelectVertex?.(null);
    onSelectEdge?.(null);
    setPending(null);
  };

  const edgePath = (e: Graph['edges'][number]) => {
    const a = pos.get(e.u);
    const b = pos.get(e.v);
    if (!a || !b) return null;
    if (e.u === e.v) {
      const r = 16;
      return {
        d: `M ${a.x - R * 0.7} ${a.y - R * 0.7} a ${r} ${r} 0 1 1 ${R * 1.4} 0`,
        mx: a.x,
        my: a.y - R - 18,
      };
    }
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const len = Math.hypot(dx, dy) || 1;
    const ux = dx / len;
    const uy = dy / len;
    const sx = a.x + ux * R;
    const sy = a.y + uy * R;
    const ex = b.x - ux * (R + (graph.directed ? 8 : 0));
    const ey = b.y - uy * (R + (graph.directed ? 8 : 0));
    return { d: `M ${sx} ${sy} L ${ex} ${ey}`, mx: (sx + ex) / 2, my: (sy + ey) / 2, ux, uy };
  };

  const vertexAction = Boolean(onVertexClick || onSelectVertex || (!readOnly &&
    (curMode === 'delete' ? onDeleteVertex : curMode === 'add-edge' && onAddEdge)));
  const edgeAction = Boolean(onEdgeClick || onSelectEdge || (!readOnly && curMode === 'delete' && onDeleteEdge));
  const selectEdge = (id: EdgeId) => {
    onSelectEdge?.(id);
    onEdgeClick?.(id);
    if (!readOnly && curMode === 'delete') onDeleteEdge?.(id);
  };

  const usedEdgeTags = new Set<string>();
  const usedVertexTags = new Set<string>();

  return (
    <div className="canvas-wrap">
      {!readOnly && showToolbar && (
        <div className="canvas-toolbar">
          <button className={curMode === 'select' ? 'active' : ''} onClick={() => setMode('select')}>
            选择 / 拖动
          </button>
          <button className={curMode === 'add-vertex' ? 'active' : ''} onClick={() => setMode('add-vertex')}>
            加顶点
          </button>
          <button className={curMode === 'add-edge' ? 'active' : ''} onClick={() => setMode('add-edge')}>
            连边
          </button>
          <button className={curMode === 'delete' ? 'active' : ''} onClick={() => setMode('delete')}>
            删除
          </button>
          <span className="hint" style={{ marginLeft: 'auto' }}>
            {curMode === 'add-edge'
              ? pending
                ? '再点一个顶点完成连边'
                : '先点一个顶点'
              : curMode === 'add-vertex'
                ? '点击空白处加顶点'
                : curMode === 'delete'
                  ? '点击顶点或边将其删除'
                  : '拖动顶点可调整布局（不影响进度）'}
          </span>
        </div>
      )}
      <svg
        ref={svgRef}
        viewBox={`0 0 ${W} ${H}`}
        role={edgeAction || vertexAction ? "group" : "img"}
        aria-label={ariaLabel ?? '图的可视化'}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerLeave={onPointerUp}
        onPointerCancel={onPointerUp}
        onClick={onBackgroundClick}
        style={height ? { maxHeight: height } : undefined}
      >
        <defs>
          <marker id="arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M 0 0 L 10 5 L 0 10 z" fill="var(--ink-2)" />
          </marker>
          <marker id="arrow-tree" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M 0 0 L 10 5 L 0 10 z" fill="var(--deep)" />
          </marker>
          <marker id="arrow-current" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M 0 0 L 10 5 L 0 10 z" fill="var(--amber)" />
          </marker>
        </defs>

        {graph.edges.map((e) => {
          const p = edgePath(e);
          if (!p) return null;
          const role = topRole(marks?.edges, e.id, EDGE_PRIORITY);
          const st = edgeStyle(role);
          if (st.tag) usedEdgeTags.add(st.tag);
          const isSel = selectedEdge === e.id;
          const label = edgeLabels?.[e.id] ?? (showWeights ? String(e.w) : undefined);
          const mid = { x: p.mx, y: p.my };
          const off = p.ux !== undefined ? { x: -p.uy! * 12, y: p.ux! * 12 } : { x: 0, y: -14 };
          return (
            <g
              key={e.id}
              style={{ cursor: edgeAction ? 'pointer' : 'default' }}
              tabIndex={edgeAction ? 0 : undefined}
              role={edgeAction ? 'button' : undefined}
              aria-label={edgeAction ? `边 ${pos.get(e.u)?.label} 到 ${pos.get(e.v)?.label}${st.tag ? '（' + st.tag + '）' : ''}` : undefined}
              onKeyDown={(event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                  event.preventDefault();
                  selectEdge(e.id);
                }
              }}
              onClick={(ev) => {
                ev.stopPropagation();
                selectEdge(e.id);
              }}
            >
              <path d={p.d} vectorEffect="non-scaling-stroke" stroke="transparent" strokeWidth={16} fill="none" />
              {st.double && (
                <path
                  d={p.d}
                  stroke={st.stroke}
                  strokeWidth={st.width + 4}
                  fill="none"
                  opacity={0.28}
                  strokeLinecap="round"
                />
              )}
              <path
                d={p.d}
                stroke={isSel ? 'var(--amber)' : st.stroke}
                strokeWidth={isSel ? st.width + 1.2 : st.width}
                strokeDasharray={st.dash}
                fill="none"
                strokeLinecap="round"
                markerEnd={
                  graph.directed
                    ? role === 'tree'
                      ? 'url(#arrow-tree)'
                      : role === 'current'
                        ? 'url(#arrow-current)'
                        : 'url(#arrow)'
                    : undefined
                }
              />
              {(label || st.tag) && (
                <text
                  x={mid.x + off.x}
                  y={mid.y + off.y}
                  textAnchor="middle"
                  fontSize={13}
                  fontFamily="var(--font-ui)"
                  fill="var(--ink-2)"
                  stroke="var(--paper)"
                  strokeWidth={3}
                  paintOrder="stroke"
                >
                  {[label, st.tag].filter(Boolean).join(' · ')}
                </text>
              )}
            </g>
          );
        })}

        {graph.vertices.map((v) => {
          const role = topRole(marks?.vertices, v.id, VERTEX_PRIORITY);
          const st = vertexStyle(role);
          if (st.tag) usedVertexTags.add(st.tag);
          const isSel = selectedVertex === v.id || pending === v.id;
          const ci = compIndex.get(v.id);
          const extra = vertexLabels?.[v.id];
          return (
            <g
              key={v.id}
              transform={`translate(${v.x}, ${v.y})`}
              style={{ cursor: !readOnly && onMoveVertex ? 'grab' : vertexAction ? 'pointer' : 'default',
                touchAction: !readOnly && onMoveVertex ? 'none' : 'auto', opacity: st.opacity ?? 1 }}
              onPointerDown={(e) => onPointerDownVertex(e, v.id)}
              onClick={(e) => e.stopPropagation()}
              tabIndex={vertexAction ? 0 : undefined}
              role={vertexAction ? 'button' : undefined}
              aria-label={`顶点 ${v.label}${st.tag ? `（${st.tag}）` : ''}`}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onSelectVertex?.(v.id);
                  onVertexClick?.(v.id);
                  if (!readOnly && curMode === 'delete') onDeleteVertex?.(v.id);
                  if (!readOnly && curMode === 'add-edge') {
                    if (!pending) setPending(v.id);
                    else if (pending !== v.id) {
                      onAddEdge?.(pending, v.id);
                      setPending(null);
                    }
                  }
                }
              }}
            >
              {st.ring && <circle r={R + 6} fill="none" stroke={st.ring} strokeWidth={1.6} strokeDasharray="3 3" />}
              <circle
                r={R}
                fill={ci !== undefined ? COMPONENT_PALETTE[ci % COMPONENT_PALETTE.length] : st.fill}
                fillOpacity={ci !== undefined ? 0.16 : 1}
                stroke={isSel ? 'var(--amber)' : st.stroke}
                strokeWidth={isSel ? st.width + 1.4 : st.width}
                strokeDasharray={st.dash}
              />
              <text
                textAnchor="middle"
                dy="0.36em"
                fontSize={17}
                fontFamily="var(--font-ui)"
                fontWeight={700}
                fill="var(--ink)"
              >
                {v.label}
              </text>
              {ci !== undefined && (
                <text
                  x={R - 4}
                  y={-R + 2}
                  textAnchor="middle"
                  fontSize={11}
                  fontFamily="var(--font-ui)"
                  fill="var(--ink-2)"
                >
                  #{ci + 1}
                </text>
              )}
              {st.tag && (
                <text
                  y={-R - 8}
                  textAnchor="middle"
                  fontSize={12}
                  fontFamily="var(--font-ui)"
                  fontWeight={700}
                  fill={st.stroke}
                  stroke="var(--paper)"
                  strokeWidth={3}
                  paintOrder="stroke"
                >
                  {st.tag}
                </text>
              )}
              {extra && (
                <text
                  y={R + 16}
                  textAnchor="middle"
                  fontSize={12.5}
                  fontFamily="var(--font-mono)"
                  fill="var(--ink-2)"
                  stroke="var(--paper)"
                  strokeWidth={3}
                  paintOrder="stroke"
                >
                  {extra}
                </text>
              )}
            </g>
          );
        })}
      </svg>
      {(usedEdgeTags.size > 0 || usedVertexTags.size > 0 || componentGroups) && (
        <div className="canvas-legend">
          {[...usedEdgeTags].map((t) => {
            const lg = legendEdge(t);
            return (
              <span className="lg" key={`e-${t}`}>
                <svg width="26" height="10" aria-hidden>
                  <line
                    x1="1"
                    y1="5"
                    x2="25"
                    y2="5"
                    stroke={lg.stroke}
                    strokeWidth={lg.width}
                    strokeDasharray={lg.dash}
                  />
                </svg>
                {t}
              </span>
            );
          })}
          {[...usedVertexTags].map((t) => {
            const lg = legendVertex(t);
            return (
              <span className="lg" key={`v-${t}`}>
                <svg width="16" height="16" aria-hidden>
                  <circle cx="8" cy="8" r="6" fill={lg.fill} stroke={lg.stroke} strokeWidth="2" />
                </svg>
                {t}
              </span>
            );
          })}
          {componentGroups && (
            <span className="lg">
              颜色 + <code>#序号</code> 表示不同连通分量
            </span>
          )}
        </div>
      )}
    </div>
  );
}
