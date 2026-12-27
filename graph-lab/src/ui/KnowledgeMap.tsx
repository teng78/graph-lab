// 知识关系图：用 SVG 画全站小节的前置与后续关系。
// 节点、边、章标题全部来自 src/content 的真实数据；没有关系数据的小节如实标灰并说明，不臆造连线。
import React from 'react';
import { chapters, sectionById } from '../content';
import { studySections as sections, studyRoutes, petersenRoute } from '../content/study';
import { questionById } from '../content/thinking';
import { MiniPlayer } from './visuals/VisualLesson';
import { questionCases } from './visuals/bindings';
import { Icon } from './Icon';
import { sectionIdFor } from '../content/guides';
import { useProgress } from '../store/progress';
import { Link, navigate, QuestionLink, useRoute } from './Router';
import '../styles/tools.css';

const NODE_W = 208;
const NODE_H = 56;
const COL_GAP = 268;
const ROW_GAP = 82;
const PAD_X = 20;
const PAD_Y = 18;
const HEAD_H = 34;
const MIN_ZOOM = 0.35;
const MAX_ZOOM = 2;

type EdgeKind = 'requires' | 'usedBy';

interface BaseNode {
  id: string;
  number: string;
  title: string;
  chapter: number;
  page: number;
  /** 只保留指向真实小节的引用 */
  requires: string[];
  usedBy: string[];
  order: number;
  depth: number;
  /** requires 与 usedBy 都为空 */
  isolated: boolean;
}

interface Edge {
  from: string;
  to: string;
  /** 画线用的主类型：同一对关系若两边都登记了，以 requires 为准 */
  kind: EdgeKind;
  /** 实际登记过的字段（requires / usedBy 可能同时出现） */
  kinds: EdgeKind[];
}

interface Dangling {
  from: string;
  to: string;
  kind: EdgeKind;
}

interface PositionedNode extends BaseNode {
  x: number;
  y: number;
}

interface Layout {
  nodes: PositionedNode[];
  heads: { number: number; title: string; x: number }[];
  width: number;
  height: number;
}

function buildGraph() {
  const order = new Map(sections.map((s, i) => [s.id, i] as const));
  const known = new Set(sections.map((s) => s.id));
  const edgeMap = new Map<string, Edge>();
  const dangling: Dangling[] = [];

  const push = (from: string, to: string, kind: EdgeKind) => {
    if (!known.has(from) || !known.has(to)) {
      dangling.push({ from, to, kind });
      return;
    }
    // 同一对关系在 requires 与 usedBy 里各登记一次时只画一条线
    const key = `${from}|${to}`;
    const cur = edgeMap.get(key);
    if (cur) {
      if (!cur.kinds.includes(kind)) cur.kinds.push(kind);
      if (kind === 'requires') cur.kind = 'requires';
      return;
    }
    edgeMap.set(key, { from, to, kind, kinds: [kind] });
  };

  for (const s of sections) {
    for (const r of s.requires) push(r, s.id, 'requires'); // 前置 → 本节
    for (const u of s.usedBy) push(s.id, u, 'usedBy'); // 本节 → 后续
  }

  const edges = [...edgeMap.values()];

  // 分层：按最长前置链算深度（遇到环就断开，只影响排版不影响数据）
  const depth = new Map<string, number>();
  const visiting = new Set<string>();
  const calcDepth = (id: string): number => {
    const cached = depth.get(id);
    if (cached !== undefined) return cached;
    if (visiting.has(id)) return 0;
    visiting.add(id);
    const sec = sectionById.get(id);
    let d = 0;
    if (sec) {
      for (const r of sec.requires) {
        if (known.has(r)) d = Math.max(d, calcDepth(r) + 1);
      }
    }
    visiting.delete(id);
    depth.set(id, d);
    return d;
  };

  const nodes: BaseNode[] = sections.map((s) => ({
    id: s.id,
    number: s.number,
    title: s.title,
    chapter: s.chapter,
    page: s.page,
    requires: s.requires.filter((id) => known.has(id)),
    usedBy: s.usedBy.filter((id) => known.has(id)),
    order: order.get(s.id) ?? 0,
    depth: calcDepth(s.id),
    isolated: s.requires.length === 0 && s.usedBy.length === 0,
  }));

  return { nodes, edges, dangling, nodeById: new Map(nodes.map((n) => [n.id, n] as const)) };
}

/** 按章分列、按层分行排版。 */
function layout(ids: string[], nodeById: Map<string, BaseNode>): Layout {
  const byChapter = new Map<number, string[]>();
  for (const id of ids) {
    const n = nodeById.get(id);
    if (!n) continue;
    const list = byChapter.get(n.chapter);
    if (list) list.push(id);
    else byChapter.set(n.chapter, [id]);
  }

  const cols = [...byChapter.entries()].sort((a, b) => a[0] - b[0]);
  const pos = new Map<string, { x: number; y: number }>();
  const heads: Layout['heads'] = [];
  let maxRows = 1;

  cols.forEach(([chapterNumber, list], ci) => {
    list.sort((a, b) => {
      const na = nodeById.get(a)!;
      const nb = nodeById.get(b)!;
      return na.depth - nb.depth || na.order - nb.order;
    });
    const x = PAD_X + ci * COL_GAP;
    list.forEach((id, ri) => pos.set(id, { x, y: PAD_Y + HEAD_H + ri * ROW_GAP }));
    maxRows = Math.max(maxRows, list.length);
    const ch = chapters.find((c) => c.number === chapterNumber);
    heads.push({ number: chapterNumber, title: ch?.title ?? '', x });
  });

  const width = PAD_X * 2 + Math.max(0, cols.length - 1) * COL_GAP + NODE_W;
  const height = PAD_Y + HEAD_H + (maxRows - 1) * ROW_GAP + NODE_H + PAD_Y;

  const nodes: PositionedNode[] = [];
  for (const id of ids) {
    const n = nodeById.get(id);
    const p = pos.get(id);
    if (!n || !p) continue;
    nodes.push({ ...n, x: p.x, y: p.y });
  }
  return { nodes, heads, width, height };
}

function edgePath(a: PositionedNode, b: PositionedNode): string {
  const y1 = a.y + NODE_H / 2;
  const y2 = b.y + NODE_H / 2;
  if (a.x === b.x) {
    // 同一章内：向右绕一条弧
    const x = a.x + NODE_W;
    const bulge = 48;
    return `M ${x} ${y1} C ${x + bulge} ${y1}, ${x + bulge} ${y2}, ${x} ${y2}`;
  }
  const forward = a.x < b.x;
  const x1 = forward ? a.x + NODE_W : a.x;
  const x2 = forward ? b.x : b.x + NODE_W;
  const dx = Math.max(40, Math.abs(x2 - x1) * 0.5) * (forward ? 1 : -1);
  return `M ${x1} ${y1} C ${x1 + dx} ${y1}, ${x2 - dx} ${y2}, ${x2} ${y2}`;
}

/** SVG 里没有自动省略号，按字宽粗略截断。 */
function truncate(text: string, maxUnits: number): string {
  let units = 0;
  let out = '';
  for (const ch of text) {
    const w = ch.charCodeAt(0) > 0x2e80 ? 1 : 0.55;
    if (units + w > maxUnits) return `${out}…`;
    units += w;
    out += ch;
  }
  return out;
}

export function KnowledgeMap() {
  const {anchor}=useRoute();
  const k=Number(anchor?.match(/^petersen-(\d+)$/)?.[1]);
  if(petersenRoute[k-1])return <PetersenLesson chapter={k}/>;
  return <MapBrowser/>;
}

function PetersenLesson({chapter}:{chapter:number}){
  const item=petersenRoute[chapter-1];
  const q=questionById.get(item.q)!;
  const sid=sectionIdFor(q.section);
  const [number,initial]=questionCases[q.id];
  return <article className="petersen-study" id={'petersen-'+chapter}>
    <header>
      <Link to="map"><Icon name="back" size={16}/>知识关系图</Link>
      <span>教材图 1.6(a) · 第 {chapter} 章 / 10</span>
    </header>
    <h1>一张彼得森图，串起十章</h1>
    <nav className="pet-chapters" aria-label="切换串讲章节">
      {petersenRoute.map((x,i)=><a key={x.q} href={'#/map#petersen-'+(i+1)}
        aria-current={chapter===i+1?'step':undefined}><span>{i+1}</span>{x.tab}</a>)}
    </nav>
    <h2>{item.ask}</h2>
    <p>{item.bridge}</p>
    <MiniPlayer key={q.id} number={number} initial={initial} single/>
    <nav className="pet-reading" aria-label="本章对应的讲义与题目">
      <QuestionLink id={q.id} section={q.section}><Icon name="thinking" size={16}/>思考题 {q.id} 详解</QuestionLink>
      <Link to={sid+'#lesson'}>{q.section} {sectionById.get(sid)?.title}</Link>
      <Link to={sid+'#memory'}>第 {chapter} 章概念速记</Link>
    </nav>
    <footer>
      {chapter>1?<Link to={'map#petersen-'+(chapter-1)}><Icon name="back" size={16}/>上一问 · {petersenRoute[chapter-2].tab}</Link>
        :<Link to="sec-1-3#def-isomorphism">换画法还是同一张图吗</Link>}
      {chapter<10?<Link to={'map#petersen-'+(chapter+1)}>下一问 · {petersenRoute[chapter].tab}<Icon name="arrow" size={16}/></Link>
        :<Link to="map">更多串讲路线<Icon name="arrow" size={16}/></Link>}
    </footer>
  </article>;
}

function MapBrowser() {
  const progress = useProgress((s) => s.sections);
  const lastSection = useProgress((s) => s.lastSection);

  const [mode, setMode] = React.useState<'all' | 'focus'>('all');
  const [selected, setSelected] = React.useState<string | null>(null);
  const [hover, setHover] = React.useState<string | null>(null);
  const [zoom, setZoom] = React.useState(1);
  const [autoFit, setAutoFit] = React.useState(true);
  const [wrapW, setWrapW] = React.useState(0);
  const wrapRef = React.useRef<HTMLDivElement>(null);

  const graph = React.useMemo(() => buildGraph(), []);

  React.useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const measure = () => setWrapW(el.clientWidth);
    measure();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(measure) : null;
    if (ro) ro.observe(el);
    window.addEventListener('resize', measure);
    return () => {
      if (ro) ro.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, []);

  // 「只看当前小节」的基准：优先用选中的，其次用上次阅读位置
  const baseId = React.useMemo(() => {
    if (selected && graph.nodeById.has(selected)) return selected;
    if (graph.nodeById.has(lastSection)) return lastSection;
    return graph.nodes[0]?.id ?? null;
  }, [graph, selected, lastSection]);

  const focusBase = mode === 'focus' ? baseId : null;
  const activeId = hover ?? selected ?? focusBase;

  const visibleIds = React.useMemo(() => {
    if (!focusBase) return graph.nodes.map((n) => n.id);
    const n = graph.nodeById.get(focusBase);
    if (!n) return graph.nodes.map((x) => x.id);
    const keep = new Set<string>([n.id, ...n.requires, ...n.usedBy]);
    return graph.nodes.filter((x) => keep.has(x.id)).map((x) => x.id);
  }, [graph, focusBase]);

  const lay = React.useMemo(() => layout(visibleIds, graph.nodeById), [visibleIds, graph]);
  const visibleSet = React.useMemo(() => new Set(visibleIds), [visibleIds]);
  const edges = React.useMemo(
    () => graph.edges.filter((e) => visibleSet.has(e.from) && visibleSet.has(e.to)),
    [graph, visibleSet],
  );

  const active = activeId ? graph.nodeById.get(activeId) ?? null : null;
  const related = React.useMemo(() => {
    if (!active) return null;
    return new Set<string>([active.id, ...active.requires, ...active.usedBy]);
  }, [active]);

  const fitZoom = wrapW > 0 ? Math.min(1, Math.max(MIN_ZOOM, (wrapW - 10) / lay.width)) : 1;
  const effZoom = autoFit ? fitZoom : zoom;
  const bump = (d: number) => {
    const base = autoFit ? fitZoom : zoom;
    setAutoFit(false);
    setZoom(Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, Number((base + d).toFixed(2)))));
  };

  const isolated = React.useMemo(() => graph.nodes.filter((n) => n.isolated), [graph]);
  const labelOf = (id: string) => {
    const s = sectionById.get(id);
    return s ? `${s.number} ${s.title}` : id;
  };

  if (graph.nodes.length === 0) {
    return (
      <div className="tool-page kmap">
        <header className="section-head">
          <h1>知识关系图</h1>
        </header>
        <p className="hint">当前内容里还没有任何小节。</p>
      </div>
    );
  }

  return (
    <div className="tool-page kmap">
      <header className="section-head">
        <h1>知识关系图</h1>
        <div className="meta">
          全书 {graph.nodes.length} 节，共有 {graph.edges.length} 条知识关联。悬停查看一节的先修和后续内容，点击标题打开讲义。
        </div>
      </header>

      <Link className="pet-start" to="map#petersen-1">
        <Icon name="play" size={20}/><span><strong>一张彼得森图，串起十章</strong>从数路口出发，试着配对、投递、定向和染色。</span><Icon name="arrow" size={18}/>
      </Link>
      <details className="study-routes" open>
        <summary>按问题串讲</summary>
        {studyRoutes.map(route => <section key={route.title}>
          <h3>{route.title}</h3>
          <div>{route.text}</div>
          <nav aria-label={route.title}>{route.sections.map((n, i) => (
            <React.Fragment key={n}>
              {i > 0 && <span aria-hidden="true">→</span>}
              <Link to={sectionIdFor(n) + '#visual'}>{n} {sectionById.get(sectionIdFor(n))?.title}</Link>
            </React.Fragment>
          ))}</nav>
        </section>)}
      </details>
      <div className="kmap-toolbar no-print">
        <div className="kmap-seg" role="group" aria-label="视图模式">
          <button aria-pressed={mode === 'all'} onClick={() => setMode('all')}>
            看全图
          </button>
          <button aria-pressed={mode === 'focus'} onClick={() => setMode('focus')}>
            只看当前小节
          </button>
        </div>
        <span className="grow" />
        <div className="kmap-zoom" role="group" aria-label="缩放">
          <button onClick={() => bump(-0.1)} aria-label="缩小">
            −
          </button>
          <span className="kmap-zoom-val">{Math.round(effZoom * 100)}%</span>
          <button onClick={() => bump(0.1)} aria-label="放大">
            ＋
          </button>
          <button
            onClick={() => {
              setAutoFit(false);
              setZoom(1);
            }}
          >
            100%
          </button>
          <button aria-pressed={autoFit} onClick={() => setAutoFit(true)}>
            适应宽度
          </button>
        </div>
      </div>

      <div className="kmap-legend">
        <span className="lg">
          <span className="sw node" /> 小节（点击打开）
        </span>
        <span className="lg">
          <span className="sw req" /> 先修内容 → 本节
        </span>
        <span className="lg">
          <span className="sw used" /> 本节 → 后续应用
        </span>
        <span className="lg">
          <span className="sw focus" /> 当前选中 / 悬停
        </span>
        <span className="lg">
          <span className="sw read" /> 已读过
        </span>
        <span className="lg">
          <span className="sw iso" /> 无关系数据
        </span>
      </div>

      <div className="kmap-viewport" ref={wrapRef}>
        <svg
          className="kmap-svg"
          width={Math.round(lay.width * effZoom)}
          height={Math.round(lay.height * effZoom)}
          viewBox={`0 0 ${lay.width} ${lay.height}`}
          role="img"
          aria-label={`小节知识关系图：${lay.nodes.length} 个小节，${edges.length} 条关系`}
        >
          <defs>
            <marker id="kmap-arrow-requires" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
              <path d="M 0 1 L 9 5 L 0 9 z" style={{ fill: 'var(--deep)' }} />
            </marker>
            <marker id="kmap-arrow-usedBy" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
              <path d="M 0 1 L 9 5 L 0 9 z" style={{ fill: 'var(--teal)' }} />
            </marker>
          </defs>

          {lay.heads.map((h) => (
            <text key={h.number} className="kmap-head" x={h.x} y={PAD_Y + 14}>
              {truncate(`第 ${h.number} 章 ${h.title}`, 19)}
              <title>{`第 ${h.number} 章 ${h.title}`}</title>
            </text>
          ))}

          {edges.map((e) => {
            const a = lay.nodes.find((n) => n.id === e.from);
            const b = lay.nodes.find((n) => n.id === e.to);
            if (!a || !b) return null;
            const touching = !!active && (e.from === active.id || e.to === active.id);
            const cls = [
              'kmap-edge',
              e.kind,
              related && !touching ? 'is-dim' : '',
              touching ? 'is-hl' : '',
            ]
              .filter(Boolean)
              .join(' ');
            return (
              <path
                key={`${e.from}|${e.to}`}
                className={cls}
                d={edgePath(a, b)}
                markerEnd={`url(#kmap-arrow-${e.kind})`}
              >
                <title>
                  {e.kinds.length === 2
                    ? `${labelOf(e.from)} 是 ${labelOf(e.to)} 的前置`
                    : e.kind === 'requires'
                      ? `${labelOf(e.from)} 是 ${labelOf(e.to)} 的前置（requires）`
                      : `${labelOf(e.to)} 用到了 ${labelOf(e.from)}（usedBy）`}
                </title>
              </path>
            );
          })}

          {lay.nodes.map((n) => {
            const read = (progress[n.id]?.visits ?? 0) > 0;
            const cls = [
              'kmap-node',
              n.isolated ? 'is-iso' : '',
              read ? 'is-read' : '',
              n.id === activeId ? 'is-focus' : '',
              related && !related.has(n.id) ? 'is-dim' : '',
            ]
              .filter(Boolean)
              .join(' ');
            return (
              <g
                key={n.id}
                className={cls}
                transform={`translate(${n.x},${n.y})`}
                role="button"
                tabIndex={0}
                aria-label={`${n.number} ${n.title}，前置 ${n.requires.length} 个，后续 ${n.usedBy.length} 个，点击打开这一节`}
                onClick={() => navigate(n.id)}
                onPointerEnter={() => setHover(n.id)}
                onPointerLeave={() => setHover((cur) => (cur === n.id ? null : cur))}
                onFocus={() => setHover(n.id)}
                onBlur={() => setHover((cur) => (cur === n.id ? null : cur))}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    navigate(n.id);
                  }
                }}
              >
                <rect width={NODE_W} height={NODE_H} rx={8} />
                <text className="kmap-num" x={12} y={21}>
                  {n.number}
                  {n.isolated ? ' · 无关系数据' : ''}
                </text>
                <text className="kmap-title" x={12} y={41}>
                  {truncate(n.title, 13)}
                </text>
                <title>
                  {`${n.number} ${n.title}（第 ${n.chapter} 章，教材第 ${n.page} 页）`}
                </title>
              </g>
            );
          })}
        </svg>
      </div>

      <div className="kmap-chips no-print" role="group" aria-label="选择小节查看它的前置与后续">
        {graph.nodes.map((n) => (
          <button
            key={n.id}
            className={`kmap-chip ${selected === n.id ? 'on' : ''}`}
            aria-pressed={selected === n.id}
            onClick={() => setSelected((cur) => (cur === n.id ? null : n.id))}
          >
            {n.number} {n.title}
          </button>
        ))}
        {selected && (
          <button className="ghost" onClick={() => setSelected(null)}>
            清除选择
          </button>
        )}
      </div>

      {active && (
        <div className="kmap-detail">
          <div className="kmap-detail-head">
            <div>
              <strong>
                {active.number} {active.title}
              </strong>
              <span className="hint">
                {' '}
                · 第 {active.chapter} 章 · 教材第 {active.page} 页
                {active.isolated ? ' · 内容里还没有登记它的前置与后续' : ''}
              </span>
            </div>
            <button className="primary" onClick={() => navigate(active.id)}>
              打开这一节
            </button>
          </div>
          <div className="kmap-detail-cols">
            <div>
              <h4>先修内容</h4>
              {active.requires.length ? (
                <ul>
                  {active.requires.map((id) => (
                    <li key={id}>
                      <Link to={id}>{labelOf(id)}</Link>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="hint">无（内容里没有登记前置小节）。</p>
              )}
            </div>
            <div>
              <h4>后续应用</h4>
              {active.usedBy.length ? (
                <ul>
                  {active.usedBy.map((id) => (
                    <li key={id}>
                      <Link to={id}>{labelOf(id)}</Link>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="hint">无（内容里没有登记后续用途）。</p>
              )}
            </div>
          </div>
        </div>
      )}

      {isolated.length > 0 && (
        <p className="kmap-note">
          灰色虚线框表示暂时没有标注关联的 {isolated.length} 节，包括 {isolated.map(n => n.number + ' ' + n.title).join('、')}。
        </p>
      )}

      {graph.dangling.length > 0 && (
        <p className="kmap-note">
          另外有 {graph.dangling.length} 条关系指向当前内容里不存在的小节，没有画出来：
          {graph.dangling
            .slice(0, 12)
            .map((d) => `${d.from} → ${d.to}`)
            .join('、')}
          {graph.dangling.length > 12 ? ` 等共 ${graph.dangling.length} 条` : ''}。
        </p>
      )}

      {mode === 'focus' && (
        <p className="hint">
          「只看当前小节」：以 {baseId ? labelOf(baseId) : '—'} 为中心，只画它的前置与后续；点「看全图」回到全站关系。
        </p>
      )}
    </div>
  );
}
