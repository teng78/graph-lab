// 复习卡导出为 Anki 可直接导入的 TSV。
// 文件头三行（Anki 2.1.54+ 支持）声明分隔符、HTML 与标签列；全程在本地生成，不联网。
import { chapters } from '../content';

/** 导出所需的最小卡片形状（与 content/types 的 Card 兼容）。 */
export interface AnkiCard {
  front: string;
  back: string;
  oneLine: string;
  tags?: string[];
}

/** 字段顺序固定：front、back、oneLine、tags。 */
const HEADER = ['#separator:tab', '#html:false', '#tags column:4'] as const;

/** 字段里不能出现制表符与换行，否则会被 Anki 当成列/行分隔符；统一替换成空格。 */
function cleanField(value: string | undefined): string {
  return String(value ?? '').replace(/[\t\r\n]/g, ' ');
}

/** 标签用空格连接；空标签丢弃。 */
function cleanTags(tags: string[] | undefined): string {
  if (!tags || tags.length === 0) return '';
  return tags
    .map((t) => cleanField(t).trim())
    .filter((t) => t.length > 0)
    .join(' ');
}

/**
 * 生成 Anki 2.1.54+ 可直接导入的 TSV 文本：
 * 前三行是文件头，其后每行一张卡，字段以 \t 分隔，顺序 front / back / oneLine / tags。
 */
export function buildAnkiTsv(cards: AnkiCard[]): string {
  const lines: string[] = [...HEADER];
  for (const c of cards) {
    lines.push([cleanField(c.front), cleanField(c.back), cleanField(c.oneLine), cleanTags(c.tags)].join('\t'));
  }
  return `${lines.join('\n')}\n`;
}

/** 收集内容里全部 cards 块的卡片（与页面展示的是同一份数据）。 */
export function collectContentCards(): AnkiCard[] {
  const out: AnkiCard[] = [];
  for (const ch of chapters) {
    for (const sec of ch.sections) {
      for (const b of sec.blocks) {
        if (b.kind !== 'cards') continue;
        for (const c of b.cards) {
          out.push({ front: c.front, back: c.back, oneLine: c.oneLine, tags: c.tags });
        }
      }
    }
  }
  return out;
}

/** 触发浏览器下载（Blob + createObjectURL），不产生任何网络请求。 */
export function downloadAnkiTsv(filename = 'graphlab-cards.tsv'): void {
  if (typeof document === 'undefined' || typeof URL === 'undefined' || typeof URL.createObjectURL !== 'function') {
    return;
  }
  const tsv = buildAnkiTsv(collectContentCards());
  const blob = new Blob([tsv], { type: 'text/tab-separated-values;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.rel = 'noopener';
  a.style.display = 'none';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.setTimeout(() => URL.revokeObjectURL(url), 0);
}
