import { create } from 'zustand';
import { openDB } from 'idb';
import { cards, courseId, labId, lessons, lookup, questions } from './catalog';
import type { LabState } from './types';

export type History = { past: LabState[]; now: LabState; future: LabState[] };
export const blank: History = { past: [], now: {}, future: [] };
export type Grade = '忘记' | '模糊' | '掌握';
export type Attempt = { question: string; input: string; correct: boolean; at: number };
export type Mistake = Attempt & { snapshot: History; resolved: boolean };
export interface Records {
  courseId: typeof courseId;
  version: 1;
  last: string;
  anchor: string;
  completed: string[];
  bookmarks: string[];
  notes: Record<string, string>;
  answers: Record<string, Attempt>;
  wrong: Mistake[];
  labs: Record<string, History>;
  cards: Record<string, { grade: Grade; due: number; days: number }>;
  updatedAt: number;
  theme: 'light' | 'dark' | 'auto';
  reduceMotion: boolean;
  toc: boolean;
  rail: boolean;
}
export const initial: Records = {
  courseId,
  version: 1,
  last: '',
  anchor: '',
  completed: [],
  bookmarks: [],
  notes: {},
  answers: {},
  wrong: [],
  labs: {},
  cards: {},
  updatedAt: 0,
  theme: 'auto',
  reduceMotion: false,
  toc: true,
  rail: true,
};
const key = courseId + ':progress:v1';
const obj = (x: unknown): x is Record<string, unknown> => !!x && typeof x === 'object' && !Array.isArray(x);
const str = (x: unknown) => typeof x === 'string';
const validState = (x: unknown) =>
  obj(x) &&
  Object.entries(x).every(
    ([k, v]) =>
      !['__proto__', 'constructor', 'prototype'].includes(k) &&
      (str(v) || Number.isFinite(v) || typeof v === 'boolean'),
  );
const validHistory = (x: unknown) =>
  obj(x) &&
  validState(x.now) &&
  [x.past, x.future].every((xs) => Array.isArray(xs) && xs.length <= 60 && xs.every(validState));
const validAttempt = (x: unknown) =>
  obj(x) &&
  questions.some((q) => q.id === x.question) &&
  str(x.input) &&
  typeof x.correct === 'boolean' &&
  Number.isFinite(x.at);
const hasLab = new Set(lessons.map((l) => labId(l.id)));
export function validate(x: unknown): Records {
  if (!obj(x) || x.courseId !== courseId) throw Error('只接受抽象代数课程的备份。');
  if (x.version !== 1) throw Error('抽象代数备份版本不匹配。');
  const mapsValid =
    obj(x.notes) &&
    Object.entries(x.notes).every(([id, v]) => lookup.has(id) && str(v)) &&
    obj(x.answers) &&
    Object.entries(x.answers).every(([k, v]) => obj(v) && k === v.question && validAttempt(v)) &&
    obj(x.labs) &&
    Object.entries(x.labs).every(([id, v]) => hasLab.has(id) && validHistory(v)) &&
    obj(x.cards) &&
    Object.entries(x.cards).every(
      ([id, v]) =>
        cards.some((c) => c.id === id) &&
        obj(v) &&
        str(v.grade) &&
        ['忘记', '模糊', '掌握'].includes(String(v.grade)) &&
        Number.isFinite(v.due) &&
        Number.isFinite(v.days),
    );
  if (
    !mapsValid ||
    !str(x.anchor) ||
    !str(x.last) ||
    (x.last !== '' && !lookup.has(String(x.last))) ||
    !Number.isFinite(x.updatedAt) ||
    ![x.toc, x.rail, x.reduceMotion].every((v) => typeof v === 'boolean') ||
    !str(x.theme) ||
    !['light', 'dark', 'auto'].includes(String(x.theme)) ||
    ![x.completed, x.bookmarks].every(
      (xs) => Array.isArray(xs) && new Set(xs).size === xs.length && xs.every((i) => lookup.has(i)),
    ) ||
    !Array.isArray(x.wrong) ||
    !x.wrong.every(
      (w) => validAttempt(w) && validHistory(w.snapshot) && typeof w.resolved === 'boolean' && w.correct === false,
    )
  )
    throw Error('记录字段或内容编号无效，未更改本机数据。');
  return Object.fromEntries(Object.keys(initial).map((k) => [k, x[k]])) as unknown as Records;
}

let db: ReturnType<typeof openDB> | undefined;
function database() {
  return (db ??= openDB(courseId, 1, {
    upgrade(d) {
      d.createObjectStore('records');
    },
  }));
}
function read(x: unknown) {
  try {
    return validate(x);
  } catch {
    return undefined;
  }
}
let loading: Promise<void> | undefined;
export function loadRecords() {
  return (loading ??= (async () => {
    let a, b;
    try {
      a = read(await (await database()).get('records', key));
    } catch {
      /* 可以仅使用本地镜像 */
    }
    try {
      b = read(JSON.parse(localStorage.getItem(key) ?? 'null'));
    } catch {
      /* 浏览器可能禁用本地存储 */
    }
    const data = a && (!b || a.updatedAt >= b.updatedAt) ? a : (b ?? initial);
    useTJ.setState({ data, ready: true });
  })());
}
interface Store {
  data: Records;
  ready: boolean;
  error: boolean;
  playing?: Mistake;
  update: (patch: Partial<Records>) => void;
  record: (question: string, input: string, correct: boolean) => void;
  replay: (m: Mistake) => void;
  grade: (id: string, grade: Grade) => void;
}
export const useTJ = create<Store>((set, get) => ({
  data: initial,
  ready: false,
  error: false,
  update(patch) {
    const data = { ...get().data, ...patch, updatedAt: Date.now() };
    const resetPlayback =
      patch.version !== undefined ||
      (patch.last &&
        patch.last !== get().data.last &&
        !get().playing?.question.startsWith('question-' + patch.last + '-'));
    set(resetPlayback ? { data, playing: undefined } : { data });
    let mirrored = false;
    try {
      localStorage.setItem(key, JSON.stringify(data));
      mirrored = true;
    } catch {
      /* 仍尝试写入 IndexedDB */
    }
    void (async () => {
      try {
        await (await database()).put('records', data, key);
        set({ error: false });
      } catch {
        set({ error: !mirrored });
      }
    })();
  },
  record(question, input, correct) {
    const { data, update } = get();
    set({ playing: undefined });
    const attempt = { question, input, correct, at: Date.now() };
    const section = questions.find((q) => q.id === question)!.lesson;
    const snapshot = data.labs[labId(section)] ?? blank;
    update({
      answers: { ...data.answers, [question]: attempt },
      wrong: correct ? data.wrong : [{ ...attempt, snapshot, resolved: false }, ...data.wrong],
    });
  },
  replay(m) {
    const { data, update } = get();
    const section = questions.find((q) => q.id === m.question)!.lesson;
    // 回看较早的作答只切换展示，不覆盖最近一次提交的分数。
    set({ playing: m });
    update({ labs: { ...data.labs, [labId(section)]: m.snapshot } });
  },
  grade(id, grade) {
    const { data, update } = get();
    const days =
      grade === '忘记' ? 0.2 : grade === '模糊' ? 1 : Math.min(365, Math.max(2, (data.cards[id]?.days ?? 1) * 2));
    update({ cards: { ...data.cards, [id]: { grade, days, due: Date.now() + days * 86400000 } } });
  },
}));
