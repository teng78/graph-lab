import { describe, expect, it } from 'vitest';
import {
  buildPaper,
  classifyExercise,
  collectPool,
  formatChapterRange,
  gradeObjective,
  inputKindOf,
  isAnswered,
  mulberry32,
  pendingSelfScores,
  summarizeExam,
  type ExamPaperDef,
  type ExamPoolItem,
  type ExamQuestion,
} from '../src/core/exam';
import { EXAM_PAPERS } from '../src/content/exams';
import { chapters } from '../src/content';
import type { Exercise } from '../src/content/types';

// ---------- 测试用题库（仅用于验证组卷算法，不进入网站内容） ----------

function makeExercise(id: string, over: Partial<Exercise> = {}): Exercise {
  return {
    id,
    kind: 'understand',
    level: 1,
    prompt: `题干 ${id}`,
    options: [
      { text: `${id} 正确项`, correct: true, explain: '这一项对。' },
      { text: `${id} 干扰项`, correct: false, explain: '这一项不对。' },
    ],
    hints: [],
    solution: `解答 ${id}`,
    source: { tag: 'original' },
    ...over,
  };
}

function makeProof(id: string, over: Partial<Exercise> = {}): Exercise {
  return makeExercise(id, {
    kind: 'proof',
    options: undefined,
    selfCheck: [`要点 ${id}-1`, `要点 ${id}-2`],
    ...over,
  });
}

function poolOf(items: { ex: Exercise; chapter?: number; sectionId?: string }[]): ExamPoolItem[] {
  return items.map((it, i) => ({
    exercise: it.ex,
    chapter: it.chapter ?? 1,
    sectionId: it.sectionId ?? `sec-${(i % 3) + 1}`,
    sectionNumber: `${(i % 3) + 1}.1`,
    sectionTitle: `小节 ${(i % 3) + 1}`,
  }));
}

function defOf(over: Partial<ExamPaperDef> = {}): ExamPaperDef {
  return {
    id: 'test-paper',
    title: '测试卷',
    description: '仅测试用',
    seed: 42,
    chapters: [1, 2, 3],
    objectiveCount: 4,
    proofCount: 2,
    minutes: 30,
    ...over,
  };
}

/** 30 道客观题，分布在 6 个小节 × 3 个难度 */
function bigPool(): ExamPoolItem[] {
  const items: { ex: Exercise; chapter: number; sectionId: string }[] = [];
  for (let i = 0; i < 30; i++) {
    items.push({
      ex: makeExercise(`q-${String(i).padStart(2, '0')}`, { level: ((i % 3) + 1) as 1 | 2 | 3 }),
      chapter: (i % 3) + 1,
      sectionId: `sec-${(i % 6) + 1}`,
    });
  }
  return poolOf(items);
}

const ids = (qs: ExamQuestion[]) => qs.map((q) => q.id);

// ---------- 伪随机 ----------

describe('mulberry32', () => {
  it('同一个种子给出完全相同的序列', () => {
    const a = mulberry32(20260101);
    const b = mulberry32(20260101);
    const seqA = Array.from({ length: 20 }, () => a());
    const seqB = Array.from({ length: 20 }, () => b());
    expect(seqA).toEqual(seqB);
  });

  it('输出落在 [0, 1) 且不同种子不同', () => {
    const r = mulberry32(7);
    for (let i = 0; i < 200; i++) {
      const v = r();
      expect(v).toBeGreaterThanOrEqual(0);
      expect(v).toBeLessThan(1);
    }
    expect(mulberry32(1)()).not.toBe(mulberry32(2)());
  });
});

describe('formatChapterRange', () => {
  it('连续章合并成区间', () => {
    expect(formatChapterRange([1, 2, 3, 4, 5])).toBe('第 1–5 章');
    expect(formatChapterRange([6, 7, 8, 9, 10])).toBe('第 6–10 章');
    expect(formatChapterRange([3, 1, 2, 7])).toBe('第 1–3、7 章');
    expect(formatChapterRange([])).toBe('未指定章节');
  });
});

// ---------- 归类 ----------

describe('题目归类', () => {
  it('有选项 / 校验器 / 期望答案 → 客观题', () => {
    expect(classifyExercise(makeExercise('a'))).toBe('objective');
    expect(classifyExercise(makeExercise('b', { options: undefined, validator: 'number' }))).toBe('objective');
    expect(classifyExercise(makeExercise('c', { options: undefined, answer: '3' }))).toBe('objective');
  });

  it('证明题或带自评要点且无法自动判分 → 主观题', () => {
    expect(classifyExercise(makeProof('p'))).toBe('subjective');
    expect(classifyExercise(makeExercise('s', { options: undefined, selfCheck: ['要点'] }))).toBe('subjective');
  });

  it('既不能自动判分也没有自评要点 → 不纳入', () => {
    expect(classifyExercise(makeExercise('x', { options: undefined }))).toBe('ineligible');
  });

  it('作答方式', () => {
    expect(inputKindOf(makeExercise('a'))).toBe('choice');
    expect(inputKindOf(makeExercise('b', { options: undefined, validator: 'number' }))).toBe('text');
    expect(inputKindOf(makeProof('p'))).toBe('essay');
  });
});

// ---------- 组卷 ----------

describe('buildPaper', () => {
  it('同一种子 + 同一题库 → 每次结果完全一致', () => {
    const def = defOf({ objectiveCount: 8, proofCount: 0 });
    const pool = bigPool();
    const a = buildPaper(def, pool);
    const b = buildPaper(def, pool);
    expect([...a]).toEqual([...b]);
    expect(ids(a)).toEqual(ids(b));
    expect(a.shortfall).toEqual(b.shortfall);
    expect(a.requested).toEqual(b.requested);
    expect(a.available).toEqual(b.available);
  });

  it('与题库传入顺序无关（按题目 id 归一化后再抽）', () => {
    const def = defOf({ objectiveCount: 8, proofCount: 0 });
    const pool = bigPool();
    const reversed = [...pool].reverse();
    expect(ids(buildPaper(def, reversed))).toEqual(ids(buildPaper(def, pool)));
  });

  it('种子不同 → 抽到的题不同', () => {
    const pool = bigPool();
    const a = ids(buildPaper(defOf({ seed: 1, objectiveCount: 8, proofCount: 0 }), pool));
    const b = ids(buildPaper(defOf({ seed: 2, objectiveCount: 8, proofCount: 0 }), pool));
    expect(a).not.toEqual(b);
  });

  it('客观题与证明题分别按题量抽取，且只抽范围内的章', () => {
    const pool = poolOf([
      { ex: makeExercise('o-1'), chapter: 1, sectionId: 'sec-1' },
      { ex: makeExercise('o-2'), chapter: 2, sectionId: 'sec-2' },
      { ex: makeExercise('o-3'), chapter: 2, sectionId: 'sec-3' },
      { ex: makeExercise('o-9', { level: 3 }), chapter: 9, sectionId: 'sec-9' },
      { ex: makeProof('p-1'), chapter: 2, sectionId: 'sec-2' },
      { ex: makeProof('p-2'), chapter: 1, sectionId: 'sec-1' },
      { ex: makeProof('p-9'), chapter: 9, sectionId: 'sec-9' },
    ]);
    const paper = buildPaper(defOf({ chapters: [1, 2], objectiveCount: 2, proofCount: 2 }), pool);
    expect(paper).toHaveLength(4);
    const objectiveIds = ids(paper.filter((q) => q.type === 'objective'));
    const subjectiveIds = ids(paper.filter((q) => q.type === 'subjective'));
    expect(objectiveIds).toHaveLength(2);
    expect(objectiveIds.every((id) => ['o-1', 'o-2', 'o-3'].includes(id))).toBe(true);
    expect(subjectiveIds.sort()).toEqual(['p-1', 'p-2']);
    expect(paper.every((q) => [1, 2].includes(q.chapter))).toBe(true);
    expect(paper.map((q) => q.no)).toEqual([1, 2, 3, 4]);
    expect(paper.shortfall).toEqual([]);
  });

  it('尽量覆盖不同小节与难度', () => {
    const pool = bigPool();
    const paper = buildPaper(defOf({ objectiveCount: 6, proofCount: 0 }), pool);
    expect(new Set(paper.map((q) => q.sectionId)).size).toBe(6);

    const oneSection = poolOf(
      [1, 2, 3, 1, 2, 3].map((lv, i) => ({
        ex: makeExercise(`lv-${i}`, { level: lv as 1 | 2 | 3 }),
        chapter: 1,
        sectionId: 'sec-only',
      })),
    );
    const byLevel = buildPaper(defOf({ objectiveCount: 3, proofCount: 0 }), oneSection);
    expect(new Set(byLevel.map((q) => q.exercise.level)).size).toBe(3);
  });

  it('题库不足时如实返回更少的题，并在 shortfall 说明', () => {
    const pool = poolOf([
      { ex: makeExercise('o-1'), chapter: 1, sectionId: 'sec-1' },
      { ex: makeExercise('o-2'), chapter: 1, sectionId: 'sec-2' },
      { ex: makeExercise('o-3'), chapter: 2, sectionId: 'sec-3' },
      { ex: makeExercise('o-4'), chapter: 2, sectionId: 'sec-4' },
    ]);
    const paper = buildPaper(defOf({ objectiveCount: 8, proofCount: 2 }), pool);
    expect(paper).toHaveLength(4);
    expect(paper.shortfall.join(' ')).toContain('题库仅 4 道符合条件的客观题，未凑满 8 道');
    expect(paper.shortfall.join(' ')).toContain('未凑满 2 道');
    expect(paper.requested).toEqual({ objective: 8, proof: 2, total: 10 });
    expect(paper.available).toEqual({ objective: 4, proof: 0, total: 4 });
  });

  it('绝不编造题目：每道题都来自题库原对象', () => {
    const pool = bigPool();
    const paper = buildPaper(defOf({ objectiveCount: 12, proofCount: 0 }), pool);
    expect(paper).toHaveLength(12);
    for (const q of paper) {
      expect(pool.some((p) => p.exercise === q.exercise)).toBe(true);
      expect(ids(paper).filter((id) => id === q.id)).toHaveLength(1);
    }
  });

  it('范围内没有任何题 → 空卷并说明原因', () => {
    const paper = buildPaper(defOf({ chapters: [6, 7] }), bigPool());
    expect(paper).toHaveLength(0);
    expect(paper.shortfall.join(' ')).toContain('第 6–7 章范围内题库暂无练习题');
  });

  it('无法判分且无自评要点的题不纳入试卷，并如实说明', () => {
    const pool = poolOf([
      { ex: makeExercise('ok-1'), chapter: 1, sectionId: 'sec-1' },
      { ex: makeExercise('bad-1', { options: undefined }), chapter: 1, sectionId: 'sec-1' },
    ]);
    const paper = buildPaper(defOf({ objectiveCount: 2, proofCount: 0 }), pool);
    expect(ids(paper)).toEqual(['ok-1']);
    expect(paper.shortfall.join(' ')).toContain('1 道题既不能自动判分也没有自评要点');
  });

  it('重复题目去重', () => {
    const ex = makeExercise('dup');
    const pool = poolOf([
      { ex, chapter: 1, sectionId: 'sec-1' },
      { ex, chapter: 1, sectionId: 'sec-1' },
    ]);
    const paper = buildPaper(defOf({ objectiveCount: 2, proofCount: 0 }), pool);
    expect(paper).toHaveLength(1);
    expect(paper.shortfall.join(' ')).toContain('重复题目');
  });
});

// ---------- 判分 ----------

describe('gradeObjective', () => {
  it('单选题：选对才算对', () => {
    const q = { exercise: makeExercise('a') };
    expect(gradeObjective(q, ['a 正确项']).correct).toBe(true);
    expect(gradeObjective(q, ['a 干扰项']).correct).toBe(false);
    expect(gradeObjective(q, []).correct).toBe(false);
    expect(gradeObjective(q, ['a 正确项']).expected).toEqual(['a 正确项']);
  });

  it('多选题：所选集合必须与正确集合完全相同', () => {
    const ex = makeExercise('m', {
      multi: true,
      options: [
        { text: '甲', correct: true, explain: '甲对。' },
        { text: '乙', correct: true, explain: '乙对。' },
        { text: '丙', correct: false, explain: '丙不对。' },
      ],
    });
    expect(gradeObjective({ exercise: ex }, ['甲', '乙']).correct).toBe(true);
    expect(gradeObjective({ exercise: ex }, ['乙', '甲']).correct).toBe(true);
    expect(gradeObjective({ exercise: ex }, ['甲']).correct).toBe(false);
    expect(gradeObjective({ exercise: ex }, ['甲', '乙', '丙']).correct).toBe(false);
    expect(gradeObjective({ exercise: ex }, []).expected).toEqual(['甲', '乙']);
  });

  it('校验器题：走 src/labs/validators.ts 的判定', () => {
    const ex = makeExercise('v', {
      options: undefined,
      prompt: '同时删去顶点 3 和 5，剩下几个连通分支？',
      graph: {
        vertices: [
          { label: '1', x: 200, y: 150 },
          { label: '2', x: 380, y: 110 },
          { label: '3', x: 380, y: 300 },
          { label: '4', x: 560, y: 380 },
          { label: '5', x: 200, y: 430 },
          { label: '6', x: 90, y: 300 },
        ],
        edges: [
          { u: '1', v: '2' },
          { u: '2', v: '3' },
          { u: '3', v: '1' },
          { u: '3', v: '4' },
          { u: '4', v: '5' },
          { u: '5', v: '3' },
          { u: '5', v: '6' },
        ],
      },
      validator: 'components-after-delete',
      validatorParams: { delete: ['3', '5'] },
    });
    const ok = gradeObjective({ exercise: ex }, ['3']);
    expect(ok.correct).toBe(true);
    expect(ok.gradable).toBe(true);
    expect(gradeObjective({ exercise: ex }, ['2']).correct).toBe(false);
  });

  it('判定器不可用或没有自动判定方式 → 不给分并如实说明', () => {
    const noValidator = makeExercise('n', { options: undefined, answer: '3' });
    const g1 = gradeObjective({ exercise: noValidator }, ['3']);
    expect(g1.correct).toBe(false);
    expect(g1.gradable).toBe(false);
    expect(g1.expected).toEqual(['3']);

    const missing = makeExercise('m2', { options: undefined, validator: 'not-registered' });
    const g2 = gradeObjective({ exercise: missing }, ['1']);
    expect(g2.gradable).toBe(false);
    expect(g2.reason).toContain('判定器不可用');
  });
});

// ---------- 汇总 ----------

describe('summarizeExam / 作答状态', () => {
  const questions: ExamQuestion[] = [
    {
      no: 1,
      id: 'o-1',
      type: 'objective',
      input: 'choice',
      exercise: makeExercise('o-1'),
      chapter: 1,
      sectionId: 'sec-1',
      sectionLabel: '1.1 小节',
      points: 1,
    },
    {
      no: 2,
      id: 'o-2',
      type: 'objective',
      input: 'text',
      exercise: makeExercise('o-2', { options: undefined, answer: '3' }),
      chapter: 1,
      sectionId: 'sec-1',
      sectionLabel: '1.1 小节',
      points: 1,
    },
    {
      no: 3,
      id: 'p-1',
      type: 'subjective',
      input: 'essay',
      exercise: makeProof('p-1'),
      chapter: 1,
      sectionId: 'sec-1',
      sectionLabel: '1.1 小节',
      points: 1,
    },
  ];

  it('客观题自动判分 + 主观题自评给分', () => {
    const s = summarizeExam(questions, { 'o-1': ['o-1 正确项'], 'o-2': ['3'] }, { 'p-1': 0.5 });
    expect(s).toEqual({ total: 3, autoScore: 1, selfScore: 0.5, score: 1.5 });
  });

  it('未作答按 0 分；自评缺省按 0 分', () => {
    expect(summarizeExam(questions, {}, {})).toEqual({ total: 3, autoScore: 0, selfScore: 0, score: 0 });
  });

  it('自评分数被限制在 0–1', () => {
    expect(summarizeExam(questions, {}, { 'p-1': 5 }).selfScore).toBe(1);
    expect(summarizeExam(questions, {}, { 'p-1': -2 }).selfScore).toBe(0);
  });

  it('isAnswered / pendingSelfScores', () => {
    expect(isAnswered(questions[0], { 'o-1': ['o-1 正确项'] })).toBe(true);
    expect(isAnswered(questions[0], {})).toBe(false);
    expect(isAnswered(questions[1], { 'o-2': ['  '] })).toBe(false);
    expect(isAnswered(questions[1], { 'o-2': ['3'] })).toBe(true);
    expect(pendingSelfScores(questions, {})).toEqual(['p-1']);
    expect(pendingSelfScores(questions, { 'p-1': 1 })).toEqual([]);
  });
});

// ---------- 真实题库 ----------

describe('真实题库与两套固定卷', () => {
  const pool = collectPool(chapters);

  it('题库来自章节里的练习题', () => {
    expect(pool.length).toBeGreaterThan(0);
    for (const p of pool) expect(p.exercise.id).toBeTruthy();
  });

  it('两套卷：卷 A 覆盖第 1–5 章，卷 B 覆盖第 6–10 章，各带固定 seed 与题量', () => {
    expect(EXAM_PAPERS).toHaveLength(2);
    const [a, b] = EXAM_PAPERS;
    expect(a.chapters).toEqual([1, 2, 3, 4, 5]);
    expect(b.chapters).toEqual([6, 7, 8, 9, 10]);
    expect(new Set(EXAM_PAPERS.map((p) => p.seed)).size).toBe(2);
    expect(new Set(EXAM_PAPERS.map((p) => p.id)).size).toBe(2);
    for (const p of EXAM_PAPERS) {
      expect(p.objectiveCount).toBeGreaterThan(0);
      expect(p.proofCount).toBeGreaterThan(0);
      expect(p.minutes).toBeGreaterThan(0);
    }
  });

  it('两套卷都只出真实题库里的题，且按题量如实抽取（题库不足就少给并说明）', () => {
    for (const def of EXAM_PAPERS) {
      const paper = buildPaper(def, pool);
      const objectivePicked = paper.filter((q) => q.type === 'objective').length;
      const proofPicked = paper.filter((q) => q.type === 'subjective').length;

      expect(objectivePicked).toBe(Math.min(def.objectiveCount, paper.available.objective));
      expect(proofPicked).toBe(Math.min(def.proofCount, paper.available.proof));
      expect(paper.length).toBe(objectivePicked + proofPicked);
      expect(paper.length).toBeLessThanOrEqual(def.objectiveCount + def.proofCount);

      // 不编造题目：每道题都是题库里的原对象，且落在本卷限定的章范围内
      for (const q of paper) {
        expect(pool.some((p) => p.exercise === q.exercise)).toBe(true);
        expect(def.chapters.includes(q.chapter)).toBe(true);
      }

      // 题库不足必须如实报告
      if (objectivePicked < def.objectiveCount) {
        expect(paper.shortfall.join(' ')).toContain(`未凑满 ${def.objectiveCount} 道`);
      }
      if (proofPicked < def.proofCount) {
        expect(paper.shortfall.join(' ')).toContain(`未凑满 ${def.proofCount} 道`);
      }
    }
  });

  it('同一套卷重复生成结果一致', () => {
    for (const def of EXAM_PAPERS) {
      const a = buildPaper(def, pool);
      const b = buildPaper(def, pool);
      expect(ids(a)).toEqual(ids(b));
      expect(a.shortfall).toEqual(b.shortfall);
    }
  });
});
