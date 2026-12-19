import type { LabProps } from '../types';
import {
  S3,
  H2,
  A3,
  compose,
  notation as name,
  signature,
  normal,
  partition,
  coset,
  showSet,
  inverse,
} from './permutations';

export function Cosets({ state: s, change }: LabProps) {
  const g = S3.find((p) => p === s.g) ?? '231';
  const H = s.alt ? A3 : H2;
  const h = H.find((p) => p === s.h) ?? H[0];
  const right = !!s.right,
    trace = [1, 2, 3].find((i) => i === s.trace) ?? 1;
  const step = [0, 1, 2].find((i) => i === s.step) ?? 0;
  const [first, second] = right ? [g, h] : [h, g];
  const result = compose(second, first);
  const leftSet = coset(g, H),
    rightSet = coset(g, H, true);
  const same = signature(g, H) === signature(g, H, true);
  const groups = partition(S3, H, right);
  const prev = String(s.prev ?? g);
  const move = (p: string) => change({ g: p, step: 0, prev: g, swap: 0 });
  const swap = (i: number) => {
    const j = [1, 2, 3].find((i) => i === s.swap);
    if (!j || j === i) return change({ swap: j === i ? 0 : i });
    const a = [...g];
    [a[i - 1], a[j - 1]] = [a[j - 1], a[i - 1]];
    move(a.join(''));
  };
  const predicted = s.prediction !== undefined;
  const testG = S3.find((p) => p === s.original) ?? g;
  const correct = (signature(testG, H) === signature(testG, H, true)) === s.prediction;
  return (
    <>
      <p className="q">在 S₃ 中，e 表示不动，(12) 交换 1 和 2，(123) 让 1 → 2 → 3 → 1。复合时右边先作用。</p>
      <div className="row">
        子群 H
        {[H2, A3].map((v, i) => (
          <button
            key={i}
            aria-pressed={!!s.alt === !!i}
            onClick={() => change({ alt: !!i, h: '123', step: 0, prev: g, swap: 0, original: g, retry: true })}
          >
            {i ? 'A₃ = ' : ''}
            {showSet(v)}
          </button>
        ))}
      </div>
      <div className="tj-predict">
        <strong>先猜一猜 · g = {name(g)} 时，gH 和 Hg 相等吗？</strong>
        <div className="row">
          {[true, false].map((v) => (
            <button
              key={String(v)}
              aria-pressed={!s.retry && testG === g && s.prediction === v}
              onClick={() => change({ prediction: v, original: g, retry: false, step: 0 })}
            >
              {v ? '相等' : '不相等'}
            </button>
          ))}
        </div>
        {predicted && !s.retry && (
          <div role="status">
            {testG === g ? (correct ? '预测正确。' : '再看一遍两条路径。') : '上次的预测针对另一位代表。'}对 g ={' '}
            {name(testG)}，两集合{signature(testG, H) === signature(testG, H, true) ? '相等' : '不同'}。
          </div>
        )}
      </div>
      {predicted && (
        <>
          <div className="tj-two">
            <div>
              <strong>交换编号牌 · g = {name(g)}</strong>
              <div className="tj-tiles">
                {[1, 2, 3].map((i) => (
                  <div key={i}>
                    位置 {i}
                    <button
                      aria-pressed={s.swap === i}
                      aria-label={'位置 ' + i + ' 的编号牌 ' + g[i - 1]}
                      onClick={() => swap(i)}
                    >
                      {g[i - 1]}
                    </button>
                  </div>
                ))}
              </div>
              <span className="hint">依次选两张牌交换。上行是输入，下行是 g 的像。</span>
              <div className="tj-perm">
                g ={' '}
                <span>
                  1　2　3
                  <br />
                  {[...g].join('　')}
                </span>{' '}
                = {name(g)}
              </div>
            </div>
            <div>
              <div className="row">
                {[false, true].map((v) => (
                  <button
                    key={String(v)}
                    aria-pressed={right === v}
                    onClick={() => change({ right: v, step: 0, prev: g })}
                  >
                    {v ? 'Hg · 右陪集' : 'gH · 左陪集'}
                  </button>
                ))}
              </div>
              <strong>选代表元 g · S₃ 的六个元素</strong>
              <div className="tj-six">
                {S3.map((p) => (
                  <button key={p} aria-label={'g = ' + name(p)} aria-pressed={g === p} onClick={() => move(p)}>
                    {name(p)}
                  </button>
                ))}
              </div>
              <div className="row">
                {H.map((p) => (
                  <button key={p} aria-pressed={h === p} onClick={() => change({ h: p, step: 0 })}>
                    h = {name(p)}
                  </button>
                ))}
              </div>
            </div>
          </div>
          <div className="row">
            跟踪输入{' '}
            {[1, 2, 3].map((i) => (
              <button key={i} aria-pressed={trace === i} onClick={() => change({ trace: i })}>
                {i}
              </button>
            ))}
            <span className="sp" />第 {step} / 2 步
          </div>
          <div className="tj-flow">
            <div>输入</div>
            <div>① 先做 {name(first)}</div>
            <div>② 再做 {name(second)}</div>
            {[1, 2, 3].map((i) => (
              <div key={i} className={'tj-path ' + (trace === i ? 'focus' : '')}>
                <span>{i}</span>
                <span>→　{step >= 1 ? first[i - 1] : '?'}</span>
                <span>→　{step >= 2 ? result[i - 1] : '?'}</span>
              </div>
            ))}
          </div>
          <div className="row">
            <button disabled={!step} onClick={() => change({ step: step - 1 })}>
              上一步
            </button>
            <button className="primary" disabled={step === 2} onClick={() => change({ step: step + 1 })}>
              下一步
            </button>
            <strong aria-live="polite">
              {name(second)}
              {name(first)} = {step === 2 ? name(result) : '？'}
            </strong>
          </div>
          <div className="feedback">
            对输入 {trace}，左边先做 h 到 {h[trace - 1]}，右边先做 g 到 {g[trace - 1]}。
            {g[trace - 1] !== h[trace - 1] ? '第一步就分开了。' : '第一步相同。'}
            {step === 2 && (
              <>
                左侧终点 {compose(g, h)[trace - 1]}，右侧终点 {compose(h, g)[trace - 1]}。
                {g[trace - 1] === h[trace - 1] &&
                  compose(g, h)[trace - 1] !== compose(h, g)[trace - 1] &&
                  '第二步才出现差异。'}
              </>
            )}
          </div>
          <div className="tj-two">
            {[leftSet, rightSet].map((set, i) => (
              <div key={i}>
                <b>
                  {i ? 'Hg' : 'gH'} = {showSet(set)}
                </b>
                {H.map((x) => (
                  <div key={x}>
                    {i ? name(x) + name(g) : name(g) + name(x)} = {name(i ? compose(x, g) : compose(g, x))}
                  </div>
                ))}
              </div>
            ))}
          </div>
          <p>此处两组{same ? '相等' : '都含 ' + name(g) + '，却不相等'}。下面只合并同一侧的重复集合。</p>
          <strong>
            {right ? '右' : '左'}陪集划分 · {groups.length} 组，每组 {H.length} 个元素
          </strong>
          {groups.map(({ elements, reps }) => (
            <div className="row tj-group" key={elements.join()}>
              {reps.map((p) => (
                <button key={p} aria-pressed={g === p} onClick={() => move(p)}>
                  {right ? 'H' + name(p) : name(p) + 'H'}
                </button>
              ))}{' '}
              = {showSet(elements)}
            </div>
          ))}
          {prev !== g && S3.includes(prev) && (
            <p>
              从 {name(prev)} 换成 {name(g)}，{right ? '新代表乘旧代表的逆' : '旧代表的逆乘新代表'}为{' '}
              {name(right ? compose(g, inverse(prev)) : compose(inverse(prev), g))}，
              {signature(prev, H, right) === signature(g, H, right)
                ? '属于 H，所以还是同一组。'
                : '不属于 H，已经换组。'}
            </p>
          )}
          <details className="fold">
            <summary>检查全部六个 g · 左右两侧总相等吗？</summary>
            <div className="table-scroll">
              <table className="data">
                <thead>
                  <tr>
                    <th>g</th>
                    <th>gH</th>
                    <th>Hg</th>
                    <th>相等</th>
                  </tr>
                </thead>
                <tbody>
                  {S3.map((p) => (
                    <tr key={p}>
                      <td>{name(p)}</td>
                      <td>{showSet(coset(p, H))}</td>
                      <td>{showSet(coset(p, H, true))}</td>
                      <td>{signature(p, H) === signature(p, H, true) ? '是' : '否'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {normal(S3, H) ? '全部相等。这正是 10.1 中的正规性。' : '只对某些 g 成立。换成 A₃ 再检查一遍。'}
          </details>
        </>
      )}
    </>
  );
}
