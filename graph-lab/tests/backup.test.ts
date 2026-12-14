import { describe, expect, it } from 'vitest';
import {
  BACKUP_MIME,
  backupFileName,
  countBackup,
  diffBackups,
  parseBackup,
  stringifyBackup,
  summarizeBackup,
  type BackupSnapshot,
} from '../src/core/backup';
import { STORE_VERSION, useProgress } from '../src/store/progress';

// ---------------------------------------------------------------------------
// 构造工具
// ---------------------------------------------------------------------------

const AT = 1700000000000;

function validBackup(overrides: Record<string, unknown> = {}): Record<string, unknown> {
  return {
    version: STORE_VERSION,
    lastSection: 'sec-2-2',
    sections: { 'sec-2-2': { visits: 3, completed: true, lastAt: AT } },
    bookmarks: ['sec-2-2'],
    notes: { 'sec-2-2': 'low[v] ≥ d[u] 判割点' },
    answers: [{ exerciseId: 'ex-2-2-a', sectionId: 'sec-2-2', correct: true, chosen: ['A'], at: AT }],
    wrong: [
      {
        id: 'w1',
        sectionId: 'sec-2-2',
        kind: 'exercise',
        prompt: '下面哪个顶点是割点？',
        chosen: ['B'],
        correctAnswer: 'A',
        at: AT,
        resolved: false,
        wrongType: 'concept',
      },
    ],
    cards: { 'card-2-2-1': { cardId: 'card-2-2-1', ease: 2.5, intervalDays: 1, due: AT, reps: 1, lapses: 0 } },
    exams: [
      { examId: 'exam-1', at: AT, score: 80, total: 100, autoScore: 60, selfScore: 20, answers: { q1: ['A'] } },
    ],
    theme: 'light',
    tocCollapsed: false,
    railCollapsed: true,
    reduceMotion: false,
    labGraphs: {
      'lab-2-2-guess': {
        version: 1,
        directed: false,
        vertices: [
          { id: 'v1', label: '1', x: 0, y: 0 },
          { id: 'v2', label: '2', x: 10, y: 0 },
        ],
        edges: [{ id: 'e1', u: 'v1', v: 'v2', w: 1 }],
      },
    },
    updatedAt: AT,
    exportedAt: '2026-12-14T00:00:00.000Z',
    ...overrides,
  };
}

function parse(overrides: Record<string, unknown> = {}) {
  return parseBackup(JSON.stringify(validBackup(overrides)));
}

/** store 里与备份相关的全部字段，用于验证「解析失败不改动现有数据」。 */
function storeDigest(): string {
  const s = useProgress.getState();
  return JSON.stringify({
    version: s.version,
    lastSection: s.lastSection,
    lastAnchor: s.lastAnchor,
    sections: s.sections,
    bookmarks: s.bookmarks,
    notes: s.notes,
    answers: s.answers,
    wrong: s.wrong,
    cards: s.cards,
    exams: s.exams,
    theme: s.theme,
    tocCollapsed: s.tocCollapsed,
    railCollapsed: s.railCollapsed,
    reduceMotion: s.reduceMotion,
    labGraphs: s.labGraphs,
    updatedAt: s.updatedAt,
  });
}

function expectOk(r: ReturnType<typeof parseBackup>): Extract<typeof r, { ok: true }> {
  if (!r.ok) throw new Error(`预期校验通过，实际报错：${r.error}`);
  return r;
}

function expectFail(r: ReturnType<typeof parseBackup>) {
  if (r.ok) throw new Error('预期校验失败，实际通过了');
  return r;
}

// ---------------------------------------------------------------------------
// 正常路径
// ---------------------------------------------------------------------------

describe('parseBackup：合法备份', () => {
  it('完整备份可以解析，并原样保留全部字段', () => {
    const r = expectOk(parse());
    expect(r.data.version).toBe(STORE_VERSION);
    expect(r.data.lastSection).toBe('sec-2-2');
    expect(r.data.sections['sec-2-2'].visits).toBe(3);
    expect(r.data.bookmarks).toEqual(['sec-2-2']);
    expect(r.data.notes['sec-2-2']).toContain('low[v]');
    expect(r.data.answers).toHaveLength(1);
    expect(r.data.wrong[0].wrongType).toBe('concept');
    expect(r.data.cards['card-2-2-1'].ease).toBe(2.5);
    expect(r.data.exams[0].score).toBe(80);
    expect(r.data.theme).toBe('light');
    expect(r.data.railCollapsed).toBe(true);
    expect(r.data.labGraphs['lab-2-2-guess'].vertices).toHaveLength(2);
    expect(r.data.exportedAt).toBe('2026-12-14T00:00:00.000Z');
    expect(r.warnings).toEqual([]);
  });

  it('摘要里的条数与真实数据一致', () => {
    const r = expectOk(parse());
    expect(r.summary).toMatchObject({
      version: STORE_VERSION,
      lastSection: 'sec-2-2',
      sections: 1,
      readSections: 1,
      bookmarks: 1,
      notes: 1,
      answers: 1,
      wrong: 1,
      cards: 1,
      exams: 1,
      labGraphs: 1,
      updatedAt: AT,
    });
  });

  it('readSections 只统计 visits > 0 的小节', () => {
    const r = expectOk(
      parse({
        sections: {
          'sec-2-2': { visits: 2, completed: false, lastAt: AT },
          'sec-1-1': { visits: 0, completed: true, lastAt: 0 },
        },
      }),
    );
    expect(r.summary.sections).toBe(2);
    expect(r.summary.readSections).toBe(1);
  });

  it('缺失的可选字段按空值补齐，并给出中文提示', () => {
    const r = expectOk(parse({ notes: undefined, exams: undefined, labGraphs: undefined, bookmarks: undefined }));
    expect(r.data.notes).toEqual({});
    expect(r.data.exams).toEqual([]);
    expect(r.data.labGraphs).toEqual({});
    expect(r.data.bookmarks).toEqual([]);
    expect(r.warnings.length).toBeGreaterThan(0);
    expect(r.warnings.join(' ')).toContain('notes');
    expect(r.warnings.join(' ')).toContain('exams');
  });

  it('空记录（全新账号）也能通过', () => {
    const r = expectOk(
      parse({ sections: {}, bookmarks: [], notes: {}, answers: [], wrong: [], cards: {}, exams: [], labGraphs: {} }),
    );
    expect(r.summary.sections).toBe(0);
    expect(r.summary.readSections).toBe(0);
    expect(r.warnings).toEqual([]);
  });

  it('store 自己导出的文本一定能通过校验（防止导出/校验口径漂移）', () => {
    const text = useProgress.getState().exportJson();
    const r = expectOk(parseBackup(text));
    expect(r.data.version).toBe(STORE_VERSION);
    expect(r.summary.answers).toBe(useProgress.getState().answers.length);
  });

  it('stringifyBackup 之后可以再次解析（导入用的文本是自洽的）', () => {
    const first = expectOk(parse());
    const again = expectOk(parseBackup(stringifyBackup(first.data)));
    expect(again.data).toEqual(first.data);
  });
});

// ---------------------------------------------------------------------------
// 失败路径
// ---------------------------------------------------------------------------

describe('parseBackup：非法输入', () => {
  it('空文本 / 纯空白给出明确提示', () => {
    for (const text of ['', '   ', '\n\t']) {
      const r = expectFail(parseBackup(text));
      expect(r.code).toBe('empty');
      expect(r.error).toContain('空');
    }
  });

  it('非法 JSON 报「不是合法的 JSON」', () => {
    const r = expectFail(parseBackup('{ "version": 1, '));
    expect(r.code).toBe('invalid-json');
    expect(r.error).toContain('不是合法的 JSON');
  });

  it('顶层不是对象时报格式错误', () => {
    for (const text of ['[]', '"abc"', '123', 'null']) {
      const r = expectFail(parseBackup(text));
      expect(r.code).toBe('not-object');
      expect(r.error).toContain('顶层必须是 JSON 对象');
    }
  });

  it('版本不匹配时报出双方版本号', () => {
    const r = expectFail(parse({ version: STORE_VERSION + 1 }));
    expect(r.code).toBe('version-mismatch');
    expect(r.error).toContain('版本不匹配');
    expect(r.error).toContain(`version = ${STORE_VERSION + 1}`);
    expect(r.error).toContain(`version = ${STORE_VERSION}`);
  });

  it('缺少 version 字段按版本问题处理', () => {
    const r = expectFail(parse({ version: undefined }));
    expect(r.code).toBe('version-mismatch');
    expect(r.error).toContain('version');
  });

  it('version 是字符串同样拒绝', () => {
    const r = expectFail(parse({ version: String(STORE_VERSION) }));
    expect(r.code).toBe('version-mismatch');
  });

  it('记录型字段类型不对时报出字段名', () => {
    const r1 = expectFail(parse({ answers: { a: 1 } }));
    expect(r1.code).toBe('invalid-field');
    expect(r1.field).toBe('answers');
    expect(r1.error).toContain('数组');

    const r2 = expectFail(parse({ notes: [] }));
    expect(r2.code).toBe('invalid-field');
    expect(r2.field).toBe('notes');

    const r3 = expectFail(parse({ bookmarks: ['ok', 42] }));
    expect(r3.code).toBe('invalid-field');
    expect(r3.field).toBe('bookmarks[1]');
  });

  it('错题条目缺少界面要读的字段会被拒绝', () => {
    const bad = validBackup();
    (bad.wrong as Record<string, unknown>[])[0].chosen = undefined;
    const r = expectFail(parseBackup(JSON.stringify(bad)));
    expect(r.code).toBe('invalid-field');
    expect(r.field).toBe('wrong[0].chosen');
    expect(r.error).toContain('字符串数组');
  });

  it('错题的错误类型不在枚举内会被拒绝', () => {
    const r = expectFail(parse({ wrong: [{ ...(validBackup().wrong as Record<string, unknown>[])[0], wrongType: 'oops' }] }));
    expect(r.code).toBe('invalid-field');
    expect(r.field).toBe('wrong[0].wrongType');
  });

  it('复习卡进度缺少数值字段会被拒绝', () => {
    const r = expectFail(parse({ cards: { 'card-1': { cardId: 'card-1', ease: '高' } } }));
    expect(r.code).toBe('invalid-field');
    expect(r.field).toBe('cards[card-1].ease');
  });

  it('小节阅读记录缺字段会被拒绝', () => {
    const r = expectFail(parse({ sections: { 'sec-2-2': { completed: true } } }));
    expect(r.code).toBe('invalid-field');
    expect(r.field).toBe('sections[sec-2-2].visits');
  });

  it('非法的实验图快照会被拒绝', () => {
    const r = expectFail(parse({ labGraphs: { 'lab-x': { version: 1, vertices: 'nope', edges: [] } } }));
    expect(r.code).toBe('invalid-field');
    expect(r.field).toBe('labGraphs.lab-x');
    expect(r.error).toContain('实验图快照');
  });

  it('theme 非法会被拒绝', () => {
    const r = expectFail(parse({ theme: 'sepia' }));
    expect(r.code).toBe('invalid-field');
    expect(r.field).toBe('theme');
  });

  it('解析失败绝不改动现有数据', () => {
    const before = storeDigest();
    expectFail(parseBackup('{ 不是 JSON'));
    expectFail(parse({ version: 99 }));
    expectFail(parse({ answers: 'oops' }));
    expect(storeDigest()).toBe(before);
  });
});

// ---------------------------------------------------------------------------
// 摘要与差异
// ---------------------------------------------------------------------------

describe('countBackup / summarizeBackup', () => {
  it('对空状态给出全 0', () => {
    const c = countBackup({
      version: STORE_VERSION,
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
    } as BackupSnapshot);
    expect(Object.values(c).every((n) => n === 0)).toBe(true);
  });

  it('summarizeBackup 带上版本、上次位置与更新时间', () => {
    const s = summarizeBackup(expectOk(parse()).data);
    expect(s.version).toBe(STORE_VERSION);
    expect(s.lastSection).toBe('sec-2-2');
    expect(s.updatedAt).toBe(AT);
    expect(s.exportedAt).toBe('2026-12-14T00:00:00.000Z');
  });
});

describe('diffBackups', () => {
  const current = expectOk(parse({ wrong: [], exams: [], notes: {} })).data;
  const incoming = expectOk(parse()).data;

  it('逐项给出当前值、备份值与差值', () => {
    const d = diffBackups(current, incoming);
    const wrong = d.rows.find((r) => r.key === 'wrong');
    expect(wrong).toEqual({ key: 'wrong', label: '错题', current: 0, incoming: 1, delta: 1, changed: true });
    const notes = d.rows.find((r) => r.key === 'notes');
    expect(notes?.delta).toBe(1);
    const sections = d.rows.find((r) => r.key === 'sections');
    expect(sections?.changed).toBe(false);
    expect(d.rows.map((r) => r.key)).toContain('readSections');
  });

  it('完全一致时 same 为 true', () => {
    const d = diffBackups(incoming, incoming);
    expect(d.same).toBe(true);
    expect(d.rows.every((r) => !r.changed)).toBe(true);
    expect(d.lastSection.changed).toBe(false);
  });

  it('上次阅读位置变化会被单独标出', () => {
    const other = expectOk(parse({ lastSection: 'sec-1-1' })).data;
    const d = diffBackups(incoming, other);
    expect(d.lastSection).toEqual({ current: 'sec-2-2', incoming: 'sec-1-1', changed: true });
    expect(d.same).toBe(false);
  });
});

describe('backupFileName', () => {
  it('按本地日期生成 graphlab-backup-YYYY-MM-DD.json', () => {
    expect(backupFileName(new Date(2026, 11, 14, 9, 30))).toBe('graphlab-backup-2026-12-14.json');
    expect(backupFileName(new Date(2026, 0, 5))).toBe('graphlab-backup-2026-01-05.json');
  });

  it('文件名以 .json 结尾，导出 MIME 为 UTF-8 JSON', () => {
    expect(backupFileName()).toMatch(/^graphlab-backup-\d{4}-\d{2}-\d{2}\.json$/);
    expect(BACKUP_MIME).toBe('application/json;charset=utf-8');
  });
});
