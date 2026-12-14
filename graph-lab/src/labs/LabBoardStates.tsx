// 五子棋状态图（卷一第 1 题的小棋盘版）：状态 = 黑子占格集合，弧 = 在某个空格落一子（黑子数 +1）。
// 落子不可逆，所以状态图是有向图：出度 = 还能落子的格数。2×2 时画出 16 个顶点并用真实算法判定，
// 更大的棋盘只给数字。
import React from 'react';
import { runBipartite } from '../core/algorithms/cycles';
import { addEdge, addVertex, emptyGraph, outDegree, type Graph, type VertexId } from '../core/graph';
import type { MarkRole } from '../core/steps';
import { GraphCanvas } from '../ui/GraphCanvas';
import type { LabProps } from './LabView';
import { LabHead } from './LabHead';

const MAX_LIGHT_CELLS = 9;

interface BoardStats {
  size: number;
  cells: number;
  states: number;
  edges: number;
  /** 最大出度 = 最多还能落几个子（空盘） */
  maxDegree: number;
  /** 最小出度（满盘为 0） */
  minDegree: number;
  regular: boolean;
  bipartite: boolean;
  euler: boolean;
  /** 判定方式：'algo' 用 runBipartite，'light' 用逐弧验证，'formula' 用公式 */
  method: 'algo' | 'light' | 'formula';
}

function popcount(x: number): number {
  let n = 0;
  let v = x;
  while (v) {
    n += v & 1;
    v >>>= 1;
  }
  return n;
}

function stateLabel(mask: number, cells: number): string {
  const list: number[] = [];
  for (let c = 0; c < cells; c++) if (mask & (1 << c)) list.push(c + 1);
  return list.length ? `{${list.join(',')}}` : '∅';
}

/** 建有向状态图：按黑子数分层（Hasse 图布局），弧只从少一颗黑子指向多一颗黑子。 */
function buildStateGraph(cells: number): { graph: Graph; stones: Map<VertexId, number> } {
  let g = emptyGraph(true);
  const total = 1 << cells;
  const levels: number[][] = Array.from({ length: cells + 1 }, () => []);
  for (let mask = 0; mask < total; mask++) levels[popcount(mask)].push(mask);
  const pos = new Map<number, { x: number; y: number }>();
  levels.forEach((list, lv) => {
    const spacing = Math.min(118, 720 / Math.max(1, list.length));
    list.forEach((mask, i) => {
      pos.set(mask, {
        x: 400 + (i - (list.length - 1) / 2) * spacing,
        y: 60 + lv * (430 / Math.max(1, cells)),
      });
    });
  });
  const ids: VertexId[] = [];
  const stones = new Map<VertexId, number>();
  for (let mask = 0; mask < total; mask++) {
    const p = pos.get(mask)!;
    const r = addVertex(g, stateLabel(mask, cells), p.x, p.y);
    g = r.graph;
    ids[mask] = r.id;
    stones.set(r.id, popcount(mask));
  }
  for (let mask = 0; mask < total; mask++) {
    for (let c = 0; c < cells; c++) {
      if (mask & (1 << c)) continue;
      g = addEdge(g, ids[mask], ids[mask | (1 << c)], 1).graph;
    }
  }
  return { graph: g, stones };
}

/** 有向图的欧拉通路/回路判定：入度 = 出度（恰有一对 ±1 也算），且忽略方向后连通。 */
function hasDirectedEuler(g: Graph): boolean {
  const out = new Map<VertexId, number>();
  const inn = new Map<VertexId, number>();
  for (const v of g.vertices) {
    out.set(v.id, 0);
    inn.set(v.id, 0);
  }
  for (const e of g.edges) {
    out.set(e.u, (out.get(e.u) ?? 0) + 1);
    inn.set(e.v, (inn.get(e.v) ?? 0) + 1);
  }
  let plus = 0;
  let minus = 0;
  for (const v of g.vertices) {
    const d = out.get(v.id)! - inn.get(v.id)!;
    if (d === 1) plus++;
    else if (d === -1) minus++;
    else if (d !== 0) return false;
  }
  if (!((plus === 0 && minus === 0) || (plus === 1 && minus === 1))) return false;
  const adj = new Map<VertexId, VertexId[]>();
  for (const v of g.vertices) adj.set(v.id, []);
  for (const e of g.edges) {
    adj.get(e.u)!.push(e.v);
    adj.get(e.v)!.push(e.u);
  }
  const start = g.vertices.find((v) => (out.get(v.id) ?? 0) + (inn.get(v.id) ?? 0) > 0)?.id;
  if (!start) return true;
  const seen = new Set<VertexId>([start]);
  const stack = [start];
  while (stack.length) {
    const cur = stack.pop()!;
    for (const nxt of adj.get(cur) ?? []) {
      if (!seen.has(nxt)) {
        seen.add(nxt);
        stack.push(nxt);
      }
    }
  }
  return g.vertices.every((v) => seen.has(v.id) || (out.get(v.id) ?? 0) + (inn.get(v.id) ?? 0) === 0);
}

/** 不产生步骤的轻量判定：逐弧统计出度/入度、验证奇偶染色与有向欧拉条件。 */
function lightStats(cells: number): Omit<BoardStats, 'size' | 'cells' | 'method'> {
  const total = 1 << cells;
  const outDeg = new Array<number>(total).fill(0);
  const inDeg = new Array<number>(total).fill(0);
  let edges = 0;
  let bipartite = true;
  for (let mask = 0; mask < total; mask++) {
    for (let c = 0; c < cells; c++) {
      if (mask & (1 << c)) continue;
      const next = mask | (1 << c);
      outDeg[mask] += 1;
      inDeg[next] += 1;
      edges += 1;
      if ((popcount(mask) & 1) === (popcount(next) & 1)) bipartite = false;
    }
  }
  const seen = new Array<boolean>(total).fill(false);
  const stack = [0];
  seen[0] = true;
  let reached = 0;
  while (stack.length) {
    const cur = stack.pop()!;
    reached += 1;
    for (let c = 0; c < cells; c++) {
      const next = cur ^ (1 << c);
      if (!seen[next]) {
        seen[next] = true;
        stack.push(next);
      }
    }
  }
  let plus = 0;
  let minus = 0;
  let balanced = true;
  for (let mask = 0; mask < total; mask++) {
    const d = outDeg[mask] - inDeg[mask];
    if (d === 1) plus++;
    else if (d === -1) minus++;
    else if (d !== 0) balanced = false;
  }
  const maxDegree = Math.max(...outDeg);
  const minDegree = Math.min(...outDeg);
  return {
    states: total,
    edges,
    maxDegree,
    minDegree,
    regular: minDegree === maxDegree,
    bipartite,
    euler: balanced && (plus === 0 || plus === 1) && minus === plus && reached === total,
  };
}

function formulaStats(cells: number): Omit<BoardStats, 'size' | 'cells' | 'method'> {
  const states = Math.pow(2, cells);
  return {
    states,
    edges: (cells * states) / 2,
    maxDegree: cells,
    minDegree: 0,
    regular: false,
    bipartite: true,
    euler: false,
  };
}

export function LabBoardStates({ spec }: LabProps) {
  const sizes = (spec.params?.sizes as number[] | undefined) ?? [2, 3];
  const [size, setSize] = React.useState(sizes[0] ?? 2);
  const cells = size * size;

  const data = React.useMemo(() => {
    if (size === 2) {
      const { graph, stones } = buildStateGraph(cells);
      const outs = graph.vertices.map((v) => outDegree(graph, v.id));
      const stats: BoardStats = {
        size,
        cells,
        states: graph.vertices.length,
        edges: graph.edges.length,
        maxDegree: Math.max(...outs),
        minDegree: Math.min(...outs),
        regular: outs.every((d) => d === outs[0]),
        bipartite: runBipartite(graph).result.bipartite,
        euler: hasDirectedEuler(graph),
        method: 'algo',
      };
      return { stats, graph, stones };
    }
    if (cells <= MAX_LIGHT_CELLS) {
      return {
        stats: { size, cells, method: 'light' as const, ...lightStats(cells) },
        graph: undefined,
        stones: undefined,
      };
    }
    return {
      stats: { size, cells, method: 'formula' as const, ...formulaStats(cells) },
      graph: undefined,
      stones: undefined,
    };
  }, [size, cells]);

  const marks = React.useMemo(() => {
    const vertices: Record<string, MarkRole[]> = {};
    if (!data.graph || !data.stones) return { vertices, edges: {} as Record<string, MarkRole[]> };
    for (const [id, n] of data.stones) vertices[id] = [n % 2 === 1 ? 'odd' : 'even'];
    return { vertices, edges: {} as Record<string, MarkRole[]> };
  }, [data]);

  const rows: { key: string; value: string }[] = [
    { key: '状态数', value: String(data.stats.states) },
    { key: '弧数', value: String(data.stats.edges) },
    { key: '最大出度', value: String(data.stats.maxDegree) },
    { key: '最小出度', value: String(data.stats.minDegree) },
    { key: '是否正则', value: data.stats.regular ? '是' : '否' },
    { key: '是否二分', value: data.stats.bipartite ? '是' : '否' },
    { key: '是否有欧拉通路/回路', value: data.stats.euler ? '是' : '否' },
    {
      key: '判定方式',
      value:
        data.stats.method === 'algo'
          ? 'runBipartite（真实算法）+ 有向欧拉条件'
          : data.stats.method === 'light'
            ? '按状态图逐弧验证（不画图）'
            : '按公式计算（状态数过大，未建图）',
    },
  ];

  return (
    <div>
      <LabHead spec={spec} />

      <div className="row" style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
        <span className="chip">棋盘：{size}×{size}（共 {cells} 格）</span>
        {sizes.map((s) => (
          <button key={s} className={s === size ? 'active' : ''} onClick={() => setSize(s)}>
            {s}×{s}
          </button>
        ))}
      </div>

      <div className="feedback">
        状态 = 当前黑子占格的集合（任意子集）；弧 A → B 表示在某个空格落一子，所以 B 恰比 A 多一颗黑子。
        落子不可逆，状态图是有向图：一个状态的<strong>出度</strong> = 还能落子的格数。
        顶点标签里的数字是格子编号；按黑子数的奇偶染色（奇/偶）即二分图的两个部。
      </div>

      {data.graph ? (
        <GraphCanvas
          graph={data.graph}
          marks={{ vertices: marks.vertices, edges: marks.edges }}
          readOnly
          showToolbar={false}
          ariaLabel={`${size}×${size} 棋盘的有向状态图`}
        />
      ) : (
        <div className="feedback">状态数过多（{data.stats.states} 个），只给出数字，不画状态图。</div>
      )}

      <div className="table-scroll">
        <table className="data">
          <tbody>
            {rows.map((r) => (
              <tr key={r.key}>
                <th style={{ width: '12em', textAlign: 'left' }}>{r.key}</th>
                <td>{r.value}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="feedback">
        与 15×15 棋盘的对应：出度 = 当前还能落子的格数（已占的格不能再落），
        所以空盘有 225 步可走、最大出度 = 225；满盘出度 = 0，出度随黑子数变化，故<strong>不正则</strong>。
        每条弧两端恰差一颗黑子，沿弧走一步黑子数奇偶性翻转，故状态图是<strong>二分图</strong>；
        有向欧拉通路要求每点入度 = 出度（至多一对 ±1），而空盘入度 0、出度 225，
        故<strong>不存在欧拉通路</strong>。
      </div>

      <div className="table-scroll">
        <table className="data">
          <tbody>
            <tr>
              <th style={{ width: '12em', textAlign: 'left' }}>15×15 状态数</th>
              <td>2^225</td>
            </tr>
            <tr>
              <th style={{ width: '12em', textAlign: 'left' }}>15×15 最大出度</th>
              <td>225</td>
            </tr>
            <tr>
              <th style={{ width: '12em', textAlign: 'left' }}>15×15 判定</th>
              <td>不正则 · 二分图 · 无欧拉通路</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}
