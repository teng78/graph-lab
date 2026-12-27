import { foundations } from './foundations';
import { structure } from './structure';
import { routing } from './routing';
import { applications } from './applications';
import { connections } from './connections';
import { matrices } from './matrix';
import { algorithms } from './algorithms';
import { coverCases } from './cover';
import { concepts } from './concepts';
import { trails } from './trails';
import { matchCases } from './matching';
import { costCases } from './cost';
import { planeCases } from './plane';
import { petersenCases } from './petersen';
import { coloringCases } from './colorProof';
import { flowCases } from './flowProof';
import { structureCases } from './structureProof';
import { edgeProofCases } from './edgeProof';
import { journey } from './journey';
import { type LabCase } from './models';

export const demos:Record<string, LabCase> = { ...foundations, ...structure, ...routing, ...applications };
export const allDemos:Record<string, LabCase> = {
  ...demos, ...connections, ...matrices, ...algorithms, ...coverCases, ...concepts,
  ...trails, ...matchCases, ...costCases, ...planeCases, ...petersenCases, ...coloringCases, ...flowCases, ...structureCases,
  ...edgeProofCases, journey,
};
export const demoCaptions:Record<string,string> = {
  journey:'在彼得森图上数边、投递、调换单行道和选址',
  petersen:'在同一张彼得森图上比较遍历、连通和匹配',
  petersenMore:'彼得森图的一笔画、点与边染色、两种收缩',
  palette:'从一组色号开始，试着省色、拼色和逆序染色',
  flowProof:'按图 7.7 改流、数剩余权，用割证明最优',
  pathChoice:'同一张网络走不同的路，增广轮数会差多少',
  leaves:'改变树的大小，比较路和星形树的叶子数',
  forced:'在七点反例上删点，检验哈密尔顿圈的必要条件',
  incidence:'把块和割点的归属关系画成一棵树',
  routes:'路线共用站点，却不共用道路，算几条独立通道',
  edgeSplit:'把最高度点配齐，再沿迹交替分边',
  treeColors:'同一棵树，给边上色与给顶点分队',
  powers:'矩阵每乘一次，路线就多走一步',
  blocks:'同步重排行列，看割点、割边和二分图',
  radius:'换起点查距离，逐行找半径和直径',
  walk:'逐段剪去绕行，区分路线、迹和路',
  blossom:'把奇圈缩成花，再按出口选择展开方向',
  rebate:'给一条边改成负权，看看已结算的点',
  tarjan:'对照塔尔真算法的递归栈与分量栈',
  orientedPowers:'切换单行道，查看有向矩阵的幂',
  invert:'自己选点，检查它的补集能否覆盖全部边',
  duality:'对照匹配、独立、覆盖和支配的最优值',
  greedyIS:'按最小残余度选点，为什么不会冲突',
  greedyDom:'删掉另一个中心，为什么会多选三个叶子',
  maximal:'用极大匹配做边支配和点覆盖',
  allPairs:'从完全图的点对数，看到握手与匹配',
  rename:'只换顶点编号，矩阵的哪些行列跟着换',
  subgraph:'保留同一批边，生成和导出有什么不同',
  bipartite:'把两岸连起来，比较联、完全二分图和匹配',
  cutStudy:'亲手对照删点、删边和缩至单点的情形',
  stitching:'一笔画时何时过桥，怎样把两个小圈拼起来',
  reduction:'改造一张小图，互相转换路、圈和旅行费用',
  orientation:'从无向图出发，给每条边指定行驶方向',
  hk:'一起找最短增广路，一轮能多配几对',
  league:'逐轮安排比赛，把完美匹配变成边染色',
  tutte:'移走若干点，清点奇分支需要多少外援',
  grow:'一个从点往外长，一个按边价合并，结果怎样',
  approx:'树、奇点配对和捷径怎样给出 1.5 倍保证',
  nearest:'更换起点，近邻法的最后一段会有多贵',
  dmp:'DMP 每次放一条弦，为什么会无处可放',
  dual:'移动悬边，观察面长和对偶图里的自环',
  kempe:'五个邻点占满五色，怎样让出一个色号',
};
