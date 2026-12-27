import type { Graph } from '../../core/graph';
import { graph, edgeIds, type Frame, type LabCase, type Model, type Position } from './models';

type Flow = Record<string,number>;
const title = (g:Graph,f:Flow) => Object.fromEntries(g.edges.map(e=>[e.id,(f[e.id]??0)+'/'+e.w]));
const total = (g:Graph,f:Flow) => g.edges.reduce((s,e)=>s+(e.u==='s'?f[e.id]??0:0),0);
const town = () => graph('s1234t',[[21,100],[110,33],[226,33],[110,167],[226,167],[315,100]],
  's1 s3 13 31 12 21 34 42 2t 4t',true,[2,4,3,3,3,3,2,4,4,6]);
const start:Flow={s1:2,'13':2,'34':2,'4t':2};
const full:Flow={s1:2,s3:3,'31':1,'12':3,'34':2,'2t':3,'4t':2};
const journey=['s3','31','12','2t'];
function residual(g:Graph,f:Flow):Graph {
  // 同向的空位与反向已送流量合并，给出教材定义的 r(u,v)。
  const caps:Flow={};
  for (const e of g.edges) {
    const value=f[e.id]??0;
    const a=e.u+e.v, b=e.v+e.u;
    caps[a]=(caps[a]??0)+e.w-value;
    caps[b]=(caps[b]??0)+value;
  }
  return {...g,edges:Object.entries(caps).filter(([,w])=>w>0).map(([id,w])=>({u:id[0],v:id[1],id,w}))};
}
const showResidual=(g:Graph)=>({graph:g,tags:Object.fromEntries(g.edges.map(e=>[e.id,String(e.w)]))});
const cut=['12','34'];
const whyCut='从源侧 {s,1,3} 向右只剩 1→2 和 3→4 两个出口，容量 3 + 2。两条都满载，反向 2→1 没有回流，达到上界。';

function change():Model {
  const g=town(), r=residual(g,start);
  const amounts=journey.map(id=>r.edges.find(e=>e.id===id)!.w);
  const delta=Math.min(...amounts);
  const cancel=Math.min(delta,start['13']);
  const current={...start};
  const frames:Frame[]=[
    {graph:g,active:0,tags:title(g,start),marked:['s1','13','34','4t'],title:'图 7.7(a) 沿折线先送 2',
      watch:'标签为流量 / 容量　·　已送 '+total(g,start),why:'从 s 到 1 已经满了。别被这条满载弧挡住，看看从 3 能不能把 1 原先送出的货接过来。'},
    {...showResidual(r),active:1,marked:journey,title:'图 7.8(a) 改看能调整多少',
      watch:'s → 3 → 1 → 2 → t　余量 '+amounts.join('、')+'　瓶颈 '+delta,
      why:'此帧只标剩余容量。3→1 有 3 格正向空位，还能撤回 1→3 的 2 格旧货，所以剩余容量是 5。整条路最窄的 1→2 只剩 3。'},
  ];
  current.s3=delta;
  frames.push({graph:g,active:2,marked:['s3'],tags:title(g,current),title:'第一段 s→3 直接增加 3',
    watch:'整条路 r = 3，本段先取 r′′ = 3',why:'回到原图看各弧的账。这里逐段显示改动，途中先不查守恒，整条路都更新后才是一份可行流。'});
  current['13']-=cancel;
  frames.push({graph:g,active:3,accent:['13'],tags:title(g,current),title:'第二段先撤 1→3 的旧流 2',
    watch:`本段还要送 r′′ = ${delta} − ${cancel} = ${delta-cancel}`,why:'取消对面的两车，净效果等于自己向前开了两车。把这一段的剩余额度减到 1，整条路的增量 r 仍是 3。'});
  current['31']=delta-cancel;
  frames.push({graph:g,active:4,marked:['31'],tags:title(g,current),title:'再沿 3→1 实送 1',
    watch:'这对弧的净运输量从 −2 变为 +1，净增加 3',why:'把相反的两笔账一起看，撤 2、送 1 已经凑齐这段的增量 3。现在轮到下一段，重新领取 r。'});
  current['12']=delta;
  frames.push({graph:g,active:2,marked:['12'],tags:title(g,current),title:'第三段 1→2 仍然增加 3',
    watch:'重取 r′′ = r = 3　·　不能沿用上一段的 1',why:'这是算法 7.4 的勘误要点。顶点 1 收到源点的 2 和 3 送来的 1，一共必须送出 3。若只增 1，货物会滞留在 1。'});
  current['2t']=delta;
  frames.push({graph:g,active:4,marked:['2t'],tags:title(g,current),title:'第四段送到 t，得到图 7.7(b)',
    watch:`流值 ${total(g,start)} + ${delta} = ${total(g,current)}　·　守恒恢复`,
    why:'在顶点 3，收到 3，给 1 一份、给 4 两份。顶点 2、4 分别向终点送去 3、2。每个中转点都对得上。'});
  const after=residual(g,current), seen=new Set(['s']);
  for(const v of seen)for(const e of after.edges)if(e.u===v)seen.add(e.v);
  frames.push({...showResidual(after),active:5,marked:[...seen],title:'图 7.8(b) 中再也走不到 t',
    watch:'从 s 能到 {'+[...seen].join(', ')+'}，没有 t',why:'剩余网络只保留正余量的弧。现在能从 s 到 3、从 3 到 1，走完这三点也找不到向右的出口。'});
  frames.push({graph:g,active:5,marked:[...seen],accent:cut,tags:title(g,current),title:'送出 5，关口也只容许 5',
    watch:'最大流值 = 最小割容量 = 5',why:whyCut});
  return {code:['读当前流 f','找增广路，求瓶颈 r','每段重取 r′′ ← r','先撤反向旧流，扣掉已用量','用余量增加正向流','回到剩余网络验证割'],frames};
}

function counts():Model{
  const g=town();
  const frames:Frame[]=[];
  for(const [i,f] of [start,full].entries()){
    const r=residual(g,f);
    const sum=r.edges.reduce((s,e)=>s+e.w,0);
    const pair=['13','31'].map(id=>r.edges.find(e=>e.id===id)?.w??0);
    frames.push({graph:g,tags:title(g,f),active:0,marked:['13','31'],title:`图 7.7(${i?'b':'a'}) 先看原来的一对弧`,
      watch:`1→3 运 ${f['13']??0}，3→1 运 ${f['31']??0}，容量各 3`,why:'一段货运出去，正向能再送的就少一份，反向可以撤销的就多一份。把两笔账分别写在同一对端点的两个方向上。'});
    frames.push({...showResidual(r),active:1,marked:['13','31'],title:'两方向的剩余权相加仍是 6',
      watch:`r(1,3) + r(3,1) = ${pair[0]} + ${pair[1]} = 6`,why:'3 减去本方向流量，再加上反向流量。两式相加，流量项全部相消。没有原弧的方向也要算，容量按 0 处理。'});
    frames.push({...showResidual(r),active:2,marked:edgeIds(r),title:'对每一对端点相加，原容量总和不变',
      watch:`正余量弧 ${r.edges.length} 条，剩余权合计 ${sum}，原容量合计 ${g.edges.reduce((s,e)=>s+e.w,0)}`,
      why:i?'两幅剩余网络的弧数和方向可以变化，总权却相同。总权没有说明哪些弧能拼成一条 s 到 t 的路。':'流值从 2 提到 5 后，剩余容量的总和会不会少 3？继续看图 (b)。'});
  }
  return {code:['读两方向的旧流','互换方向，累加剩余权','把全部端点对加起来'],frames};
}

function tickets():Model {
  const g=town();
  const f:Flow={};
  const frames:Frame[]=[];
  for(const [i,path] of ['s12t','s12t','s312t','s34t','s34t'].entries()){
    const route=[...path].slice(1).map((v,j)=>path[j]+v);
    for(const id of route)f[id]=(f[id]??0)+1;
    frames.push({graph:g,marked:route,tags:title(g,f),active:i<2?0:i<3?1:2,
      title:`第 ${i+1} 张票沿 ${[...path].join(' → ')}`,
      watch:`已叠加 ${i+1} 份　·　1→2 上共 ${f['12']} 份`,
      why:i===2?'第三张票从另一条路来到 1，与前两张共用后半程。共用没关系，三张票加起来刚好等于 1→2 的容量。':'这张票经过的每条弧都加 1。每个中间站都多收 1、多送 1，所以叠加后仍守恒。'});
  }
  frames.push({graph:g,marked:['s','1','3'],accent:cut,tags:title(g,f),active:3,title:'原网络中的整数最大流',
    watch:'2 + 1 + 2 = 5 张单位票　·　图 7.7(b)',why:whyCut+' 倒着想，分解一般整数流时还可能剩循环流，把循环去掉不改变源汇净流量。'});
  return {code:['经 1、2，叠两张','经 3、1、2，叠一张','经 3、4，叠两张','核对总量、容量和守恒'],frames};
}

const diamond:Position[]=[[27,100],[168,31],[168,169],[309,100]];
function slow(direct:boolean, rational:boolean,n=3):Model {
  const g=graph('sabt',diamond,rational?'sa at sb bt':'sa at sb bt ab',true,rational?[3,3,4,4]:[n,n,n,n,1]);
  const f:Flow={};
  const frames:Frame[]=[{graph:g,active:0,tags:title(g,f),title:rational?'把 1/2 与 2/3 同时乘以 6':'上下两条路各能送 '+n,
    watch:rational?'新单位是 1/6，容量变成 3 与 4':'图中间的小桥每次只能通过 1',
    why:rational?'在新刻度上，所有容量和初始流量都是整数。每次用正瓶颈增广，至少前进一个小格。':direct?'这次优先选两段就到的路线，不绕小桥。':'故意让每轮都经过中间的小桥。它这次被用满，下一次如何再次经过它？'}];
  const paths=rational||direct?['sat','sbt']:Array.from({length:2*n},(_,i)=>i%2?'sbat':'sabt');
  for(const [i,p] of paths.entries()){
    const route=[...p].slice(1).map((x,j)=>p[j]+x);
    const r=residual(g,f);
    const amount=Math.min(...route.map(id=>r.edges.find(e=>e.id===id)!.w));
    const reverse=route.includes('ba');
    for(const e of route){
      if(e==='ba')f.ab-=amount;
      else f[e]=(f[e]??0)+amount;
    }
    frames.push({graph:g,active:reverse?2:1,tags:title(g,f),marked:route.filter(e=>e!=='ba'),accent:reverse?['ab']:[],reversed:reverse?['ab']:[],
      title:`第 ${i+1} 轮　${[...p].join(' → ')} → 增加 ${amount}`,watch:`当前流值 ${total(g,f)}${rational?' 个小格':''}`,
      why:reverse?'橙色虚线 b→a 是残量弧。这一轮把 a→b 的旧流撤回，下一轮又可以沿正向送 1。':
        direct||rational?'沿这条两段路一次送满，上下通道互不占用对方的容量。':'横跨 a→b 一次只送 1，虽然前后两段还能容纳更多，整条路也只能增加 1。'});
  }
  frames.push({graph:g,active:3,tags:title(g,f),accent:['sa','sb'],title:rational?'换回原刻度，最大流是 7/6':`${paths.length} 轮送到最大值 ${2*n}`,
    watch:rational?'每轮至少增加 1/6，7 轮是上界，此处只需 2 轮':`割 {s} 的容量 ${n} + ${n} = ${2*n}`,
    why:rational?'有限条弧的有理数容量一定能找到公分母。正的增广量有统一下界，而总流值有上界，所以不可能无限增广。':`相同容量下，每次过桥要走 ${2*n} 轮，两条直路只要 2 轮。这里只比较任意选路，完整实验中的 BFS 会优先取最短路。`});
  return {code:['从零流开始','沿正向路送货',...(direct||rational?['此例不用撤回']:['沿反向残量弧撤回']),'用源点的割核对上界'],frames};
}

function crossing():Model{
  const g=graph('sabt',[[27,100],[112,100],[224,100],[309,100]],'sa ab ba bt',true,[5,5,5,5]);
  const tags=title(g,{sa:3,ab:4,ba:1,bt:3});
  const frames:Frame[]=[
    {graph:g,active:0,tags,marked:['s','a','sa'],title:'把 s 和 a 圈成一个仓库',watch:'S = {s,a}　·　T = {b,t}',
      why:'s 发给 a 的 3 既是仓库内部的出账又是入账。把两本账相加，这一笔抵消。'},
    {graph:g,active:1,tags,marked:['ab'],accent:['ba'],title:'真正过界的两笔要带上方向',watch:'向外 4，回来 1，净送 4 − 1 = 3',
      why:'如果只把向外的数相加，回来的那 1 就会被误算作已经送达。源点实际只发了 3，汇点也只收到 3。'},
    {graph:g,active:2,tags,marked:['s','a'],accent:['ab'],title:'割的容量只计向外的运力',watch:'上界 5 − 当前净流 3 = 空位 1 + 回流 1',
      why:'达到割容量要让所有出界弧都满、所有回流都为零。注意守恒用净流，计算容量上界用正向容量，两者任务不同。'},
  ];
  return {code:['把 S 内各点净流出相加','消掉内部项，扣回流','与向外容量比较'],frames};
}

function split(share=50):Model {
  const g=graph('sabxt',[[27,100],[115,37],[115,163],[212,100],[308,100]],'sa sb ax bx xt',true);
  const tags=(value:number)=>title(g,{sa:value,sb:1-value,ax:value,bx:1-value,xt:1});
  const a=share/100, b=(100-share)/100;
  const chosen={sa:a,sb:b,ax:a,bx:b,xt:1};
  return {code:['只用上路','只用下路','拖动滑块，让两路分担','检查唯一出口 x→t'],frames:[
    {graph:g,active:0,marked:['sa','ax','xt'],tags:tags(1),title:'一单位都走 a',watch:'s → a → x → t，流值 1',
      why:'全部边的容量都是 1，走上路已经占满终点前的最后一条弧。换一条路还能保持最大吗？'},
    {graph:g,active:1,marked:['sb','bx','xt'],tags:tags(0),title:'整批改走 b',watch:'s → b → x → t，流值仍为 1',
      why:'a、b 各自收支平衡，x 仍是进 1 出 1。这两份不同的可行流已经说明最大流不一定唯一。'},
    {graph:g,active:2,tags:title(g,chosen),marked:['sa','ax'],third:['sb','bx'],title:'拖动上方滑块重新分货',
      watch:`上路 ${a}，下路 ${b}，合计 1`,why:'滑块按 10% 一格取样。实际允许任意实数比例，上路多送多少，下路就少送多少，守恒和容量条件始终满足。'},
    {graph:g,active:3,tags:title(g,chosen),accent:['xt'],title:'无论内部怎样分，出口只能过 1',
      watch:'S = {s,a,b,x}　·　割容量 1，流值 1',why:'所有路线到 x 之后都要挤过同一个出口。它给出共同上界，每种分法都能达到。唯一的是最大值。'},
  ]};
}

export const flowCases:Record<string,LabCase>={
  flowProof:{
    choices:['先撤 2 再送 1','剩余权总和','跨界净流','分成五张票'],
    build:k=>k===0?change():k===1?counts():k===2?crossing():tickets(),
  },
  pathChoice:{
    choices:['每次过桥','两路直达','有理容量','同值不同流'],
    slider:k=>k===3?{label:'上路分货比例',value:50,min:0,max:100,step:10,suffix:'%',seek:2}:
      k===2?undefined:{label:'每条直路的容量',value:3,min:1,max:8},
    build:(k,_,n)=>k===3?split(n):slow(k===1,k===2,n),
  },
};
