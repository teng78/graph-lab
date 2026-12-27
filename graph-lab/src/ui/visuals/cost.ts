import { degree, type Graph } from '../../core/graph';
import { runPrim, runKruskal, runTspExact } from '../../core/algorithms/weighted';
import { runEuler } from '../../core/algorithms/cycles';
import { graph, ids, edgeIds, square, weights, findEdge, pairsOf, pair, type LabCase, type Frame } from './models';

const only=(g:Graph,edges:string[]):Graph=>({...g,edges:g.edges.filter(e=>edges.includes(e.id))});
const weight=(g:Graph,id:string)=>g.edges.find(e=>e.id===id)!.w;
const sum=(g:Graph,edges:string[])=>edges.reduce((n,e)=>n+weight(g,e),0);
const trace=(g:Graph,x:string[])=>x.slice(1).map((v,i)=>findEdge(g,x[i],v));

const grow:LabCase={
  choices:['普里姆从 A 开始','克拉斯克尔排边','让四边同价'],
  build(k){
    const g=graph('ABCD',square,'AB BC CD DA AC',false,k===2?[2,2,2,2,5]:[1,4,2,5,3]);
    const prim=k===0;
    const r=(prim?runPrim(g,'A'):runKruskal(g)).result;
    const frames:Frame[]=[];
    const chosen:string[]=[];
    const tree=new Set(['A']);
    const tags=weights(g);
    const pending=[...g.edges].sort((a,b)=>a.w-b.w||a.id.localeCompare(b.id));
    const code=prim?['标出已接通一侧','选择当前最轻跨边','与另一算法核对']:['依次看最便宜的边','跳过两端已连通的边','与另一算法核对'];
    while(chosen.length<ids(g).length-1){
      const candidates=prim?pending.filter(e=>tree.has(e.u)!==tree.has(e.v)):pending;
      const next=candidates[0];
      const id=next.id;
      const add=r.tree.includes(id);
      if(!add && prim) throw new Error('跨边排序与普里姆算法不一致');
      const watch=prim?'已连通 {'+[...tree].join(', ')+'}  ·  可选跨边 '+pairsOf(candidates.map(e=>e.id)):'当前森林的总价 '+sum(g,chosen);
      frames.push({graph:g,tags,active:prim?0:add?0:1,marked:[...chosen],third:prim?[...tree]:[],accent:[id],
        title:`考察 ${pair(id)}，造价 ${next.w}`,watch,
        why:prim?'只看一端在紫色区、一端在外面的边。若直接选两端都在外面的便宜边，当前这棵树并没有长大。':add?'它连起了不同的分支，可把两棵树安全接成一棵。':'两端已有树路，再添加它就会成圈。跳过这条，继续在未查边里挑。'});
      if(add){
        chosen.push(id);
        tree.add(next.u);tree.add(next.v);
        if(prim)frames.push({graph:g,tags,active:1,marked:[...chosen],third:[...tree],watch:`已选 ${pairsOf(chosen)}，总价 ${sum(g,chosen)}`,
          title:'切掉一条同样跨过这道割的旧边',why:'设一棵最小树没有刚选的边，把它加回去会形成一个圈。圈里必有另一条跨割边，换掉它，成本不增加，原来挑好的内部边仍全在。'});
      }
      pending.splice(pending.indexOf(next),1);
    }
    const alt=prim?runKruskal(g).result:runPrim(g,'A').result;
    frames.push({graph:g,tags,active:2,title:'两种顺序得到相同的最小费用',marked:chosen,
      watch:`本次 ${pairsOf(chosen)} 共 ${r.weight}  ·  另一算法 ${pairsOf(alt.tree)} 共 ${alt.weight}`,
      why:k===2?'正方形周围四条边都为 2，任意去掉其中一条都能得到一棵造价 6 的树。不能从最小费用唯一推出最小树唯一。':'若圈里有唯一最贵的边，选它的树总能换用更便宜的边。对照上面跳过的边，用这个理由再验一遍。'});
    return {code,frames};
  },
};

// 精确枚举只发生在最多五点的演示图上。配对按实际边权比较，平行副本有自己独立的 id。
function pairings(g:Graph,left:string[]):string[][] {
  if(!left.length)return [[]];
  const [a,...rest]=left;
  return rest.flatMap(b=>pairings(g,rest.filter(x=>x!==b)).map(p=>[findEdge(g,a,b),...p]));
}
function metric(k:number) {
  const labels=k===1?'ABCD':'ABCDE';
  const pairs=[...labels].flatMap((x,i)=>[...labels].slice(i+1).map(y=>x+y));
  const points:Record<string,[number,number]>={A:[0,0],B:[2,0],C:[3,1],D:[2,5],E:[0,2]};
  const costs=pairs.map(([x,y])=>{
    if(k===1)return 2*Math.abs(labels.indexOf(x)-labels.indexOf(y));
    if(k===2)return Math.abs(points[x][0]-points[y][0])+Math.abs(points[x][1]-points[y][1]);
    return x==='A'?2:['BD','CE'].includes(x+y)?4:3;
  });
  return graph(labels,k===1?square:k===2?[[46,34],[146,32],[288,76],[200,164],[50,148]]:[[168,100],...square],pairs.join(' '),false,costs);
}
const approx:LabCase={
  choices:['树有四个奇点','树只有两个奇点','按街区计价'],
  build(k){
    const g=metric(k);
    const tree=runKruskal(g).result;
    const t=only(g,tree.tree);
    const odd=ids(t).filter(x=>degree(t,x)%2===1);
    const choices=pairings(g,odd).sort((a,b)=>sum(g,a)-sum(g,b));
    const m=choices[0], w=sum(g,m);
    const h:Graph={...t,edges:[...t.edges,...m.map((id,i)=>({...g.edges.find(e=>e.id===id)!,id:id+'m'+i}))]};
    const circuit=runEuler(h).result.vertexSequence;
    const unique=[...new Set(circuit)];
    const route=unique.concat(unique[0]);
    const tour=trace(g,route);
    const price=sum(g,tour);
    const best=runTspExact(g,'A').result.cost;
    const c=only(g,tour);
    return {code:['先建最小生成树 T','仅对奇度点做最便宜的配对','带着重数叠加，找欧拉回路','跳过重复到访的城市','与精确最优值比较'],frames:[
      {graph:t,active:0,accent:odd,tags:weights(t),title:'所有城市都接通了，哪些路口还欠一次进出',
        watch:`树重 ${tree.weight}，奇点 {${odd.join(', ')}}`,
        why:'只画出当前选中的边。原图是满足三角不等式的完全图。最优周游删掉一条边就成为生成树，因此最小树不比最优周游贵。'},
      {graph:h,active:1,marked:edgeIds(h).slice(t.edges.length),tags:weights(h),accent:odd,title:`比较 ${choices.length} 种配对，最省花 ${w}`,
        watch:`配对 ${pairsOf(m)}，候选价 ${choices.map(a=>sum(g,a)).join('、')}`,
        why:odd.length===2?'奇点只有两个，直接连接。最优周游在它们之间分出两条路，直达不比其中较短的贵，所以费用至多为最优周游的一半。':
          '最优周游跳过其他点，就得到奇点上的偶圈。奇数位和偶数位的边各是一份配对，较便宜的一份不超过圈长的一半。'},
      {graph:h,active:2,marked:edgeIds(h),title:'现在每个顶点的度都为偶数',watch:circuit.join(' → '),
        why:`把配对边作为新副本加入，每个奇点的度恰增加一。连通且全偶，可一笔走完并回到起点，费用 ${tree.weight} + ${w} = ${tree.weight+w}。`},
      {graph:c,active:3,marked:tour,tags:weights(c),watch:route.join(' → '),title:`只保留第一次到访，费用变为 ${price}`,
        why:'按欧拉行程逐个念出地名，第二次出现就跳过，最后回起点。一次跳跃相当于用直达边替代绕行，三角不等式保证不会涨价。'},
      {graph:c,active:4,marked:tour,tags:weights(c),title:'树费加配对费就是保证的来源',
        watch:`周游 ${price} ≤ 树和配对 ${tree.weight+w} ≤ 1.5 × 最优 ${best} = ${1.5*best}`,
        why:'最后的精确值由这张小图独立求出，仅作验算。证明用的是树费至多一份最优值，配对费至多半份，捷径又不涨价。'},
    ]};
  },
};
const nearest:LabCase={
  choices:['从 A 出发','从 D 出发','从 E 出发'],
  build(k){
    const g=metric(2), start=['A','D','E'][k];
    const order=[start];
    const frames:Frame[]=[];
    const remaining=new Set(ids(g).filter(v=>v!==start));
    while(remaining.size){
      const u=order.at(-1)!;
      const opts=[...remaining].map(v=>({v,id:findEdge(g,u,v)})).sort((a,b)=>weight(g,a.id)-weight(g,b.id));
      const path=trace(g,order);
      const scene=only(g,[...path,...opts.map(o=>o.id)]);
      frames.push({graph:scene,active:0,title:`在 ${u}，下一站去 ${opts[0].v}`,marked:path,accent:[opts[0].id,opts[0].v],tags:weights(scene),
        watch:opts.map(({id})=>pair(id)+' 花 '+weight(g,id)).join('  ·  '),
        why:'图上只留已走的路和本轮能选的直达边。选一个尚未到访的最近点，同价按字母顺序。局部这一段省钱，最后回程未必便宜。'});
      order.push(opts[0].v);
      remaining.delete(opts[0].v);
    }
    order.push(start);
    const path=trace(g,order), cost=sum(g,path);
    const h=only(g,path);
    const opt=runTspExact(g,start).result;
    const best=trace(g,opt.tour), o=only(g,best);
    frames.push({graph:h,active:1,marked:path,accent:path.slice(-1),tags:weights(h),title:'把最后的返程也计入',watch:order.join(' → ')+'  ·  '+cost,
      why:'走完全部城市还要回到出发地。比较不同起点，最后一段由前面的选择共同决定。'});
    frames.push({graph:o,active:2,marked:best,tags:weights(o),title:'换成一份精确最优解',watch:`近邻 ${cost} ÷ 最优 ${opt.cost} ≈ ${Number((cost/opt.cost).toFixed(3))}`,
      why:'最小化问题比较算法费用和最优费用的比值。一次运行的比值只是样本，不能替代所有允许输入上的近似保证。'});
    return {code:['在未到过的城市里选最近者','返回起点','用最优周游核对'],frames};
  },
};
export const costCases:Record<string,LabCase>={grow,approx,nearest};
