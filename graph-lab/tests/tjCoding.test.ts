import { describe, expect, it } from 'vitest';
import {
  analyze,
  codes,
  columns,
  decode,
  distances,
  errorTable,
  flip,
  linearity,
  product,
  rank2,
  spanSteps,
  timesWord,
  weight,
  xor,
  zero,
} from '../src/algebra/labs/codeMath';

const all = (n: number) => Array.from({ length: 2 ** n }, (_, i) => i.toString(2).padStart(n, '0'));
const directWeight = (x: string) => [...x].filter((b) => b === '1').length;

describe('TJ 8.1–8.2 · 距离、线性和维数', () => {
  it('区分接收距离、最小距离、并列最近和保证范围', () => {
    expect(distances(['000', '111'], '100')).toMatchObject({ d: 3, detect: 2, correct: 1, nearest: ['000'] });
    expect(distances(['000', '011', '101', '110'], '001')).toMatchObject({
      d: 2,
      detect: 1,
      correct: 0,
      nearest: ['000', '011', '101'],
    });
    expect(distances(['0000', '1111'], '1010')).toMatchObject({
      d: 4,
      detect: 3,
      correct: 1,
      nearest: ['0000', '1111'],
    });
    expect(() => distances(['001', '001'], '001')).toThrow();
  });
  it('穷举三位字的 256 个子集，用整数异或交叉核对群码判定及非零重量公式', () => {
    const space = all(3);
    for (let mask = 0; mask < 256; mask++) {
      const words = space.filter((_, i) => mask & (1 << i));
      const status = linearity(words);
      const numbers = words.map((x) => parseInt(x, 2));
      expect(status.linear).toBe(
        numbers.includes(0) && numbers.every((x) => numbers.every((y) => numbers.includes(x ^ y))),
      );
      if (status.failure) expect(words).not.toContain(status.failure.sum);
      if (status.linear && words.length > 1) {
        expect(distances(words, '000').d).toBe(Math.min(...words.filter((v) => v !== '000').map(directWeight)));
      }
    }
  });
  it('比较全部 512 种三向量组合的生成空间、消元秩与穷举值', () => {
    for (const x of all(3))
      for (const y of all(3))
        for (const z of all(3)) {
          const a = [x, y, z];
          const combinations = all(3).map((m) =>
            a.reduce((word, v, j) => (m[j] === '1' ? word ^ parseInt(v, 2) : word), 0),
          );
          const { dimension, words } = spanSteps(a).at(-1)!;
          expect(new Set(words.map((w) => parseInt(w, 2)))).toEqual(new Set(combinations));
          expect(dimension).toBe(rank2(a));
          expect(2 ** dimension).toBe(words.length);
        }
  });
});

describe('TJ 8.3–8.4 · 模 2 列向量、校验与译码', () => {
  it('拒绝非法矩阵和不同长度的字', () => {
    expect(() => rank2(['011', '01'])).toThrow();
    expect(() => rank2(['012'])).toThrow();
    expect(() => product(['00'], ['01'])).toThrow();
    expect(() => timesWord(['110'], '11')).toThrow();
    expect(() => analyze(['1', '1', '1'], ['101'], '1')).toThrow();
    expect(() => xor('001', '10')).toThrow();
    expect(() => errorTable([zero(11)])).toThrow();
  });
  it('HG 为零但生成或校验矩阵降秩时拒绝配对', () => {
    const { G, H } = codes[0];
    expect(analyze(['0', '0', '0'], H, '1')).toMatchObject({ gr: 0, hr: 2, valid: false, compatible: true });
    expect(analyze(G, ['011', '011'], '1')).toMatchObject({
      gr: 1,
      hr: 1,
      valid: false,
      compatible: true,
      detect: false,
    });
    expect(analyze(G, ['111', '011'], '0')).toMatchObject({
      hc: '00',
      HG: ['1', '0'],
      valid: false,
      compatible: false,
    });
  });
  it('逐格修改 G 和 H，校验结果跟着对应行列改变且不污染初始值', () => {
    const { G, H } = codes[0];
    for (let i = 0; i < 3; i++) {
      const changed = G.map((r, j) => (j === i ? flip(r, 0) : r));
      expect(analyze(changed, H, '1').hc).toBe(columns(H)[i]);
      for (let j = 0; j < 2; j++) {
        const mutated = H.map((r, k) => (k === j ? flip(r, i) : r));
        expect(analyze(G, mutated, '1').hc).toBe(j === 0 ? '10' : '01');
      }
    }
    expect(analyze(G, H, '1')).toMatchObject({ c: '111', hc: '00', HG: ['0', '0'], valid: true });
  });
  it('三次重复码单错还原、双错误纠、三错漏检', () => {
    const { G, H } = codes[0];
    expect(timesWord(G, '1')).toBe('111');
    expect(decode(H, '101')).toMatchObject({ syndrome: '01', assumed: '010', corrected: '111' });
    expect(decode(H, '100')).toMatchObject({ syndrome: '10', assumed: '100', corrected: '000' });
    expect(decode(H, '000')).toMatchObject({ syndrome: '00', assumed: '000', corrected: '000' });
  });
  it('核对例 8.44 的伴随式及不可能对应单错的情形', () => {
    const { H } = codes[1];
    expect(decode(H, '01111')).toMatchObject({ syndrome: '010', corrected: '01101' });
    expect(decode(H, '00110')).toMatchObject({ syndrome: '110', corrected: null });
    expect(decode(['111'], '001')).toMatchObject({ leaders: ['001', '010', '100'], corrected: null });
  });
  for (const { name, G, H } of codes) {
    it(name + ' · 枚举每个发送字及所有单比特错误，交叉验证全部陪集首', () => {
      const n = G.length,
        k = G[0].length;
      const words = all(k).map((m) => timesWord(G, m));
      const report = analyze(G, H, zero(k));
      expect(report).toMatchObject({
        gr: k,
        hr: n - k,
        compatible: true,
        valid: true,
        detect: true,
        correct: true,
      });
      expect(new Set(words)).toEqual(new Set(all(n).filter((x) => timesWord(H, x) === zero(n - k))));
      expect(distances(words, zero(n)).d).toBe(3);
      for (const c of words) {
        expect(decode(H, c).corrected).toBe(c);
        for (let i = 0; i < n; i++) {
          const y = flip(c, i);
          const { syndrome, corrected, assumed } = decode(H, y);
          expect(syndrome).toBe(columns(H)[i]);
          expect(assumed).toBe(flip(zero(n), i));
          expect(corrected).toBe(c);
        }
      }
      const table = errorTable(H);
      expect(table.size).toBe(2 ** (n - k));
      for (const y of all(n)) {
        const errors = words.map((x) => xor(x, y));
        const min = Math.min(...errors.map(directWeight));
        expect(table.get(timesWord(H, y))?.slice().sort()).toEqual(errors.filter((e) => weight(e) === min).sort());
      }
    });
  }
});
