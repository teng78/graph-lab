import { componentCount, components, degree, withoutVertices } from '../../core/graph';
import { runBlocks, runMinEdgeCut, runMinVertexCut } from '../../core/algorithms/connectivity';
import { runHamiltonian } from '../../core/algorithms/cycles';
import { bowtie, edgeIds, graph, ids, ring, show, pairsOf, type LabCase, type Position } from './models';

const line=(n:number):Position[]=>Array.from({length:n},(_,i)=>[n===1?168:27+282*i/(n-1),100]);
const leaves:LabCase={
  choices:['拉成一条路','围着一个中心'],
  slider:()=>({label:'顶点数 n',min:2,max:8,value:6}),
  build(k,_,n=6) {
    const v=[...'12345678'].slice(0,n);
    const pairs=v.slice(1).map((x,i)=>(k?'1':v[i])+x);
    const g=graph(v.join(''),k&&n>2?[[168,100],...ring(n-1,130,74)]:line(n),pairs.join(' '));
    const ends=v.filter(x=>degree(g,x)===1),inner=v.filter(x=>!ends.includes(x));
    const extra=inner.reduce((s,x)=>s+degree(g,x)-2,0);
    return {code:['先数度为 1 的点','把所有度数减去 2','比较两种极端画法'],frames:[
      {graph:g,active:0,marked:ends,title:`叶子是 ${show(ends)}`,watch:`n = ${n}，叶子 ${ends.length} 片`,
        why:n===2?'两点树只有一条边，两端都是叶子。这个特例不能套用 n−1 作为上界。':k?'每条边都从中心出发。其他点各接一条边，全是叶子。':'沿路走，内部一点一进一出，恰好只有两端各接一条边。'},
      {graph:g,active:1,accent:inner,marked:ends,title:'把普通中转站的度 2 当作基准',
        watch:`Σ(d − 2) = ${2*g.edges.length} − ${2*n} = −2，分叉贡献 +${extra}`,
        why:'树有 n−1 条边，握手定理给出度数总和 2(n−1)。每片叶子比基准少 1，度为 2 的点抵消，每个更大的分叉则要靠额外的叶子平衡。'},
      {graph:g,active:2,marked:ends,title:`叶子数 L = 2 + ${extra} = ${ends.length}`,
        watch:n===2?'两点树最少和最多都是 2 片':`下界 2，上界 n−1 = ${n-1}`,
        why:'把滑块拖到 2 再拖回。至少三个点的树总有一个非叶子，星形树达到上界。路把分叉全部消掉，达到下界。'},
    ]};
  },
};

const forcedGraph=()=>graph('1234567',[[168,118],[22,179],[314,179],[168,21],[168,68],[241,149],[95,149]],'23 34 42 15 54 16 63 17 72');
// 思考题 3.51 的七点图一共 126 个非空真子集，首次打开时逐个验证。
function checkAll(){
  const g=forcedGraph();
  let total=0,bad=0;
  const v=ids(g);
  for(let mask=1;mask<2**v.length-1;mask++){
    const s=v.filter((_,i)=>mask&(1<<i));
    total++;
    if(componentCount(withoutVertices(g,s))>s.length)bad++;
  }
  return {total,bad,cycle:runHamiltonian(g,{cycle:true}).result.exists};
}
let verification:ReturnType<typeof checkAll>|undefined;
const forced:LabCase={
  choices:['移走 1、4','移走三臂中点','只移走中心'],
  pick:{target:'vertex',action:'set',prompt:'点顶点改变要移走的集合 S。再点一次放回，前两步的橙色点表示移走。'},
  build(k,s) {
    const g=forcedGraph(), selected=s??[['1','4'],['5','6','7'],['1']][k];
    const remain=withoutVertices(g,selected);
    const parts=components(remain), size=selected.length;
    const checked=verification??(verification=checkAll());
    const valid=size>0&&size<7;
    const arms=['15','54','16','63','17','72'];
    return {code:['自选非空真子集 S','隐藏所选点的关联边，数剩余分支','枚举 126 种删法','另查 5、6、7 强迫选中的边'],selection:selected,frames:[
      {graph:g,active:0,accent:selected,title:valid?'先猜移走它们后会留下几块':'定理只检查非空真子集',
        watch:`S = {${selected.join('、')}}　·　选中 ${size} 个点`,why:'假如有哈密尔顿圈，拿走 k 个点，圈至多断成 k 段。原图还有额外的边，只会把这些段接起来。'},
      {graph:{...remain,vertices:g.vertices},active:1,accent:selected,marked:edgeIds(remain),
        title:valid?`剩余 ${parts.length} 个分支 ≤ 删去的 ${size} 个点`:'换一种删法再检验',
        watch:parts.map(p=>'{'+show(p)+'}').join('　')||'没有留下顶点',
        why:'橙色点只保留位置，方便点回去，不计入分支。检查绿色边连起的区域，别漏掉仍在图中的孤立点。'},
      {graph:g,active:2,accent:selected,title:`穷举 ${checked.total} 种删法，违反条件的有 ${checked.bad} 种`,
        watch:'2⁷ − 2 = 126　·　去掉空集与全集',why:'计算机逐一删点并重数连通分支。没有一种删法能排除哈密尔顿圈。条件全部通过，就一定有大圈吗？'},
      {graph:g,active:3,marked:[...arms,'5','6','7'],accent:['1'],title:checked.cycle?'找到了圈':'没有哈密尔顿圈',
        watch:'三条必选边在 1 会合，圈却只允许用两条',
        why:'恢复原图。5、6、7 的度都是 2，大圈不能漏掉它们的任何一条关联边。这样，大圈在中心就得用三条边。可是圈上每个点恰好接两条边，矛盾。删点条件只够排除一部分图，通过检查仍可能没有大圈。'},
    ]};
  },
};

const incidence:LabCase={
  choices:['共用一个割点','多接一座桥','给两块加旁路'],
  build(k){
    const g=bowtie(k===2?'24':'',k===1);
    if(k===2)g.vertices[2].y=136;
    const result=runBlocks(g).result;
    const blocks=[...result.blocks].sort((a,b)=>Math.min(...a.vertices.map(Number))-Math.min(...b.vertices.map(Number)));
    const letters=[...'ABC'].slice(0,blocks.length);
    const labels=k===0?'A3B':k===1?'A3B5C':'A';
    const pairs=blocks.flatMap((b,i)=>b.cutVertices.map(v=>letters[i]+v));
    const h=graph(labels,line(labels.length),pairs.join(' '));
    const colors={marked:blocks[0].edges,third:blocks[1]?.edges,accent:blocks[2]?.edges};
    return {code:['把边分给各块','只找被多块共用的点','块和割点改画成树','数树上的边与叶子'],frames:[
      {graph:g,active:0,...colors,title:`原图有 ${blocks.length} 个块`,
        watch:blocks.map((b,i)=>letters[i]+' = {'+show([...b.vertices].sort())+'}').join('　'),
        why:k===2?'加上 2–4 以后，删去 3 还能从左边绕到右边。原来两块并成一块。':'绿色的边属于 A，紫色的边属于 B。每条边恰好属于一块。若有橙色的桥，它自己构成块 C。'},
      {graph:g,active:1,...colors,accent:result.cutVertices,title:'把同一个点的多份成员关系找出来',
        watch:'割点 '+show(result.cutVertices),why:'一个点若只在一块里，把它删掉不会切开其他块。橙色点同时属于至少两个块，恰好是割点。'},
      {graph:h,active:2,marked:letters,accent:result.cutVertices,title:'绿色是块，橙色是原图的割点',
        watch:'归属关系 '+pairsOf(pairs),why:'树上每条边都读成“这个割点属于这个块”。一条归属边不代表原图里新修了一条路。普通顶点不再单独画。'},
      {graph:h,active:3,marked:letters.filter(x=>degree(h,x)===1),title:k===2?'单块只对应一个树点':'叶节点只能是块',
        watch:`树有 ${h.vertices.length} 个点，${h.edges.length} 条边`,
        why:k===2?'没有割点，只有一块。树只有一个点时，不能拿至少两片叶子的结论来套用。':'每个割点都属于多个块，在关联树中的度至少为 2。若沿树能绕成圈，就能绕过圈上所谓的割点，这些块便应合并。'},
    ]};
  },
};

const routes:LabCase={
  choices:['共用中间站','开通 2–4','把中间站拆成闸门'],
  build(k){
    const g=bowtie(k===1?'24':'');
    if(k===1)g.vertices[2].y=136;
    const v=runMinVertexCut(g,'1','5').result,e=runMinEdgeCut(g,'1','5').result;
    const first=['31','53'],second=k===1?['12','24','45']:['12','23','34','45'];
    const split=graph('12ab45',[[30,42],[30,158],[129,100],[207,100],[306,42],[306,158]],'12 1a 2a ab b4 b5 45',true);
    return {code:['固定两个非相邻端点','数互不共边的路','检查是否共用中间站','用最小割核对上界'],frames:[
      {graph:g,active:0,marked:['1','5'],title:'从 1 运到 5，端点可以共用',watch:'先只看能否给两班车安排不同道路',
        why:'每班车可以经过同一个换乘站，但不能两次走同一条边。1 的度只有 2，三班车不可能各走一条不同的出发边。'},
      {graph:g,active:1,marked:first,third:second,title:'两条路没有共用任何边',
        watch:k===1?'1–3–5　与　1–2–4–5':'1–3–5　与　1–2–3–4–5',
        why:'对照实线和点线，已经有两条互不共边的路。只要封一条路，另一条还能走。下一步把限制改为不许共用中间站。'},
      k===2?{graph:split,active:2,accent:['ab','a','b'],tags:{ab:'限 1'},title:'把 3 拆成入口 a 与出口 b',
        watch:'从左到右必过 a→b，至多 1 班',why:'这里画出两条代表路线的行驶方向。把每个中转点拆开，并给站内弧容量 1，就能用第 7 章的流量表达不共用中间站。'}:
        {graph:g,active:2,marked:first,third:second,accent:k===1?[]:['3'],title:k===1?'两班车的中间站也全部错开':'道路没重用，3 号站却要接两班车',
          watch:k===1?'内部点集 {3} 和 {2,4}':'内部点集 {3} 和 {2,3,4}',why:k===1?'多出来的 2–4 绕过了 3。两条路的内部点不相交，所以任删一个中间站，至少一条路仍畅通。':'只停运 3 就堵住了全部左到右的通道。内部点不交的路至多一条，边不交的路却有两条。'},
      {graph:g,active:3,accent:v.cut!,marked:e.cut!,title:'两份割给出恰好的上界',
        watch:`最少封 ${v.size} 个中间站，或停 ${e.size} 条道路`,
        why:`橙色点 ${show(v.cut!)} 是一份最小点割，绿色边 ${pairsOf(e.cut!)} 是一份最小边割。两个实验分开做，正好与两种互不重叠的路线数相等。`},
    ]};
  },
};

export const structureCases:Record<string,LabCase>={leaves,forced,incidence,routes};
