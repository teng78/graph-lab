import { degree, withoutEdges, withoutVertices, type Graph } from '../../core/graph';
import { isProperEdgeColoring } from '../../core/algorithms/coloring';
import { runMaxMatching } from '../../core/algorithms/matching';
import { graph, ids, edgeIds, show, pairsOf, type LabCase, type Frame, type Model, type Position } from './models';

const banks:Position[]=[[54,31],[54,100],[54,169],[282,31],[282,100],[282,169]];
const maximum=(g:Graph)=>Math.max(...ids(g).map(v=>degree(g,v)));
const degreeTags=(g:Graph)=>Object.fromEntries(ids(g).map(id=>[id,'度 '+degree(g,id)]));
function saturate(diff:boolean):Model {
  if(diff){
    const g=graph('ab12',[[50,39],[50,161],[275,99],[275,22]],'a1 a2 b1');
    const tags=degreeTags(g);
    const common={graph:g,tags};
    return {code:['两侧分别取饱和匹配','去掉共有边，保留对称差','从必配的端点起取奇数边'],frames:[
      {...common,active:0,marked:['a','a1'],title:'左侧只要求 a 必须上场',watch:'Δ = 2　·　M₁ = {a–1}',
        why:'左侧的 b 只有一个邻点，暂不强求。只给 a 找搭档，可以选 1。旁边的小标签始终是原图的度。'},
      {...common,active:0,third:['1','b1'],title:'右侧要求 1 必须上场',watch:'M₂ = {b–1}',
        why:'这次改从右侧挑最高度点。1 可配 b，所以它不一定仍和 a 一起出场。'},
      {...common,active:1,marked:['a1'],third:['b1'],title:'两份匹配在点 1 碰头',watch:'对称差 a–1–b，长 2，两个端点都在左边',
        why:'绿色和紫色交替。a 和 b 在这条路上的度都是 1，但在原图中只有 a 的度达到 2。若 b 也是最高度点，M₁ 必有另一条边来接它，它就不再是端点。'},
      {...common,active:2,marked:['a1','a','1'],title:'保留从 a 出发的第 1 条边',watch:'a–1 一条边同时照顾两侧的必配点',
        why:'把选择方向反过来，只取 b–1 会漏掉 a。对偶长路，先认出非配不可的端点，才能决定从哪边取奇数位。'},
    ]};
  }
  const g=graph('abc123',banks,'a1 a2 b2 b3 c1');
  const left=['a','b','c'],delta=maximum(g);
  const low=left.filter(v=>degree(g,v)<delta);
  const pruned=withoutVertices(g,low),match=runMaxMatching(pruned).result;
  return {code:['圈定一侧的最大度点','删本侧其余点','用邻域计数检查霍尔条件','找一份最大匹配'],frames:[
    {graph:g,active:0,marked:['a','b'],accent:low,tags:degreeTags(g),title:'只看左侧，a、b 都是 2 度',
      watch:'X = {a,b,c}，Δ = '+delta,why:'现在只要求每个最高度的左点都上场。删去低度的 c 不会拿走 a、b 的任何邻点，因为它们都在同一侧。'},
    {graph:pruned,active:1,marked:['a','b'],tags:degreeTags(pruned),title:'左点还各有两条边，右点至多接两条',
      watch:'剩下两名必配队员 a、b',why:'取任意一批左点 S，向外送出 2|S| 根线。右侧一个人最多接 2 根，所以至少需要 |S| 位邻居。'},
    {graph:pruned,active:2,marked:['a','b',...edgeIds(pruned)],third:['1','2','3'],title:'把两张名单合并看',watch:'N({a,b}) = {1,2,3}　·　3 ≥ 2',
      why:'单人各有两个选择，两人总共有三个选择。由第 5 章的霍尔定理，可以把两个左点都配齐。'},
    {graph:pruned,active:3,marked:match.matching,title:'任何最大匹配都不会漏掉 a 或 b',
      watch:`最大匹配 ${match.size} 对　·　${pairsOf(match.matching)}`,
      why:'存在两对的方案。又只有两个左点，所以最大值恰好是 2。任何达到这个值的匹配必须用上全部左点。'},
  ]};
}

function splitEdges(open:boolean):Model{
  const g=open?
    graph('AB1234',[[93,100],[265,100],[41,26],[202,34],[202,166],[41,174]],'A1 A2 A3 A4 B2 B3'):
    graph('ABC123',banks,'A1 A2 A3 B1 B2 B3 C1 C2 C3');
  const m=open?[]:['A1','B2','C3'];
  const h=withoutEdges(g,m);
  const path=open?['A1','A2','B2','B3','A3','A4']:['A2','C2','C1','B1','B3','A3'];
  const pathNames=open?[...'1A2B3A4']:[...'A2C1B3A'];
  const first=path.filter((_,i)=>i%2===0),second=path.filter((_,i)=>i%2===1);
  const g1=withoutEdges(h,second),g2=withoutEdges(h,first);
  const frames:Frame[]=[open?
    {graph:g,active:0,tags:degreeTags(g),accent:['1','4'],title:'选一个奇度点出发',watch:'最大度 4，只有 1 和 4 的度为奇数',
      why:'先走开迹。每次经过中间站都消费一进一出两条边。奇度点可以多负担一个开头或结尾。'}:
    {graph:g,active:0,marked:m,title:'最大度 3 是奇数，取出一份饱和匹配',watch:'A–1、B–2、C–3 先独占一个色号',
      why:'每个度为 3 的点都被选中一次，所以剩下图的最大度变成 2。若漏掉一个最高度点，后面的对半分就没有保证。'}];
  frames.push({graph:h,active:1,tags:degreeTags(h),accent:open?['1','4']:['A'],title:open?'从 1 出发，按没用过的边走到尽头':'所有点度为 2，从 A 绕一圈',
    watch:`还剩 ${h.edges.length} 条边，最大度 ${maximum(h)}`,
    why:open?'看 A 会被经过几次。迹允许重复顶点，但一条边不能领两次牌。':'二分图闭迹每走一步换岸，回到出发侧必走偶数步。所以第一张和最后一张牌的颜色不同。'});
  for(const [i,key] of path.entries()){
    const prefix=path.slice(0,i+1);
    frames.push({graph:h,active:2,marked:first.filter(x=>prefix.includes(x)),third:second.filter(x=>prefix.includes(x)),
      title:`第 ${i+1} 条边 ${pathNames[i]}–${pathNames[i+1]} 分给${i%2?'紫':'绿'}组`,
      watch:pathNames.slice(0,i+2).join(' → '),why:i===path.length-1?
        (open?'奇端点可以各多出一张单牌，中间点 A 两次经过各拿一绿一紫。现在所有边都分完了。':'闭合了。回到 A 的最后一张是紫，出发的第一张是绿，首尾也均分。'):
        '每经过一个中间站，进边和紧接着的出边正好一绿一紫。绿色实线是奇数位，紫色点线是偶数位。'});
  }
  frames.push({graph:h,active:3,marked:first,third:second,title:'按原来的顶点重新数两组度数',
    watch:`原最大度 ${maximum(h)}　·　绿组 ${maximum(g1)}，紫组 ${maximum(g2)}`,
    why:'中途的边两两分摊，开迹端点至多多一条。原最大度是偶数，奇度端点即使多一条，也不会超过最大度的一半。'});
  if(!open){
    const colors=Object.fromEntries([first,second,m].flatMap((group,i)=>group.map(e=>[e,i+1])));
    frames.push({graph:g,active:4,marked:first,third:second,accent:m,title:'把开头那轮比赛加回来',
      watch:'三种颜色，'+(isProperEdgeColoring(g,colors).ok?'全部通过冲突检查':'仍有冲突'),
      why:'绿和紫两组的最大度已经是 1，各自只用一种色。橙色虚线是起初拿走的匹配。三组各自内部都不共端点，正好用满三个色号。'});
  }
  return {code:[open?'选奇度端点':'先抽出饱和匹配','确定开迹或偶闭迹','沿迹交替分边','检查两组最大度',...(open?[]:['递归结束，恢复匹配'])],frames};
}

function treeColors(forest:boolean):Model{
  const g=graph('1234567',[[168,30],[90,101],[246,101],[41,171],[132,171],[204,171],[295,171]],'12 13 24 25 36 37');
  const h=forest?withoutEdges(g,['13']):g;
  const odd=forest?['2','6','7']:['2','3'],even=ids(h).filter(x=>!odd.includes(x));
  if(forest)return {code:['给每棵树各选一个根','偶数层和奇数层分队','单独翻转一棵树'],frames:[
    {graph:h,active:0,accent:['1','3'],title:'删去 1–3，森林有两棵树',watch:'左树根 1，右树根 3',why:'换一棵树相当于拿出另一本家谱，辈分可以重新从第 0 层开始。'},
    {graph:h,active:1,marked:even,third:odd,title:'按离根距离的奇偶分组',watch:`绿组 ${show(even)}　·　紫组 ${show(odd)}`,
      why:'树上根到任一点的路唯一。每条边都连着父子两代，所以一定跨组。各棵树都这样做，再把同色队合并。'},
    {graph:h,active:2,marked:['1','4','5','6','7'],third:['2','3'],title:'只让右边一家换队，仍然合法',watch:'3 换到紫组，6、7 换到绿组',
      why:'两个分支之间没有边，可以各自交换两队。若按教材要求两侧非空，全是孤点时还要至少有两个点，分别放入两侧。'},
  ]};
  const first=['12','36'],second=['13','24'],third=['25','37'];
  return {code:['给根的各条边分不同色','在 2 处避开父边','在 3 处独立重用颜色'],frames:[
    {graph:g,active:0,marked:['12'],third:['13'],title:'根的两条边先分成绿、紫',
      watch:'最大度 3，准备三种颜色',why:'点 2 有三条关联边，这三条必须互不相同。试试以 1 为根，仅用三种颜色一路往下排。'},
    {graph:g,active:1,marked:['12'],third:['13','24'],accent:['25'],title:'到 2 时只有绿色被占用',
      watch:'2–4 用紫，2–5 用橙',why:'树里没有绕回其他支路的边。给孩子的两条边依次挑不同的空色，绝不会遇到一个已有别的父亲的孩子。'},
    {graph:g,active:2,marked:first,third:second,accent:third,title:'3 的父边是紫色，另两色都可用',
      watch:'3–6 用绿，3–7 用橙',why:'左右子树可以重复用同一种颜色。除根以外的每个点至多有 Δ−1 个孩子，避开唯一的父边颜色，剩下的色号一定够。'},
  ]};
}
export const edgeProofCases:Record<string,LabCase>={
  edgeSplit:{
    choices:['单侧必配','交错路端点','从三色拆成两色','分一条开迹'],
    build:k=>k<2?saturate(k===1):splitEdges(k===3),
  },
  treeColors:{choices:['给树的边上色','森林按辈分分队'],build:k=>treeColors(k===1)},
};
