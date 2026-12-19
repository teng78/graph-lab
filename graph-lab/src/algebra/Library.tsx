import { useState } from 'react';
import { book, chapterNames, chapterOf, lessons, lookup, readings, url, weeks } from './catalog';
import { label, rich } from './LessonView';
import { useTJ } from './store';
import type { Lesson } from './types';

const category = (section: string) =>
  section === '3.5' ? '附加习题 · 检错' : ['4.5', '8.6'].includes(section) ? '编程习题' : '教材习题';
const groups = [...new Set(book.map((b) => b[0]))];
export function Library({ filter }: { filter: string }) {
  const [section, choose] = useState(groups.find((k) => filter === k || filter.startsWith(k + '.')) ?? groups[0]);
  const [q, set] = useState('');
  const cs = chapterOf(section);
  const list = book.filter(([k, num, , concept]) =>
    q.trim() ? (k + '.' + num + ' ' + concept).toLowerCase().includes(q.trim().toLowerCase()) : k === section,
  );
  return (
    <>
      <p>题号和页码按中文合订本。提示由本站独立推导。英文版附录只收录部分题或部分小问，下表单独标出所在页。</p>
      <div className="tj-row">
        <select
          value={section}
          onChange={(e) => {
            choose(e.target.value);
            set('');
          }}
          aria-label="教材习题节号"
        >
          {groups.map((k) => (
            <option key={k} value={k}>
              {k} {category(k)} · {chapterNames[chapterOf(k)]}
            </option>
          ))}
        </select>
        <input
          aria-label="按题号或概念检索"
          type="search"
          placeholder="在全部教材习题中搜索，如 6.4.13"
          value={q}
          onChange={(e) => set(e.target.value)}
        />
      </div>
      <div className="tj-row">
        <small>共 {list.length} 题</small>
        {!q &&
          lessons
            .filter((l) => chapterOf(l.id) === cs)
            .map((l) => (
              <a href={url(l.id)} key={l.id}>
                {label(l.id)}
              </a>
            ))}
      </div>
      {list.map(([k, n, p, concept, hint, appendix, note]) => (
        <section className="tj-item" data-source="textbook" id={k + '.' + n} key={k + '.' + n}>
          <small>
            {category(k)}　·　PDF {p}　·　印刷页 {p - 4}
          </small>
          <h2>
            {k}.{n}　{rich(concept)}
          </h2>
          <details className="fold" open={filter === k + '.' + n || undefined}>
            <summary>解题提示 · {appendix ? '英文附录有选解' : '本站独立提示'}</summary>
            {rich(hint)}
            {appendix && (
              <p>原书提示或选解见英文 PDF 第 {appendix} 页，Hints and Solutions to Selected Exercises。</p>
            )}
          </details>
          {note && <div className="tj-caution">核对说明　{rich(note)}</div>}
        </section>
      ))}
      <h2>阅读索引</h2>
      {readings.map(([k, p, text], i) => (
        <div key={i}>
          <small>
            §{k} · PDF {p}　
          </small>
          {text}
        </div>
      ))}
    </>
  );
}
export function Sources() {
  return (
    <>
      <section className="tool-card">
        <h2>抽象代数 · 四周复习讲义</h2>
        Thomas W. Judson, <i>Abstract Algebra: Theory and Applications</i>（2015 年 8 月 12 日）。Sage Exercises for
        Abstract Algebra 作者 Robert A. Beezer。
        <p>© 1997–2015 Thomas W. Judson, Robert A. Beezer.</p>
        <p>
          版本沿革　英文原书 → 中文选译《抽象代数 理论与应用 · 群论与基础结构》（译者未署名）→ 2026 年 Graph Lab
          编写与发布的中文复习讲义。按教材章节重新组织，增加分步论证、算法、交互、原创自测与复习卡。校核时另参照程龚
          3-14 至 3-16 小班课件。补充讲解与勘误由本站负责。
        </p>
        <p>
          本课讲义及教材改编内容按 GNU 自由文档许可证 1.2 或更高版本发布，无不变章节、无封面或封底文字。
          <a href="./GFDL-1.3.txt">GNU Free Documentation License 全文</a> ·{' '}
          <a href="https://github.com/teng78/graph-lab/tree/main/graph-lab/src/algebra/content">讲义可编辑源文件</a>
        </p>
        <p lang="en">
          Permission is granted to copy, distribute and/or modify this document under the terms of the GNU Free
          Documentation License, Version 1.2 or any later version published by the Free Software Foundation; with no
          Invariant Sections, no Front-Cover Texts, and no Back-Cover Texts.
        </p>
      </section>
      <h2>小节、PDF 页序与原书编号</h2>
      <p>
        下表页序从 1 开始。正文印刷页在中文合订本加 4，在英文版加 12。同页多节按标题区分。第 12、16 章仅收前两节。
      </p>
      {lessons.map((l) => (
        <div className="tj-item" key={l.id}>
          <b>
            <a href={url(l.id, 'source')}>{label(l.id)}</a>
          </b>
          　
          <small>
            中文 {l.pages.join('–')}　英文 {l.english.join('–')}
          </small>
          <div>{rich(l.refs)}</div>
          <div className="tj-row">
            {[
              ['definitions', '定义'],
              ['proof', '定理与证明'],
              ['example', '例题'],
              ['method', '算法'],
            ].map(([k, t]) => (
              <a key={k} href={url(l.id, k)}>
                {t}
              </a>
            ))}
          </div>
        </div>
      ))}
    </>
  );
}

const reviewNotes: Record<string, [string, string, string, string]> = {
  '3-14': [
    '把同余写成差的整除。检查二元运算的封闭性，再检查结合律、双侧单位和双侧逆。循环子群由一个元素的全部整数次幂组成。',
    '非空子集对 ab⁻¹ 封闭即可判子群。模 n 加法中元素 a 的阶为 n/gcd(n,a)。复数相乘时模相乘、幅角相加。重复平方法每次只读一个二进制位。',
    '证明运算良定义时先换代表。求阶时既要证回到单位元，又要证没有更小的正指数。证明循环群的每个子群仍是循环群时，用最小正指数和带余除法。',
    '集合相同也可能有两种运算。元素阶、子群阶、群阶分别在数什么？单位圆上角度相同要按整圈判断。',
  ],
  '3-15': [
    '置换从右向左复合。不交循环分解唯一到循环的书写顺序与起点。正 n 边形有 n 个旋转和 n 个反射。指数数的是不同左陪集。',
    '置换阶是各不交循环长度的最小公倍数。同一子群的同侧陪集相交即重合，左右陪集相交则未必重合。有限群中子群阶整除群阶。欧拉定理要求底数与模数互素。',
    '按元素逐点追踪复合。用公共元素与消去律证明划分，再用平移双射数每一组。证明 A₄ 没有 6 阶子群可用指数 2 及三循环。',
    '陪集的个数相同并不表示每个代表的左右陪集相同。整除不能反推子群存在。费马小定理的指数 p 与 p−1 对底数要求不同。',
  ],
  '3-16': [
    '码距数两个字不同的坐标。二元线性码含零并对异或封闭。列向量约定下，消息 m 编成 Gm，接收字 y 的伴随式为 Hy。',
    '最小距离 d 保证检出 d−1 错、纠正 ⌊(d−1)/2⌋ 错。G 的秩为 k、H 的秩为 n−k 且 HG=0，才能由维数推出像等于核。',
    '用三角不等式排除半径内的第二个码字。线性码用非零字的最小重量求码距。单错时把伴随式和校验矩阵的列逐一比对。',
    '最近码字可能并列。三位重复码发送 111 收到 100，按单错译成 000，校验通过仍可能误纠。',
  ],
  '3-17': [
    '群同构是保持运算的双射。直积逐分量相乘。正规子群的左右陪集逐一相同。一般环的乘法无需交换，也不强制含幺。',
    '商群乘法良定义要求正规性。交错群 Aₙ 在 n≥5 时单。实正交矩阵满足 AᵀA=I，特殊正交还需行列式为 1。有限整环必为域。',
    '先用元素阶排除同构。商群计算要换代表核验。矩阵看基向量的像和内积。用非零元左乘的单射性，借有限性推出满射并取到 1。',
    'A₄ 有正规四元子群。平移保距却可能不固定原点。非零元不一定可逆，整数环给出无限情形的反例。',
  ],
};
export function Review({ id }: { id: string }) {
  const w = weeks.find((w) => w.id === id)!;
  const { data } = useTJ();
  const wrong = data.wrong.filter((m) => !m.resolved && w.chapters.includes(chapterOf(m.question.split('-')[1])));
  return (
    <article className="tj-review">
      <header className="section-head">
        <small>
          TJ　·　{w.id}　·　{w.dates}
        </small>
        <h1>{w.title}</h1>
        <div className="tj-row">
          <button onClick={() => window.print()}>打印复习页</button>
          <a href={url('wrong', id)}>本周错题（{wrong.length}）</a>
        </div>
      </header>
      {reviewNotes[id].map((v, i) => (
        <section key={i}>
          <h2>{['定义速记', '定理与条件', '常用证明方法', '容易混淆的地方'][i]}</h2>
          <p>{v}</p>
        </section>
      ))}
      {w.chapters.map((c) => (
        <div key={c}>
          <h2>
            第 {c} 章 · {chapterNames[c]}
          </h2>
          {lessons
            .filter((l) => chapterOf(l.id) === c)
            .map((l) => (
              <div className="tj-fast" key={l.id}>
                <a href={url(l.id, 'proof')}>{label(l.id)}</a>
                <div>
                  {rich(l.tips[0])}　<a href={url(l.id, 'quiz')}>自测</a>
                </div>
              </div>
            ))}
        </div>
      ))}
      <h2>精选错题</h2>
      {wrong.length ? (
        wrong.slice(0, 3).map((m, i) => (
          <div key={i}>
            <a href={url('wrong', m.question.split('-')[1])}>
              {m.question.slice(9)} ·{' '}
              {rich(lookup.get(m.question.split('-')[1])!.questions[+m.question.split('-')[2] - 1].prompt)}
            </a>
          </div>
        ))
      ) : (
        <p>本周暂无待解决的错题。</p>
      )}
    </article>
  );
}

export function ChapterSheet({ l }: { l: Lesson }) {
  const group = lessons.filter((x) => chapterOf(x.id) === chapterOf(l.id));
  if (l !== group.at(-1)) return null;
  return (
    <details className="fold" id="sheet">
      <summary>第 {chapterOf(l.id)} 章速查表</summary>
      <div className="table-scroll">
        <table className="data">
          <thead>
            <tr>
              <th>小节</th>
              <th>判据与易错点</th>
              <th>算法前提与开销</th>
            </tr>
          </thead>
          <tbody>
            {group.map((x) => (
              <tr key={x.id}>
                <td>
                  <a href={url(x.id)}>{label(x.id)}</a>
                </td>
                <td>
                  {rich(x.tips[0])} {rich(x.tips.at(-1)!)}
                </td>
                <td>
                  <a href={url(x.id, 'method')}>{rich(x.algorithm.name)}</a>　{rich(x.algorithm.pre)}{' '}
                  {rich(x.algorithm.cost)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </details>
  );
}
