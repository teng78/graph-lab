import { componentCount, degree, withoutEdges, withoutVertices, type Graph } from '../../core/graph';
import { runBlocks, runEdgeConnectivity, runVertexConnectivity } from '../../core/algorithms/connectivity';
import { runHamiltonian } from '../../core/algorithms/cycles';
import { runMaxMatching } from '../../core/algorithms/matching';
import { bowtie, graph, ids, edgeIds, ring, show, pairsOf, square, type LabCase, type Frame, type Position } from './models';

const line:Position[]=[[36,102],[124,102],[212,102],[300,102]];
const tetra:Position[]=[[40,166],[166,28],[292,166],[166,112]];
function complete(n:number) {
  const key=[...'12345'].slice(0,n);
  const pairs=key.flatMap((x,i)=>key.slice(i+1).map(y=>x+y));
  return graph(key.join(''),n===1?[[168,100]]:n===4?tetra:ring(n),pairs.join(' '));
}
const allPairs:LabCase={
  choices:['一个点','两个点','四个人','五个人','四人缺一边'],
  build(k){
    const n=[1,2,4,5,4][k];
    const g=k===4?withoutEdges(complete(n),['14']):complete(n);
    const count=g.edges.length;
    const ds=ids(g).map(x=>degree(g,x));
    const twin=ids(g).filter((_,i)=>ds.indexOf(ds[i])!==ds.lastIndexOf(ds[i]));
    const m=runMaxMatching(g).result;
    const tags=Object.fromEntries(ids(g).map((v,i)=>[v,'度 '+ds[i]]));
    const frames:Frame[]=[
      {graph:g,active:0,title:n===1?'只有自己，走零步':'列出每对不同的点',watch:`n = ${n}，m = ${count}，最多 ${n*(n-1)/2} 条边`,marked:edgeIds(g),
        why:'第一人可与余下 n−1 人握手，第二人再与剩下 n−2 人握手。逐人排除已经记过的点对，总数是 n(n−1)/2。'},
      {graph:g,active:1,tags,marked:twin,title:new Set(ds).size===1?'所有点的度相同，这是正则图':'少一条边，两个端点的度各减一',
        watch:`度数和 ${ds.reduce((s,x)=>s+x,0)} = 2 × ${count}   ·   奇度点 ${ds.filter(x=>x%2).length} 个`,
        why:n===1?'度为零，既是零正则图，也是完全图。': '度只能落在 0 到 n−1。孤立点与认识所有人的人不可能同时存在，所以 n 个点最多占 n−1 种度数，必有重复。'},
      {graph:g,active:2,marked:m.matching,accent:ids(g).filter(v=>!m.matched.includes(v)),title:'改成每人只握一次手',
        watch:`最大匹配 ${m.size} 对  ·  最多 ⌊${n}/2⌋ = ${Math.floor(n/2)} 对`,
        why:'每一对占用两人，粗线选中后不再借用它的端点。人数为奇数时，至少有一人只能轮空。'},
    ];
    return {code:['每个无序点对最多一条边','看度数和与重复的度','删去共用端点的选择'],frames};
  },
};
const rename:LabCase={
  choices:['四点路','四点圈','完全图','四点星'],
  build(k){
    const g=[graph('1234',line,'12 23 34'), graph('1234',square,'12 23 34 41'),complete(4),
      graph('1234',[[167,105],[49,159],[167,29],[285,159]],'12 13 14')][k];
    const original=ids(g);
    const renamed=['2','4','1','3'];
    function present(a:string,b:string) {return Number(g.edges.some(e=>(e.u===a&&e.v===b)||(e.v===a&&e.u===b)));}
    function grid(order:string[]) {return order.map(a=>order.map(b=>present(a,b)));}
    const adj=grid(original);
    let count=0;
    const visit=(order:string[])=>{
      if(order.length===original.length){if(JSON.stringify(grid(order))===JSON.stringify(adj))count++;return;}
      for(const x of original)if(!order.includes(x))visit([...order,x]);
    };
    visit([]);
    const h={...g,vertices:g.vertices.map((v,i)=>({...v,label:renamed[i]}))};
    const inverse=original.map(x=>original[renamed.indexOf(x)]);
    const data=grid(inverse);
    const table=(caption:string,headers:string[],mat:number[][],i:number)=>({caption,headers,data:mat,highlight:headers.map((_,j):[number,number]=>[i,j])});
    return {code:['记住点 1 的邻点','只改顶点标签','按新标签重排行与列','数保持原矩阵的置换'],frames:[
      {graph:g,active:0,accent:['1'],title:'锁定原来的点 1',watch:'按 1、2、3、4 排列',table:table('原矩阵',original,adj,0),
        why:'亮色行记录这个点接向谁，亮色点的名字马上要改成 2。观察它的位置和相连的边。'},
      {graph:h,active:1,accent:['1'],title:'给同一个点换名字',watch:'1 → 2，2 → 4，3 → 1，4 → 3',table:table('先保留原顺序，只改行列名',renamed,adj,0),
        why:'把同一顶点的行名和列名一起替换。矩阵里的 0、1 此时还没移动，图里的所有连线也原样保留。'},
      {graph:h,active:2,accent:['1'],title:'把行和列一起排回升序',watch:'原先的 1 现在排在第 2 位',table:table('新矩阵',original,data,1),
        why:'顶点改名对应行和列同步置换。矩阵的外观可能改变，邻接关系在新旧编号间一一对应，这就给出了一个同构。'},
      {graph:g,active:3,title:`24 种排列中有 ${count} 个自同构`,watch:`保持邻接矩阵不变的排列数  ${count}`,
        why:'依次试四个点的全部排列。恒等排列必定通过。完全图任意改名都通过，四点路则只有原序与倒序两种。',table:table('与原矩阵逐格比较',original,adj,0)},
    ]};
  },
};
const subgraph:LabCase={
  choices:['留一条边','按点导出','全不选'],
  build(k){
    const g=graph('1234',square,'12 23 34 41 13');
    const keep=k===2?[]:k===1?['12','23']:['12'];
    const chosen=k===2?[]:['1','2','3'];
    const span=withoutEdges(g,edgeIds(g).filter(x=>!keep.includes(x)));
    const edge=withoutVertices(span,ids(span).filter(v=>degree(span,v)===0));
    const vertex=withoutVertices(g,ids(g).filter(v=>!chosen.includes(v)));
    return {code:['在原图上挑边或点','只删边，点全留','只保留这些边及端点','点选好后补齐内部边'],frames:[
      {graph:g,active:0,marked:keep,third:chosen,title:'原图有 4 点 5 边',watch:`选边 ${pairsOf(keep)}  ·  选点 ${show(chosen)}`,
        why:'粗线是挑出的边，紫色是另一次挑出的点。两种选择分别决定怎样删除，试着预测哪些对象会留到下一步。'},
      {graph:span,active:1,title:'生成子图保留所有顶点',watch:`4 点 ${span.edges.length} 边  ·  共 2⁵ 种选择`,
        why:'每条边各有保留、移除两种选择。就算把边全部关闭，所有顶点仍然保留。',marked:edgeIds(span)},
      {graph:edge,active:2,title:'边导出时，落单的点也一起移走',watch:`${ids(edge).length} 点 ${edge.edges.length} 边`,
        why:'只留下选中边真正碰到的点。空选择时画布上没有点，此时得到零图。若约定只数非零图，就要排除这一个选择。',marked:edgeIds(edge)},
      {graph:vertex,active:3,title:'点导出不能漏掉内部的边',watch:`${ids(vertex).length} 点 ${vertex.edges.length} 边  ·  全部点集有 2⁴ 种`,
        why:'只要两个端点都在所选点集中，它们之间原有的边就必须出现。若选择 1、2、3，边 1–3 也得画回来。',third:ids(vertex)},
    ]};
  },
};

const bipartite:LabCase={
  choices:['1 对 5','2 对 4','3 对 3','两侧各一条边'],
  build(k){
    const left=k===3?2:k+1, right=k===3?2:6-left;
    const a=[...'ABC'].slice(0,left), b=[...'12345'].slice(0,right);
    const bank=(arr:string[],x:number):Position[]=>arr.map((_,i)=>[x,arr.length===1?100:22+156*i/(arr.length-1)]);
    const places=[...bank(a,53),...bank(b,283)];
    const bases=k===3?'AB 12':'';
    const cross=a.flatMap(x=>b.map(y=>x+y));
    const g=graph([...a,...b].join(''),places,bases);
    const h=graph([...a,...b].join(''),places,[...cross,bases].join(' '));
    const match=runMaxMatching(h).result;
    const full=runHamiltonian(h,{cycle:true}).result.exists;
    return {code:['先把两张图做和','补齐跨侧的边，得到联','每人只留一名搭档','能否轮流走遍点并回到起点'],frames:[
      {graph:g,active:0,marked:a,third:b,title:'先并排摆好，保留各自的边',watch:`左侧 ${left} 点，右侧 ${right} 点，跨侧 0 条边`,why:'两侧的名字互不相同。和只合并点集和边集，不自动连通两侧。'},
      {graph:h,active:1,marked:a,third:b,title:k===3?'两侧各有内部边，联后成为完全图':'这张联图恰为完全二分图',watch:`新增 ${left} × ${right} = ${cross.length} 条跨侧边，共 ${h.edges.length} 条边`,
        why:k===3?'两条内部边都在，另外加四条跨边。联必连通，但仍有内部边时不一定二分。':'同侧两点借对岸任何一点中转。保持总人数为 6，两岸人数越接近，能够安排的跨组比赛越多。'},
      {graph:h,active:2,marked:match.matching,accent:ids(h).filter(x=>!match.matched.includes(x)),title:'同轮比赛不能重复派人',watch:`最大匹配 ${match.size} 对  ·  轮空 ${ids(h).length-2*match.size} 人`,
        why:k===3?'这里除了跨侧配对，还能各自内部配对。':'每对占用两岸各一人，较小的一侧先用完。只有两侧等大才可能人人参赛。'},
      {graph:h,active:3,title:full?'能够经过每个点恰好一次再返回':'无法轮流走完所有点再返回',watch:`哈密尔顿圈  ${full?'存在':'不存在'}`,
        why:k===3?'完全图中还可以走同侧边。切换到 3 对 3，看只靠跨组边能否闭合。':'每一步都要换岸，回到出发点时两岸使用的顶点数相同。两岸各至少两人且等大时，可以按左右交替的顺序绕一圈。',marked:full?runHamiltonian(h,{cycle:true}).result.edgeSequence:[],third:full?[]:b},
    ]};
  },
};

const cutStudy:LabCase={
  choices:['单点','单边','四点路','完全图 K₄','断开两段','共点双环'],
  build(k){
    const g=[complete(1),complete(2),graph('1234',line,'12 23 34'),complete(4),graph('1234',line,'12 34'),bowtie()][k];
    const v=runVertexConnectivity(g,{method:'brute'}).result;
    const e=runEdgeConnectivity(g,{method:'brute'}).result;
    const vd=v.cut??[],ed=e.cut??[];
    const nv=withoutVertices(g,vd), ne=withoutEdges(g,ed);
    const br=runBlocks(g).result;
    const isolated=ids(g).filter(x=>degree(g,x)===0);
    const low=Math.min(...ids(g).map(x=>degree(g,x)));
    const degenerate=k===0||k===4;
    return {code:['原图有几个块','标记最少要删的点','真的删掉这些点','改成只删边','比较两种连通度'],frames:[
      {graph:g,active:0,accent:br.cutVertices,marked:br.blocks[0]?.edges,third:br.blocks[1]?.edges,title:'先分清分支和块',
        watch:`分支 ${componentCount(g)}  ·  块 ${br.blocks.length+isolated.length}  ·  割点 ${show(br.cutVertices)}`,
        why:isolated.length?'孤立点单独成为平凡块。它自己连通，内部也没有割点。':'不同块可以共用一个割点，不能共用一条边。这里把前两个有边的块分别加粗和标成紫色，割边自己也成块。'},
      {graph:g,active:1,accent:vd,title:degenerate?'已不连通或只剩单点':'先看将要移走的点',watch:`点连通度 κ = ${v.kappa}  ·  选点 ${show(vd)}`,
        why:degenerate?'不需要任何删除，约定连通度为零。':v.trivial?'完全图留两个以上顶点总有边，必须删到只剩一个点。':'由小到大枚举删除集合，找到第一个会让分支增加的集合。最少的个数确定，具体删法可能有多种。'},
      {graph:nv,active:2,title:v.trivial?'留一个点也满足连通度的退化条件':'把相连的边也随点一同移走',watch:`还剩 ${ids(nv).length} 个点  ·  ${componentCount(nv)} 个分支`,
        why:v.trivial?'删点没有让分支增多，所以这不叫点割集。定义点连通度时还允许把图删成平凡图。':'普通点割集要求删后增加分支数。特别检查原图是否已经不连通。'},
      {graph:ne,active:3,title:'恢复全部顶点，只断开边',watch:`删边 ${pairsOf(ed)}  ·  余图 ${componentCount(ne)} 个分支`,
        why:degenerate?'原图已断开或平凡。边连通度也按零计算。':'仍按删除条数由少到多检查。两个圈共用一个点时，移走公共点很容易，单断一条边却总能绕行。'},
      {graph:g,active:4,title:'两种最小删除代价和最小度',watch:`κ = ${v.kappa} ≤ κ′ = ${e.lambda} ≤ δ = ${low}`,
        why:'删去最小度顶点所关联的全部边可以孤立它。切换共点双环，观察点连通度为何可以严格小于边连通度。',accent:ed,marked:vd},
    ]};
  },
};
export const concepts:Record<string,LabCase>={allPairs,rename,subgraph,bipartite,cutStudy};
