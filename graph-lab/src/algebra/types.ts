export interface Question {
  prompt: string;
  // 单选的 answer 是选项原文。计算题不设 options，证明题只设 rubric。
  options?: string[];
  answer?: string;
  rubric?: string[];
  check?: 's3set' | 'set';
  hints: string[];
  solution: string;
}

export interface Lesson {
  id: string;
  title: string;
  pages: [number, number]; // 合订本 PDF 页序，含首尾
  english: [number, number]; // 2015 英文 PDF 页序
  refs: string; // 教材编号与对应段落
  requires: string[];
  tips: string[];
  guess: string;
  intuition: string;
  definitions: [term: string, text: string][];
  theorem: {
    label: string;
    statement: string;
    idea: string;
    steps: [text: string, basis: string][];
    necessity: string;
    full: string;
  };
  more?: [label: string, text: string][];
  example: [problem: string, solution: string];
  algorithm: {
    name: string;
    io: string;
    pre: string;
    invariant: string;
    pseudo: string;
    proof: string;
    cost: string;
    python: string;
  };
  questions: Question[];
  cards: [front: string, back: string][];
}
export type BookItem = [
  section: string,
  number: number,
  page: number,
  concept: string,
  hint: string,
  solutionPage?: number,
  note?: string,
];
export type Reading = [section: string, page: number, title: string];

export type LabState = Record<string, number | string | boolean>;
export interface LabProps {
  id: string;
  state: LabState;
  change: (patch: LabState) => void;
}
