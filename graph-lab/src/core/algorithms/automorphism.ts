// 自同构群：n ≤ 9 时按标签升序回溯枚举（度数剪枝 + 逐步验证邻接保持），枚举结果强制自检。
import { compareLabel, type Graph, type VertexId } from '../graph';

export interface Automorphism {
  /** 顶点 ID → 顶点 ID */
  perm: Record<VertexId, VertexId>;
  /** 轮换分解，按顶点标签书写，不动点省略，如 [[1, 2], [3, 4]] */
  cycles: VertexId[][];
  order: number;
}

export interface AutGroupResult {
  elements: Automorphism[];
  size: number;
  elementOrders: number[];
  isCyclic: boolean;
  /** generator 为生成元的轮换标签序列（各轮换依次拼接） */
  cyclicSubgroups: { generator: VertexId[]; order: number; elements: number[] }[];
  isAbelian: boolean;
  note?: string;
}

export const MAX_AUT_VERTICES = 9;

interface Indexed {
  ids: VertexId[];
  labels: string[];
  idx: Map<VertexId, number>;
  /** 边重数矩阵；无向图自环只计一次 */
  cnt: number[][];
  /** 度数签名（无向：度；有向：出度|入度），仅用于剪枝 */
  sig: string[];
}

function indexGraph(g: Graph): Indexed {
  const order = [...g.vertices].sort((a, b) => compareLabel(a.label, b.label));
  const ids = order.map((v) => v.id);
  const labels = order.map((v) => v.label);
  const idx = new Map<VertexId, number>(ids.map((id, i) => [id, i] as const));
  const n = ids.length;
  const cnt: number[][] = Array.from({ length: n }, () => new Array<number>(n).fill(0));
  for (const e of g.edges) {
    const a = idx.get(e.u);
    const b = idx.get(e.v);
    if (a === undefined || b === undefined) continue;
    if (g.directed) {
      cnt[a][b] += 1;
    } else {
      cnt[a][b] += 1;
      if (a !== b) cnt[b][a] += 1;
    }
  }
  const sig: string[] = [];
  for (let i = 0; i < n; i++) {
    let out = 0;
    let inn = 0;
    for (let j = 0; j < n; j++) {
      out += cnt[i][j];
      inn += cnt[j][i];
    }
    // 无向图自环对度贡献 2，故 out − inn 之外再补一次自环
    sig.push(g.directed ? `${out}|${inn}` : String(out + cnt[i][i]));
  }
  return { ids, labels, idx, cnt, sig };
}

function pairKey(g: Graph, u: VertexId, v: VertexId): string {
  if (g.directed) return `${u}|${v}`;
  return u <= v ? `${u}|${v}` : `${v}|${u}`;
}

function multiplicities(g: Graph): Map<string, number> {
  const m = new Map<string, number>();
  for (const e of g.edges) {
    const k = pairKey(g, e.u, e.v);
    m.set(k, (m.get(k) ?? 0) + 1);
  }
  return m;
}

/** 置换是否为 G 的自同构：必须是顶点双射，且保持任意两点间的边重数（不看边权）。 */
export function isAutomorphism(g: Graph, perm: Record<VertexId, VertexId>): boolean {
  const ids = g.vertices.map((v) => v.id);
  const idSet = new Set(ids);
  const seen = new Set<VertexId>();
  for (const id of ids) {
    const img = perm[id];
    if (!img || !idSet.has(img)) return false;
    if (seen.has(img)) return false;
    seen.add(img);
  }
  if (seen.size !== ids.length) return false;
  const mult = multiplicities(g);
  for (const u of ids) {
    for (const v of ids) {
      const a = mult.get(pairKey(g, u, v)) ?? 0;
      const b = mult.get(pairKey(g, perm[u], perm[v])) ?? 0;
      if (a !== b) return false;
    }
  }
  return true;
}

/** 约定 composePerm(a, b)(x) = a(b(x))：先做 b，再做 a。 */
export function composePerm(
  a: Record<VertexId, VertexId>,
  b: Record<VertexId, VertexId>,
): Record<VertexId, VertexId> {
  const out: Record<VertexId, VertexId> = {};
  for (const k of Object.keys(b)) {
    const mid = b[k];
    out[k] = a[mid] ?? mid;
  }
  return out;
}

function gcd(a: number, b: number): number {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y !== 0) {
    const t = x % y;
    x = y;
    y = t;
  }
  return x || 1;
}

function lcm(a: number, b: number): number {
  if (a === 0 || b === 0) return 0;
  return Math.abs((a / gcd(a, b)) * b);
}

export function permOrder(perm: Record<VertexId, VertexId>): number {
  const seen = new Set<string>();
  let ord = 1;
  for (const k of Object.keys(perm)) {
    if (seen.has(k)) continue;
    let len = 0;
    let cur: VertexId | undefined = k;
    while (cur !== undefined && !seen.has(cur) && perm[cur] !== undefined) {
      seen.add(cur);
      cur = perm[cur];
      len++;
    }
    if (len > 0) ord = lcm(ord, len);
  }
  return ord || 1;
}

function cycleLabels(labels: string[], img: number[]): VertexId[][] {
  const n = img.length;
  const seen = new Array<boolean>(n).fill(false);
  const cycles: VertexId[][] = [];
  for (let i = 0; i < n; i++) {
    if (seen[i]) continue;
    const cyc: string[] = [];
    let cur = i;
    while (!seen[cur]) {
      seen[cur] = true;
      cyc.push(labels[cur]);
      cur = img[cur];
    }
    if (cyc.length < 2) continue;
    let best = 0;
    for (let j = 1; j < cyc.length; j++) {
      if (compareLabel(cyc[j], cyc[best]) < 0) best = j;
    }
    cycles.push([...cyc.slice(best), ...cyc.slice(0, best)]);
  }
  cycles.sort((a, b) => compareLabel(a[0], b[0]));
  return cycles;
}

function buildAutomorphism(ix: Indexed, img: number[]): Automorphism {
  const perm: Record<VertexId, VertexId> = {};
  for (let i = 0; i < ix.ids.length; i++) perm[ix.ids[i]] = ix.ids[img[i]];
  const cycles = cycleLabels(ix.labels, img);
  let order = 1;
  for (const c of cycles) order = lcm(order, c.length);
  return { perm, cycles, order };
}

function composeIdx(a: number[], b: number[]): number[] {
  const out = new Array<number>(a.length);
  for (let i = 0; i < a.length; i++) out[i] = a[b[i]];
  return out;
}

function identityIdx(n: number): number[] {
  return Array.from({ length: n }, (_, i) => i);
}

/**
 * 群自检：每个元素都是自同构、含恒等、无重复、且集合对复合封闭。
 * 封闭性用生成元验证：若每个元素都属于 ⟨S⟩ 且右乘 S 封闭，则整个集合封闭。
 * 返回生成元下标，供交换性判断复用。
 */
function verifyGroup(g: Graph, ix: Indexed, perms: number[][]): number[] {
  const n = ix.ids.length;
  if (perms.length === 0) throw new Error('自同构群自检失败：枚举结果为空');
  const index = new Map<string, number>();
  perms.forEach((p, i) => {
    const k = p.join(',');
    if (index.has(k)) throw new Error('自同构群自检失败：枚举结果出现重复置换');
    index.set(k, i);
    const rec: Record<VertexId, VertexId> = {};
    for (let j = 0; j < n; j++) rec[ix.ids[j]] = ix.ids[p[j]];
    if (!isAutomorphism(g, rec)) throw new Error('自同构群自检失败：枚举结果含非自同构');
  });
  if (!index.has(identityIdx(n).join(','))) {
    throw new Error('自同构群自检失败：缺少恒等自同构');
  }

  const list: number[][] = [identityIdx(n)];
  const done: number[] = [0];
  const seen = new Set<string>([list[0].join(',')]);
  const gens: number[] = [];
  const push = (p: number[]) => {
    const k = p.join(',');
    if (seen.has(k)) return;
    seen.add(k);
    list.push(p);
    done.push(0);
  };
  const expand = () => {
    for (let i = 0; i < list.length; i++) {
      while (done[i] < gens.length) {
        const s = perms[gens[done[i]++]];
        push(composeIdx(list[i], s));
        push(composeIdx(s, list[i]));
      }
    }
  };
  for (let i = 0; i < perms.length; i++) {
    if (seen.has(perms[i].join(','))) continue;
    gens.push(i);
    expand();
  }
  for (const gi of gens) {
    const s = perms[gi];
    for (const p of perms) {
      if (!index.has(composeIdx(p, s).join(','))) {
        throw new Error('自同构群自检失败：集合对复合不封闭');
      }
    }
  }
  return gens;
}

function enumerate(g: Graph): { ix: Indexed; perms: number[][]; gens: number[] } {
  const n = g.vertices.length;
  if (n > MAX_AUT_VERTICES) {
    throw new Error(`顶点数 ${n} 超过 ${MAX_AUT_VERTICES}，放弃自同构群枚举`);
  }
  const ix = indexGraph(g);
  const bySig = new Map<string, number[]>();
  for (let i = 0; i < n; i++) {
    const list = bySig.get(ix.sig[i]) ?? [];
    list.push(i);
    bySig.set(ix.sig[i], list);
  }
  const img = new Array<number>(n).fill(-1);
  const used = new Array<boolean>(n).fill(false);
  const perms: number[][] = [];
  const rec = (depth: number) => {
    if (depth === n) {
      perms.push([...img]);
      return;
    }
    const u = depth;
    const cands = bySig.get(ix.sig[u]) ?? [];
    for (const c of cands) {
      if (used[c]) continue;
      if (ix.cnt[u][u] !== ix.cnt[c][c]) continue;
      let ok = true;
      for (let d = 0; d < depth; d++) {
        if (ix.cnt[u][d] !== ix.cnt[c][img[d]] || ix.cnt[d][u] !== ix.cnt[img[d]][c]) {
          ok = false;
          break;
        }
      }
      if (!ok) continue;
      img[u] = c;
      used[c] = true;
      rec(depth + 1);
      used[c] = false;
      img[u] = -1;
    }
  };
  rec(0);
  const gens = verifyGroup(g, ix, perms);
  return { ix, perms, gens };
}

/** 枚举全部自同构（含恒等）。n > 9 时抛错。 */
export function automorphisms(g: Graph): Automorphism[] {
  const { ix, perms } = enumerate(g);
  return perms.map((p) => buildAutomorphism(ix, p));
}

export function autGroup(g: Graph): AutGroupResult {
  const { ix, perms, gens } = enumerate(g);
  const elements = perms.map((p) => buildAutomorphism(ix, p));
  const size = elements.length;
  const elementOrders = elements.map((e) => e.order);
  const isCyclic = elementOrders.some((o) => o === size);

  const keyOfPerm = (p: number[]) => p.join(',');
  const index = new Map<string, number>();
  perms.forEach((p, i) => index.set(keyOfPerm(p), i));

  const seenGroups = new Set<string>();
  const cyclicSubgroups: AutGroupResult['cyclicSubgroups'] = [];
  for (let i = 0; i < size; i++) {
    const ord = elementOrders[i];
    const members: number[] = [];
    let cur = perms[i];
    for (let k = 0; k < ord; k++) {
      const at = index.get(keyOfPerm(cur));
      if (at === undefined) throw new Error('自同构群自检失败：幂不在群中');
      members.push(at);
      cur = composeIdx(perms[i], cur);
    }
    const sigKey = [...members].sort((a, b) => a - b).join(',');
    if (seenGroups.has(sigKey)) continue;
    seenGroups.add(sigKey);
    cyclicSubgroups.push({
      generator: elements[i].cycles.flat(),
      order: ord,
      elements: [...members].sort((a, b) => a - b),
    });
  }
  cyclicSubgroups.sort((a, b) => b.order - a.order || a.elements[0] - b.elements[0]);

  let isAbelian = true;
  for (let i = 0; i < gens.length && isAbelian; i++) {
    for (let j = i + 1; j < gens.length; j++) {
      const a = perms[gens[i]];
      const b = perms[gens[j]];
      if (composeIdx(a, b).join(',') !== composeIdx(b, a).join(',')) {
        isAbelian = false;
        break;
      }
    }
  }

  const note = size === 1 ? '只有恒等自同构（平凡群）' : undefined;
  return { elements, size, elementOrders, isCyclic, cyclicSubgroups, isAbelian, note };
}
