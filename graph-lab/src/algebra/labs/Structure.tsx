import type { LabProps } from '../types';
import {
  A3,
  H2,
  S3,
  compose,
  coset,
  gcd,
  generated,
  inverse,
  lcm,
  normal,
  notation as name,
  parseCycle,
  partition,
  productWitness,
  showSet,
  signature,
  unit,
} from './permutations';
import { A4, V4, Step, bounded } from './Groups';
import { RichText } from '../../ui/RichText';
import { lookup } from '../catalog';

const four = [0, 1, 2, 3];
export function correspondence(f: number[], klein: boolean) {
  const op = (i: number, j: number) => (klein ? i ^ j : (i + j) % 4);
  const pairs = four.flatMap((i) =>
    four.map((j) => {
      const a = f[(i + j) % 4],
        b = op(f[i], f[j]);
      return { i, j, a, b, ok: a === b };
    }),
  );
  const bijective = new Set(f).size === 4;
  const preserved = pairs.every((t) => t.ok);
  return { pairs, bijective, preserved, isomorphism: bijective && preserved };
}
export function Isomorphism({ state: s, change }: LabProps) {
  const klein = !!s.klein;
  const f = /^[0-3]{4}$/.test(String(s.f)) ? [...String(s.f)].map(Number) : [0, 1, 2, 3];
  const { pairs, bijective, preserved, isomorphism } = correspondence(f, klein);
  const i = bounded(s.step, 15);
  const shown = pairs[i];
  const target = (x: number) => (klein ? '(' + Math.floor(x / 2) + ',' + (x % 2) + ')' : String(x));
  const order = (x: number) => (klein && x ? 2 : 4 / gcd(4, x));
  const swap = (a: number, b: number) => {
    if (!four.includes(a) || !four.includes(b)) return;
    const next = f.slice();
    [next[a], next[b]] = [next[b], next[a]];
    change({ f: next.join(''), step: 0, from: -1 });
  };
  const one = f.findIndex((x, j) => 4 / gcd(4, j) !== order(x));
  return (
    <>
      <div className="row">
        目标群{' '}
        {['ℤ₄', 'ℤ₂ × ℤ₂'].map((t, j) => (
          <button key={t} aria-pressed={klein === !!j} onClick={() => change({ klein: !!j, step: 0 })}>
            {t}
          </button>
        ))}
      </div>
      <p className="q">
        将一张像的标签拖到另一张上，或依次点两个标签交换。用下拉框给两个元素指定同一个像，观察双射检查。
      </p>
      <div className="tj-match-grid">
        {four.map((x) => (
          <div key={x} className="row">
            <b>f({x})</b>　→
            <button
              draggable
              aria-pressed={s.from === x}
              aria-label={'交换第 ' + (x + 1) + ' 个像'}
              onDragStart={(e) => e.dataTransfer.setData('text/plain', String(x))}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                swap(+e.dataTransfer.getData('text/plain'), x);
              }}
              onClick={() => (typeof s.from === 'number' && s.from >= 0 ? swap(s.from, x) : change({ from: x }))}
            >
              {target(f[x])}
            </button>
            <select
              aria-label={'f(' + x + ')'}
              value={f[x]}
              onChange={(e) =>
                change({ f: f.map((v, j) => (j === x ? +e.target.value : v)).join(''), from: -1, step: 0 })
              }
            >
              {four.map((k) => (
                <option value={k} key={k}>
                  {target(k)}
                </option>
              ))}
            </select>
            阶 {4 / gcd(4, x)} → {order(f[x])}
          </div>
        ))}
      </div>
      <div className="feedback" aria-live="polite">
        {bijective
          ? '双射'
          : '像有重复，缺少 ' +
            four
              .filter((x) => !f.includes(x))
              .map(target)
              .join('、')}{' '}
        · {preserved ? '保持运算' : '不保持运算'} · {isomorphism ? '这是同构' : '这不是同构'}。
        {one >= 0 && (
          <>
            源元素 {one} 的阶为 {4 / gcd(4, one)}，像的阶为 {order(f[one])}。
          </>
        )}
        {klein && '目标群没有任何 4 阶元素，因此重新配对也无济于事。'}
      </div>
      <b>逐对验证 f(x + y) = f(x) + f(y)</b>
      <div className="tj-pairs">
        {pairs.map(({ i: x, j: y, ok }, j) => (
          <button key={j} aria-pressed={j === i} onClick={() => change({ step: j })}>
            {x} + {y} {ok ? '✓' : '×'}
          </button>
        ))}
      </div>
      <Step i={i} n={16} set={(step) => change({ step })} />
      <p>
        左边 f({(shown.i + shown.j) % 4}) = {target(shown.a)}。右边 {target(f[shown.i])} + {target(f[shown.j])} ={' '}
        {target(shown.b)}。{shown.ok ? '本对成立。' : '找到反例。'}
      </p>
    </>
  );
}

export const pairOrder = (a: number, b: number, m: number, n: number) => lcm(m / gcd(a, m), n / gcd(b, n));
export function DirectProduct({ state: s, change }: LabProps) {
  const n = s.square ? 2 : 3;
  const size = 2 * n;
  const xs = Array.from({ length: size }, (_, i) => i);
  const title = (i: number) => '(' + Math.floor(i / n) + ',' + (i % n) + ')';
  const add = (x: number, y: number) =>
    ((Math.floor(x / n) + Math.floor(y / n)) % 2) * n + (((x % n) + (y % n)) % n);
  const x = bounded(s.x, size - 1, n + 1),
    y = bounded(s.y, size - 1, 1);
  const a = Math.floor(x / n),
    b = x % n,
    order = pairOrder(a, b, 2, n);
  const seq = [0];
  for (let i = 1; i <= order; i++) seq.push(add(x, seq[i - 1]));
  const step = bounded(s.step, order);
  return (
    <>
      <div className="row">
        {['ℤ₂ × ℤ₃', 'ℤ₂ × ℤ₂'].map((v, j) => (
          <button
            key={v}
            aria-pressed={!!s.square === !!j}
            onClick={() => change({ square: !!j, x: j ? 3 : 4, y: 1, step: 0 })}
          >
            {v}
          </button>
        ))}
      </div>
      <p className="q">选择一个单元格。行标是要考察的元素，列标是加数。</p>
      <div className="table-scroll">
        <table className="data tj-product">
          <thead>
            <tr>
              <th>+</th>
              {xs.map((i) => (
                <th key={i}>{title(i)}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {xs.map((i) => (
              <tr key={i}>
                <th>{title(i)}</th>
                {xs.map((j) => (
                  <td key={j}>
                    <button
                      aria-pressed={x === i && y === j}
                      aria-label={title(i) + ' 加 ' + title(j)}
                      onClick={() => change({ x: i, y: j, step: 0 })}
                    >
                      {title(add(i, j))}
                    </button>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p>
        {title(x)} + {title(y)} = (({a}+{Math.floor(y / n)}) mod 2, ({b}+{y % n}) mod {n}) = {title(add(x, y))}
      </p>
      <p>
        两个分量各自回到零的周期为 {2 / gcd(2, a)} 与 {n / gcd(n, b)}，最小公倍数为 {order}。
        {order === size ? '所以行元素生成全群。' : '行元素不能生成全群。'}
      </p>
      <div className="row">
        <button disabled={!step} onClick={() => change({ step: step - 1 })}>
          上一步
        </button>
        已加 {step} / {order} 次
        <button disabled={step === order} onClick={() => change({ step: step + 1 })}>
          下一步
        </button>
      </div>
      <div className="tj-solution">
        从零开始反复加 {title(x)}　
        {seq
          .slice(0, step + 1)
          .map(title)
          .join(' → ')}
        {step === order && ' · 首次回到原点'}
      </div>
      全群的生成元　
      {xs
        .filter((i) => pairOrder(Math.floor(i / n), i % n, 2, n) === size)
        .map(title)
        .join('、') || '没有'}
    </>
  );
}

export function Quotient({ state: s, change }: LabProps) {
  const H = s.alt ? A3 : H2;
  const ok = normal(S3, H),
    witness = productWitness(S3, H);
  const groups = partition(S3, H);
  const a = bounded(s.a, groups.length - 1),
    b = bounded(s.b, groups.length - 1, 1);
  const [x, y] = [groups[a].reps, groups[b].reps];
  const u = bounded(s.u, x.length - 1),
    v = bounded(s.v, y.length - 1);
  const result = (p: string, q: string) => showSet(coset(compose(p, q), H));
  return (
    <>
      <div className="row">
        在 S₃ 中选 H　
        {[H2, A3].map((h, i) => (
          <button
            key={i}
            aria-pressed={!!s.alt === !!i}
            onClick={() => change({ alt: !!i, verified: false, a: 0, b: 1, u: 0, v: 0 })}
          >
            {showSet(h)}
          </button>
        ))}
      </div>
      <button className="primary" onClick={() => change({ verified: true })}>
        逐个验证正规性
      </button>
      {s.verified && (
        <>
          <div className="row">
            {S3.map((g) => (
              <span className="chip" key={g}>
                {name(g)}　{signature(g, H) === signature(g, H, true) ? '左右相同' : '左右不同'}
              </span>
            ))}
          </div>
          <p>
            {ok
              ? '所有 g 通过，子群正规。'
              : '存在左右陪集不同的 g，子群不正规。下面的乘积只是尝试定义，必须检查代表元。'}
          </p>
          <div className="tj-two">
            {[x, y].map((reps, i) => (
              <div key={i}>
                <label>
                  陪集 {i ? 'B' : 'A'}　
                  <select
                    value={i ? b : a}
                    onChange={(e) => change(i ? { b: +e.target.value, v: 0 } : { a: +e.target.value, u: 0 })}
                  >
                    {groups.map(({ elements }, k) => (
                      <option key={k} value={k}>
                        {showSet(elements)}
                      </option>
                    ))}
                  </select>
                </label>
                <div className="row">
                  代表元{' '}
                  {reps.map((p, k) => (
                    <button
                      key={k}
                      aria-pressed={k === (i ? v : u)}
                      onClick={() => change(i ? { v: k } : { u: k })}
                    >
                      {name(p)}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
          <div className="tj-solution">
            固定这两组。最初代表给出 {name(x[0])}
            {name(y[0])}H = {result(x[0], y[0])}。<br />
            当前代表给出 {name(x[u])}
            {name(y[v])}H = {result(x[u], y[v])}。<br />
            {result(x[0], y[0]) === result(x[u], y[v])
              ? '本次选择结果相同。'
              : '同一对输入产生了不同输出，乘法不良定义。'}
          </div>
          {witness ? (
            <div className="tj-caution">
              穷举得到反例。固定 A = {showSet(coset(witness.a, H))}、B = {showSet(coset(witness.b, H))}。
              <div>
                {name(witness.a)}
                {name(witness.b)}H = {result(witness.a, witness.b)}，{name(witness.x)}
                {name(witness.y)}H = {result(witness.x, witness.y)}。
              </div>
              <button
                onClick={() =>
                  change({
                    a: groups.findIndex((r) => r.reps.includes(witness.a)),
                    b: groups.findIndex((r) => r.reps.includes(witness.b)),
                    u: groups.find((r) => r.reps.includes(witness.a))!.reps.indexOf(witness.x),
                    v: groups.find((r) => r.reps.includes(witness.b))!.reps.indexOf(witness.y),
                  })
                }
              >
                代入反例
              </button>
            </div>
          ) : (
            <p>已检验本例所有代表组合，所得陪集都与代表的选择无关。一般证明见上文。</p>
          )}
        </>
      )}
    </>
  );
}

export function triples(n: number) {
  const result: string[] = [];
  for (let a = 1; a <= n; a++)
    for (let b = a + 1; b <= n; b++)
      for (let c = b + 1; c <= n; c++) {
        const p = parseCycle('(' + a + b + c + ')', n)!;
        result.push(p, inverse(p));
      }
  return result;
}
export function Alternating({ state: s, change }: LabProps) {
  const n = s.small ? 4 : 5,
    choices = triples(n);
  const seq = String(s.seq ?? '')
    .split(',')
    .filter((x) => choices.includes(x))
    .slice(0, 12);
  const product = seq.reduce((p, q) => compose(q, p), unit(n));
  const subgroup = generated(n, seq),
    group = generated(n, choices);
  const proof = lookup.get('10.2')!.theorem;
  const i = bounded(s.i, proof.steps.length - 1);
  const x = seq.at(-1) ?? choices[0];
  const conjugates = [...new Set(group.map((g) => compose(compose(g, x), inverse(g))))];
  const closure = generated(n, conjugates);
  return (
    <>
      <div className="row">
        {['A₅', 'A₄'].map((v, j) => (
          <button key={v} aria-pressed={!!s.small === !!j} onClick={() => change({ small: !!j, seq: '', i: 0 })}>
            {v}
          </button>
        ))}
      </div>
      <p className="q">
        每次点一个三循环，左乘到当前置换上。比较这串操作得到的单个元素，与所选三循环能生成的整个子群。
      </p>
      <div className="row">
        {choices.map((p) => (
          <button
            key={p}
            disabled={seq.length === 12}
            aria-pressed={seq.includes(p)}
            onClick={() => change({ seq: [...seq, p].join(',') })}
          >
            {name(p)}
          </button>
        ))}
      </div>
      <div className="tj-solution">
        {seq.length ? [...seq].reverse().map(name).join('') : 'e'} = {name(product)}
        <div>
          已选 {seq.length} / 12 步 · 生成子群 {subgroup.length} 元 · 全部三循环生成 {group.length} 元
        </div>
        <button
          onClick={() =>
            change({
              seq: choices.filter((p) => p.startsWith('2') && p[1] !== '1' && p[+p[1] - 1] === '1').join(','),
            })
          }
        >
          试用 (12k) 生成，k 从 3 到 {n}
        </button>
      </div>
      <details className="fold">
        <summary>查看生成的元素及共轭</summary>
        {showSet(subgroup)}
        <p>
          取 {name(x)}，由群内共轭得到 {showSet(conjugates)}，再取乘积生成 {closure.length} 元。
        </p>
      </details>
      {n === 4 ? (
        <p>
          V₄ = {showSet(V4)}。枚举 A₄ 的 {A4.length} 个元素逐个比较左右陪集，
          {normal(A4, V4) ? '全部相等。它是非平凡真正规子群，故 A₄ 不单。' : '有不相等的陪集。'}
        </p>
      ) : (
        <p>枚举只解释 A₅ 中的现象。对任意 n ≥ 5，必须证明每个非平凡正规子群都含三循环，再用共轭与生成。</p>
      )}
      <strong>一般证明 · n ≥ 5</strong>
      <Step i={i} n={proof.steps.length} set={(i) => change({ i })} />
      <div>
        <RichText text={proof.steps[i][0]} />
      </div>
      <small>
        依据　
        <RichText text={proof.steps[i][1]} />
      </small>
    </>
  );
}
