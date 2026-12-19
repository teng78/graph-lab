import { useEffect, useRef, useState } from 'react';
import type { LabProps } from '../types';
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
} from './earlyMath';
import { inverse, notation, S3 } from './permutations';
import './early.css';

const integer = (raw: unknown, min: number, max: number) => {
  const text = String(raw).trim().replace('−', '-');
  const value = Number(text);
  return /^[+-]?\d+$/.test(text) && value >= min && value <= max ? value : undefined;
};

function Player({
  step,
  end,
  jump,
  name = '下一步',
}: {
  step: number;
  end: number;
  jump: (v: number) => void;
  name?: string;
}) {
  const [playing, play] = useState(false);
  const expected = useRef(0);
  useEffect(() => {
    if (!playing) return;
    if (step !== expected.current || end === step) {
      play(false);
      return;
    }
    const timer = setTimeout(() => {
      expected.current = step + 1;
      jump(step + 1);
    }, 1250);
    return () => clearTimeout(timer);
  }, [playing, step, end, jump]);
  const go = (x: number) => {
    play(false);
    jump(x);
  };
  return (
    <div className="tj-row te-player">
      <button disabled={!step} onClick={() => go(step - 1)}>
        上一步
      </button>
      <strong>
        第 {step} / {end} 步
      </strong>
      <button className="primary" disabled={step === end} onClick={() => go(step + 1)}>
        {name}
      </button>
      <button
        disabled={step === end}
        onClick={() => {
          expected.current = step;
          play(!playing);
        }}
      >
        {playing ? '暂停' : '播放'}
      </button>
      <button disabled={step === end} onClick={() => go(end)}>
        到末步
      </button>
      <button disabled={!step} onClick={() => go(0)}>
        从头开始
      </button>
    </div>
  );
}

const point = (angle: number, radius: number) => [Math.cos(angle) * radius, Math.sin(angle) * radius];
const pt = (angle: number, r: number) => point(angle, r).join(',');

function Triangle({ state, change }: LabProps) {
  const p = S3.includes(String(state.triangle)) ? String(state.triangle) : '123';
  const tilted = state.tilted === true;
  const index = integer(state.turn, 0, 9999) ?? 0;
  const turn = (op: 'r' | 's') =>
    change({ triangle: triangleMove(p, op), tilted: false, turn: index + 1, move: op });
  const angle = (i: number) => Math.PI * ((2 * i) / 3 - 0.5);
  const position = (i: number) => angle(+p[i] - 1) + (tilted ? Math.PI / 3 : 0);
  const corners = range(3);
  return (
    <>
      <h4>再试一次三角形的对称</h4>
      <div className="te-figure">
        <svg role="img" aria-label="虚线是原来的三角形，实心编号为移动后的顶点" viewBox="-116 -116 232 232">
          <circle r={82} fill="none" stroke="var(--rule)" />
          <polygon
            points={corners.map((i) => pt(angle(i), 82)).join(' ')}
            fill="none"
            stroke="var(--ink-2)"
            strokeWidth={2}
            strokeDasharray="5 4"
          />
          <line x1={0} x2={0} y1={-102} y2={103} stroke="var(--plum)" strokeDasharray="3 4" />
          <polygon
            points={corners.map((i) => pt(position(i), 82)).join(' ')}
            fill="var(--selected)"
            fillOpacity=".6"
            stroke="var(--deep)"
            strokeWidth={2}
          />
          {corners.map((i) => (
            <g key={i} transform={'translate(' + pt(position(i), 82) + ')'}>
              <circle r={15} fill={i === 0 ? 'var(--plum)' : 'var(--deep)'} />
              <text textAnchor="middle" y={5} fontSize={16} fill="var(--paper)">
                {i + 1}
              </text>
            </g>
          ))}
        </svg>
        <div>
          <strong>
            第 {index} 步 ·{' '}
            {tilted ? '试转半格' : index === 0 ? '原位' : state.move === 'r' ? '旋转一格' : '沿竖轴翻转'}
          </strong>
          <div className="tj-row">
            <button disabled={tilted} onClick={() => turn('r')}>
              顺时针转 120°
            </button>
            <button disabled={tilted} onClick={() => turn('s')}>
              沿竖轴翻转
            </button>
            <button aria-pressed={tilted} onClick={() => change({ tilted: !tilted })}>
              {tilted ? '取消试转' : '试转 60°'}
            </button>
          </div>
          <div role="status" className={tilted ? 'tj-caution' : 'tj-predict'}>
            {tilted ? (
              '顶点偏离原来的三个位置。虽然边长不变，图形却不能与原图重合。'
            ) : (
              <>
                图形重合。按原来位置 1、2、3 的次序，现在依次放着 {[...inverse(p)].join('、')}。
                {p === '123' ? '三个编号也都归位。' : '图形不变，编号可以换位。'}
              </>
            )}
          </div>
          <small>起初 1 在正上方，2 在右下，3 在左下。虚线标出原轮廓与反射轴。</small>
        </div>
      </div>
    </>
  );
}

function Remainders(props: LabProps) {
  const { state, change } = props;
  const raw = String(state.modulus ?? 5);
  const value = String(state.value ?? -7);
  const n = integer(raw, 1, 12),
    a = integer(value, -9999, 9999);
  const values = String(state.values ?? '3,8,-1')
    .split(',')
    .map((s) => integer(s, -9999, 9999))
    .filter((x): x is number => x !== undefined)
    .slice(0, 24);
  const canAdd = n !== undefined && a !== undefined && values.length < 24;
  const selected = integer(state.target, 0, 11);
  const insert = () => {
    if (canAdd) change({ values: [...values, a].join(','), target: -1 });
  };
  return (
    <>
      <p className="q">
        把正负整数放进同一张表。先点选你预测的余数栏，再核对结果。改变模数，观察旧数字怎样重新分组。
      </p>
      <div className="tj-row">
        <label>
          整数{' '}
          <input
            type="text"
            aria-label="整数"
            value={value}
            maxLength={6}
            onChange={(e) => change({ value: e.target.value, target: -1 })}
            onKeyDown={(e) => {
              if (e.key === 'Enter') insert();
            }}
          />
        </label>
        <label>
          模数{' '}
          <input
            type="text"
            inputMode="numeric"
            aria-label="模数"
            value={raw}
            maxLength={2}
            onChange={(e) => change({ modulus: e.target.value, target: -1 })}
          />
        </label>
        <button className="primary" disabled={!canAdd} onClick={insert}>
          放入余数栏
        </button>
        <button onClick={() => change({ values: '', target: -1 })}>清空各栏</button>
      </div>
      {n !== undefined && (
        <div className="te-bins">
          {residues(values, n).map((items, i) => (
            <button key={i} aria-pressed={selected === i} onClick={() => change({ target: i })}>
              <b>余 {i}</b>
              <span>{items.length ? items.join(' · ') : '—'}</span>
            </button>
          ))}
        </div>
      )}
      <div
        role="status"
        className={
          !canAdd
            ? 'tj-caution'
            : selected === undefined
              ? 'hint'
              : selected === mod(a, n)
                ? 'tj-predict'
                : 'tj-caution'
        }
      >
        {n === undefined ? (
          '请输入 1 到 12 的整数模数。'
        ) : a === undefined ? (
          '请输入 −9999 到 9999 的整数。'
        ) : values.length === 24 ? (
          '已放入 24 个整数，可清空后重试。'
        ) : selected !== undefined ? (
          <>
            {selected === mod(a, n) ? '预测正确。' : '再看余数。'}
            {a} = ({Math.floor(a / n)}) × {n} + {mod(a, n)}，应放入余 {mod(a, n)} 的栏。
          </>
        ) : values.length && values.at(-1) === a ? (
          <>
            已放入余 {mod(a, n)} 的栏，{a} = ({Math.floor(a / n)}) × {n} + {mod(a, n)}。
          </>
        ) : (
          '可直接放入，也可点击“余数”预测。每次最多放 24 个整数。'
        )}
      </div>
      <Triangle {...props} />
    </>
  );
}

function Tables({ state, change }: LabProps) {
  const n = integer(state.size, 2, 5) ?? 4;
  const multiply = state.multiply === true;
  const raw = String(state.table ?? '')
    .split('')
    .map(Number);
  const original = operation(n, multiply);
  const t =
    raw.length === n * n && raw.every((x) => Number.isInteger(x) && x >= 0 && x <= n)
      ? range(n).map((i) => raw.slice(i * n, i * n + n))
      : original;
  const results = inspectTable(t);
  const changeCell = (i: number, j: number, x: number) => {
    const cells = t.flat();
    cells[i * n + j] = x;
    change({ table: cells.join('') });
  };
  return (
    <>
      <p className="q">
        先比较模 4 加法与乘法。再改一个格子，找出最先失败的公理。选“越界”可把结果设为集合外的数 {n}。
      </p>
      <div className="tj-row">
        <label>
          模数{' '}
          <select value={n} onChange={(e) => change({ size: +e.target.value, table: '' })}>
            {[2, 3, 4, 5].map((x) => (
              <option key={x}>{x}</option>
            ))}
          </select>
        </label>
        {[false, true].map((v) => (
          <button
            key={String(v)}
            aria-pressed={v === multiply && !state.table}
            onClick={() => change({ multiply: v, table: '' })}
          >
            模 {n} {v ? '乘法' : '加法'}
          </button>
        ))}
      </div>
      <div className="table-scroll">
        <table className="te-table">
          <caption>
            {state.table ? '自定义运算' : '模 ' + n + (multiply ? ' 乘法' : ' 加法')} · 行标在左，列标在右
          </caption>
          <thead>
            <tr>
              <th scope="col">{state.table ? '∘' : multiply ? '×' : '+'}</th>
              {range(n).map((x) => (
                <th key={x} scope="col">
                  {x}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {t.map((row, i) => (
              <tr key={i}>
                <th scope="row">{i}</th>
                {row.map((v, j) => (
                  <td key={j}>
                    <select
                      className={v === n ? 'te-warn' : v === original[i][j] ? '' : 'te-changed'}
                      aria-label={i + ' 行 ' + j + ' 列'}
                      value={v}
                      onChange={(e) => changeCell(i, j, +e.target.value)}
                    >
                      {range(n + 1).map((x) => (
                        <option key={x} value={x}>
                          {x === n ? '越界' : x}
                        </option>
                      ))}
                    </select>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div role="status">
        {results.map(({ name, ok, detail }) => (
          <div key={name} className="te-law">
            <b className={ok === false ? 'te-fail' : ok ? 'te-pass' : ''}>
              {name} · {ok === false ? '失败' : ok ? '通过' : '待定'}
            </b>
            <span>{detail}</span>
          </div>
        ))}
        <div className={results.every((x) => x.ok) ? 'tj-predict' : 'tj-caution'}>
          {results.every((x) => x.ok) ? '所有条件成立，构成群。' : '至少一个公理失败，不构成群。'}
          {!state.table &&
            (multiply ? '乘法的单位元为 1，而 0 乘任何数都只能得 0。' : '此时单位元为 0，每个数都能找到加法逆元。')}
        </div>
      </div>
    </>
  );
}

function Subsets({ state, change }: LabProps) {
  const perm = state.permutation === true,
    n = integer(state.size, 2, 12) ?? 6;
  const labels = perm ? S3.map(notation) : range(n).map(String);
  const bits = integer(state.mask, 0, 4095) ?? (perm ? 7 : 21);
  const selected = range(labels.length).filter((i) => bits & (1 << i));
  const checks = subgroupChecks(selected, n, perm);
  const step = integer(state.step, 0, checks.length) ?? 0;
  const item = checks[step - 1];
  const reset = (mask: number) => change({ mask, step: 0 });
  return (
    <>
      <p className="q">点选元素组成 H，按行检查所有有序对。反例出现后，试着把缺失的元素加入 H 再检查一次。</p>
      <div className="tj-row">
        <button aria-pressed={!perm} onClick={() => change({ permutation: false, mask: 21, size: 6, step: 0 })}>
          模加法群
        </button>
        <button aria-pressed={perm} onClick={() => change({ permutation: true, mask: 7, step: 0 })}>
          置换群 S₃
        </button>
        {!perm && (
          <label>
            模数{' '}
            <select value={n} onChange={(e) => change({ size: +e.target.value, mask: 1, step: 0 })}>
              {range(11).map((x) => (
                <option key={x}>{x + 2}</option>
              ))}
            </select>
          </label>
        )}
      </div>
      <div className="tj-row">
        {labels.map((label, i) => (
          <button
            key={i}
            aria-pressed={selected.includes(i)}
            className={item && item.result === i && !item.ok ? 'te-warn' : ''}
            onClick={() => reset(bits ^ (1 << i))}
          >
            {label}
          </button>
        ))}
        <button onClick={() => reset(0)}>取空集</button>
      </div>
      <strong>H = {selected.length ? '{ ' + selected.map((x) => labels[x]).join(', ') + ' }' : '∅'}</strong>
      <p className="q">
        {perm
          ? '先算右因子的逆，再从右向左复合。表格用 e 表示恒等变换。'
          : '第 a 行、第 b 列填入 a − b 对模数的非负余数。'}
      </p>
      {selected.length === 0 ? (
        <div className="tj-caution">非空性失败。空集连单位元都不含，不能作子群。</div>
      ) : (
        <>
          <div className="table-scroll">
            <table className="te-table te-subset">
              <thead>
                <tr>
                  <th scope="col">{perm ? 'ab⁻¹' : 'a − b'}</th>
                  {selected.map((i) => (
                    <th scope="col" key={i}>
                      {labels[i]}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {selected.map((a, i) => (
                  <tr key={a}>
                    <th scope="row">{labels[a]}</th>
                    {selected.map((b, j) => {
                      const k = i * selected.length + j;
                      const entry = k < step ? checks[k] : undefined;
                      return (
                        <td
                          key={b}
                          className={!entry ? '' : !entry.ok ? 'te-warn' : k === step - 1 ? 'te-changed' : ''}
                        >
                          {entry ? labels[entry.result] : '·'}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Player
            key={bits + '-' + labels.length}
            step={step}
            end={checks.length}
            jump={(step) => change({ step })}
            name="检查下一对"
          />
          <div role="status" className={!item || item.ok ? 'tj-predict' : 'tj-caution'}>
            {!item ? (
              '非空性通过。开始检查 ' + selected.length ** 2 + ' 个有序对。'
            ) : (
              <>
                a = {labels[item.a]}，b = {labels[item.b]}。{item.text}
                {!item.ok
                  ? ' ∉ H，找到反例，H 不是子群。'
                  : step === checks.length
                    ? ' ∈ H。全部有序对通过，H 是子群。'
                    : ' ∈ H，继续检查。'}
              </>
            )}
          </div>
        </>
      )}
    </>
  );
}

function Wheel({ n, path, step, complex }: { n: number; path: number[]; step: number; complex: boolean }) {
  const angle = (v: number) => ((2 * Math.PI * v) / n) * (complex ? -1 : 1) - (complex ? 0 : Math.PI / 2);
  const visible = path.slice(0, step + 1);
  const now = path[step],
    prev = path[step - 1];
  const label = (v: number) =>
    complex
      ? v === 0
        ? '1'
        : v === 1
          ? 'ω'
          : 'ω' +
            String(v)
              .split('')
              .map((i) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[+i])
              .join('')
      : String(v);
  return (
    <svg role="img" aria-label={'第 ' + step + ' 步，到达 ' + label(now)} viewBox="-145 -145 290 290">
      {complex && <path d="M-139 0 H139 M0 -139 V139" fill="none" stroke="var(--rule)" />}
      <circle r={100} fill="none" stroke="var(--ink-3)" />
      {complex ? (
        <line
          x1={0}
          y1={0}
          x2={point(angle(now), 100)[0]}
          y2={point(angle(now), 100)[1]}
          stroke="var(--plum)"
          strokeWidth={2}
          strokeDasharray="5 3"
        />
      ) : (
        <circle r={4} fill="var(--ink-3)" />
      )}
      <polyline
        points={visible.map((v) => pt(angle(v), 100)).join(' ')}
        stroke="var(--deep)"
        strokeWidth="2"
        strokeLinejoin="round"
        fill="none"
      />
      {step > 0 && (
        <polyline
          points={[prev, now].map((v) => pt(angle(v), 100)).join(' ')}
          stroke="var(--plum)"
          strokeWidth={4}
          fill="none"
        />
      )}
      {range(n).map((v) => (
        <g key={v}>
          {v === now && (
            <circle
              transform={'translate(' + pt(angle(v), 100) + ')'}
              r={10}
              fill="var(--paper)"
              stroke="var(--plum)"
              strokeWidth={2}
            />
          )}
          <circle
            transform={'translate(' + pt(angle(v), 100) + ')'}
            r={5}
            stroke={v === now ? 'var(--plum)' : 'var(--deep)'}
            strokeWidth={2}
            fill={v === now ? 'var(--plum)' : visible.includes(v) ? 'var(--deep)' : 'var(--paper)'}
          />
          <text
            transform={'translate(' + pt(angle(v), 123) + ')'}
            y={5}
            textAnchor="middle"
            fontWeight={v === now ? 700 : 500}
            fontSize={15}
            fill={v === now ? 'var(--plum)' : 'var(--ink)'}
          >
            {label(v)}
          </text>
        </g>
      ))}
    </svg>
  );
}

function AngleSum({ n, k, j, setJ }: { n: number; k: number; j: number; setJ: (j: number) => void }) {
  const angle = (i: number) => (-2 * Math.PI * i) / n;
  const start = mod(k, n),
    finish = mod(k + j, n);
  const arc = (from: number, by: number, r: number) =>
    'M' + pt(angle(from), r) + ' A ' + r + ' ' + r + ' 0 ' + Number(by > n / 2) + ' 0 ' + pt(angle(from + by), r);
  const degrees = (v: number) => ((360 * v) % n === 0 ? (360 * v) / n + '°' : 360 * v + '°/' + n);
  return (
    <>
      <h4>把两个角相加</h4>
      <div className="te-figure">
        <svg
          viewBox="-122 -122 244 244"
          role="img"
          aria-label={'先转 ' + start + ' 格，再转 ' + j + ' 格，乘积在第 ' + finish + ' 格'}
        >
          <path d="M-102 0 H102 M0 -102 V102" stroke="var(--rule)" />
          <circle r={82} fill="none" stroke="var(--ink-3)" />
          <text x={108} y={5} fill="var(--ink-2)">
            1
          </text>
          <text y={-101} x={-2} fill="var(--ink-2)">
            i
          </text>
          {range(n).map((i) => (
            <circle key={i} transform={'translate(' + pt(angle(i), 82) + ')'} r={3} fill="var(--ink-2)" />
          ))}
          <path d={'M0 0 L' + pt(angle(start), 82)} stroke="var(--deep)" strokeDasharray="5 3" strokeWidth={2} />
          {!!start && <path d={arc(0, start, 38)} stroke="var(--deep)" strokeWidth={5} fill="none" />}
          {!!j && <path d={arc(start, j, 62)} stroke="var(--plum)" strokeWidth={5} fill="none" />}
          <path d={'M0 0 L' + pt(angle(finish), 82)} stroke="var(--plum)" strokeWidth={2} />
          <rect
            transform={'translate(' + pt(angle(start), 82) + ')'}
            x={-9}
            y={-9}
            width={18}
            height={18}
            fill="none"
            stroke="var(--deep)"
            strokeWidth={2}
          />
          <circle transform={'translate(' + pt(angle(finish), 82) + ')'} r={5} fill="var(--plum)" />
        </svg>
        <div>
          <div className="tj-row">
            <label>
              指数 j = {j}{' '}
              <input
                type="range"
                aria-label="第二个指数"
                min={0}
                max={n - 1}
                value={j}
                onChange={(e) => setJ(+e.target.value)}
              />
            </label>
          </div>
          <div>
            □ 内弧　先转 {start} 格（{degrees(start)}）
          </div>
          <div>
            ● 外弧　再转 {j} 格（{degrees(j)}）
          </div>
          <div role="status" className="tj-predict">
            ω<sup>{k}</sup> × ω<sup>{j}</sup> = ω<sup>{k + j}</sup> = ω<sup>{finish}</sup>
            <br />
            合计 {start + j} 格，{start + j >= n ? '减去一圈后' : ''}落在第 {finish} 格（{degrees(finish)}）。
          </div>
          <small>从正实轴的 1 起，按逆时针方向计算。零格对应零角，图中省略这段弧。</small>
        </div>
      </div>
    </>
  );
}

function Walk({ state, change, complex }: { complex: boolean } & LabProps) {
  const rawN = String(state.n ?? (complex ? 8 : 12)),
    rawA = String(state.a ?? (complex ? 3 : 4));
  const n = integer(rawN, 2, complex ? 16 : 24);
  const a = integer(rawA, -99, 99);
  const other = integer(state.other, -99, 99) ?? 2;
  const result = n && a !== undefined ? orbit(n, a) : null;
  const step = integer(state.step, 0, result?.order ?? 0) ?? 0;
  const symbol = complex ? '指数 k' : '步长 a';
  return (
    <>
      <p className="q">
        {complex
          ? '从 1 开始，每次乘以 ωᵏ。把 k 化为非负余数，再沿逆时针方向数格。试比较两个辐角相加的结果。'
          : '从 0 开始，每步增加 a。比较每次走 4 格与走 5 格，观察首次回零的步数。'}
      </p>
      <div className="tj-row">
        <label>
          {complex ? '次数 n' : '模数 n'}{' '}
          <input
            type="text"
            inputMode="numeric"
            maxLength={2}
            value={rawN}
            onChange={(e) => change({ n: e.target.value, step: 0 })}
          />
        </label>
        <label>
          {symbol}{' '}
          <input type="text" maxLength={3} value={rawA} onChange={(e) => change({ a: e.target.value, step: 0 })} />
        </label>
        {(complex ? [2, 3] : [4, 5]).map((x) => (
          <button key={x} onClick={() => change({ n: complex ? 8 : 12, a: x, step: 0 })}>
            {complex ? '八次根 · k = ' : '模 12 · a = '}
            {x}
          </button>
        ))}
      </div>
      {n === undefined || a === undefined || !result ? (
        <div className="tj-caution">
          n 取 2 至 {complex ? 16 : 24} 的整数，{symbol} 取 −99 至 99 的整数。
        </div>
      ) : (
        <>
          {complex && (
            <div className="tj-row">
              <label>
                调节指数 k{' '}
                <input
                  type="range"
                  min={Math.min(0, a)}
                  max={Math.max(n - 1, a)}
                  value={a}
                  onChange={(e) => change({ a: +e.target.value, step: 0 })}
                />
              </label>
              <span>
                ω 对应 {360 % n === 0 ? 360 / n : '360/' + n}°，ωᵏ 对应 {mod(a, n)} 格。
              </span>
            </div>
          )}
          <div className="te-figure">
            <Wheel n={n} path={result.path} step={step} complex={complex} />
            <div>
              <strong>
                {complex ? '当前指数' : '当前刻度'} · {result.path[step]}
              </strong>
              <div className="te-chain">{result.path.slice(0, step + 1).join(' → ')}</div>
              <div role="status" className="tj-predict">
                {step === 0 ? (
                  '起点不计入步数。'
                ) : (
                  <>
                    {result.path[step - 1]} + ({a}) ≡ {result.path[step]} (mod {n})。
                    {step === result.order
                      ? '首次回到' + (complex ? ' 1' : ' 0') + '，元素的阶为 ' + result.order + '。'
                      : '还没有闭合。'}
                  </>
                )}
              </div>
              <small>双圈标记当前位置，实心点表示已经到过，粗线表示刚走过的一步。</small>
            </div>
          </div>
          <Player
            key={n + '/' + a}
            step={step}
            end={result.order}
            jump={(step) => change({ step })}
            name={complex ? '乘一次' : '累加一步'}
          />
          <p>
            验证　gcd({n}, {a}) = {result.divisor}，元素阶 = {n} / {result.divisor} ={' '}
            <strong>{result.order}</strong>。群阶为 {n}，{result.order === n ? '能' : '不能'}生成全群。
          </p>
          {!complex ? (
            <div>
              生成子群　
              {'{ ' +
                result.path
                  .slice(0, -1)
                  .sort((x, y) => x - y)
                  .join(', ') +
                ' }'}
            </div>
          ) : (
            <AngleSum n={n} k={a} j={mod(other, n)} setJ={(other) => change({ other })} />
          )}
        </>
      )}
    </>
  );
}

function Powers({ state, change }: LabProps) {
  const rawA = String(state.base ?? 3),
    rawM = String(state.exponent ?? 13);
  const a = integer(rawA, -12, 12),
    m = integer(rawM, 0, 31);
  const result = a !== undefined && m !== undefined && (a !== 0 || m !== 0) ? squares(a, m) : null;
  const step = integer(state.step, 0, result?.rows.length ?? 0) ?? 0;
  const item = result?.rows[step - 1];
  return (
    <>
      <p className="q">从最低位读到最高位。猜一猜哪些行只需平方，哪些行还要把当前幂乘进累计值。</p>
      <div className="tj-row">
        <label>
          底数 a{' '}
          <input
            type="text"
            maxLength={3}
            value={rawA}
            onChange={(e) => change({ base: e.target.value, step: 0 })}
          />
        </label>
        <label>
          指数 m{' '}
          <input
            type="text"
            inputMode="numeric"
            maxLength={2}
            value={rawM}
            onChange={(e) => change({ exponent: e.target.value, step: 0 })}
          />
        </label>
      </div>
      {!result ? (
        <div className="tj-caution">底数取 −12 到 12，指数取 0 到 31，均为整数且不能同时为 0。</div>
      ) : (
        <>
          <p>
            {m} = ({result.binary})₂ ={' '}
            {result.rows
              .filter((x) => x.chosen)
              .reverse()
              .map((x) => x.weight)
              .join(' + ') || 0}
          </p>
          {!!result.rows.length && (
            <>
              <div className="table-scroll">
                <table className="te-table te-squares">
                  <thead>
                    <tr>
                      <th>位权</th>
                      <th>位</th>
                      <th>当前幂</th>
                      <th>操作</th>
                      <th>累计乘积</th>
                    </tr>
                  </thead>
                  <tbody>
                    {result.rows.map(({ weight, chosen, power, product }, i) => (
                      <tr key={weight} className={i === step - 1 ? 'te-changed' : ''}>
                        <th scope="row">{weight}</th>
                        <td>{Number(chosen)}</td>
                        <td>{i < step ? String(power) : '…'}</td>
                        <td>{i < step ? (chosen ? '乘入' : '跳过') : '…'}</td>
                        <td>{i < step ? String(product) : '…'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <Player
                key={a + '/' + m}
                step={step}
                end={result.rows.length}
                jump={(step) => change({ step })}
                name="读下一位"
              />
            </>
          )}
          <div role="status" className="tj-predict te-power">
            {!result.rows.length ? (
              '零次幂无需相乘，保留初始值 1。'
            ) : !item ? (
              '当前幂从底数开始，累计乘积从 1 开始。'
            ) : (
              <>
                {step > 1 ? (
                  <>
                    平方得到 ({String(result.rows[step - 2].power)})² = {String(item.power)}。
                  </>
                ) : (
                  <>当前幂为 {String(item.power)}。</>
                )}
                {item.chosen ? (
                  <>
                    这一位为 1，{String(item.before)} × {String(item.power)} = {String(item.product)}。
                  </>
                ) : (
                  <>这一位为 0，跳过累乘，保留 {String(item.before)}。</>
                )}
              </>
            )}
            {step === result.rows.length && (
              <div>
                <strong>
                  结果　({a})<sup>{m}</sup> = {String(result.product)}
                </strong>
              </div>
            )}
          </div>
        </>
      )}
    </>
  );
}

export function Early(props: LabProps) {
  const { id } = props;
  return (
    <div className="te-lab">
      {id === '3.1' ? (
        <Remainders {...props} />
      ) : id === '3.2' ? (
        <Tables {...props} />
      ) : id === '3.3' ? (
        <Subsets {...props} />
      ) : id === '4.1' || id === '4.2' ? (
        <Walk {...props} complex={id === '4.2'} />
      ) : id === '4.3' ? (
        <Powers {...props} />
      ) : (
        <p>尚未实现</p>
      )}
    </div>
  );
}
