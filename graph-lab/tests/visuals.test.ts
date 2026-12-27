import { describe, expect, it } from 'vitest';
import { degree, type Graph } from '../src/core/graph';
import { runMaxFlow } from '../src/core/algorithms/flow';
import { isPlanar } from '../src/core/algorithms/planarity';
import { isMatching, isEdgeDominatingSet } from '../src/core/algorithms/sets';
import { isStronglyConnected } from '../src/core/algorithms/directed';
import { runEuler } from '../src/core/algorithms/cycles';
import { isProperVertexColoring, isProperEdgeColoring } from '../src/core/algorithms/coloring';
import { allDemos } from '../src/ui/visuals/catalogue';
import { flowGraph } from '../src/ui/visuals/routing';
import { ids, edgeIds, type Frame } from '../src/ui/visuals/models';

function closeToLine({graph:g,routes}:Frame) {
  const failures:string[]=[];
  for (const e of g.edges) {
    // 自环与重边用曲线绘制。其他边以直线段或自定义折线段绘制。
    if(e.u===e.v || g.edges.some(t=>t!==e&&(
      t.u===e.u&&t.v===e.v||t.u===e.v&&t.v===e.u)))continue;
    const line = [
      g.vertices.find(v=>v.id===e.u)!,
      ...(routes?.[e.id]??[]).map(([x,y])=>({x,y})),
      g.vertices.find(v=>v.id===e.v)!,
    ];
    for (let i=1;i<line.length;i++) {
      const a=line[i-1], b=line[i], dx=b.x-a.x, dy=b.y-a.y;
      for(const v of g.vertices) {
        if(v.id===e.u || v.id===e.v)continue;
        const t=Math.max(0, Math.min(1, ((v.x-a.x)*dx+(v.y-a.y)*dy)/(dx*dx+dy*dy)));
        if(Math.hypot(v.x-(a.x+t*dx),v.y-(a.y+t*dy))<16)failures.push(v.id+' 压住 '+e.id);
      }
    }
  }
  return failures;
}

const run=(name:string,choice=0)=>allDemos[name].build(choice).frames;
const end=(name:string,choice=0)=>run(name,choice).at(-1)!;

describe('小图初始状态、步骤和数据的一致性', () => {
  it('彼得森图十章串讲的端点、里程、换乘和支配滑块均用真实图核查',()=>{
    const slide=(k:number,n:number)=>allDemos.journey.build(k,undefined,n).frames[2];
    for(let n=0;n<=10;n++) {
      expect(slide(0,n).watch).toContain('= '+(3*n)+' 个端点');
    }
    const h=slide(1,0).graph, tour=runEuler(h).result;
    expect(h.edges).toHaveLength(20);
    expect(h.vertices.every(v=>degree(h,v.id)===4)).toBe(true);
    expect(tour.vertexSequence.at(-1)).toBe(tour.vertexSequence[0]);
    expect(tour.sequence.slice().sort()).toEqual(edgeIds(h).sort());
    for(let t=0;t<=20;t++){
      const f=slide(1,t);
      expect(f.marked).toEqual(tour.sequence.slice(0,t));
      expect(f.accent![0]).toBe(tour.vertexSequence[t]);
      if(t){
        const e=h.edges.find(x=>x.id===f.accent![1])!;
        expect([e.u,e.v].sort()).toEqual(tour.vertexSequence.slice(t-1,t+1).sort());
      }
    }
    expect(slide(1,20).watch).toContain('15 条不同街道，重复 5 段');
    for(let n=0;n<=5;n++){
      const f=slide(2,n);
      expect(isStronglyConnected(f.graph)).toBe(0<n&&n<5);
      expect(f.accent).toHaveLength(n);
    }
    for(let n=0;n<=3;n++){
      const f=slide(3,n);
      expect(isEdgeDominatingSet(f.graph,f.marked!.slice(0,n)).ok).toBe(n===3);
      expect(f.accent).toHaveLength(15-5*n);
    }
  });
  it.each(Object.keys(allDemos))('%s 每个情形的每一帧都可以单独打开', (name) => {
    const model=allDemos[name];
    expect(model.choices.length).toBeGreaterThan(0);
    expect(new Set(model.choices).size).toBe(model.choices.length);
    for(const [k,label] of model.choices.entries()) {
      const {frames,code}=model.build(k);
      expect(frames.length).toBeGreaterThan(1);
      for (const [i,f] of frames.entries()) {
        const where=name+' '+label+' 第 '+(i+1)+' 步';
        const g=f.graph;
        expect(f.title&&f.why&&(model.geometry||f.watch)&&code[f.active],where).toBeTruthy();
        expect(JSON.stringify(f),where).not.toMatch(/undefined|NaN/);
        const v=ids(g), e=edgeIds(g), keys=new Set([...v,...e]);
        expect(keys.size,where).toBe(v.length+e.length);
        expect(g.edges.every(b=>v.includes(b.u)&&v.includes(b.v)),where).toBe(true);
        expect(g.vertices.every(a=>a.x>=14 && a.x<=322 && a.y>=14 && a.y<=186 &&
          g.vertices.every(b=>b===a||Math.hypot(a.x-b.x,a.y-b.y)>=30)),where).toBe(true);
        expect(closeToLine(f),where).toEqual([]);
        const marked=[...f.marked??[],...f.accent??[],...f.third??[],...Object.keys(f.tags??{})];
        expect(marked.filter(id=>!keys.has(id)),where).toEqual([]);
        expect([...f.reversed??[],...Object.keys(f.routes??{})].filter(id=>!e.includes(id)),where).toEqual([]);
        for(const r of f.regions??[])expect([...r.polygon].every(id=>v.includes(id)),where).toBe(true);
        const t=f.table;
        if(t) {
          expect(t.data.length,where).toBe((t.rowNames??t.headers).length);
          expect(t.data.every(row=>row.length===t.headers.length),where).toBe(true);
          for(const [a,b] of t.highlight??[])expect(t.data[a]?.[b],where).toBeDefined();
        }
      }
    }
  });
});

describe('以图解中的具体例子验证易错结论', () => {
  it('滑动直达费用时，4 分处两条路并列最优', () => {
    for(let time=1;time<=12;time++){
      const f=allDemos['6.1'].build(0,undefined,time).frames.at(-1)!;
      expect(f.title).toContain(String(Math.min(time,4))+' 分钟');
      expect(f.watch.includes('并列')).toBe(time===4);
      if(time!==4)expect(f.marked).toEqual(time<4?['AC']:['AB','BC']);
    }
  });

  it('图 7.7 的一对原弧可同时通过撤回和正送增广，最终能分成五份路径流', () => {
    const change=run('flowProof');
    expect(change[1].watch).toContain('4、5、3、4');
    expect(change[3].tags?.['13']).toBe('0/3');
    expect(change[4].tags?.['31']).toBe('1/3');
    expect(change[5].tags?.['12']).toBe('3/3');
    expect(change.at(-1)!.tags).toEqual(end('flowProof',3).tags);
    expect(run('flowProof',1).filter(f=>f.active===2).map(f=>f.graph.edges.reduce((s,e)=>s+e.w,0))).toEqual([34,34]);
    for(const f of run('flowProof',3)) {
      for(const v of ['1','2','3','4']) {
        const net=f.graph.edges.reduce((s,e)=>s+Number(f.tags![e.id].split('/')[0])*(Number(e.u===v)-Number(e.v===v)),0);
        expect(net).toBe(0);
      }
    }
  });

  it('所有容量预设下，改变增广路只改变轮数。分货只改变内部流量。', () => {
    for(let n=1;n<=8;n++){
      for(const k of [0,1]){
        const f=allDemos.pathChoice.build(k,undefined,n).frames;
        expect(f).toHaveLength(2+(k===0?2*n:2));
        expect(f.at(-1)!.title).toContain('最大值 '+2*n);
        expect(f.at(-1)!.tags?.ab).toBe('0/1');
      }
    }
    for(let ratio=0;ratio<=100;ratio+=10){
      const t=allDemos.pathChoice.build(3,undefined,ratio).frames.at(-1)!.tags!;
      expect(t.xt).toBe('1/1');
      expect(t.sa).toBe(t.ax);
      expect(t.sb).toBe(t.bx);
      expect(parseFloat(t.sa)+parseFloat(t.sb)).toBeCloseTo(1);
    }
  });

  it('四点圈的两条最短路与三步可达性必须分开计数', () => {
    const a=run('powers');
    expect(a.slice(0,3).map(f=>f.table!.data[0][2])).toEqual([0,2,0]);
    expect(a[3].table!.data[0][2]).toBe(2);
    expect(end('powers',3).table!.data[0][2]).toBe(0);
  });

  it('同一张彼得森图的遍历、连通度与圈长', () => {
    const g=end('petersen').graph;
    expect(ids(g)).toHaveLength(10);
    expect(g.edges).toHaveLength(15);
    expect(ids(g).every(v=>degree(g,v)===3)).toBe(true);
    expect(end('petersen',1).watch).toContain('第 2 层');
    expect(end('petersen',4).watch).toMatch(/半径 2.*直径 2/);
    expect(end('petersen',5).watch).toContain('5、6、8、9');
    expect(isPlanar(g)).toBe(false);
  });

  it('根的第一棵子树最后出栈，补上绕行边后两块合为一块', () => {
    for(const k of [0,1,2]) {
      const frames=run('4.1',k);
      const popped=frames.filter(f=>f.active===2||f.active===3);
      expect(popped).toHaveLength(k===2?1:2);
      expect(popped.flatMap(f=>f.accent!).sort()).toEqual(edgeIds(frames[0].graph).sort());
      expect(frames.at(-1)!.watch).toContain('栈 []');
    }
  });

  it('花换出口，展开后的完美匹配仍覆盖八个点', () => {
    for(const k of [0,1]) {
      const f=end('blossom',k);
      const m=(f.marked??[]).filter(e=>edgeIds(f.graph).includes(e));
      expect(m).toHaveLength(4);
      expect(isMatching(f.graph,m).ok).toBe(true);
    }
  });

  it('近邻法换起点会改变费用，精确最优值不变', () => {
    for(const [k,cost] of [20,18,16].entries())expect(end('nearest',k).watch).toContain('近邻 '+cost+' ÷ 最优 16');
    for(const k of [0,1,2]) {
      const [tour,sum,ratio,opt,bound]=end('approx',k).watch.match(/\d+(?:\.\d+)?/g)!.map(Number);
      expect(tour).toBeLessThanOrEqual(sum);
      expect(sum).toBeLessThanOrEqual(bound);
      expect(bound).toBe(ratio*opt);
      expect(ratio).toBe(1.5);
    }
  });

  it('流网络中反向弧退回旧流后，下一条弧重新领取完整额度', () => {
    for(const k of [0,2]) {
      const r=k===0?1:2;
      const run=runMaxFlow(flowGraph(k),'s','t');
      const i=run.steps.findIndex(s=>s.kind==='refund');
      expect(i).toBeGreaterThan(0);
      expect(run.steps.slice(i-1,i+3).map(s=>s.codeLine)).toEqual([7,8,4,10]);
      expect(run.steps[i+1].title).toBe('A→2 重新取 r′′ = '+r);
      expect(run.result.maxFlow).toBe(2*r);
      expect(run.result.minCut.capacity).toBe(2*r);
      expect(end('7.5',k).tags).toMatchObject({A1:'0/'+r,A2:r+'/'+r,B1:r+'/'+r});
    }
    expect(runMaxFlow(flowGraph(1),'s','t').steps.some(s=>s.kind==='refund')).toBe(false);
  });

  it('点独立集与补集的点覆盖条件，对每一种选法同步成立或失败', () => {
    const d=allDemos.invert;
    for(const k of [0,1,2,3,4]) {
      const vertices=ids(run('invert',k)[0].graph);
      for(let mask=0;mask<2**vertices.length;mask++) {
        const selected=vertices.filter((_,i)=>mask&(1<<i));
        const [f,h]=d.build(k,selected).frames;
        const ok=f.graph.edges.every(e=>!selected.includes(e.u)||!selected.includes(e.v));
        expect(!f.accent!.length).toBe(ok);
        expect(h.title.includes('构成一份点覆盖')).toBe(ok);
        expect(h.third!.sort()).toEqual(vertices.filter(v=>!selected.includes(v)).sort());
      }
    }
    expect(end('greedyDom').watch).toContain('贪心 {1、6、7、8}  ·  精确最优 {1、2}');
  });

  it('单循环赛每轮是匹配，全部轮次不重不漏', () => {
    for(const [k,m] of [15,10,9].entries()) {
      const rounds=run('league',k).slice(0,-1);
      expect(rounds.every(f=>isMatching(f.graph,f.marked!).ok)).toBe(true);
      const matches=rounds.flatMap(f=>f.marked!);
      expect(matches).toHaveLength(m);
      expect(new Set(matches).size).toBe(m);
    }
  });

  it('彼得森图点染色三色、边染色四色，分色后逐条检查', () => {
    const colors=(f:Frame,keys:string[])=>Object.fromEntries(keys.map(v=>[v,
      f.marked?.includes(v)?1:f.third?.includes(v)?2:f.accent?.includes(v)?3:4]));
    const vertex=end('petersenMore',1),edge=end('petersenMore',2);
    const vc=colors(vertex,ids(vertex.graph)),ec=colors(edge,edgeIds(edge.graph));
    expect(new Set(Object.values(vc)).size).toBe(3);
    expect(new Set(Object.values(ec)).size).toBe(4);
    expect(isProperVertexColoring(vertex.graph,vc).ok).toBe(true);
    expect(isProperEdgeColoring(edge.graph,ec).ok).toBe(true);
  });

  it('三棱柱的两个不相邻邻点先同色，最后一个点仍有可用颜色', () => {
    const f=end('palette',3);
    expect(f.tags).toEqual({'1':'色3','2':'色1','3':'色2','4':'色1','5':'色2','6':'色3'});
    for(const k of [0,1,2,3,4]){
      const f=end('palette',k);
      const colors=Object.fromEntries(ids(f.graph).map(v=>[v,Number(f.tags![v].slice(1))]));
      expect(isProperVertexColoring(f.graph,colors).ok).toBe(true);
    }
  });

  it('两种收缩序列各留一份完整的不可平面证据', () => {
    const g=end('petersenMore',3).graph,h=end('petersenMore',4).graph;
    const pairs=(g:Graph)=>new Set(g.edges.map(e=>[e.u,e.v].sort().join('')));
    expect(pairs(g)).toEqual(new Set('12 13 14 15 23 24 25 34 35 45'.split(' ')));
    expect(pairs(h)).toEqual(new Set('14 15 16 24 25 26 34 35 36'.split(' ')));
    expect(isPlanar(g)||isPlanar(h)).toBe(false);
  });

  it('两条悬边同侧或异侧，对偶自环要落在正确的面上', () => {
    for(const [k,[outer,inner]] of [[7,3],[5,5]].entries()){
      const d=end('dual',k).graph;
      const val=(name:string)=>degree(d,d.vertices.find(v=>v.label===name)!.id);
      expect([val('外'),val('内')]).toEqual([outer,inner]);
    }
  });
});
