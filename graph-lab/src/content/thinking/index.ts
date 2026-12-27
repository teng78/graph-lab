import type { ThinkingQuestion } from './types';
import { questions01 } from './ch01';
import { questions02 } from './ch02';
import { questions03 } from './ch03';
import { questions04 } from './ch04';
import { questions05 } from './ch05';
import { questions06 } from './ch06';
import { questions07 } from './ch07';
import { questions08 } from './ch08';
import { questions09 } from './ch09';
import { questions10 } from './ch10';

export type { ThinkingQuestion } from './types';
export const questions: ThinkingQuestion[] = [
  ...questions01,
  ...questions02,
  ...questions03,
  ...questions04,
  ...questions05,
  ...questions06,
  ...questions07,
  ...questions08,
  ...questions09,
  ...questions10,
];
export const questionById = new Map(questions.map(q => [q.id, q]));
export const questionGroups = new Map<string, ThinkingQuestion[]>();
for (const q of questions) {
  const group = questionGroups.get(q.section) ?? [];
  group.push(q);
  questionGroups.set(q.section, group);
}

/** 识别题号及并列的题号，不把小节、算法或公式编号当成题号。 */
export function questionMentions(text: string, catalogue = false) {
  const hits: { id: string; start: number; end: number }[] = [];
  const re = catalogue ? /\d+\.\d+/g
    : /思考题\s*\d+\.\d+(?:\s*(?:、|，|,|和|与|及|–|—|~|至)\s*\d+\.\d+)*/g;
  for (const group of text.matchAll(re)) {
    for (const n of group[0].matchAll(/\d+\.\d+/g)) {
      if (!questionById.has(n[0])) continue;
      const offset = group.index! + n.index!;
      hits.push({ id: n[0], start: group[0].startsWith('思考题') && !group[0].slice(0, n.index).includes('.') ? group.index! : offset, end: offset + n[0].length });
    }
  }
  return hits;
}

export function sectionQuestions(number: string) {
  return questionGroups.get(number) ?? [];
}
