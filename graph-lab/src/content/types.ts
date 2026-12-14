// 讲义内容 schema。所有章节文件（src/content/chXX.ts）都按这个类型写。
// 文本字段统一支持：$...$ 行内公式、**加粗**、[[id]] 交叉引用（跳到定义/定理/算法/小节）。
import type { MarkRole } from '../core/steps';

/** 内容来源标注：教材内容 / 补充讲解 / 原创练习 / 往年卷，必须区分。 */
export type SourceTag = 'textbook' | 'supplement' | 'original' | 'exam';

export interface SourceInfo {
  tag: SourceTag;
  /** 教材印刷页码（未核实则留空） */
  page?: number;
  /** 教材原编号，如「定理 2.4」「算法 7.4」「思考题 7.15」 */
  bookRef?: string;
  /** 勘误后修正的说明 */
  errata?: string;
  /** 复核状态 */
  verified?: boolean;
}

export interface GraphVertexSpec {
  label: string;
  x?: number;
  y?: number;
}

export interface GraphEdgeSpec {
  u: string;
  v: string;
  w?: number;
}

export interface GraphSpec {
  directed?: boolean;
  vertices: GraphVertexSpec[];
  edges: GraphEdgeSpec[];
  /** 顶点布局提示：'circle' | 'grid' | 'manual'（给了 x,y 就按 manual） */
  layout?: 'circle' | 'grid' | 'manual';
}

export interface FigureMark {
  vertices?: Record<string, MarkRole[]>;
  edges?: Record<string, MarkRole[]>;
}

export interface ProofStep {
  text: string;
  /** 该步依据（引用了哪条定义/定理/引理） */
  basis?: string;
  /** 在图上同步高亮 */
  highlight?: FigureMark;
}

export type Block =
  | { kind: 'p'; text: string; source?: SourceInfo }
  | { kind: 'heading'; level: 3 | 4; text: string; anchor?: string }
  | { kind: 'list'; ordered?: boolean; items: string[]; source?: SourceInfo }
  | {
      kind: 'definition';
      id: string;
      label: string;
      text: string;
      source: SourceInfo;
      /** 容易混淆的反例 */
      counterexample?: string;
      /** 首次出现时可跳转的前置概念 id 列表 */
      requires?: string[];
    }
  | {
      kind: 'theorem';
      id: string;
      label: string;
      /** 定理在解决什么问题 */
      problem: string;
      statement: string;
      source: SourceInfo;
      /** 关键思路（默认显示） */
      idea: string;
      /** 展开后的分步证明 */
      proof?: ProofStep[];
      proofSource?: SourceInfo;
      /** 去掉某个必要假设会怎样 */
      necessity?: string;
      /** 必要/充分/充要 */
      logicalForm?: '必要' | '充分' | '充要';
      /** 证明可高亮的图 */
      figure?: { graph: GraphSpec; marks?: FigureMark; caption?: string };
    }
  | {
      kind: 'algorithm';
      id: string;
      label: string;
      input: string;
      output: string;
      preconditions: string[];
      invariant?: string;
      pseudocode: string[];
      correctness: string;
      complexity: string;
      /** 依赖的图存储方式 */
      storage: string;
      /** Python 参考实现（已通过样例测试） */
      python: string;
      source: SourceInfo;
      /** 若本站有对应可运行实验，填 lab id */
      lab?: string;
    }
  | {
      kind: 'example';
      id: string;
      label?: string;
      text: string;
      source: SourceInfo;
      graph?: GraphSpec;
      marks?: FigureMark;
    }
  | {
      kind: 'figure';
      id: string;
      caption: string;
      source: SourceInfo;
      graph: GraphSpec;
      marks?: FigureMark;
      note?: string;
    }
  | { kind: 'formula'; tex: string; label?: string; source?: SourceInfo }
  | { kind: 'table'; caption: string; headers: string[]; rows: string[][]; source?: SourceInfo }
  | {
      kind: 'callout';
      tone: 'intuition' | 'warning' | 'tip' | 'errata';
      title: string;
      text?: string;
      /** 要点列表（考点速览这类需要逐条读的 callout 用它） */
      items?: string[];
    }
  | { kind: 'errata'; items: ErrataItem[] }
  | { kind: 'lab'; lab: LabSpec }
  | { kind: 'exercise'; exercise: Exercise }
  | { kind: 'cards'; cards: Card[] }
  | { kind: 'cheatsheet'; rows: CheatRow[] };

export interface ErrataItem {
  page: number;
  location: string;
  /** 本次印刷是否适用 */
  applicable: boolean;
  /** 扫描件上实际印的是什么（逐字），未核实写「未核实」 */
  printed: string;
  corrected: string;
  /** 涉及本节哪些讲义/题目/代码 */
  affects: string[];
  status: 'verified' | 'unverified' | 'not-applicable';
}

export interface CheatRow {
  item: string;
  condition: string;
  algorithm?: string;
  complexity?: string;
  pitfall: string;
}

// ---------- 互动实验 ----------

export type LabKind =
  | 'graph-sync' // 画边，度数/邻接表/邻接矩阵同步
  | 'graph-ops' // 子图、重命名、图运算
  | 'predict-delete' // 先猜割点/割边，再删点删边验证
  | 'dfs-trace' // 单步 DFS（可带暂停提问）
  | 'dfs-bfs' // 同一张图切换 DFS/BFS
  | 'algo-player' // 通用：params.algorithm 指定任意已注册算法
  | 'compare-runs' // 通用：params.algorithms 指定多个算法并排对照
  | 'select-set' // 通用：params.property 指定集合性质，点选判定
  | 'blocks' // 边栈压入弹出
  | 'cut-set' // 用最少点/边切断指定连接
  | 'walk' // 手走一笔画 / 路线，统计重复边与顶点
  | 'bipartite' // 二分染色，奇圈
  | 'euler-hamilton' // 欧拉与哈密尔顿对照
  | 'matching' // 先选极大匹配，再沿增广路翻转
  | 'weight-edit' // 改边权，最短路树与最小生成树对照
  | 'postman-tsp' // 补边/走遍边/访问所有顶点，比较总代价
  | 'arc-reverse' // 反转弧，观察可达性与强连通分量
  | 'flow' // 选增广路，残量网络，验证最小割
  | 'set-select' // 点选集合，实时标出冲突与未覆盖
  | 'color-order' // 拖动顶点顺序比较贪心染色
  | 'planar-drag' // 拖动顶点消除交叉，数面
  | 'custom';

export interface LabSpec {
  id: string;
  kind: LabKind;
  title: string;
  /** 开场问题 */
  question: string;
  /** 初始图 */
  graph: GraphSpec;
  /** 允许的图类型说明 */
  allowed: {
    selfLoops: boolean;
    multiEdges: boolean;
    negativeWeights: boolean;
    disconnected: boolean;
    directed?: boolean;
  };
  /** 起点（标签） */
  start?: string;
  /** 互动参数（按 kind 解释） */
  params?: Record<string, unknown>;
  /** 关联的算法 id（用于伪代码与复杂度联动） */
  algorithmId?: string;
  source?: SourceInfo;
}

// ---------- 练习 ----------

export type ExerciseKind = 'understand' | 'derive' | 'transfer' | 'proof';

export interface ExerciseOption {
  text: string;
  correct?: boolean;
  explain: string;
}

export interface Exercise {
  id: string;
  kind: ExerciseKind;
  /** 难度 1-3 */
  level: 1 | 2 | 3;
  prompt: string;
  /** 选择题选项（多选时允许多个 correct） */
  options?: ExerciseOption[];
  multi?: boolean;
  /** 数值/集合题：期望答案（用于校验器） */
  answer?: string;
  /** 校验器 id：答案不唯一时按性质验证 */
  validator?: string;
  validatorParams?: Record<string, unknown>;
  /** 分层提示 */
  hints: string[];
  /** 参考解答 */
  solution: string;
  /** 证明题自评要点 */
  selfCheck?: string[];
  /** 关联图 */
  graph?: GraphSpec;
  source: SourceInfo;
}

// ---------- 复习卡 ----------

export interface Card {
  id: string;
  front: string;
  back: string;
  /** 一句话讲清核心 */
  oneLine: string;
  tags?: string[];
}

// ---------- 小节 ----------

export interface Section {
  id: string;
  chapter: number;
  number: string;
  title: string;
  /** 印刷起始页 */
  page: number;
  /** 章前问题（若本章有） */
  opening?: string;
  /** 本节包含的子层次（理论/算法），仅用于目录显示 */
  subsections?: { number: string; title: string; page: number }[];
  blocks: Block[];
  /** 本节互动入口（若未在 blocks 里内嵌） */
  labs: string[];
  exercises: string[];
  cards: string[];
  /** 直接前置知识与后续用途（知识关系图） */
  requires: string[];
  usedBy: string[];
  /** 本节术语（用于搜索与术语表） */
  terms?: { zh: string; en?: string; aliases?: string[] }[];
}

export interface Chapter {
  number: number;
  title: string;
  page: number;
  opening?: string;
  sections: Section[];
  /** 章末速查表 */
  cheatsheet: CheatRow[];
}
