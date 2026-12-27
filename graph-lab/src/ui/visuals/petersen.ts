import { degree, relabel, type Graph } from '../../core/graph';
import { isProperEdgeColoring } from '../../core/algorithms/coloring';
import { petersenGraph } from './connections';
import { graph, ids, ring, type Frame, type LabCase, type Model } from './models';

const outer = ['12','23','34','45','51'];
const inner = ['68','8X','X7','79','96'];
const spokes = ['16','27','38','49','5X'];
const label = (s:string) => s.replaceAll('X','10');

function oneStroke(): Model {
  const g = petersenGraph();
  const odd = ids(g).filter(v=>degree(g,v)%2);
  return {
    code:['在 1 处给一进一出配对','给每个奇点留一个端口','一条迹只有两个端点位置'],
    frames:[
      {graph:g,active:0,marked:['51','12'],accent:['16','1'],title:'从 5 进、向 2 出，第三条边怎么办',
        watch:'1 号点的度为 3，剩余端口 1 个',
        why:'把每次路过想成一双筷子，一条进边配一条出边。度为奇数时必有落单的边，只能把这点留给起点或终点。'},
      {graph:g,active:1,marked:[...outer,...inner],accent:spokes,title:'内外两圈都配好后，仍有五条辐条',
        watch:'五根辐条的两端一共有 '+odd.length+' 个落单的端口',
        why:'你也可以把辐条先配给圈边。但每个点始终是三条边，换配法改变不了余数。'},
      {graph:g,active:2,marked:outer,accent:odd,title:'即使允许起终点不同，也不够用',
        watch:odd.length+' 个奇点 > 2 个端点位置',
        why:'一条开迹至多消化两个奇点，闭迹要求全偶。图中十个点全是奇点，所以两种一笔画都办不到。'},
    ],
  };
}

function vertexPaint(): Model {
  const g=petersenGraph();
  const groups=[['1','3','7'],['2','4','6','X'],['5','8','9']];
  const color=(v:string)=>groups.findIndex(group=>group.includes(v))+1;
  const bad=g.edges.filter(e=>color(e.u)===color(e.v));
  const painted={graph:g,marked:groups[0],third:groups[1],accent:groups[2]};
  return {
    code:['在外圈交替用两色','给 5 加第三色','沿五角星检查内圈','最后检查每根辐条'],
    frames:[
      {graph:g,active:0,marked:['1','3','5'],third:['2','4'],accent:['51'],title:'第五步回到了同色的 1',
        watch:'1、3、5 同色，但 5–1 是边',why:'沿绿色与紫色交替走，奇数次换色后不可能回到起始颜色。外圈已经给出三色下界。'},
      {graph:g,active:1,marked:['1','3'],third:['2','4'],accent:['5'],title:'让 5 单独用第三色',
        watch:'外圈按编号读　1、2、1、2、3',why:'绿色代表 1，紫色代表 2，橙色代表 3。每个内点暂时只排除对应外点的颜色。'},
      {...painted,active:2,marked:[...groups[0],...inner],title:'内部按真实边序走一遍',
        watch:'6 → 8 → 10 → 7 → 9 → 6，色号 2、3、2、1、3、2',
        why:'8、9 都是橙色，仔细看五角星的连线，两者互不相邻。线在纸面上交叉的位置也不算顶点。'},
      {...painted,active:3,marked:[...groups[0],...spokes],title:'三组同色点都是独立集',
        watch:'检查 '+g.edges.length+' 条边，冲突 '+bad.length+' 条',
        why:'1、3、7 一组，2、4、6、10 一组，5、8、9 一组。三色做得到，两色做不到。换到“边染色”，同一张图的答案会变。'},
    ],
  };
}

function edgePaint(): Model {
  const g=petersenGraph();
  const first=[outer[0],outer[2],inner[0],inner[2]];
  const second=[outer[1],outer[3],inner[1],inner[3]];
  const third=[outer[4],inner[4]];
  const colors=Object.fromEntries([first,second,third,spokes].flatMap((a,k)=>a.map(e=>[e,k+1])));
  const good=isProperEdgeColoring(g,colors).ok;
  // 留下两对内外点，分别核对外圈与内星上是否有配对边。
  let possible=0;
  for (let i=0;i<5;i++) for(let j=0;j<i;j++){
    if([0,1].every(k=>g.edges.some(e=>[e.u,e.v].includes(spokes[i][k])&&[e.u,e.v].includes(spokes[j][k]))))possible++;
  }
  return {
    code:['三色假设 ⇒ 每一色都是完美匹配','每一色占用奇数根辐条','试着给剩下两对点配对','逐个检查全部 10 种选择','先染两个圈，再染全部辐条'],
    frames:[
      {graph:g,active:0,marked:spokes,title:'三种颜色意味着人人每天都有一场比赛',
        watch:'每点度 3，每一色必须配齐十个人',
        why:'绿色五根辐条示范了一份完美匹配。若全图三色就够，要能把 15 条边拆成三份互不重叠的完美匹配。'},
      {graph:g,active:1,accent:outer,marked:spokes,title:'盯住外圈的五个人',
        watch:'5 − 辐条数为偶数，所以三色只能分成 3 + 1 + 1',
        why:'当天在外圈内部比赛的人总是成双，跨圈的人便是奇数。五根辐条要分给三天，有一天必须用三根。'},
      {graph:g,active:2,marked:spokes.slice(0,3),third:['4','5','45'],accent:['9','X'],title:'假设这一天用了前三根',
        watch:'4 和 5 可以配，9 和 10 之间却没有边',
        why:'外圈余下的两人要相邻，内圈与他们对应的两人也要相邻。留出另外两根辐条，能两边兼顾吗？'},
      {graph:g,active:3,marked:outer,third:inner,title:'相差 1 和相差 2 永远对不上',
        watch:'枚举十种留法，两边都能配的有 '+possible+' 种',
        why:'外圈按模 5 的编号差是 ±1，内圈是 ±2。由此排除所有三色方案。还要给出一套可用的四色安排。'},
      {graph:g,active:4,marked:first,third:second,accent:third,title:'每个圈用三色，灰色辐条统一用第四种',
        watch:'圈边顺次用 1、2、1、2、3　·　'+(good?'15 条边检查通过':'有冲突'),
        why:'绿色、紫色、橙色对应前三色，灰色是第四种。沿两个五圈读颜色，最后查辐条。任一点的三条边都互相异色。'},
    ],
  };
}

// 每次保留收缩边的第一个端点。其余边沿用旧 id，便于观察收缩前后的对应关系。
function contract(g:Graph,key:string):Graph {
  const [keep,drop]=key;
  const merge=(id:string)=>id===drop?keep:id;
  return {...g,vertices:g.vertices.filter(v=>v.id!==drop),
    edges:g.edges.filter(e=>e.id!==key).map(e=>({...e,u:merge(e.u),v:merge(e.v)}))};
}

function shrink(bySpokes:boolean):Model {
  const plan=bySpokes ? spokes : ['29','28','37','3X'];
  let g=bySpokes ? petersenGraph() :
    relabel(graph('123456789X',[[35,100],[35,32],[35,168],[301,32],[301,100],[301,168],[262,68],[262,132],[137,32],[183,168]],
      '14 15 16 25 35 29 94 28 86 37 74 3X X6'),'X','10');
  const frames:Frame[]=[{graph:g,active:0,accent:plan,
    title:bySpokes?'捏住五根辐条':'沿四条两段路，各选第一段',
    watch:bySpokes?'图 1.6(a) 的编号　·　先看橙色虚线':'图 10.6(a) 的编号　·　已移去 7–8、9–10',
    why:bySpokes?'收缩一条边会把两个端点合为一个，原先接到它们的其他边随之接到新点。五根辐条没有公共端点。':
      '这里换用书中图 10.6(a) 的编号。先在子图内保留 2–9–4、2–8–6、3–7–4、3–10–6 四条路和五条直边。'}];
  for (const [i,id] of plan.entries()) {
    g=contract(g,id);
    const neighbors=g.edges.filter(e=>e.u===id[0]||e.v===id[0]).map(e=>label(e.u===id[0]?e.v:e.u));
    frames.push({graph:g,active:1,marked:[id[0],...g.edges.filter(e=>e.u===id[0]||e.v===id[0]).map(e=>e.id)],accent:plan.slice(i+1),
      title:`把 ${label(id[1])} 并入 ${id[0]}，保留编号 ${id[0]}`,
      watch:`现在有 ${g.vertices.length} 个点、${g.edges.length} 条边`,
      why:`绿色边连着 ${id[0]} 现在的邻点 ${neighbors.join('、')}。${bySpokes?'外圈的边还在，原来的五角星渐渐变为外圈的对角线。':'把路上的中间接头往一端推，仍要保留通往另一端的最后一条边。'}`});
  }
  if(bySpokes) {
    const points=ring(5,132,77);
    g={...g,vertices:g.vertices.map((v,i)=>({...v,x:336-points[i][0],y:points[i][1]}))};
  }
  frames.push({graph:g,active:2,marked:bySpokes?outer:['1','2','3'],third:bySpokes?inner:['4','5','6'],
    title:bySpokes?'两圈互补，五点两两相连':'左右各三点，跨组的九条边齐全',
    watch:bySpokes?'K₅ 有 10 条边，简单平面图上限 3×5−6 = 9':'K₃,₃ 有 9 条边，二分平面图上限 2×6−4 = 8',
    why:'若原图存在无交叉画法，取子图、沿一条边收拢两端都能保留无交叉画法。现在得到不可平面的图，反推原图也不可平面。'});
  return {code:[bySpokes?'选定五根辐条':'取出剖分子图','沿橙色边合并端点',bySpokes?'检查 K₅':'检查 K₃,₃'],frames};
}

export const petersenCases:Record<string,LabCase>={
  petersenMore:{
    choices:['一笔画','点染色','边染色','收缩为 K₅','取子图再缩为 K₃,₃'],
    locked:true,
    build:k=>k===0?oneStroke():k===1?vertexPaint():k===2?edgePaint():shrink(k===3),
  },
};
