import { degree, type Graph } from '../../core/graph';
import { runEuler } from '../../core/algorithms/cycles';
import { bruteForceScc } from '../../core/algorithms/directed';
import { petersenGraph } from './connections';
import { ids, type LabCase, type Model } from './models';

const outer=['12','23','34','45','51'];
const inner=['68','8X','X7','79','96'];
const spokes=['16','27','38','49','5X'];
const name=(s:string)=>s.replaceAll('X','10');
const letter=(e:string)=>name(e[0]+'–'+e[1]);

function count(counted=10):Model{
  const g=petersenGraph(), done=ids(g).slice(0,counted);
  const hits=(k:number)=>g.edges.filter(e=>Number(done.includes(e.u))+Number(done.includes(e.v))===k).map(e=>e.id);
  const double=hits(2), single=hits(1);
  const total=done.reduce((s,x)=>s+degree(g,x),0);
  return {code:['只在圆点处换路','按三组街道数边','给选中的路口数端点','两种数法对账'],frames:[
    {graph:g,active:0,marked:['1','12','51','16'],title:'站到 1 号路口，可以往哪儿走',
      watch:'从 1 出发有 2、5、6 三个邻点',why:'把它看成一张街区图。外圈和内圈各有五个路口，内圈街道交叉处没有路口。1 到 6 的街道就像一根车轮辐条。'},
    {graph:g,active:1,marked:outer,third:inner,accent:spokes,title:'每条街道只登记一次',
      watch:'外圈 5 + 内星 5 + 辐条 5 = 15 条',why:'绿色沿外圈走，紫色沿五角星走，橙色连接内外。三组街道两两不重叠，一条也没漏。'},
    {graph:g,active:2,marked:[...done,...double],accent:single,title:'拖动滑块，每纳入一个点，就多记三个端点',
      watch:`绿色 ${double.length} 条 × 2 + 橙色 ${single.length} 条 × 1 = ${total} 个端点`,
      why:'两端都选中，街道变绿，数两遍。只有一端入选，街道变橙，只数一次。灰色街道两个端点都没算。试试只数外圈五个点。'},
    {graph:g,active:3,marked:ids(g),title:'从路口数，最后要除以二',
      watch:'10 个路口 × 3 个端点 ÷ 2 = 15 条街道',
      why:'十个路口都是奇度点，恰好有偶数个。记住这十个奇度点，后面走街投递时，麻烦就来自这里。'},
  ]};
}

// 只在投递时复制边。与底图保留不同的边号，保证欧拉算法能区分两次经过。
function postman(distance=5):Model {
  const g=petersenGraph();
  const extra=g.edges.filter(e=>spokes.includes(e.id)).map(e=>({...e,id:e.id+'+'}));
  const h:Graph={...g,edges:[...g.edges,...extra]};
  const tour=runEuler(h).result;
  const path=tour.vertexSequence.slice(0,distance+1);
  const traversed=tour.sequence.slice(0,distance), road=traversed.at(-1);
  const current=path.at(-1)!;
  const status=distance===0?'从 '+name(current)+' 出发':name(path[path.length-2]+' → '+current);
  const repeated=new Set(traversed.map(x=>x.replace('+',''))).size;
  return {code:['数出必须补的端点','给五根辐条各加一个副本','沿回路投递，拖动里程','对照下界与实际总长'],frames:[
    {graph:g,active:0,accent:ids(g),title:'每条街长 1，送完信要回到出发点',
      watch:'10 个奇度点 ÷ 每次补 2 个端点 = 至少多走 5 段',
      why:'把每次多走的一段记作一条新边。回到起点后，每个路口进出成对，所以十个奇度点都要至少再接一个端点。'},
    {graph:h,active:1,marked:spokes,accent:extra.map(e=>e.id),title:'第 5 章的完美匹配正好补齐',
      watch:'原度 3 + 新边 1 = 每个点的度都变成 4',why:'橙色弧线是绿色街道的第二张通行票。每个路口恰好分到一次，整张图仍连通，可以走欧拉回路。'},
    {graph:h,active:2,marked:traversed,accent:road?[current,road]:[current],
      title:distance===20?'回到了起点，二十张通行票全部用完':distance?'橙色边是刚走完的这段路':'从 1 号路口出发，拖动里程开始投递',
      watch:`${status}　·　经过 ${repeated} 条不同街道，重复 ${distance-repeated} 段`,
      why:'已走路线　'+name(path.join(' → '))+'。绿色边已经走过。同一根辐条的两张票各用一次，回到原图就是走两次。'},
    {graph:g,active:3,marked:[...outer,...inner],accent:spokes,title:'每条圈边走一遍，每根辐条走两遍',
      watch:`15 + 5 = ${tour.sequence.length}，构造正好达到下界`,
      why:'下界说明再省一段就补不齐奇点，回路给出一份走得通的方案。只有两者合在一起，才说明总长 20 真是最短。'},
  ]};
}

function orientation(flipped=1):Model{
  const g=petersenGraph();
  const back=['27','16','38','49','5X'].slice(0,flipped);
  const single:Graph={...g,directed:true};
  const h:Graph={...single,edges:g.edges.map(e=>back.includes(e.id)?{...e,u:e.v,v:e.u}:e)};
  const n=bruteForceScc(h).length;
  const route=n===1?'任意两点都能来回':'只有一个换乘方向';
  const forward=spokes.filter(e=>!back.includes(e));
  const why=n===1?`从外圈可沿 ${name(forward[0][0]+' → '+forward[0][1])} 进内圈，沿 ${name(back[0][1]+' → '+back[0][0])} 出内圈。每个圈都能转遍，转到换乘口就行。`:
    flipped===0?'站在内圈就再也出不来。把一根辐条反过来试试。':'站在外圈没有入口。退回一格，留一条通往内圈的单行道。';
  return {code:['两个圈各走一个方向','先让五根辐条全部朝里','试着翻转几根辐条','合并互相可达的点'],frames:[
    {graph:{...single,edges:single.edges.slice(0,10)},active:0,marked:outer,third:inner,title:'先把街区当成两条循环公交线',
      watch:'外圈 1 → 2 → 3 → 4 → 5 → 1，内圈 6 → 8 → 10 → 7 → 9 → 6',
      why:'两圈各自都可以绕一圈回来。现在加上换乘通道，问每个站点之间能不能双向到达。'},
    {graph:single,active:1,accent:spokes,title:'都能进去，却没有一条回程路',
      watch:'往里 5 根　·　往外 0 根　·　2 个强连通分支',why:'无向图里没有桥，只保证存在好定向。把五根辐条都指向内圈，原本连通的十点就分成了两组。'},
    {graph:h,active:2,marked:forward,accent:back,title:route,watch:`绿色往里 ${5-flipped} 根　·　橙色往外 ${flipped} 根`,why},
    {graph:h,active:3,marked:n===1?ids(h):[...'12345'],third:n===1?[]:[...'6789X'],title:route,
      watch:`逐点检查互相可达，得到 ${n} 个强连通分支`,
      why:'两圈各自强连通，缩成两个大站。两个方向都至少有一根辐条时，大站间才有往返车。调到 0 或 5，再和中间的结果比较。'},
  ]};
}

function stations(amount=3):Model {
  const g=petersenGraph();
  const selected=['12','49','8X'].slice(0,amount);
  const touched=new Set(selected.flatMap(id=>[...id]));
  const missed=g.edges.filter(e=>!touched.has(e.u)&&!touched.has(e.v)).map(e=>e.id);
  const rest=ids(g).filter(v=>!touched.has(v));
  return {code:['让每个路口都靠近一座站','改成让每条街都能找到站','逐座放站，找漏掉的街','比较两个最小值'],frames:[
    {graph:g,active:0,marked:[...spokes,...ids(g)],title:'要求每个路口至少接上一条设站街道',
      watch:'10 个点，每条边最多照顾 2 个点，至少选 5 条',
      why:'五根辐条既是一份最大匹配，又是一份最小边覆盖。把检查对象从路口换成街道，能不能少选几条？'},
    {graph:g,active:1,marked:['12','1','2'],third:['51','16','23','27'],title:'在 1–2 建站，一座就能照顾五条街',
      watch:'1 条自己 + 两端各 2 条邻边 = 5 条',
      why:'只要求未设站的街道与某条设站街道共端点。即使完全不重复，15 条街道也得有至少 3 个站。'},
    {graph:g,active:2,marked:[...selected,...touched],accent:missed,title:missed.length?'橙色街道两头都没碰到站':'所有街道都能找到站',
      watch:`已选 ${selected.map(letter).join('、')||'空集'}　·　遗漏 ${missed.length} 条`,
      why:`未接站的路口还有 ${name(rest.join('、'))}。${missed.length?'检查这些路口之间的橙色边，再移动滑块加一座站。':'这些路口之间没有边，所以不影响边支配。'}`},
    {graph:g,active:3,marked:['12','49','8X','1','2','4','9','8','X'],third:['3','5','6','7'],
      title:'三站管到所有边，仍有四个点不接站',watch:'边独立数 5　·　边覆盖数 5　·　边支配数 3',
      why:'四个紫色点两两不相邻，恰好组成一个点独立集。它们在第 9 章能共用一种点颜色。'},
  ]};
}

export const journey:LabCase={
  choices:['端点与边','投递回路','换乘方向','三座加油站'],
  slider:k=>[
    {label:'已数路口',min:0,max:10,value:5,seek:2},
    {label:'已走里程',min:0,max:20,value:5,seek:2},
    {label:'朝外的辐条',min:0,max:5,value:1,seek:2},
    {label:'设站街道',min:0,max:3,value:3,seek:2},
  ][k],
  build:(k,_,value)=>[count,postman,orientation,stations][k](value),
};
