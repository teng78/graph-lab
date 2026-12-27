// 练习判定器。答案不唯一时按性质验证，而不是比对一条固定序列。
// 内容文件只能引用这里已实现的 id（见 CONTENT-SPEC.md 的清单）。
import { components, type Graph } from '../core/graph';
import { bruteForceBridges, bruteForceCutVertices, runDfs } from '../core/algorithms/dfs';
import { runBfs } from '../core/algorithms/bfs';
import { checkProperty } from './setProps';

export interface ValidationResult {
  ok: boolean;
  reason: string;
  /** 可选：把图上需要高亮的元素告诉渲染层 */
  highlight?: { vertices?: string[]; edges?: string[] };
}

export type Validator = (
  graph: Graph,
  input: string,
  params?: Record<string, unknown>,
) => ValidationResult;

const labelOf = (g: Graph) => new Map(g.vertices.map((v) => [v.id, v.label] as const));

function parseLabelSet(input: string): string[] {
  return input
    .split(/[\s,，、;；]+/)
    .map((s) => s.trim())
    .filter(Boolean);
}

function sameSet(a: string[], b: string[]): boolean {
  const sa = [...new Set(a)].sort();
  const sb = [...new Set(b)].sort();
  return sa.length === sb.length && sa.every((x, i) => x === sb[i]);
}

const REGISTRY: Record<string, Validator> = {
  /** 输入一组顶点标签，判定是否恰为割点集合 */
  'cut-vertices': (g, input) => {
    const want = bruteForceCutVertices(g).map((id) => labelOf(g).get(id)!);
    const got = parseLabelSet(input);
    if (sameSet(want, got)) return { ok: true, reason: '完全正确。' };
    const missing = want.filter((x) => !got.includes(x));
    const extra = got.filter((x) => !want.includes(x));
    const parts: string[] = [];
    if (missing.length) parts.push(`漏掉了 ${missing.join('、')}`);
    if (extra.length) parts.push(`多选了 ${extra.join('、')}`);
    return { ok: false, reason: `不对：${parts.join('，')}。` };
  },

  /** 输入一组边（标签对，如 5-6），判定是否恰为割边集合 */
  bridges: (g, input) => {
    const lab = labelOf(g);
    const want = bruteForceBridges(g).map((eid) => {
      const e = g.edges.find((x) => x.id === eid)!;
      return [lab.get(e.u), lab.get(e.v)].sort().join('-');
    });
    const got = parseLabelSet(input).map((s) => {
      const p = s.split(/[-–,]/).map((x) => x.trim());
      return p.sort().join('-');
    });
    if (sameSet(want, got)) return { ok: true, reason: '完全正确。' };
    const missing = want.filter((x) => !got.includes(x));
    const extra = got.filter((x) => !want.includes(x));
    const parts: string[] = [];
    if (missing.length) parts.push(`漏掉了 ${missing.join('、')}`);
    if (extra.length) parts.push(`多选了 ${extra.join('、')}`);
    return { ok: false, reason: `不对：${parts.join('，')}。` };
  },

  /** 输入一个整数，判定是否等于某个由算法算出的量 */
  number: (g, input, params) => {
    const got = Number(input.trim());
    if (!input.trim() || !Number.isFinite(got)) return { ok: false, reason: '请输入一个数字。' };
    const expect = Number(params?.expect);
    if (!Number.isFinite(expect)) return { ok: false, reason: '本题缺少期望值配置。' };
    return got === expect
      ? { ok: true, reason: '正确。' }
      : { ok: false, reason: `不对：应为 ${expect}。` };
  },

  /** 判定「删去给定顶点后连通分支数」的答案 */
  'components-after-delete': (g, input, params) => {
    const got = Number(input.trim());
    const del = (params?.delete as string[] | undefined) ?? [];
    const ids = g.vertices.filter((v) => del.includes(v.label)).map((v) => v.id);
    const sub = {
      ...g,
      vertices: g.vertices.filter((v) => !ids.includes(v.id)),
      edges: g.edges.filter((e) => !ids.includes(e.u) && !ids.includes(e.v)),
    };
    const want = components(sub).length;
    if (!Number.isFinite(got)) return { ok: false, reason: '请输入一个数字。' };
    return got === want
      ? { ok: true, reason: `正确：删去后剩 ${want} 个连通分支。` }
      : { ok: false, reason: `不对：删去 ${del.join('、')} 后是 ${want} 个连通分支。` };
  },

  /** 输入一个顶点标签序列（用空格或逗号分隔），验证它确实是一条路/圈/迹 */
  'walk-valid': (g, input, params) => {
    const seq = parseLabelSet(input);
    if (seq.length === 0) return { ok: false, reason: '请输入顶点序列。' };
    const idOf = new Map(g.vertices.map((v) => [v.label, v.id] as const));
    for (const s of seq) if (!idOf.has(s)) return { ok: false, reason: `图中没有顶点 ${s}。` };
    const mode = (params?.mode as string) ?? 'path';
    if (params?.start && params.start !== seq[0]) {
      return { ok: false, reason: `本题要求从 ${params.start} 出发。` };
    }
    const requireClosed = mode === 'cycle' || params?.closed === true;
    const requireTrail = mode === 'trail' || mode === 'euler' || mode === 'cycle';
    const used = new Set<string>();
    for (let i = 0; i + 1 < seq.length; i++) {
      const a = idOf.get(seq[i])!;
      const b = idOf.get(seq[i + 1])!;
      // 给定顶点序列时，同一对端点上的重边可互换。每走一步只消耗一个边 ID。
      const candidates = g.edges.filter((e) =>
        (e.u === a && e.v === b) || (!g.directed && e.u === b && e.v === a));
      if (!candidates.length) return { ok: false, reason: `第 ${i + 1} 步无法从 ${seq[i]} 走到 ${seq[i + 1]}。` };
      const next = candidates.find((e) => !requireTrail || !used.has(e.id));
      if (!next) return { ok: false, reason: `第 ${i + 1} 步重复用边，${seq[i]} 到 ${seq[i + 1]} 已没有未走过的边。` };
      used.add(next.id);
    }
    if (mode === 'path') {
      if (new Set(seq).size !== seq.length) return { ok: false, reason: '路不能重复经过顶点。' };
    }
    if (requireClosed && (seq.length < 2 || seq[0] !== seq[seq.length - 1])) {
      return { ok: false, reason: '至少走一条边并回到起点，才算闭合。' };
    }
    if (mode === 'cycle' && new Set(seq.slice(0, -1)).size !== seq.length - 1) {
      return { ok: false, reason: '圈除首尾重合外，不能重复经过顶点。' };
    }
    if (mode === 'euler' && used.size !== g.edges.length) {
      return { ok: false, reason: `欧拉迹必须恰好用遍全部 ${g.edges.length} 条边，现在只用了 ${used.size} 条。` };
    }
    return { ok: true, reason: `合法：共 ${seq.length - 1} 步。` };
  },

  /** 判定一组顶点标签是否构成二分图的一侧（验证性质，不比对固定答案） */
  'bipartite-side': (g, input, params) => {
    const side = parseLabelSet(input);
    const idOf = new Map(g.vertices.map((v) => [v.label, v.id] as const));
    for (const s of side) if (!idOf.has(s)) return { ok: false, reason: `图中没有顶点 ${s}。` };
    const { ok, reason } = checkProperty(g, 'bipartite-side', side.map(s => idOf.get(s)!), []);
    if (ok && typeof params?.include === 'string' && !side.includes(params.include)) {
      return { ok: false, reason: `划分合法，但本题要求写出含 ${params.include} 的那一侧。` };
    }
    return { ok, reason };
  },

  /** 输入一个整数，判定是否等于从指定起点出发的 BFS 距离 */
  'bfs-distance': (g, input, params) => {
    const startLabel = (params?.start as string) ?? '1';
    const target = (params?.target as string) ?? '';
    const start = g.vertices.find((v) => v.label === startLabel);
    const tgt = g.vertices.find((v) => v.label === target);
    if (!start || !tgt) return { ok: false, reason: '本题缺少起点或目标顶点配置。' };
    const run = runBfs(g, start.id);
    const want = run.result.dist[tgt.id];
    const got = Number(input.trim());
    if (!Number.isFinite(got)) return { ok: false, reason: '请输入一个数字。' };
    if (want === undefined) return { ok: false, reason: `${target} 从 ${startLabel} 不可达。` };
    return got === want
      ? { ok: true, reason: `正确：距离为 ${want}。` }
      : { ok: false, reason: `不对：从 ${startLabel} 到 ${target} 的距离是 ${want}。` };
  },

  /** 输入一个顶点标签，判定是否是从起点出发的 DFS 最后一个被发现的顶点 */
  'dfs-last': (g, input, params) => {
    const startLabel = (params?.start as string) ?? '1';
    const start = g.vertices.find((v) => v.label === startLabel);
    if (!start) return { ok: false, reason: '本题缺少起点配置。' };
    const run = runDfs(g, { start: start.id });
    const lab = labelOf(g);
    const last = run.result.order[run.result.order.length - 1];
    const got = input.trim();
    return got === lab.get(last)
      ? { ok: true, reason: '正确。' }
      : { ok: false, reason: `不对：最后被发现的顶点是 ${lab.get(last)}。` };
  },
};

export function getValidator(id: string): Validator | undefined {
  return REGISTRY[id];
}

export function validatorIds(): string[] {
  return Object.keys(REGISTRY);
}
