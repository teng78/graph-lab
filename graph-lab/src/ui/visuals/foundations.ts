import { adjacency, componentCount, components, degree, outAdjacency, removeEdge, removeVertex, type Graph } from '../../core/graph';
import { runDfs } from '../../core/algorithms/dfs';
import { bowtie, fmtNumber, graph, ids, edgeIds, pair, pairsOf, ring, square, without, type LabCase, type Model, type Frame } from './models';

function average(g: Graph) {
  return 2 * g.edges.length / g.vertices.length;
}
const degrees = (g: Graph) => Object.fromEntries(ids(g).map(id => [id, '度 ' + degree(g, id)]));

const deletion: LabCase = {
  choices: ['删叶子', '删孤立点', '删最高度点', '删三角形顶点'],
  pick:{target:'vertex',action:'one',prompt:'点任意顶点作为删除对象。你猜平均度会升还是降？'},
  build(k,selection) {
    const g = graph(k === 3 ? '123' : '1234', [[36,100],[160,35],[160,165],[295,165]], '12 23 31' + (k === 0 || k === 2 ? ' 34' : ''));
    const v = selection?.[0] ?? (k < 2 ? '4' : '3');
    const edges = g.edges.filter(e => e.u === v || e.v === v).map(e => e.id);
    const next = removeVertex(g, v);
    const change = average(next) - average(g);
    const stats = (a: Graph) => `n = ${a.vertices.length}，m = ${a.edges.length}，平均度 = ${fmtNumber(average(a))}`;
    return { selection:[v], code: ['a ← 2m / n', '删 v，邻点也损失边端', 'a′ ← 2m′ / (n − 1)'], frames: [
      { graph: g, title: '先把所有边端数一遍', why: `每条边贡献两个端点。准备删去顶点 ${v}，先猜剩下各点的度怎样变。`, watch: stats(g), active: 0, tags: degrees(g), accent: [v] },
      { graph: g, title: `将失去 ${edges.length} 条边`, why: edges.length ? '虚线标出将被撤掉的边。除了被删顶点，另一端的度也跟着扣减。' : '孤立点没有相邻的边。分子不变，分母少了一个。', watch: `度数和少 ${g.edges.length * 2 - next.edges.length * 2}，顶点少 1`, active: 1, accent: [v,...edges], tags: degrees(g) },
      { graph: next, title: `平均度${change > 0 ? '上升' : change < 0 ? '下降' : '不变'}`, why: `删前是 ${fmtNumber(average(g))}，删后是 ${fmtNumber(average(next))}。不能只把度数表中被删除的一项划掉。`, watch: stats(next), active: 2, tags: degrees(next) },
    ] };
  },
};

const encoding: LabCase = {
  choices: ['三站两条路', '再加一条 12', '给 2 加自环'],
  build(k) {
    const g = graph('123', [[49,137],[168,64],[287,137]], ['12 23', '12 12b 23', '12 23 22'][k]);
    const arr = ids(g);
    const inc = arr.map(a => g.edges.map(e => Number(e.u === a) + Number(e.v === a)));
    const adj = arr.map(a => arr.map(b => g.edges.reduce((s,e) => s + Number(e.u === a && e.v === b) + Number(e.u === b && e.v === a), 0)));
    const product=inc.map(row=>inc.map(other=>row.reduce((s,x,j)=>s+x*other[j],0)));
    const dot=product[1];
    function tab(caption:string,data:number[][],headers=arr) {
      return { caption, headers, rowNames:arr, data, highlight:headers.map((_,i):[number,number]=>[1,i]) };
    }
    const common = { graph:g, marked:['2', ...edgeIds(g)], tags: degrees(g) };
    return { code: ['A[2,j] ← 2 与 j 的连边数', 'M[2,e] ← 边 e 在 2 的端数', 'B[2,j] ← M[2] · M[j]'], frames: [
      { ...common, active:0, table:tab("邻接矩阵 A",adj), title:'横着读第 2 行', watch:`A[2] = [${adj[1].join(', ')}]`, why: '按顶点 1、2、3 排列。重边在同一格累加，自环在对角格加 2，所以这一行的和正是顶点 2 的度。' },
      { ...common, active:1, table:tab("关联矩阵 M",inc,g.edges.map((_,i)=>"e"+(i+1))), title:'每条边单独占一列', watch:`M[2] = [${inc[1].join(', ')}]`, why:`列依次是 ${pairsOf(edgeIds(g))}。哪怕两列完全一样，也代表两条不同的边。` },
      { ...common, active:2, table:tab("两行的内积 MMᵀ",product), title:'把两份乘客名单逐项相乘再求和', watch:`(MMᵀ)[2] = [${dot.join(', ')}]`, why:`第 2 行和第 1 行有 ${dot[0]} 个共同的普通边端对。与自己做内积得到 ${dot[1]}，等于度 ${degree(g,'2')} 加对角元 ${adj[1][1]}。` },
    ] };
  },
};

const isomorphism: LabCase = {
  choices: ['一个六边形', '两个三角形'],
  build(k) {
    const g = k ? bowtiesApart() : graph('123456', ring(6), '12 23 34 45 56 61');
    const cs = components(g);
    const ds = ids(g).map(v => degree(g,v)).sort((a,b) => b-a);
    return { code: ['D ← 降序排列各点的度', 'S ← 从 1 可达的点', '分支数量不同 ⇒ 不同构'], frames:[
      { graph:g, active:0, title:'换一张图，比较这行数', watch:`D = [${ds.join(', ')}]`, why:'两图每个点都有两个邻居，度数无法告诉你这些邻居属于几个圈。', tags:degrees(g) },
      { graph:g, active:1, title:'给能从 1 到达的点涂色', watch:`S = {${cs[0].join(', ')}}`, why:'沿着边传播标记，直到无法再扩展。换一种摆放方式也不会改变这组可达的点。', marked:cs[0] },
      { graph:g, active:2, title:`共 ${cs.length} 个连通分支`, watch:cs.map(c => '{' + c.join(',') + '}').join('  '), why:'同构会把每条路对应到另一张图上的路。即使度序列一样，分支数不同也足以排除同构。', marked:cs[0], accent:cs[1] },
    ] };
  },
};
export function bowtiesApart() {
  return graph('123456', [[27,163],[86,37],[144,163],[192,163],[250,37],[309,163]],'12 23 31 45 56 64');
}

const complement: LabCase = {
  choices:['四点路', '四点星', '四边形'],
  build(k) {
    const start = graph('1234', k === 1 ? [[154,103],[40,103],[268,35],[268,165]] : square, ['12 23 34','12 13 14','12 23 34 14'][k]);
    const all = ['12','13','14','23','24','34'];
    const flip = (g: Graph): Graph => ({ ...g, edges:all.filter(x => !edgeIds(g).includes(x)).map(id => ({ id,u:id[0],v:id[1],w:1 })) });
    const g2 = flip(start), g3 = flip(g2);
    const pointSet = k === 1 ? ['2','3','4'] : ['1','3'];
    return {code:['先选两两不相邻的点 S', 'E′ ← 全部点对 ∖ E', 'E″ ← 全部点对 ∖ E′'], frames: [start,g2,g3].map((g,i) => ({
      graph:g, active:i, title:['先圈出一个独立集','补图里它们变成团','再取补，边集全部复原'][i],
      watch:`E = {${edgeIds(g).join(', ')}}`,
      why:i === 1 ? '每个不同点对恰好翻转一次。标出的点现在两两相邻，原图中的独立集就变成了团。'
        : i === 0 ? '着色的点互不相邻。把每一对不同顶点之间的有边、无边交换，预测哪些边会出现。'
        : '顶点标签没有移动。原来存在的边全部回来了，原来缺的边一条也没有多出。',
      marked:pointSet.concat(g.edges.filter(e => pointSet.includes(e.u) && pointSet.includes(e.v)).map(e => e.id)),
    }))};
  },
};

export function traversal(g: Graph, start: string, dfs: boolean): Model {
  const adj = g.directed ? outAdjacency(g) : adjacency(g);
  const dist = new Map([[start,0]]);
  const frames: Frame[] = [];
  const queue = [start];
  const chosen: string[] = [];
  const order: string[] = [];
  function snap(v: string, active: number, title: string, why: string) {
    frames.push({ graph:g, active, title, why, watch:`${dfs ? '调用栈' : '队列'} [${queue.join(', ')}]    已访问 ${order.join(' → ') || '∅'}`,
      marked:[...dist.keys(), ...chosen], accent:v ? [v] : [],
      tags:Object.fromEntries(ids(g).map(x => [x,dfs ? (order.includes(x) ? '#' + (order.indexOf(x)+1) : '') : 'd=' + (dist.get(x) ?? '∞')])) });
  }
  function visit(u: string) {
    order.push(u);
    snap(u,0,`进入 ${u}`, '新房间先做访问标记。栈顶记录当前所在的位置。');
    for (const {to,edge} of adj.get(u)!) {
      if (dist.has(to)) continue;
      queue.push(to); dist.set(to,dist.get(u)!+1); chosen.push(edge);
      snap(to,1,`从 ${u} 钻入 ${to}`, '父调用挂起。先走完新发现的这条分支，再回头看剩下的邻点。');
      visit(to);
    }
    queue.pop();
    snap(u,2,`${u} 的调用结束`, queue.length ? `已经没有没试过的出口，回到 ${queue[queue.length-1]}。` : '起点也已出栈。这一次搜索访问完了整个可达区域。');
  }
  if (dfs) visit(start);
  else {
    snap(start,0,`起点 ${start} 距离为 0`,'先在入队时标记，避免两位前驱把同一个点送进队列两次。');
    while (queue.length) {
      const u = queue.shift()!; order.push(u);
      snap(u,1,`取出队首 ${u}`,'现在能通过一条边走到的新点，距离都比当前点多 1。');
      for (const {to,edge} of adj.get(u)!) {
        if (dist.has(to)) continue;
        dist.set(to,dist.get(u)!+1); queue.push(to); chosen.push(edge);
        snap(to,2,`首次到达 ${to}，距离 ${dist.get(to)}`, `由 ${u} 进入，${dist.get(u)} + 1 = ${dist.get(to)}。新点排在队尾，层次不会倒退。`);
      }
    }
    const missing = ids(g).filter(v => !dist.has(v));
    snap('',3,'队列已空', missing.length ? `从 ${start} 到不了 ${missing.join('、')}。箭头限制了扩散方向。` : '看各点下方的数字。它们是从起点开始最少需要走的边数。');
  }
  return { code: dfs ? ['标记 u，记入访问顺序','对未访邻点 v 调用 DFS(v)','出口用尽，返回父调用']
    : ['d[s] ← 0，s 入队','u ← 取出队首','d[v] ← d[u]+1，v 入队','返回距离表'], frames };
}

function traverseLab(dfs: boolean): LabCase {
  return { choices:dfs ? ['深度优先','同图改用 BFS','换到 3 出发'] : ['从 1 扩散','从 3 扩散','同图改用 DFS'],
    build(k) { return traversal(bowtie('',true), (dfs ? k === 2 : k === 1) ? '3' : '1', dfs ? k !== 1 : k === 2); } };
}

const low: LabCase = {
  choices:['只回到 3','加边 2–6','删边 5–3'],
  build(k) {
    const g = k === 2 ? without(bowtie('',true),'53') : bowtie(k === 1 ? '26' : '',true);
    if (k === 1) {
      g.vertices.find(v => v.id === '5')!.y = 117;
      g.vertices.find(v => v.id === '6')!.y = 174;
      g.vertices.find(v => v.id === '2')!.y = 174;
    }
    const r = runDfs(g,{start:'1'}).result;
    const h = r.low['4'], d = r.d['3'];
    const comp = h === d ? '=' : h < d ? '<' : '>';
    const noV = removeVertex(g,'3'), noE = removeEdge(g,'34');
    const level = `low[4] = ${h} ${comp} ${d} = d[3]`;
    const tags = Object.fromEntries(ids(g).map(v => [v,`${r.d[v]}/${r.low[v]}`]));
    const parts = (a: Graph) => `连通分支 ${componentCount(a)} 个 · ${components(a).map(c => c.join('')).join(' / ')}`;
    return { code:['回溯，读孩子最终的 low','若 low[4] > d[3] 则 34 是桥','若 low[4] ≥ d[3] 则 3 是割点'],frames:[
      { graph:g, active:0, title:`从 4 返回 3，先看 ${comp} 号`, watch:level,
        why:'点下方依次是发现号和 low，实线给出向上的绕行方向。比较三种改边情形，再分别试删边和删点。',
        tags, accent:['3','4','34'],marked:k === 0 ? ['45','53'] : k === 1 ? ['45','56','26'] : [] },
      { graph:noE, active:1, title:r.bridges.includes('34') ? '3–4 是桥' : '3–4 有替代路线', watch:parts(noE),
        why:h > d ? '子树连 3 都回不去。断开这条边，两侧立即分离。' : '删的是一段通道。绕行仍然可以经过 3，等号就够用。', marked:components(noE)[0],accent:components(noE)[1] },
      { graph:noV, active:2, title:r.cutVertices.includes('3') ? '3 是割点' : '这次能完全绕过 3', watch:parts(noV),
        why:h < d ? '回边直达更早的 2。删去大厅 3，左右仍能由 2–6 连接。' : '删点连同它的所有通道一起删。哪怕能返回 3，也必须再到更早的祖先才能保住连通。', marked:components(noV)[0], accent:components(noV)[1] },
    ]};
  },
};

export const foundations: Record<string,LabCase> = {
  '1.1':deletion,'1.2':encoding,'1.3':isomorphism,'1.4':complement,
  '2.1':traverseLab(true),'2.2':low,'2.3':traverseLab(false),
};
