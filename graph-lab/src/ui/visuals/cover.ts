import { degree, type Graph } from '../../core/graph';
import { runMaxMatching, runMaximalMatching } from '../../core/algorithms/matching';
import { maxIndependentSet, minVertexCover, minDominatingSet, edgeDominationNumber, isEdgeCover,
  isIndependentSet, isVertexCover, runGreedyIndependentSet, runGreedyVertexCover, runGreedyDominatingSet } from '../../core/algorithms/sets';
import { petersenGraph } from './connections';
import { graph, ids, edgeIds, ring, show, pairsOf, square, triangle, type Frame, type LabCase, type Position } from './models';

const line: Position[]=[[33,100],[123,100],[213,100],[303,100]];
const graphs=[
  ()=>graph('1234',line,'12 23 34'),
  ()=>graph('123',triangle,'12 23 31'),
  ()=>graph('12345',[[167,100],...square],'12 13 14 15'),
  ()=>graph('1234',line,'12 23'),
  petersenGraph,
];
const names=['四点路','三角形','四叶星','加孤立点','彼得森图'];
const list=(s:string[])=>s.length?'{'+show(s).replaceAll('X','10')+'}':'∅';
const edges=(s:string[])=>s.length?'{'+pairsOf(s).replaceAll('X','10')+'}':'∅';
const rest=(g:Graph,s:string[])=>ids(g).filter(v=>!s.includes(v));

const invert:LabCase={
  choices:names, pick:{action:'set',target:'vertex',prompt:'点击顶点改变集合 I，绿色为 I，紫色为其余顶点。找找会让两项检查同时失败的边。'},
  build(k,selection){
    const g=graphs[k]();
    const best=maxIndependentSet(g);
    const chosen=selection??best;
    const other=rest(g,chosen);
    const left=isIndependentSet(g,chosen);
    const right=isVertexCover(g,other);
    const fail=left.conflictEdges??[];
    const common={graph:g,marked:chosen,third:other,accent:fail};
    return {code:['查 I 内部有没有边','改看余下顶点能否盖住每条边','独立集最大时，补集最小'],selection:chosen,frames:[
      {...common,active:0,title:left.ok?'没有一条边两头都在 I':'两端同为绿色，独立性失败',watch:'I = '+list(chosen),
        why:left.ok?'现在边的两个端点中，至少有一个没有被选入 I。下一步只观察紫色的点。':'橙色虚线的两个端点都在 I 里。保持选法不变，点下一步，看看这条边在补集里出了什么问题。'},
      {...common,active:1,title:right.ok?'其余顶点恰好构成一份点覆盖':'同一条边的两端都没被紫色选中',watch:'V ∖ I = '+list(other),
        why:'一条边两端都在 I，等价于这条边没有任何端点在 V ∖ I。两种检查面对的是同一批坏边。这里只翻转顶点的入选状态，原图的边完全不动。'},
      {graph:g,active:2,title:'用这张图的精确最优解核对',marked:best,third:rest(g,best),
        watch:`α + β = ${best.length} + ${minVertexCover(g).length} = ${ids(g).length}`,
        why:`小图穷举得到最大独立集 ${list(best)}，其余 ${list(rest(g,best))} 是对应的最小点覆盖。如果还可以少盖一个点，补集就能多独立一个点。`},
    ]};
  },
};
function compare(g:Graph):Frame[] {
  const match=runMaxMatching(g).result;
  const cover=[...match.matching];
  const free=ids(g).filter(x=>!match.matched.includes(x));
  for(const x of free) {
    const e=g.edges.find(e=>e.u===x||e.v===x);
    if(e)cover.push(e.id);
  }
  const isolated=free.filter(v=>degree(g,v)===0);
  const covered=isEdgeCover(g,cover);
  const independent=maxIndependentSet(g);
  const vertices=rest(g,independent);
  const watch=`最大匹配 ${match.size}  ·  最小点覆盖 ${vertices.length}  ·  最大点独立集 ${independent.length}`;
  return [
    {graph:g,active:0,marked:match.matching,accent:free,title:'先让尽可能多的点两两结伴',watch:'最大匹配  '+edges(match.matching),
      why:free.length?'橙色点还没配到。它们不可能相邻，否则加入那一条边就能使匹配更大。':'匹配已经把所有点配成对，也是一份不再需要补边的边覆盖。'},
    {graph:g,active:1,marked:match.matching,third:cover.filter(e=>!match.matching.includes(e)),accent:isolated,
      title:covered.ok?'每名落单者各补一条，得到最小边覆盖':'连一条可补的边都没有',
      watch:covered.ok?`α′ + β′ = ${match.size} + ${cover.length} = ${ids(g).length}`:'孤立点 '+list(isolated)+' 阻止了边覆盖',
      why:covered.ok?'原有匹配的一条边可照顾两人，剩余每人各花一条。选多少条边取决于最初能让多少对人共用一条边。':'点覆盖仍可行，因为孤立点没有要覆盖的边。边覆盖要求每个点都碰到选中的边，孤立点使它无法实现。'},
    {graph:g,active:2,marked:[...match.matching,...vertices],third:independent,title:'改用点去覆盖边',watch,
      why:`任何点覆盖都须从每对搭档中至少选一人。绿色点 ${list(vertices)} 是最小点覆盖。${vertices.length===match.size?'这张图上人数恰等于最大匹配数。':'即使只需一人照顾一对，其他边也可能需要额外的人。'}`},
    {graph:g,active:3,marked:minDominatingSet(g),title:'再问没有入选的人是否有人照顾',watch:`最小点支配 ${minDominatingSet(g).length}  ·  最小边支配 ${edgeDominationNumber(g)}`,
      why:'绿色点是一组最小点支配集。点支配只查每个未入选的点是否紧邻入选者，点覆盖要逐条检查边。切换三角形或四叶星，看看两个最小值能差多少。'},
  ];
}
const duality:LabCase={choices:names,build(k){
  return {code:['找最大匹配','给未配对的点补边','比较最大匹配与最小点覆盖','和支配数对照'],frames:compare(graphs[k]())};
}};
const doubleStar=()=>graph('12345678',[[118,100],[218,100],[34,36],[34,100],[34,164],[302,36],[302,100],[302,164]],'12 13 14 15 26 27 28');
function greedy(k:number,dom:boolean) {
  const g=[doubleStar,()=>graph('123456',ring(6),'12 23 34 45 56 61'),graphs[2]][k]();
  const run=(dom?runGreedyDominatingSet:runGreedyIndependentSet)(g);
  const exact=dom?minDominatingSet(g):maxIndependentSet(g);
  const frames:Frame[]=[];
  for(const step of run.steps){
    if(step.kind!=='select'&&step.kind!=='remove')continue;
    const pre=step.kind==='select';
    const name=step.state?.vars?.[3]?.value??'';
    const chosen=ids(g).filter(x=>step.vertexMarks?.[x]?.includes('matched'));
    const available=ids(g).filter(x=>!chosen.includes(x)&&!step.vertexMarks?.[x]?.includes('removed'));
    const deleted=ids(g).filter(x=>!chosen.includes(x)&&!available.includes(x));
    frames.push({graph:g,active:pre?0:1,title:step.title,marked:chosen,third:deleted,accent:pre?[name]:[],
      tags:Object.fromEntries(deleted.map(x=>[x,'移出'])),watch:`已选 ${list(chosen)}  ·  候选 ${list(available)}`,
      why:pre?(dom?'只在剩余点中挑残余度最大的点，连同它的邻点一起从候选中划去。':'先选残余度最小的点，避免一次排除太多其他选择。')
        :(dom?'紫色点已经有人照顾，也同时失去了被选作服务点的机会。再看剩余顶点之间还有哪些边。':'以后只从剩余顶点里挑，谁也不会和已经入选的点相邻。')});
  }
  frames.push({graph:g,active:2,title:run.result.size===exact.length?'这次贪心也达到了最优值':'有更省的选择，为什么错过了',
    watch:`贪心 ${list(run.result.set)}  ·  精确最优 ${list(exact)}`,marked:exact,
    why:dom&&k===0?'第一轮删掉了另一个中心，余下三个叶子只能分别入选。若同时保留两个中心，只需选 2 个点，贪心却选了 4 个。':
      '图上标的是一组最优解。用小图穷举作参照，能检查这一次贪心得失。一次取到最优不保证别的图也能做到。'});
  return {code:[dom?'找残余度最大的候选':'找残余度最小的候选','选入并移去闭邻域','与精确解比较'],frames};
}
const greedyIS:LabCase={choices:['双星树','六点圈','四叶星'],build:k=>greedy(k,false)};
const greedyDom:LabCase={choices:['双星树','六点圈','四叶星'],build:k=>greedy(k,true)};

const maximal:LabCase={
  choices:['四点路','四叶星','三角形','双星树'],
  build(k){
    const g=[graphs[0],graphs[2],graphs[1],doubleStar][k]();
    const m=runMaximalMatching(g).result;
    const c=runGreedyVertexCover(g).result;
    const opt=minVertexCover(g);
    const d=edgeDominationNumber(g);
    const frames:Frame[]=[];
    const chosen:string[]=[];
    for(const e of m.considered){
      const pick=m.matching.includes(e);
      if(pick)chosen.push(e);
      frames.push({graph:g,active:0,title:pick?'两个端点都空闲，加入这条边':'共享了端点，跳过这条边',
        watch:`已选 ${edges(chosen)}  ·  正在查 ${edges([e])}`,marked:[...chosen],accent:[e],
        why:'顺序扫描时，过去被占用的端点不会再变空闲。扫描完以后，未选边必与某条已选边相接。'});
    }
    frames.push({graph:g,active:1,marked:m.matching,title:'不能再加边，已经支配了所有边',
      watch:`极大匹配 ${m.size}  ·  最小边支配 ${d}`,why:'每条未选边都碰到了匹配的端点。反过来，一条支配边的两端至多能分别碰到两条匹配边，所以这份匹配至多是最少支配边数的两倍。'});
    frames.push({graph:g,active:2,marked:[...c.set,...m.matching],title:'把每条匹配边的两个端点都收进来',
      watch:`C = ${list(c.set)}  ·  |C| = ${c.size}`,why:'每次做并集，早先加入的端点必须保留。若还有边两头都不在 C，就能把这条边继续加入匹配，和极大性矛盾。'});
    frames.push({graph:g,active:3,marked:opt,third:m.matching,title:'最少要从每一对里挑一名',
      watch:`已选 ${c.size} 个点，最少 ${opt.length} 个，比例 ${Number((c.size/opt.length).toFixed(2))}`,
      why:'绿色是精确算出的一组最小点覆盖。任意覆盖至少要为每条匹配边选一个端点，而算法每条取两个。星形图上能看到 2 倍的界确实能取到。'});
    return {code:['扫描边，保留不冲突的','检查边支配','C ← C ∪ {u, v}','看 2 倍从何而来'],frames};
  },
};

export const coverCases:Record<string,LabCase>={ invert,duality,greedyIS,greedyDom,maximal };
