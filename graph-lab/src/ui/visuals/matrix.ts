import { adjacency, components, componentCount, removeVertex, removeEdge, type Graph } from '../../core/graph';
import { bowtie, graph, ids, findEdge, square, type Frame, type LabCase, type Position } from './models';

function matrix(g:Graph,order=ids(g)) {
  const adj=adjacency(g);
  return order.map(x=>order.map(y=>adj.get(x)!.filter(e=>e.to===y).length));
}
const plus = (a:number[][],b:number[][]) => a.map((row,i)=>row.map((x,j)=>x+b[i][j]));
const times = (a:number[][],b:number[][]) => a.map(row=>row.map((_,j)=>row.reduce((s,x,i)=>s+x*b[i][j],0)));
const superscript=['⁰','¹','²','³','⁴','⁵'];
const line:Position[]=[[33,100],[123,100],[213,100],[303,100]];
const paths: LabCase={
  choices:['四点圈','四点路','完全图','两条分离的边'],
  build(k){
    const g=graph('1234',k===1?line:square,['12 23 34 41','12 23 34','12 23 34 41 13 24','12 34'][k]);
    const a=matrix(g);
    const header=ids(g);
    let power=a, sum=a;
    const target=k===1?3:2;
    const goal=header[target];
    const code=['一次方','二次方','三次方','累加前三次幂'];
    const frames:Frame[]=[];
    let first=0;
    for(let r=1;r<=3;r++){
      if(r>1) {power=times(power,a);sum=plus(sum,power);}
      const count=power[0][target];
      const newly=!first&&count>0;
      if(newly) first=r;
      const reached=header.filter((_,i)=>power[0][i]>0);
      const prev=r>1?frames[r-2].table!.data[0]:[];
      const calc=r>1 ? header.map((_,j)=>prev[j]+'×'+a[j][target]).join(' + ')+' = '+count :
        (count?'1 与 '+goal+' 之间有一条边。':'没有直达边。');
      frames.push({graph:g,active:r-1,table:{caption:`A${superscript[r]}  ·  从行号走到列号`,headers:header,data:power,highlight:[[0,target]]},
        marked:reached, accent:['1'], tags:Object.fromEntries(header.map((x,i)=>[x,power[0][i]+' 条'])),
        watch:`从 1 走 ${r} 步到 ${goal}  ·  ${calc}`,
        title:newly?`第一次出现正数。距离 ${r}，最短路 ${count} 条`: first?`距离仍是 ${first}，这一格只数恰好 ${r} 步`:`${r} 步仍走不到 ${goal}`,
        why:r===1?'看第一行。图中小标签给出从 1 出发恰走一步到各点的路线数，先猜下一次乘方会改变哪一格。'
          :first&&!newly?'第一次出现正数以后，走法里可能有折返。再看对角线，走出去又走回来也计数。'
          :'取上一步的第一行，依次乘邻接矩阵中目标站那一列，再相加。每一项对应最后一步前所在的站。'});
    }
    const offDiagonal = sum.flatMap((row,i)=>row.flatMap((_,j):[number,number][]=>i!==j?[[i,j]]:[]));
    const connected=offDiagonal.every(([i,j])=>sum[i][j]>0);
    const diameter=connected?frames.findIndex(f=>offDiagonal.every(([i,j])=>frames.slice(0,f.active+1).some(x=>Number(x.table!.data[i][j])>0)))+1:null;
    frames.push({graph:g,active:3,table:{caption:'A + A² + A³  ·  亮色为非对角格',headers:header,data:sum,highlight:offDiagonal},
      title:connected?`所有点对已经接通，直径 ${diameter}`:'异组的格子始终是 0',
      watch:connected?`从 1 到 ${goal} 的距离 ${first}  ·  全图最晚在第 ${diameter} 次接通`:'从 1 到 3 没有路  ·  两个连通分支',
      why:'四个点的最短路最多用三条边。看非对角位置，把每一格第一次变正的步数取最大值才得到直径。累加后的格子本身记录的是路线总数。',
      marked:components(g)[0],third:components(g)[1]});
    return {code,frames};
  },
};

const blocks:LabCase={
  choices:['孤立的两组','一个割点','一座桥','二分图的两侧'],
  build(k){
    const g=k===0?graph('1234',square,'13 24')
      : k===1?bowtie():k===2?graph('1234',line,'12 23 34'):graph('1234',square,'12 23 34 41');
    const order = k===1?['3','1','2','4','5']:k===2?['1','2','3','4']:['1','3','2','4'];
    const final=k===1?removeVertex(g,'3'):k===2?removeEdge(g,'23'):g;
    const hs=(headers:string[]):[number,number][]=>{
      const grouped=[headers.slice(-4,-2),headers.slice(-2)];
      const group=(x:string)=>grouped.findIndex(s=>s.includes(x));
      return headers.flatMap((x,i)=>headers.flatMap((y,j):[number,number][]=>group(x)>=0&&group(y)>=0&&((group(x)===group(y))===(k===3))?[[i,j]]:[]));
    };
    const make=(cur:Graph,headers:string[],i:number)=>({headers,data:matrix(cur,headers),caption:'A  ·  亮色区域查有无边',highlight:i>0?hs(headers):[]});
    const after=order.filter(x=>ids(final).includes(x));
    const code=['写出原邻接矩阵','按组同时排好行和列',['尝试跨组','删除 3 对应行列','把 23、32 两格归零','检查同组点对'][k]];
    const frames:Frame[]=[
      {graph:g,active:0,title:'先确认顶点编号',watch:'原顺序  '+ids(g).join('、'),why:'格子里的 1 表示两点有边。对称的一对 1 是同一条无向边。',table:make(g,ids(g),0)},
      {graph:g,active:1,title:k===3?'看同侧的两块':'看跨组的两块',watch:'新顺序  '+order.join('、'),table:make(g,order,1),
        marked:order.slice(-4,-2),third:order.slice(-2),accent:k===1?['3']:k===2?['23']:[],
        why:['两组内部各有一条边，所有跨组格都是 0。每点都有邻点，图仍然不连通。',
          '3 单列在第一行和第一列。两组之间必须经由它换乘。','两个亮色矩形里各有一个 1，指向同一条边 2–3。','这次亮色是组内格，全部为零，表示同侧没有边。'][k]},
      {graph:final,active:2,title:['分组后没有跨边','去掉枢纽后分成两支','封桥后分成两支','组内全零也能连通'][k],
        watch:`连通分支数  ${componentCount(g)} → ${componentCount(final)}`,
        why:k===3?'组内全零对应二分性。跨组全零才会让这两组互相到不了。':'矩阵里的空白区域和图中的断开位置一一对应。比较删点时消失的整行整列，以及删边时消失的一对 1。',
        table:make(final,after,2),marked:after.slice(-4,-2),third:after.slice(-2)},
    ];
    return {code,frames};
  },
};

export const distances = (g:Graph,start:string) => {
  const result:Record<string,number>=Object.fromEntries(ids(g).map(x=>[x,Infinity]));
  const adj=adjacency(g);
  const q=[start];
  result[start]=0;
  for(const x of q) for(const {to} of adj.get(x)!) {
    if(result[to]===Infinity){result[to]=result[x]+1;q.push(to);}
  }
  return result;
};
const radius:LabCase={
  choices:['五点路','四点圈','四点路','星形图'],
  build(k){
    const g=k===0?graph('12345',[[34,100],[101,100],[168,100],[235,100],[302,100]],'12 23 34 45')
      :k===1?graph('1234',square,'12 23 34 41'):k===2?graph('1234',line,'12 23 34')
      :graph('12345',[[168,100],...square],'12 13 14 15');
    const nodes=ids(g);
    const table=nodes.map(x=>Object.values(distances(g,x)));
    const ecc=table.map(row=>Math.max(...row));
    const r=Math.min(...ecc),d=Math.max(...ecc);
    const centers=nodes.filter((_,i)=>ecc[i]===r), outer=nodes.filter((_,i)=>ecc[i]===d);
    const index=nodes.indexOf(centers[0]);
    const frames:Frame[]= [0,index].map((row,i)=>({
      graph:g,active:i,marked:[nodes[row]],accent:nodes.filter((_,j)=>table[row][j]===ecc[row]),
      tags:Object.fromEntries(nodes.map((x,j)=>[x,table[row][j]+' 步'])),
      watch:`以 ${nodes[row]} 为起点，最远 ${ecc[row]} 步`,
      title:i===0?'固定一行，取最大值':'换到中心，最坏路程最短',
      why:'选定绿色点，宽搜得到它到每个点的距离。橙色点是这一行中距离最远的点，可能有好几个。',
      table:{caption:'各点之间的距离',headers:nodes,data:table,highlight:nodes.map((_,j)=>[row,j])},
    }));
    frames.push({graph:g,active:2,title:'对每一行的最大值再取最小和最大',watch:`半径 ${r} ≤ 直径 ${d} ≤ 两倍半径 ${2*r}`,
      why:`中心点为 ${centers.join('、')}。边缘点为 ${outer.join('、')}。${r===d?'每一点都是两种身份，左边取等。':d===2*r?'左右两端经中心相接，右边取等。':'这张图两个不等号都严格成立。'}`,
      marked:centers,accent:r===d?[]:outer,tags:Object.fromEntries(nodes.map((v,j)=>[v,'离心率 '+ecc[j]])),
      table:{caption:'每行最远距离已标出',headers:nodes,data:table,highlight:table.flatMap((row,i)=>row.flatMap((x,j):[number,number][]=>x===ecc[i]?[[i,j]]:[]))}});
    return {code:['从 1 出发','从中心出发','比较各点的离心率'],frames};
  },
};
const walk:LabCase={
  choices:['重复一条边','绕一整圈','回到起点','两条平行边'],
  build(k){
    const g=graph('12345',[[36,100],[137,100],[164,32],[245,32],[286,153]],'12 23 34 42 25'+(k===3?' 23b':''));
    const seq=[...'12325'];
    if(k===1) seq.splice(0,seq.length,...'123425');
    if(k===2) seq.splice(0,seq.length,...'2342');
    const frames:Frame[]=[];
    const route=[...seq];
    const edges=route.slice(1).map((x,i)=>i===2&&k===3?'23b':findEdge(g,route[i],x));
    const repeat=route.findIndex((x,i)=>route.indexOf(x)!==i);
    const from=route.indexOf(route[repeat]);
    const back=edges.slice(from,repeat);
    const clean=[...route.slice(0,from),...route.slice(repeat)];
    const keep=[...edges.slice(0,from),...edges.slice(repeat)];
    frames.push({graph:g,active:0,title:'从点列还原路线',watch:route.join(' → ')+'  ·  长度 '+edges.length,why:'沿粗线走一遍。每经过一条边就记一步，走过同一条边两次也要计两步。',marked:[...route,...edges]});
    frames.push({graph:g,active:1,title:new Set(edges).size===edges.length?'没有重用边，是迹':'同一条边用了两次，不是迹',watch:`橙色段  ${route.slice(from,repeat+1).join(' → ')}`,why:k===3?'顶点序列与第一种情形相同，但返回时用了另一条平行边。两条边身份不同。':'给每条边编一个号码。无向边换个方向，号码仍然相同。',marked:edges,accent:[...back,route[from]]});
    frames.push({graph:g,active:2,title:'点 2 重复出现，所以还不是路',watch:`删掉 ${back.length} 步，起点和终点不变`,why:'把两次到达 2 之间的那一整段拿掉，直接接上第二次离开时的边。若已经到了终点就原地停住。',accent:['2'],marked:keep});
    frames.push({graph:g,active:3,title:clean.length===1?'只剩一个点，长度为零':'剩下的点已互不重复',watch:clean.join(' → ')+'  ·  长度 '+keep.length,why:'原图没有改动，只缩短了选中的行程。若题目要求每条边走恰好一次，就不能这样剪。',marked:[...clean,...keep]});
    return {code:['看行程','查边是否重复','查点是否重复','剪去绕行'],frames};
  },
};
export const matrices:Record<string,LabCase>={ powers:paths, blocks, radius, walk };
