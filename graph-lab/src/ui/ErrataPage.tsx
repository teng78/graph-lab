// 全书勘误汇总：把各章正文里的勘误块聚合到一处，按复核状态筛选，可跳回对应小节。
import React from 'react';
import { chapters } from '../content';
import type { ErrataItem } from '../content/types';
import { navigate } from './Router';
import { RichText } from './RichText';

interface Row extends ErrataItem {
  sectionId: string;
  sectionLabel: string;
  chapterTitle: string;
}

const ROWS: Row[] = chapters.flatMap((ch) =>
  ch.sections.flatMap((sec) =>
    sec.blocks.flatMap((b) =>
      b.kind === 'errata'
        ? b.items.map((it) => ({
            ...it,
            sectionId: sec.id,
            sectionLabel: `${sec.number} ${sec.title}`,
            chapterTitle: `第 ${ch.number} 章 ${ch.title}`,
          }))
        : [],
    ),
  ),
);

const STATUS_LABEL: Record<ErrataItem['status'], string> = {
  verified: '已核实',
  'not-applicable': '不适用',
  unverified: '未核实',
};

type Filter = 'all' | ErrataItem['status'];

export function ErrataPage() {
  const [filter, setFilter] = React.useState<Filter>('all');
  const [q, setQ] = React.useState('');

  const counts = React.useMemo(() => {
    const c = { all: ROWS.length, verified: 0, 'not-applicable': 0, unverified: 0 };
    for (const r of ROWS) c[r.status] += 1;
    return c;
  }, []);

  const rows = React.useMemo(() => {
    const kw = q.trim().toLowerCase();
    return ROWS.filter((r) => (filter === 'all' ? true : r.status === filter)).filter((r) =>
      kw
        ? [r.location, r.printed, r.corrected, r.affects.join(' '), r.sectionLabel, r.chapterTitle]
            .join(' ')
            .toLowerCase()
            .includes(kw)
        : true,
    );
  }, [filter, q]);

  return (
    <div className="progress">
      <div className="section-head">
        <div className="eyebrow">工具页 · 校勘清单</div>
        <h1>全书勘误汇总</h1>
        <div className="meta">
          本表把各章正文里的勘误块聚合到一处，数据与讲义正文同源（不是另抄一份）。本次印刷为 2024 年 4 月第 1 版第 1 次印刷。
        </div>
      </div>

      <div className="statgrid">
        <div className="stat">
          <div className="stat-num">{counts.all}</div>
          <div className="stat-label">勘误条目总数</div>
        </div>
        <div className="stat">
          <div className="stat-num">{counts.verified}</div>
          <div className="stat-label">已对扫描件核实</div>
        </div>
        <div className="stat">
          <div className="stat-num">{counts['not-applicable']}</div>
          <div className="stat-label">本次印刷不适用</div>
        </div>
        <div className="stat">
          <div className="stat-num">{counts.unverified}</div>
          <div className="stat-label">未核实</div>
        </div>
      </div>

      <div className="callout warning">
        <div className="title">怎么读这张表</div>
        <ul>
          <li>「本次印刷」为「不适用」表示官方勘误表针对的是更早的印刷，本次扫描件上没有这个问题，正文按扫描件实际内容写。</li>
          <li>「扫描件实际」是逐字从页图读出来的原文；读不清的一律标「未核实」，不猜。</li>
          <li>「修正为」是本讲义正文采用的说法；点最后一列可以跳回正文里对应的勘误折叠块。</li>
        </ul>
      </div>

      <div className="row" style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center', margin: '14px 0' }}>
        {(['all', 'verified', 'not-applicable', 'unverified'] as Filter[]).map((f) => (
          <button key={f} className={`chip ${filter === f ? 'active' : ''}`} onClick={() => setFilter(f)}>
            {f === 'all' ? '全部' : STATUS_LABEL[f]}（{f === 'all' ? counts.all : counts[f]}）
          </button>
        ))}
        <span className="grow" style={{ flex: 1 }} />
        <input
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="筛选位置、原文、影响…"
          aria-label="筛选勘误"
          style={{ minWidth: 220, padding: '5px 9px', border: '1px solid var(--rule)', borderRadius: 7 }}
        />
      </div>

      <div className="table-scroll">
        <table className="data">
          <thead>
            <tr>
              <th>印刷页</th>
              <th>位置</th>
              <th>本次印刷</th>
              <th>扫描件实际</th>
              <th>修正为</th>
              <th>影响</th>
              <th>复核</th>
              <th>所在小节</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={`${r.sectionId}-${r.page}-${i}`}>
                <td className="num">{r.page}</td>
                <td>{r.location}</td>
                <td>{r.applicable ? '适用' : '不适用'}</td>
                <td>
                  <RichText text={r.printed} />
                </td>
                <td>
                  <RichText text={r.corrected} />
                </td>
                <td>{r.affects.join('、')}</td>
                <td>{STATUS_LABEL[r.status]}</td>
                <td>
                  <button className="ghost" onClick={() => navigate(r.sectionId)}>
                    {r.sectionLabel}
                  </button>
                </td>
              </tr>
            ))}
            {rows.length === 0 && (
              <tr>
                <td colSpan={8}>没有符合筛选条件的勘误条目。</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
