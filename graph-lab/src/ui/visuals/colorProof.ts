import { degree, withoutVertices, type Graph } from '../../core/graph';
import { exactColoring, greedyColoring } from '../../core/algorithms/coloring';
import { edgeIds, graph, ids, ring, show, type Frame, type LabCase, type Model, type Position } from './models';

function paint(g:Graph,colors:Record<string,number>) {
  const c=(n:number)=>ids(g).filter(v=>colors[v]===n);
  return {graph:g,marked:c(1),accent:c(2),third:c(3),
    tags:Object.fromEntries(ids(g).filter(v=>colors[v]).map(v=>[v,'色'+colors[v]]))};
}

const extremal = ():Model => {
  const positions:Position[]=[[49,165],[166,29],[286,165],[166,111]];
  const frames:Frame[]=[];
  for(const [k,pairs] of ['','12 23 34','12 23 34 41 13','12 23 34 41 13 24'].entries()){
    const g=graph('1234',positions,pairs);
    const result=exactColoring(g);
    frames.push({...paint(g,result.colors),active:k,watch:`n = 4，m = ${g.edges.length}，χ = ${result.chi}`,
      title:['四个人之间没有冲突','排成一条路，至少有两人必须分开','三个两两冲突的人要分三班','人人互斥，不能再合班'][k],
      why:['四个孤点可以全用 1。若连一个顶点都没有，约定色数为 0。',
        '有边就不能全同色。沿路交替用两种色，每条边都通过检查。',
        '盯住三角形 1、2、3。顶点 4 不和 2 相邻，还可以借用 2 的色号。',
        '第 4 个点也和前面所有人冲突。每个色类只能容纳一人，四点需四色，正好等于最大度加一。'][k]});
  }
  return {code:['没有边，1 色够用','加到四点路','补出两个三角形','加上最后一条边得到 K₄'],frames};
};

function combine(glue:boolean):Model {
  const g=graph('cabdxy',[[104,100],[34,35],[34,165],[232,100],[302,35],[302,165]],glue?'ca ab bc dx xy yd':'ca ab bc dx xy');
  const frames:Frame[]=[
    {...paint(g,{c:1,a:2,b:3}),active:0,title:'先给左边的三角形分三班',watch:'左侧至少 3 色，已经有一份三色方案',
      why:'只看一个分支或块，原图的合法染色限制到这里也合法。因此整图至少要用各部分中最多的那一份。'},
    {...paint(g,{c:1,a:2,b:3,d:2,x:1,y:glue?3:2}),active:1,title:glue?'准备把 d 和 c 合成一个点':'右边用两种色，直接借左边的编号',
      watch:glue?'c 拿到 1，d 拿到 2':'分支之间无边，max(3, 2) = 3',
      why:glue?'左右两份方案各自都合法，接口的色号却不同。如果只改 d 为色 1，它会和 x 同色。':'右侧没有与左侧冲突的边。左侧用 1、2、3，右侧用 1、2，总共仍然只用了三种颜色。'},
  ];
  if(glue){
    const joint=graph('cabxy',[[168,100],[45,37],[45,163],[291,37],[291,163]],'ca ab bc cx xy yc');
    frames.push({...paint(g,{c:1,a:2,b:3,d:1,x:2,y:3}),active:2,title:'右边整块交换色号 1、2',watch:'接口都用 1，右边的 x 改用 2',
      why:'把右边的 1 号牌全贴成 2 号，2 号全贴成 1 号。换的是两种色的名字，原来不同色的点仍然不同色。'});
    frames.push({...paint(joint,{c:1,a:2,b:3,x:2,y:3}),active:3,title:'把 c 和 d 并到同一个接口',
      watch:'两块共用割点 c，max(3, 3) = 3',why:'一次只接一块。沿第 4 章的块与割点构成的树从根向外，每块只需对齐一个接口。没有额外的跨块边。'});
  } else {
    frames.push({...paint(g,exactColoring(g).colors),active:2,title:'全图精确求解，仍是三色',
      watch:'各分支色数取最大值',why:'换到“在割点拼色”，试试合并成一个接口时，还能否靠重复使用色号来节省颜色。'});
  }
  return {code:glue?['单独染左块','单独染右块','整体置换右块色号','沿割点接回去']:['先染三角形','再染另一个分支','核对色数'],frames};
}

function brooks():Model {
  const g=graph('123456',[[168,18],[24,179],[312,179],[168,82],[111,146],[225,146]],'12 23 31 45 56 64 14 25 36');
  const order=[...'245631'];
  const rest=withoutVertices(g,['2','4']);
  const r=greedyColoring(g,order);
  const frames:Frame[]=[
    {graph:g,active:0,marked:['2','4'],accent:['1','12','14'],title:'先为最后的顶点 1 留出一色',watch:'度都等于 3，2 和 4 不相邻',
      why:'挑两个有共同邻点 1 的不相邻点，给它们同一种颜色。还要检查这两个点暂时拿走后，其他点仍连通。'},
    {graph:rest,active:1,marked:edgeIds(rest),accent:['1'],title:'剩下的是一条路，从 1 做 BFS',
      watch:'访问 1 → 3 → 6 → 5，倒着染 5 → 6 → 3 → 1',why:'按逆序放回，每个非根点至少还有一个未染的父顶点。它的三个邻点最多已有两个拿到色号。'},
  ];
  const colors:Record<string,number>={2:1,4:1};
  frames.push({...paint(g,colors),active:2,title:'让 2、4 同取 1',watch:'顶点 1 的两位邻居共用一个色号',
    why:'这两点互不相邻，可以安全同色。这一步提前为最后的 1 号点省下一个禁用色。'});
  for(const v of order.slice(2)){
    const neighbors=g.edges.filter(e=>e.u===v||e.v===v).map(e=>e.u===v?e.v:e.u);
    const forbidden=[...new Set(neighbors.map(u=>colors[u]).filter(Boolean))].sort();
    colors[v]=r.colors[v];
    frames.push({...paint(g,colors),active:v==='1'?3:2,title:`顶点 ${v} 取色 ${colors[v]}`,
      watch:`已用的邻色 ${show(forbidden)}　·　色号 1、2、3 中选最小可用者`,
      why:v==='1'?'1 号点的三个邻点 2、3、4 分别用 1、2、1。两个 1 只禁用一次，留下色 3。这里演示的是布鲁克斯定理中最后的染色顺序。':'只检查已经取色的邻居。至少有一个邻点排在自己之后，所以三个色号不可能全被占住。'});
  }
  return {code:['选不相邻的 2、4，令 1 收尾','在剩余图中从 1 搜索','先同色，再按 BFS 逆序染','数清 1 号点的禁用色'],frames};
}

function reverseOrder():Model {
  const g=graph('123456',[[168,102],...ring(5,132,75)],'12 13 14 15 16');
  const order=[...'234561'];
  const frames:Frame[]=[];
  for(const [i,v] of order.entries()){
    const left=withoutVertices(g,order.slice(0,i));
    frames.push({graph:left,active:0,accent:[v],title:`这次删掉 ${v}，当前度为 ${degree(left,v)}`,
      watch:`删除次序 ${order.slice(0,i+1).join(' → ')}`,
      why:i===5?'最后只剩中心，它已经没有邻点。现在按删除次序倒着放回来。':'中心最初有五个邻点，仍能找到度为 1 的叶子。删掉顶点时记住仍在图中的邻点，放回时只需避开它们。'});
  }
  const back=order.slice().reverse();
  const r=greedyColoring(g,back);
  for(const [i,v] of back.entries()){
    const restored=withoutVertices(g,back.slice(i+1));
    frames.push({...paint(restored,r.colors),active:i===0?1:2,title:`放回 ${v}，取色 ${r.colors[v]}`,
      watch:`染色次序 ${back.slice(0,i+1).join(' → ')}`,
      why:i===0?'最晚删去的中心最先回场，周围没有已染的点，直接取 1。':i===5?'五片叶子都和中心相邻，彼此没有边。尽管最大度为 5，退化度只有 1，两个色号就够了。':'删它时还在的邻居只有中心。现在避开中心的 1，就可以继续借用色号 2。'});
  }
  return {code:['每轮删一个度 ≤ 1 的点','最后删的中心最先回来','逐片放回叶子，避开邻色'],frames};
}

export const coloringCases:Record<string,LabCase>={
  palette:{
    choices:['从无边到完全图','分支共用色号','在割点拼色','布鲁克斯定理','逆序染星形树'],
    build:k=>k===0?extremal():k<3?combine(k===2):k===3?brooks():reverseOrder(),
  },
};
