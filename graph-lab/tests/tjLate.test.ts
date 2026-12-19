import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { Late } from '../src/algebra/labs/Late';
import type { LabState } from '../src/algebra/types';
import {
  apply,
  classify,
  combine,
  lengthSquared,
  nonzeroMap,
  operationKeys,
  readEntry,
  readMoves,
  residues,
  type Matrix,
  type Operation,
  type Point,
} from '../src/algebra/labs/lateMath';

const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);
function render(id: string, state: LabState) {
  return renderToStaticMarkup(
    createElement(Late, {
      id,
      state,
      change: () => {
        throw Error('渲染不应更改实验状态');
      },
    }),
  );
}

describe('TJ 12.1 · 二阶矩阵', () => {
  it('区分奇异、正交、保有向面积，有限小数用精确判定', () => {
    expect(classify([1, 1, 0, 1])).toEqual({
      det: 1,
      gram: [1, 1, 1, 2],
      groups: { GL: true, SL: true, O: false, SO: false },
    });
    expect(classify([1, 0, 0, -1]).groups).toEqual({ GL: true, SL: false, O: true, SO: false });
    expect(classify([0.6, -0.8, 0.8, 0.6]).groups).toEqual({ GL: true, SL: true, O: true, SO: true });
    expect(classify([1, 0.01, 0, 1]).groups.O).toBe(false);
    expect(classify([0.01, 0.03, 0.11, 0.33]).groups.GL).toBe(false);
    expect(classify([0, 0, 0, 0]).groups).toEqual({ GL: false, SL: false, O: false, SO: false });
  });
  it('穷举 625 个整数矩阵，按点的像与距离独立复核列内积和保距条件', () => {
    const vals = [-2, -1, 0, 1, 2];
    const samples: Point[] = [
      [0, 0],
      [1, 0],
      [0, 1],
      [2, -3],
    ];
    for (const a of vals)
      for (const b of vals)
        for (const c of vals)
          for (const d of vals) {
            const A: Matrix = [a, b, c, d];
            const { gram, groups, det } = classify(A);
            const out = samples.map((p) => apply({ A, b: [0, 0] }, p));
            const m = lengthSquared(out[1], out[0]);
            const n = lengthSquared(out[2], out[0]);
            const k = (m + n - lengthSquared(out[1], out[2])) / 2;
            const preserves = out.every((x, i) =>
              out.every((y, j) => lengthSquared(x, y) === lengthSquared(samples[i], samples[j])),
            );
            expect(gram.map((x) => x + 0)).toEqual([m, k, k, n]);
            expect(det ** 2).toBe(m * n - k * k);
            expect(groups).toEqual({ GL: det !== 0, SL: det === 1, O: preserves, SO: preserves && det > 0 });
          }
  });
  it('输入与回放都校验范围、精度、维度', () => {
    expect(readEntry('−０.６')).toBe(-0.6);
    expect(readEntry('+.5')).toBe(0.5);
    for (const v of ['', '-', '.', '4.01', '-5', '1.001', 'Infinity', '3e0', 'NaN'])
      expect(readEntry(v)).toBeNull();
    expect(() => classify([1, 2, 3] as unknown as Matrix)).toThrow();
    expect(render('12.1', { a: '-' })).toContain('请把标出的矩阵项填成');
    expect(render('12.1', { a: '-' })).not.toContain('det A =');
    expect(render('12.1', { a: 1, b: 1, c: 0, d: 1 })).toContain('已达到目标');
  });
});

function direct([x, y]: Point, key: Operation): Point {
  switch (key) {
    case 'R':
      return [-y, x];
    case 'X':
      return [x, -y];
    case 'Y':
      return [-x, y];
    case 'N':
      return [x, y + 1];
    case 'S':
      return [x, y - 1];
    case 'W':
      return [x - 1, y];
    case 'E':
      return [x + 1, y];
  }
}

describe('TJ 12.2 · 动作次序', () => {
  it('非零平移保距却不固定原点，复合时须变换先前平移项', () => {
    expect(combine(['E', 'R']).b).toEqual([0, 1]);
    expect(combine(['R', 'E']).b).toEqual([1, 0]);
    expect(combine(['E', 'W']).b).toEqual([0, 0]);
    expect(apply(combine(['E', 'R', 'R', 'E', 'R', 'R']), [2, -5])).toEqual([2, -5]);
    expect(render('12.2', { moves: 'E' })).toContain('保距却不线性');
    expect(readMoves('ERNX')).toEqual(['E', 'R', 'N', 'X']);
    for (const bad of ['ERR?', null, 0, 'R'.repeat(9)]) expect(readMoves(bad)).toEqual([]);
  });
  it('全部 343 个三步组合均与几何逐点操作一致，反射次数决定取向', () => {
    const points: Point[] = [
      [0, 0],
      [2, -1],
      [1, 3],
    ];
    for (const a of operationKeys)
      for (const b of operationKeys)
        for (const c of operationKeys) {
          const steps = [a, b, c];
          const motion = combine(steps);
          const { det, groups } = classify(motion.A);
          expect(groups.O).toBe(true);
          expect(det).toBe((-1) ** steps.filter((v) => v === 'X' || v === 'Y').length);
          for (const p of points) {
            const expected = steps.reduce(direct, p);
            const actual = apply(motion, p);
            expect(lengthSquared(actual, expected)).toBe(0);
            expect(lengthSquared(actual, motion.b)).toBe(lengthSquared(p, [0, 0]));
          }
        }
  });
});

describe('TJ 16.1–16.2 · 零因子、单位和整环', () => {
  it('模 6 与模 5 乘 2，及整数乘 2 的异同', () => {
    expect(nonzeroMap(2, 6)).toMatchObject({
      images: [2, 4, 0, 2, 4],
      witness: 3,
      inverse: undefined,
      collision: [1, 4, 2],
      injective: false,
      onto: false,
      isDomain: false,
      isField: false,
    });
    expect(nonzeroMap(2, 5)).toMatchObject({
      images: [2, 4, 1, 3],
      inverse: 3,
      witness: undefined,
      injective: true,
      onto: true,
      isDomain: true,
      isField: true,
    });
    expect(nonzeroMap(2, null)).toMatchObject({
      inverse: undefined,
      witness: undefined,
      injective: true,
      onto: false,
      isDomain: true,
      isField: false,
    });
    expect(nonzeroMap(-1, null).inverse).toBe(-1);
    expect(nonzeroMap(-2, 5).inverse).toBe(2);
    expect(nonzeroMap(7, 6)).toMatchObject({ inverse: 1, injective: true, onto: true, isField: false });
  });
  it('模 2 至模 12 的两张表逐项复算，按最大公因数独立核对全部逆元和非零见证', () => {
    for (let n = 2; n <= 12; n++) {
      const r = residues(n);
      expect([r.zero, r.one]).toEqual([0, 1]);
      expect(r.divisors.includes(0)).toBe(false);
      for (const a of r.elements) {
        let repeated = 0;
        for (const b of r.elements) {
          expect(r.mul[a][b]).toBe(repeated);
          repeated = (repeated + a) % n;
          expect(r.add[a][b]).toBe((a + b) % n);
        }
        const divisor = gcd(a, n);
        expect(r.units.includes(a)).toBe(divisor === 1);
        expect(r.divisors.includes(a)).toBe(a !== 0 && divisor !== 1);
        expect(r.witness[a]).toBe(a && divisor !== 1 ? n / divisor : undefined);
        if (divisor === 1) expect((a * r.inverse[a]!) % n).toBe(1);
        else expect(r.inverse[a]).toBeUndefined();
        if (a) {
          const row = nonzeroMap(a, n);
          expect(row.onto).toBe(divisor === 1);
          expect(row.isField).toBe([2, 3, 5, 7, 11].includes(n));
          expect(row.isDomain).toBe(row.isField);
        }
      }
    }
    expect(() => residues(1)).toThrow();
    expect(() => nonzeroMap(0, 5)).toThrow();
    expect(() => nonzeroMap(6, 6)).toThrow();
  });
  it('说明无限集合的例外，换模数或恢复步骤时不沿用旧结果', () => {
    const mod6 = { n: 6, a: 2, b: 3, task: 2 };
    expect(render('16.1', mod6)).toContain('两个非零元素都是零因子');
    expect(render('16.1', { ...mod6, n: 5 })).toContain('当前表中不存在');
    expect(render('16.1', { ...mod6, a: 0 })).toContain('两个元素都要非零');
    expect(render('16.2', { step: 3, a: 2 })).toContain('遗漏了 1');
    expect(render('16.2', { step: 4, a: 7 })).toContain('只有 1 和 −1 是单位');
  });
});

it('四个实验的当前参数与步骤足以重现页面', () => {
  const cases: Record<string, LabState> = {
    '12.1': { task: 2, step: 2, a: '-1.25', b: '1.2', c: 0, d: 3 },
    '12.2': { moves: 'REYNW', step: 2 },
    '16.1': { n: 8, a: 3, b: 3, task: 1 },
    '16.2': { a: -2, step: 3 },
  };
  for (const [id, state] of Object.entries(cases)) {
    const snapshot = JSON.stringify(state);
    const html = render(id, state);
    expect(render(id, {})).not.toBe(html);
    expect(render(id, JSON.parse(snapshot))).toBe(html);
  }
});
