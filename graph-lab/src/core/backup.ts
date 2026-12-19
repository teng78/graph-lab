// 备份文件的纯解析 / 校验 / 摘要 / 差异计算。
// 只读字符串进、结果出：不碰 DOM、不改 store，所以可以直接单测。
// 校验口径与 store.importJson 一致（version 必须等于 STORE_VERSION），但更严格：
// 凡是会让页面或 store 崩掉的字段类型问题，一律在这里拒绝，绝不改动现有数据。
import { STORE_VERSION } from '../store/progress';
import type {
  AnswerRecord,
  CardState,
  ExamRecord,
  ProgressState,
  SectionProgress,
  WrongRecord,
} from '../store/progress';
import { fromJSON, type GraphJSON } from './graph';

export const BACKUP_MIME = 'application/json;charset=utf-8';

const THEMES = ['light', 'dark', 'auto'] as const;
const WRONG_TYPES = ['concept', 'careless', 'compute', 'unknown'] as const;

export type BackupErrorCode = 'empty' | 'invalid-json' | 'not-object' | 'version-mismatch' | 'invalid-field';

export interface BackupError {
  ok: false;
  code: BackupErrorCode;
  /** 给用户看的中文错误 */
  error: string;
  /** 出问题的字段（invalid-field 时给出） */
  field?: string;
}

/** 通过校验后的备份内容（缺失的字段已按空值补齐） */
export interface BackupSnapshot {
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
  theme: ProgressState['theme'];
  tocCollapsed: boolean;
  railCollapsed: boolean;
  reduceMotion: boolean;
  labGraphs: Record<string, GraphJSON>;
  updatedAt: number;
  exportedAt?: string;
}

/** 只取计数需要的字段：store 的 ProgressState 与校验后的 BackupSnapshot 都满足。 */
export interface BackupLike {
  sections: Record<string, SectionProgress>;
  bookmarks: string[];
  notes: Record<string, string>;
  answers: AnswerRecord[];
  wrong: WrongRecord[];
  cards: Record<string, CardState>;
  exams: ExamRecord[];
  labGraphs: Record<string, GraphJSON>;
}

export interface BackupCounts {
  /** 阅读记录条数（小节键数，与 store 的 diff 口径一致） */
  sections: number;
  /** 真正读过（visits > 0）的小节数 */
  readSections: number;
  bookmarks: number;
  notes: number;
  answers: number;
  wrong: number;
  cards: number;
  exams: number;
  labGraphs: number;
}

export interface BackupSummary extends BackupCounts {
  version: number;
  lastSection: string;
  updatedAt: number;
  exportedAt?: string;
}

export interface ParsedBackup {
  ok: true;
  data: BackupSnapshot;
  summary: BackupSummary;
  /** 非致命提示（例如备份里缺某个字段，已按空处理） */
  warnings: string[];
}

export type ParseBackupResult = ParsedBackup | BackupError;

export interface DiffRow {
  key: string;
  label: string;
  current: number;
  incoming: number;
  delta: number;
  changed: boolean;
}

export interface BackupDiff {
  rows: DiffRow[];
  lastSection: { current: string; incoming: string; changed: boolean };
  /** 条数与上次位置都没有变化 */
  same: boolean;
}

// ---------------------------------------------------------------------------
// 小工具
// ---------------------------------------------------------------------------

function isPlainObject(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}

function describe(v: unknown): string {
  if (v === null) return 'null';
  if (Array.isArray(v)) return '数组';
  switch (typeof v) {
    case 'string':
      return '字符串';
    case 'number':
      return '数字';
    case 'boolean':
      return '布尔值';
    case 'undefined':
      return 'undefined';
    default:
      return '对象';
  }
}

type Expect = 'string' | 'number' | 'boolean' | 'string[]' | 'object';

const EXPECT_LABEL: Record<Expect, string> = {
  string: '字符串',
  number: '数字',
  boolean: '布尔值',
  'string[]': '字符串数组',
  object: '对象',
};

function typeOk(v: unknown, expect: Expect): boolean {
  switch (expect) {
    case 'string':
      return typeof v === 'string';
    case 'number':
      return typeof v === 'number' && Number.isFinite(v);
    case 'boolean':
      return typeof v === 'boolean';
    case 'string[]':
      return Array.isArray(v) && v.every((x) => typeof x === 'string');
    case 'object':
      return isPlainObject(v);
  }
}

function fieldError(field: string, expect: string, actual: unknown): BackupError {
  const error =
    actual === undefined
      ? `缺少字段 ${field}（应为${expect}）。`
      : `字段 ${field} 应为${expect}，实际是${describe(actual)}。`;
  return { ok: false, code: 'invalid-field', field, error };
}

type Field<T> = { ok: true; value: T } | BackupError;

function needArray(raw: Record<string, unknown>, field: string, warnings: string[]): Field<unknown[]> {
  const v = raw[field];
  if (v === undefined || v === null) {
    warnings.push(`备份里没有 ${field} 字段，导入后按空处理。`);
    return { ok: true, value: [] };
  }
  if (!Array.isArray(v)) return fieldError(field, '数组', v);
  return { ok: true, value: v };
}

function needRecord(raw: Record<string, unknown>, field: string, warnings: string[]): Field<Record<string, unknown>> {
  const v = raw[field];
  if (v === undefined || v === null) {
    warnings.push(`备份里没有 ${field} 字段，导入后按空处理。`);
    return { ok: true, value: {} };
  }
  if (!isPlainObject(v)) return fieldError(field, '对象', v);
  return { ok: true, value: v };
}

/** 每条记录里页面真正会读的字段，缺一个就可能崩，所以一律校验。 */
const ITEM_SPECS: Record<string, Record<string, Expect>> = {
  wrong: {
    id: 'string',
    sectionId: 'string',
    kind: 'string',
    prompt: 'string',
    chosen: 'string[]',
    correctAnswer: 'string',
    at: 'number',
    resolved: 'boolean',
    wrongType: 'string',
  },
  answers: {
    exerciseId: 'string',
    sectionId: 'string',
    correct: 'boolean',
    chosen: 'string[]',
    at: 'number',
  },
  exams: {
    examId: 'string',
    at: 'number',
    score: 'number',
    total: 'number',
    autoScore: 'number',
    selfScore: 'number',
    answers: 'object',
  },
  cards: {
    cardId: 'string',
    ease: 'number',
    intervalDays: 'number',
    due: 'number',
    reps: 'number',
    lapses: 'number',
  },
  sections: {
    visits: 'number',
    completed: 'boolean',
    lastAt: 'number',
  },
};

function checkItem(field: string, index: number | string, item: unknown): BackupError | null {
  if (!isPlainObject(item)) return fieldError(`${field}[${index}]`, '对象', item);
  const spec = ITEM_SPECS[field];
  if (!spec) return null;
  for (const [k, expect] of Object.entries(spec)) {
    if (!typeOk(item[k], expect)) return fieldError(`${field}[${index}].${k}`, EXPECT_LABEL[expect], item[k]);
  }
  if (field === 'wrong' && !(WRONG_TYPES as readonly string[]).includes(item.wrongType as string)) {
    return {
      ok: false,
      code: 'invalid-field',
      field: `${field}[${index}].wrongType`,
      error: `字段 wrong[${index}].wrongType 应为 ${WRONG_TYPES.join(' / ')} 之一，实际是「${String(item.wrongType)}」。`,
    };
  }
  return null;
}

// ---------------------------------------------------------------------------
// 解析与校验
// ---------------------------------------------------------------------------

/**
 * 解析并校验一份备份文本。
 * 任何一步失败都返回 `{ ok: false, error }`，调用方据此提示用户即可，绝不应写入 store。
 */
export function parseBackup(text: string, expectedVersion: number = STORE_VERSION): ParseBackupResult {
  if (typeof text !== 'string' || text.trim() === '') {
    return {
      ok: false,
      code: 'empty',
      error: '备份内容是空的：请选择一个 .json 文件，或把导出的 JSON 文本粘贴进来。',
    };
  }

  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    return { ok: false, code: 'invalid-json', error: `不是合法的 JSON：${msg}` };
  }

  if (!isPlainObject(raw)) {
    return {
      ok: false,
      code: 'not-object',
      error: `备份格式不对：顶层必须是 JSON 对象，实际是${describe(raw)}。`,
    };
  }

  if ('courseId' in raw && raw.courseId !== 'graph-lab') {
    return { ok: false, code: 'invalid-field', field: 'courseId', error: '这份备份不属于图论与算法，请切换至对应课程。' };
  }
  if (typeof raw.version !== 'number') {
    return {
      ok: false,
      code: 'version-mismatch',
      error: `缺少数字字段 version，无法确认备份版本（本站只能导入 version = ${expectedVersion}）。`,
    };
  }
  if (raw.version !== expectedVersion) {
    return {
      ok: false,
      code: 'version-mismatch',
      error: `版本不匹配：这份备份是 version = ${raw.version}，本站只能导入 version = ${expectedVersion} 的备份。`,
    };
  }

  const warnings: string[] = [];
  const out: BackupSnapshot = {
    version: raw.version,
    lastSection: '',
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

  // ---- 标量字段 ----
  if (raw.lastSection === undefined || raw.lastSection === null) {
    warnings.push('备份里没有 lastSection（上次阅读位置），导入后按空处理。');
  } else if (typeof raw.lastSection !== 'string') {
    return fieldError('lastSection', '字符串', raw.lastSection);
  } else {
    out.lastSection = raw.lastSection;
  }

  if (typeof raw.lastAnchor === 'string') out.lastAnchor = raw.lastAnchor;
  else if (raw.lastAnchor !== undefined && raw.lastAnchor !== null) {
    warnings.push('lastAnchor 不是字符串，已忽略。');
  }

  if (raw.theme === undefined || raw.theme === null) {
    warnings.push('备份里没有 theme 字段，导入后按「跟随系统」处理。');
  } else if (!(THEMES as readonly string[]).includes(raw.theme as string)) {
    return {
      ok: false,
      code: 'invalid-field',
      field: 'theme',
      error: `字段 theme 应为 ${THEMES.join(' / ')} 之一，实际是「${String(raw.theme)}」。`,
    };
  } else {
    out.theme = raw.theme as ProgressState['theme'];
  }

  const boolFields = ['tocCollapsed', 'railCollapsed', 'reduceMotion'] as const;
  for (const f of boolFields) {
    const v = raw[f];
    if (v === undefined || v === null) continue;
    if (typeof v !== 'boolean') return fieldError(f, '布尔值', v);
    out[f] = v;
  }

  if (raw.updatedAt === undefined || raw.updatedAt === null) {
    warnings.push('备份里没有 updatedAt 字段。');
  } else if (typeof raw.updatedAt !== 'number' || !Number.isFinite(raw.updatedAt)) {
    return fieldError('updatedAt', '数字', raw.updatedAt);
  } else {
    out.updatedAt = raw.updatedAt;
  }

  if (typeof raw.exportedAt === 'string') out.exportedAt = raw.exportedAt;

  // ---- 记录型字段 ----
  const sections = needRecord(raw, 'sections', warnings);
  if (!sections.ok) return sections;
  for (const [id, item] of Object.entries(sections.value)) {
    const err = checkItem('sections', id, item);
    if (err) return err;
  }
  out.sections = sections.value as Record<string, SectionProgress>;

  const notes = needRecord(raw, 'notes', warnings);
  if (!notes.ok) return notes;
  for (const [id, item] of Object.entries(notes.value)) {
    if (typeof item !== 'string') return fieldError(`notes.${id}`, '字符串', item);
  }
  out.notes = notes.value as Record<string, string>;

  const cards = needRecord(raw, 'cards', warnings);
  if (!cards.ok) return cards;
  for (const [id, item] of Object.entries(cards.value)) {
    const err = checkItem('cards', id, item);
    if (err) return err;
  }
  out.cards = cards.value as Record<string, CardState>;

  const labGraphs = needRecord(raw, 'labGraphs', warnings);
  if (!labGraphs.ok) return labGraphs;
  for (const [id, item] of Object.entries(labGraphs.value)) {
    if (!isPlainObject(item)) return fieldError(`labGraphs.${id}`, '对象', item);
    const parsed = fromJSON(JSON.stringify(item));
    if (parsed.error) {
      return {
        ok: false,
        code: 'invalid-field',
        field: `labGraphs.${id}`,
        error: `字段 labGraphs.${id} 不是合法的实验图快照：${parsed.error}。`,
      };
    }
  }
  out.labGraphs = labGraphs.value as Record<string, GraphJSON>;

  const bookmarks = needArray(raw, 'bookmarks', warnings);
  if (!bookmarks.ok) return bookmarks;
  for (let i = 0; i < bookmarks.value.length; i++) {
    if (typeof bookmarks.value[i] !== 'string') return fieldError(`bookmarks[${i}]`, '字符串', bookmarks.value[i]);
  }
  out.bookmarks = bookmarks.value as string[];

  const answers = needArray(raw, 'answers', warnings);
  if (!answers.ok) return answers;
  for (let i = 0; i < answers.value.length; i++) {
    const err = checkItem('answers', i, answers.value[i]);
    if (err) return err;
  }
  out.answers = answers.value as AnswerRecord[];

  const wrong = needArray(raw, 'wrong', warnings);
  if (!wrong.ok) return wrong;
  for (let i = 0; i < wrong.value.length; i++) {
    const err = checkItem('wrong', i, wrong.value[i]);
    if (err) return err;
  }
  out.wrong = wrong.value as WrongRecord[];

  const exams = needArray(raw, 'exams', warnings);
  if (!exams.ok) return exams;
  for (let i = 0; i < exams.value.length; i++) {
    const err = checkItem('exams', i, exams.value[i]);
    if (err) return err;
  }
  out.exams = exams.value as ExamRecord[];

  return { ok: true, data: out, summary: summarizeBackup(out), warnings };
}

// ---------------------------------------------------------------------------
// 摘要 / 差异 / 文件名
// ---------------------------------------------------------------------------

export function countBackup(s: BackupLike): BackupCounts {
  const sections = s.sections ?? {};
  const sectionValues = Object.values(sections) as SectionProgress[];
  return {
    sections: Object.keys(sections).length,
    readSections: sectionValues.filter((p) => !!p && typeof p.visits === 'number' && p.visits > 0).length,
    bookmarks: s.bookmarks?.length ?? 0,
    notes: Object.keys(s.notes ?? {}).length,
    answers: s.answers?.length ?? 0,
    wrong: s.wrong?.length ?? 0,
    cards: Object.keys(s.cards ?? {}).length,
    exams: s.exams?.length ?? 0,
    labGraphs: Object.keys(s.labGraphs ?? {}).length,
  };
}

export function summarizeBackup(
  s: BackupLike & { version: number; lastSection: string; updatedAt: number; exportedAt?: string },
): BackupSummary {
  const exportedAt = s.exportedAt;
  return {
    ...countBackup(s),
    version: s.version,
    lastSection: s.lastSection ?? '',
    updatedAt: typeof s.updatedAt === 'number' ? s.updatedAt : 0,
    exportedAt: typeof exportedAt === 'string' ? exportedAt : undefined,
  };
}

const DIFF_FIELDS: { key: keyof BackupCounts; label: string }[] = [
  { key: 'readSections', label: '已读小节' },
  { key: 'sections', label: '阅读记录条数' },
  { key: 'answers', label: '练习作答记录' },
  { key: 'wrong', label: '错题' },
  { key: 'cards', label: '复习卡进度' },
  { key: 'notes', label: '笔记' },
  { key: 'bookmarks', label: '收藏' },
  { key: 'exams', label: '模拟卷记录' },
  { key: 'labGraphs', label: '实验图快照' },
];

/** 当前数据 vs 备份数据的条数对比（导入前预览用）。 */
export function diffBackups(
  current: BackupLike & { lastSection: string },
  incoming: BackupLike & { lastSection: string },
): BackupDiff {
  const a = countBackup(current);
  const b = countBackup(incoming);
  const rows: DiffRow[] = DIFF_FIELDS.map(({ key, label }) => {
    const cur = a[key];
    const inc = b[key];
    return { key, label, current: cur, incoming: inc, delta: inc - cur, changed: cur !== inc };
  });
  const curLast = current.lastSection ?? '';
  const incLast = incoming.lastSection ?? '';
  const lastSection = { current: curLast, incoming: incLast, changed: curLast !== incLast };
  return { rows, lastSection, same: !lastSection.changed && rows.every((r) => !r.changed) };
}

/** 把校验通过的快照序列化成可交给 store.importJson 的文本。 */
export function stringifyBackup(data: BackupSnapshot): string {
  return JSON.stringify(data, null, 2);
}

/** 导出文件名：graphlab-backup-YYYY-MM-DD.json（按本地日期）。 */
export function backupFileName(now: Date = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `graphlab-backup-${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}.json`;
}
