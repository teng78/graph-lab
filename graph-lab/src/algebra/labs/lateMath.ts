export type Point = [number, number];
// 行优先，作用于列向量。
export type Matrix = [number, number, number, number];
export interface Motion {
  A: Matrix;
  b: Point;
}

export function readEntry(value: string): number | null {
  const text = value.normalize('NFKC').trim().replace('−', '-');
  if (!/^[+-]?(?:\d+(?:\.\d{0,2})?|\.\d{1,2})$/.test(text)) return null;
  return Math.abs(Number(text)) <= 4 ? Number(text) : null;
}

// 先将输入提升为整数再做点积和行列式，避免近似等于 1 的误判。
export function classify(A: Matrix) {
  if (A.length !== 4 || A.some((x) => readEntry(String(x)) === null))
    throw RangeError('仅支持二阶矩阵，各项在 −4 至 4 之间，最多两位小数。');
  const [a, b, c, d] = A.map((x) => Math.round(100 * x));
  const det = a * d - b * c;
  const u = a * a + c * c;
  const v = b * b + d * d;
  const dot = a * b + c * d;
  const orthogonal = u === 10000 && v === 10000 && dot === 0;
  const gram: Matrix = [u / 10000, dot / 10000, dot / 10000, v / 10000];
  return {
    det: det / 10000,
    gram,
    groups: { GL: det !== 0, SL: det === 10000, O: orthogonal, SO: orthogonal && det === 10000 },
  };
}

const identity: Matrix = [1, 0, 0, 1];
export const operations = {
  R: { name: '逆时针 90°', A: [0, -1, 1, 0], b: [0, 0] },
  X: { name: '关于 x 轴反射', A: [1, 0, 0, -1], b: [0, 0] },
  Y: { name: '关于 y 轴反射', A: [-1, 0, 0, 1], b: [0, 0] },
  E: { name: '右移 1', A: identity, b: [1, 0] },
  N: { name: '上移 1', A: identity, b: [0, 1] },
  W: { name: '左移 1', A: identity, b: [-1, 0] },
  S: { name: '下移 1', A: identity, b: [0, -1] },
} satisfies Record<string, Motion & { name: string }>;

export type Operation = keyof typeof operations;
export const operationKeys = Object.keys(operations) as Operation[];
export const moveLimit = 8;
export function readMoves(value: unknown): Operation[] {
  if (typeof value !== 'string' || value.length > moveLimit) return [];
  return [...value].every((k) => Object.hasOwn(operations, k)) ? ([...value] as Operation[]) : [];
}

export function apply({ A: [a, b, c, d], b: [u, v] }: Motion, [x, y]: Point): Point {
  return [a * x + b * y + u, c * x + d * y + v];
}

export function combine(moves: Operation[]): Motion {
  let result: Motion = { A: identity, b: [0, 0] };
  for (const key of moves) {
    const [a, b, c, d] = result.A;
    const next = operations[key];
    const [p, q, r, s] = next.A;
    // 后做 (B,c) 时，前面累积的平移也要乘 B。
    result = { A: [p * a + q * c, p * b + q * d, r * a + s * c, r * b + s * d], b: apply(next, result.b) };
  }
  return result;
}

export function lengthSquared([x, y]: Point, [u, v]: Point) {
  return (x - u) ** 2 + (y - v) ** 2;
}

export function residues(n: number) {
  if (!Number.isInteger(n) || n < 2 || n > 12) throw RangeError('模数应为 2 到 12 之间的整数。');
  const elements = Array.from({ length: n }, (_, i) => i);
  const add = elements.map((a) => elements.map((b) => (a + b) % n));
  const mul = elements.map((a) => elements.map((b) => (a * b) % n));
  const identityOf = (table: number[][]) =>
    elements.find((a) => elements.every((b) => table[a][b] === b && table[b][a] === b))!;
  const zero = identityOf(add);
  const one = identityOf(mul);
  const inverse = elements.map((a) => elements.find((b) => mul[a][b] === one && mul[b][a] === one));
  const witness = elements.map((a) => elements.find((b) => a !== zero && b !== zero && mul[a][b] === zero));
  const units = elements.filter((a) => inverse[a] !== undefined);
  const divisors = elements.filter((a) => witness[a] !== undefined);
  return { elements, add, mul, zero, one, inverse, witness, units, divisors };
}

// n = null 表示整数环，展示若干样本，但性质用整数乘法直接判定。
export function nonzeroMap(value: number, n: number | null) {
  if (!Number.isSafeInteger(value) || !value || Math.abs(value) > 12) throw RangeError('请选择较小的非零整数。');
  if (n === null) {
    const inputs = [-2, -1, 1, 2, 3];
    const unit = Math.abs(value) === 1;
    return {
      a: value,
      inputs,
      images: inputs.map((x) => x * value),
      witness: undefined,
      inverse: unit ? value : undefined,
      injective: true,
      onto: unit,
      collision: undefined,
      isDomain: true,
      isField: false,
    };
  }
  const { elements, zero, mul, witness, inverse, divisors, units } = residues(n);
  const a = ((value % n) + n) % n;
  if (a === zero) throw RangeError('当前余数必须非零。');
  const inputs = elements.filter((x) => x !== zero);
  const images = inputs.map((x) => mul[a][x]);
  const seen = new Map<number, number>();
  let collision: [number, number, number] | undefined;
  images.forEach((y, i) => {
    const prev = seen.get(y);
    if (!collision && prev !== undefined) collision = [prev, inputs[i], y];
    seen.set(y, inputs[i]);
  });
  return {
    a,
    inputs,
    images,
    witness: witness[a],
    inverse: inverse[a],
    injective: !collision,
    onto: inputs.every((x) => seen.has(x)),
    collision,
    isDomain: divisors.length === 0,
    isField: units.length === inputs.length,
  };
}
