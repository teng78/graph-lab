import React from 'react';
import { exampleSource, pythonAnchor, track, watches, type PythonTrace } from '../content/python';
import { Icon } from './Icon';
import { Link, useRoute } from './Router';
import { sectionById } from '../content';
import '../styles/trace.css';

let recorded: Promise<Record<string,PythonTrace>> | undefined;
function loadExamples(){
  if(!recorded){
    recorded=fetch(new URL('../content/python-traces.json',import.meta.url)).then(response=>{
      if(!response.ok) throw Error('没有取得示例');
      return response.json();
    }).catch(e=>{recorded=undefined; throw e;});
  }
  return recorded;
}

type Props={id:string; source:string; sectionId:string};

export function PythonWalk({id,source,sectionId}:Props){
  const local=watches[id.replace(/^algo-/,'')];
  const route=useRoute();
  const anchor=pythonAnchor(id);
  const fold=React.useRef<HTMLDetailsElement>(null);
  const [requested,setRequested]=React.useState(false);
  const [failed,setFailed]=React.useState(false);
  const [example,setExample]=React.useState<PythonTrace>();
  React.useLayoutEffect(()=>{
    if(fold.current&&anchor&&route.anchor===anchor)fold.current.open=true;
  },[route,anchor]);
  React.useEffect(()=>{
    if(!requested || !local)return;
    let cancel=false;
    loadExamples().then(records=>{
      if(cancel)return;
      if(records[id])setExample(records[id]);
      else setFailed(true);
    },()=>{if(!cancel)setFailed(true);});
    return ()=>{cancel=true;};
  },[requested,id,local]);
  if(!local)return null;
  return <details id={anchor} ref={fold} className="py-fold no-print"
    onToggle={e=>{if(e.currentTarget.open)setRequested(true);}}>
    <summary><Icon name="play" size={16}/>Python 逐行跟读<span>看变量和调用栈</span><Icon name="arrow" size={15}/></summary>
    {failed ? <div role="alert">示例暂时无法读取。<button onClick={()=>{setFailed(false);setRequested(false);
      window.setTimeout(()=>setRequested(true),0);}}>重新加载</button></div>
      :example?<TracePlayer id={id} source={source} sectionId={sectionId} example={example} watch={local}/>:<div role="status">正在读取运行记录…</div>}
  </details>;
}

function TracePlayer({id,source,sectionId,example,watch}:Props & {example:PythonTrace;watch:Record<string,string>}){
  const others=React.useMemo(()=>sectionById.get(sectionId)?.blocks.flatMap(b=>
    b.kind==='algorithm'&&b.id!==id&&pythonAnchor(b.id)?[{label:b.label,anchor:pythonAnchor(b.id)}]:[])??[],[sectionId,id]);
  const [at,setAt]=React.useState(0);
  const [focus,setFocus]=React.useState(Object.keys(watch)[0]);
  const [status,setStatus]=React.useState('');
  const [full,setFull]=React.useState(false);
  const snippet=React.useRef<HTMLTextAreaElement>(null);
  const output=React.useRef<HTMLDivElement>(null);
  const codeBox=React.useRef<HTMLDivElement>(null);
  const {steps,result}=example;
  const final=steps.length-1;
  const [current,stack,delta,ret]=steps[at];
  const {states,changes}=React.useMemo(()=>track(steps),[steps]);
  const state=states[at];
  const vars=Object.keys(state).filter(key=>key!==focus)
    .sort((a,b)=>Number(b in delta)-Number(a in delta)||Number(b in watch)-Number(a in watch));
  const events=changes[focus]??[];
  const next=events.find(n=>n>at);
  const prev=events.filter(n=>n<at).at(-1);
  const calls=React.useMemo(()=>{
    const positions:Record<number,number[]>={};
    for(const [i,[line]] of steps.entries())(positions[line]??=[]).push(i);
    return positions;
  },[steps]);
  const downloadable=React.useMemo(()=>exampleSource(source,example),[source,example]);
  const lines=React.useMemo(()=>downloadable.split('\n').slice(0,example.end),[downloadable,example]);
  const jump=(n:number)=>setAt(Math.max(0,Math.min(final,n)));
  React.useLayoutEffect(()=>{
    // 只滚代码窗口。页面的阅读位置和下方讲义的展开状态由读者控制。
    const box=codeBox.current;
    const row=box?.querySelector<HTMLElement>('[aria-current="step"]');
    if(box&&row){
      const y=row.offsetTop;
      if(y<box.scrollTop+20||y+row.offsetHeight>box.scrollTop+box.clientHeight-20){
        box.scrollTop=y-Math.max(0,(box.clientHeight-row.offsetHeight)/2);
      }
    }
  },[at,current]);
  function moveLine(event:React.KeyboardEvent<HTMLDivElement>){
    if(!['ArrowDown','ArrowUp','Home','End'].includes(event.key))return;
    const links=Array.from(event.currentTarget.querySelectorAll<HTMLButtonElement>('button.py-code-line'));
    const i=links.indexOf(event.target as HTMLButtonElement);
    if(i<0)return;
    event.preventDefault();
    event.stopPropagation();
    const dest=event.key==='Home'?0:event.key==='End'?links.length-1:i+(event.key==='ArrowUp'?-1:1);
    links[dest]?.focus();
  }
  async function copy(){
    try {
      await navigator.clipboard.writeText(downloadable);
      setStatus('已复制函数和示例输入');
    }catch{
      setFull(true);
      setStatus('已选中示例，可以手动复制');
      requestAnimationFrame(()=>{snippet.current?.focus();snippet.current?.select();});
    }
  }
  function download(){
    const url=URL.createObjectURL(new Blob([downloadable],{type:'text/x-python;charset=utf-8'}));
    const a=document.createElement('a');
    a.href=url;
    a.download='graph-lab-'+id.slice(5)+'.py';
    a.click();
    window.setTimeout(()=>URL.revokeObjectURL(url),10000);
  }
  const selected=state[focus];
  return <div className="py-player" role="group" aria-label="Python 逐行跟读" data-algorithm={id}>
    <div className="py-intro">
      <strong>{example.question}</strong>
      <p>这是固定输入的运行记录。高亮行即将执行，变量显示执行前的值。点带下划线的行号可跳转，再点一次看下次执行。</p>
      <details className="py-args">
        <summary>这次的输入与调用</summary>
        <pre>{example.call}</pre>
      </details>
      {others.length>0&&<details className="py-others">
        <summary>本节另外 {others.length} 段代码</summary>
        <nav aria-label="本节其他 Python 示例">
          {others.map(x=><Link key={x.anchor} to={sectionId+'#'+x.anchor}>{x.label}</Link>)}
        </nav>
      </details>}
    </div>
    <div className="py-position">
      <span>第 {current} 行 · {ret===undefined?'执行前':'返回'}</span>
      <span className="py-stack" title="调用栈，从外层到内层">{stack.join(' → ')}</span>
    </div>
    <div ref={codeBox} className="py-lines" role="group" onKeyDown={moveLine} aria-label="本例使用的函数，点行号定位。上下键选择可执行行，回车跳转">
      {lines.map((line,i)=>{
        const occurrences=calls[i+1];
        const dest=occurrences?.find(k=>k>at)??occurrences?.[0];
        const text=<><span className="py-line-no">{i+1}</span><code>{line.replace(/(\S) {3,}(?=#)/,'$1  ')||' '}</code></>;
        if(!occurrences)return <div key={i} className="py-code-line">{text}</div>;
        return <button key={i} type="button" className="py-code-line" tabIndex={current===i+1?0:-1} aria-current={current===i+1?'step':undefined}
          title={`第 ${i+1} 行在本例中有 ${occurrences.length} 个记录位置`} onClick={()=>jump(dest)}>
          {text}
        </button>;
      })}
    </div>
    <div className="py-timeline">
      <input aria-label="代码执行位置" type="range" min={1} max={steps.length} value={at+1}
        onChange={e=>jump(e.currentTarget.valueAsNumber-1)}/>
      <span>{at+1} / {steps.length}</span>
    </div>
    <div className="py-controls">
      <button aria-label="代码上一步" disabled={at===0} onClick={()=>jump(at-1)}><Icon name="back" size={14}/>上一步</button>
      <button className="primary" aria-label={at===final?'重新跟读':'代码下一步'} onClick={()=>jump(at===final?0:at+1)}>
        {at===final?'重新跟读':'下一步'}<Icon name={at===final?'restart':'arrow'} size={14}/>
      </button>
      <button disabled={at===final} onClick={()=>{
        jump(final);
        requestAnimationFrame(()=>output.current?.scrollIntoView({block:'nearest'}));
      }}>看结果</button>
      <button className="icon-btn" title="回到第一步" aria-label="代码回到第一步" onClick={()=>jump(0)}><Icon name="restart" size={16}/></button>
    </div>
    <div className="py-watch">
      <div className="py-track">
        <label>追踪
          <select aria-label="选择要追踪的变量" value={focus} onChange={e=>setFocus(e.target.value)}>
            {Object.entries(watch).map(([name,title])=><option key={name} value={name}>{name} · {title}</option>)}
          </select>
        </label>
        <nav aria-label="跳到变量变化">
          <button disabled={prev===undefined} onClick={()=>jump(prev!)}>上次变化</button>
          <button disabled={next===undefined} onClick={()=>jump(next!)}>下次变化</button>
        </nav>
      </div>
      <div aria-live="polite" className="py-value">
        <code>{focus}</code>
        <span>{selected===undefined?
          events[0]>at?'还没赋值，点“下次变化”定位':'当前这层调用中没有这个变量'
          :<code>{selected}</code>}</span>
      </div>
      {ret!==undefined&&at!==final&&<div className="py-value"><code>return</code><span><code>{ret}</code></span></div>}
      <details className="py-vars">
        <summary>本层其余变量 · {vars.length} 项</summary>
        {vars.map(key=><div className="py-value" key={key}>
          <code>{key}</code><span>{key in delta&&<small>新值</small>}<code>{state[key]}</code></span>
        </div>)}
      </details>
    </div>
    {at===final&&<div ref={output} className="py-answer" role="status">
      <strong>示例输出</strong>
      <pre>{result}</pre>
      <p>{example.takeaway}</p>
    </div>}
    <footer>
      <button onClick={copy}>复制可运行示例</button>
      <button onClick={download}>下载 .py</button>
      <span role="status">{status}</span>
    </footer>
    {full&&<textarea className="py-copy" aria-label="本机可运行的示例" ref={snippet} readOnly value={downloadable}/>}
  </div>;
}
