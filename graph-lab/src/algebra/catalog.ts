import * as three from './content/ch3';
import * as four from './content/ch4';
import * as five from './content/ch5';
import * as six from './content/ch6';
import * as eight from './content/ch8';
import * as nine from './content/ch9';
import * as ten from './content/ch10';
import * as twelve from './content/ch12';
import * as sixteen from './content/ch16';
import type { Lesson } from './types';

export const courseId = 'tj-algebra';
export const weeks = [
  { id: '3-14', dates: '11.30–12.4', title: '群和循环群', chapters: [3, 4] },
  { id: '3-15', dates: '12.7–12.11', title: '置换群、陪集和拉格朗日定理', chapters: [5, 6] },
  { id: '3-16', dates: '12.14–12.18', title: '代数编码', chapters: [8] },
  { id: '3-17', dates: '12.21–12.25', title: '抽象代数中的其他问题', chapters: [9, 10, 12, 16] },
];
export const chapterNames: Record<number, string> = {
  3: '群',
  4: '循环群',
  5: '置换群',
  6: '陪集与拉格朗日定理',
  8: '代数编码理论',
  9: '同构',
  10: '正规子群与商群',
  12: '矩阵群与对称',
  16: '环',
};
const chapters = [three, four, five, six, eight, nine, ten, twelve, sixteen];
export const lessons: Lesson[] = chapters.flatMap((c) => c.lessons);
export const book = chapters.flatMap((c) => c.items);
export const readings = chapters.flatMap((c) => c.readings);
export const lookup = new Map(lessons.map((l) => [l.id, l]));
export const chapterOf = (id: string) => Number(id.split('.')[0]);
export const weekOf = (id: string) => weeks.find((w) => w.chapters.includes(chapterOf(id)))!;
export const url = (id = '', anchor = '') => '#/algebra' + (id ? '/' + id : '') + (anchor ? '#' + anchor : '');
export const qid = (id: string, i: number) => 'question-' + id + '-' + (i + 1);
export const cid = (id: string, i: number) => 'card-' + id + '-' + (i + 1);
export const labId = (id: string) => 'lab-' + id;
export const cards = lessons.flatMap((l) =>
  l.cards.map(([front, back], i) => ({ id: cid(l.id, i), lesson: l.id, front, back })),
);
export const questions = lessons.flatMap((l) => l.questions.map((q, i) => ({ id: qid(l.id, i), lesson: l.id, q })));
