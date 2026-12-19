import { describe, expect, it } from 'vitest';
import {
  inspectTable,
  mod,
  operation,
  orbit,
  range,
  residues,
  squares,
  subgroupChecks,
  triangleMove,
} from '../src/algebra/labs/earlyMath';
import { compose, inverse, S3 } from '../src/algebra/labs/permutations';

describe('TJ 第 3 章', () => {
  it('正负数按非负余数分栏，模数改变后重新分组', () => {
    const xs = [-7, 3, 8, 9, -6, 0, 3];
    expect(residues(xs, 5)).toEqual([[0], [], [], [-7, 3, 8, 3], [9, -6]]);
    expect(residues(xs, 3)).toEqual([[3, 9, -6, 0, 3], [], [-7, 8]]);
    for (let n = 1; n <= 12; n++) for (let x = -31; x <= 31; x++) expect(mod(x, n)).toBe(x - n * Math.floor(x / n));
  });

  it('三角形六种对称都能到达，旋转与翻转次序不能随便交换', () => {
    const r = (s: string) => triangleMove(s, 'r'),
      s = (p: string) => triangleMove(p, 's');
    expect(s(r('123'))).toBe('321');
    expect(r(s('123'))).toBe('213');
    const seen = new Set(['123']);
    for (const x of seen) {
      expect(r(r(r(x)))).toBe(x);
      expect(s(s(x))).toBe(x);
      seen.add(r(x)).add(s(x));
    }
    expect(seen).toEqual(new Set(S3));
  });

  it('编辑运算表触发不同见证，并能恢复原状', () => {
    const flags = (t: number[][]) => inspectTable(t).map((l) => l.ok);
    const a = operation(4, false);
    expect(flags(a)).toEqual([true, true, true, true]);
    const b = operation(4, true);
    expect(flags(b)).toEqual([true, true, true, false]);
    expect(inspectTable(b)[3].detail).toContain('0、2');
    a[1][1] = 0;
    expect(flags(a)[1]).toBe(false);
    expect(inspectTable(a)[1].detail).toContain('而');
    a[1][1] = 4;
    expect(flags(a).slice(0, 2)).toEqual([false, undefined]);
    expect(inspectTable(a)[0].detail).toContain('1 ∘ 1 = 4');
    a[1][1] = 2;
    expect(flags(a)).toEqual([true, true, true, true]);
    expect(
      flags([
        [0, 0],
        [1, 1],
      ]),
    ).toEqual([true, true, false, undefined]);
    expect(
      inspectTable([
        [0, 0],
        [1, 1],
      ])[2].detail,
    ).toContain('试 1');
  });

  it('穷举二元表，只有两张群表', () => {
    const passed = range(16).filter((bits) => {
      const t = range(2).map((i) => range(2).map((j) => (bits >> (2 * i + j)) & 1));
      return inspectTable(t).every((l) => l.ok);
    });
    expect(passed).toEqual([6, 9]);
  });

  it('用母群运算的封闭性和逆元独立核对逐对子群判别法', () => {
    for (const permutation of [true, false])
      for (const n of permutation ? [6] : [2, 3, 4, 5, 6, 7, 8, 9, 10]) {
        for (const mask of range(2 ** n)) {
          const H = range(n).filter((i) => mask & (1 << i));
          const check = subgroupChecks(H, n, permutation);
          const expected =
            H.includes(0) &&
            H.every(
              (a) =>
                H.includes(permutation ? S3.indexOf(inverse(S3[a])) : (n - a) % n) &&
                H.every((b) => H.includes(permutation ? S3.indexOf(compose(S3[a], S3[b])) : (a + b) % n)),
            );
          expect(!!check.length && check.every((x) => x.ok)).toBe(expected);
          if (expected) expect(check).toHaveLength(H.length ** 2);
          if (H.length && !expected) expect(H.includes(check.at(-1)!.result)).toBe(false);
        }
      }
    expect(subgroupChecks([0, 3, 6, 12], 15, false).at(-1)).toMatchObject({ a: 0, b: 6, result: 9, ok: false });
  });
});

describe('TJ 第 4 章', () => {
  it('实际逐步累加，模 12 下 4 和 5 的阶分别是 3 与 12', () => {
    expect(orbit(12, 4).path).toEqual([0, 4, 8, 0]);
    expect(orbit(12, 4).order).toBe(3);
    expect(orbit(12, 5).path).toEqual([0, 5, 10, 3, 8, 1, 6, 11, 4, 9, 2, 7, 0]);
    expect(orbit(12, 5).order).toBe(12);
    expect(orbit(21, -12).order).toBe(7);
  });

  it('模加法与单位根都按整数周期准确闭合，包括零、负步长', () => {
    expect(orbit(8, 3).path).toEqual([0, 3, 6, 1, 4, 7, 2, 5, 0]);
    expect(orbit(8, 2).order).toBe(4);
    for (let n = 2; n <= 24; n++)
      for (let k = -24; k <= 24; k++) {
        const { order, path, divisor } = orbit(n, k);
        expect(order).toBe(n / divisor);
        expect(path.at(-1)).toBe(0);
        expect(new Set(path.slice(0, -1)).size).toBe(order);
        path.forEach((v, i) => expect(v).toBe(mod(i * k, n)));
      }
  });

  it('3 的 13 次幂经过每一个平方与二进制选择，普通小整数结果与直接求幂一致', () => {
    const s = squares(3, 13);
    expect(s.binary).toBe('1101');
    expect(s.rows.map((r) => r.chosen)).toEqual([true, false, true, true]);
    expect(s.rows.map((r) => r.power)).toEqual([3n, 9n, 81n, 6561n]);
    expect(s.rows.map((r) => r.product)).toEqual([3n, 3n, 243n, 1594323n]);
    for (let a = -12; a <= 12; a++)
      for (let m = 0; m <= 31; m++) if (a || m) expect(squares(a, m).product).toBe(BigInt(a) ** BigInt(m));
    expect(() => squares(0, 0)).toThrow(RangeError);
    expect(() => squares(3, -1)).toThrow(RangeError);
    expect(() => squares(3, 32)).toThrow(RangeError);
  });
});
