import React from 'react';
import { chapters, sectionById } from '../content';
import { sectionIdFor } from '../content/guides';
import { questions, questionById, sectionQuestions, type ThinkingQuestion } from '../content/thinking';
import { appendixHints, appendixProofs, petersenRoute } from '../content/study';
import { resolveXref } from '../content/xref';
import { pythonAnchor } from '../content/python';
import { Link, QuestionLink, closeQuestion, useQuestionId, useRoute } from './Router';
import { RichText, LinkText } from './RichText';
import { Icon } from './Icon';
import { QuestionDemo } from './visuals/VisualLesson';

// 先排题名，第一次展开时才排版题干中的公式。筛选题库时保留未移出结果的展开项。
const QuestionRow = React.memo(function QuestionRow({ q }: { q: ThinkingQuestion }) {
  const [read, setRead] = React.useState(false);
  return <li id={'item-' + q.id}>
    <details onToggle={e => { if (e.currentTarget.open) setRead(true); }}>
      <summary>
        <span className="q-number">{q.id}</span>
        <span className="q-title"><RichText text={q.title}/></span>
        <span className="q-prompt-label">读题 <Icon name="arrow" size={13}/></span>
      </summary>
      {read && <div className="q-prompt"><RichText text={q.prompt}/></div>}
    </details>
    <QuestionLink id={q.id} section={q.section} className="read-answer" label={'思考题 ' + q.id + ' 看详解'}>
      看详解<Icon name="expand" size={14}/>
    </QuestionLink>
  </li>;
});

function QuestionRows({ items }: { items: ThinkingQuestion[] }) {
  return <ol className="question-rows">
    {items.map(q => <QuestionRow key={q.id} q={q}/>)}
  </ol>;
}

export function SectionQuestions({ number }: { number: string }) {
  const items = sectionQuestions(number);
  const chapter = number.split('.')[0];
  const others = number === '7.2' ? ['7.7', '7.19'] : [];
  if (!items.length && !others.length) return null;
  return <section className="question-section" id="thinking" aria-label="教材思考题">
    <header>
      <h3>{items.length ? '本节思考题' : '相关思考题'}{items.length > 0 && <small>{items.length} 道</small>}</h3>
      <Link to={'thinking#chapter-' + chapter}>全章题目<Icon name="arrow" size={14}/></Link>
    </header>
    {items.length ? <QuestionRows items={items}/> : <>
      <p>教材本节列的是课后练习。可以借相邻小节的题练习从矩阵读出方向和距离。</p>
      <QuestionRows items={others.flatMap(id => questionById.get(id) ?? [])}/>
    </>}
  </section>;
}

export function QuestionBank() {
  const route = useRoute();
  const key = route.anchor?.match(/^chapter-(10|[1-9])$/)?.[1];
  const [query, setQuery] = React.useState('');
  const terms = query.toLowerCase().replace(/思考题|^q/g, '').replace(/[．。]/g, '.').split(/\s+/).filter(Boolean);
  const found = questions.filter(q => terms.every(t =>
    /^\d+\.\d+$/.test(t) ? t === q.id : [q.title, q.prompt, q.id, q.idea, q.example, q.pitfall, ...q.steps]
      .some(field => field.toLowerCase().includes(t))));
  const match = key ? found.filter(q => q.id.startsWith(key + '.')) : found;
  const selected = new Set(match);
  return <article className="question-bank">
    <header className="section-head">
      <h1>思考题详解</h1>
      <div className="meta">按教材题号查找，点题名可以先读题。题意与分步解析由本站整理，附录的提示和证明另有链接。</div>
    </header>
    <div className="bank-search">
      <label><Icon name="search"/><input aria-label="筛选思考题" type="search" value={query}
        placeholder="题号或关键词，如 7.15、增广路" onChange={e => setQuery(e.target.value)}/></label>
      <span role="status">{match.length} 道{key && found.length > match.length && query.trim() && <Link to="thinking"> · 全书 {found.length} 道</Link>}</span>
    </div>
    <nav className="bank-filter" aria-label="按章筛选">
      <a href="#/thinking" aria-current={!key ? 'page' : undefined}>全部</a>
      {chapters.slice(0, 10).map(ch => <a key={ch.number} href={'#/thinking#chapter-' + ch.number}
        aria-current={Number(key) === ch.number ? 'page' : undefined}>第 {ch.number} 章</a>)}
    </nav>
    {!match.length && <div className="bank-empty">没有找到匹配的题目。<button onClick={() => setQuery('')}>清除关键词</button> <Link to="thinking">在全书查找</Link></div>}
    {chapters.slice(0, 10).map(ch => {
      const groups = ch.sections.map(s => ({ s, items: sectionQuestions(s.number).filter(q => selected.has(q)) })).filter(g => g.items.length);
      return groups.length ? <section key={ch.number} className="bank-chapter">
        <h2>第 {ch.number} 章　{ch.title}<Link to={ch.sections[0].id + '#memory'}>概念速记</Link></h2>
        {groups.map(({ s, items }) => <section key={s.id}>
          <h3><Link to={s.id + '#thinking'}>{s.number} {s.title}</Link> <small>{items.length} 道</small></h3>
          <QuestionRows items={items}/>
        </section>)}
      </section> : null;
    })}
  </article>;
}

function Related({ id }: { id: string }) {
  if (id.startsWith('q-')) {
    const q = questionById.get(id.slice(2));
    return q ? <QuestionLink id={q.id} section={q.section}>思考题 {q.id} · <LinkText text={q.title}/></QuestionLink> : null;
  }
  const ref = resolveXref(id);
  if (!ref) return null;
  const trace=pythonAnchor(id);
  return <>
    <Link to={ref.sectionId + (ref.anchor ? '#' + ref.anchor : '')}><LinkText text={ref.label || id}/></Link>
    {trace&&<Link to={ref.sectionId+'#'+trace}><Icon name="play" size={15}/>Python 逐行跟读 · {ref.label?.match(/^算法\s*\d+\.\d+/)?.[0]??ref.label?.split('（')[0]}</Link>}
  </>;
}

function Answer({ q }: { q: ThinkingQuestion }) {
  const section = sectionIdFor(q.section);
  const hint = appendixHints.get(q.id);
  const proof = appendixProofs.get(q.id);
  const stage=petersenRoute.findIndex(x=>x.q===q.id);
  return <article className="answer-body">
    <h2 id="answer-title"><RichText text={q.title}/></h2>
    <div className="answer-source">教材第 {q.page} 页 · <Link to={section + '#thinking'}>{q.section} {sectionById.get(section)?.title}</Link> · 本站补讲</div>
    {q.id === '7.15' && <div className="correction">依勘误表，题目限定的是有向圈。</div>}
    {['10.32', '10.33'].includes(q.id) && <div className="correction">已按勘误表互换第 10.32 与 10.33 题的内容。</div>}
    <p className="answer-prompt"><RichText text={q.prompt}/></p>
    <h3><Icon name="tip"/>从哪里想</h3>
    <p><RichText text={q.idea}/></p>
    <QuestionDemo id={q.id}/>
    <h3>分步推导</h3>
    <ol className="answer-steps">{q.steps.map((step, i) => <li key={i}><RichText text={step}/></li>)}</ol>
    <div className="answer-example"><h3>用例子检验</h3><p><RichText text={q.example}/></p></div>
    <div className="answer-trap"><h3>容易错在哪</h3><p><RichText text={q.pitfall}/></p></div>
    <nav className="answer-related" aria-label="关联阅读">
      <h3>接着看</h3>
      {stage>=0&&<Link to={'map#petersen-'+(stage+1)}><Icon name="map" size={15}/>彼得森图串讲 · {petersenRoute[stage].tab}</Link>}
      {hint && <Link to={'appendix-a#' + hint}>附录 A · 本题提示</Link>}
      {proof && <Link to={'appendix-b#' + proof}>附录 B · 本题证明</Link>}
      {q.related?.map(id => <Related key={id} id={id}/>)}
      <Link to={section + '#memory'}>第 {q.section.split('.')[0]} 章概念速记</Link>
    </nav>
  </article>;
}

export function QuestionReader() {
  const id = useQuestionId();
  const ref = React.useRef<HTMLDialogElement>(null);
  const closeRef = React.useRef<HTMLButtonElement>(null);
  const q = id && questionById.get(id);
  const open = !!id;
  React.useLayoutEffect(() => {
    if (!open) return;
    const node = ref.current!;
    const trigger = document.activeElement;
    node.showModal();
    return () => {
      node.close();
      // React 可能已经卸下原生 dialog，需显式把键盘位置还给打开它的题号。
      if (trigger instanceof HTMLElement && trigger.isConnected && trigger.matches('a[aria-haspopup="dialog"]')) {
        trigger.focus({preventScroll:true});
      }
    };
  }, [open]);
  React.useLayoutEffect(() => {
    if (!id || !ref.current) return;
    ref.current.scrollTop = 0;
    closeRef.current?.focus({ preventScroll: true });
  }, [id]);
  if (!open) return null;
  const i = q ? questions.indexOf(q) : -1;
  const prev = i > 0 ? questions[i - 1] : null;
  const next = i >= 0 ? questions[i + 1] : null;
  return <dialog ref={ref} className="answer-dialog" aria-labelledby="answer-title"
    onCancel={e => { e.preventDefault(); closeQuestion(); }}
    onClick={e => { if (e.target === e.currentTarget) {
      const r = e.currentTarget.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) closeQuestion();
    } }}>
    <header className="answer-bar">
      <strong>思考题 {id}</strong>
      <nav aria-label="顺序看题">
        {prev && <QuestionLink className="answer-nav" id={prev.id} section={prev.section} label={'上一题 ' + prev.id}><Icon name="back" size={16}/>上一题</QuestionLink>}
        {next && <QuestionLink className="answer-nav" id={next.id} section={next.section} label={'下一题 ' + next.id}>下一题<Icon name="arrow" size={16}/></QuestionLink>}
      </nav>
      <button ref={closeRef} className="icon-btn" aria-label="关闭详解" title="关闭详解（Esc）" onClick={closeQuestion}><Icon name="close" size={20}/></button>
    </header>
    {q ? <Answer key={q.id} q={q}/> : <div className="answer-body"><h2 id="answer-title">找不到这个题号</h2><Link to="thinking">按章查找思考题</Link></div>}
    <footer className="answer-end"><button onClick={closeQuestion}>返回原处</button></footer>
  </dialog>;
}
