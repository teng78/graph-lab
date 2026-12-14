// 全书内容入口。新增章节文件后在这里登记。
import type { Chapter, Section } from './types';
import { ch01 } from './ch01';
import { ch02 } from './ch02';
import { ch03 } from './ch03';
import { ch04 } from './ch04';
import { ch05 } from './ch05';
import { ch06 } from './ch06';
import { ch07 } from './ch07';
import { ch08 } from './ch08';
import { ch09 } from './ch09';
import { ch10 } from './ch10';
import { backmatter } from './backmatter';
import { exam2023 } from './exam2023';
import { exam2024 } from './exam2024';

export const chapters: Chapter[] = [ch01, ch02, ch03, ch04, ch05, ch06, ch07, ch08, ch09, ch10, exam2024, exam2023, backmatter];

export const sections: Section[] = chapters.flatMap((c) => c.sections);

export const sectionById = new Map(sections.map((s) => [s.id, s] as const));

export const chapterByNumber = new Map(chapters.map((c) => [c.number, c] as const));

export function chapterOf(section: Section): Chapter | undefined {
  return chapterByNumber.get(section.chapter);
}

export function prevNext(id: string): { prev?: Section; next?: Section } {
  const i = sections.findIndex((s) => s.id === id);
  if (i < 0) return {};
  return { prev: i > 0 ? sections[i - 1] : undefined, next: i < sections.length - 1 ? sections[i + 1] : undefined };
}
