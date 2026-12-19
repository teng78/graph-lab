import { describe, test, expect } from 'vitest';
import {
  S3,
  A3,
  H2,
  parseSet,
  parseCycle,
  notation,
  order,
  compose,
  inverse,
  odd,
  coset,
  normal,
  partition,
  generated,
  signature,
  productWitness,
} from '../src/algebra/labs/permutations';
import { A4, V4, dihedral, conditions } from '../src/algebra/labs/Groups';
import { correspondence, pairOrder, triples } from '../src/algebra/labs/Structure';
import { blank, initial, validate } from '../src/algebra/store';
import { parseBackup } from '../src/core/backup';
import { useProgress } from '../src/store/progress';

describe('TJ · 双向转换与群运算', () => {
  test('S₃ 逐点核验、奇偶、阶、逆和复合', () => {
    for (const p of S3) {
      expect(parseCycle(notation(p))).toBe(p);
      expect(order(p)).toBe(p === '123' ? 1 : ['231', '312'].includes(p) ? 3 : 2);
      expect(compose(p, inverse(p))).toBe('123');
      for (const q of S3) {
        expect(odd(compose(p, q))).toBe(odd(p) !== odd(q));
        for (let i = 0; i < 3; i++) expect(compose(p, q)[i]).toBe(p[+q[i] - 1]);
        for (const r of S3) expect(compose(compose(p, q), r)).toEqual(compose(p, compose(q, r)));
      }
    }
    expect(parseCycle('(12)(23)')).toBe('231');
    expect(parseCycle('(23)(12)')).toBe('312');
    expect(parseCycle('(152)(34)', 5)).toBe('51432');
    expect(parseCycle('(113)')).toBeNull();
  });
  test('数学集合与等价循环，拒绝不同集合和无效字符串', () => {
    const expected = parseSet('{(123),(13)}', true);
    for (const s of ['(31)，(231)', '{(13), (3,1,2)}', '{(12) (23), (31)}', '(13) (123)', '(13),(123),(13)'])
      expect(parseSet(s, true)).toBe(expected);
    for (const s of ['(123),(23)', '(213),(31)', '(31),x', '(13),, (123)', '(12)3,(31)'])
      expect(parseSet(s, true)).not.toBe(expected);
  });
  test('6.1 右先作用，左右两种划分且异侧可相交不相等', () => {
    expect(compose('231', '213')).toBe('321');
    expect(compose('213', '231')).toBe('132');
    expect(coset('231', H2).map(notation)).toEqual(['(123)', '(13)']);
    expect(coset('231', H2, true).map(notation)).toEqual(['(23)', '(123)']);
    for (const right of [true, false])
      for (const h of [A3, H2]) {
        const groups = partition(S3, h, right);
        expect(groups.length).toBe(6 / h.length);
        expect(groups.flatMap((g) => g.elements).sort()).toEqual([...S3].sort());
        for (const row of groups) {
          expect(row.elements).toHaveLength(h.length);
          for (const g of row.reps) expect(coset(g, h, right)).toEqual(row.elements);
        }
      }
    expect(normal(S3, H2)).toBe(false);
    expect(normal(S3, A3)).toBe(true);
    expect(S3.filter((g) => signature(g, H2) === signature(g, H2, true))).toEqual(H2);
  });
  test('非正规时陪集乘积依赖代表', () => {
    const v = productWitness(S3, H2)!;
    expect(signature(v.a, H2)).toBe(signature(v.x, H2));
    expect(signature(v.b, H2)).toBe(signature(v.y, H2));
    expect(signature(v.first, H2)).not.toBe(signature(v.second, H2));
    expect(productWitness(S3, A3)).toBeNull();
    expect(productWitness(A4, V4)).toBeNull();
  });
  test('Dₙ 的三个关系', () => {
    for (let n = 3; n <= 8; n++) {
      const { r, s, e, group } = dihedral(n);
      expect(group).toHaveLength(2 * n);
      expect(order(r)).toBe(n);
      expect(compose(s, s)).toBe(e);
      expect(compose(s, compose(r, s))).toBe(inverse(r));
    }
  });
  test('A₄ 与 A₅ 的三循环、真正规子群及子群阶', () => {
    expect(triples(4)).toHaveLength(8);
    expect(generated(4, triples(4)).sort()).toEqual([...A4].sort());
    expect(normal(A4, V4)).toBe(true);
    expect(generated(5, triples(5))).toHaveLength(60);
    expect(generated(5, ['23145', '24315', '25341'])).toHaveLength(60);
    for (let mask = 0; mask < 4096; mask++) {
      const candidate = A4.filter((_, i) => mask & (1 << i));
      if (candidate.length === 6 && candidate.includes('1234')) expect(generated(4, candidate)).not.toHaveLength(6);
    }
  });
  test('小模数枚举与普通逐乘比对', () => {
    for (let n = 2; n <= 30; n++)
      for (let a = -n; a <= n; a++) {
        const { units, coprime, prime, residue, powers } = conditions(a, n);
        expect(prime).toEqual([2, 3, 5, 7, 11, 13, 17, 19, 23, 29].includes(n));
        expect(coprime).toBe(Array.from({ length: n }, (_, i) => i).some((k) => (k * residue) % n === 1));
        if (coprime) expect(powers[units.length]).toBe(1);
        if (prime) expect(powers[n]).toBe(residue);
      }
  });
  test('穷举所有四元素对应，ℤ₄ 自同构 2 个，至 Klein 群 0 个', () => {
    const maps = Array.from({ length: 256 }, (_, i) => [i % 4, (i >> 2) & 3, (i >> 4) & 3, i >> 6]);
    expect(maps.filter((f) => correspondence(f, true).isomorphism)).toHaveLength(0);
    expect(maps.filter((f) => correspondence(f, false).isomorphism)).toEqual(
      expect.arrayContaining([
        [0, 1, 2, 3],
        [0, 3, 2, 1],
      ]),
    );
    expect(maps.filter((f) => correspondence(f, false).isomorphism)).toHaveLength(2);
    expect(correspondence([0, 0, 0, 0], true)).toMatchObject({ bijective: false, preserved: true });
  });
  test('直积按分量循环，穷举两因子阶 2 至 8', () => {
    for (let m = 2; m <= 8; m++)
      for (let n = 2; n <= 8; n++)
        for (let x = 0; x < m; x++)
          for (let y = 0; y < n; y++) {
            let d = 1;
            while ((d * x) % m || (d * y) % n) d++;
            expect(pairOrder(x, y, m, n)).toBe(d);
          }
    expect(pairOrder(1, 1, 2, 3)).toBe(6);
    expect(pairOrder(1, 1, 2, 2)).toBe(2);
  });
});

test('旧图论版本仍可导入，拒绝跨课、错版、未知内容与无效实验', () => {
  const original = useProgress.getState().exportJson();
  expect(parseBackup(original).ok).toBe(true);
  expect(parseBackup(JSON.stringify(initial)).ok).toBe(false);
  expect(useProgress.getState().importJson(JSON.stringify(initial)).ok).toBe(false);
  expect(() => validate(JSON.parse(original))).toThrow();
  expect(validate({ ...initial, labs: { 'lab-6.1': blank } })).toMatchObject({ last: '' });
  for (const patch of [
    { version: 2 },
    { last: 'sec-3-1' },
    { notes: { 'sec-3-1': 'x' } },
    { labs: { 'lab-3.1': 4 } },
    { completed: ['3.1', '3.1'] },
    { cards: { 'card-3-1-2': {} } },
    { answers: { x: 4 } },
  ])
    expect(() => validate({ ...initial, ...patch })).toThrow();
});
