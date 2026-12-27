import { degree, type Graph } from '../../core/graph';
import { isDominatingSet, isEdgeCover, isEdgeDominatingSet, isIndependentSet, isMatching, isVertexCover } from '../../core/algorithms/sets';
import { exactColoring, greedyColoring, isProperEdgeColoring } from '../../core/algorithms/coloring';
import { runEuler } from '../../core/algorithms/cycles';
import { dualGraph, facesFromRotation, geometricCrossings, isPlanar, rotationFromPositions } from '../../core/algorithms/planarity';
import { graph, ids, edgeIds, pairsOf, pair, ring, square, triangle, show, type LabCase, type Frame } from './models';

function sets(edges:boolean): LabCase {
  return {
    pick:{target:edges?'edge':'vertex',action:'set',prompt:edges?'点线段选边或取消，下面会重新检查三种条件。':'点圆圈自选一组顶点，点条件查看冲突或遗漏。'},
    choices: edges ? ['只选 2–3','选两端的边','选相邻两边'] : ['只选 2','选 2 和 3','选 1 和 3','三角形只选 1'],
    build(k,selected) {
      const g = k===3 ? graph('123',triangle,'12 23 31') : graph('1234',[[34,100],[123,100],[213,100],[302,100]],'12 23 34');
      const s = selected ?? (edges ? [['23'],['12','34'],['12','23']] : [['2'],['2','3'],['1','3'],['1']])[k];
      const checks = edges ? [isMatching(g,s),isEdgeCover(g,s),isEdgeDominatingSet(g,s)]
        : [isIndependentSet(g,s),isVertexCover(g,s),isDominatingSet(g,s)];
      const contract = edges ? ['已选边不能共用端点','每个点都要接触已选边','每条未选边都须接触已选边']
        : ['已选点之间不能连边','每条边至少有一端入选','每个未选点都须邻接已选点'];
      return {selection:s,code:contract,frames:checks.map((result,i)=>{
        const fail = [...result.conflictEdges ?? [], ...result.uncoveredVertices ?? [], ...result.uncoveredEdges ?? []];
        return { graph:g,active:i,marked:s,accent:fail,
          title:`${edges?'边':'点'}${['独立','覆盖','支配'][i]} · ${result.ok?'满足':'未满足'}`,
          watch:`选${edges?'边':'点'} ${s.length?'{'+(edges ? pairsOf(s) : show(s))+'}':'∅'}${fail.length?'，请看 '+show(fail.map(id=>id.length===1?'点 '+id:'边 '+pair(id))):''}`,
          why:contract[i]+'。'+result.reason.replace(/[。]+$/,'')+'。', tags:Object.fromEntries(s.map(v=>[v,'选'])) };
      }) };
    },
  };
}

function shade(g: Graph, colors:Record<string,number>) {
  const c = (n:number) => Object.keys(colors).filter(v=>colors[v]===n);
  return {graph:g,marked:c(1),accent:c(2),third:c(3),
    tags:Object.fromEntries(Object.entries(colors).map(([v,x])=>[v, '色'+x]))};
}

const edgeColor: LabCase = {
  choices:['翻转双色链','旋转一个扇','偶圈分两班'],
  build(k) {
    const frames:Frame[]=[];
    if (k===2) {
      const g = graph('123456',ring(6),'12 23 34 45 56 61');
      const walk = runEuler(g).result.sequence;
      const colors:Record<string,number> = {};
      for (const [i,e] of walk.entries()) {
        colors[e] = 1 + i%2;
        frames.push({...shade(g,colors),active:i===0?0:1,title:`第 ${i+1} 条边交给第 ${colors[e]} 班`, watch:`已分 ${i+1} / ${walk.length} 条边`,why:'沿闭迹交替分配。每次经过一个点，进边与出边会分到不同班。'});
      }
      const good=isProperEdgeColoring(g,colors).ok;
      frames.push({...shade(g,colors),active:2,title:good?'两个班都组成匹配':'出现冲突',watch:`首边用色 ${colors[walk[0]]}，末边用色 ${colors[walk.at(-1)!]}`,why:'总长度为偶数，首尾也能配对。这一步正是欧拉划分把负担均分给两个子图的直觉。'});
      return {code:['找闭合欧拉迹','交替分配到两组','检查首尾是否异色'],frames};
    }
    const fan = k===1;
    const g = fan ? graph('uabcd',[[164,99],[65,44],[71,160],[284,100],[164,30]],'ua ub uc ad') :
      graph('abcd',[[35,100],[124,100],[212,100],[301,100]],'ab bc cd');
    const cols:Record<string,number> = fan ? {ub:1,uc:2,ad:2} : {ab:1,cd:2};
    const blank = fan ? 'ua':'bc';
    function record(active:number,title:string,watch:string,why:string) {
      const frame = shade(g,cols);
      for(const e of edgeIds(g)) if(!cols[e]) frame.tags[e]='空';
      frames.push({...frame,active,title,watch,why});
    }
    if (fan) {
      record(0,'空位从 ua 开始','扇心 u，邻点序列 a、b、c','a 处没有色 1，可以接过 ub 的颜色。b 处没有色 2，可以接过 uc 的颜色。');
      cols.ua=cols.ub; delete cols.ub;
      record(1,'把空位推到 ub','ua 得到色 1','扇心仍只有一条色 1 的边。我们把颜色搬过去，同时擦掉原处，避免两条同色边在 u 相遇。');
      cols.ub=cols.uc; delete cols.uc;
      record(1,'继续把空位推到 uc','ub 得到色 2','先前检查过 b 可以接收色 2。所以推完后，缺色的位置只会沿扇移动。');
      cols.uc=3;
    } else {
      record(0,'中间一场还没排期','b 缺色 2，c 缺色 1','两个端点各有空档，却没有共同的空档。先从 b 出发找只用 1、2 两色的已染连通分支。');
      // 空边断开左右两段，只交换 b 所在的双色分支。
      const reachable = new Set(['b']);
      for (const u of reachable) for (const e of g.edges) {
        if (cols[e.id] && (e.u===u || e.v===u)) reachable.add(e.u===u?e.v:e.u);
      }
      for (const e of g.edges) if(cols[e.id] && reachable.has(e.u)) cols[e.id]=3-cols[e.id];
      record(1,'交换左段的两个颜色','b 和 c 现在都缺色 1','空边 bc 把两段隔开。左段只有 ab 一场，把它从 1 换到 2，不会改变右段的安排。');
      cols[blank]=1;
    }
    const ok=isProperEdgeColoring(g,cols).ok;
    record(2,ok?'空位填好，逐点核验通过':'仍存在相邻同色边',`使用 ${new Set(Object.values(cols)).size} 色，最大度 ${Math.max(...ids(g).map(v=>degree(g,v)))}`,
      '逐一看每个顶点的所有出场安排。同一顶点没有两条同色边，所以同色的每一组边都是匹配。');
    return { code:fan ? ['按缺色关系构造扇','沿扇逐条前移已有色','补上共同缺色并检查'] :
      ['查未染边两端的空闲色','翻转一整段双色链','使用共同缺色并检查'], frames };
  },
};

const vertexColor: LabCase = {
  choices:['依次 1、2、3、4','先排两端 1、4','先排中间 2、3'],
  build(k) {
    const g = graph('1234',[[35,100],[124,100],[212,100],[301,100]],'12 23 34');
    const r = greedyColoring(g,[...'1234 1423 2314'.split(' ')[k]]);
    const cols:Record<string,number> = {};
    const frames:Frame[] = [];
    for (const v of r.order) {
      const forbidden = Array.from(new Set(g.edges.filter(e=>e.u===v||e.v===v).map(e=>cols[e.u===v?e.v:e.u]).filter(Boolean)));
      cols[v]=r.colors[v];
      frames.push({...shade(g,cols),active:forbidden.length ? 1:0,title:`轮到 ${v}，用色 ${cols[v]}`,watch:`顺序 ${r.order.join(' → ')}，禁用色 ${show(forbidden)}`,why:forbidden.length ? '只看已经染过色的邻居。按从小到大的顺序找第一个没有出现的颜色。':'邻居还没排期，直接选第一个颜色。两端彼此不相邻，即使都用 1 也暂时合法。'});
    }
    const chi = exactColoring(g).chi;
    frames.push({...shade(g,cols),active:2,title:`贪心用了 ${r.uses} 色，色数是 ${chi}`,watch:`这份方案比最优多用 ${r.uses-chi} 色`,
      why:r.uses>chi ? '先排两端都用色 1，随后 2 用色 2，顶点 3 被两个邻居同时封住。切回从左到右就能省一色。':'图里有边，所以一种颜色不够。这次刚好用两种，达到了下界。'});
    return {code:['按顺序查看当前点','避开已染邻点的颜色','和小图精确色数比较'],frames};
  },
};

export function crossingStatus(g:Graph) {
  const {count,pairs} = geometricCrossings(g);
  const hidden = g.edges.some(e=>{
    const a=g.vertices.find(v=>v.id===e.u)!, b=g.vertices.find(v=>v.id===e.v)!;
    const dx=b.x-a.x,dy=b.y-a.y;
    return g.vertices.some(p=>{
      if (p===a||p===b) return false;
      const t = ((p.x-a.x)*dx + (p.y-a.y)*dy)/(dx*dx+dy*dy);
      return t>0&&t<1&&Math.hypot(a.x+t*dx-p.x,a.y+t*dy-p.y)<15;
    });
  });
  return {count, collision:hidden, edges:pairs.flat()};
}

const planar: LabCase = {
  choices:['交叉画法','无交叉画法','换成 K₃,₃'],geometry:true,
  build(k) {
    const g = k===2 ? graph('123ABC',[[51,36],[51,100],[51,164],[285,36],[285,100],[285,164]],'1A 1B 1C 2A 2B 2C 3A 3B 3C') :
      graph('1234',k ? [[31,165],[164,27],[305,165],[164,112]] : square,'12 23 34 41 13 24');
    const ok=isPlanar(g);
    return {code:['移动位置，边集保持不变','数当前直线画法中的交叉','单独检验抽象图的可平面性'],frames:[
      {graph:g,active:0,title:k===0?'把 4 拖到三角形 123 内':'拖动顶点，看交叉怎样变化',watch:'',why:'可以用鼠标、手指或聚焦顶点后按方向键移动。交叉的位置不会自动成为新顶点。'},
      {graph:g,active:1,title:'为什么重画有用',watch:'',why:'橙色虚线标出发生交叉的边。只要找到一个合法的无交叉画法，就有了可平面性的证据。'},
      {graph:g,active:2,title:ok?'该图可平面':'该图不可平面',watch:'',why:ok?'同一个 K₄ 可画成一个三角形加一个内部点。画得难看不改变图的可平面性。':'这里是 6 点 9 边的简单二分图。若它可平面，边数至多是 2×6−4=8，故任何重画都不够。'},
    ]};
  },
};

const face: LabCase = {
  choices:['四边形','加对角线','再接一座桥'],
  build(k) {
    const g=graph(k===2?'12345':'1234',[[56,39],[236,39],[236,163],[56,163],[307,163]],'12 23 34 41'+(k?' 13':'')+(k===2?' 35':''));
    const rotation=rotationFromPositions(g);
    const faces=facesFromRotation(g,rotation);
    const dual=dualGraph(g,rotation);
    const outside = faces.outerFaceIndex;
    const names=faces.faces.map((f,i)=>i===outside?'外':!k||f.edges.includes('12')?'甲':'乙');
    const pos=faces.faces.length===2?[[88,100],[248,100]]:triangle;
    const d:Graph={...dual.graph,vertices:dual.graph.vertices.map((v,i)=>({...v,x:pos[i][0],y:pos[i][1],label:names[i]}))};
    const seen=new Set<string>();
    const simple={...d,edges:d.edges.filter(e=>{
      const key=[e.u,e.v].sort().join('|');
      if(e.u===e.v||seen.has(key))return false;
      seen.add(key);
      return true;
    })};
    const coloring=exactColoring(simple);
    const regions = faces.faces.map((f,i)=>{
      const outer = names[i]==='外';
      return {label:names[i],polygon:outer?'':f.vertices.join(''), x:outer?293:k&&names[i]==='甲'?177:k?111:145, y:outer?75:k&&names[i]==='甲'?74:k?129:102};
    });
    return {code:['每个面放一个代表点','原边两侧的代表点相连','略去自环，合并重边再点染色'],frames:[
      {graph:g,active:0,regions,title:`数到 ${faces.faceCount} 个面`,watch:`n − m + f = ${g.vertices.length} − ${g.edges.length} + ${faces.faceCount} = 2`,why:'封闭区域以外也有一个面。给每个面一个名字，沿每条边找出两侧的两个名字。'},
      {graph:d,active:1,accent:faces.bridges,title:'把相邻地区改画成对偶图',watch:`${d.vertices.length} 个面点，${d.edges.length} 条对偶边`,why:faces.bridges.length?'桥两侧同为外部面，对偶边就折回同一个点形成自环。若强制每条边两侧异色，这里已经无解。':'共享几条边，两个面点间就有几条平行边。与外部面共边的区域也要连到「外」。'},
      {...shade(simple,coloring.colors),active:2,title:`区分相邻的不同面，最少 ${coloring.chi} 色`,watch:`简化后共有 ${simple.edges.length} 条冲突关系`,why:'现在要求的是不同面之间共边才异色。删去自环，合并相同限制，点染色就给出了地图的排色方案。'},
    ]};
  },
};

export const applications:Record<string,LabCase> = {
  '8.1':sets(true),'8.2':sets(false),'9.1':edgeColor,'9.2':vertexColor,'10.1':planar,'10.2':face,
};
