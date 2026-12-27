import { inDegree, outDegree, outAdjacency, type Graph } from '../../core/graph';
import { runDijkstra, runKruskal, runChinesePostman, runTspExact } from '../../core/algorithms/weighted';
import { runScc } from '../../core/algorithms/directed';
import { runMaxFlow } from '../../core/algorithms/flow';
import { traversal } from './foundations';
import { graph, ids, edgeIds, triangle, show, pairsOf, findEdge, weights, type Frame, type LabCase } from './models';

const shortest: LabCase = {
  choices:['预设 9 分','预设 3 分','每段 1 分'],
  slider:k=>k===2?undefined:{label:'直达 A–C 用时',min:1,max:12,value:k===0?9:3,suffix:' 分',seek:'end'},
  build(k,_selection,parameter=k===0?9:3) {
    const g = graph('ABC',triangle,'AB BC AC',false,k===2?[1,1,1]:[2,2,parameter]);
    const r = runDijkstra(g,'A').result;
    const d:Record<string,number> = {A:0,B:Infinity,C:Infinity};
    const via:Record<string,string> = {};
    const frames:Frame[] = [];
    const distances = () => ids(g).map(v=>v+'='+ (isFinite(d[v]) ? d[v] : '∞')).join('，');
    const tags = weights(g);
    for (const u of r.order) {
      frames.push({graph:g,active:0,title:`确认当前最近的 ${u}`,watch:distances(),why:'尚未确认的点中，它的暂定值最小。其余路段的费用都非负，继续绕行无法更便宜。',tags,accent:[u],marked:Object.values(via)});
      for (const e of g.edges.filter(e=>e.u===u || e.v===u)) {
        const v = e.u===u ? e.v : e.u;
        if (r.order.indexOf(v)<r.order.indexOf(u)) continue;
        const old = d[v];
        const cost = d[u]+e.w;
        const better = cost < old;
        if (better) { d[v]=cost; via[v]=e.id; }
        frames.push({graph:g,active:better?2:1,title:`尝试 ${u} → ${v}，${better?'改写距离':'保留原值'}`,
          watch:distances(),why:`经 ${u} 到达的费用是 ${d[u]} + ${e.w} = ${cost}，旧值为 ${isFinite(old)?old:'∞'}。${better?'新路线更短，记下前驱。':'原路线已经足够好。'}`,tags,marked:Object.values(via),accent:[e.id,u,v]});
      }
    }
    const best = r.parent.C === 'A' ? ['AC'] : ['AB','BC'];
    const tie = k!==2 && parameter===4;
    frames.push({graph:g,active:3,title:`最短路用时 ${d.C} 分钟`,watch:tie?'A → C 与 A → B → C 并列':best.length===1?'A → C':'A → B → C',
      why:tie?'直达和中转都花 4 分。相等时保留先写入的前驱，图上只标一条，但最短路不唯一。':best.length===1?'直达恰好也是最省时的。改贵直达边，再看最优路线是否还会只走一站。':'按站数会选直达，按时间却该中转。BFS 提前确定距离的理由在带权图中不再成立。',tags,marked:best});
    return {code:['取暂定距离最小的未定点 u','试算 d[u] + w(u,v)','更小时改写 d[v] 与前驱','沿前驱还原最短路'],frames};
  },
};
const mst: LabCase = {
  choices:['直达 C 花 4','直达 C 花 6','三边同价'],
  build(k) {
    const g = graph('ABC',triangle,'AB BC AC',false,[[3,2,4],[3,2,6],[2,2,2]][k]);
    const a = runDijkstra(g,'A').result, tree = runKruskal(g).result;
    const sp = Object.values(a.parentEdge).filter((e): e is string => !!e);
    const t = runDijkstra({...g,edges:g.edges.filter(e=>tree.tree.includes(e.id))},'A').result;
    const buildCost = g.edges.reduce((n,e)=>n+(sp.includes(e.id)?e.w:0),0);
    const tags = weights(g);
    return { code:['从 A 出发分别取最短路','按边权顺序选不成圈的边','把两棵树的费用放回原问题'], frames:[
      {graph:g,active:0,marked:sp,tags,title:'先让每个人从 A 出发都很近',watch:`到 B 为 ${a.dist.B}，到 C 为 ${a.dist.C}，造价 ${buildCost}`,why:'每个点各记一条最短路的前驱边。把粗线上的权相加，算算要付多少铺路费。'},
      {graph:g,active:1,marked:tree.tree,tags,title:'再让所有铺好的路加起来最便宜',watch:`造价 ${tree.weight}，到 B 为 ${t.dist.B}，到 C 为 ${t.dist.C}`,why:'按造价由小到大连接不同分支。此时只为每段路付一次钱，不保证每家都能从 A 走最短路。'},
      {graph:g,active:2,marked:tree.tree,tags,title:`施工省下 ${buildCost-tree.weight}，去 C 多走 ${t.dist.C-a.dist.C}`,watch:`最短路树 ${pairsOf(sp)}，最小生成树 ${pairsOf(tree.tree)}`,
        why:buildCost===tree.weight ? '这次造价恰好一样。换成直达价 4，看两个优化目标怎样分开。' : '经 B 去 C 多走一点，却能少修一段贵路。选树之前先弄清题目向谁收钱。'},
    ]};
  },
};
const postman: LabCase = {
  choices:['尾巴是桥','再加一条回路','所有点成环'],
  build(k) {
    const g = graph('ABCD',[[35,156],[126,37],[200,156],[299,74]],['AB BC CA CD','AB BC CA CD BD','AB BD CD CA'][k],false,[[2,3,4,1],[2,3,4,1,1],[2,1,1,4]][k]);
    const r = runChinesePostman(g).result;
    const tags = weights(g);
    return {code:['先支付每条边的费用','给奇度点做最小权配对','复制路径，走欧拉闭迹'],frames:[
      {graph:g,active:0,accent:r.oddVertices,tags,title:'先找没配对的边端',watch:`底价 ${r.baseWeight}，奇度点 ${show(r.oddVertices)}`,why:'一进一出正好消耗两个端点。闭合清扫之前，所有奇度点都要补成偶度。'},
      {graph:g,active:1,marked:r.duplicated,accent:r.oddVertices,tags,title:r.duplicated.length?'粗线是要多走一次的边':'已经能闭合，不必补路',watch:`补走 ${pairsOf(r.duplicated)}，多付 ${r.matchingCost}`,why:'复制一整条路会给两端各加 1，给内部点各加 2。即使两个奇点已相邻，也要比较绕行是否更便宜。'},
      {graph:g,active:2,marked:r.duplicated,tags,title:`总价 ${r.baseWeight} + ${r.matchingCost} = ${r.totalWeight}`,watch:r.circuitVertices.join(' → '),why:'沿这份行车记录数每段路出现了几次。最后回到出发点，而且每段至少经过一次。'},
    ]};
  },
};
const tour: LabCase = {
  choices:['近道 3 分','近道 7 分','等号 4 分'],
  build(k) {
    const price = [3,7,4][k];
    const g = graph('ABC',triangle,'AB BC AC',false,[2,2,price]);
    const mst = runKruskal(g).result;
    const cost = 2*mst.weight;
    const best = runTspExact(g,'A').result;
    const tags = weights(g);
    return {code:['在生成树上往返','跳过已经访问的 B','检查直达是否更贵'],frames:[
      {graph:g,active:0,marked:mst.tree,tags,title:'先沿树往返，保证能走回起点',watch:`A → B → C → B → A，共 ${cost} 分`,why:'这里用生成树加倍的例子单独拆解「抄近道」一步。B 经过两次，还没有得到哈密尔顿圈。'},
      {graph:g,active:1,accent:['AC'],marked:['AB','BC'],tags,title:'用 C → A 替代 C → B → A',watch:`跳过 B 后共 ${best.cost} 分`,why:'三点完全图只有一种无向巡回圈。每个城市只访问一次，但直接走的那段路一定更便宜吗？'},
      {graph:g,active:2,marked:edgeIds(g),tags,title:price<=4?'这次抄近道不会增加费用':'直接走反而贵了',watch:`${price} ${price<=4?'≤':'>'} 2 + 2，费用变化 ${best.cost-cost}`,why:price<=4?'这里满足三角不等式。多次跳过重复城市时，每一步都要用到这个保证。':'去掉三角不等式，「少走几条边」就无法推出「总价不增」。近似证明在这一步断开。'},
    ]};
  },
};

const roads = (k:number) => graph('ABC',triangle,['AB BC CA','BA BC CA','BA CB AC'][k],true);
function direction(matrix:boolean): LabCase {
  return {choices:['原方向','反转 A→B','全部反转','双向全连'], build(k) {
    const g = k===3?graph('ABC',triangle,'AB BA BC CB CA AC',true):roads(k);
    const adj = ids(g).map(a=>ids(g).map(b=>g.edges.filter(e=>e.u===a&&e.v===b).length));
    const out = g.edges.filter(e=>e.u==='A'), inc = g.edges.filter(e=>e.v==='A');
    const line = (r:number[])=>'['+r.join(', ')+']';
    const keys=ids(g);
    const incidence=keys.map(x=>g.edges.map(e=>Number(e.u===x)-Number(e.v===x)));
    const table=(row:boolean)=>({caption:'邻接矩阵 A',headers:keys,data:adj,
      highlight:keys.map((_,j):[number,number]=>row?[0,j]:[j,0])});
    const arcTable={caption:'关联矩阵 M，尾 +1，头 −1',headers:edgeIds(g),rowNames:keys,data:incidence,highlight:[[0,0],[1,0]] as [number,number][]};
    return {code:['按弧尾读出邻点','按弧头读入邻点',matrix?'改用关联矩阵逐列读':'把两份计数相加'],frames:[
      {graph:g,active:0,table:matrix?table(true):undefined,marked:['A',...out.map(e=>e.id)],title:'从 A 出发，读第 1 行',watch:`${line(adj[0])}，出度 ${outDegree(g,'A')}`,why:`按 A、B、C 的次序看表。A 能一步到达的点为${show(out.map(e=>e.v))}。`},
      {graph:g,active:1,table:matrix?table(false):undefined,accent:['A',...inc.map(e=>e.id)],title:'进入 A，读第 1 列',watch:`${line(adj.map(r=>r[0]))}，入度 ${inDegree(g,'A')}`,why:`能直接驶入 A 的点为${show(inc.map(e=>e.u))}。同一条弧要在起点行和终点列各读一次。`},
      {graph:g,active:2,tags:Object.fromEntries(ids(g).map(v=>[v,outDegree(g,v)+'出 '+inDegree(g,v)+'入'])),
        table:matrix?arcTable:undefined,title:matrix?'改成一条弧占一列':'每条弧贡献一次出发和一次到达',
        watch:matrix ? '弧 '+g.edges[0].u+' → '+g.edges[0].v+'  ·  列和 = 0' : '出度和 = 入度和 = '+g.edges.length+'，总度数 = '+(2*g.edges.length),
        why:matrix?'按教材的符号约定，一列的 +1 指向出发点，−1 指向到达点。反转一条弧会让这一列变号。邻接矩阵则在反转全部弧时转置。':'每条弧只有一个头、一个尾，所有出度之和与入度之和分别都等于弧数。'},
    ]};
  }};
}
function reachable(g:Graph, start:string):string[] {
  const adj = outAdjacency(g);
  const seen = new Set([start]);
  for (const u of seen) for (const {to} of adj.get(u)!) seen.add(to);
  return [...seen];
}
const scc: LabCase = {
  choices:['只能去','补上归途','掉转连接弧'],
  build(k) {
    const g = graph('ABCDE',[[35,45],[35,155],[147,100],[275,45],[275,155]],'AB BC CA DE ED '+['CD','CD EA','DC'][k],true);
    if (k===1) {
      // 避免归途穿过三角形的其他顶点。
      g.vertices[0].x=75; g.vertices[0].y=166;
      g.vertices[1].x=37; g.vertices[1].y=55;
      g.vertices[2].y=64;
    }
    const from = reachable(g,'A');
    const ret = reachable({...g,edges:g.edges.map(e=>({...e,u:e.v,v:e.u}))},'A');
    const both = from.filter(x=>ret.includes(x));
    const c = runScc(g).result;
    return {code:['F ← 从 A 顺向扩散','R ← 从 A 在反图扩散','F ∩ R 恰为 A 的强分支','将每个强分支压成一点'],frames:[
      {graph:g,active:0,marked:from,title:'能从 A 去哪里',watch:`F = {${from.join(', ')}}`,why:'顺着箭头到达的点先收进 F。只看去程，无法说明能否返回。'},
      {graph:g,active:1,accent:ret,title:'谁能回到 A',watch:`R = {${ret.join(', ')}}`,why:'沿原图的入弧反向找前驱。原图上的箭头不动，标出的点都有一条通往 A 的有向路。'},
      {graph:g,active:2,marked:both,title:'同时有去路和归途',watch:`F ∩ R = {${both.join(', ')}}`,why:'这些点都可以经 A 到达彼此。如果有点在交集外，就至少缺一个方向。'},
      {graph:g,active:3,marked:c.components[0],accent:c.components[1],title:`实际缩成 ${c.components.length} 个点`,watch:c.components.map(group=>'{'+group.join(',')+'}').join('  '),why:'用塔尔真算法核对全部强分支。若缩点后还有有向圈，圈上的分支就能相互到达，理应合并。'},
    ]};
  },
};
const directedDistance: LabCase = {
  choices:['从 A 出发','从 B 返回','反转 A→B 后从 A 走'],
  build:k=>traversal(roads(k===2?1:0),k===1?'B':'A',false),
};

export const flowGraph = (k:number) => graph('sAB12t',[[26,100],[112,38],[112,162],[224,38],[224,162],[310,100]],
  'sA sB A1 A2 B1 1t 2t'+(k===1?' B2':''),true,k===2 ? [2,2,2,2,2,2,2]:[]);
const residual: LabCase = {
  choices:['必须撤回','多一条 B→2','容量翻倍'],
  build(k) {
    const g = flowGraph(k);
    const {augmentations,minCut,maxFlow} = runMaxFlow(g,'s','t').result;
    const f:Record<string,number> = Object.fromEntries(edgeIds(g).map(id=>[id,0]));
    const tags = () => Object.fromEntries(g.edges.map(e=>[e.id,f[e.id]+'/'+e.w]));
    const frames:Frame[] = [{graph:g,active:0,title:'边上写的是流量 / 容量',watch:'流值 = 0',tags:tags(),why:'把 A、B 看成两位同学，1、2 看成两个岗位。按字母和数字顺序找最短增广路。'}];
    for (const aug of augmentations) {
      const rev = aug.arcs.filter(a=>!a.forward).map(a=>a.edgeId);
      const along = aug.arcs.filter(a=>a.forward).map(a=>a.edgeId);
      const r = aug.bottleneck;
      frames.push({graph:g,active:1,title:rev.length ? '这条增广路需要一段回头路' : '沿还有余量的弧前进',
        watch:aug.path.join(' → ')+'，r = '+r,marked:along,accent:rev,reversed:rev,tags:tags(),why:rev.length ?
          '橙色虚线是残量弧，箭头反向表示可撤回原有流量。边上的分数仍记在原弧的账上。':'粗线是一条可用的增广路。整条路能通过的量，由最窄的一段决定。'});
      for (const arc of aug.arcs) {
        const name = arc.edgeId;
        const local = r;
        f[name] += arc.forward ? local : -local;
        if (!arc.forward) frames.push({graph:g,active:2,accent:[name],tags:tags(),title:`撤回旧订单 ${name[0]} → ${name[1]}`,
          watch:`本段 r′′ = 0，下一段重取 r = ${r}`,why:'这里只展示换单的中间状态。撤掉原来 A 给 1 的流，A 才能改送 2。整条路全部更新完才重新检查守恒。'});
      }
      frames.push({graph:g,active:3,marked:edgeIds(g).filter(id=>f[id]>0),tags:tags(),title:`改派完成，流值升到 ${aug.flowAfter}`,
        watch:`本轮增加 ${r}，流量守恒已恢复`,why:rev.length?'B 接替 A 给 1 供货，A 改送 2。反向弧没有制造任何新容量，它只允许撤销旧决策。':'中间点的流入和流出相等。再看剩余网络，先前的选择还可以调整。'});
    }
    frames.push({graph:g,active:4,accent:minCut.cutEdges,tags:tags(),title:'用一条割证明不能再多送',watch:`流值 ${maxFlow} = 割容量 ${minCut.capacity}`,why:`源侧是 {${minCut.S.join(', ')}}，虚线原弧的容量之和是所有可行流的上界。当前流达到它，因此最优。`});
    return { code:['f ← 0','找增广路，r ← 最小余量','逐弧重取 r′′ ← r，先撤旧流','再加正向流，整条路增广 r','找不到增广路，核对割容量'],frames };
  },
};

export const routing: Record<string,LabCase> = {
  '6.1':shortest,'6.2':mst,'6.3':postman,'6.4':tour,
  '7.1':direction(false),'7.2':direction(true),'7.3':scc,'7.4':directedDistance,'7.5':residual,
};
