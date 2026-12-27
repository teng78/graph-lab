import { adjacency, componentCount, components, relabel, withoutEdges, withoutVertices, type Graph } from '../../core/graph';
import { graph, ids, findEdge, edgeIds, square, ring, triangle, type Frame, type LabCase, type Model, type Position } from './models';

const order = (list: string[]) => list.map(x=>x==='X'?'10':x).join('、');
const pathEdges = (g: Graph, walk: string[]) => walk.slice(1).map((v,i)=>findEdge(g,walk[i],v));
const spokes = ['16','27','38','49','5X'];

// 外圈从正上方逆时针编号，X 只用于内部单字符边号，图上显示教材编号 10。
export function petersenGraph() {
  const pentagon = (x:number,y:number):Position[]=>ring(5,x,y).map(([a,b])=>[336-a,b]);
  return relabel(graph('123456789X',[...pentagon(143,86),...pentagon(73,43)],
    '12 23 34 45 51 68 8X X7 79 96 '+spokes.join(' ')),'X','10');
}
function tree(g: Graph, start: string, deep=false) {
  const adj=adjacency(g);
  const seen=new Map([[start,0]]);
  const edges:string[]=[];
  const queue=[start];
  function visit(u: string) {
    for (const {to,edge} of adj.get(u)!) {
      if (seen.has(to)) continue;
      seen.set(to,seen.get(u)!+1);
      edges.push(edge);
      if (deep) visit(to);
      else queue.push(to);
    }
  }
  while(queue.length) visit(queue.shift()!);
  return {vertices:[...seen.keys()],edges,depth:Math.max(...seen.values()),seen};
}
function petersenTree(g:Graph,deep:boolean):Model {
  const {vertices,edges,depth,seen}=tree(g,'1',deep);
  const frames:Frame[]=[];
  const name=deep?'DFS':'BFS';
  const cuts=deep?[0,4,5,9]:[0,3,9];
  for (const [active,t] of cuts.entries()) {
    const v=vertices[t], steps=vertices.slice(0,t+1);
    const watch=deep ? '发现次序  '+order(steps).replaceAll('、',' → ') :
      Array.from({length:seen.get(v)!+1},(_,i)=>`第 ${i} 层  ${order(steps.filter(x=>seen.get(x)===i))}`).join('  |  ');
    const title=deep ? ['从 1 往深处走','先走完外圈','从 5 换到内圈','十个顶点连成一条链']
      : ['从 1 一层层向外扩散','第一层有三个邻点','第二层六个点都到齐了'];
    const why= deep ? [
      '从编号小的邻点开始。先猜要走到哪里才会第一次回头。',
      '沿粗线依次进入 2、3、4、5。5 的两个外圈邻点都已到过，剩下哪条边能带来新点？',
      '第一次用辐条走到 10。在 7、8 中优先选 7，从这里继续深入。',
      '内圈接着发现 7、9、6、8。回头时已经没有新点，得到 9 条树边。换用 BFS 比一下树高。']
      : ['从编号小的邻点开始。根记为第 0 层，想一想有几座站能一步到达。',
        '2、5、6 先入队。当前层都比第二层先出队，分别负责发现两名新邻点。',
        '2 带出 3、7，5 带出 4、10，6 带出 8、9。树仍只有九条边，深度从 DFS 的 9 变成 2。'];
    frames.push({graph:g, active, watch, title:title[active], why:why[active], marked:[...steps,...edges.slice(0,t)], accent:deep?[v]:steps.filter(x=>seen.get(x)===seen.get(v))});
  }
  return {code:deep?[name+'(1)，按编号升序','沿外圈走到 5','走辐条 5–10','走完内圈，深度 '+depth]:
    [name+'(1)，按编号升序','扫描 1 的全部邻点','处理第一层，深度 '+depth],frames};
}

function sever(g: Graph, byVertices: boolean): Model {
  const remove = byVertices ? withoutVertices : withoutEdges;
  const options=byVertices?['2','5','6']:['12','51','16'];
  const pool=byVertices?ids(g):edgeIds(g);
  const targets=byVertices?['2','5','6']:['1–2','1–5','1–6'];
  const unit=byVertices?'个点':'条边';
  // 选一处、两处的所有删法都实算，给出下界。第三处只需展示一个达到界的割。
  const totals=[0,0,0], failures=[0,0,0];
  function examine(drop:string[]) {
    totals[drop.length]++;
    if(componentCount(remove(g,drop))>1) failures[drop.length]++;
  }
  pool.forEach((u,i)=>{examine([u]); for (const v of pool.slice(i+1)) examine([u,v]);});
  const frames=Array.from({length:4},(_,i):Frame=>{
    const cur=remove(g,options.slice(0,i));
    const parts=components(cur);
    const title=i===0?'目标是隔离 1':i===3?'只剩 1 独自成一支':`删掉 ${targets.slice(0,i).join('、')}，仍可走通`;
    const watch=i===0 ? '虚线或橙色点标出下一步要去掉的位置' : i===3 ?
      `剩下 ${parts.length} 支  ${parts.map(c=>'{'+order(c)+'}').join(' 和 ')}` :
      `枚举所有删 ${i} ${unit}的方案  ${totals[i]} 种中有 ${failures[i]} 种会断开`;
    const why=i===0? '1 恰有三个邻点。每次断开一个出口，观察还要几步才能让它孤立。'
      :i===1? '这一步也验证了整张图没有单个故障点。上栏计数把单次删除的每一种位置都算过了。'
      :i===2? '两个出口失效，1 仍能沿辐条去 6。所有成对删除也都未能断开图，这才给出至少要删三处的理由。'
      : '现在 1 已被隔离。一次成功的删法给出上界，前两步的穷举给出下界。两者都是 3。';
    return {graph:cur, active:i, title, why, watch, accent:i<3?[options[i]]:['1'], marked:['1']};
  });
  return {code:['数一数 1 的出口',...targets.map(t=>'再去掉 '+t)],frames};
}
function pairings(g:Graph):Model {
  const outer=['12','23','34','45','51'],inner=['68','8X','X7','79','96'];
  const covered=(edges:string[])=>new Set(edges.flatMap(e=>[e[0],e[1]]));
  const m=['12','34','5X','68','79'];
  const frames:Frame[]=[
    {graph:g,active:0,title:'先把两圈分开看',watch:'外圈 5 条边 · 内圈 5 条边 · 辐条 5 条',
      why:'两圈都含奇数个点。在每一圈内部单独配对，总要有人落单。',marked:outer,third:inner},
    {graph:g,active:1,title:'每人都跟对应点配对',watch:`${spokes.length} 对，碰到 ${covered(spokes).size} 个不同顶点`,
      why:'每条辐条接一内一外。五条辐条没有公共端点，且恰好覆盖十个点，所以得到完美匹配。',marked:[...spokes,...covered(spokes)]},
    {graph:g,active:2,title:'也可以只借一条辐条', watch:`${m.length} 对，碰到 ${covered(m).size} 个不同顶点`, marked:[...m,...covered(m)],
      why:'先选 5–10，两个五点圈各剩一条四点路。分别取两头的边，又得到一份完美匹配。'},
  ];
  return {code:['检查两圈的奇偶性','选齐五根辐条','只选 5–10，再补两侧'],frames};
}
function layers(g:Graph):Model {
  const ecc=ids(g).map(v=>tree(g,v).depth);
  const frames:Frame[]=['1','6','X'].map((s,i)=>{
    const {seen,edges}=tree(g,s);
    const near=[...seen.keys()].filter(x=>seen.get(x)===1),far=[...seen.keys()].filter(x=>seen.get(x)===2);
    return {graph:g,active:i,marked:[...near,...edges],third:far,accent:[s],title:`从 ${order([s])} 看，最远只走两步`,
      watch:`一步  ${order(near)}   |   两步  ${order(far)}`,why:'橙色是起点，绿色一步可达，紫色两步可达。把起点从外圈换到内圈，检查最远距离会不会改变。'};
  });
  frames.push({graph:g,active:3,title:'十个点的离心率都相等',watch:`半径 ${Math.min(...ecc)}  ·  直径 ${Math.max(...ecc)}`,
    why:'分别从十个点出发做 BFS，把每次的最深层排在一起。取其中最小值得半径，最大值得直径。这里所有点既是中心点又是边缘点。',marked:ids(g)});
  return {code:['从外圈 1 出发','改从内圈 6 出发','改从内圈 10 出发','枚举十个起点'],frames};
}

function cycles(g:Graph):Model {
  const walks=['123451','12386'+'1','12345X7961'];
  const frames=walks.map((str,i):Frame=>{
    const walk=[...str];
    return {graph:g,active:i,marked:[...walk,...pathEdges(g,walk)],watch:order(walk).replaceAll('、',' → '),
      title:['外圈就是一个奇圈','也可以从内圈借道','九个点能首尾相接'][i],
      why:['沿外圈走五步回到起点。若交替用两色，第五个点和第一个点会同色。','从 3 换到 8，走 8–6，再经辐条回到 1。内圈的交叉处不算顶点。',
        '这个圈只漏掉了 8。找到一个九点圈还不够说明没有十点圈，下一步试所有不重复顶点的走法。'][i]};
  });
  const lengths=new Set<number>();
  const adj=adjacency(g);
  function extend(route:string[]){
    const u=route.at(-1)!;
    for (const {to} of adj.get(u)!){
      if (to===route[0] && route.length>=3) lengths.add(route.length);
      if (!route.includes(to)) extend([...route,to]);
    }
  }
  ids(g).forEach(u=>extend([u]));
  frames.push({graph:g,active:3,title:'最长的圈缺一个顶点',watch:'所有能闭合的圈长  '+[...lengths].sort((a,b)=>a-b).join('、'),
    why:'枚举起点和以后每一步，只去尚未出现的顶点，回到起点才记下圈长。没有长度 10，因此它没有哈密尔顿圈。',accent:['8'],marked:frames[2].marked});
  return {code:['看外圈','从 3 换到内圈','试着经过九个点','穷举所有圈长'],frames};
}
const petersen:LabCase={
  choices:['深搜树','宽搜树','删点','删边','半径与直径','找圈','配搭档'],
  build(k){
    const g=petersenGraph();
    if(k<2) return petersenTree(g,k===0);
    if(k<4) return sever(g,k===2);
    return k===4?layers(g):k===5?cycles(g):pairings(g);
  },
};

export const connections:Record<string,LabCase>={petersen};
