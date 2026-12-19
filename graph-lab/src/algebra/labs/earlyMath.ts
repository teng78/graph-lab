import { compose, gcd, inverse, notation, S3 } from './permutations';

export const range = (n: number) => Array.from({ length: n }, (_, i) => i);
export const mod = (a: number, n: number) => ((a % n) + n) % n;

export function residues(numbers: number[], n: number) {
  if (!Number.isInteger(n) || n < 1 || n > 12) throw RangeError('模数应为 1 至 12 的整数。');
  const bins = range(n).map(() => [] as number[]);
  for (const x of numbers) bins[mod(x, n)].push(x);
  return bins;
}

export function triangleMove(p: string, move: 'r' | 's') {
  return compose(move === 'r' ? '231' : '132', p);
}

export function operation(n: number, multiply: boolean) {
  return range(n).map((a) => range(n).map((b) => mod(multiply ? a * b : a + b, n)));
}

export interface Law {
  name: string;
  ok: boolean | undefined;
  detail: string;
}

export function inspectTable(t: number[][]): Law[] {
  const n = t.length,
    G = range(n);
  if (!n || t.some((row) => row.length !== n)) throw RangeError('请提供非空方表。');
  const laws: Law[] = [
    { name: '封闭性', ok: true, detail: '全部 ' + n * n + ' 个表值都在集合中。' },
    { name: '结合律', ok: undefined, detail: '先把表中越界的结果改回集合内。' },
    { name: '单位元', ok: undefined, detail: '' },
    { name: '逆元', ok: undefined, detail: '没有双侧单位元，无法定义逆元。' },
  ];
  for (const a of G)
    for (const b of G) {
      if (!G.includes(t[a][b])) {
        laws[0] = {
          name: '封闭性',
          ok: false,
          detail: a + ' ∘ ' + b + ' = ' + t[a][b] + '，超出集合 { ' + G.join(', ') + ' }。',
        };
        break;
      }
    }
  if (laws[0].ok) {
    laws[1] = { name: '结合律', ok: true, detail: '两种括号在全部 ' + n ** 3 + ' 组三元组上结果相同。' };
    triples: for (const a of G)
      for (const b of G)
        for (const c of G) {
          const l = t[t[a][b]][c],
            r = t[a][t[b][c]];
          if (l !== r) {
            laws[1] = {
              name: '结合律',
              ok: false,
              detail:
                '(' +
                a +
                ' ∘ ' +
                b +
                ') ∘ ' +
                c +
                ' = ' +
                l +
                '，而 ' +
                a +
                ' ∘ (' +
                b +
                ' ∘ ' +
                c +
                ') = ' +
                r +
                '。',
            };
            break triples;
          }
        }
  }
  const rejected: string[] = [];
  const e = G.find((i) => {
    const a = G.find((x) => t[i][x] !== x || t[x][i] !== x);
    if (a === undefined) return true;
    rejected.push(
      '试 ' +
        i +
        ' 时，' +
        (t[i][a] !== a ? i + ' ∘ ' + a + ' = ' + t[i][a] : a + ' ∘ ' + i + ' = ' + t[a][i]) +
        ' ≠ ' +
        a,
    );
    return false;
  });
  if (e === undefined) {
    laws[2] = { name: '单位元', ok: false, detail: rejected.join('。') + '。' };
    return laws;
  }
  laws[2] = {
    name: '单位元',
    ok: true,
    detail: '第 ' + e + ' 行与第 ' + e + ' 列都逐项复现表头，所以 e = ' + e + '。',
  };
  const inverses = G.map((a) => G.find((b) => t[a][b] === e && t[b][a] === e));
  const missing = G.filter((a) => inverses[a] === undefined);
  if (!missing.length) {
    laws[3] = {
      name: '逆元',
      ok: true,
      detail: '元素 → 逆元　' + G.map((a) => a + ' → ' + inverses[a]).join('，'),
    };
  } else {
    const a = missing[0];
    laws[3] = {
      name: '逆元',
      ok: false,
      detail:
        missing.join('、') +
        ' 没有双侧逆元。对 ' +
        a +
        ' 逐个试 b，(a ∘ b, b ∘ a) 为 ' +
        G.map((b) => '(' + t[a][b] + ',' + t[b][a] + ')').join('、') +
        '，没有 (' +
        e +
        ',' +
        e +
        ')。',
    };
  }
  return laws;
}

export function subgroupChecks(selected: number[], n: number, permutation: boolean) {
  const label = (i: number) => (permutation ? notation(S3[i]) : String(i));
  const members = new Set(selected);
  const checks: { a: number; b: number; result: number; ok: boolean; text: string }[] = [];
  for (const a of members)
    for (const b of members) {
      const result = permutation ? S3.indexOf(compose(S3[a], inverse(S3[b]))) : mod(a - b, n);
      const ok = members.has(result);
      const text =
        label(a) +
        (permutation ? ' · ' + label(b) + '⁻¹' : ' − ' + label(b)) +
        (permutation ? ' = ' : ' ≡ ') +
        label(result) +
        (permutation ? '' : ' (mod ' + n + ')');
      checks.push({ a, b, result, ok, text });
      if (!ok) return checks;
    }
  return checks;
}

export function orbit(n: number, a: number) {
  if (!Number.isInteger(n) || n < 1 || n > 24 || !Number.isSafeInteger(a))
    throw RangeError('步长应为整数，周期限定在 1 到 24。');
  const path = [0],
    step = mod(a, n);
  do path.push(mod(path.at(-1)! + step, n));
  while (path.at(-1) !== 0);
  return { path, order: path.length - 1, divisor: gcd(a, n) };
}

// 只计算普通小整数的精确幂。输入范围也限制了手算表的列宽。
export function squares(base: number, exponent: number) {
  if (
    !Number.isInteger(base) ||
    Math.abs(base) > 12 ||
    !Number.isInteger(exponent) ||
    exponent < 0 ||
    exponent > 31 ||
    (!base && !exponent)
  )
    throw RangeError('底数取 −12 到 12，指数取 0 到 31，且不能同时为 0。');
  let power = BigInt(base),
    product = 1n;
  const rows = [];
  for (let weight = 1; weight <= exponent; weight *= 2) {
    const chosen = (exponent & weight) !== 0;
    const before = product;
    if (chosen) product *= power;
    rows.push({ weight, chosen, power, before, product });
    if (weight * 2 <= exponent) power *= power;
  }
  return { binary: exponent.toString(2), rows, product };
}
