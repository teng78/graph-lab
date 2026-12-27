import React from 'react';
import { select } from 'd3-selection';
import { drag } from 'd3-drag';
import type { Graph, Vertex } from '../../core/graph';
import type { Frame, Position } from './models';

function tone(frame:Frame,id:string) {
  return frame.accent?.includes(id) ? 'hot' : frame.third?.includes(id) ? 'third' : frame.marked?.includes(id) ? 'on' : 'rest';
}
function edgeGeometry(a:Vertex,b:Vertex,offset:number,arrow:boolean) {
  if(a.id===b.id){
    const sign=offset===0?(a.y<90?1:-1):Math.sign(offset);
    return { d:`M${a.x-11} ${a.y+sign*10} c-38 ${sign*53} 60 ${sign*53} 22 0`, point: (_t:number):Position=>[a.x,a.y+sign*50] };
  }
  const dx=b.x-a.x, dy=b.y-a.y, len=Math.max(1,Math.hypot(dx,dy));
  const cx=(a.x+b.x)/2 - offset*dy/len, cy=(a.y+b.y)/2 + offset*dx/len;
  const start=Math.atan2(cy-a.y,cx-a.x), end=Math.atan2(cy-b.y,cx-b.x);
  const endR=arrow?18:14;
  const p0=[a.x+14*Math.cos(start),a.y+14*Math.sin(start)];
  const p1=[b.x+endR*Math.cos(end),b.y+endR*Math.sin(end)];
  const point=(t:number):Position=>[
    (1-t)**2*p0[0]+2*t*(1-t)*cx+t*t*p1[0],
    (1-t)**2*p0[1]+2*t*(1-t)*cy+t*t*p1[1],
  ];
  return {d:`M${p0[0]} ${p0[1]} Q${cx} ${cy} ${p1[0]} ${p1[1]}`, point};
}
const labelWidth=(text:string)=>10 + Array.from(text).reduce((s,c)=>s+(c.charCodeAt(0)>255?11:6.6),0);
function Label({x,y,text}:{x:number;y:number;text:string}) {
  const w = labelWidth(text);
  const cx = Math.min(335-w/2,Math.max(w/2+1,x));
  const cy = Math.min(189,Math.max(11,y));
  return <g className="mini-label"><rect x={cx-w/2} y={cy-9} width={w} height={18} rx={4}/><text x={cx} y={cy}>{text}</text></g>;
}

export function Diagram({graph:g,frame,move,fixed,selectTarget,pick,selection}:{
  graph:Graph; frame:Frame; move:(id:string,x:number,y:number)=>void; fixed:boolean;
  selectTarget?:'vertex'|'edge'; pick?:(id:string)=>void; selection?:string[];
}) {
  const svg=React.useRef<SVGSVGElement>(null);
  const token = React.useId().replace(/:/g,'');
  const byId = new Map(g.vertices.map(v=>[v.id,v]));
  const handlers=React.useRef({move,g});
  React.useLayoutEffect(()=>{ handlers.current={move,g}; });
  const names = g.vertices.map(v=>v.id).join(',');
  React.useEffect(()=>{
    const root=svg.current;
    if(!root || fixed) return;
    const nodes = select(root).selectAll<SVGGElement,Vertex>('.mini-node')
      .data(handlers.current.g.vertices);
    const gesture = drag<SVGGElement,Vertex,Vertex>()
      .container(()=>root)
      .clickDistance(4)
      .subject((_,v)=>handlers.current.g.vertices.find(x=>x.id===v.id)!)
      .on('drag',(event,v)=>handlers.current.move(v.id,event.x,event.y));
    nodes.call(gesture);
    return ()=>{ nodes.on('.drag',null); };
  },[names,fixed]);
  // 让流量、权值随边移动。边交叉时把标签沿曲线错开，避免两条弧共用一个读数。
  const paths=g.edges.map(e=>{
    const reverse = frame.reversed?.includes(e.id);
    const a=byId.get(reverse ? e.v:e.u)!, b=byId.get(reverse ? e.u:e.v)!;
    const group=g.edges.filter(o=>(o.u===e.u&&o.v===e.v)||(o.v===e.u&&o.u===e.v));
    const index=group.findIndex(o=>o.id===e.id);
    const offset=(index-(group.length-1)/2)*(group.length>2?26:38)*(a.id<b.id?1:-1);
    const curve=edgeGeometry(a,b,offset,g.directed);
    const bends=frame.routes?.[e.id];
    if(bends?.length) curve.d='M'+a.x+' '+a.y+' '+bends.map(([x,y])=>'L'+x+' '+y).join(' ')+' L'+b.x+' '+b.y;
    return { ...curve, id:e.id, color:tone(frame,e.id) };
  });
  const used=g.vertices.map(v=>({x:v.x,y:v.y,w:33,h:33}));
  const samples=paths.flatMap(p=>Array.from({length:29},(_,i)=>({id:p.id,pos:p.point(i/28)})));
  function place(id:string,text:string,options:Position[]) {
    const w=labelWidth(text);
    let score=Infinity, best=options[0];
    for(const [px,py] of options){
      // 先限制在画布内，避免评分后才移位，碰到下方的顶点。
      const x=Math.min(335-w/2,Math.max(w/2+1,px));
      const y=Math.min(189,Math.max(11,py));
      const overlaps=used.filter(r=>Math.abs(x-r.x)<(w+r.w)/2+1&&Math.abs(y-r.y)<10+r.h/2);
      const hidden=samples.filter(s=>s.id!==id&&Math.abs(x-s.pos[0])<w/2+2&&Math.abs(y-s.pos[1])<11);
      const cost=overlaps.length*100+hidden.length+(x!==px||y!==py?10:0);
      if(cost<score){best=[x,y];score=cost;}
      if(cost===0)break;
    }
    used.push({x:best[0],y:best[1],w,h:18});
    return <Label key={id} x={best[0]} y={best[1]} text={text}/>;
  }
  const labels=paths.map(p=>{
    const text=frame.tags?.[p.id];
    return text && place(p.id,text,[.5,.4,.6,.3,.7,.23,.77].map(p.point));
  });
  const activate = (id:string)=>(event:React.KeyboardEvent)=>{
    if (event.key !== ' ' && event.key !== 'Enter') return;
    event.preventDefault();
    event.stopPropagation();
    pick?.(id);
  };
  return <svg ref={svg} viewBox="0 0 336 200" role={fixed ? 'img' : 'group'}
    className="mini-figure" aria-label={frame.title+'。'+(fixed?'':'拖动顶点或按方向键调整位置。')}>
    <desc>{g.edges.map(e=>byId.get(e.u)!.label+(g.directed?' 到 ':' 与 ')+byId.get(e.v)!.label).join('，')}</desc>
    <defs>
      {g.directed && ['on','rest','third','hot'].map(c=><marker key={c} id={token+c} viewBox="0 0 10 10" orient="auto"
        markerWidth={9} markerHeight={9} markerUnits="userSpaceOnUse" refX="9" refY="5">
        <path className={'mini-tip '+c} d="M0,0L10,5L0,10Z"/>
      </marker>)}
    </defs>
    {frame.regions?.map(({polygon,label,x,y})=><g key={label}>
      {polygon && <polygon className={label==='甲'?'face-a':'face-b'} points={[...polygon].map(k=>byId.get(k)!.x+','+byId.get(k)!.y).join(' ')}/>}
      <text x={x} y={y}>{label}</text>
    </g>)}
    {paths.map(p=><path key={p.id} className={'mini-edge '+p.color} d={p.d} markerEnd={g.directed ? 'url(#'+token+p.color+')':undefined}/>)}
    {selectTarget==='edge' && paths.map((p,i)=>{
      const e=g.edges[i];
      const [cx,cy]=p.point(.5);
      return <g key={'select-'+p.id} className="pick-edge" role="button" tabIndex={0}
        aria-label={'边 '+byId.get(e.u)!.label+'–'+byId.get(e.v)!.label} aria-pressed={!!selection?.includes(p.id)}
        onKeyDown={activate(p.id)} onClick={()=>pick?.(p.id)}>
        <path d={p.d}/>
        {/* 水平或竖直线段的布局框有一边为 0。中点另设触控区，给键盘焦点留出可见边界。 */}
        <circle cx={cx} cy={cy} r={18} fill="transparent" stroke="none"/>
      </g>;
    })}
    {labels}
    {g.vertices.map(v=>{
      const tag=frame.tags?.[v.id];
      // 自环优先放在靠近画布中心的一侧，标签放到另一侧。
      const loop = g.edges.some(e=>e.u===v.id&&e.v===v.id);
      const dy=loop ? (v.y<90?-28:28) : v.y>161 ? -28:28;
      const dx=tag ? 19+labelWidth(tag)/2 : 0;
      return <React.Fragment key={v.id}>
        <g className={'mini-node '+tone(frame,v.id)+(fixed?' fixed':'')} transform={`translate(${v.x},${v.y})`}
          role={selectTarget==='vertex'?'button':'group'} aria-label={`顶点 ${v.label}${tag?', '+tag:''}`} tabIndex={fixed ? undefined:0}
          onClick={selectTarget==='vertex'?()=>pick?.(v.id):undefined}
          aria-pressed={selectTarget==='vertex'?!!selection?.includes(v.id):undefined}
          onKeyDown={event=>{
            if(selectTarget==='vertex') activate(v.id)(event);
            const delta:Record<string,Position>={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]};
            const dir=delta[event.key];
            if(fixed||!dir) return;
            event.preventDefault();
            event.stopPropagation();
            const amount=event.shiftKey?20:6;
            move(v.id,v.x+amount*dir[0],v.y+amount*dir[1]);
          }}>
          <circle className="touch-zone" r={21}/><circle className="dot" r={14.5}/>
          <text>{v.label}</text>
        </g>
        {tag && place(v.id,tag,[[v.x,v.y+dy],[v.x,v.y-dy],[v.x-dx,v.y],[v.x+dx,v.y],
          [v.x-22,v.y+dy],[v.x+22,v.y+dy],[v.x-22,v.y-dy],[v.x+22,v.y-dy],
          [v.x-dx,v.y+16],[v.x+dx,v.y+16],[v.x-dx,v.y-16],[v.x+dx,v.y-16]])}
      </React.Fragment>;
    })}
  </svg>;
}
