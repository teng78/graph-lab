// 两套固定模拟卷的定义。
// 这里只写「怎么抽题」，不写题目本身：卷面内容全部由 buildPaper 从真实题库按固定 seed 抽取，
// 题库不足时如实少给题（见 src/core/exam.ts 的 shortfall），绝不编造题目。

export interface ExamPaperDef {
  id: string;
  title: string;
  description: string;
  /** 固定种子：同一题库永远抽出同一套题 */
  seed: number;
  /** 覆盖的章号 */
  chapters: number[];
  /** 客观题题量 */
  objectiveCount: number;
  /** 证明/自评题题量 */
  proofCount: number;
  /** 建议用时（分钟），仅作提示，不强制交卷 */
  minutes: number;
}

export const EXAM_PAPERS: ExamPaperDef[] = [
  {
    id: 'exam-a',
    title: '模拟卷 A',
    description: '覆盖第 1–5 章的练习题。客观题自动判分并给出解析，证明题对照自评要点自行给分。',
    seed: 20260101,
    chapters: [1, 2, 3, 4, 5],
    objectiveCount: 8,
    proofCount: 2,
    minutes: 45,
  },
  {
    id: 'exam-b',
    title: '模拟卷 B',
    description: '覆盖第 6–10 章的练习题。客观题自动判分并给出解析，证明题对照自评要点自行给分。',
    seed: 20260102,
    chapters: [6, 7, 8, 9, 10],
    objectiveCount: 8,
    proofCount: 2,
    minutes: 45,
  },
];
