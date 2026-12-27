import { adjacency } from '../../core/graph';
import { isMatching } from '../../core/algorithms/sets';
import { runMaxMatching } from '../../core/algorithms/matching';
import { isProperEdgeColoring } from '../../core/algorithms/coloring';
import { graph, ids, ring, pairsOf, show, edgeIds, type Frame, type LabCase, type Position } from './models';

// 小图中显式保存同层走法，便于显示阻塞在哪里。只取一组极大的、点不交的最短增广路。
const hk:LabCase={
  choices:['两轮增广','已有一对','多一个出口'],
  build(k){
    const g=graph('ABC123',[[60,35],[60,100],[60,165],[276,35],[276,100],[276,165]],'A1 A2 B1 C3'+(k===2?' B2':''));
    const adj=adjacency(g);
    const frames:Frame[]=[];
    const left=[...'ABC'];
    let match:string[]=k===1?['A1']:[];
    const label=()=> 'M = '+(match.length?'{'+pairsOf(match)+'}':'∅');
    for(let round=1;round<=left.length+1;round++){
      const used=new Set(match.flatMap(e=>[...e]));
      const roots=left.filter(x=>!used.has(x));
      const queue=roots.map(x=>({steps:[x],path:[] as string[]}));
      const dist=new Map(roots.map(x=>[x,0]));
      let min=Infinity;
      const shortest:typeof queue=[];
      while(queue.length){
        const {steps,path}=queue.shift()!;
        if(path.length>=min)continue;
        const v=steps.at(-1)!;
        for(const arc of adj.get(v)!){
          if(steps.includes(arc.to)||match.includes(arc.edge)!==(path.length%2===1))continue;
          const d=path.length+1;
          if((dist.get(arc.to)??Infinity)<d)continue;
          dist.set(arc.to,d);
          const candidate={steps:[...steps,arc.to],path:[...path,arc.edge]};
          if(!left.includes(arc.to)&&!used.has(arc.to)){
            min=d;shortest.push(candidate);
          }else queue.push(candidate);
        }
      }
      frames.push({graph:g,active:0,title:`第 ${round} 轮，${roots.length?'所有左侧自由点同时出发':'左侧已经全部配好'}`,
        watch:label()+'  ·  根 '+show(roots),marked:match,accent:roots,
        why:'粗线是当前匹配。从左到右只能走未选边，从右到左只能走已选边。一个自由点也没有时，就到达了停止条件。'});
      if(!shortest.length)break;
      const tags=Object.fromEntries(ids(g).map(v=>[v,'层 '+(dist.has(v)&&dist.get(v)!<=min?dist.get(v):'∞')]));
      frames.push({graph:g,active:1,title:`最短层 d′ = ${min}，找到 ${shortest.length} 种候选`,watch:shortest.map(c=>c.steps.join(' → ')).join('  |  '),
        why:'第一次碰到右侧自由点后，把同样短的候选都列出来。层数按交错路走过的边数计算。',marked:match,tags,accent:shortest.map(a=>a.steps.at(-1)!)});
      const taken=new Set<string>();
      const picked=shortest.filter(({steps})=>{
        if(steps.some(x=>taken.has(x)))return false;
        steps.forEach(x=>taken.add(x));
        return true;
      });
      const toggle=picked.flatMap(x=>x.path);
      frames.push({graph:g,active:2,title:'同一轮不能让两条路争用一个人',watch:'本轮选中  '+picked.map(c=>c.steps.join(' → ')).join('  |  '),
        why:'按序选取，所有碰到已用顶点的候选都跳过。如此得到一组再也加不进另一条点不交最短路的路线。',tags,marked:match,accent:toggle.filter(x=>!match.includes(x))});
      const old=match.length;
      match=edgeIds(g).filter(e=>match.includes(e)!==toggle.includes(e));
      frames.push({graph:g,active:3,title:`一次翻转，匹配从 ${old} 对变成 ${match.length} 对`,watch:label(),marked:match,
        why:'每条路拆掉的旧搭档比新配对少一对。各路互不抢人，可以同时翻转。进入下一轮后，看看最短路还剩几步。'});
    }
    const exact=runMaxMatching(g).result.size;
    frames.push({graph:g,active:4,title:`没有增广路，最大匹配 ${exact} 对`,watch:label(),marked:match,
      why:'末轮的失败搜索也是算法的一部分。两轮增广例中，第一轮用长度 1 的路，下一轮要绕三步，正好体现最短增广路变长。'});
    return {code:['HKInit 选未饱和根','HKBFS 按交错边分层','选点不交的最短增广路','批量做对称差','查找失败就结束'],frames};
  },
};

const league:LabCase={
  choices:['六人赛','五人赛','两队各三人'],
  build(k){
    const n=k===1?5:6;
    const v='123456'.slice(0,n);
    const groups:string[][]=[];
    const key=(x:number,y:number)=>[x,y].sort().join('');
    if(k===2){
      for(let r=0;r<3;r++)groups.push([0,1,2].map(x=>key(x+1,4+(x+r)%3)));
    }else{
      for(let t=0;t<5;t++){
        const all=[1,2].map(i=>key((t-i+5)%5+1,(t+i)%5+1));
        if(n===6)all.unshift(key(6,t+1));
        groups.push(all);
      }
    }
    const layout:Position[]=k===2?[[60,37],[60,100],[60,163],[276,37],[276,100],[276,163]]:ring(n);
    const g=graph(v,layout,groups.flat().join(' '));
    const colors:Record<string,number>={};
    const frames:Frame[]=groups.map((group,i)=>{
      const idle=ids(g).filter(x=>!group.some(e=>e.includes(x)));
      group.forEach(e=>colors[e]=i+1);
      const valid=isMatching(g,group).ok;
      return {graph:g,active:i===0?0:1,marked:group,accent:idle,title:`第 ${i+1} 轮 · ${pairsOf(group)}`,
        watch:`${valid?'无重复出场':'同轮撞期'}  ·  ${idle.length?'轮空 '+show(idle):'所有人上场'}`,
        why:k===2?'右边整组循环移一位，每人这轮都换到新搭档。三轮以后，左边三人各遇到右边三人一次。':n===6?
          '让 6 固定，每轮换一人和 6 比赛。其余人在五人环上，按相距轮值点相同的距离成对。':'暂时加一位虚拟的第六人。轮到和虚拟选手交手的人休息，其余对阵照常。'};
    });
    const ok=isProperEdgeColoring(g,colors).ok&&new Set(groups.flat()).size===g.edges.length;
    frames.push({graph:g,active:2,title:`${groups.length} 轮安排 ${g.edges.length} 场，${ok?'逐场核对通过':'仍有冲突'}`,
      watch:`每轮至多 ${Math.floor(n/2)} 场，至少需要 ${Math.ceil(g.edges.length/Math.floor(n/2))} 轮`,
      why:'每一轮是一份匹配。不同轮分别用一种颜色，所有边都排过且同色不碰头，就得到正常边染色。最后只标出前两轮，比较它们合起来的形状。',marked:groups[0],third:groups[1]});
    return {code:['先排第一轮','轮转，继续看下一轮','用边染色核对全部赛程'],frames};
  },
};

const tutte:LabCase={
  choices:['删中心出现三座孤岛','添边救回一对','四点圈'],
  build(k){
    const g=k===2?graph('1234',[[58,39],[276,39],[276,161],[58,161]],'12 23 34 41'):
      graph('1234',[[168,100],[50,161],[168,31],[286,161]],'12 13 14'+(k===1?' 24':''));
    const adj=adjacency(g);
    function trial(removed:string[]){
      const todo=new Set(ids(g).filter(x=>!removed.includes(x)));
      const groups:string[][]=[];
      while(todo.size){
        const x=[...todo][0], part=[x];todo.delete(x);
        for(const u of part)for(const {to} of adj.get(u)!)if(todo.delete(to))part.push(to);
        groups.push(part);
      }
      return {removed,groups,odd:groups.filter(c=>c.length%2)};
    }
    const all=Array.from({length:2**g.vertices.length},(_,mask)=>trial(ids(g).filter((_,i)=>(mask>>i)&1)));
    const first=trial(['1']);
    const failures=all.filter(t=>t.odd.length>t.removed.length);
    const m=runMaxMatching(g).result;
    return {code:['先假想移走点 1','数奇数阶的连通分支','检查每个点子集','和最大匹配相互印证'],frames:[
      {graph:g,active:0,accent:['1',...g.edges.filter(e=>e.u==='1'||e.v==='1').map(e=>e.id)],title:'暂时拿走 1 及它的所有边',watch:'S = {1}，可提供 1 名外援',
        why:'一个奇数人的孤岛在内部配完对后，总要剩下至少一个人。若要全员配对，至少要向外借一名搭档。'},
      {graph:{...g,vertices:g.vertices.slice(1),edges:g.edges.filter(e=>!e.id.includes('1'))},active:1,marked:first.odd.flat(),
        title:`奇分支 ${first.odd.length} 个，${first.odd.length>1?'救不过来':'这一关通过'}`,
        watch:first.groups.map(c=>'{'+c.join(', ')+'}').join('  '),
        why:'绿色点所在的分支阶数为奇数。不同分支需要的外援不能重复使用，所以奇分支数不能超过删去的点数。'},
      {graph:g,active:2,title:failures.length?'至少有一组删除方案违反条件':'所有删除方案都满足条件',
        watch:`检查 ${all.length} 个子集，其中 ${failures.length} 个违反 q(G−S) ≤ |S|`,accent:failures[0]?.removed,
        why:'一组失败就足以排除完美匹配。一组成功却不够，塔特定理要求对所有 S 检查，包括空集。'},
      {graph:g,active:3,marked:m.matching,accent:ids(g).filter(x=>!m.matched.includes(x)),
        title:m.matched.length===4?'四个人都能配成对':'有两个人落单',watch:'最大匹配  '+pairsOf(m.matching),
        why:'用另一种算法真的找出最大匹配。切换加边前后两图，看同一个删点选择留下的奇分支数怎样变化。'},
    ]};
  },
};

export const matchCases:Record<string,LabCase>={hk,league,tutte};
