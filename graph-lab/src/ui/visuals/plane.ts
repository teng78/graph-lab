import { adjacency, degree, type Graph } from '../../core/graph';
import { dualGraph, facesFromRotation, isPlanar, rotationFromPositions } from '../../core/algorithms/planarity';
import { graph, ids, edgeIds, show, pair, type LabCase, type Frame, type Position } from './models';

const hexagon:Position[]=[[70,53],[168,33],[266,53],[266,147],[168,167],[70,147]];
const rim='12 23 34 45 56 61';
function pieces(chord:string){
  const seq='123456';
  const a=seq.indexOf(chord[0]),b=seq.indexOf(chord[1]);
  return [seq.slice(a,b+1),seq.slice(b)+seq.slice(0,a+1)];
}
const candidate=(face:string,e:string)=>face.includes(e[0])&&face.includes(e[1]);
const dmp:LabCase={
  choices:['两条弦','第三条弦','交换内外'],
  locked:true,
  build(k){
    const first=k===2?'25':'14', second=k===2?'14':'25';
    const pending=k===0?[first,second]:[first,second,'36'];
    const base=graph('123456',hexagon,rim);
    const whole=graph('123456',hexagon,rim+' '+pending.join(' '));
    const inner=pieces(first), outer=pieces(second);
    const after=graph('123456',hexagon,rim+' '+first);
    const outside=graph('123456',hexagon,rim+' '+first+' '+second);
    const routes: Record<string,Position[]> = { [second]:second==='25'?
      [[168,8],[306,8],[306,192],[168,192]]:[[44,53],[44,10],[293,10],[293,147]] };
    const regions=inner.map((polygon,i)=>({polygon,label:i?'乙':'甲',x:i?115:224,y:i?127:70}));
    const available=inner.concat(outer).filter(s=>candidate(s,'36'));
    const ok=isPlanar(whole);
    const frames:Frame[]=[
      {graph:whole,active:0,marked:edgeIds(base),accent:pending,title:'先只认绿色的六边形',watch:'待放的片段  '+pending.map(pair).join('、'),
        why:'图中虚线是还没放好的弦。每条弦是一个片段，两端就是固定点。画面上暂时有交叉，先别下结论。'},
      {graph:base,active:1,accent:[...first],title:`${pair(first)} 暂时有两处可放`,watch:'内面和外面的边界都含有它的两个固定点',
        why:'先查固定点是否同时在一个面的边界上。有唯一候选的片段优先。此处所有片段都有两种选择，先选一条放内面。'},
      {graph:after,active:2,marked:[first],accent:[...second],regions,title:`${pair(second)} 只能画在外面`,
        watch:`甲的边界 ${inner[0]}  ·  乙的边界 ${inner[1]}`,
        why:'这条弦的两个橙色端点分属不同内面，只有外部面的边界还同时包含它们。每加一条路，都要重新检查余下片段。'},
      {graph:outside,active:3,marked:[first],third:[second],routes,regions,accent:k===0?[]:['3','6'],
        title:k===0?'两条弦分别放在两面，没有交叉':'现在检查 3 和 6 还能在哪个面相遇',
        watch:`内侧 ${inner.join('、')}  ·  外侧 ${outer.join('、')}`,
        why:k===0?'紫线从外面绕过去。切换“第三条弦”，再看看增加一条新路会发生什么。':'逐个读四个边界。3 和 6 在内侧被绿色弦隔开，在外侧又被紫色弦隔开。'},
      {graph:outside,active:4,marked:[first],third:[second],routes,regions,accent:k===0?[]:['3','6'],
        title:ok?'已画完全部边，原图可平面':'第三条弦无处可放，原图不可平面',
        watch:k===0?'8 条边全部安置，2 − 6 + 8 = 4 个面':`3–6 的候选面 ${available.length} 个  ·  原图为 K₃,₃`,
        why:k===0?'两条线交错的端点次序只要求它们分处圈的两边。平面允许绕到圈外。':'三条弦两两端点交错，每对都想占据相反两侧，只有内外两面。换第一条弦也无解。这里展示的是 DMP 中最简单的单边片段。'},
    ];
    return {code:['在原图里挑一个圈','列候选面','先画一条，更新边界','唯一候选先放','查剩余片段是否无处可放'],frames};
  },
};

const dual:LabCase={
  choices:['两条悬边都朝外','一条朝里','换成树','两个分离的三角形'],
  locked:true,
  build(k){
    if(k===3){
      const g=graph('123456',[[32,146],[89,37],[146,146],[190,146],[247,37],[304,146]],'12 23 31 45 56 64');
      const d=graph('甲外乙',[[51,99],[167,99],[285,99]],'甲外 甲外b 甲外c 外乙 外乙b 外乙c');
      return {code:['找同一片外部区域','每条边连接两面','对照连通与欧拉公式'],frames:[
        {graph:g,active:0,title:'原图不连通，外面却只有一个',watch:'两片内部，外部相通，共 3 个面',
          regions:[{polygon:'123',label:'甲',x:89,y:108},{polygon:'456',label:'乙',x:247,y:108},{polygon:'',label:'外',x:168,y:74}],
          why:'任选远离两座三角形的一点，能够不穿边走到两者之间。两座岛共用同一片海。'},
        {graph:d,active:1,marked:['甲外','甲外b','甲外c'],third:['外乙','外乙b','外乙c'],title:'对偶里的两侧都能走到外点',watch:'甲 → 外 → 乙',
          why:'每个三角形的三条边都把一个内面和共同的外面分开。所以对偶图里左右各有三条平行边，整张对偶图连通。'},
        {graph:g,active:2,title:'分支多一个，欧拉等式右端也多一',watch:'6 − 6 + 3 = 3 = 分支数 2 + 1',
          why:'用一条不交叉的边把两个分支接起来，面数不变，边数加一，左侧就回到连通时的 2。'},
      ]};
    }
    const g=k===2 ? graph('123',[[50,110],[167,110],[285,110]],'12 23'):
      graph('abcxy',[[78,153],[224,153],[151,29],k===0?[24,119]:[149,116],[294,119]],'ab bc ca ax by');
    const rotation=rotationFromPositions(g);
    const faces=facesFromRotation(g,rotation);
    const result=dualGraph(g,rotation);
    const names=faces.faces.map((_,i)=>i===faces.outerFaceIndex?'外':'内');
    const labels=faces.faces.map((f,i)=>names[i]+' '+f.edges.length);
    const d:Graph={...result.graph,vertices:result.graph.vertices.map((v,i)=>({...v,label:names[i],x:k===2?168:i===0?87:249,y:100}))};
    const self=d.edges.filter(e=>e.u===e.v).map(e=>e.id);
    const nonLoop=edgeIds(d).filter(e=>!self.includes(e));
    const ds=ids(d).map(x=>degree(d,x)).sort((x,y)=>x-y);
    const regions=k===2?[{label:'外',polygon:'',x:169,y:48}]:[{label:'内',polygon:'abc',x:151,y:73},{label:'外',polygon:'',x:262,y:59}];
    return {code:['每个面放一个点','沿每条原边看左右两面','同一面就连自环','用对偶度数比较'],frames:[
      {graph:g,active:0,regions,accent:faces.bridges,title:k===2?'树围不出院子，只有外部面':'悬边可以伸进院内，也可以伸向外面',watch:`${faces.faceCount} 个面  ·  ${faces.bridges.length} 条桥`,
        why:'沿着虚线的一侧走到尽头，再从另一侧折返。中间没有穿过墙壁，前后仍在同一片区域。'},
      {graph:g,active:1,regions,marked:g.edges.filter(e=>!faces.bridges.includes(e.id)).map(e=>e.id),title:'每一侧都要单独计入面长',watch:'面长  '+labels.join('，'),
        why:'一条桥在同一面的边界上被计算两次，其他边对各自两面分别贡献一次。总面长始终等于两倍边数。'},
      {graph:d,active:2,marked:nonLoop,accent:self,title:`${self.length} 条桥对应 ${self.length} 个自环`,watch:k===2?'每条原边的两侧都是外面':'三条平行边来自三角形的三条边',
        why:'一条对偶边的两端是原边左右两面。两面相同就是自环，不同但反复出现就是平行边。切换画法，看自环挂到哪里。'},
      {graph:d,active:3,accent:self,title:'自环对同一个点的度贡献二',watch:'对偶图的度数从小到大为 '+ds.join('、'),
        why:k===2?'只有一个面点，每条原树边带来一个自环。若强制每条原边左右颜色不同，就会要求一个面与自己异色。':
          '两条悬边全向外时度数是 3、7，改动一条后是 5、5。原图没少一条边，两种平面嵌入的对偶图却不同构。'},
    ]};
  },
};

const kempe:LabCase={
  choices:['1 与 3 断开','1 与 3 连通'],
  locked:true,
  build(k){
    const g=graph(k?'12345vab':'12345v',[[68,66],[168,55],[268,66],[237,167],[99,167],[168,113],[94,18],[243,18]],
      '12 23 34 45 51 v1 v2 v3 v4 v5'+(k?' 1a ab b3':''));
    const colors:Record<string,number>={1:1,2:2,3:3,4:4,5:5};
    if(k){colors.a=3;colors.b=1;}
    const adj=adjacency(g);
    function group(x:string,y:string){
      const seen=new Set([x]);
      for(const u of seen) for(const {to} of adj.get(u)!) if([colors[x],colors[y]].includes(colors[to]))seen.add(to);
      return [...seen];
    }
    const a=group('1','3');
    const blocked=a.includes('3');
    const [x,y]=blocked?['2','4']:['1','3'];
    const comp=group(x,y);
    const paint=():Graph=>({...g,vertices:g.vertices.map(v=>({...v,label:colors[v.id]?String(colors[v.id]):'?' }))});
    const frames:Frame[]=[
      {graph:paint(),active:0,accent:['v'],title:'圆内数字是色号，中间还没有颜色',watch:'五个邻点沿面边界依次占用 1、2、3、4、5',
        why:'只剩中心点要染。周围五色都被占用时，先试着对调一整片连通区域里的两种颜色。'},
      {graph:paint(),active:1,marked:a,accent:['v'],title:blocked?'沿 1、3 两色可以走通':'只用 1、3 两色，走不到 3',watch:blocked?'这条链和中心围成一道分界线':'可以只翻动包含 1 的分支',
        why:blocked?'若再有一条 2、4 双色路，它必须穿过这道分界线。两条路颜色不相交，在平面上办不到，改试 2、4。':'把含 1 的双色分支翻转，原来的 3 不会受影响。一个分支与外界不存在同一对颜色的边，否则早已连在一起。'},
    ];
    for(const u of comp)colors[u]=colors[u]===Number(x)?Number(y):Number(x);
    frames.push({graph:paint(),active:2,marked:comp,accent:['v'],title:`把这一支里的 ${x} 和 ${y} 互换`,watch:`中心的邻点不再使用色 ${x}`,
      why:'两个互不相邻的邻点现在可以同色。只交换一整个双色分支，分支内部仍异色，通往外部的边也不会撞色。'});
    colors.v=Number(x);
    const valid=g.edges.every(e=>colors[e.u]!==colors[e.v]);
    frames.push({graph:paint(),active:3,marked:['v'],title:`给中心补上色 ${x}`,watch:`核对 ${g.edges.length} 条边  ·  ${valid?'每条边的端点都异色':'仍有冲突'}`,
      why:'这里演示五色证明中度为 5 的难点。色号用圆内的数字表示，圆的底色只用来标出当前操作。'});
    return {code:['按环绕次序查五种颜色','能否用 1、3 两色互达','翻转一个双色分支','补色后检查每条边'],frames};
  },
};

export const planeCases: Record<string,LabCase>={dmp,dual,kempe};
