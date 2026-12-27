import { adjacency, degree, removeEdge, type Graph } from '../../core/graph';
import { runDfs } from '../../core/algorithms/dfs';
import { runHamiltonian, runEuler } from '../../core/algorithms/cycles';
import { runScc } from '../../core/algorithms/directed';
import { runTspExact } from '../../core/algorithms/weighted';
import { petersenGraph } from './connections';
import { graph, ids, edgeIds, show, bowtie, pairsOf, square, weights, type Frame, type LabCase } from './models';

const stitching:LabCase={
  choices:['有选择就绕开桥','先走小圈再拼接','加一个孤立点'],
  build(k){
    if(k===0){
      let g=graph('123456',[[35,39],[35,161],[120,100],[216,100],[301,39],[301,161]],'12 23 31 34 45 56 64');
      let u='3';
      const path=[u],frames:Frame[]=[];
      while(g.edges.length){
        const options=adjacency(g).get(u)!;
        const bridges=runDfs(g).result.bridges;
        const next=options.find(x=>!bridges.includes(x.edge))??options[0];
        const warns=options.filter(x=>bridges.includes(x.edge));
        frames.push({graph:g,active:options.length===1?1:0,title:`从 ${u} 走到 ${next.to}`,watch:'已经走过  '+path.join(' → '),
          why:options.length===1?'只剩这一个出口，必须走。走完后从图里擦掉这条边，下一步重新检查剩余图的桥。':
            warns.length?'虚线是桥 3–4。现在过桥，就再也回不到左边走完剩下的边。先挑一条在圈里的边。':'当前路口有不止一个出口，能绕行时优先保留桥。粗线是这一步的选择。',
          marked:[u,next.edge],accent:warns.filter(w=>w.edge!==next.edge).map(w=>w.edge),
          tags:Object.fromEntries(ids(g).map(v=>[v,'度 '+degree(g,v)]))});
        u=next.to;
        g=removeEdge(g,next.edge);
        path.push(u);
      }
      frames.push({graph:g,active:2,marked:[u],title:'每条边用完一次，停在另一个奇度点',watch:path.join(' → '),
        why:'起点 3、终点 4 原来都是奇度点。走一条边只翻转两个端点的度数奇偶性，最终所有剩余度数都为零。'});
      return {code:['选一条当前不是桥的边','只有一条边时必须走','删到边集为空，核对终点'],frames};
    }
    const g=bowtie();
    if(k===2)g.vertices.push({id:'6',label:'6',x:299,y:102});
    const left=['12','23','31'],right=['34','45','53'];
    const eu=runEuler(g).result;
    return {code:['先检查奇度和有边部分','取一条闭迹，暂时移开','从公共点再取一条','在公共点接合'],frames:[
      {graph:g,active:0,title:'每个点的度都是偶数',watch:`奇度点 ${eu.oddVertices.length} 个，边 ${g.edges.length} 条`,
        why:k===2?'孤立点 6 不在任何边上。一趟扫遍所有边的闭迹仍然存在，但按本书要求全图连通的定义，这张图不叫欧拉图。':'先比较两个三角形相交的点 3 和其他四个点。每到一个点再离开，恰好消耗两条关联边。',
        tags:Object.fromEntries(ids(g).map(v=>[v,'度 '+degree(g,v)]))},
      {graph:g,active:1,marked:left,accent:['3'],title:'走出第一条闭迹',watch:'1 → 2 → 3 → 1',
        why:'去掉这一圈，1、2、3 的度各减二，剩余点度数依然全偶。点 3 还有没走过的边，不能在这里交卷。'},
      {graph:g,active:2,marked:right,third:left,accent:['3'],title:'在 3 暂停，插进另一趟往返',watch:'3 → 4 → 5 → 3',
        why:'剩余有边的部分碰到了已有闭迹。顺着它走一圈回到 3，再接着走原来的路。'},
      {graph:g,active:3,marked:edgeIds(g),accent:['3'],title:'重复经过点 3，边没有重复',watch:'1 → 2 → 3 → 4 → 5 → 3 → 1',
        why:'把两个 3 对齐再拼接。行程的边数是两圈边数之和，仍回到起点。若还有没走完的边，就继续从行程中的公共顶点绕出去。'},
    ]};
  },
};

const reduction:LabCase={
  choices:['路变圈','圈变路','周游只花 4','必须买贵票'],
  build(k){
    const hasCycle=k===1||k===2;
    const g=graph('1234',square,'12 23 34'+(hasCycle?' 41':''));
    const origin=runHamiltonian(g,{cycle:k!==0}).result;
    const path=origin.sequence.concat(k!==0&&origin.exists?[origin.sequence[0]]:[]);
    const start:Frame={graph:g,active:0,marked:origin.edgeSequence,title:k===0?'四点路的两个端点不能直接闭合':k===3?'四点路没有哈密尔顿圈':'从四点圈出发',
      watch:path.length?path.join(' → '):'两端度数为 1，没有闭合路线',why:'目标是让每个顶点恰好使用一次。改造时，要求新解能还原成原问题的解，反方向也成立。'};
    if(k<2){
      const h=k===0?graph('1234X',[...square,[168,100]],'12 23 34 X1 X2 X3 X4'):
        graph('1234Xab',[[88,44],[174,44],[259,100],[174,156],[88,156],[27,44],[27,156]],'12 23 34 41 X2 X4 a1 bX');
      const result=runHamiltonian(h,{cycle:k===0}).result;
      const visit=result.sequence.concat(k===0?[result.sequence[0]]:[]);
      return {code:['看原图','改造端点','在新图上求解','还原原来的走法'],frames:[
        start,
        {graph:h,active:1,accent:k===0?['X','X1','X2','X3','X4']:['a','b','1','X','bX','a1'],
          title:k===0?'新增一个能直达所有点的 X':'把 1 的邻接关系复制给 X，再挂两片叶子',
          watch:k===0?'加入 1 个顶点和 4 条新边':'a 只接 1，b 只接 X，1 与 X 都接 2、4',
          why:k===0?'一条覆盖旧点的路，可以从任意一端接到 X，再由 X 回到另一端，恰好闭合。':'一条覆盖全部点的路只能以两片叶子为端点。所以 1 和 X 必分别紧挨两端，原来的闭合点就被切开了。'},
        {graph:h,active:2,title:k===0?'找到新圈':'找到新路',watch:visit.join(' → '),marked:result.edgeSequence,
          why:k===0?'粗线从原来的开放路线绕到 X 再返回。试着在 X 处把这条圈拆开。':'粗线连接两片叶子，所有中间点恰好各经过一次。试着擦掉两端叶子，把 1 和 X 合起来。'},
        {...start,active:3,title:k===0?'删除 X，剩余部分是一条路':'两端合回 1，恢复一条圈',
          why:k===0?'经过 X 的两条边一起消失，两端之间留下的部分仍经过每个原顶点一次。':'去掉 a 和 b，1 到 X 的路已遍历所有其余点。X 的邻接关系来自 1，最后一条边换回 1 就能闭合。'},
      ]};
    }
    const pairs='12 23 34 41 13 24';
    const h=graph('1234',square,pairs,false,pairs.split(' ').map(e=>edgeIds(g).includes(e)?1:2));
    const expensive=h.edges.filter(e=>e.w===2).map(e=>e.id);
    const tour=runTspExact(h,'1').result;
    const used=expensive.filter(id=>tour.tour.some((x,i)=>[x,tour.tour[i+1]].sort().join('')===[...id].sort().join('')));
    return {code:['问原图是否有圈','补全图，设 1 与 2 两档票价','精确求解，对照门槛 n'],frames:[
      start,
      {graph:h,active:1,accent:expensive,tags:weights(h),title:'临时加的边收双倍票价',watch:'原边花 1，新增边花 2',
        why:'现在每对不同顶点都能直达。即使最贵的直达也只花 2，绕两段至少花 2，所以还满足三角不等式。'},
      {graph:h,active:2,accent:used,tags:weights(h),marked:edgeIds(g),title:`最优费用 ${tour.cost}，${tour.cost===4?'原图有圈':'原图无圈'}`,
        watch:tour.tour.join(' → ')+'  ·  用了 '+used.length+' 条贵边',
        why:'四个点的周游必须买四张票。只有每一张都是原有的便宜票，最少总价才能等于 4。这里必须用精确最优值来作判断。'},
    ]};
  },
};

const orientation:LabCase={
  choices:['共点双环','只添一条桥','彼得森图'],
  build(k){
    const g=k===2?petersenGraph():bowtie('',k===1);
    const info=runDfs(g,{start:'1'}).result;
    const h:Graph={...g,directed:true,edges:g.edges.map(e=>{
      const down=info.treeEdges.includes(e.id);
      return (info.d[e.u]<info.d[e.v])===down?e:{...e,u:e.v,v:e.u};
    })};
    const scc=runScc(h).result.components;
    const tree={...h,edges:h.edges.filter(e=>info.treeEdges.includes(e.id))};
    return {code:['先找割边','树边从根往下','其他边从后代往上','检查互相可达'],frames:[
      {graph:g,active:0,accent:info.bridges,title:info.bridges.length?'桥上只能给一个方向':'每条边都能绕行',watch:`割边 ${pairsOf(info.bridges)}`,
        why:'如果两岸只靠一座桥连接，无论把它改成哪种单行道，总有一个方向无法过河。'},
      {graph:tree,active:1,marked:info.treeEdges,title:'先让根能到达所有点',watch:'根 1  ·  树边 '+info.treeEdges.length+' 条',
        why:'DFS 每发现一个新点，就从父点往它画一个箭头。沿树一直向下保证有去路，回程还没有解决。'},
      {graph:h,active:2,marked:info.treeEdges,accent:info.backEdges,title:'补上指向祖先的后向弧',watch:'非树边 '+info.backEdges.length+' 条',
        why:'无向 DFS 的非树边都在祖先与后代之间。没有桥时，每个非根子树都有出口回到它上方，反复往上就能到根。'},
      {graph:h,active:3,marked:scc[0],third:scc[1],title:scc.length===1?'现在有去有回':'隔着桥的两侧无法互相到达',watch:`核验出 ${scc.length} 个强连通分支`,
        why:scc.length===1?'任意两点可以先回根再从根出发。路线若重复顶点，再剪短即可。':'点 6 这一侧有去无回。把整条桥倒转，只会交换受阻方向。'},
    ]};
  },
};

export const trails:Record<string,LabCase>={stitching,reduction,orientation};
