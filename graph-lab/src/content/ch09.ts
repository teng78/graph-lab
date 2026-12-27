// 第 9 章 染色（教材印刷页 132–149）。本章内容分两个文件转写：ch09a.ts（9.1 边的染色）与 ch09b.ts（9.2 顶点的染色）。
import type { Chapter } from './types';
import { sec91 } from './ch09a';
import { sec92, ch09Cheatsheet } from './ch09b';

export const ch09: Chapter = {
  number: 9,
  title: '染色',
  page: 132,
  opening:
    '同样是排日程，先想清楚要给什么排日期。[[fig-9-1|图 9.1 的 14 次辅导]]每次都由一位老师和一位同学参加，一次辅导对应一条边。最忙的老师有 5 次辅导，5 天就能排完，靠的是第 5 章的匹配。[[fig-9-2-9|图 9.2 的 6 项比赛]]则把每项比赛画成一个点，有共同参赛者才连边。小赵参加 3 项，至少要 3 天，按第 8 章的点独立集分组恰能做到。学完本章，试着用同一张彼得森图解释，为什么给边染色要 4 色，给点染色只用 3 色。',
  sections: [sec91, sec92],
  cheatsheet: ch09Cheatsheet,
};
