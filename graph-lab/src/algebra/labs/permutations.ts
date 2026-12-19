// 位置 i 的字符是 i+1 的像。教学实验的置换度数不超过 8。
export const unit = (n: number) => '12345678'.slice(0, n);
export const compose = (p: string, q: string) => [...q].map((x) => p[+x - 1]).join('');
export const inverse = (p: string) => [...unit(p.length)].map((x) => p.indexOf(x) + 1).join('');
export const S3 = ['123', '213', '321', '132', '231', '312'];
export const H2 = ['123', '213'];
export const A3 = ['123', '231', '312'];
export function cycles(p: string) {
  const seen = new Set<string>(),
    parts: string[] = [];
  for (const x of unit(p.length)) {
    if (seen.has(x)) continue;
    let y = x,
      part = '';
    while (!seen.has(y)) {
      seen.add(y);
      part += y;
      y = p[+y - 1];
    }
    if (part.length > 1) parts.push(part);
  }
  return parts;
}
export const notation = (p: string) =>
  cycles(p)
    .map((c) => '(' + c + ')')
    .join('') || 'e';
export const gcd = (x: number, y: number): number => (y ? gcd(y, x % y) : Math.abs(x));
export const lcm = (x: number, y: number) => (x * y) / gcd(x, y);
export const order = (p: string) => cycles(p).reduce((k, c) => lcm(k, c.length), 1);
export const odd = (p: string) => cycles(p).reduce((k, c) => k + c.length - 1, 0) % 2 === 1;
export function parseCycle(text: string, n = 3): string | null {
  const raw = text.normalize('NFKC').replace(/\s/g, '');
  if (raw === 'e' || raw === 'id' || raw === '()') return unit(n);
  if (!/^(\([1-8](,?[1-8])*\))+$/.test(raw)) return null;
  let result = unit(n);
  for (const part of raw.match(/\([^)]+\)/g)!) {
    const s = part.slice(1, -1).replaceAll(',', '');
    if (new Set(s).size !== s.length || [...s].some((x) => +x > n)) return null;
    const perm = [...unit(n)];
    for (let i = 0; i < s.length; i++) perm[+s[i] - 1] = s[(i + 1) % s.length];
    result = compose(result, perm.join(''));
  }
  return result;
}
export function parseSet(raw: string, permutations = false) {
  const s = raw.normalize('NFKC').trim();
  const inner = s.startsWith('{') && s.endsWith('}') ? s.slice(1, -1) : s;
  // 逗号也可以在一个循环内部；显式分隔的元素里允许置换因子之间留空格。
  const separated = inner.split(/[,、;](?![^(]*\))/);
  const parts = (separated.length > 1 ? separated : inner.trim().split(/\s+(?=\()/)).map((x) => x.trim());
  if (parts.some((x) => !x)) return null;
  const xs = permutations ? parts.map((x) => parseCycle(x)) : parts;
  return xs.includes(null) || !xs.length ? null : [...new Set(xs)].sort().join('|');
}
export function coset(g: string, h: string[], right = false) {
  return h.map((x) => (right ? compose(x, g) : compose(g, x))).sort();
}
export const signature = (g: string, h: string[], right = false) => coset(g, h, right).join('|');
export function partition(group: string[], h: string[], right = false) {
  const groups = new Map<string, string[]>();
  for (const g of group) {
    const key = signature(g, h, right);
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key)!.push(g);
  }
  return [...groups].map(([key, reps]) => ({ elements: key.split('|'), reps }));
}
export const normal = (group: string[], h: string[]) =>
  group.every((g) => signature(g, h) === signature(g, h, true));
export function productWitness(group: string[], h: string[]) {
  for (const a of group)
    for (const b of group)
      for (const x of coset(a, h))
        for (const y of coset(b, h)) {
          const first = compose(a, b),
            second = compose(x, y);
          if (signature(first, h) !== signature(second, h)) return { a, b, x, y, first, second };
        }
  return null;
}
export function generated(n: number, generators: string[]) {
  const elements = new Set([unit(n)]);
  for (const x of elements) for (const g of generators) elements.add(compose(x, g));
  return [...elements];
}
export const showSet = (list: string[]) => '{' + list.map(notation).join(', ') + '}';
