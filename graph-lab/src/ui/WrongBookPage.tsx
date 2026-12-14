// 错题本：列出本地学习记录里的错题，可按解决状态与错误类型筛选，并跳回出错那一步。
import React from 'react';
import { sectionById } from '../content';
import { useProgress, type WrongRecord, type WrongType } from '../store/progress';
import { Link, navigate } from './Router';
import { RichText } from './RichText';
import { requestRestore } from '../labs/restore';
import '../styles/pages.css';

type Scope = 'open' | 'all' | 'resolved';
type TypeFilter = 'all' | WrongType;

const WRONG_TYPES: { value: WrongType; label: string }[] = [
  { value: 'concept', label: '概念不清' },
  { value: 'careless', label: '粗心' },
  { value: 'compute', label: '计算推演' },
  { value: 'unknown', label: '未分类' },
];

const TYPE_LABEL: Record<WrongType, string> = {
  concept: '概念不清',
  careless: '粗心',
  compute: '计算推演',
  unknown: '未分类',
};

const KIND_LABEL: Record<WrongRecord['kind'], string> = {
  exercise: '练习',
  pause: '实验提问',
  lab: '实验',
};

const SCOPES: { value: Scope; label: string }[] = [
  { value: 'open', label: '未解决' },
  { value: 'all', label: '全部' },
  { value: 'resolved', label: '已解决' },
];

function fmtTime(t: number): string {
  if (!t) return '—';
  const d = new Date(t);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function sectionTitleOf(id: string): string {
  const s = sectionById.get(id);
  return s ? `${s.number} ${s.title}` : id;
}

/** 本节里可接收「回到出错那一步」请求的实验 id。 */
function labIdsOf(sectionId: string): string[] {
  const sec = sectionById.get(sectionId);
  if (!sec) return [];
  const fromBlocks = sec.blocks.flatMap((b) => (b.kind === 'lab' ? [b.lab.id] : []));
  return [...new Set([...fromBlocks, ...sec.labs])];
}

export function WrongBookPage() {
  const wrong = useProgress((s) => s.wrong);
  const resolveWrong = useProgress((s) => s.resolveWrong);
  const setWrongType = useProgress((s) => s.setWrongType);
  const removeWrong = useProgress((s) => s.removeWrong);
  const [scope, setScope] = React.useState<Scope>('open');
  const [typeFilter, setTypeFilter] = React.useState<TypeFilter>('all');
  const [confirmDelete, setConfirmDelete] = React.useState<string | null>(null);

  const stats = React.useMemo(() => {
    const byType = new Map<WrongType, { open: number; resolved: number }>();
    for (const t of WRONG_TYPES) byType.set(t.value, { open: 0, resolved: 0 });
    let open = 0;
    let resolved = 0;
    for (const w of wrong) {
      const bucket = byType.get(w.wrongType) ?? { open: 0, resolved: 0 };
      if (w.resolved) {
        resolved += 1;
        bucket.resolved += 1;
      } else {
        open += 1;
        bucket.open += 1;
      }
      byType.set(w.wrongType, bucket);
    }
    return { open, resolved, total: wrong.length, byType };
  }, [wrong]);

  const shown = React.useMemo(() => {
    return wrong
      .filter((w) => (scope === 'all' ? true : scope === 'resolved' ? w.resolved : !w.resolved))
      .filter((w) => (typeFilter === 'all' ? true : w.wrongType === typeFilter))
      .slice()
      .sort((a, b) => b.at - a.at);
  }, [wrong, scope, typeFilter]);

  const restore = (w: WrongRecord) => {
    navigate(w.sectionId);
    if (w.labId) {
      // 与 RailPanel 的用法保持一致：先跳小节，再走请求总线。
      requestRestore({ labId: w.labId, graph: w.graph, start: w.start, stepIndex: w.stepIndex });
      return;
    }
    // 只有 stepIndex 没有 labId：向本节的实验广播，由匹配的那个接住。
    for (const labId of labIdsOf(w.sectionId)) {
      requestRestore({ labId, graph: w.graph, start: w.start, stepIndex: w.stepIndex });
    }
  };

  return (
    <div className="wrong-page">
      <div className="section-head">
        <div className="eyebrow">错题本 · 本地保存</div>
        <h1>错题本</h1>
        <div className="meta">错题在练习、实验提问与实验自测答错时自动收入，全部保存在本机浏览器。</div>
      </div>

      <div className="statgrid">
        <div className="stat">
          <div className="stat-num">{stats.open}</div>
          <div className="stat-label">未解决</div>
        </div>
        <div className="stat">
          <div className="stat-num">{stats.resolved}</div>
          <div className="stat-label">已解决</div>
        </div>
        <div className="stat">
          <div className="stat-num">{stats.total}</div>
          <div className="stat-label">全部记录</div>
        </div>
      </div>

      <h3>各错误类型分布</h3>
      <div className="table-scroll">
        <table className="data">
          <thead>
            <tr>
              <th>错误类型</th>
              <th>未解决</th>
              <th>已解决</th>
              <th>合计</th>
            </tr>
          </thead>
          <tbody>
            {WRONG_TYPES.map((t) => {
              const b = stats.byType.get(t.value) ?? { open: 0, resolved: 0 };
              return (
                <tr key={t.value}>
                  <td>{t.label}</td>
                  <td className="num">{b.open}</td>
                  <td className="num">{b.resolved}</td>
                  <td className="num">{b.open + b.resolved}</td>
                </tr>
              );
            })}
            {!stats.total && (
              <tr>
                <td colSpan={4}>还没有错题记录。</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="toolbar no-print">
        <div className="seg" role="group" aria-label="解决状态">
          {SCOPES.map((s) => (
            <button key={s.value} aria-pressed={scope === s.value} onClick={() => setScope(s.value)}>
              {s.label}
            </button>
          ))}
        </div>
        <div className="seg" role="group" aria-label="错误类型">
          <button aria-pressed={typeFilter === 'all'} onClick={() => setTypeFilter('all')}>
            全部类型
          </button>
          {WRONG_TYPES.map((t) => (
            <button key={t.value} aria-pressed={typeFilter === t.value} onClick={() => setTypeFilter(t.value)}>
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {wrong.length === 0 ? (
        <p className="empty">还没有错题记录。做练习或实验时答错会自动收进这里。</p>
      ) : shown.length === 0 ? (
        <p className="empty">
          当前筛选下没有错题（共 {wrong.length} 条记录，未解决 {stats.open} 条）。
        </p>
      ) : (
        <div className="wrong-list">
          {shown.map((w) => {
            const canRestore = w.labId !== undefined || w.stepIndex !== undefined;
            const asking = confirmDelete === w.id;
            return (
              <article className={`wrong-card ${w.resolved ? 'resolved' : ''}`} key={w.id}>
                <div className="wrong-head">
                  <span className="chip">{KIND_LABEL[w.kind]}</span>
                  <span className={`chip ${w.wrongType}`}>{TYPE_LABEL[w.wrongType]}</span>
                  {w.resolved && <span className="chip ok">已解决</span>}
                  <span className="grow" />
                  <span className="hint">{fmtTime(w.at)}</span>
                </div>

                <div className="wrong-prompt">
                  <RichText text={w.prompt} />
                </div>

                <div className="wrong-line bad">
                  <span className="k">你的选择</span>
                  <span>
                    {w.chosen.length ? (
                      w.chosen.map((c, i) => (
                        <React.Fragment key={i}>
                          {i > 0 && '、'}
                          <RichText text={c} />
                        </React.Fragment>
                      ))
                    ) : (
                      '（未作答）'
                    )}
                  </span>
                </div>
                <div className="wrong-line good">
                  <span className="k">正确答案</span>
                  <span>
                    <RichText text={w.correctAnswer} />
                  </span>
                </div>

                <div className="wrong-foot no-print">
                  <Link to={w.sectionId}>{sectionTitleOf(w.sectionId)}</Link>
                  <span className="grow" />
                  <label className="field">
                    错误类型
                    <select
                      value={w.wrongType}
                      onChange={(e) => setWrongType(w.id, e.target.value as WrongType)}
                      aria-label="错误类型"
                    >
                      {WRONG_TYPES.map((t) => (
                        <option key={t.value} value={t.value}>
                          {t.label}
                        </option>
                      ))}
                    </select>
                  </label>
                  {canRestore && <button onClick={() => restore(w)}>回到出错那一步</button>}
                  <button onClick={() => resolveWrong(w.id)} disabled={w.resolved}>
                    {w.resolved ? '已解决' : '标为已解决'}
                  </button>
                  {asking ? (
                    <>
                      <button
                        className="danger"
                        onClick={() => {
                          setConfirmDelete(null);
                          removeWrong(w.id);
                        }}
                      >
                        确认删除
                      </button>
                      <button onClick={() => setConfirmDelete(null)}>取消</button>
                    </>
                  ) : (
                    <button onClick={() => setConfirmDelete(w.id)}>删除</button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
