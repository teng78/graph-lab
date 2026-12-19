import type { LabProps } from '../types';
import {
  apply,
  classify,
  combine,
  lengthSquared,
  moveLimit,
  nonzeroMap,
  operationKeys,
  operations,
  readEntry,
  readMoves,
  residues,
  type Matrix,
  type Point,
} from './lateMath';
import './late.css';

function integer(value: unknown, min: number, max: number, fallback: number) {
  return typeof value === 'number' && Number.isInteger(value) && value >= min && value <= max ? value : fallback;
}

function Steps({
  index,
  max,
  jump,
  min = 0,
}: {
  index: number;
  max: number;
  min?: number;
  jump: (value: number) => void;
}) {
  return (
    <div className="row">
      <button disabled={index <= min} onClick={() => jump(index - 1)}>
        上一步
      </button>
      <strong aria-live="polite">
        第 {index} / {max} 步
      </strong>
      <button className="primary" disabled={index >= max} onClick={() => jump(index + 1)}>
        下一步
      </button>
    </div>
  );
}

function pair([x, y]: Point) {
  return '(' + Number(x.toFixed(4)) + ', ' + Number(y.toFixed(4)) + ')';
}

function Mat({ values }: { values: Matrix }) {
  return (
    <span className="late-mat">
      {values.map((v, i) => (
        <span key={i}>{v}</span>
      ))}
    </span>
  );
}

const triangle: Point[] = [
  [0, 0],
  [2, 0],
  [0, 1],
];
const square: Point[] = [
  [0, 0],
  [1, 0],
  [0, 1],
  [1, 1],
];
const colors = ['var(--ink)', 'var(--deep)', 'var(--plum)', 'var(--amber)'];
const icons = ['○', '●', '■', '◆'];

function Plane({ points, stage = 3 }: { points: Point[]; stage?: number }) {
  const isSquare = points.length === 4;
  const reference = isSquare ? square : triangle;
  const path = isSquare ? [0, 1, 3, 2] : [0, 1, 2];
  const all = reference.concat(points);
  const xs = all.map((p) => p[0]),
    ys = all.map((p) => p[1]);
  const [l, r, b, t] = [Math.min(-1, ...xs), Math.max(2, ...xs), Math.min(-1, ...ys), Math.max(2, ...ys)];
  const scale = Math.min(270 / (r - l), 210 / (t - b));
  const x = (v: number) => 175 + (v - (l + r) / 2) * scale;
  const y = (v: number) => 140 - (v - (b + t) / 2) * scale;
  const coords = (list: Point[]) => path.map((i) => x(list[i][0]) + ',' + y(list[i][1])).join(' ');
  const visible = points.slice(0, stage + 1);
  const accessibility = visible.map((p, i) => i + ' 号点 ' + pair(p)).join('，');
  const [u, v] = visible[0];
  const ticks = Array.from({ length: 29 }, (_, i) => i - 14);
  // 投影、零矩阵等会合并顶点。图上共用编号，图例仍逐个给出精确坐标。
  const labels: { at: Point; title: string; color: string }[] = [];
  const offsets = [
    [-15, 15],
    [15, 15],
    [-15, -15],
    [15, -15],
    [0, 26],
    [0, -26],
    [30, 0],
    [-30, 0],
  ];
  visible.forEach((p, i) => {
    const same = visible.flatMap((q, j) => (pair(q) === pair(p) ? [j] : []));
    if (i !== same[0]) return;
    const candidates = offsets.map((_, k): Point => {
      const [dx, dy] = offsets[(k + i) % offsets.length];
      return [x(p[0]) + dx, y(p[1]) + dy];
    });
    const at = candidates.find(
      ([a, b]) =>
        a >= 8 * same.length &&
        a <= 350 - 8 * same.length &&
        b >= 10 &&
        b <= 270 &&
        visible.every(([px, py]) => Math.abs(a - x(px)) > 10 * same.length || Math.abs(b - y(py)) > 13) &&
        labels.every(({ at }) => Math.abs(a - at[0]) > 16 * same.length || Math.abs(b - at[1]) > 17),
    );
    if (at) labels.push({ at, title: same.join(','), color: same.length > 1 ? colors[0] : colors[i] });
  });
  return (
    <div className="canvas-wrap">
      <svg viewBox="0 0 350 280" role="img" aria-label={'虚线为原图。当前图形，' + accessibility}>
        <g stroke="var(--rule-2)" strokeWidth={1}>
          {ticks.map((i) => (
            <g key={i}>
              {x(i) > 0 && x(i) < 350 && <path d={`M${x(i)} 0V280`} />}
              {y(i) > 0 && y(i) < 280 && <path d={`M0 ${y(i)}H350`} />}
            </g>
          ))}
        </g>
        <g stroke="var(--ink-3)" fill="none">
          <path d={`M6 ${y(0)}H340l-6 -3m6 3l-6 3M${x(0)} 274V10l-3 6m3 -6l3 6`} />
        </g>
        <g fill="var(--ink-2)" fontSize="14">
          <text x="334" y={y(0) - 8}>
            x
          </text>
          <text x={x(0) + 8} y="18">
            y
          </text>
        </g>
        {stage === 3 && (
          <polygon
            points={coords(points)}
            fill="var(--deep)"
            fillOpacity=".12"
            stroke="var(--deep)"
            strokeWidth="2.5"
          />
        )}
        <polygon
          points={coords(reference)}
          stroke="var(--ink-2)"
          strokeDasharray="5 4"
          strokeWidth="1.5"
          fill="none"
        />
        {[1, 2]
          .filter((i) => i <= stage)
          .map((i) => {
            const [px, py] = points[i];
            const dx = x(px) - x(u),
              dy = y(py) - y(v);
            return (
              <g key={i} stroke={colors[i]} fill={colors[i]}>
                <line x1={x(u)} y1={y(v)} x2={x(px)} y2={y(py)} strokeWidth="3" />
                {Math.hypot(dx, dy) > 20 && (
                  <path
                    transform={`translate(${x(px)} ${y(py)}) rotate(${(Math.atan2(dy, dx) * 180) / Math.PI})`}
                    d="M-4 0L-13 4L-13 -4Z"
                  />
                )}
              </g>
            );
          })}
        {visible.map(([px, py], i) => (
          <g
            key={i}
            transform={`translate(${x(px)} ${y(py)})`}
            fill={colors[i]}
            stroke="var(--paper)"
            strokeWidth="1.5"
          >
            {i === 0 && <circle r="5" fill="var(--paper)" stroke={colors[0]} strokeWidth="2.5" />}
            {i === 1 && <circle r="5" />}
            {i === 2 && <rect x="-5" y="-5" width="10" height="10" />}
            {i === 3 && <path d="M0 -7L7 0L0 7L-7 0Z" />}
          </g>
        ))}
        <g
          textAnchor="middle"
          fontSize="14"
          fontWeight="bold"
          stroke="var(--paper)"
          strokeWidth="4"
          paintOrder="stroke"
        >
          {labels.map(({ at, title, color }) => (
            <text key={title} x={at[0]} y={at[1] + 5} fill={color}>
              {title}
            </text>
          ))}
        </g>
      </svg>
      <div className="canvas-legend">
        虚线为原图，每格 1。{stage === 3 ? '沿 ' + path.join(' → ') + ' → 0 连线。' : '先看从 0 出发的箭头。'}
      </div>
      <div className="canvas-legend">
        {visible.map((p, i) => (
          <span className="lg" key={i} style={{ color: colors[i] }}>
            {icons[i]} {i}　{pair(p)}
          </span>
        ))}
      </div>
    </div>
  );
}

const entries = ['a', 'b', 'c', 'd'];
const presets: [string, Matrix][] = [
  ['原样', [1, 0, 0, 1]],
  ['剪切', [1, 1, 0, 1]],
  ['放大', [2, 0, 0, 2]],
  ['旋转', [0.6, -0.8, 0.8, 0.6]],
  ['反射', [1, 0, 0, -1]],
  ['投影', [1, 0, 0, 0]],
];

function MatrixLab({ state, change }: LabProps) {
  const step = integer(state.step, 1, 3, 3);
  const task = integer(state.task, 0, 2, 0);
  const text = entries.map((key, i) => String(state[key] ?? presets[0][1][i]));
  const values = text.map(readEntry);
  const A = values.includes(null) ? null : (values as Matrix);
  const result = A && classify(A);
  const labels = ['保有向面积，改变某些长度', '保长，翻转取向', '把正方形压到一条直线或一个点'];
  const success =
    result && [result.groups.SL && !result.groups.O, result.groups.O && !result.groups.SO, !result.groups.GL][task];
  return (
    <>
      <p className="q">选一个目标。编辑矩阵 A 或使用预设，让图形满足它。每项取 −4 到 4，最多两位小数。</p>
      <div className="row">
        {labels.map((label, i) => (
          <button key={i} aria-pressed={task === i} onClick={() => change({ task: i })}>
            {label}
          </button>
        ))}
      </div>
      <div className="late-pair">
        <div>
          <div className="late-equation">
            A ={' '}
            <span className="late-mat">
              {entries.map((key, i) => (
                <input
                  key={key}
                  type="text"
                  autoComplete="off"
                  maxLength={8}
                  aria-invalid={values[i] === null}
                  aria-label={`矩阵 A 第 ${1 + Math.floor(i / 2)} 行第 ${1 + (i % 2)} 列`}
                  value={text[i]}
                  onChange={(e) => change({ [key]: e.target.value })}
                />
              ))}
            </span>
          </div>
          <div className="row">
            {presets.map(([name, mat]) => (
              <button
                key={name}
                aria-pressed={mat.every((v, i) => v === values[i])}
                onClick={() => change({ a: mat[0], b: mat[1], c: mat[2], d: mat[3], step: 3 })}
              >
                {name}
              </button>
            ))}
          </div>
          <Steps index={step} max={3} min={1} jump={(step) => change({ step })} />
          <div className="hint">
            {
              [
                '① 第一列把基向量 e₁ 送到 1 号点。',
                '② 第二列把基向量 e₂ 送到 2 号点。',
                '③ 两列相加得到 3 号点，连成平行四边形。行列式为零时图形退化。',
              ][step - 1]
            }
          </div>
        </div>
        {A ? (
          <Plane points={square.map((p) => apply({ A, b: [0, 0] }, p))} stage={step} />
        ) : (
          <div className="feedback bad" role="alert">
            请把标出的矩阵项填成 −4 到 4 的数，最多保留两位小数。
          </div>
        )}
      </div>
      {result && A && (
        <>
          <div className="late-pair">
            <div>
              <b>行列式与面积</b>
              <div>
                det A = ({A[0]})({A[3]}) − ({A[1]})({A[2]}) = {result.det}
              </div>
              <div>
                面积 {Math.abs(result.det)}。
                {result.det === 0 ? '取向消失。' : result.det > 0 ? '取向保持。' : '取向翻转。'}
              </div>
            </div>
            <div>
              <div className="late-equation">
                AᵀA = <Mat values={result.gram} />
              </div>
              <div className="hint">对角线上是两列的长度平方，其余两项是两列的内积。</div>
            </div>
          </div>
          <div className="late-groups">
            {Object.entries(result.groups).map(([name, ok], i) => (
              <div key={name} className={ok ? 'late-yes' : ''}>
                <b>
                  {name}　{ok ? '属于' : '不属于'}
                </b>
                <div>{['det A ≠ 0', 'det A = 1', 'AᵀA = I', 'SL 与 O 同时成立'][i]}</div>
              </div>
            ))}
          </div>
          <div role="status" className="feedback">
            {success ? '已达到目标。' : '继续调节。'}
            {
              [
                result.groups.SL
                  ? result.groups.O
                    ? '有向面积已保持，但所有长度也保持。试着只推正方形的顶边。'
                    : 'det A 为 1，但 AᵀA 不等于 I，所以某些长度变了。'
                  : '有向面积不变需要 det A 恰为 1。',
                result.groups.O
                  ? result.groups.SO
                    ? '长度保持，试着把其中一列反向。'
                    : '列向量单位正交，行列式为 −1，取向翻转。'
                  : '先让两列都长 1 且互相垂直。',
                result.groups.GL ? '试着使两列相同。' : '两列线性相关，图形面积降为 0。',
              ][task]
            }
          </div>
        </>
      )}
    </>
  );
}

function MotionLab({ state, change }: LabProps) {
  const moves = readMoves(state.moves);
  const step = integer(state.step, 0, moves.length, moves.length);
  const active = moves.slice(0, step);
  const motion = combine(active);
  const { A, b } = motion;
  const { det, groups } = classify(A);
  const points = triangle.map((p) => apply(motion, p));
  const fixed = b[0] === 0 && b[1] === 0;
  const edit = (sequence: string) => change({ moves: sequence, step: sequence.length });
  return (
    <>
      <p className="q">先右移一格，再绕原点旋转。试试调换顺序，找出 0 号点的位置差异。最多记录 {moveLimit} 步。</p>
      <div className="row">
        {operationKeys.map((key) => (
          <button key={key} disabled={step === moveLimit} onClick={() => edit(active.join('') + key)}>
            {operations[key].name}
          </button>
        ))}
      </div>
      <div className="row">
        <span>对照</span>
        <button onClick={() => edit('ER')}>先移后转</button>
        <button onClick={() => edit('RE')}>先转后移</button>
        <button onClick={() => edit('EX')}>滑移反射</button>
        <button onClick={() => edit('')}>清空步骤</button>
      </div>
      <div className="late-pair">
        <Plane points={points} />
        <div>
          <Steps index={step} max={moves.length} jump={(step) => change({ step })} />
          <div className="hint">从当前步接着操作，会替换后续步骤。点选已记录的步骤可跳转。</div>
          <div className="row">
            <button aria-pressed={!step} onClick={() => change({ step: 0 })}>
              0 原图
            </button>
            {moves.map((key, i) => (
              <button key={i} aria-pressed={step === i + 1} onClick={() => change({ step: i + 1 })}>
                {i + 1} {operations[key].name}
              </button>
            ))}
          </div>
          <b>当前变换 f(x) = Ax + b</b>
          <div className="late-equation">
            A = <Mat values={A} /> b = {pair(b)}
          </div>
          <div>
            取向{det > 0 ? '保持，仍为逆时针' : '翻转，变为顺时针'}，det A = {det}。
          </div>
          <div>0 号点从原点到 {pair(points[0])}。</div>
        </div>
      </div>
      <div className="late-groups">
        {[
          [0, 1],
          [1, 2],
          [2, 0],
        ].map(([i, j]) => (
          <div key={i}>
            <b>
              边 {i}–{j} 长度平方
            </b>
            <div>
              {lengthSquared(triangle[i], triangle[j])} → {lengthSquared(points[i], points[j])}
            </div>
          </div>
        ))}
      </div>
      <div role="status" className="feedback">
        {groups.O && '任意两点的差只受正交矩阵 A 作用，所以始终保距。'}
        {fixed
          ? '当前 b 为零，原点不动，所得变换是线性的。'
          : '当前 f(0) = ' + pair(b) + '，原点移走了。线性变换必须把 0 映到 0，所以这次复合虽保距却不线性。'}
        {step > 0 && (
          <>
            最后一步把此前原点的像 {pair(combine(active.slice(0, -1)).b)} 送到 {pair(b)}。
          </>
        )}
      </div>
    </>
  );
}

function OperationTable({
  symbol,
  elements,
  table,
  a,
  b,
  select,
}: {
  symbol: '+' | '×';
  elements: number[];
  table: number[][];
  a: number;
  b: number;
  select: (row: number, col: number) => void;
}) {
  const name = symbol === '+' ? '加法' : '乘法';
  return (
    <div>
      <b>
        {name}表　{a} {symbol} {b} = {table[a][b]}
      </b>
      <div className="table-scroll">
        <table className="late-cayley" aria-label={'模 ' + elements.length + ' ' + name + '表'}>
          <thead>
            <tr>
              <th scope="col">{symbol}</th>
              {elements.map((j) => (
                <th scope="col" key={j} className={b === j ? 'late-selected' : ''}>
                  {j}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {elements.map((i) => (
              <tr key={i}>
                <th scope="row" className={a === i ? 'late-selected' : ''}>
                  {i}
                </th>
                {elements.map((j) => {
                  const selected = i === a && j === b;
                  return (
                    <td key={j} className={i === a || j === b ? 'late-mark' : ''}>
                      <button
                        aria-label={`${i} ${symbol} ${j} = ${table[i][j]}`}
                        aria-pressed={selected}
                        tabIndex={selected ? 0 : -1}
                        onClick={() => select(i, j)}
                        onKeyDown={(event) => {
                          const row = i + Number(event.key === 'ArrowDown') - Number(event.key === 'ArrowUp');
                          const col = j + Number(event.key === 'ArrowRight') - Number(event.key === 'ArrowLeft');
                          if (row === i && col === j) return;
                          event.preventDefault();
                          if (table[row]?.[col] === undefined) return;
                          select(row, col);
                          event.currentTarget
                            .closest('table')
                            ?.rows[row + 1].cells[col + 1].querySelector('button')
                            ?.focus();
                        }}
                      >
                        {table[i][j]}
                      </button>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function RingLab({ state, change }: LabProps) {
  const n = integer(state.n, 2, 12, 6);
  const a = integer(state.a, 0, n - 1, 2 % n);
  const b = integer(state.b, 0, n - 1, 1);
  const task = integer(state.task, 0, 2, 0);
  const { elements, add, mul, zero, one, inverse, witness, units, divisors } = residues(n);
  const fail = elements.find((v) => mul[a][v] !== v || mul[v][a] !== v);
  const product = mul[a][b];
  const success = [a === one, product === one, a !== zero && b !== zero && product === zero][task];
  const select = (a: number, b: number) => change({ a, b });
  const feedback = [
    fail === undefined
      ? '第 ' + a + ' 行和第 ' + a + ' 列都原样写出所有余数，所以 ' + a + ' 是乘法单位元。'
      : `第 ${a} 行已有反例。${a} × ${fail} = ${mul[a][fail]}，没有得到 ${fail}。`,
    product === one
      ? `${a} × ${b} = 1，乘法交换，故 ${a} 与 ${b} 互为逆元。`
      : inverse[a] === undefined
        ? `第 ${a} 行不含 1，这个元素不可逆。换一行再找。`
        : `乘积是 ${product}。这一行确实有 1，试着换一列。`,
    a === zero || b === zero
      ? '零乘任何元素都为零。检验零因子时两个元素都要非零。'
      : product === zero
        ? `${a} × ${b} = 0，两个非零元素都是零因子。`
        : witness[a] !== undefined
          ? '这一行还有一列非零列使乘积为 0。再找找。'
          : divisors.length
            ? '这一行只有第 0 列是 0，换个非零行试试。'
            : '当前表中不存在这样的两个非零元素。试试模 6。',
  ][task];
  return (
    <>
      <p className="q">
        模 n 的剩余类环交换且含幺。先选任务，再点击任意表格中的格子，或用方向键移动。两表会同步标出同一行、列。
      </p>
      <div className="row">
        {['让 a 成为乘法单位元', '找一对互逆元', '让两个非零元的积为 0'].map((v, i) => (
          <button key={i} aria-pressed={task === i} onClick={() => change({ task: i })}>
            {v}
          </button>
        ))}
      </div>
      <div className="row">
        <label>
          模数 n{' '}
          <select
            value={n}
            onChange={(e) => {
              const n = Number(e.target.value);
              change({ n, a: a % n, b: b % n });
            }}
          >
            {Array.from({ length: 11 }, (_, i) => (
              <option key={i}>{i + 2}</option>
            ))}
          </select>
        </label>
        <label>
          行 a{' '}
          <select value={a} onChange={(e) => select(Number(e.target.value), b)}>
            {elements.map((v) => (
              <option key={v}>{v}</option>
            ))}
          </select>
        </label>
        <label>
          列 b{' '}
          <select value={b} onChange={(e) => select(a, Number(e.target.value))}>
            {elements.map((v) => (
              <option key={v}>{v}</option>
            ))}
          </select>
        </label>
      </div>
      <div className="late-pair">
        <OperationTable {...{ elements, a, b, select }} symbol="+" table={add} />
        <OperationTable {...{ elements, a, b, select }} symbol="×" table={mul} />
      </div>
      <div className={'feedback' + (success ? ' ok' : '')} role="status">
        {success && '已找到。'}
        {feedback}
      </div>
      <div>
        元素 {a} {a === zero ? '是加法单位元。' : `与 ${add[a].indexOf(zero)} 相加得 0。`}
        {inverse[a] !== undefined ? `乘法逆元为 ${inverse[a]}。` : '没有乘法逆元。'}
        {witness[a] !== undefined ? `它是零因子，乘 ${witness[a]} 得到 0。` : '它不是零因子。'}
      </div>
      <details className="fold">
        <summary>核对模 {n} 的全部结果</summary>
        <div>
          加法单位元 {zero}，乘法单位元 {one}。
        </div>
        <div>
          单位共 {units.length} 个，分别为 {units.join('、')}。
        </div>
        <div>零因子{divisors.length ? '为 ' + divisors.join('、') : '不存在'}。</div>
      </details>
      <div className="hint">
        本实验的乘法恰好交换且含幺。TJ
        的一般环只要求乘法结合，并对加法满足左右分配律。偶数环无幺，二阶实矩阵环的乘法不交换。
      </div>
    </>
  );
}

const cases: [string, number | null][] = [
  ['ℤ₆', 6],
  ['ℤ₅', 5],
  ['ℤ', null],
];
const factors = [-2, -1, 1, 2, 3, 4, 7];

function Compare({ name, n, value, step }: { name: string; n: number | null; value: number; step: number }) {
  const { a, inputs, images, witness, inverse, injective, collision, onto, isDomain, isField } = nonzeroMap(
    value,
    n,
  );
  let report: string;
  if (step === 1) {
    report =
      witness !== undefined
        ? `${a} × ${witness} = 0，出现零因子，S 没有保持封闭。`
        : n === null
          ? '非零整数相乘不等于零。这里只画了五组样本。'
          : '本行没有 0。' + (isDomain ? '所有非零行都符合要求。' : '但 2 × 3 = 0，整环条件仍不满足。');
  } else if (step === 2) {
    report =
      !injective && collision
        ? `${collision[0]} 和 ${collision[1]} 都映到 ${collision[2]}，无法消去 ${a}。`
        : n === null
          ? '非零整数可消去。乘法保持单射，与展示的样本数无关。'
          : `本行有 ${inputs.length} 个不同结果，可以消去 ${a}。`;
  } else if (step === 3) {
    report =
      n === null
        ? onto
          ? '整数无限多。这里只因乘 ±1 能反向操作，才知道满射。'
          : `整数无限多。这里仍是单射，却只命中 ${Math.abs(a)} 的倍数，遗漏了 1。`
        : onto
          ? `${inputs.length} 个不同的结果填满 ${inputs.length} 个位置，1 必然出现。`
          : '虽是有限集，但有零积和重复结果，不能命中 1。';
  } else {
    report = inverse === undefined ? `${a} 没有逆。` : `${a} × ${inverse} = 1，逆为 ${inverse}。`;
    report += isField
      ? '所有非零元都有逆，因此是域。'
      : isDomain
        ? '整数环是整环，只有 1 和 −1 是单位，故不成域。'
        : '2 和 3 都是零因子，不成整环，也不成域。';
  }
  return (
    <div className="late-case">
      <strong>
        {name}　a = {a}
      </strong>
      <div className="hint">{n === null ? '无限 · 取五个非零样本' : '有限 · 列出全部非零输入'}</div>
      <div className="late-map">
        {inputs.map((x, i) => (
          <div key={x} className={images[i] === 0 ? 'late-zero' : images[i] === 1 ? 'late-yes' : ''}>
            <span>{x}</span>
            <span>→</span>
            <b>{images[i]}</b>
          </div>
        ))}
      </div>
      <div>{report}</div>
    </div>
  );
}

const outline = [
  ['非零元乘完仍非零吗？', '在整环 D 中任取 a ≠ 0。记 S 为非零元全体。因没有零因子，乘法 x ↦ ax 将 S 映到自身。'],
  ['两个不同的输入会重合吗？', '若 ax = ay，则 a(x−y) = 0。无零因子且 a ≠ 0，故 x = y，得到单射。'],
  [
    '单射一定能命中 1 吗？',
    '有限性只在这里使用。有限集合 S 中，每个输入命中不同位置，且输入数与位置数相同，所以没有空位，得到满射。',
  ],
  [
    '哪一个输入就是逆元？',
    '由 1 ≠ 0 知 1 属于 S。满射给出 d 使 ad = 1，交换律给出 da = 1。任意非零 a 都能这样求逆，所以有限整环是域。',
  ],
];

function DomainLab({ state, change }: LabProps) {
  const a = factors.find((v) => v === state.a) ?? 2;
  const step = integer(state.step, 1, 4, 1);
  return (
    <>
      <p className="q">
        从 a = 2 开始，比较同一乘数在三个环里的作用。再改用
        7，检查某个元素有逆能否说明整个环是域。有限环中先取余数。
      </p>
      <div className="row">
        选 a
        {factors.map((v) => (
          <button key={v} aria-pressed={v === a} onClick={() => change({ a: v })}>
            {v}
          </button>
        ))}
      </div>
      <Steps index={step} max={4} min={1} jump={(step) => change({ step })} />
      <div className="tj-predict" role="status">
        <b>{outline[step - 1][0]}</b>
        <div>{outline[step - 1][1]}</div>
      </div>
      <div className="late-three" aria-live="polite">
        {cases.map(([name, n]) => (
          <Compare key={name} {...{ name, n, step }} value={a} />
        ))}
      </div>
      <div className="hint">每一行读作 x → ax。结果为 0 的行给出零因子见证，结果为 1 的行给出乘法逆元。</div>
    </>
  );
}

export function Late(props: LabProps) {
  const Lab = { '12.1': MatrixLab, '12.2': MotionLab, '16.1': RingLab, '16.2': DomainLab }[props.id];
  return Lab ? (
    <div className="tj-late">
      <Lab {...props} />
    </div>
  ) : null;
}
