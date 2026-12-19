// 模拟卷：组卷与判分。纯函数，不依赖 React / 浏览器，可直接单测。
// 组卷只从真实题库里抽题：题库不足时如实少给题，并在 shortfall 里说明，绝不编造题目。
// 判分复用练习题的判定路径（选项集合比对 / src/labs/validators.ts 里的校验器），不另造规则。
import type { Chapter, Exercise } from '../content/types';
import type { ExamPaperDef } from '../content/exams';
import { specToGraph } from '../content/spec';
import { emptyGraph } from './graph';
import { getValidator } from '../labs/validators';

/** 试卷定义在 src/content/exams.ts，这里转出以便组卷调用方只依赖本模块 */
export type { ExamPaperDef };

/** 客观题（可自动判分）与主观题（证明/自评） */
export type ExamQuestionType = 'objective' | 'subjective';
/** 作答方式：选择、文本（走校验器）、书面作答 */
export type ExamInputKind = 'choice' | 'text' | 'essay';

/** 题库里的一道候选题（带出处） */
export interface ExamPoolItem {
  exercise: Exercise;
  chapter: number;
  sectionId: string;
  sectionNumber: string;
  sectionTitle: string;
}

export interface ExamQuestion {
  /** 卷内题号，从 1 开始 */
  no: number;
  /** 题目 id（= exercise.id） */
  id: string;
  type: ExamQuestionType;
  input: ExamInputKind;
  exercise: Exercise;
  chapter: number;
  sectionId: string;
  /** 如「2.2 割点和割边」 */
  sectionLabel: string;
  /** 本题分值（每题 1 分） */
  points: number;
}

export interface PaperCounts {
  objective: number;
  proof: number;
  total: number;
}

/**
 * buildPaper 的返回值：就是 ExamQuestion[]，同时挂着 shortfall 等说明字段，
 * 这样既满足「返回题目数组」，又能如实报告题库不足。
 */
export type BuiltPaper = ExamQuestion[] & {
  /** 题库不足等如实说明；为空表示完全按定义组卷 */
  shortfall: string[];
  requested: PaperCounts;
  available: PaperCounts;
};

export type ExamAnswers = Record<string, string[]>;
export type SelfScores = Record<string, number>;

export interface ObjectiveGrade {
  correct: boolean;
  /** 期望答案（选项题是正确选项文本；校验器题在有 answer 时给出） */
  expected: string[];
  /** 判定说明，取自与练习题相同的判定路径 */
  reason: string;
  /** false 表示本题没有可用的自动判定方式，不能自动给分 */
  gradable: boolean;
}

export interface ExamSummary {
  total: number;
  autoScore: number;
  selfScore: number;
  score: number;
}

/** 证明题自评档位：0 / 半分 / 满分 */
export const SELF_SCORE_OPTIONS: { value: number; label: string }[] = [
  { value: 0, label: '0 分' },
  { value: 0.5, label: '半分' },
  { value: 1, label: '满分' },
];

/** 确定性伪随机（mulberry32）：同一个种子永远给出同一串数。 */
export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** 把章节号压成「第 1–5 章」这样的写法。 */
export function formatChapterRange(list: number[]): string {
  const nums = [...new Set(list.filter((n) => Number.isFinite(n)))].sort((a, b) => a - b);
  if (nums.length === 0) return '未指定章节';
  const parts: string[] = [];
  let i = 0;
  while (i < nums.length) {
    let j = i;
    while (j + 1 < nums.length && nums[j + 1] === nums[j] + 1) j += 1;
    parts.push(i === j ? String(nums[i]) : `${nums[i]}–${nums[j]}`);
    i = j + 1;
  }
  return `第 ${parts.join('、')} 章`;
}

/**
 * 题目归类：
 * - 有选项 / 校验器 / 期望答案 → 客观题（与练习题一致：能自动判分就自动判分）
 * - 否则若是证明题或带自评要点 → 主观题
 * - 两者都不满足 → 无法判分，不纳入试卷
 */
export function classifyExercise(ex: Exercise): ExamQuestionType | 'ineligible' {
  const hasOptions = !!ex.options && ex.options.length > 0;
  const hasAuto = hasOptions || !!ex.validator || (typeof ex.answer === 'string' && ex.answer !== '');
  if (hasAuto) return 'objective';
  if (ex.kind === 'proof' || (!!ex.selfCheck && ex.selfCheck.length > 0)) return 'subjective';
  return 'ineligible';
}

export function inputKindOf(ex: Exercise): ExamInputKind {
  if (ex.options && ex.options.length > 0) return 'choice';
  if (ex.validator) return 'text';
  return 'essay';
}

/** 从章节内容里收集全部练习题（带出处），作为组卷题库。 */
export function collectPool(chapters: Chapter[]): ExamPoolItem[] {
  const out: ExamPoolItem[] = [];
  for (const ch of chapters) {
    for (const sec of ch.sections) {
      for (const b of sec.blocks) {
        if (b.kind !== 'exercise') continue;
        out.push({
          exercise: b.exercise,
          chapter: ch.number,
          sectionId: sec.id,
          sectionNumber: sec.number,
          sectionTitle: sec.title,
        });
      }
    }
  }
  return out;
}

const byId = (a: ExamPoolItem, b: ExamPoolItem) =>
  a.exercise.id < b.exercise.id ? -1 : a.exercise.id > b.exercise.id ? 1 : 0;

function shuffle<T>(items: T[], rnd: () => number): T[] {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    const tmp = a[i];
    a[i] = a[j];
    a[j] = tmp;
  }
  return a;
}

/**
 * 确定性抽取：先按 id 排序（与题库传入顺序无关），再用种子洗牌，
 * 之后贪心优先补「还没覆盖到的小节」，其次补「还没覆盖到的难度」，最后按洗牌顺序补齐。
 */
function pickDeterministic(items: ExamPoolItem[], count: number, rnd: () => number): ExamPoolItem[] {
  if (count <= 0 || items.length === 0) return [];
  const rest = shuffle([...items].sort(byId), rnd);
  const out: ExamPoolItem[] = [];
  const usedSections = new Set<string>();
  const usedLevels = new Set<number>();
  while (out.length < count && rest.length > 0) {
    let idx = rest.findIndex((it) => !usedSections.has(it.sectionId));
    if (idx < 0) idx = rest.findIndex((it) => !usedLevels.has(it.exercise.level));
    if (idx < 0) idx = 0;
    const [picked] = rest.splice(idx, 1);
    out.push(picked);
    usedSections.add(picked.sectionId);
    usedLevels.add(picked.exercise.level);
  }
  return out;
}

function toQuestion(item: ExamPoolItem, no: number): ExamQuestion {
  return {
    no,
    id: item.exercise.id,
    type: classifyExercise(item.exercise) === 'subjective' ? 'subjective' : 'objective',
    input: inputKindOf(item.exercise),
    exercise: item.exercise,
    chapter: item.chapter,
    sectionId: item.sectionId,
    sectionLabel: `${item.sectionNumber} ${item.sectionTitle}`,
    points: 1,
  };
}

/**
 * 按 def.seed 从题库确定性抽题。
 * - def.chapters 限定章范围；
 * - 客观题与主观题分别按 def.objectiveCount / def.proofCount 抽取；
 * - 题库不足时如实返回更少的题，shortfall 里说明缺了多少、为什么。
 */
export function buildPaper(def: ExamPaperDef, pool: ExamPoolItem[]): BuiltPaper {
  const inScope = pool.filter((p) => def.chapters.includes(p.chapter));

  const seen = new Set<string>();
  const objective: ExamPoolItem[] = [];
  const subjective: ExamPoolItem[] = [];
  let ineligible = 0;
  let duplicated = 0;
  for (const item of inScope) {
    if (seen.has(item.exercise.id)) {
      duplicated += 1;
      continue;
    }
    seen.add(item.exercise.id);
    const kind = classifyExercise(item.exercise);
    if (kind === 'objective') objective.push(item);
    else if (kind === 'subjective') subjective.push(item);
    else ineligible += 1;
  }

  const rnd = mulberry32(def.seed);
  const pickedObjective = pickDeterministic(objective, def.objectiveCount, rnd);
  const pickedSubjective = pickDeterministic(subjective, def.proofCount, rnd);

  const questions: ExamQuestion[] = [];
  for (const item of [...pickedObjective, ...pickedSubjective]) {
    questions.push(toQuestion(item, questions.length + 1));
  }

  const shortfall: string[] = [];
  if (inScope.length === 0) {
    shortfall.push(`${formatChapterRange(def.chapters)}范围内题库暂无练习题，本卷无法生成。`);
  }
  if (pickedObjective.length < def.objectiveCount) {
    shortfall.push(
      `题库仅 ${objective.length} 道符合条件的客观题，未凑满 ${def.objectiveCount} 道（本卷实出 ${pickedObjective.length} 道）。`,
    );
  }
  if (pickedSubjective.length < def.proofCount) {
    shortfall.push(
      `题库仅 ${subjective.length} 道符合条件的证明/自评题，未凑满 ${def.proofCount} 道（本卷实出 ${pickedSubjective.length} 道）。`,
    );
  }
  if (ineligible > 0) {
    shortfall.push(`另有 ${ineligible} 道题既不能自动判分也没有自评要点，未纳入本卷。`);
  }
  if (duplicated > 0) {
    shortfall.push(`题库中有 ${duplicated} 道重复题目，已去重。`);
  }

  const paper = questions as ExamQuestion[] as BuiltPaper;
  paper.shortfall = shortfall;
  paper.requested = {
    objective: def.objectiveCount,
    proof: def.proofCount,
    total: def.objectiveCount + def.proofCount,
  };
  paper.available = {
    objective: objective.length,
    proof: subjective.length,
    total: objective.length + subjective.length,
  };
  return paper;
}

/**
 * 客观题判分。规则与练习题完全一致：
 * - 选项题：正确选项集合与所选集合完全相同才算对；
 * - 校验器题：交给 src/labs/validators.ts 里登记的校验器；
 * - 两者都没有：不自动给分（gradable = false），如实说明。
 */
export function gradeObjective(
  q: Pick<ExamQuestion, 'exercise'>,
  chosen: string[],
): ObjectiveGrade {
  const ex = q.exercise;
  const options = ex.options ?? [];
  const picked = [...new Set(chosen)];

  if (options.length > 0) {
    const expected = options.filter((o) => o.correct).map((o) => o.text);
    const pickedOpts = options.filter((o) => picked.includes(o.text));
    // 与练习题同一规则：所选集合必须与正确选项集合完全相同
    const correct = expected.length === picked.length && expected.every((c) => picked.includes(c));
    const explain = pickedOpts.map((o) => o.explain).join(' ');
    return {
      correct,
      expected,
      gradable: true,
      reason: `${correct ? '正确。' : '不正确。'}${explain}`,
    };
  }

  if (ex.validator) {
    const validator = getValidator(ex.validator);
    // 数值题只比较期望值。其余判定器仍要求题面提供图。
    const graph = ex.graph ? specToGraph(ex.graph) : ex.validator === 'number' ? emptyGraph(false) : null;
    if (!validator || !graph) {
      return {
        correct: false,
        expected: ex.answer ? [ex.answer] : [],
        gradable: false,
        reason: '本题的判定器不可用，请对照参考解答自评。',
      };
    }
    const r = validator(graph, picked.join(' ').trim(), ex.validatorParams);
    return {
      correct: r.ok,
      expected: ex.answer ? [ex.answer] : [],
      gradable: true,
      reason: r.reason,
    };
  }

  return {
    correct: false,
    expected: ex.answer ? [ex.answer] : [],
    gradable: false,
    reason: '本题没有可用的自动判定方式，请对照参考解答自评。',
  };
}

function clampSelfScore(v: number): number {
  if (!Number.isFinite(v)) return 0;
  return Math.min(1, Math.max(0, Math.round(v * 100) / 100));
}

/** 汇总成绩：客观题自动判分，主观题按用户自评给分；全部来自真实作答。 */
export function summarizeExam(
  questions: ExamQuestion[],
  answers: ExamAnswers,
  selfScores: SelfScores,
): ExamSummary {
  let autoScore = 0;
  let selfScore = 0;
  let total = 0;
  for (const q of questions) {
    total += q.points;
    if (q.type === 'objective') {
      if (gradeObjective(q, answers[q.id] ?? []).correct) autoScore += q.points;
    } else {
      selfScore += clampSelfScore(selfScores[q.id] ?? 0) * q.points;
    }
  }
  selfScore = Math.round(selfScore * 100) / 100;
  return { total, autoScore, selfScore, score: Math.round((autoScore + selfScore) * 100) / 100 };
}

export function isAnswered(q: ExamQuestion, answers: ExamAnswers): boolean {
  const a = answers[q.id];
  if (!a || a.length === 0) return false;
  return q.input === 'choice' ? true : a.join('').trim() !== '';
}

/** 还没自评的主观题 id 列表（用于保存前提示）。 */
export function pendingSelfScores(questions: ExamQuestion[], selfScores: SelfScores): string[] {
  return questions
    .filter((q) => q.type === 'subjective' && selfScores[q.id] === undefined)
    .map((q) => q.id);
}
