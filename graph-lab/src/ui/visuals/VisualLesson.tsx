import React from 'react';
import type { Section } from '../../content/types';
import { guideBySection } from '../../content/guides';
import { blockHelp, questionCases } from './bindings';
import { Icon } from '../Icon';
import { RichText } from '../RichText';
import { Link, QuestionLink } from '../Router';
import { Diagram } from './Diagram';
import { allDemos, demoCaptions } from './catalogue';
import { crossingStatus } from './applications';
import { clipGraph, type Position } from './models';

export function MiniPlayer({number, initial = 0, single=false}: { number: string; initial?: number; single?:boolean }) {
  const demo = allDemos[number];
  const [choice, setChoice] = React.useState(initial);
  const [at,setAt] = React.useState(0);
  const [positions,setPositions] = React.useState<Record<string,Position>>({});
  const [selection, setSelection] = React.useState<string[]>();
  const slider=demo.slider?.(choice);
  const [custom,setCustom]=React.useState<number>();
  const parameter=custom??slider?.value;
  const run = React.useMemo(()=>demo.build(choice,selection,parameter),[demo,choice,selection,parameter]);
  const last = run.frames.length-1;
  const frame = run.frames[Math.min(last,at)];
  const g = clipGraph(frame.graph,positions);
  const fixed = number === '10.2' || !!demo.locked;
  const drawing = demo.geometry && crossingStatus(g);
  const watch = drawing ? `交叉 ${drawing.count} 对${drawing.collision ? ' · 请移开压在线上的顶点' : ' · 边集没有改变'}` : frame.watch;
  function reset(index:number,keepValue=false) {
    const next=demo.slider?.(index);
    const shared=keepValue && slider && next && slider.label===next.label && slider.value===next.value;
    setChoice(index);
    setAt(0);
    setPositions({});
    setSelection(undefined);
    if (!shared) setCustom(undefined);
  }
  function pick(id:string) {
    if(demo.pick?.action==='one') {
      setSelection([id]);
      setAt(0);
      return;
    }
    const old=run.selection??[];
    setSelection(old.includes(id)?old.filter(x=>x!==id):[...old,id]);
    if (number==='invert' && at===last) setAt(0);
    if (number==='forced' && at>=2) setAt(1);
  }
  function move(id:string,x:number,y:number) {
    const cx = Math.max(22,Math.min(314,x)), cy = Math.max(22,Math.min(178,y));
    if(g.vertices.some(v=>v.id!==id && Math.hypot(cx-v.x,cy-v.y)<37))return;
    setPositions(old=>({...old,[id]:[cx,cy]}));
  }
  function change(i:number) { setAt(Math.max(0, Math.min(i,last))); }
  return <div className="mini-player" data-lesson={number} role="group" aria-label={number+' 交互图解'}
    onKeyDown={e=>{
      if (e.defaultPrevented || e.altKey || e.metaKey || e.ctrlKey) return;
      if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
        e.preventDefault();
        change(at+(e.key==='ArrowRight'?1:-1));
      }
    }}>
    {!single&&<div role="group" className="mini-choices" aria-label="更换情形">
      {demo.choices.map((name,i)=><button key={name} aria-pressed={choice===i && !selection} onClick={()=>reset(i,i!==choice)}>{name}</button>)}
      <button className="icon-btn" title="恢复本图与步骤" aria-label="恢复本图与步骤" onClick={()=>reset(choice)}><Icon name="restart" size={17}/></button>
    </div>}
    {demo.pick && <div className="mini-invite"><Icon name="tip" size={15}/>{demo.pick.prompt}</div>}
    {slider && <label className="mini-slider">
      <span>{slider.label}</span>
      <input type="range" aria-label={slider.label} min={slider.min} max={slider.max} step={slider.step??1}
        value={parameter} aria-valuetext={String(parameter)+(slider.suffix??'')}
        onKeyDown={e=>e.stopPropagation()}
        onChange={e=>{
          const value=e.currentTarget.valueAsNumber;
          const nextLast=demo.build(choice,selection,value).frames.length-1;
          const target=slider.seek??(at===last?'end':at);
          setAt(target==='end'?nextLast:Math.min(target,nextLast));
          setCustom(value);
        }}/>
      <output>{parameter}{slider.suffix}</output>
    </label>}
    <div className="mini-display">
      <div className="mini-graph">
        <Diagram graph={g} frame={drawing ? {...frame,accent:drawing.edges}:frame} move={move} fixed={fixed}
          selectTarget={demo.pick?.target} pick={pick} selection={run.selection}/>
      </div>
      <div className="mini-code" role="group" aria-label="点击关键步骤定位图解">
        {frame.table && <table className="mini-table">
          <caption>{frame.table.caption}</caption>
          <thead><tr><th scope="col">行＼列</th>{frame.table.headers.map(h=><th key={h} scope="col">{h}</th>)}</tr></thead>
          <tbody>{frame.table.data.map((row,i)=><tr key={i}>
            <th scope="row">{frame.table!.rowNames?.[i] ?? frame.table!.headers[i]}</th>
            {row.map((val,j)=><td key={j} className={frame.table!.highlight?.some(([a,b])=>a===i && b===j)?'focus-value':''}>{val}</td>)}
          </tr>)}</tbody>
        </table>}
        {run.code.map((line,i)=>{
          const indices = run.frames.flatMap((f,index)=>f.active===i?[index]:[]);
          const dest=indices.find(k=>k>at)??indices[0];
          return <button disabled={indices.length===0} title={indices.length ? '跳到这一步' : '此情形没有执行这一步'}
            key={i} aria-current={frame.active===i?'step':undefined} onClick={()=>change(dest)}>
            <span>{i+1}</span><code>{line}</code>
          </button>;
        })}
      </div>
    </div>
    <div className="mini-narration" aria-live="polite" aria-atomic="true">
      <div className="mini-watch">{watch}</div>
      <strong>{frame.title}</strong>
      <span>{frame.why}</span>
    </div>
    <footer className="mini-controls">
      <button disabled={at===0} aria-label="图解上一步" onClick={()=>change(at-1)}><Icon name="back" size={15}/>上一步</button>
      <span>{at+1} / {last+1}</span>
      <button className="primary" aria-label={at===last?'从头再看':'图解下一步'} onClick={()=>change(at===last?0:at+1)}>
        {at===last?'从头再看':'下一步'}<Icon name={at===last?'restart':'arrow'} size={15}/>
      </button>
      {single&&<button className="icon-btn" title="恢复本图与步骤" aria-label="恢复本图与步骤" onClick={()=>reset(choice)}><Icon name="restart" size={17}/></button>}
      <span className="mini-help">{fixed?'点步骤看变化':'拖动顶点，或用方向键移动'}</span>
    </footer>
  </div>;
}

export function VisualLesson({section}:{section:Section}) {
  const lesson = guideBySection.get(section.number);
  if (!lesson || !allDemos[section.number]) return null;
  return <section className="visual-lesson" id="visual" aria-label="动手看">
    <header><h3>{lesson.ask}</h3><span>补充图解</span></header>
    <p className="reading-paragraph"><RichText text={lesson.analogy}/></p>
    <MiniPlayer number={section.number}/>
    <nav className="visual-links">
      <Link to={section.id+'#'+lesson.lab}><Icon name="lab" size={16}/>进入完整实验</Link>
      <Link to={section.id+'#transfer'}><Icon name="map" size={16}/>跨章想一想</Link>
      <Link to={section.id+'#thinking'}>看思考题<Icon name="arrow" size={15}/></Link>
    </nav>
  </section>;
}


function InlineDemo({number,choice=0,caption}:{number:string;choice?:number;caption?:string}) {
  const [shown,setShown]=React.useState(false);
  const guide=guideBySection.get(number)!;
  return <details className="inline-demo" onToggle={e=>setShown(e.currentTarget.open)}>
    <summary><Icon name="play" size={16}/>动手看<span>{caption ?? demoCaptions[number] ?? guide.ask}</span><Icon name="arrow" size={15}/></summary>
    {shown && <MiniPlayer number={number} initial={choice}/>}
  </details>;
}
export function QuestionDemo({id}:{id:string}) {
  const match=questionCases[id];
  return match ? <InlineDemo number={match[0]} choice={match[1]}/> : null;
}

export function BlockCompanion({id,sectionId,algorithm=false}:{id:string;sectionId:string;algorithm?:boolean}) {
  const help=blockHelp(id,sectionId,algorithm);
  if(!help) return null;
  const {match,lab,links}=help;
  return <div className="block-companion no-print">
    {match&&<InlineDemo number={match[0]} choice={match[1]}/>}
    {(lab || links.length>0) && <nav>
      {lab&&<Link to={lab.sectionId+'#'+lab.anchor}><Icon name="lab" size={15}/>相关实验</Link>}
      {links.map(q=><QuestionLink key={q.id} id={q.id} section={q.section}>思考题 {q.id} 详解</QuestionLink>)}
    </nav>}
  </div>;
}
