// 第 7 章 有向图（教材印刷页 92–114）。本章内容分两个文件转写：ch07a.ts（7.1–7.3）与 ch07b.ts（7.4–7.5）。
import type { Chapter } from './types';
import { ch07aSections } from './ch07a';
import { ch07bSections, ch07Cheatsheet } from './ch07b';

export const ch07: Chapter = {
  number: 7,
  title: '有向图',
  page: 92,
  opening:
    '教材章首导言（印刷页 92）：在第 6 章中，我们扩展了图的数学表示，允许边赋有权，也可以允许边具有方向。例如对于图 1.1(b) 所示的柯尼斯堡七桥问题，每座桥（边）可以有限行方向，如图 7.1(a) 所示，称作「有向图」；在有向图中，路线应与经过的边的方向保持一致。进一步地，每座桥还可以赋有表示限行人数的权，如图 7.1(b) 所示，称作「赋权有向图」。本章把「边有方向」这件事讲透：有向图的定义与表示、有向图的连通（可达、强连通、单向连通）、有向图的距离，最后落到流网络与最大流。',
  sections: [...ch07aSections, ...ch07bSections],
  cheatsheet: ch07Cheatsheet,
};
