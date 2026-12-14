import { describe, expect, it } from 'vitest';
import { buildAnkiTsv, collectContentCards } from '../src/ui/AnkiExport';
import { chapters } from '../src/content';

const HEADERS = ['#separator:tab', '#html:false', '#tags column:4'];

describe('buildAnkiTsv：文件头', () => {
  it('前三行是 Anki 2.1.54+ 的文件头，顺序固定', () => {
    const lines = buildAnkiTsv([]).split('\n');
    expect(lines.slice(0, 3)).toEqual(HEADERS);
  });

  it('空输入只输出文件头（末尾带换行）', () => {
    expect(buildAnkiTsv([])).toBe(`${HEADERS.join('\n')}\n`);
  });
});

describe('buildAnkiTsv：字段与顺序', () => {
  it('字段以 \\t 分隔，顺序为 front / back / oneLine / tags', () => {
    const tsv = buildAnkiTsv([
      { front: '正面', back: '背面', oneLine: '一句话', tags: ['割点', 'low'] },
    ]);
    const row = tsv.split('\n')[3];
    expect(row.split('\t')).toEqual(['正面', '背面', '一句话', '割点 low']);
  });

  it('每张卡恰好一行：行数 = 3 + 卡片数', () => {
    const cards = Array.from({ length: 7 }, (_, i) => ({
      front: `f${i}`,
      back: `b${i}`,
      oneLine: `o${i}`,
    }));
    const tsv = buildAnkiTsv(cards);
    expect(tsv.endsWith('\n')).toBe(true);
    expect(tsv.slice(0, -1).split('\n')).toHaveLength(3 + 7);
  });

  it('没有 tags 时第四列是空串（行尾仍有三个制表符）', () => {
    const row = buildAnkiTsv([{ front: 'a', back: 'b', oneLine: 'c' }]).split('\n')[3];
    expect(row).toBe('a\tb\tc\t');
    expect(row.split('\t')).toHaveLength(4);
  });

  it('空 tags 数组与未给出 tags 结果相同', () => {
    const a = buildAnkiTsv([{ front: 'a', back: 'b', oneLine: 'c', tags: [] }]);
    const b = buildAnkiTsv([{ front: 'a', back: 'b', oneLine: 'c' }]);
    expect(a).toBe(b);
  });

  it('相同输入输出稳定一致', () => {
    const cards = [{ front: 'a', back: 'b', oneLine: 'c', tags: ['x'] }];
    expect(buildAnkiTsv(cards)).toBe(buildAnkiTsv(cards));
  });
});

describe('buildAnkiTsv：字段内的制表符与换行', () => {
  it('\\t、\\r、\\n 全部替换成空格，不会多出列或多出行', () => {
    const tsv = buildAnkiTsv([
      { front: 'a\tb', back: 'c\r\nd', oneLine: 'e\nf\rg', tags: ['x\ty'] },
    ]);
    const lines = tsv.slice(0, -1).split('\n');
    expect(lines).toHaveLength(4);
    expect(lines[3].split('\t')).toEqual(['a b', 'c  d', 'e f g', 'x y']);
  });

  it('输出里除行分隔外不再含 \\r', () => {
    const tsv = buildAnkiTsv([{ front: 'a\rb', back: 'c', oneLine: 'd' }]);
    expect(tsv.includes('\r')).toBe(false);
  });

  it('标签里的制表符/换行同样被清理，空标签被丢弃', () => {
    const row = buildAnkiTsv([
      { front: 'a', back: 'b', oneLine: 'c', tags: ['\t', '  ', 'ok\ntag'] },
    ]).split('\n')[3];
    expect(row.split('\t')[3]).toBe('ok tag');
  });
});

describe('buildAnkiTsv：真实内容', () => {
  it('内容里的每张卡片都导出为合法的 4 列行', () => {
    const cards = collectContentCards();
    const contentCards = chapters.flatMap((ch) =>
      ch.sections.flatMap((sec) => sec.blocks.flatMap((b) => (b.kind === 'cards' ? b.cards : []))),
    );
    expect(cards.length).toBe(contentCards.length);

    const lines = buildAnkiTsv(cards).slice(0, -1).split('\n');
    expect(lines.slice(0, 3)).toEqual(HEADERS);
    expect(lines).toHaveLength(3 + contentCards.length);
    for (const line of lines.slice(3)) {
      expect(line.split('\t')).toHaveLength(4);
      expect(line).not.toContain('\r');
    }
    // 内容里的 front/back/oneLine 原样保留（不含制表符与换行时不应被改动）
    contentCards.forEach((c, i) => {
      const cols = lines[3 + i].split('\t');
      expect(cols[0]).toBe(c.front.replace(/[\t\r\n]/g, ' '));
      expect(cols[1]).toBe(c.back.replace(/[\t\r\n]/g, ' '));
      expect(cols[2]).toBe(c.oneLine.replace(/[\t\r\n]/g, ' '));
      expect(cols[3]).toBe((c.tags ?? []).join(' '));
    });
  });
});
