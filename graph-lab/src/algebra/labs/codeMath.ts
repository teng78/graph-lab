// A binary word is written top to bottom as one string. A matrix is a list of its rows.
export type Matrix = string[];

function checkMatrix(rows: Matrix) {
  if (!rows.length || rows.some((row) => row.length !== rows[0].length || !/^[01]+$/.test(row)))
    throw new Error('矩阵应由等长的非空二元行组成。');
}
export const zero = (n: number) => '0'.repeat(n);
export const flip = (x: string, i: number) => x.slice(0, i) + (x[i] === '1' ? '0' : '1') + x.slice(i + 1);
export const weight = (x: string) => x.split('1').length - 1;
export function xor(x: string, y: string) {
  if (x.length !== y.length) throw new Error('二元字长度不同。');
  return Array.from(x, (v, i) => (v === y[i] ? '0' : '1')).join('');
}
export const distance = (x: string, y: string) => weight(xor(x, y));
export function distances(code: string[], received: string) {
  checkMatrix(code);
  const words = [...new Set(code)];
  if (words.length < 2) throw new Error('至少需要两个不同的码字才能计算最小距离。');
  let d = Infinity;
  for (let i = 0; i < words.length; i++) for (let j = 0; j < i; j++) d = Math.min(d, distance(words[i], words[j]));
  const rows = words.map((word) => ({ word, d: distance(word, received) }));
  const best = Math.min(...rows.map((r) => r.d));
  return {
    d,
    detect: d - 1,
    correct: Math.floor((d - 1) / 2),
    rows,
    nearest: rows.filter((r) => r.d === best).map((r) => r.word),
  };
}

export function linearity(words: string[]) {
  const set = new Set(words);
  const hasZero = words.length > 0 && set.has(zero(words[0].length));
  for (const x of set)
    for (const y of set) {
      const sum = xor(x, y);
      if (!set.has(sum)) return { hasZero, linear: false, failure: { x, y, sum } };
    }
  return { hasZero, linear: hasZero, failure: null };
}

// Keep all intermediate spans for stepping through the independent generators.
export function spanSteps(generators: string[]) {
  checkMatrix(generators);
  const steps = [{ words: [zero(generators[0].length)], dimension: 0 }];
  for (const v of generators) {
    const prev = steps.at(-1)!;
    if (prev.words.includes(v)) steps.push(prev);
    else {
      if (prev.dimension >= 10) throw new Error('仅枚举维数不超过 10 的二元码。');
      steps.push({ words: [...prev.words, ...prev.words.map((x) => xor(x, v))], dimension: prev.dimension + 1 });
    }
  }
  return steps;
}

export function rank2(matrix: Matrix) {
  checkMatrix(matrix);
  const a = [...matrix];
  let r = 0;
  for (let j = 0; j < a[0].length && r < a.length; j++) {
    const i = a.findIndex((row, k) => k >= r && row[j] === '1');
    if (i === -1) continue;
    const prev = a[r];
    a[r] = a[i];
    a[i] = prev;
    for (let k = r + 1; k < a.length; k++) if (a[k][j] === '1') a[k] = xor(a[k], a[r]);
    r++;
  }
  return r;
}
export const columns = (a: Matrix) => Array.from(a[0], (_, j) => a.map((row) => row[j]).join(''));
export function dot2(x: string, y: string) {
  if (x.length !== y.length) throw new Error('行与列长度不同。');
  let sum = 0;
  for (let i = 0; i < x.length; i++) sum ^= Number(x[i]) & Number(y[i]);
  return String(sum);
}
export function product(a: Matrix, b: Matrix) {
  checkMatrix(a);
  checkMatrix(b);
  const cols = columns(b);
  return a.map((row) => cols.map((col) => dot2(row, col)).join(''));
}
export function timesWord(a: Matrix, word: string) {
  checkMatrix(a);
  return a.map((row) => dot2(row, word)).join('');
}
export function analyze(G: Matrix, H: Matrix, m: string) {
  const gr = rank2(G),
    hr = rank2(H);
  const n = G.length,
    k = G[0].length;
  if (H[0].length !== n || H.length !== n - k) throw new Error('H 必须为 (n−k) 行 n 列。');
  const HG = product(H, G);
  const compatible = HG.every((row) => row === zero(k));
  const c = timesWord(G, m),
    hc = timesWord(H, c);
  const cols = columns(H);
  const detect = !cols.includes(zero(H.length));
  const correct = detect && new Set(cols).size === n;
  return { gr, hr, n, k, HG, compatible, valid: compatible && gr === k && hr === n - k, c, hc, detect, correct };
}

export function errorTable(H: Matrix) {
  checkMatrix(H);
  const n = H[0].length;
  if (n > 10) throw new Error('陪集首只枚举长度不超过 10 的二元字。');
  const table = new Map<string, string[]>();
  for (let i = 0; i < 2 ** n; i++) {
    const error = i.toString(2).padStart(n, '0');
    const syndrome = timesWord(H, error),
      leaders = table.get(syndrome);
    if (!leaders || weight(error) < weight(leaders[0])) table.set(syndrome, [error]);
    else if (weight(error) === weight(leaders[0])) leaders.push(error);
  }
  return table;
}
export function decode(H: Matrix, received: string) {
  const table = errorTable(H);
  const syndrome = timesWord(H, received);
  const leaders = table.get(syndrome)!;
  const assumed = leaders.length === 1 && weight(leaders[0]) <= 1 ? leaders[0] : null;
  const corrected = assumed === null ? null : xor(received, assumed);
  return { syndrome, leaders, assumed, corrected, table };
}

export const codes = [
  { name: '三位重复码', G: ['1', '1', '1'], H: ['101', '011'] },
  // The check matrix from Example 8.39 has 3 independent rows and 2 information bits.
  { name: '五位线性码', G: ['10', '01', '01', '10', '11'], H: ['01100', '10010', '11001'] },
  {
    name: '七位汉明码',
    G: ['1000', '0100', '0010', '0001', '1101', '1011', '0111'],
    H: ['1101100', '1011010', '0111001'],
  },
];
