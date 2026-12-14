// 算法步骤模型：图、表格、伪代码、文字共享同一个步骤索引。
import type { EdgeId, VertexId } from './graph';

/** 视觉角色：渲染时用形状 + 线型 + 文字 + 颜色共同编码，不单靠红绿。 */
export type MarkRole =
  | 'current'
  | 'discovered'
  | 'finished'
  | 'visited'
  | 'tree'
  | 'back'
  | 'cross'
  | 'forward'
  | 'cut'
  | 'bridge'
  | 'path'
  | 'conflict'
  | 'matched'
  | 'unmatched'
  | 'residual'
  | 'saturated'
  | 'source'
  | 'sink'
  | 'highlight'
  | 'stack'
  | 'queue'
  | 'odd'
  | 'even'
  | 'selected'
  | 'missing'
  | 'removed';

export interface TableCell {
  value: string;
  changed?: boolean;
}

export interface TableRow {
  key: string;
  cells: TableCell[];
}

export interface StepState {
  vars?: { name: string; value: string; changed?: boolean }[];
  table?: { headers: string[]; rows: TableRow[] };
  /** 自底向上 */
  stack?: string[];
  /** 队首在前 */
  queue?: string[];
  callStack?: string[];
  note?: string;
}

export interface PauseOption {
  text: string;
  correct: boolean;
  explain: string;
}

export interface Pause {
  id: string;
  question: string;
  options: PauseOption[];
  onCorrect?: { highlightVertices?: VertexId[]; highlightEdges?: EdgeId[]; message: string };
}

export interface Step {
  kind: string;
  /** 伪代码行号（从 1 开始），用于高亮 */
  codeLine?: number;
  title: string;
  /** 一句「为什么」 */
  why: string;
  vertexMarks?: Record<VertexId, MarkRole[]>;
  edgeMarks?: Record<EdgeId, MarkRole[]>;
  vertexLabels?: Record<VertexId, string>;
  edgeLabels?: Record<EdgeId, string>;
  state?: StepState;
  pause?: Pause;
}

export interface AlgorithmRun<R> {
  steps: Step[];
  result: R;
  pseudocode: string[];
  /** 算法的适用条件说明，渲染在播放器顶部 */
  preconditions: string[];
}

export function mark(map: Record<string, MarkRole[]> | undefined, id: string, role: MarkRole): Record<string, MarkRole[]> {
  const out = map ?? {};
  const list = out[id] ?? [];
  if (!list.includes(role)) out[id] = [...list, role];
  return out;
}

export function unmark(map: Record<string, MarkRole[]> | undefined, id: string, role: MarkRole): Record<string, MarkRole[]> {
  const out = map ?? {};
  if (!out[id]) return out;
  out[id] = out[id].filter((r) => r !== role);
  return out;
}

export function cloneMarks(m: Record<string, MarkRole[]> | undefined): Record<string, MarkRole[]> {
  const out: Record<string, MarkRole[]> = {};
  if (!m) return out;
  for (const k of Object.keys(m)) out[k] = [...m[k]];
  return out;
}

export function cloneLabels(m: Record<string, string> | undefined): Record<string, string> {
  return m ? { ...m } : {};
}
