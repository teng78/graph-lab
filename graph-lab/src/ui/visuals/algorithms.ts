import { outAdjacency, type Graph } from '../../core/graph';
import { runScc } from '../../core/algorithms/directed';
import { isMatching } from '../../core/algorithms/sets';
import { graph, ids, weights, pair, pairsOf, type Frame, type LabCase } from './models';

// 同一朵花，从自由点 1 经匹配边 23 到花托；外部自由点为 8。
const blossom:LabCase={
  choices:['出口接 7','出口接 6','没有出口'],
  build(k){
    const exit=['78','68',''][k];
    const g=graph('12345678',[[24,100],[80,100],[140,100],[194,30],[257,65],[253,128],[192,161],[311,176]],
      '12 23 34 45 56 67 73 '+exit);
    const compact=graph('12B8',[[33,104],[123,104],[213,104],[303,104]],'12 2B'+(exit?' B8':''));
    const match=['23','45','67'];
    const rim=['34','45','56','67','73'];
    const frames:Frame[]=[
      {graph:g,active:0,title:'从未配对的 1 走到花托 3',watch:'当前匹配 {2–3，4–5，6–7}，尚未配对的是 1 和 8',
        why:'绿色粗线代表已匹配。沿 1–2 非匹配边进入，再沿 2–3 匹配边走出。到达 3 时已经走了偶数步。',marked:match,accent:['1','12','8'],third:['3']},
      {graph:g,active:1,title:'顺时针或逆时针都能从 3 出发',watch:'奇圈 3–4–5–6–7–3  ·  内部两对搭档',
        why:'圈长为 5。只有花托 3 碰到的两条圈边都没进匹配，其余各点恰好被一条圈内的匹配边覆盖。',marked:match,accent:rim.filter(e=>!match.includes(e)),third:['3']},
      {graph:compact,active:2,title:'把奇圈暂时缩成 B',watch:'收缩后只保留匹配边 2–B',
        why:exit?'搜索只看见 1–2–B–8。现在从 B 通往 8 的是非匹配边，展开时必须用一条匹配边到达出口。':'8 与其他点隔开，再转多少圈也找不到增广路。收缩不会凭空产生新出口。',marked:['2B'],third:['B'],accent:['12',...(exit?['B8']:[])]},
    ];
    if(exit){
      const inside=k===0?['34','45','56','67']:['73','67'];
      const path=['12','23',...inside,exit];
      const next=g.edges.map(e=>e.id).filter(e=>path.includes(e)!==match.includes(e));
      const valid=isMatching(g,next);
      frames.push({graph:g,active:3,title:k===0?'去 7 要绕远，不能从 3 抄近道':'出口换到 6，改走另一侧',
        watch:'还原  '+(k===0?'1–2–3–4–5–6–7–8':'1–2–3–7–6–8'),
        why:'从花托到出口有两种走法，长度一奇一偶。选偶数步的那一段，才能让绿色和橙色交替，且首尾都是未选边。',
        marked:match,accent:path.filter(e=>!match.includes(e)),third:['3',exit[0]]});
      frames.push({graph:g,active:4,title:valid.ok&&next.length===match.length+1?'翻转后多一对，八个点都有搭档':'重新检查交错性',
        watch:'新匹配  '+pairsOf(next),why:'沿路上的旧搭档拆开，把原来未选的边配上。路外搭档不动。两头的人被配上，内部每人仍恰好有一个搭档。',marked:next});
    }
    return {code:['顺着花梗进入','识别奇圈和花托','收缩成一个点 B','按出口展开偶长段','沿增广路翻转'],frames};
  },
};

// 故意按教材的松弛循环手算反例。正式实验仍对不满足非负前提的输入作拦截。
const rebate: LabCase={
  choices:['返还 2','没有返还','再收 2'],
  build(k){
    const g=graph('sabc',[[35,110],[163,39],[163,165],[304,39]],'sa sb ab ac',false,[2,3,[-2,0,2][k],1]);
    const cost=Object.fromEntries(g.edges.map(e=>[e.id,e.w]));
    const d:Record<string,number>={s:0,a:Infinity,b:Infinity,c:Infinity};
    const pending=new Set(ids(g)),tags=weights(g),done:string[]=[];
    const frames:Frame[]=[];
    const label=()=>ids(g).map(v=>`${v}=${isFinite(d[v])?d[v]:'∞'}`).join('，');
    frames.push({graph:g,tags,active:0,title:'先猜从 s 到 c 最便宜的走法',watch:label(),accent:['ab'],
      why:k===0?'负权违反迪杰斯特拉算法的前提。这里只模拟强行运行的结果，并枚举不重复顶点的路与它对照。':'所有边的权都非负。再按当前最小标号依次确定各点，和负权情形比较。'});
    while(pending.size){
      const x=[...pending].sort((a,b)=>d[a]-d[b])[0];
      pending.delete(x);done.push(x);
      const changes:string[]=[];
      const changedEdges:string[]=[];
      for(const e of g.edges.filter(e=>e.u===x||e.v===x)){
        const y=e.u===x?e.v:e.u;
        const alt=d[x]+e.w;
        if(alt>=d[y])continue;
        d[y]=alt;changes.push(`${y} 改为 ${alt}${pending.has(y)?'':'（已取出）'}`);changedEdges.push(e.id);
      }
      const why=x==='b'&&k===0?'a 已取出。此时 a 的负标签来自 s–a–b–a，重复用了 a。算法不会再从 a 更新 c。':
        x==='a'?'先给 c 记下经 a 的费用。a 从待处理集合移除，以后即使出现便宜走法，也不会再从这里出发。':
        '从仍在队伍里的点选最小标号，逐条试着更新邻点。比较它与上一步的数字。';
      frames.push({graph:g,tags,active:1,title:`取出 ${x}，${changes.join('，')||'没有更小的标签'}`,watch:label(),why,marked:[...done],accent:[x,...changedEdges]});
    }
    const direct=cost.sa+cost.ac, via=cost.sb+cost.ab+cost.ac;
    const best=Math.min(direct,via);
    frames.push({graph:g,tags,active:2,title:`真实最短路 ${best}，算法给出 ${d.c}`,
      watch:`s–a–c 花 ${direct}，s–b–a–c 花 ${via}`,marked:via<direct?['sb','ab','ac']:['sa','ac'],
      why:best===d.c?'两条简单路逐条核算，结果正确。换成返还 2，观察已结算的 a。':'先多花一元到 b，随后获得返还，反而更省。这里按教材只比较不重复顶点的路。如果允许在负边上来回走，费用甚至没有下界。'});
    return {code:['看清边权正负','模拟取出与松弛','和两条简单路核对'],frames};
  },
};

const tarjan:LabCase={
  choices:['单向出口','搭一条回程','从末端指向已分组的点'],
  build(k){
    const g=graph('ABCDE',k===1?[[62,172],[37,44],[153,64],[286,43],[286,155]]:[[36,43],[36,155],[149,100],[286,43],[286,155]],
      'AB BC CA DE ED '+['CD','CD EA','DC'][k],true);
    const s=runScc(g);
    const frames:Frame[]=[];
    const actions:Record<string,number>={enter:0,'back-arc':1,'cross-arc':1,return:2,component:3,done:4};
    for(const step of s.steps){
      if(!(step.kind in actions))continue;
      const state=step.state!;
      const stack=state.stack??[], calls=state.callStack??[];
      const tags=Object.fromEntries((state.table?.rows??[]).flatMap(r=>r.cells[1].value==='—'?[]:[[r.key,r.cells[1].value+'/'+r.cells[2].value]]));
      const tagged=Object.entries(step.edgeMarks??{}).filter(([,roles])=>roles.includes('current')).map(x=>x[0]);
      const current=calls.at(-1);
      const app=step.kind==='done';
      const watch=app?s.result.components.map(c=>'{'+c.join(', ')+'}').join('  '):
        '递归栈 ['+calls.join(' ')+']    分量栈 ['+stack.join(' ')+']';
      const why=step.kind==='enter'?'点旁标发现时刻 / low。新点同时压入两只栈。递归返回会退出调用栈，但不一定退出分量栈。':
        step.kind==='component'?'这个点的 low 等于自己的发现号。把它和分量栈里压在它上方的点一起弹出，恰好圈出一个强连通分支。':
        step.kind==='cross-arc'?'箭头指向的点已经归过组，即使发现时间很早，也不能再拿它压低当前的 low。':
        app?'每次从分量栈弹出的一组就是一个缩点。比较能否回程，观察出栈分组怎样改变。':step.why;
      frames.push({graph:g,active:actions[step.kind],title:step.title,watch,why,tags,
        marked:app?s.result.components[0]:stack,accent:app?s.result.components[1]:[...tagged,...(current?[current]:[])],
        third:app?[]:ids(g).filter(id=>tags[id]&&!stack.includes(id))});
    }
    return {code:['发现顶点，同时入两栈','查指向的点还在分量栈吗','递归返回，读孩子的 low','low = d，弹出整个分支','查看最终分组'],frames};
  },
};

const orientedPowers:LabCase={
  choices:['沿环单行','反转 A→B','加一条 A→C'],
  build(k){
    const g=graph('ABC',[[55,152],[168,35],[281,152]],['AB BC CA','BA BC CA','AB BC CA AC'][k],true);
    const adj=outAdjacency(g),keys=ids(g);
    const a=keys.map(x=>keys.map(y=>Number(adj.get(x)!.some(e=>e.to===y))));
    let power=a;
    const frames:Frame[]=[];
    let d=Infinity;
    for(let t=1;t<=3;t++){
      if(t>1)power=power.map(row=>keys.map((_,j)=>row.reduce((s,n,i)=>s+n*a[i][j],0)));
      const val=power[0][2];
      if(val)d=Math.min(d,t);
      const back=power[2][0];
      frames.push({graph:g,active:t-1,title:`恰走 ${t} 步，A 到 C 有 ${val} 种走法`,
        watch:`看左下和右上  ·  C 到 A 有 ${back} 种，A 到 C 有 ${val} 种`,
        why:t===1?'行表示出发点，列表示终点。有向图的矩阵无须对称，两个方向必须分开算。':
          t===2?'三点图中不重复顶点的路最多两步。到这里仍为零且一步也不可达，就不能从 A 走到 C。':
          '超过两步还在统计的是允许重复顶点的有向路线。对角格变亮代表走回了自己。',
        table:{caption:['A','A²','A³'][t-1],headers:keys,data:power,highlight:[[0,2],[2,0]]},marked:keys.filter((_,i)=>power[0][i]>0),accent:['A']});
    }
    frames.push({graph:g,active:3,title:`从 A 到 C 的有向距离为 ${isFinite(d)?d:'∞'}`,watch:'反方向 C 到 A 的距离为 1',
      why:'每一步走法只沿箭头扩展。查看各次幂中指定格子第一次出现正数的位置。调换行列，得到的首个位置可能不同。',
      marked:d===1?['AC']:d===2?['AB','BC']:[],accent:['CA']});
    return {code:['一步可达','接一条出弧','再走一步','两个方向分别查距离'],frames};
  },
};
export const algorithms:Record<string,LabCase>={blossom,rebate,tarjan,orientedPowers};
