// 学习记录：阅读位置、收藏、笔记、答题历史、错题、复习卡、主题、布局偏好。
// 存储：IndexedDB（权威）+ localStorage（同步镜像，便于首屏立刻可用）。全部本地，无联网。
import { create } from 'zustand';
import { openDB } from 'idb';
import type { GraphJSON } from '../core/graph';

export const STORE_VERSION = 1;

export interface SectionProgress {
  visits: number;
  completed: boolean;
  lastAt: number;
}

export interface AnswerRecord {
  exerciseId: string;
  sectionId: string;
  correct: boolean;
  chosen: string[];
  at: number;
}

export type WrongType = 'concept' | 'careless' | 'compute' | 'unknown';

export interface WrongRecord {
  id: string;
  sectionId: string;
  kind: 'exercise' | 'pause' | 'lab';
  prompt: string;
  chosen: string[];
  correctAnswer: string;
  /** 出错当时的图（用于「回到出错那一步」） */
  graph?: GraphJSON;
  /** 出错当时的起点标签 */
  start?: string;
  /** 出错当时所在的步骤序号 */
  stepIndex?: number;
  labId?: string;
  at: number;
  resolved: boolean;
  wrongType: WrongType;
}

export interface CardState {
  cardId: string;
  ease: number;
  intervalDays: number;
  due: number;
  reps: number;
  lapses: number;
  last?: number;
  lastGrade?: 'forget' | 'fuzzy' | 'master';
}

export interface ExamRecord {
  examId: string;
  at: number;
  score: number;
  total: number;
  autoScore: number;
  selfScore: number;
  answers: Record<string, string[]>;
}

export interface ProgressState {
  version: number;
  lastSection: string;
  lastAnchor?: string;
  sections: Record<string, SectionProgress>;
  bookmarks: string[];
  notes: Record<string, string>;
  answers: AnswerRecord[];
  wrong: WrongRecord[];
  cards: Record<string, CardState>;
  exams: ExamRecord[];
  theme: 'light' | 'dark' | 'auto';
  tocCollapsed: boolean;
  railCollapsed: boolean;
  reduceMotion: boolean;
  /** 每个实验保存的图快照 */
  labGraphs: Record<string, GraphJSON>;
  updatedAt: number;
}

const initial: ProgressState = {
  version: STORE_VERSION,
  lastSection: 'sec-2-2',
  sections: {},
  bookmarks: [],
  notes: {},
  answers: [],
  wrong: [],
  cards: {},
  exams: [],
  theme: 'auto',
  tocCollapsed: false,
  railCollapsed: false,
  reduceMotion: false,
  labGraphs: {},
  updatedAt: 0,
};

const LS_KEY = 'graph-lab-progress';
const DB_NAME = 'graph-lab';
const DB_STORE = 'kv';

function readMirror(): ProgressState | null {
  try {
    const raw = window.localStorage.getItem(LS_KEY);
    if (!raw) return null;
    const data = JSON.parse(raw) as ProgressState;
    if (typeof data !== 'object' || data === null || data.version !== STORE_VERSION) return null;
    return { ...initial, ...data };
  } catch {
    return null;
  }
}

let dbPromise: Promise<Awaited<ReturnType<typeof openDB>>> | null = null;
function db() {
  if (!dbPromise) {
    dbPromise = openDB(DB_NAME, 1, {
      upgrade(d) {
        if (!d.objectStoreNames.contains(DB_STORE)) d.createObjectStore(DB_STORE);
      },
    });
  }
  return dbPromise;
}

async function writeIdb(state: ProgressState) {
  try {
    const d = await db();
    await d.put(DB_STORE, state, 'progress');
  } catch {
    /* IndexedDB 不可用时仅依赖 localStorage */
  }
}

async function readIdb(): Promise<ProgressState | null> {
  try {
    const d = await db();
    const data = (await d.get(DB_STORE, 'progress')) as ProgressState | undefined;
    if (!data || data.version !== STORE_VERSION) return null;
    return { ...initial, ...data };
  } catch {
    return null;
  }
}

interface Store extends ProgressState {
  hydrated: boolean;
  hydrate: () => Promise<void>;
  visit: (sectionId: string, anchor?: string) => void;
  rememberAnchor: (anchor?: string) => void;
  setCompleted: (sectionId: string, done: boolean) => void;
  toggleBookmark: (key: string) => void;
  setNote: (key: string, text: string) => void;
  recordAnswer: (rec: Omit<AnswerRecord, 'at'>) => void;
  addWrong: (rec: Omit<WrongRecord, 'at' | 'resolved' | 'wrongType'> & { wrongType?: WrongType }) => void;
  resolveWrong: (id: string) => void;
  setWrongType: (id: string, t: WrongType) => void;
  removeWrong: (id: string) => void;
  gradeCard: (cardId: string, grade: 'forget' | 'fuzzy' | 'master') => void;
  saveExam: (rec: Omit<ExamRecord, 'at'>) => void;
  setTheme: (t: ProgressState['theme']) => void;
  setLayout: (p: Partial<Pick<ProgressState, 'tocCollapsed' | 'railCollapsed' | 'reduceMotion'>>) => void;
  saveLabGraph: (labId: string, g: GraphJSON) => void;
  exportJson: () => string;
  importJson: (text: string) => { ok: boolean; error?: string; diff?: string[] };
  reset: () => void;
}

let saveTimer: number | undefined;
let pending: ProgressState | undefined;

// 笔记输入时合并连续写入，刷新或切到后台时立即将最后一份记录落到同步镜像。
function flushPending() {
  if (!pending) return;
  const state = pending;
  pending = undefined;
  window.clearTimeout(saveTimer);
  try {
    window.localStorage.setItem(LS_KEY, JSON.stringify(state));
  } catch {
    /* 配额不足时仍尝试写入 IndexedDB */
  }
  void writeIdb(state);
}
function scheduleSave(state: ProgressState) {
  pending = state;
  window.clearTimeout(saveTimer);
  saveTimer = window.setTimeout(flushPending, 220);
}

if (typeof window !== 'undefined' && typeof document !== 'undefined') {
  window.addEventListener('pagehide', flushPending);
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') flushPending();
  });
}

function snapshot(s: Store): ProgressState {
  const {
    version,
    lastSection,
    lastAnchor,
    sections,
    bookmarks,
    notes,
    answers,
    wrong,
    cards,
    exams,
    theme,
    tocCollapsed,
    railCollapsed,
    reduceMotion,
    labGraphs,
    updatedAt,
  } = s;
  return {
    version,
    lastSection,
    lastAnchor,
    sections,
    bookmarks,
    notes,
    answers,
    wrong,
    cards,
    exams,
    theme,
    tocCollapsed,
    railCollapsed,
    reduceMotion,
    labGraphs,
    updatedAt,
  };
}

export const useProgress = create<Store>((set, get) => {
  const base = typeof window === 'undefined' ? initial : (readMirror() ?? initial);
  const apply = (fn: (s: Store) => Partial<Store>) => {
    set((s) => {
      const patch = fn(s);
      const next = { ...s, ...patch, updatedAt: Date.now() };
      scheduleSave(snapshot(next as Store));
      return { ...patch, updatedAt: next.updatedAt };
    });
  };

  return {
    ...base,
    hydrated: false,
    hydrate: async () => {
      const idb = await readIdb();
      if (get().hydrated) return;
      const mirror = readMirror();
      const best = [idb, mirror].filter(Boolean).sort((a, b) => (b!.updatedAt ?? 0) - (a!.updatedAt ?? 0))[0];
      if (best) set({ ...best, hydrated: true });
      else set({ hydrated: true });
    },
    rememberAnchor: (lastAnchor) => apply(() => ({ lastAnchor })),
    visit: (sectionId, anchor) =>
      apply((s) => {
        const prev = s.sections[sectionId] ?? { visits: 0, completed: false, lastAt: 0 };
        return {
          lastSection: sectionId,
          lastAnchor: anchor,
          sections: { ...s.sections, [sectionId]: { ...prev, visits: prev.visits + 1, lastAt: Date.now() } },
        };
      }),
    setCompleted: (sectionId, done) =>
      apply((s) => {
        const prev = s.sections[sectionId] ?? { visits: 0, completed: false, lastAt: 0 };
        return { sections: { ...s.sections, [sectionId]: { ...prev, completed: done } } };
      }),
    toggleBookmark: (key) =>
      apply((s) => ({
        bookmarks: s.bookmarks.includes(key) ? s.bookmarks.filter((k) => k !== key) : [...s.bookmarks, key],
      })),
    setNote: (key, text) => apply((s) => ({ notes: { ...s.notes, [key]: text } })),
    recordAnswer: (rec) =>
      apply((s) => ({
        answers: [...s.answers.filter((a) => a.exerciseId !== rec.exerciseId), { ...rec, at: Date.now() }],
      })),
    addWrong: (rec) =>
      apply((s) => {
        const filtered = s.wrong.filter((w) => w.id !== rec.id);
        return {
          wrong: [
            { ...rec, at: Date.now(), resolved: false, wrongType: rec.wrongType ?? 'unknown' },
            ...filtered,
          ],
        };
      }),
    resolveWrong: (id) => apply((s) => ({ wrong: s.wrong.map((w) => (w.id === id ? { ...w, resolved: true } : w)) })),
    setWrongType: (id, t) => apply((s) => ({ wrong: s.wrong.map((w) => (w.id === id ? { ...w, wrongType: t } : w)) })),
    removeWrong: (id) => apply((s) => ({ wrong: s.wrong.filter((w) => w.id !== id) })),
    gradeCard: (cardId, grade) =>
      apply((s) => {
        const prev = s.cards[cardId] ?? {
          cardId,
          ease: 2.5,
          intervalDays: 0,
          due: 0,
          reps: 0,
          lapses: 0,
        };
        const now = Date.now();
        let { ease, intervalDays, reps, lapses } = prev;
        if (grade === 'forget') {
          reps = 0;
          lapses += 1;
          intervalDays = 0.2;
          ease = Math.max(1.3, ease - 0.25);
        } else if (grade === 'fuzzy') {
          reps += 1;
          intervalDays = intervalDays < 1 ? 1 : Math.max(1, intervalDays * 1.2);
          ease = Math.max(1.3, ease - 0.1);
        } else {
          reps += 1;
          intervalDays = intervalDays < 1 ? 2 : intervalDays * ease;
          ease = Math.min(3.2, ease + 0.12);
        }
        return {
          cards: {
            ...s.cards,
            [cardId]: { cardId, ease, intervalDays, due: now + intervalDays * 86400000, reps, lapses, last: now, lastGrade: grade },
          },
        };
      }),
    saveExam: (rec) => apply((s) => ({ exams: [{ ...rec, at: Date.now() }, ...s.exams] })),
    setTheme: (t) => apply(() => ({ theme: t })),
    setLayout: (p) => apply(() => p),
    saveLabGraph: (labId, g) => apply((s) => ({ labGraphs: { ...s.labGraphs, [labId]: g } })),
    exportJson: () => JSON.stringify({ ...snapshot(get()), exportedAt: new Date().toISOString() }, null, 2),
    importJson: (text) => {
      let data: unknown;
      try {
        data = JSON.parse(text);
      } catch {
        return { ok: false, error: '不是合法的 JSON' };
      }
      const d = data as Partial<ProgressState> & { exportedAt?: string };
      if (!d || typeof d !== 'object' || d.version !== STORE_VERSION) {
        return { ok: false, error: `版本不匹配（需要 version = ${STORE_VERSION}）` };
      }
      if ('courseId' in d && d.courseId !== 'graph-lab') {
        return { ok: false, error: '这份备份不属于图论与算法。' };
      }
      const cur = snapshot(get());
      const diff: string[] = [];
      const count = (x: unknown) => (Array.isArray(x) ? x.length : x && typeof x === 'object' ? Object.keys(x).length : 0);
      if (d.lastSection !== cur.lastSection) diff.push(`上次位置：${cur.lastSection || '无'} → ${d.lastSection || '无'}`);
      if (count(d.sections) !== count(cur.sections)) diff.push(`阅读记录：${count(cur.sections)} 节 → ${count(d.sections)} 节`);
      if (count(d.bookmarks) !== count(cur.bookmarks)) diff.push(`收藏：${count(cur.bookmarks)} → ${count(d.bookmarks)}`);
      if (count(d.notes) !== count(cur.notes)) diff.push(`笔记：${count(cur.notes)} 条 → ${count(d.notes)} 条`);
      if (count(d.wrong) !== count(cur.wrong)) diff.push(`错题：${count(cur.wrong)} → ${count(d.wrong)}`);
      if (count(d.cards) !== count(cur.cards)) diff.push(`复习卡进度：${count(cur.cards)} → ${count(d.cards)}`);
      if (count(d.exams) !== count(cur.exams)) diff.push(`模拟卷记录：${count(cur.exams)} → ${count(d.exams)}`);
      const next: ProgressState = { ...initial, ...d, updatedAt: Date.now() };
      set({ ...next });
      scheduleSave(next);
      return { ok: true, diff };
    },
    reset: () => {
      const cleared = { ...initial, lastAnchor: undefined, updatedAt: Date.now() };
      set(cleared);
      scheduleSave(cleared);
      flushPending();
    },
  };
});
