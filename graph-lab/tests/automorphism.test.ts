import { describe, expect, it } from 'vitest';
import { emptyGraph, type Graph, type VertexId } from '../src/core/graph';
import {
  automorphisms,
  autGroup,
  composePerm,
  isAutomorphism,
  permOrder,
} from '../src/core/algorithms/automorphism';

/** 直接构造图：顶点 v1..vn（标签 1..n），边 e1..em 按给定顺序。 */
function makeGraph(n: number, edges: [number, number][], directed = false): Graph {
  const g = emptyGraph(directed);
  for (let i = 1; i <= n; i++) g.vertices.push({ id: `v${i}`, label: String(i), x: 0, y: 0 });
  edges.forEach(([a, b], i) => {
    g.edges.push({ id: `e${i + 1}`, u: `v${a}`, v: `v${b}`, w: 1 });
  });
  return g;
}

const path = (n: number) =>
  makeGraph(
    n,
    Array.from({ length: n - 1 }, (_, i) => [i + 1, i + 2] as [number, number]),
  );
const cycle = (n: number) =>
  makeGraph(
    n,
    Array.from({ length: n }, (_, i) => [i + 1, ((i + 1) % n) + 1] as [number, number]),
  );
const complete = (n: number) => {
  const edges: [number, number][] = [];
  for (let i = 1; i <= n; i++) for (let j = i + 1; j <= n; j++) edges.push([i, j]);
  return makeGraph(n, edges);
};
const star = (n: number) =>
  makeGraph(
    n + 1,
    Array.from({ length: n }, (_, i) => [1, i + 2] as [number, number]),
  );

const keyOf = (perm: Record<VertexId, VertexId>, g: Graph) =>
  g.vertices.map((v) => perm[v.id]).join(',');

/** 独立暴力：枚举全部 n! 个置换，筛出保持邻接关系的那些。 */
function bruteAutomorphisms(g: Graph): Record<VertexId, VertexId>[] {
  const ids = g.vertices.map((v) => v.id);
  const n = ids.length;
  const adj = new Set<string>();
  for (const e of g.edges) {
    adj.add(`${e.u}|${e.v}`);
    if (!g.directed) adj.add(`${e.v}|${e.u}`);
  }
  const has = (u: VertexId, v: VertexId) => adj.has(`${u}|${v}`);
  const out: Record<VertexId, VertexId>[] = [];
  const used = new Array<boolean>(n).fill(false);
  const img = new Array<number>(n).fill(-1);
  const rec = (d: number) => {
    if (d === n) {
      const perm: Record<VertexId, VertexId> = {};
      ids.forEach((id, i) => (perm[id] = ids[img[i]]));
      for (let i = 0; i < n; i++) {
        for (let j = 0; j < n; j++) {
          if (has(ids[i], ids[j]) !== has(perm[ids[i]], perm[ids[j]])) return;
        }
      }
      out.push(perm);
      return;
    }
    for (let c = 0; c < n; c++) {
      if (used[c]) continue;
      used[c] = true;
      img[d] = c;
      rec(d + 1);
      used[c] = false;
    }
  };
  rec(0);
  return out;
}

function isIdentity(g: Graph, perm: Record<VertexId, VertexId>): boolean {
  return g.vertices.every((v) => perm[v.id] === v.id);
}

describe('自同构枚举', () => {
  it('恒等自同构总在结果里', () => {
    for (const g of [path(4), cycle(4), complete(5), star(3), emptyGraph(), makeGraph(3, [[1, 2]])]) {
      const elements = automorphisms(g);
      expect(elements.some((e) => isIdentity(g, e.perm))).toBe(true);
      for (const e of elements) expect(isAutomorphism(g, e.perm)).toBe(true);
    }
  });

  it('|Aut(P4)| = 2、|Aut(P3)| = 2', () => {
    expect(automorphisms(path(4))).toHaveLength(2);
    expect(automorphisms(path(3))).toHaveLength(2);
  });

  it('|Aut(C4)| = 8', () => {
    expect(automorphisms(cycle(4))).toHaveLength(8);
  });

  it('|Aut(K1,3)| = 6', () => {
    expect(automorphisms(star(3))).toHaveLength(6);
  });

  it('|Aut(K_n)| = n!（n ≤ 6）', () => {
    for (let n = 1; n <= 6; n++) {
      expect(automorphisms(complete(n))).toHaveLength(factorial(n));
    }
  });

  it('与独立暴力枚举完全一致（n ≤ 6 的若干图）', () => {
    const graphs = [
      path(4),
      path(5),
      cycle(5),
      cycle(6),
      complete(4),
      star(3),
      makeGraph(5, [
        [1, 2],
        [2, 3],
        [3, 4],
        [4, 5],
        [5, 1],
        [1, 3],
      ]),
      makeGraph(6, [
        [1, 2],
        [2, 3],
        [3, 1],
        [4, 5],
        [5, 6],
        [6, 4],
      ]),
    ];
    for (const g of graphs) {
      const mine = automorphisms(g).map((e) => keyOf(e.perm, g)).sort();
      const brute = bruteAutomorphisms(g).map((p) => keyOf(p, g)).sort();
      expect(mine).toEqual(brute);
    }
  });

  it('n > 9 时抛错', () => {
    expect(() => automorphisms(path(10))).toThrow();
    expect(() => autGroup(path(10))).toThrow();
  });

  it('轮换分解按标签书写，且阶 = 各轮换长度的最小公倍数', () => {
    const g = cycle(4);
    const elements = automorphisms(g);
    for (const e of elements) {
      expect(e.order).toBe(permOrder(e.perm));
      // 标签 1..4，轮换里的元素必须是标签
      for (const cyc of e.cycles) {
        expect(cyc.every((x) => ['1', '2', '3', '4'].includes(x))).toBe(true);
        expect(cyc.length).toBeGreaterThanOrEqual(2);
      }
      // 轮换分解拼起来恰好是被移动的顶点
      const moved = g.vertices.filter((v) => e.perm[v.id] !== v.id).map((v) => v.label).sort();
      expect([...e.cycles.flat()].sort()).toEqual(moved);
    }
    // C4 的两个 4 阶旋转
    const orders = elements.map((e) => e.order).sort((a, b) => a - b);
    expect(orders).toEqual([1, 2, 2, 2, 2, 2, 4, 4]);
  });

  it('有向 3-圈的自同构群是 Z3（循环、交换）', () => {
    const g = makeGraph(3, [[1, 2], [2, 3], [3, 1]], true);
    const group = autGroup(g);
    expect(group.size).toBe(3);
    expect(group.isCyclic).toBe(true);
    expect(group.isAbelian).toBe(true);
  });
});

describe('isAutomorphism', () => {
  it('接受真自同构，拒绝非自同构', () => {
    const g = path(4);
    const good = automorphisms(g)[0].perm;
    expect(isAutomorphism(g, good)).toBe(true);

    // 把 1、2 对调：边 2-3 会被映成 1-3，而 1-3 不存在
    const bad: Record<VertexId, VertexId> = { v1: 'v2', v2: 'v1', v3: 'v3', v4: 'v4' };
    expect(isAutomorphism(g, bad)).toBe(false);

    // 不是双射
    const notBijection: Record<VertexId, VertexId> = { v1: 'v1', v2: 'v1', v3: 'v3', v4: 'v4' };
    expect(isAutomorphism(g, notBijection)).toBe(false);

    // 映到不存在的顶点
    const dangling: Record<VertexId, VertexId> = { v1: 'v9', v2: 'v2', v3: 'v3', v4: 'v4' };
    expect(isAutomorphism(g, dangling)).toBe(false);

    // 缺顶点
    expect(isAutomorphism(g, { v1: 'v1', v2: 'v2', v3: 'v3' })).toBe(false);
  });

  it('保持重边与自环的重数', () => {
    const g = makeGraph(3, [
      [1, 2],
      [1, 2],
      [2, 3],
      [3, 3],
    ]);
    expect(automorphisms(g)).toHaveLength(1);
    const swap: Record<VertexId, VertexId> = { v1: 'v2', v2: 'v1', v3: 'v3' };
    expect(isAutomorphism(g, swap)).toBe(false);
  });
});

describe('composePerm / permOrder', () => {
  it('composePerm(a, b)(x) = a(b(x))', () => {
    const a: Record<VertexId, VertexId> = { v1: 'v2', v2: 'v3', v3: 'v1' };
    const b: Record<VertexId, VertexId> = { v1: 'v3', v2: 'v1', v3: 'v2' };
    expect(composePerm(a, b)).toEqual({ v1: 'v1', v2: 'v2', v3: 'v3' });
  });

  it('permOrder 取各轮换长度的 lcm', () => {
    expect(permOrder({})).toBe(1);
    expect(permOrder({ v1: 'v1' })).toBe(1);
    expect(permOrder({ v1: 'v2', v2: 'v1' })).toBe(2);
    expect(permOrder({ v1: 'v2', v2: 'v3', v3: 'v1', v4: 'v5', v5: 'v4' })).toBe(6);
  });
});

describe('autGroup', () => {
  it('元素阶、封闭性与子群列表都自洽', () => {
    const g = cycle(4);
    const group = autGroup(g);
    expect(group.size).toBe(8);
    expect(group.elements).toHaveLength(8);
    expect(group.elementOrders).toEqual(group.elements.map((e) => e.order));

    // 独立验证封闭性：任意两个元素复合仍在集合里
    const keys = new Set(group.elements.map((e) => keyOf(e.perm, g)));
    for (const a of group.elements) {
      for (const b of group.elements) {
        expect(keys.has(keyOf(composePerm(a.perm, b.perm), g))).toBe(true);
      }
    }

    // 每个元素的阶：反复复合回到恒等
    for (const e of group.elements) {
      let cur = e.perm;
      for (let i = 1; i < e.order; i++) cur = composePerm(e.perm, cur);
      expect(isIdentity(g, cur)).toBe(true);
    }

    // 循环子群：成员数 = 阶，且成员集合在复合下封闭
    for (const sg of group.cyclicSubgroups) {
      expect(sg.elements).toHaveLength(sg.order);
      const sub = sg.elements.map((i) => group.elements[i]);
      const subKeys = new Set(sub.map((e) => keyOf(e.perm, g)));
      for (const a of sub) {
        for (const b of sub) {
          expect(subKeys.has(keyOf(composePerm(a.perm, b.perm), g))).toBe(true);
        }
      }
    }
    // D4 的循环子群：平凡 + 5 个 2 阶 + 1 个 4 阶
    expect(group.cyclicSubgroups.map((s) => s.order).sort((a, b) => a - b)).toEqual([1, 2, 2, 2, 2, 2, 4]);
  });

  it('C4 的自同构群是 D4：非循环、非交换', () => {
    const group = autGroup(cycle(4));
    expect(group.isCyclic).toBe(false);
    expect(group.isAbelian).toBe(false);
  });

  it('P4 的自同构群是 Z2：循环且交换', () => {
    const group = autGroup(path(4));
    expect(group.size).toBe(2);
    expect(group.isCyclic).toBe(true);
    expect(group.isAbelian).toBe(true);
    expect(group.elementOrders.sort()).toEqual([1, 2]);
  });

  it('K1,3 的自同构群是 S3：非循环、非交换', () => {
    const group = autGroup(star(3));
    expect(group.size).toBe(6);
    expect(group.isCyclic).toBe(false);
    expect(group.isAbelian).toBe(false);
  });

  it('交换性由独立的两两比较验证（n ≤ 6 的小图）', () => {
    const graphs = [path(4), cycle(4), cycle(5), complete(4), star(3)];
    for (const g of graphs) {
      const group = autGroup(g);
      let abelian = true;
      for (const a of group.elements) {
        for (const b of group.elements) {
          if (keyOf(composePerm(a.perm, b.perm), g) !== keyOf(composePerm(b.perm, a.perm), g)) {
            abelian = false;
          }
        }
      }
      expect(group.isAbelian).toBe(abelian);
    }
  });
});

function factorial(n: number): number {
  let r = 1;
  for (let i = 2; i <= n; i++) r *= i;
  return r;
}
