import type { LabProps, LabState } from '../types';
import {
  compose,
  generated,
  inverse,
  notation as name,
  odd,
  order,
  parseCycle,
  partition,
  S3,
  H2,
  A3,
  unit,
  showSet,
  gcd,
} from './permutations';

const numbers = (n: number) => Array.from({ length: n }, (_, i) => i + 1);
export const bounded = (value: LabState[string], max: number, initial = 0) =>
  Number.isInteger(value) && +value >= 0 && +value <= max ? +value : initial;
export function Step({ i, n, set }: { i: number; n: number; set: (i: number) => void }) {
  return (
    <div className="row">
      <button disabled={!i} onClick={() => set(i - 1)}>
        上一步
      </button>
      第 {i + 1} / {n} 步{' '}
      <button disabled={i === n - 1} onClick={() => set(i + 1)}>
        下一步
      </button>
    </div>
  );
}
function TwoRow({ p }: { p: string }) {
  return (
    <span className="tj-perm">
      <span>
        {[...unit(p.length)].join('　')}
        <br />
        {[...p].join('　')}
      </span>
    </span>
  );
}
export function Permutations({ state: s, change }: LabProps) {
  const x = String(s.x ?? '(12)'),
    y = String(s.y ?? '(23)');
  const p = parseCycle(x, 5),
    q = parseCycle(y, 5);
  const mode = bounded(s.mode, 2);
  const i = bounded(s.pos, 4);
  const ab = p && q ? compose(p, q) : '',
    ba = p && q ? compose(q, p) : '';
  return (
    <>
      <p className="q">输入 1 到 5 上的循环，如 (12)(345)，未写的点保持不动。先看 1 沿两条路线分别到了哪里。</p>
      <div className="row">
        <label>
          左边 σ <input type="text" maxLength={60} value={x} onChange={(e) => change({ x: e.target.value })} />
        </label>
        <label>
          右边 τ <input type="text" maxLength={60} value={y} onChange={(e) => change({ y: e.target.value })} />
        </label>
        <button onClick={() => change({ x: y, y: x })}>交换顺序</button>
      </div>
      {!p || !q ? (
        <div role="status">请用成对括号，每个循环内不能有重复编号。恒等置换可写 e。</div>
      ) : (
        <>
          <div className="row">
            {['两行记号', '循环分解', '映射表'].map((v, j) => (
              <button key={v} aria-pressed={j === mode} onClick={() => change({ mode: j })}>
                {v}
              </button>
            ))}
          </div>
          <div className="table-scroll">
            <table className="data">
              <thead>
                <tr>
                  <th>置换</th>
                  {mode === 2 ? numbers(5).map((x) => <th key={x}>{x} 的像</th>) : <th>表示</th>}
                  <th>逆</th>
                  <th>阶</th>
                  <th>奇偶</th>
                </tr>
              </thead>
              <tbody>
                {[p, q, ab, ba].map((v, j) => (
                  <tr key={j}>
                    <th>{['σ', 'τ', 'στ', 'τσ'][j]}</th>
                    {mode === 2 ? (
                      [...v].map((k, m) => <td key={m}>{k}</td>)
                    ) : (
                      <td>{mode ? name(v) : <TwoRow p={v} />}</td>
                    )}
                    <td>{name(inverse(v))}</td>
                    <td>{order(v)}</td>
                    <td>{odd(v) ? '奇' : '偶'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Step i={i} n={5} set={(pos) => change({ pos })} />
          <div className="tj-two">
            <div>
              στ　{i + 1} → {q[i]} → {ab[i]}
            </div>
            <div>
              τσ　{i + 1} → {p[i]} → {ba[i]}
            </div>
          </div>
          <div className="feedback">
            {ab === ba
              ? '所有输入的终点一致，这对置换可交换。'
              : '只需找到一处不同。例如输入 ' +
                ([...ab].findIndex((v, j) => v !== ba[j]) + 1) +
                '，两种次序到达不同位置。'}
          </div>
        </>
      )}
    </>
  );
}

export function dihedral(n: number) {
  const r = unit(n).slice(1) + '1',
    s = '1' + [...unit(n).slice(1)].reverse().join('');
  return { r, s, e: unit(n), group: generated(n, [r, s]) };
}
export function Polygon({ state, change }: LabProps) {
  const n = Math.max(3, bounded(state.n, 8, 5));
  const { r, s, e, group } = dihedral(n);
  const seq = String(state.seq ?? '')
    .replace(/[^rs]/g, '')
    .slice(0, 32);
  const trace = [e];
  for (const op of seq) trace.push(compose(op === 'r' ? r : s, trace.at(-1)!));
  const i = bounded(state.i, seq.length, seq.length),
    p = trace[i];
  const point = (i: number, radius: number) => [
    125 + radius * Math.sin((i * 2 * Math.PI) / n),
    125 - radius * Math.cos((i * 2 * Math.PI) / n),
  ];
  const run = (ops: string) => change({ seq: ops, i: 0 });
  return (
    <>
      <p className="q">
        Dₙ 表示正 n 边形的全部对称。r 顺时针转一格，s 关于穿过位置 1
        和中心的直线反射。编号随顶点走，外圈标记固定位置。
      </p>
      <div className="row">
        <label>
          边数 n　
          <select value={n} onChange={(ev) => change({ n: +ev.target.value, seq: '', i: 0 })}>
            {numbers(8)
              .slice(2)
              .map((x) => (
                <option key={x}>{x}</option>
              ))}
          </select>
        </label>
        {['r', 's'].map((v, j) => (
          <button key={v} disabled={i >= 32} onClick={() => change({ seq: seq.slice(0, i) + v, i: i + 1 })}>
            {j ? '反射 s' : '旋转 r'}
          </button>
        ))}
      </div>
      <div className="tj-two">
        <div>
          <svg viewBox="0 0 250 250" role="img" aria-label={'正' + n + '边形，当前置换 ' + name(p)}>
            <polygon
              points={numbers(n)
                .map((x) => point(x - 1, 78).join(','))
                .join(' ')}
              fill="var(--selected)"
              stroke="var(--deep)"
              strokeWidth="2"
            />
            <line x1="125" y1="25" x2="125" y2="222" stroke="var(--plum)" strokeDasharray="5 4" />
            {numbers(n).map((x) => {
              const [a, b] = point(+p[x - 1] - 1, 78),
                [c, d] = point(x - 1, 110);
              return (
                <g key={x} textAnchor="middle">
                  <text x={c} y={d + 4} fill="var(--ink-3)" fontSize="11">
                    位{x}
                  </text>
                  <circle cx={a} cy={b} r="14" fill={x === 1 ? 'var(--plum)' : 'var(--deep)'} />
                  <text fill="var(--paper)" x={a} y={b + 5}>
                    {x}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
        <div>
          <b>选择关系，逐步核验</b>
          <div className="row">
            <button onClick={() => run('ss')}>s²</button>
            <button onClick={() => run('r'.repeat(n))}>rⁿ</button>
            <button onClick={() => run('srs')}>srs</button>
          </div>
          <div className="row">
            <button disabled={i === 0} onClick={() => change({ i: i - 1 })}>
              上一步
            </button>
            已做 {i} / {seq.length} 步
            <button disabled={i === seq.length} onClick={() => change({ i: i + 1 })}>
              下一步
            </button>
          </div>
          <p>执行顺序　{seq.split('').join(' → ') || '尚未变换'}</p>
          <p>
            当前复合　{seq.slice(0, i).split('').reverse().join('') || 'e'} = {name(p)}
          </p>
          {i === seq.length && i > 0 && (
            <b>
              {p === e
                ? '每张牌回到原位，结果为 e。'
                : p === inverse(r)
                  ? '每张牌退一格，结果为 r⁻¹。'
                  : '顶点 1 到了位置 ' + p[0] + '。'}
            </b>
          )}
        </div>
      </div>
      <details className="fold">
        <summary>
          枚举得到 {group.length} = 2 × {n} 个元素
        </summary>
        {numbers(n).map((x) => {
          const rot = Array.from({ length: x - 1 }).reduce<string>((a) => compose(r, a), e);
          return (
            <div key={x}>
              r<sup>{x - 1}</sup> = {name(rot)}　·　r<sup>{x - 1}</sup>s = {name(compose(rot, s))}
            </div>
          );
        })}
        旋转必保持绕行方向，反射必反转；一旦选定方向和 1 的像，相邻关系就确定其余顶点的位置。
      </details>
    </>
  );
}

export const A4 = generated(4, ['2314', '1342']);
export const V4 = ['1234', '2143', '3412', '4321'];
export function Lagrange({ state: s, change }: LabProps) {
  const choices: [string, string[], string[]][] = [
    ['S₃ 与 ⟨(12)⟩', S3, H2],
    ['S₃ 与 A₃', S3, A3],
    ['A₄ 与 ⟨(123)⟩', A4, generated(4, ['2314'])],
    ['A₄ 与 V₄', A4, V4],
  ];
  const j = bounded(s.group, 3);
  const [, G, H] = choices[j],
    rows = partition(G, H);
  const count = bounded(s.count, rows.length);
  const seen = rows.slice(0, count).flatMap((r) => r.elements);
  const g = G[bounded(s.element, G.length - 1, 1)];
  return (
    <>
      <div className="row">
        {choices.map(([title], i) => (
          <button key={title} aria-pressed={j === i} onClick={() => change({ group: i, count: 0, element: 1 })}>
            {title}
          </button>
        ))}
      </div>
      <p>H = {showSet(H)}。从尚未入组的元素选一个代表，左乘 H 的每个元素。观察还剩几个。</p>
      <div className="feedback">未分组　{showSet(G.filter((p) => !seen.includes(p)))}</div>
      {rows.slice(0, count).map(({ elements, reps }, i) => (
        <div key={i}>
          {name(reps[0])}H = {showSet(elements)}　·　{elements.length} 个
        </div>
      ))}
      <div className="row">
        <button onClick={() => change({ count: count - 1 })} disabled={!count}>
          上一步
        </button>
        <button className="primary" disabled={count === rows.length} onClick={() => change({ count: count + 1 })}>
          划出一个左陪集
        </button>
        已分 {count} 组，共 {seen.length} 个
      </div>
      {count === rows.length && (
        <p className="feedback ok">
          没有遗漏或重复。|G| = [G:H] × |H| = {rows.length} × {H.length} = {G.length}。
        </p>
      )}
      <div className="row">
        <label>
          换一个元素 g　
          <select value={g} onChange={(e) => change({ element: G.indexOf(e.target.value) })}>
            {G.map((p) => (
              <option key={p} value={p}>
                {name(p)}
              </option>
            ))}
          </select>
        </label>
        ⟨g⟩ = {showSet(generated(g.length, [g]))}
      </div>
      <p>
        元素阶 {order(g)} 整除 {G.length}，由它生成的子群有 {G.length / order(g)} 个左陪集。
      </p>
      <details className="fold">
        <summary>反过来，6 整除 12 就能在 A₄ 中找到 6 阶子群吗？</summary>
        A₄ 有 {A4.filter((x) => order(x) === 3).length} 个三循环。若子群指数为 2，对任一子群外的 x，x
        与它的逆都在唯一的非平凡右陪集 Hx。因此 x⁻¹ = hx，x² = h⁻¹ ∈
        H。若三循环在外面，它的平方就在里面，平方再平方又得到它自身，矛盾。所以这八个元素都得在子群中，超过了六个位置。
      </details>
    </>
  );
}

export function conditions(a: number, n: number) {
  const units = numbers(n - 1).filter((i) => gcd(n, i) === 1);
  const residue = ((a % n) + n) % n;
  const powers = [1];
  for (let i = 0; i < n; i++) powers.push((powers.at(-1)! * residue) % n);
  return { units, powers, residue, prime: units.length === n - 1, coprime: gcd(n, a) === 1 };
}
export function Euler({ state: s, change }: LabProps) {
  const n = Math.max(2, bounded(s.n, 30, 12)),
    txt = String(s.a ?? 5),
    a = Number(txt);
  const valid = Number.isSafeInteger(a) && Math.abs(a) <= 1000 && /^[+-]?\d+$/.test(txt);
  const { units, powers, residue, prime, coprime } = conditions(a, n);
  const i = bounded(s.i, n);
  return (
    <>
      <p className="q">先看底数是否属于单位群，再比较三个指数。实验只枚举小模数 2 至 30。</p>
      <div className="row">
        <label>
          模数 n　
          <select value={n} onChange={(e) => change({ n: +e.target.value, i: 0 })}>
            {numbers(30)
              .slice(1)
              .map((x) => (
                <option key={x}>{x}</option>
              ))}
          </select>
        </label>
        <label>
          底数 a{' '}
          <input
            type="text"
            inputMode="numeric"
            value={txt}
            onChange={(e) => change({ a: e.target.value, i: 0 })}
          />
        </label>
        <button onClick={() => change({ n: 12, a: 6, i: 0 })}>试试非互素</button>
        <button onClick={() => change({ n: 7, a: 14, i: 0 })}>试试素数的倍数</button>
      </div>
      {!valid ? (
        <p>请输入 −1000 到 1000 的整数。</p>
      ) : (
        <>
          <p>
            U({n}) = {'{' + units.join(', ') + '}'}，φ({n}) = {units.length}。gcd({a}, {n}) = {gcd(n, a)}。
          </p>
          <div className="feedback">
            欧拉定理　{coprime ? '可用' : '底数非单位，不能套用'}。a<sup>{units.length}</sup> 的余数是{' '}
            {powers[units.length]}。
          </div>
          <div className="feedback">
            费马小定理　
            {!prime
              ? '模数不是素数，两式都不能直接套用。'
              : coprime
                ? '素数模且底数互素，两式均可用。'
                : '底数被素数整除，只能直接用第二式。'}
            <div>
              ① a<sup>{n - 1}</sup> ≡ {powers[n - 1]}　② a<sup>{n}</sup> ≡ {powers[n]} （a 的余数为 {residue}）
            </div>
          </div>
          <Step i={i} n={n + 1} set={(i) => change({ i })} />
          <div>
            逐次乘 a　
            {!i ? '从初始累积值 1 开始' : powers[i - 1] + ' × ' + residue + ' ≡ ' + powers[i] + ' (mod ' + n + ')'}
            。当前指数 {i}。
          </div>
        </>
      )}
    </>
  );
}
