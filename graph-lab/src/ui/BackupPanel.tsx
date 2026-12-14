// 备份与恢复：导出 JSON、校验并预览差异后再导入、清空全部数据。
// 全部数据来自本地 store，不联网；导入前必须先过 parseBackup，绝不改动现有数据。
import React from 'react';
import {
  BACKUP_MIME,
  backupFileName,
  diffBackups,
  parseBackup,
  stringifyBackup,
  summarizeBackup,
  type BackupLike,
  type ParsedBackup,
} from '../core/backup';
import { sectionById } from '../content';
import { STORE_VERSION, useProgress } from '../store/progress';
import { Link } from './Router';
import '../styles/tools.css';

const MAX_FILE_BYTES = 5 * 1024 * 1024;

interface Pending {
  /** 校验通过后交给 store.importJson 的文本（已补齐缺省字段） */
  importText: string;
  parsed: ParsedBackup;
  source: string;
}

function fmtTime(t: number): string {
  if (!t) return '—';
  const d = new Date(t);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function fmtBytes(n: number): string {
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
  return `${(n / 1024 / 1024).toFixed(2)} MB`;
}

function sectionLabel(id: string): string {
  const s = sectionById.get(id);
  return s ? `${s.number} ${s.title}` : id || '无';
}

export function BackupPanel() {
  const sections = useProgress((s) => s.sections);
  const bookmarks = useProgress((s) => s.bookmarks);
  const notes = useProgress((s) => s.notes);
  const answers = useProgress((s) => s.answers);
  const wrong = useProgress((s) => s.wrong);
  const cards = useProgress((s) => s.cards);
  const exams = useProgress((s) => s.exams);
  const labGraphs = useProgress((s) => s.labGraphs);
  const lastSection = useProgress((s) => s.lastSection);
  const updatedAt = useProgress((s) => s.updatedAt);

  const [paste, setPaste] = React.useState('');
  const [pending, setPending] = React.useState<Pending | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const [notice, setNotice] = React.useState<{ tone: 'ok' | 'bad'; text: string } | null>(null);
  const [exported, setExported] = React.useState<{ name: string; size: number } | null>(null);
  const [resetOpen, setResetOpen] = React.useState(false);
  const [resetWord, setResetWord] = React.useState('');

  const current = React.useMemo<BackupLike & { lastSection: string; version: number; updatedAt: number }>(
    () => ({
      sections,
      bookmarks,
      notes,
      answers,
      wrong,
      cards,
      exams,
      labGraphs,
      lastSection,
      version: STORE_VERSION,
      updatedAt,
    }),
    [sections, bookmarks, notes, answers, wrong, cards, exams, labGraphs, lastSection, updatedAt],
  );

  const summary = React.useMemo(() => summarizeBackup(current), [current]);
  const diff = React.useMemo(() => (pending ? diffBackups(current, pending.parsed.data) : null), [current, pending]);

  const handleExport = () => {
    const json = useProgress.getState().exportJson();
    const blob = new Blob([json], { type: BACKUP_MIME });
    const name = backupFileName();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = name;
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    setExported({ name, size: blob.size });
    setNotice(null);
    setError(null);
  };

  const check = (text: string, source: string) => {
    const r = parseBackup(text);
    if (!r.ok) {
      setPending(null);
      setNotice(null);
      setError(r.error);
      return;
    }
    setError(null);
    setNotice(null);
    setPending({ importText: stringifyBackup(r.data), parsed: r, source });
  };

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const input = e.currentTarget;
    const file = input.files?.[0];
    if (!file) return;
    if (file.size > MAX_FILE_BYTES) {
      setPending(null);
      setError(`文件太大（${fmtBytes(file.size)}），不像是本站导出的备份。`);
      input.value = '';
      return;
    }
    try {
      const text = await file.text();
      setPaste(text);
      check(text, `文件「${file.name}」`);
    } catch {
      setPending(null);
      setError('读取文件失败，请改用「粘贴文本」的方式导入。');
    } finally {
      input.value = '';
    }
  };

  const handleConfirm = () => {
    if (!pending) return;
    const res = useProgress.getState().importJson(pending.importText);
    if (!res.ok) {
      setPending(null);
      setError(res.error ?? '导入失败，现有数据未改动。');
      return;
    }
    setPending(null);
    setPaste('');
    setError(null);
    setNotice({
      tone: 'ok',
      text: res.diff && res.diff.length ? `已导入备份，覆盖了原有数据。变化：${res.diff.join('；')}。` : '已导入备份，内容与当前数据一致。',
    });
  };

  const handleReset = () => {
    if (resetWord.trim() !== '清空') return;
    useProgress.getState().reset();
    setResetOpen(false);
    setResetWord('');
    setPending(null);
    setError(null);
    setNotice({ tone: 'ok', text: '已清空全部学习数据。浏览器里保存的记录已恢复到初始状态。' });
  };

  const canReset = resetWord.trim() === '清空';

  return (
    <div className="tool-page backup-page">
      <header className="section-head">
        <div className="eyebrow">数据备份 · 本机保存</div>
        <h1>备份与恢复</h1>
        <div className="meta">
          学习记录只保存在这台电脑的浏览器里（IndexedDB + localStorage），不会上传到任何服务器。
          换电脑、换浏览器或清理浏览器数据之前，请先导出备份；导出的 .json 文件可以在任意设备上恢复。
        </div>
      </header>

      <section className="tool-card">
        <h2>当前数据</h2>
        <div className="statgrid">
          <div className="stat">
            <div className="stat-num">{summary.readSections}</div>
            <div className="stat-label">阅读节数</div>
          </div>
          <div className="stat">
            <div className="stat-num">{summary.answers}</div>
            <div className="stat-label">练习记录数</div>
          </div>
          <div className="stat">
            <div className="stat-num">{summary.wrong}</div>
            <div className="stat-label">错题数</div>
          </div>
          <div className="stat">
            <div className="stat-num">{summary.cards}</div>
            <div className="stat-label">卡片进度数</div>
          </div>
          <div className="stat">
            <div className="stat-num">{summary.notes}</div>
            <div className="stat-label">笔记数</div>
          </div>
          <div className="stat">
            <div className="stat-num">{summary.exams}</div>
            <div className="stat-label">模拟卷次数</div>
          </div>
          <div className="stat">
            <div className="stat-num stat-num-sm">{fmtTime(updatedAt)}</div>
            <div className="stat-label">上次更新时间</div>
          </div>
        </div>
        <p className="hint">
          上次阅读位置：{sectionLabel(lastSection)} · 收藏 {summary.bookmarks} 条 · 实验图快照 {summary.labGraphs} 个 ·
          数据版本 version = {STORE_VERSION}
        </p>
      </section>

      <section className="tool-card">
        <h2>导出备份</h2>
        <p className="hint">
          把当前全部学习记录（阅读位置、收藏、笔记、答题历史、错题、复习卡进度、模拟卷、实验图快照、界面偏好）写成一个
          UTF-8 的 JSON 文件下载到本机。文件不联网、不含任何账号信息。
        </p>
        <div className="tool-actions">
          <button className="primary" onClick={handleExport}>
            导出备份（{backupFileName()}）
          </button>
        </div>
        {exported && (
          <p className="tool-note ok" role="status">
            已生成 {exported.name}（{fmtBytes(exported.size)}）。请确认文件已经下载到你的下载目录。
          </p>
        )}
      </section>

      <section className="tool-card">
        <h2>导入备份</h2>
        <p className="hint">
          导入会<strong>整体覆盖</strong>当前数据。文件会先经过校验并显示条数对比，你确认之后才真正写入；
          校验不通过（版本不匹配、不是合法 JSON、字段类型不对）时只提示错误，现有数据保持不变。
        </p>

        <div className="tool-row">
          <label className="tool-label-inline" htmlFor="backup-file">
            选择备份文件：
          </label>
          <input id="backup-file" type="file" accept=".json,application/json" onChange={handleFile} />
        </div>

        <label className="tool-label" htmlFor="backup-paste">
          或者把备份 JSON 粘贴到这里：
        </label>
        <textarea
          id="backup-paste"
          className="tool-textarea"
          value={paste}
          onChange={(e) => setPaste(e.target.value)}
          rows={7}
          spellCheck={false}
          placeholder='{"version": 1, "lastSection": "sec-2-2", ...}'
        />

        <div className="tool-actions">
          <button onClick={() => check(paste, '粘贴的文本')}>校验并预览差异</button>
          <button
            className="ghost"
            onClick={() => {
              setPaste('');
              setPending(null);
              setError(null);
            }}
          >
            清空输入
          </button>
        </div>

        {error && (
          <p className="tool-note bad" role="alert">
            {error}
          </p>
        )}
        {notice && (
          <p className={`tool-note ${notice.tone}`} role="status">
            {notice.text}
          </p>
        )}

        {pending && diff && (
          <div className="bk-preview">
            <h3>导入预览 · {pending.source}</h3>
            <p className="hint">
              备份版本 version = {pending.parsed.summary.version} · 备份更新时间{' '}
              {fmtTime(pending.parsed.summary.updatedAt)}
              {pending.parsed.summary.exportedAt ? ` · 导出时间 ${pending.parsed.summary.exportedAt}` : ''} ·
              备份里的上次位置：{sectionLabel(pending.parsed.data.lastSection)}
            </p>

            <div className="table-scroll">
              <table className="data">
                <thead>
                  <tr>
                    <th>项目</th>
                    <th>当前</th>
                    <th>备份</th>
                    <th>变化</th>
                  </tr>
                </thead>
                <tbody>
                  {diff.rows.map((r) => (
                    <tr key={r.key} className={r.changed ? 'bk-changed' : undefined}>
                      <td>{r.label}</td>
                      <td className="num">{r.current}</td>
                      <td className="num">{r.incoming}</td>
                      <td className={`num ${r.delta > 0 ? 'bk-up' : r.delta < 0 ? 'bk-down' : ''}`}>
                        {r.changed ? (r.delta > 0 ? `+${r.delta}` : r.delta) : '不变'}
                      </td>
                    </tr>
                  ))}
                  <tr className={diff.lastSection.changed ? 'bk-changed' : undefined}>
                    <td>上次阅读位置</td>
                    <td>{sectionLabel(diff.lastSection.current)}</td>
                    <td>{sectionLabel(diff.lastSection.incoming)}</td>
                    <td>{diff.lastSection.changed ? '会改变' : '不变'}</td>
                  </tr>
                </tbody>
              </table>
            </div>

            {diff.same && <p className="hint">这份备份与当前数据的条数完全一致，导入后内容不会变化。</p>}

            {pending.parsed.warnings.length > 0 && (
              <ul className="bk-warnings">
                {pending.parsed.warnings.map((w, i) => (
                  <li key={i}>{w}</li>
                ))}
              </ul>
            )}

            {pending.parsed.data.lastSection && !sectionById.has(pending.parsed.data.lastSection) && (
              <p className="bk-warnings">
                备份里的上次位置「{pending.parsed.data.lastSection}」不在当前内容里，导入后需要手动选择一节继续阅读。
              </p>
            )}

            <div className="tool-actions">
              <button className="primary" onClick={handleConfirm}>
                确认导入并覆盖当前数据
              </button>
              <button onClick={() => setPending(null)}>取消</button>
            </div>
          </div>
        )}
      </section>

      <section className="tool-card danger">
        <h2>清空全部数据</h2>
        <p className="hint">
          删除本机浏览器里保存的全部学习记录（阅读、练习、错题、复习卡、笔记、模拟卷、实验图快照、界面偏好），无法撤销。
          建议先导出备份再清空。
        </p>
        {!resetOpen ? (
          <div className="tool-actions">
            <button className="danger" onClick={() => setResetOpen(true)}>
              清空全部数据…
            </button>
          </div>
        ) : (
          <div className="bk-reset">
            <label className="tool-label" htmlFor="backup-reset-word">
              请在下面输入「清空」两个字以确认：
            </label>
            <input
              id="backup-reset-word"
              className="tool-input"
              type="text"
              value={resetWord}
              onChange={(e) => setResetWord(e.target.value)}
              placeholder="清空"
              autoComplete="off"
            />
            <div className="tool-actions">
              <button className="danger" disabled={!canReset} onClick={handleReset}>
                确认清空全部数据
              </button>
              <button
                onClick={() => {
                  setResetOpen(false);
                  setResetWord('');
                }}
              >
                取消
              </button>
            </div>
          </div>
        )}
      </section>

      <p className="hint">
        想回到讲义？按 <kbd>Esc</kbd> 或点 <Link to={lastSection || 'sec-2-2'}>这里</Link> 回到上次阅读的小节。
      </p>
    </div>
  );
}
