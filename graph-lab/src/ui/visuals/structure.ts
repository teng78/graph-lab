import { adjacency, components, degree, withoutEdges, withoutVertices, type Graph } from '../../core/graph';
import { runDfs } from '../../core/algorithms/dfs';
import { runTreeCheck, runBipartite, runEuler, runHamiltonian } from '../../core/algorithms/cycles';
import { runMinVertexCut, runMinEdgeCut } from '../../core/algorithms/connectivity';
import { findAugmentingPath, runMaxMatching } from '../../core/algorithms/matching';
import { bowtie, graph, ids, edgeIds, ring, pair, pairsOf, show, square, type LabCase, type Frame } from './models';

const tree: LabCase = {
  choices:['四点路','接上首尾','三角形加孤点'],
  build(k) {
    const g = graph('1234',square,['12 23 34','12 23 34 41','12 23 31'][k]);
    const r = runTreeCheck(g).result;
    const extra = edgeIds(g).filter(e => !r.forest.includes(e));
    return { code:['数点和边','DFS 保留发现新点的边','检查连通且没有多余边'], frames:[
      { graph:g, active:0, title:'先看边数够不够', watch:`n = ${r.n}，m = ${r.m}，n − 1 = ${r.n-1}`,
        why:'把各自独立的 n 个点连起来，至少要合并 n−1 次。边数刚好也要查一查是否有人掉队。' },
      { graph:g, active:1, title:`搜索得到 ${r.componentCount} 棵树`, watch:`树边 ${pairsOf(r.forest)}`, marked:r.forest,
        why:'粗线只保留带来新顶点的边。每个分支有一个根，因此森林里恰有 n 减去分支数那么多条边。' },
      { graph:g, active:2, title:r.isTree ? '所有边都用来连接新点' : '图不是一棵树', watch:`分支 ${r.componentCount}，非树边 ${extra.length}`,
        why:extra.length ? '虚线两端已经有一条树路，接回去就闭合成圈。三角形加孤点还说明边数够用也可能不连通。' : '图连通，没有第二条可绕行的路。任取两个点，树路都唯一。', marked:r.forest, accent:extra },
    ] };
  },
};

const parity: LabCase = {
  choices:['偶圈','奇圈','偶圈加对角线'],
  build(k) {
    const g = k === 1 ? graph('12345',ring(5),'12 23 34 45 51') : graph('1234',square,k ? '12 23 34 41 13' : '12 23 34 41');
    const r = runBipartite(g).result;
    const a = ids(g).filter(v => r.colors[v] === 0), b = ids(g).filter(v => r.colors[v] === 1);
    const conflict = g.edges.filter(e => a.includes(e.u) && a.includes(e.v) || b.includes(e.u) && b.includes(e.v));
    const colors = Object.fromEntries([...a.map(v=>[v,'甲']), ...b.map(v=>[v,'乙'])]);
    return { code:['先把起点放进甲组','沿边给新点分到另一组','同组有边就追出奇圈'], frames:[
      { graph:g, active:0, title:'给 1 一个起始颜色',watch:'甲组 = {1}',why:'若一个点只能属于一队，它的每个邻居就只能在另一队。交换两组名字不影响冲突。', marked:['1'],tags:{1:'甲'} },
      { graph:g, active:1, title:'沿边交替分组',watch:`甲 {${a.join(',')}}，乙 {${b.join(',')}}`, why:'只看带标签的顶点。试着找出第一条两端标签相同的边。',marked:a,accent:b,tags:colors },
      { graph:g, active:2, title:r.bipartite ? '所有边都跨组' : '绕了奇数步，换不回起始颜色',watch:r.bipartite ? '存在合法二分' : `奇圈经过 ${pairsOf(r.oddCycle!.edges)}`, why:r.bipartite ? '二分的具体名单就是可行性证明。试着再接一条对角线。' : `同组冲突边 ${pairsOf(conflict.map(e=>e.id))}。追溯两端到公共祖先，树上是偶数步，再加冲突边就成了奇圈。`, marked:a, accent:[...b,...conflict.map(e=>e.id)],tags:colors },
    ] };
  },
};

function visits(ham: boolean): LabCase {
  return { choices:['共点双环','五边形','完全图 K₄'],
    build(k) {
      const g = k === 0 ? bowtie() : k === 1 ? graph('12345',ring(5),'12 23 34 45 51') :
        graph('1234',[[30,162],[164,28],[306,162],[164,113]],'12 13 14 23 24 34');
      const eu = runEuler(g).result, ha = runHamiltonian(g,{cycle:true}).result;
      const cut = runDfs(g).result.cutVertices;
      const euler: Frame = { graph:g, active:ham ? 2 : 1, title:eu.type === 'circuit' ? '可以闭合扫遍每条边' : '不存在闭合的欧拉迹',
        watch:eu.type === 'circuit' ? eu.vertexSequence.join(' → ') : `奇度点 ${show(eu.oddVertices)}`,
        why:eu.type === 'circuit' ? '每个路口进出配成对，顶点可以经过多次。图中线上的号码是经过这条边的次序。' : '每次进出消耗两个边端。只要还有奇度点，就不能把所有边恰好走一次再回到原处。',
        marked:eu.sequence, accent:eu.oddVertices,tags:Object.fromEntries(eu.sequence.map((e,i)=>[e,String(i+1)])) };
      const hamilton: Frame = { graph:g, active:ham ? 1 : 2, title:ha.exists ? '能绕一圈访问所有点' : '找不到经过每一点一次的圈',
        watch:ha.exists ? [...ha.sequence,ha.sequence[0]].join(' → ') : `割点 ${show(cut)}`,
        why:ha.exists ? '粗线给出一个具体的圈。余下的边不必使用，回到起点只是为了闭合。' : '若有哈密尔顿圈，删去任何一点还剩一条穿过所有其余点的路。删去 3 却会分裂成两块。',
        marked:ha.edgeSequence, accent:cut };
      const checkEdge = '检验每条边一次的闭迹', checkPoint = '检验每个点一次的圈';
      return { code:['数各点的边端',ham ? checkPoint : checkEdge,ham ? checkEdge : checkPoint], frames:[
        { graph:g,active:0,title:ham ? '先问每一站能否只到一次' : '先问每段路能否只走一次',watch:`${ids(g).length} 个点，${g.edges.length} 条边`, tags:Object.fromEntries(ids(g).map(v=>[v,'度 '+degree(g,v)])),why:'从同一张图出发，分别把边和顶点当作待完成的清单。两个问题的答案可能相反。' },
        ham ? hamilton : euler, ham ? euler : hamilton,
      ] };
    } };
}

// 按教材算法 4.1 保留根的第一个孩子所对应的边，最后清栈。相邻表按顶点号确定次序。
const blocks: LabCase = {
  choices:['从 1 出发','从割点 3 出发','再接一条 2–4'],
  build(k) {
    const g = bowtie(k===2?'24':'');
    if (k===2) g.vertices[2].y = 139;
    const start = k===1?'3':'1';
    const run = runDfs(g,{start}).result;
    const stack:string[] = [];
    const frames:Frame[] = [];
    const adj = adjacency(g);
    let count = 0;
    function pop(until?: string) {
      const block:string[] = [];
      while (stack.length) {
        const x = stack.pop()!;
        block.push(x);
        if (x === until) break;
      }
      count++;
      frames.push({ graph:g,active:until ? 2 : 3, marked:[...stack],accent:block,
        title:until ? `弹到 ${pair(until)} 为止` : '根已结束，输出留在栈中的块',
        why:until ? '这批边无法绕过分界点再回到更早的区域。橙色虚线组成刚分出的一个块。' : '第一个孩子那批边还留在栈中。无论根是不是割点，结束时都不能把这一块漏掉。',
        watch:`第 ${count} 块 {${block.join(', ')}}，栈 [${stack.join(', ')}]` });
    }
    function walk(u:string) {
      let children = 0;
      for (const {to:v,edge} of adj.get(u)!) {
        const child = run.parentEdge[v] === edge;
        const back = run.backEdges.includes(edge) && run.d[v] < run.d[u];
        if (!child && !back) continue;
        stack.push(edge);
        frames.push({ graph:g,active:0,marked:[...stack],accent:[edge],title:`${back?'回边':'树边'} ${pair(edge)} 入栈`,
          watch:`栈 [${stack.join(', ')}]`,why:back ? '回边只在由后代指向祖先时入栈一次。它还可能把一批边黏在同一个块里。' : '先把新走的树边存起来。等孩子搜索完，才知道它是不是一个块的入口。' });
        if (!child) continue;
        children++;
        walk(v);
        const root = u === start;
        const boundary = root ? children >= 2 : run.low[v] >= run.d[u];
        frames.push({graph:g,active:1,marked:[...stack],accent:[u,v],title:`从 ${v} 回到 ${u}`,
          watch:root ? `根的树孩子数 = ${children}` : `low[${v}] = ${run.low[v]}，d[${u}] = ${run.d[u]}`,
          why:boundary ? '已经到达一个分界点，接着输出这个孩子的块。' : root ? '这是根的第一个孩子，暂留它的边。' : '还有回边连到更早的祖先，边栈暂时保留。'});
        if (boundary) pop(edge);
      }
    }
    walk(start);
    if (stack.length) pop();
    return {code:['树边或向祖先的回边入栈','核对根孩子数或 low 判据','弹出到入口树边为止','搜索结束，输出剩余边'],frames};
  },
};

const cut: LabCase = {
  choices:['共点双环','补一条 2–4'],
  build(k) {
    const g = bowtie(k?'24':'');
    if (k) g.vertices[2].y = 140;
    const v = runMinVertexCut(g,'1','5').result, e = runMinEdgeCut(g,'1','5').result;
    const byV = withoutVertices(g,v.cut!), byE = withoutEdges(g,e.cut!);
    const split = (a:Graph) => components(a).map(c=>'{' + c.join(',') + '}').join('  ');
    return {code:['固定不相邻的两端 1 与 5','搜索最小内部点割','搜索最小边割'],frames:[
      {graph:g,active:0,title:'不允许直接拿掉两端',watch:'起点 1，终点 5',marked:['1','5'],why:'先想封掉哪些中间站，再想只停运线路。不论哪种方式，目标都是让 1 去不了 5。'},
      {graph:byV,active:1,title:`删除 ${v.size} 个中间站就够了`,watch:`删点 ${show(v.cut!)}，剩 ${split(byV)}`,marked:components(byV)[0],accent:components(byV)[1],why:'把内部点拆成入站和出站，中间限制容量 1。最小割找出一组要封掉的站。'},
      {graph:byE,active:2,title:`至少停运 ${e.size} 条边`,watch:`删边 ${pairsOf(e.cut!)}，剩 ${split(byE)}`,marked:components(byE)[0],accent:components(byE)[1],why:'恢复全部顶点，只在每条道路上限制容量 1。经过同一座车站的两条路线也可能完全不共享道路。'},
    ]};
  },
};

const augment: LabCase = {
  choices:['只选中间','已经选了两头','六点长链'],
  build(k) {
    const g = k===2 ? graph('123456',[[33,55],[168,55],[303,55],[303,145],[168,145],[33,145]],'12 23 34 45 56') :
      graph('1234',[[36,100],[125,100],[211,100],[300,100]],'12 23 34');
    const m = [['23'],['12','34'],['23','45']][k];
    const p = findAugmentingPath(g,m).result;
    const next = edgeIds(g).filter(id => m.includes(id) !== p.edges.includes(id));
    const free = ids(g).filter(v=>!m.some(e=>e.includes(v)));
    return {code:['找未饱和端点','沿未选、已选边交替走','M ← M 与路径边集的对称差'],frames:[
      {graph:g,active:0,marked:m,accent:free,title:'粗实线是已有配对',watch:`M = {${m.join(', ')}}，未配 ${show(free)}`,why:free.length ? '两端都想加入，但眼前的岗位已被占去。试试允许中途的人换位。' : '每个顶点都有搭档，已经没有可用的增广路端点。'},
      {graph:g,active:1,marked:m,accent:p.edges.filter(e=>!m.includes(e)),title:p.found?'交替走到另一个空位':'没有增广路',watch:p.found ? p.vertices.join(' → ') : '所有顶点都已饱和',why:p.found ? '橙色虚线准备加入，路径上的粗实线准备退出。两端各得一次机会，中间人有进有出。' : '没有增广路时，贝尔热判据保证当前匹配已经最大。'},
      {graph:g,active:2,marked:next,title:p.found?'同时翻转，净增加一对':'保留原来的最大匹配',watch:`|M| 从 ${m.length} 到 ${next.length}，最大值 ${runMaxMatching(g).result.size}`,why:p.found ? '路径首尾都是待选边，所以待选边恰好多一条。不要只添第一条就停，那样会共用端点。' : '所有点都在匹配里，条数达到顶点数的一半。'},
    ]};
  },
};
const hall: LabCase = {
  choices:['两人抢一岗','给 B 多一项选择','再给 A 一条路'],
  build(k) {
    const g = graph('ABC123',[[70,36],[70,100],[70,164],[264,36],[264,100],[264,164]],'A1 B1 C2 C3' + (k ? ' B2' : '') + (k===2?' A2':''));
    const subsets = ['A','B','C','AB','AC','BC','ABC'].map(s => {
      const edges = g.edges.filter(e=>s.includes(e.u));
      return {s,edges:edges.map(e=>e.id),n:Array.from(new Set(edges.map(e=>e.v))).sort()};
    });
    const bad = subsets.find(x=>x.n.length<x.s.length);
    const best = runMaxMatching(g).result;
    const frames:Frame[] = [subsets[0],subsets[1],bad ?? subsets[3]].map((row,i)=>({
      graph:g,active:i===2 ? 1 : 0, marked:[...row.s,...row.edges],accent:row.n,
      title:`看 ${row.s.split('').join('、')} 的候选岗位`,watch:`|S| = ${row.s.length}，N(S) = {${row.n.join(', ')}}`,
      why:row.n.length < row.s.length ? '两人的名单里都写了同一个岗位，并集只能算一次。这个子集已经足以否定满配。' :
        i===2 ? '这一组通过。要保证可行，还得检查所有其他子集。' : '个人有一个候选只说明单点集合通过。接下来把两个人的名单合并。',
    }));
    frames.push({graph:g,active:2,marked:best.matching,title:bad ? '存在供不应求的子集' : '七个非空子集全部通过',
      watch:`最大匹配 ${best.size} 对 · ${pairsOf(best.matching)}`,why:bad ? '这里给出一份实际最大匹配。无论如何换位，总有人落选。' : '左右两侧人数相同，所有左侧子集都满足霍尔条件，图中粗线是一份完美匹配。'});
    return {code:['选左侧子集 S','把所有候选人选取并集','比较 |N(S)| 与 |S|，核验匹配'],frames};
  },
};

export const structure: Record<string, LabCase> = {
  '3.1':tree,'3.2':parity,'3.3':visits(false),'3.4':visits(true),'4.1':blocks,'4.2':cut,'5.1':augment,'5.2':hall,
};
