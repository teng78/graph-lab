import React from 'react';
import type { LabProps, LabState } from '../types';
import {
  analyze,
  codes,
  columns,
  decode,
  distances,
  dot2,
  flip,
  linearity,
  rank2,
  spanSteps,
  timesWord,
  weight,
  xor,
  zero,
} from './codeMath';
import type { Matrix } from './codeMath';
import './coding.css';

type Value = LabState[string];
const bounded = (v: Value, max: number, initial = 0) =>
  typeof v === 'number' && Number.isInteger(v) && v >= 0 && v <= max ? v : initial;
const bits = (v: Value, fallback: string) =>
  typeof v === 'string' && v.length === fallback.length && /^[01]+$/.test(v) ? v : fallback;

function ToggleRow({
  word,
  label,
  compare,
  onSet,
}: {
  word: string;
  label: string;
  compare?: string;
  onSet: (x: string) => void;
}) {
  return (
    <div className="tj-bits" role="group" aria-label={label}>
      {Array.from(word, (bit, i) => {
        const diff = compare !== undefined && bit !== compare[i];
        return (
          <div key={i}>
            <small>{i + 1}</small>
            <button
              aria-label={label + ' 第 ' + (i + 1) + ' 位'}
              aria-pressed={bit === '1'}
              onClick={() => onSet(flip(word, i))}
              className={diff ? 'tj-change' : ''}
            >
              {bit}
            </button>
            {compare && <small>{diff ? '翻转' : '·'}</small>}
          </div>
        );
      })}
    </div>
  );
}

function Choose({ choices, index, set }: { choices: string[]; index: number; set: (n: number) => void }) {
  return (
    <div className="tj-row">
      {choices.map((name, j) => (
        <button key={name} aria-pressed={index === j} onClick={() => set(j)}>
          {name}
        </button>
      ))}
    </div>
  );
}

function Steps({ step, total, set }: { step: number; total: number; set: (n: number) => void }) {
  return (
    <div className="tj-row">
      <button disabled={step === 0} onClick={() => set(step - 1)}>
        上一步
      </button>
      <span>
        第 {step + 1} / {total} 步
      </span>
      <button disabled={step + 1 === total} onClick={() => set(step + 1)}>
        下一步
      </button>
    </div>
  );
}

function Send({ words, sent, onSet }: { words: string[]; sent: string; onSet: (s: string) => void }) {
  return (
    <label>
      发送字 c　
      <select aria-label="发送字" value={sent} onChange={(e) => onSet(e.target.value)}>
        {words.map((x) => (
          <option key={x}>{x}</option>
        ))}
      </select>
    </label>
  );
}

function DistanceLab({ state, change }: LabProps) {
  const presets = [
    { name: '三位重复码', words: ['000', '111'] },
    { name: '三位偶校验码', words: ['000', '011', '101', '110'] },
    { name: '四位重复码', words: ['0000', '1111'] },
  ];
  const index = bounded(state.code, presets.length - 1);
  const { words } = presets[index];
  const sent = words.includes(String(state.sent)) ? String(state.sent) : words.at(-1)!;
  const y = bits(state.y, sent);
  const { d, detect, correct, rows, nearest } = distances(words, y);
  const errors = distanceText(sent, y);
  return (
    <>
      <p>给接收字制造一次错误。试试哪种码会出现不止一个最近码字。</p>
      <Choose
        choices={presets.map((p) => p.name)}
        index={index}
        set={(code) => change({ code, sent: '', y: '' })}
      />
      <div className="tj-two">
        <div>
          <Send words={words} sent={sent} onSet={(x) => change({ sent: x, y: x })} />
          <h4>接收字 y · 点击翻转</h4>
          <ToggleRow word={y} label="接收字" compare={sent} onSet={(x) => change({ y: x })} />
          <div>
            错误向量 <b>{xor(sent, y)}</b> · {errors}
          </div>
        </div>
        <div>
          <b>接收字与各码字的距离</b>
          {rows.map((row) => (
            <div key={row.word} className="tj-distance">
              <span>{row.word}</span>
              <span className="tj-meter">
                {Array.from(xor(row.word, y), (bit, j) => (
                  <i key={j} data-diff={bit === '1'} />
                ))}
              </span>
              <span>{row.d} 位</span>
              <span>{nearest.includes(row.word) ? '最近' : ''}</span>
            </div>
          ))}
          <small>实心段表示该位置与接收字不同。</small>
        </div>
      </div>
      <div className="tj-code-metrics">
        <span>
          最小距离 <b>{d}</b>
        </span>
        <span>
          保证检错 <b>{detect}</b> 位
        </span>
        <span>
          保证纠错 <b>{correct}</b> 位
        </span>
      </div>
      <div role="status" className="tj-solution">
        <b>最近码字　{nearest.join('、')}</b>
        <br />
        {y === sent
          ? '尚未翻转比特，接收字与发送字一致。'
          : words.includes(y)
            ? '漏检。接收字已变成另一个合法字。'
            : nearest.length > 1
              ? '已检出错误。最近距离并列，无法唯一决定发送字。'
              : nearest[0] !== sent
                ? '已检出错误。但最近者不是发送字，按最近码字译码会误纠。'
                : '已检出错误。最近者是发送字，这次可以恢复。'}
      </div>
    </>
  );
}

const distanceText = (sent: string, y: string) => '翻转 ' + weight(xor(sent, y)) + ' 位';

function LinearLab({ state, change }: LabProps) {
  const space = Array.from({ length: 8 }, (_, i) => i.toString(2).padStart(3, '0'));
  const mask = bits(state.mask, '10010010');
  const words = space.filter((_, i) => mask[i] === '1');
  const { hasZero, failure, linear } = linearity(words);
  const vs = [bits(state.v0, '110'), bits(state.v1, '011'), bits(state.v2, '101')];
  const stages = spanSteps(vs);
  const step = bounded(state.step, 3, 2),
    { words: generated, dimension } = stages[step];
  const independent = step > 0 && dimension > stages[step - 1].dimension;
  return (
    <>
      <p>点选候选码字，补上使它对异或封闭的字。再试试去掉 000。</p>
      <div className="tj-row">
        {space.map((x, i) => (
          <button key={x} aria-pressed={words.includes(x)} onClick={() => change({ mask: flip(mask, i) })}>
            {words.includes(x) ? '✓ ' : '＋ '}
            {x}
          </button>
        ))}
      </div>
      <div className={linear ? 'tj-solution' : 'tj-caution'} role="status">
        <b>
          {hasZero ? '含零字' : '缺零字'} · {words.length ? (failure ? '异或不封闭' : '异或封闭') : '空集'}
        </b>
        <br />
        {failure ? (
          <>
            反例　{failure.x} ⊕ {failure.y} = {failure.sum}，结果不在集合中。
          </>
        ) : linear ? (
          <>
            这个码是线性码，维数为 {rank2(words)}，含 {words.length} 个字。
          </>
        ) : (
          '请先选一个字。空集不能成为线性码。'
        )}
      </div>
      <h4>用独立的方向生成整个码</h4>
      <p>点一下向量中的比特来编辑。每向前一步，加入一个生成向量，观察新字的数量。</p>
      <div className="tj-two">
        <div>
          {vs.map((v, i) => (
            <div className="tj-code-v" key={i}>
              <b>v{i + 1}</b>
              <ToggleRow word={v} label={'生成向量 ' + (i + 1)} onSet={(x) => change({ ['v' + i]: x })} />
              <small>
                {i >= step ? '未加入' : stages[i + 1].dimension === stages[i].dimension ? '冗余' : '入基'}
              </small>
            </div>
          ))}
        </div>
        <div>
          <b>生成集 · 已加入 {step} 个向量</b>
          <div className="tj-row">
            {generated.map((x) => (
              <span className="tj-code-tag" key={x}>
                {x}
              </span>
            ))}
          </div>
          <span>
            维数 k = {dimension}，码字数 2<sup>{dimension}</sup> = {generated.length}
          </span>
          <Steps step={step} total={4} set={(s) => change({ step: s })} />
        </div>
      </div>
      <div role="status">
        {step === 0
          ? '未取任何向量时只有零字。'
          : independent
            ? '加入 ' +
              vs[step - 1] +
              '，用它与每个旧字异或，生成 ' +
              generated.slice(generated.length / 2).join('、') +
              '。'
            : vs[step - 1] + ' 已能由更早的向量表示，没有新增码字。'}
      </div>
      <div className="tj-row">
        <button onClick={() => change({ mask: space.map((x) => (generated.includes(x) ? '1' : '0')).join('') })}>
          用生成结果替换上方候选集
        </button>
      </div>
    </>
  );
}

function MatrixView({
  name,
  value,
  row,
  col,
  edit,
}: {
  name: string;
  value: Matrix;
  row?: number;
  col?: number;
  edit?: (m: Matrix) => void;
}) {
  return (
    <div className="tj-code-grid">
      <div>
        {name} · {value.length} × {value[0].length}
      </div>
      <div className="tj-code-matrix" style={{ gridTemplateColumns: 'repeat(' + value[0].length + ', auto)' }}>
        {value.map((word, i) =>
          Array.from(word, (bit, j) => {
            const selected =
              (row === undefined || i === row) &&
              (col === undefined || j === col) &&
              (row !== undefined || col !== undefined);
            const attr = {
              className: selected ? 'tj-highlight' : '',
              'aria-label': name + ' 第 ' + (i + 1) + ' 行第 ' + (j + 1) + ' 列',
            };
            return edit ? (
              <button
                key={i + '-' + j}
                {...attr}
                aria-pressed={bit === '1'}
                onClick={() => edit(value.map((v, k) => (k === i ? flip(v, j) : v)))}
              >
                {bit}
              </button>
            ) : (
              <span key={i + '-' + j} {...attr}>
                {bit}
              </span>
            );
          }),
        )}
      </div>
    </div>
  );
}

function Dot({ a, b }: { a: string; b: string }) {
  return (
    <span>
      {Array.from(a, (x, i) => x + '·' + b[i]).join(' + ')} ≡ <b>{dot2(a, b)}</b>（模 2）
    </span>
  );
}

function MatrixLab({ state, change }: LabProps) {
  const index = bounded(state.code, codes.length - 1);
  const base = codes[index];
  function restore(v: Value, source: Matrix) {
    const s = bits(v, source.join('')),
      width = source[0].length;
    return source.map((_, i) => s.slice(i * width, (i + 1) * width));
  }
  const G = restore(state.G, base.G),
    H = restore(state.H, base.H);
  const m = bits(state.message, '1'.repeat(G[0].length));
  const { gr, hr, n, k, HG, compatible, valid, c, hc, detect, correct } = analyze(G, H, m);
  const products = [
    { name: 'HG', left: H, right: G, out: HG },
    { name: 'Gm', left: G, right: m.split(''), out: c.split('') },
    { name: 'Hc', left: H, right: c.split(''), out: hc.split('') },
  ];
  const op = bounded(state.product, 2);
  const { name, left, right, out } = products[op];
  const total = out.length * out[0].length;
  const step = bounded(state.step, total - 1);
  const row = Math.floor(step / out[0].length),
    col = step % out[0].length;
  return (
    <>
      <p>点击 G 或 H 的任一格。先让 HG 变成非零，再试着使 G 降秩但 HG 仍为零。</p>
      <Choose
        choices={codes.map((c) => c.name)}
        index={index}
        set={(code) => change({ code, G: '', H: '', message: '', step: 0 })}
      />
      <div className="tj-code-matrices">
        <MatrixView
          name="G"
          value={G}
          row={op === 1 ? row : undefined}
          col={op === 0 ? col : undefined}
          edit={(a) => change({ G: a.join('') })}
        />
        <MatrixView name="H" value={H} row={op !== 1 ? row : undefined} edit={(a) => change({ H: a.join('') })} />
      </div>
      <div role="status">
        <div className="tj-code-metrics">
          <span>
            秩 G　<b>{gr}</b> / {k}
          </span>
          <span>
            秩 H　<b>{hr}</b> / {n - k}
          </span>
          <span>HG {compatible ? '=' : '≠'} 0</span>
        </div>
        <div className={valid ? 'tj-solution' : 'tj-caution'}>
          {valid ? (
            '配对成立。G 的像恰好等于 H 的零空间，消息可唯一恢复。'
          ) : (
            <>
              {!compatible && 'HG 非零，有生成字无法通过校验。'}
              {gr < k && 'G 列不满秩，不同消息会生成同一个字。'}
              {hr < n - k && 'H 行不满秩，校验允许的字多于预期。'}
            </>
          )}
          <br />H 的零空间
          {!detect
            ? '有单错会漏检，存在零列。'
            : !correct
              ? '能检单错，但有重复列，不能保证纠单错。'
              : '能纠单错，各列非零且互异。'}
        </div>
      </div>
      <div className="tj-row">
        <b>消息 m</b>
        <ToggleRow word={m} label="消息" onSet={(x) => change({ message: x })} />
        <span>
          →　c = <b>{c}</b>　→　Hc = <b>{hc}</b>　{weight(hc) ? '校验失败' : '校验通过'}
        </span>
      </div>
      <h4>展开乘法 · 高亮当前行与列</h4>
      <Choose choices={products.map((p) => p.name)} index={op} set={(product) => change({ product, step: 0 })} />
      <div className="tj-code-matrices">
        <MatrixView name={name} value={out} row={row} col={col} />
        <div className="tj-code-eq" aria-live="polite">
          <b>
            {name[0]} 的第 {row + 1} 行 × {name[1]} 的第 {col + 1} 列
          </b>
          <br />
          <Dot a={left[row]} b={columns(right)[col]} />
          <Steps step={step} total={total} set={(s) => change({ step: s })} />
        </div>
      </div>
      <small>所有向量均按列计算。按行依次展开，画框处是当前算出的元素。</small>
    </>
  );
}

function DecodeLab({ state, change }: LabProps) {
  const code = bounded(state.code, 1);
  const { G, H } = codes[code];
  const words = spanSteps(columns(G)).at(-1)!.words;
  const sent = words.includes(String(state.sent)) ? String(state.sent) : words.at(-1)!;
  const y = bits(state.y, code === 0 ? '101' : flip(sent, 0));
  const { syndrome, corrected, table, assumed } = decode(H, y);
  const step = bounded(state.step, 2);
  const actual = xor(sent, y);
  return (
    <>
      <p>译码器只知道接收字。你能用伴随式找出翻转的位置吗？试着把两个错误伪装成一个。</p>
      <div className="tj-row">
        <button onClick={() => change({ code: 0, sent: '111', y: '101', step: 0 })}>单错 · 111 → 101</button>
        <button onClick={() => change({ code: 0, sent: '111', y: '100', step: 0 })}>双错 · 111 → 100</button>
        <button onClick={() => change({ code: 1, sent: '01101', y: '01111', step: 0 })}>五位码 · 例 8.44</button>
      </div>
      <div className="tj-two">
        <div>
          <Send words={words} sent={sent} onSet={(v) => change({ sent: v, y: v, step: 0 })} />
          <h4>接收字 y · 点击翻转</h4>
          <ToggleRow word={y} label="接收字" compare={sent} onSet={(v) => change({ y: v, step: 0 })} />
          <div>
            实际错误 <b>{actual}</b> · {distanceText(sent, y)}
          </div>
        </div>
        <div>
          <MatrixView
            name="H"
            value={H}
            col={step > 0 && assumed && weight(assumed) ? assumed.indexOf('1') : undefined}
          />
          <small>
            秩 {rank2(H)} · 码长 {G.length} · 维数 {rank2(G)}
          </small>
        </div>
      </div>
      <div className="tj-bar">
        <b>{['计算伴随式', '按伴随式查表', '按单错假设尝试纠正'][step]}</b>
        <Steps step={step} total={3} set={(s) => change({ step: s })} />
      </div>
      <div className="tj-code-eq">
        {H.map((r, i) => (
          <div key={i}>
            第 {i + 1} 行　
            <Dot a={r} b={y} />
          </div>
        ))}
      </div>
      <div aria-live="polite">
        <div className="tj-solution">
          <b>Hy = ({Array.from(syndrome).join(', ')})ᵀ</b>　
          {weight(syndrome) ? '已检出错误。' : '校验通过，仍可能传成另一合法字。'}
        </div>
        {step >= 1 && (
          <>
            <div className="tj-leaders">
              {[...table.entries()].sort().map(([s, leaders]) => (
                <div className={s === syndrome ? 'tj-match' : ''} key={s}>
                  <b>{s}</b> → {leaders.join(' 或 ')} {s === syndrome ? '✓' : ''}
                </div>
              ))}
            </div>
            <p>
              {assumed
                ? weight(assumed)
                  ? '匹配第 ' + (assumed.indexOf('1') + 1) + ' 列。按至多一错推测，错误向量是 ' + assumed + '。'
                  : '推测未出错，保留收到的字。'
                : '找不到匹配的列。表中列出最轻的多错候选，无法用单错假设恢复。'}
            </p>
          </>
        )}
        {step === 2 && (
          <div className={corrected === sent ? 'tj-solution' : 'tj-caution'}>
            {corrected === null ? (
              <b>拒绝译码 · 请重传。</b>
            ) : (
              <>
                <b>
                  {y} ⊕ {assumed} = {corrected}
                </b>
                　校验结果 {timesWord(H, corrected)}
                <br />
                {corrected === sent ? (
                  '输出与发送字一致。'
                ) : (
                  <>
                    误纠或漏检。实际错误 {actual} 与推测的 {assumed} 有相同的伴随式。已超出保证范围，校验通过的{' '}
                    {corrected} 与原字 {sent} 不同。
                  </>
                )}
              </>
            )}
          </div>
        )}
      </div>
      {step < 2 && (
        <div className="tj-row">
          <button className="primary" onClick={() => change({ step: step + 1 })}>
            {step ? '尝试纠正' : '查错误模式'}
          </button>
        </div>
      )}
    </>
  );
}

export function Coding(props: LabProps) {
  const Component = ({ '8.1': DistanceLab, '8.2': LinearLab, '8.3': MatrixLab, '8.4': DecodeLab } as const)[
    props.id as '8.1' | '8.2' | '8.3' | '8.4'
  ];
  return <div className="tj-coding">{Component ? <Component {...props} /> : '尚未实现'}</div>;
}
